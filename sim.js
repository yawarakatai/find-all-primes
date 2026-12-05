// Pacing simulator: a greedy bot plays the game.
const P = require('./public/logic.js');
for (let n = 1; n <= P.N; n += (n < 5000 ? 1 : 99991)) {
  const [x, y] = P.nToCell(n); if (P.cellToN(x, y) !== n) throw new Error(`spiral n=${n}`);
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
  must(!g.setMark(9, true), 'marking has to be bought first');
  g.points = g.cost('mark'); g.buy('mark');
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
  { const { mark, ...up } = s.up, o = P.createGame(); must(o.load({ ...s, up }) && o.setMark(9, false), 'a save from when marking was free can still mark'); }
  must(g.setMark(9, false) && !g.marks.has(9), 'a mark can be taken off');
  g.setMark(9, true); g.setMark(11, true);
  must(!g.hit(11, true), 'a marked prime is not found by hand');
  g.setMark(11, false);
  for (let n = 2; n <= g.limit; n++) while (g.state[n - 1] === P.ST.UNKNOWN && g.hit(n, true));
  must(g.state[8] === P.ST.UNKNOWN && g.clearing, 'the stage is cleared with a composite still marked');
  while (g.stage === 0) g.tick(0.1);
  must(g.state[8] === P.ST.COMPOSITE && g.marks.size === 0, 'clearing the stage settles the marked number and drops the mark');
}
{
  // a long press divides from the first level of the hand on; a click always does
  const g = P.createGame(), must = (ok, what) => { if (!ok) throw new Error('long press: ' + what); };
  g.tick(5);
  must(!g.hit(9) && g.hit(9, true), 'before the first level only a click divides');
  g.points = g.cost('hand'); g.buy('hand');
  must(g.hit(11), 'the first level makes a long press divide');
}
{
  // every prime put into the sieve hires a sieve worker: it costs points, the price grows, and no computer leaves trial division
  const g = P.createGame({ up: { sieve: { stage: 0, base: 0 }, helper: { stage: 0, base: 0, mult: 1 } } }), must = (ok, what) => { if (!ok) throw new Error('sieve workers: ' + what); };
  for (const n of [2, 3]) while (g.state[n - 1] === P.ST.UNKNOWN) g.hit(n, true);
  g.buy('sieve'); g.buy('helper'); g.buy('helper');
  g.tick(0.01); // the first look at what is settled makes 2 ready
  must(g.helpers.length === 2, 'buying the sieve takes no computer away');
  g.points = 0;
  const c0 = g.sieveCost();
  must(g.isReady(2) && g.clickCell(2).code === 'sievePay' && !g.used(2), 'a prime cannot be put in without the points');
  g.points = c0 + 5;
  must(g.clickCell(2) === null && g.used(2) && g.points === 5 && g.sieved === 1, 'putting a prime in pays for its worker');
  must(g.sieveCost() > c0, 'the next worker costs more');
  const s = g.serialize(), h = P.createGame();
  must(h.load(s) && h.sieved === 1 && h.helpers.length === 2, 'the workers hired are counted again after a load');
  must(h.load({ ...s, sieveWorkers: 2 }) && h.helpers.length === 2, 'a save from when computers were split loads with all of them on trial division');
  const m = P.createGame();
  must(m.eniacRate(0) === P.RATES.eniac && m.eniacRate(2) === P.RATES.eniac * P.RATES.moore ** 2, "Moore's law multiplies what an electronic computer is worth");
}
{
  // the hard mode: the next prime goes on, anything else ends the run; what is already passed or beyond the board means nothing
  const must = (ok, what) => { if (!ok) throw new Error('hard mode: ' + what); };
  let h = P.createHard();
  must(h.limit === 9 && h.pick(1) === null && h.pick(10) === null && !h.over, '1 and a number beyond the board are not picks');
  must(h.pick(2) === 'prime' && h.pick(3) === 'prime' && h.pick(5) === 'prime' && h.count === 3 && h.last === 5, 'the primes in order go on');
  must(h.state[3] === P.ST.COMPOSITE && h.state[4] === P.ST.PRIME, 'the number passed over is settled as composite');
  must(h.pick(3) === null && h.pick(4) === null && !h.over, 'a number already passed is not a pick');
  must(h.pick(9) === 'over' && h.over.due === 7 && h.over.factor === 3, 'a composite ends the run and says which prime was due');
  must(h.pick(7) === null && h.count === 3, 'nothing goes on after the end');
  // marks: the player's notes; a marked number cannot be picked, passing over it settles it, and a marked prime is still skipped
  h = P.createHard();
  must(h.setMark(4, true) && h.setMark(3, true) && !h.setMark(3, true) && !h.setMark(1, true) && !h.setMark(10, true), 'open numbers can be marked once');
  must(h.pick(2) === 'prime' && h.pick(3) === null && !h.over, 'a marked number cannot be picked');
  must(h.setMark(3, false) && h.pick(3) === 'prime' && h.pick(5) === 'prime' && !h.marks.has(4) && !h.setMark(4, false), 'passing over a marked number drops the mark');
  h.setMark(7, true);
  must(h.pick(11) === 'over' && h.over.due === 7 && !h.setMark(13, true), 'a marked prime passed over ends the run; after the end nothing is marked');
  h = P.createHard();
  for (const p of [2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47, 53, 59, 61, 67, 71, 73, 79, 83, 89]) h.pick(p);
  must(h.count === 24 && h.pick(101) === 'over' && h.over.due === 97 && h.over.factor === 0, 'skipping a prime ends the run');
  // the view follows only a cell that is off it, and only as far as needed (it used to centre on any cell near the edge)
  must(P.panToShow(0, 0, 60, 640, 385, 2, 1) === null, 'a cell on the view does not move it');
  must(P.panToShow(0, 0, 60, 640, 385, -5.3, -3.2) === null, 'nor one just inside the edge');
  const [cx, cy] = P.panToShow(0, 0, 60, 640, 385, 6, 0);
  must(Math.abs(cx + 320 / 60 - 8) < 1e-9 && cy === 0, 'a cell off to the right is brought in a cell clear of the edge, the other way unmoved');
  const [, cy2] = P.panToShow(0, 0, 60, 120, 90, 0, 2);
  must(Math.abs(cy2 + 45 / 60 - (3 + 45 / 60 / 2)) < 1e-9, 'on a small view the margin is a quarter of it');
  // a perfect run reaches the end: the board always holds the next prime, and its edge follows the last prime found only
  h = P.createHard();
  for (let p = 2; p <= P.N; p++) {
    if (!P.truth().isPrime(p)) continue;
    const s = Math.ceil(Math.sqrt(h.last)) | 1;
    must(h.limit === Math.min(P.N, (s + 2) * (s + 2)), `the board after ${h.last}`);
    must(h.pick(p) === 'prime', `${p} can be picked`);
  }
  must(h.won && h.count === 2000000 && h.pick(P.N) === null, 'the run ends when every prime is found');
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
    // a long press on the next candidate (one click a second until it is bought); hit as a click, because a hold (click = false) is limited by g.handReady,
    // which only moves once a tick: at dt = 0.1 that lost every hit beyond 10 a second
    hold += dt * g.handRate();
    while (hold >= 1) {
      hold--;
      if (cur <= g.proven) cur = g.proven + 1;
      while (cur <= g.limit && g.state[cur - 1] !== 0) cur++;
      if (cur > g.limit) cur = g.proven + 1; else if (!g.hit(cur, true)) throw new Error(`a hit on ${cur} was lost`);
    }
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
