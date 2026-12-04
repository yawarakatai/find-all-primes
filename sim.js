// Pacing simulator: a greedy bot plays the game.
const P = require('./public/logic.js');
for (const L of [0, 1]) for (let n = 1; n <= P.N; n += (n < 5000 ? 1 : 99991)) {
  const [x, y] = P.nToCell(L, n); if (P.cellToN(L, x, y) !== n) throw new Error(`layout ${L} n=${n}`);
}
{
  // the sieve of truth against plain trial division, and the count the title promises
  const T = P.truth(), slow = (n) => { if (n < 2) return false; for (let d = 2; d * d <= n; d++) if (n % d === 0) return false; return true; };
  for (let n = 0; n <= P.N + 2; n += (n < 20000 || n > P.N - 20000 ? 1 : 9973)) if (T.isPrime(n) !== (n <= P.N && slow(n))) throw new Error(`isPrime(${n})`);
  if (T.total !== 2000000 || !T.isPrime(P.N)) throw new Error(`π(${P.N}) = ${T.total}`);
}
{
  // a mark is the player's note: the hand leaves the number alone, nothing else changes, and it goes when the number is settled
  const g = P.createGame(), must = (ok, what) => { if (!ok) throw new Error('marks: ' + what); };
  must(g.setMark(9, true) && g.marks.has(9), 'an open number can be marked');
  must(!g.setMark(9, true), 'marking twice changes nothing');
  must(!g.setMark(1, true) && !g.setMark(g.limit + 1, true), '1 and locked numbers cannot be marked');
  must(!g.hit(9, true) && g.state[8] === P.ST.UNKNOWN && !g.partial.has(9), 'the hand does not divide a marked number');
  must(g.clickCell(9).code === 'marked', 'a click on a marked number says why nothing happened');
  g.hit(4, true);
  must(!g.setMark(4, true), 'a settled number cannot be marked');
  const s = g.serialize(), h = P.createGame();
  must(h.load(s) && h.marks.has(9) && h.marks.size === 1, 'marks are saved and loaded');
  must(h.load({ ...s, marks: undefined }) && h.marks.size === 0, 'a save without marks loads');
  must(g.setMark(9, false) && !g.marks.has(9), 'a mark can be taken off');
  g.setMark(9, true); g.setMark(11, true);
  must(!g.hit(11, true), 'a marked prime is not found by hand');
  g.setMark(11, false);
  for (let n = 2; n <= g.limit; n++) while (g.state[n - 1] === P.ST.UNKNOWN && g.hit(n, true));
  must(g.state[8] === P.ST.UNKNOWN && g.clearing, 'the stage is cleared with a composite still marked');
  while (g.stage === 0) g.tick(0.1);
  must(g.state[8] === P.ST.COMPOSITE && g.marks.size === 0, 'clearing the stage settles the marked number and drops the mark');
}
const t0 = Date.now();
const g = P.createGame();
console.log('truth+init ms', Date.now() - t0, 'total primes', g.TOTAL_PRIMES);
g.onEvent = (t, d) => { if (t === 'stage') console.log(`stage ${d.stage} (${d.limit}) at ${(g.elapsed / 60).toFixed(1)} min, pts ${Math.floor(g.points)}`); };
const T = P.truth();
const dt = 0.1; let cur = 2, clock = 0, hold = 0;
const marks = [];
while (!g.won && g.elapsed < 4 * 3600) {
  clock += dt;
  if (g.sieveOn() && clock > 0.5) {
    clock = 0;
    for (const p of T.small) { if (p * p > g.limit) break; if (g.isReady(p)) { g.applySieve(p); break; } }
  }
  {
    // a long press on the next candidate; hit as a click, because a hold (click = false) is limited by g.handReady,
    // which only moves once a tick: at dt = 0.1 that lost every hit beyond 10 a second
    hold += dt * g.handRate();
    while (hold >= 1) {
      hold--;
      if (cur <= g.proven) cur = g.proven + 1;
      while (cur <= g.limit && g.state[cur - 1] !== 0) cur++;
      if (cur > g.limit) cur = g.proven + 1; else if (!g.hit(cur, true)) throw new Error(`a hit on ${cur} was lost`);
    }
  }
  // keep a share of the computers on the sieve once it exists
  if (g.sieveOn()) {
    const want = Math.round(g.workers() * +(process.env.SH || 0.6));
    while (g.sieveWorkers < want && g.moveWorker(1));
    while (g.sieveWorkers > want && g.moveWorker(-1));
  }
  let bought = true;
  while (bought) {
    bought = false; let best = null;
    for (const u of g.UPGRADES) if (g.canBuy(u.id) && (!best || g.cost(u.id) < g.cost(best))) best = u.id;
    if (best) { g.buy(best); marks.push(`${(g.elapsed / 60).toFixed(1)}m ${best}${g.up[best]}`); bought = true; }
  }
  g.tick(dt);
}
console.log('won', g.won, (g.elapsed / 60).toFixed(1), 'min', 'fakes', g.fakes, 'pts', Math.floor(g.points), 'found', g.found);
console.log(marks.join(" | "));
