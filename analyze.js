// Balance report: plays the game with human-like profiles and reports pacing.
//   node analyze.js            → both profiles
// Profiles:
//   mash    clicks 5 times a second on the next unexplored cell, in order
//   target  same speed, but skips numbers that are obviously composite (even, multiples of 3 or 5), like a player doing a mental sieve
// Both switch to holding once holding is faster than 5/s, keep 60% of computers on the sieve,
// click every ready sieve prime within 2 s, and buy the cheapest thing they can afford.
const P = require('./public/logic.js');
const T = P.truth();
function play(profile) {
  const g = P.createGame();
  const stageAt = [], buys = [];
  g.onEvent = (t, d) => { if (t === 'stage') stageAt.push({ stage: d.stage, t: g.elapsed, pts: g.points }); };
  const dt = 0.1; let cur = 2, acc = 0, sieveClock = 0, lastBuy = 0, maxGap = 0, gapAt = 0, idle = 0;
  const obvious = (n) => n > 5 && (n % 2 === 0 || n % 3 === 0 || n % 5 === 0);
  while (!g.won && g.elapsed < 3 * 3600) {
    // hands
    const rate = Math.max(5, g.handRate());
    acc += dt * rate;
    while (acc >= 1) {
      acc--;
      if (cur <= g.proven) cur = g.proven + 1;
      while (cur <= g.limit && (g.state[cur - 1] !== 0 || (profile === 'target' && obvious(cur)))) cur++;
      if (cur > g.limit) { cur = g.proven + 1; if (profile === 'target') { /* obvious ones last */ while (cur <= g.limit && g.state[cur - 1] !== 0) cur++; } }
      if (cur <= g.limit) g.hit(cur, g.handRate() <= 5);
    }
    // sieve
    sieveClock += dt;
    if (g.sieveOn() && sieveClock > 2) { sieveClock = 0; for (const p of T.small) { if (p * p > g.limit) break; if (g.isReady(p)) g.applySieve(p); } }
    if (g.sieveOn()) { const want = Math.round(g.workers() * 0.6); while (g.sieveWorkers < want && g.moveWorker(1)); while (g.sieveWorkers > want && g.moveWorker(-1)); }
    // shopping
    let bought = true, any = false;
    while (bought) {
      bought = false; let best = null;
      for (const u of g.UPGRADES) if (g.canBuy(u.id) && (!best || g.cost(u.id) < g.cost(best))) best = u.id;
      if (best) { g.buy(best); buys.push({ t: g.elapsed, id: best }); bought = true; any = true; }
    }
    if (any) { const gap = g.elapsed - lastBuy; if (gap > maxGap) { maxGap = gap; gapAt = lastBuy; } lastBuy = g.elapsed; }
    g.tick(dt);
  }
  return { g, stageAt, buys, maxGap, gapAt };
}
const m = (s) => (s / 60).toFixed(1);
for (const prof of ['mash', 'target']) {
  const { g, stageAt, buys, maxGap, gapAt } = play(prof);
  console.log(`\n=== ${prof}: ${g.won ? 'cleared' : 'not cleared'} in ${m(g.elapsed)} min ===`);
  let prev = 0;
  const L = [1, ...P.STAGES];
  for (const s of stageAt) {
    const inStage = buys.filter(b => b.t > prev && b.t <= s.t);
    const gaps = []; let lt = prev; for (const b of inStage) { gaps.push(b.t - lt); lt = b.t; } gaps.push(s.t - lt);
    console.log(`stage ${String(s.stage).padStart(2)} (≤${String(P.STAGES[s.stage - 1]).padStart(8)}): ${m(s.t - prev).padStart(5)} min  buys ${String(inStage.length).padStart(3)}  longest wait ${m(Math.max(...gaps)).padStart(4)} min  unspent ${Math.floor(s.pts).toLocaleString()}`);
    prev = s.t;
  }
  console.log(`final stage: ${m(g.elapsed - prev)} min`);
  console.log(`longest wait between purchases: ${m(maxGap)} min (from ${m(gapAt)} min)`);
  const first = {}; for (const b of buys) if (!first[b.id]) first[b.id] = m(b.t);
  console.log('first purchase of each:', Object.entries(first).map(([k, v]) => `${k} ${v}`).join(', '));
}
