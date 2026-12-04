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
