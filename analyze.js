// Balance report: bots play the game, and the pacing is compared with the targets in BALANCE.md.
//   node analyze.js                       every profile against the targets
//   node analyze.js casual                one profile
//   node analyze.js up.helper.base=3000   the same with a number changed, to try it before editing logic.js
//   node analyze.js sweep [profile]       sensitivity: every number a little lower and higher, one at a time
// Numbers are named up.<id>.<base|mult|max|stage> and rate.<name>, as in the tables at the top of public/logic.js.
const os = require('os');
const { Worker, isMainThread, parentPort } = require('worker_threads');
const P = require('./public/logic.js');
const T = P.truth();

// What the game should feel like, as numbers; BALANCE.md says why. Times in minutes. A row off target is marked in the report.
const TARGET = {
  total: { casual: [40, 60], mash: [25, 45], target: [25, 45] }, // the whole game
  wait: 1.0, // longest time with nothing to buy
  stageRatio: 1.6, // a stage takes at most this many times the one before it
  first: [1, 60], // seconds until the first purchase
  burst: 3, // most purchases in one look at the shop, in a stage
  perMin: 12, // most purchases a minute, over a stage
  newest: 0.5, // a new kind of machine does at least this share of the trial division by the end of the stage after it appears
};

// cps: clicks a second by hand; once holding is faster than that, the bot holds instead
// skip: leaves the obviously composite numbers (multiples of 2, 3, 5) for last, like a player sieving in their head
// play: share of the time spent playing; the rest is looking away (20 s cycle)
// shop / sieve: seconds between looks at the shop and at the primes ready for the sieve (0 = at once)
const PROFILES = {
  mash: { cps: 5, skip: false, play: 1, shop: 0, sieve: 2 },
  target: { cps: 5, skip: true, play: 1, shop: 0, sieve: 2 },
  casual: { cps: 3, skip: false, play: 0.75, shop: 5, sieve: 5 },
};
const HOLD_MAX = 30; // the page's long press beats every 30 ms at best
const SIEVE_SHARE = 0.6; // every bot keeps this share of its computers on the sieve
const GIVE_UP = 3 * 3600;

function play(profile, tune = {}) {
  const pr = PROFILES[profile];
  const g = P.createGame(tune);
  const rates = { ...P.RATES, ...tune.rate };
  // seconds of holding it takes to prove the largest prime of the stage, with what the player has when the stage opens
  const handSec = () => { let n = g.limit; while (!T.isPrime(n)) n--; return g.remainingFor(n) / Math.min(HOLD_MAX, g.handRate()); };
  // buys: { t, id, cost, look } — look numbers the bot's looks at the shop, so the purchases made in one look can be counted
  const newStage = () => ({ limit: g.limit, start: g.elapsed, time: 0, handSec: handSec(), buys: [], primes: { hand: 0, helper: 0, sieve: 0 }, pts: { hand: 0, helper: 0, sieve: 0 } });
  const stages = [], first = {};
  let st = newStage();
  g.onEvent = (t, d) => {
    if (t === 'prime') { st.primes[d.src]++; st.pts[d.src] += d.gain; }
    else if (t === 'stage' || t === 'win') {
      st.time = g.elapsed - st.start;
      // divisions a second each kind of worker gives to trial division as the stage ends (the set bonus is the same for all, so left out)
      st.levels = { ...g.up };
      const each = Math.pow(rates.helperSpeed, g.up.helperSpeed);
      st.power = { people: g.helpers.length * each, machine: g.up.machine * rates.machine * each, eniac: g.up.eniac * rates.eniac * each };
      stages.push(st); st = newStage();
    }
  };
  const dt = 0.1;
  let cur = 2, acc = 0, sieveClock = 0, shopClock = 0, look = 0;
  const obvious = (n) => n > 5 && (n % 2 === 0 || n % 3 === 0 || n % 5 === 0);
  const open = (n) => g.state[n - 1] === 0;
  // the lowest unsettled number, in order; 0 when there is none
  const next = () => {
    if (cur <= g.proven) cur = g.proven + 1;
    for (const leave of pr.skip ? [true, false] : [false]) {
      while (cur <= g.limit && (!open(cur) || (leave && obvious(cur)))) cur++;
      if (cur <= g.limit) return cur;
      cur = g.proven + 1;
    }
    return 0;
  };
  while (!g.won && g.elapsed < GIVE_UP) {
    const here = g.elapsed % 20 < 20 * pr.play;
    if (here && !g.clearing) {
      // The bot keeps its own time and hits as a click, which the game never limits. Hitting as a hold (click = false)
      // would be limited by g.handReady, which only moves once a tick: at dt = 0.1 that lost every hit beyond 10 a second.
      const hr = g.handRate();
      acc += dt * (hr > pr.cps ? Math.min(hr, HOLD_MAX) : pr.cps);
      while (acc >= 1) {
        acc--;
        const n = next();
        if (n && !g.hit(n, true)) throw new Error(`${profile}: a hit on ${n} was lost`);
      }
    }
    sieveClock += dt; shopClock += dt;
    if (here && g.sieveOn() && sieveClock >= pr.sieve) {
      sieveClock = 0;
      for (const p of T.small) { if (p * p > g.limit) break; if (g.isReady(p)) g.applySieve(p); }
    }
    if (g.sieveOn()) {
      const want = Math.round(g.workers() * SIEVE_SHARE);
      while (g.sieveWorkers < want && g.moveWorker(1));
      while (g.sieveWorkers > want && g.moveWorker(-1));
    }
    if (here && shopClock >= pr.shop) {
      shopClock = 0; look++;
      // buys the cheapest thing it can afford, until nothing is left
      for (;;) {
        let best = null;
        for (const u of g.UPGRADES) if (g.canBuy(u.id) && (!best || g.cost(u.id) < g.cost(best))) best = u.id;
        if (!best) break;
        st.buys.push({ t: g.elapsed, id: best, cost: g.cost(best), look });
        g.buy(best);
        if (!(best in first)) first[best] = g.elapsed;
      }
    }
    g.tick(dt);
  }
  // longest time with nothing bought, within each stage
  for (const s of stages) {
    let last = s.start; s.wait = 0;
    for (const t of [...s.buys.map(b => b.t), s.start + s.time]) { s.wait = Math.max(s.wait, t - last); last = t; }
    // most purchases in one look at the shop: more than a couple means the prices were too low to be a choice
    const perLook = new Map();
    for (const b of s.buys) perLook.set(b.look, (perLook.get(b.look) || 0) + 1);
    s.burst = Math.max(0, ...perLook.values());
  }
  return { won: g.won, total: g.elapsed, stages, first, levels: { ...g.up } };
}

const min = (s) => s / 60;
const f1 = (x) => x.toFixed(1);
const pct = (a, b) => (b ? Math.round(100 * a / b) + '%' : '-').padStart(4);

const levels = (lv) => P.UPGRADES.filter(u => u.max > 1).map(u => `${u.id} ${lv[u.id]}/${u.max}`).join(', ');

function report(profile, tune) {
  const r = play(profile, tune);
  const [lo, hi] = TARGET.total[profile];
  const total = min(r.total), off = [];
  if (!r.won) off.push(`not cleared in ${f1(total)} min`);
  else if (total < lo || total > hi) off.push(`total ${f1(total)} min, target ${lo}–${hi}`);
  console.log(`\n=== ${profile}: ${r.won ? 'cleared' : 'NOT cleared'} in ${f1(total)} min (target ${lo}–${hi}) ===`);
  console.log('stage     limit    min  buys  wait   primes: hand  computers  sieve   pt by hand   s/prime by hand');
  r.stages.forEach((s, i) => {
    const notes = [];
    if (min(s.wait) > TARGET.wait) notes.push(`wait ${f1(min(s.wait))} > ${TARGET.wait}`);
    // the first stages are over in seconds, so their ratios mean nothing
    if (i > 1 && s.time > r.stages[i - 1].time * TARGET.stageRatio) notes.push(`×${f1(s.time / r.stages[i - 1].time)} the stage before`);
    const n = s.primes.hand + s.primes.helper + s.primes.sieve;
    console.log(`${String(i).padStart(5)} ${String(s.limit).padStart(9)} ${f1(min(s.time)).padStart(6)} ${String(s.buys.length).padStart(5)} ${f1(min(s.wait)).padStart(5)}`
      + `          ${pct(s.primes.hand, n)}       ${pct(s.primes.helper, n)}   ${pct(s.primes.sieve, n)}         ${pct(s.pts.hand, s.pts.hand + s.pts.helper)}   ${f1(s.handSec).padStart(15)}`
      + (notes.length ? `   ← ${notes.join(', ')}` : ''));
    for (const x of notes) off.push(`stage ${i}: ${x}`);
  });
  console.log('as each stage ends  hand  people (on trial)  training  machines  electronic   divisions/s  people  machines  electronic');
  r.stages.forEach((s, i) => {
    const L = s.levels, w = s.power, all = w.people + w.machine + w.eniac;
    if (!all) return;
    console.log(`${String(i).padStart(5)} ${String(L.hand).padStart(17)} ${String(L.helper).padStart(8)} ${('(' + Math.round(w.people / Math.pow((tune.rate && tune.rate.helperSpeed) || P.RATES.helperSpeed, L.helperSpeed)) + ')').padStart(10)} ${String(L.helperSpeed).padStart(9)} ${String(L.machine).padStart(9)} ${String(L.eniac).padStart(11)}`
      + `   ${all.toExponential(1).padStart(11)}   ${pct(w.people, all)}      ${pct(w.machine, all)}        ${pct(w.eniac, all)}`);
  });
  // How fast the shop moves. "saved for" is what a purchase cost in seconds of the stage's average income: how long it was saved for.
  console.log('stage  buys/min  s between (median)  most in one look  saved for, s (median)   bought');
  const median = (a) => { const s = [...a].sort((x, y) => x - y); return s.length ? s[s.length >> 1] : NaN; };
  r.stages.forEach((s, i) => {
    const notes = [];
    if (s.burst > TARGET.burst) notes.push(`${s.burst} bought in one look > ${TARGET.burst}`);
    const perMin = s.buys.length / min(s.time);
    if (perMin > TARGET.perMin) notes.push(`${f1(perMin)} purchases a minute > ${TARGET.perMin}`);
    const gaps = s.buys.map((b, k) => b.t - (k ? s.buys[k - 1].t : s.start));
    const income = (s.pts.hand + s.pts.helper) / s.time;
    const count = {};
    for (const b of s.buys) count[b.id] = (count[b.id] || 0) + 1;
    console.log(`${String(i).padStart(5)} ${f1(perMin).padStart(9)} ${f1(median(gaps)).padStart(19)} ${String(s.burst).padStart(17)} ${f1(median(s.buys.map(b => b.cost / income))).padStart(22)}   ${Object.entries(count).map(([k, n]) => n > 1 ? `${k} ×${n}` : k).join(', ')}`
      + (notes.length ? `   ← ${notes.join(', ')}` : ''));
    for (const x of notes) off.push(`stage ${i}: ${x}`);
  });
  {
    const t = Math.min(...Object.values(r.first)), [a, b] = TARGET.first;
    console.log(`first purchase after ${f1(t)} s (target ${a}–${b})`);
    if (t < a || t > b) off.push('first purchase');
  }
  for (const id of ['machine', 'eniac']) {
    const at = ((tune.up && tune.up[id] && tune.up[id].stage) ?? P.UPGRADES.find(u => u.id === id).stage) + 1;
    const w = r.stages[at] && r.stages[at].power;
    if (!w) continue;
    const share = w[id] / (w.people + w.machine + w.eniac);
    if (share < TARGET.newest) { console.log(`← ${id} does ${Math.round(100 * share)}% of the trial division as stage ${at} ends`); off.push(`${id} share`); }
  }
  console.log('first bought (min): ' + Object.entries(r.first).map(([k, v]) => `${k} ${f1(min(v))}`).join(', '));
  console.log('levels at the end: ' + levels(r.levels));
  console.log(off.length ? `off target: ${off.length}` : 'on target');
  return off.length;
}

// ---- trying other numbers ----
const FIELDS = ['base', 'mult', 'max', 'stage'];
function setKnob(tune, path, value) {
  const [kind, a, b] = path.split('.');
  if (kind === 'up' && P.UPGRADES.some(u => u.id === a) && FIELDS.includes(b)) ((tune.up ||= {})[a] ||= {})[b] = value;
  else if (kind === 'rate' && a in P.RATES && b === undefined) (tune.rate ||= {})[a] = value;
  else throw new Error(`unknown number: ${path}`);
  return tune;
}
function getKnob(path) {
  const [kind, a, b] = path.split('.');
  return kind === 'up' ? P.UPGRADES.find(u => u.id === a)[b] : P.RATES[a];
}

// Each number is moved about a fifth each way. Numbers that are a growth per level (2.0 = doubles) move in the part above 1,
// since the whole number is raised to the level; the stage something appears at moves by one.
const GROWTH_RATES = ['helperSpeed', 'sieveTool', 'chainMax'];
function knobs() {
  const out = [];
  for (const u of P.UPGRADES) {
    out.push([`up.${u.id}.base`, 'scale']);
    if (u.max > 1) out.push([`up.${u.id}.mult`, 'growth']);
    if (u.stage > 0) out.push([`up.${u.id}.stage`, 'step']);
  }
  for (const k in P.RATES) out.push([`rate.${k}`, GROWTH_RATES.includes(k) ? 'growth' : 'scale']);
  return out;
}
function moved(path, how, up) {
  const v = getKnob(path), f = up ? 1.25 : 0.8;
  if (how === 'step') { const s = v + (up ? 1 : -1); return s < P.STAGES.length ? s : null; }
  return +(how === 'growth' ? 1 + (v - 1) * f : v * f).toPrecision(4);
}
// plays every job ({ profile, tune }) on all cores, and gives the results in the same order
function playAll(jobs) {
  return new Promise((resolve, reject) => {
    const out = new Array(jobs.length);
    let next = 0, done = 0;
    for (let i = Math.min(os.availableParallelism(), jobs.length); i > 0; i--) {
      const w = new Worker(__filename);
      const feed = () => {
        if (next >= jobs.length) { w.terminate(); return; }
        const k = next++;
        w.once('message', (r) => { out[k] = r; process.stderr.write('.'); if (++done === jobs.length) { process.stderr.write('\n'); resolve(out); } feed(); });
        w.postMessage(jobs[k]);
      };
      w.on('error', reject);
      feed();
    }
  });
}
async function sweep(profile) {
  const jobs = [{ profile, tune: {} }], rows = [];
  for (const [path, how] of knobs()) {
    const row = { path, now: getKnob(path), values: [false, true].map(up => moved(path, how, up)), at: [] };
    for (const v of row.values) if (v !== null) { row.at.push(jobs.length); jobs.push({ profile, tune: setKnob({}, path, v) }); } else row.at.push(-1);
    rows.push(row);
  }
  const res = await playAll(jobs), base = res[0];
  console.log(`sensitivity for ${profile}: now ${f1(min(base.total))} min. For each number: the change in the total, and the stage that moved most.`);
  const signed = (x) => (x >= 0 ? '+' : '') + f1(x);
  for (const row of rows) {
    row.size = 0;
    row.cells = row.values.map((v, i) => {
      if (v === null) return '-';
      const r = res[row.at[i]];
      if (!r.won) { row.size = Infinity; return `${v}: not cleared`; }
      let most = 0;
      const d = (k) => r.stages[k].time - base.stages[k].time;
      r.stages.forEach((s, k) => { if (Math.abs(d(k)) > Math.abs(d(most))) most = k; });
      row.size = Math.max(row.size, Math.abs(r.total - base.total));
      return `${v}: ${signed(min(r.total - base.total))} (stage ${most} ${signed(min(d(most)))})`;
    });
  }
  rows.sort((a, b) => b.size - a.size);
  console.log(`${'number'.padEnd(20)} ${'now'.padStart(12)}   ${'lower'.padEnd(36)} higher`);
  for (const r of rows) console.log(`${r.path.padEnd(20)} ${String(r.now).padStart(12)}   ${r.cells[0].padEnd(36)} ${r.cells[1]}`);
}

function main() {
  const args = process.argv.slice(2);
  const names = args.filter(a => a in PROFILES);
  const tune = {};
  for (const a of args) if (a.includes('=')) { const [k, v] = a.split('='); if (!isFinite(+v)) throw new Error(`not a number: ${a}`); setKnob(tune, k, +v); }
  const unknown = args.filter(a => a !== 'sweep' && !(a in PROFILES) && !a.includes('='));
  if (unknown.length) throw new Error(`unknown argument: ${unknown.join(' ')}`);
  if (args.includes('sweep')) { sweep(names[0] || 'casual'); return; }
  if (Object.keys(tune).length) console.log('with ' + args.filter(a => a.includes('=')).join(' '));
  let off = 0;
  for (const p of names.length ? names : Object.keys(PROFILES)) off += report(p, tune);
  process.exitCode = off ? 1 : 0;
}
if (!isMainThread) parentPort.on('message', (job) => parentPort.postMessage(play(job.profile, job.tune)));
else if (require.main === module) main();
module.exports = { play, playAll, setKnob, PROFILES, TARGET };
