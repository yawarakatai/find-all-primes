// π(32,452,843) — game logic (no DOM). Works in browser and Node.
const Pi3M = (function () {
  const N = 32452843; // the 2,000,000th prime: π(N) = 2,000,000
  // The state is one byte a number, and the page draws it from a texture holding TEX_C numbers in each texel (RGBA),
  // so that the texture needs no larger a size than 4096, as before the limit was raised; that holds up to 67 million numbers.
  const TEX_W = 4096, TEX_C = 4;
  const TEX_H = Math.ceil(N / (TEX_W * TEX_C));
  const SQRT_LIMIT = Math.floor(Math.sqrt(N));
  const SIDE = Math.ceil(Math.sqrt(N)) | 1; // the side of the smallest odd square that holds N: the spiral fits in SIDE × SIDE
  // each stage is an odd square (the spiral closes into a square) whose side grows by about the same factor, ≈ 1.67 (so the area by ≈ 2.8)
  const STAGES = [25, 81, 225, 529, 1521, 4225, 11881, 32761, 91809, 255025, 714025, 1990921, 5555449, 15499969, N];
  const STAGE_BONUS = STAGES.map(() => 0);
  const ST = { UNKNOWN: 0, COMPOSITE: 1, ONE: 2, PRIME: 3, FAKE: 4, PROBABLE: 5, SIEVE: 6 };

  // ---- truth (computed once) ----
  let TRUTH = null;
  function truth() {
    if (TRUTH) return TRUTH;
    // A sieve of one bit for each odd number: bit i stands for 2i + 1 and is set when that is composite.
    // (A table of smallest prime factors, two bytes a number, took 30 times the memory.)
    const half = (N + 1) >> 1, comp = new Uint8Array((half >> 3) + 1);
    for (let i = 1; 2 * i + 1 <= SQRT_LIMIT; i++) {
      if (comp[i >> 3] & (1 << (i & 7))) continue;
      const p = 2 * i + 1;
      for (let j = (p * p - 1) / 2; j < half; j += p) comp[j >> 3] |= 1 << (j & 7);
    }
    const isPrime = (n) => n === 2 || (n > 2 && n <= N && (n & 1) === 1 && !(comp[n >> 4] & (1 << ((n >> 1) & 7))));
    const small = []; // the primes the sieve can use, and a few beyond √N
    for (let p = 2; p <= SQRT_LIMIT + 50; p++) if (isPrime(p)) small.push(p);
    // smallest prime factor of a composite, 0 for a prime; only needed now and then, to show a factor
    const factor = (n) => { for (const p of small) { if (p * p > n) break; if (n % p === 0) return p; } return 0; };
    // one pass over the primes: how many there are up to each stage's limit, the palindromes among them, and the twin pairs
    // special primes (all ≤ N): small sets listed, palindromes found here; twins are checked on the fly in the game
    const special = {
      mersenne: [3, 7, 31, 127, 8191, 131071, 524287],
      fermat: [3, 5, 17, 257, 65537],
      fibonacci: [2, 3, 5, 13, 89, 233, 1597, 28657, 514229],
      palindrome: [2],
    };
    const stagePrimes = STAGES.map(() => 0);
    let count = 1, si = 0, twinPairs = 0, last = 2; // 2 is counted; the loop takes the odd numbers
    for (let n = 3; n <= N; n += 2) {
      while (STAGES[si] < n) stagePrimes[si++] = count;
      if (comp[n >> 4] & (1 << ((n >> 1) & 7))) continue;
      count++;
      if (n - last === 2) twinPairs++;
      last = n;
      let r = 0; for (let m = n; m > 0; m = (m - m % 10) / 10) r = r * 10 + m % 10;
      if (r === n) special.palindrome.push(n);
    }
    while (si < STAGES.length) stagePrimes[si++] = count;
    const idx = new Int16Array(SQRT_LIMIT + 51).fill(-1);
    small.forEach((p, i) => { idx[p] = i; });
    const specialOf = new Map();
    for (const [k, list] of Object.entries(special)) for (const n of list) { if (!specialOf.has(n)) specialOf.set(n, []); specialOf.get(n).push(k); }
    TRUTH = { isPrime, factor, small, stagePrimes, total: count, idx, special, specialOf, twinPairs };
    return TRUTH;
  }

  function digits(n) { let d = 1; while (n >= 10) { n = Math.floor(n / 10); d++; } return d; }
  function powmod(b, e, m) {
    let r = 1; b %= m;
    while (e > 0) { if (e & 1) r = (r * b) % m; b = (b * b) % m; e = Math.floor(e / 2); }
    return r;
  }

  // ---- the Ulam spiral: n <-> cell (cell y grows downward) ----
  function spiralN(x, yDown) {
    const y = -yDown;
    const k = Math.max(Math.abs(x), Math.abs(y));
    if (k === 0) return 1;
    const b = (2 * k - 1) * (2 * k - 1);
    if (x === k && y > -k) return b + (y + k);
    if (y === k && x < k) return b + 2 * k + (k - x);
    if (x === -k && y < k) return b + 4 * k + (k - y);
    return b + 6 * k + (x + k);
  }
  function spiralXY(n) {
    if (n === 1) return [0, 0];
    const k = Math.ceil((Math.sqrt(n) - 1) / 2);
    const b = (2 * k - 1) * (2 * k - 1);
    const off = n - b;
    let x, y;
    if (off <= 2 * k) { x = k; y = -k + off; }
    else if (off <= 4 * k) { x = k - (off - 2 * k); y = k; }
    else if (off <= 6 * k) { x = -k; y = k - (off - 4 * k); }
    else { x = -k + (off - 6 * k); y = -k; }
    return [x, -y];
  }
  function cellToN(x, y) { const n = spiralN(x, y); return n >= 1 && n <= N ? n : -1; }
  const nToCell = spiralXY;

  // ---- upgrades ----
  const CATEGORIES = [['hand', '試し割り'], ['idea', 'ひらめき'], ['helper', '計算手'], ['sieve', '篩']];
  // The numbers the balance is made of. createGame(tune) can replace any of them, so analyze.js can try a change without editing this file.
  // stage: everything new appears when a stage begins (0 = the start). Hidden until then, except the next one in the list, shown as ??? with its hint.
  // req = must own that one first
  const UPGRADES = [
    { id: 'hand', cat: 'hand', base: 100, mult: 2, max: 15, stage: 0 }, // the first level is what makes a long press divide at all
    { id: 'mark', cat: 'hand', base: 200, mult: 1, max: 1, stage: 0 }, // lets the player mark composites
    { id: 'odd', cat: 'idea', base: 150, mult: 1, max: 1, stage: 1 },
    { id: 'sqrt', cat: 'idea', base: 600, mult: 1, max: 1, stage: 2 },
    { id: 'table', cat: 'idea', base: 8000, mult: 1, max: 1, stage: 3 },
    { id: 'segment', cat: 'idea', base: 3e7, mult: 1, max: 1, stage: 9 },
    { id: 'mr', cat: 'idea', base: 3e8, mult: 1, max: 1, stage: 10 },
    { id: 'helper', cat: 'helper', base: 5000, mult: 1.5, max: 120, stage: 4 },
    { id: 'helperSpeed', cat: 'helper', base: 15000, mult: 2.2, max: 8, req: 'helper', stage: 4 },
    { id: 'machine', cat: 'helper', base: 1e7, mult: 2.2, max: 60, stage: 8 },
    { id: 'eniac', cat: 'helper', base: 1.5e9, mult: 5, max: 30, stage: 11 },
    { id: 'moore', cat: 'helper', base: 5e10, mult: 4, max: 20, req: 'eniac', stage: 12 },
    { id: 'sieve', cat: 'sieve', base: 50000, mult: 1, max: 1, stage: 5 },
    { id: 'sieveTool', cat: 'sieve', base: 300000, mult: 8, max: 40, req: 'sieve', stage: 5 },
    { id: 'autoSieve', cat: 'sieve', base: 2e10, mult: 1, max: 1, stage: 13 }, // the last two stages: by hand, stage 13 alone would be 196 primes to click one after another
  ];
  const RATES = {
    handStep: 2, // hits a second each level of the hand adds to a long press
    helperSpeed: 1.5, // each level of training multiplies a computer's speed by this
    machine: 10, eniac: 1000, // how many of your computers one machine is worth, trained as they are
    moore: 1.5, // each level of Moore's law multiplies the electronic computers' speed by this
    // Every prime in the sieve has a sieve worker of its own, hired when the prime is put in.
    sieve: 32, sieveTool: 2, segment: 4, // numbers a second for each sieve worker; ×sieveTool for each level, ×segment once segmented
    sievePrice: 10000, sieveGrowth: 1.02, // hiring the first sieve worker, and how the price grows with each one (about 750 are hired in a game)
    chainStep: 0.1, chainMax: 3, // primes found by hand in a row: each one adds chainStep to the multiplier, up to chainMax
  };
  const SPECIAL_MULT = { twin: 2, palindrome: 5, fibonacci: 10, mersenne: 20, fermat: 20 };

  // tune: { up: { id: { base, mult, max, stage } }, rate: { … } } — only what differs from the tables above
  function createGame(tune = {}) {
    const T = truth();
    const ups = UPGRADES.map(u => {
      const v = { ...u, ...(tune.up && tune.up[u.id]) };
      v.unlock = g => g.stage >= v.stage;
      return v;
    });
    const UP_BY_ID = Object.fromEntries(ups.map(u => [u.id, u]));
    const R = { ...RATES, ...tune.rate };
    const g = {
      N, TEX_W, TEX_H, SQRT_LIMIT, ST, UPGRADES: ups, CATEGORIES, STAGES, TOTAL_PRIMES: T.total,
      state: new Uint8Array(TEX_W * TEX_C * TEX_H),
      points: 0, found: 0, probable: 0, fakes: 0, elapsed: 0, won: false, wonAt: 0,
      stage: 0, limit: STAGES[0],
      up: Object.fromEntries(ups.map(u => [u.id, 0])),
      // sieve: for each prime, the next multiple still to cross (0 = never used)
      nextMul: new Float64Array(SQRT_LIMIT + 51), waves: [], autoT: 0, crosses: 0,
      proven: 1, proofDirty: false, reveal: null, clearing: null, readyIdx: 0,
      hand: null, lastHit: -9, partial: new Map(), mSlots: [], eSlots: [], helpers: [], sieved: 0, helperCursor: 2, helperIdle: 0, reserved: new Set(),
      dirtyMin: Infinity, dirtyMax: -1,
      chain: 0, bestChain: 0,
      marks: new Set(), // numbers the player has marked as composite: a note of their own, which the hand then leaves alone
      found_special: { twin: 0, palindrome: 0, fibonacci: 0, mersenne: 0, fermat: 0 }, complete: {},
      onEvent: null,
    };
    g.state[0] = ST.ONE;
    mark(0);

    function emit(type, data) { if (g.onEvent) g.onEvent(type, data); }
    function mark(i) { if (i < g.dirtyMin) g.dirtyMin = i; if (i > g.dirtyMax) g.dirtyMax = i; }
    function setSt(n, s) { g.state[n - 1] = s; mark(n - 1); if (g.marks.size) g.marks.delete(n); } // a settled number needs no note

    // rates
    g.handRate = (lv = g.up.hand) => (1 + R.handStep * lv) * setBoost('fibonacci'); // hits per second, however you hit (click, hold or sweep)
    g.helperRate = (lv = g.up.helperSpeed) => Math.pow(R.helperSpeed, lv) * setBoost('palindrome');
    g.perSieveWorker = (lv = g.up.sieveTool) => R.sieve * Math.pow(R.sieveTool, lv) * setBoost('fermat') * (g.up.segment ? R.segment : 1);
    g.waveRate = (lv = g.up.sieveTool) => g.perSieveWorker(lv); // numbers each wave advances per second: every wave has its own worker
    g.sieveCost = () => Math.ceil(R.sievePrice * Math.pow(R.sieveGrowth, g.sieved)); // hiring the worker for the next prime put into the sieve
    g.eniacRate = (lv = g.up.moore) => R.eniac * Math.pow(R.moore, lv); // how many computers one electronic computer is worth
    g.sieveOn = () => g.up.sieve > 0;
    g.stagePrimes = () => T.stagePrimes[g.stage];
    g.SPECIAL_MULT = SPECIAL_MULT;
    g.specialTotals = () => ({ twin: T.twinPairs, palindrome: T.special.palindrome.length, fibonacci: T.special.fibonacci.length, mersenne: T.special.mersenne.length, fermat: T.special.fermat.length });
    g.specialList = (k) => T.special[k];
    g.chainMult = (c = g.chain) => Math.min(R.chainMax, 1 + R.chainStep * Math.max(0, c - 1));
    // collected sets keep helping: Mersenne doubles all pt, Fermat doubles the sieve, Fibonacci doubles your hold speed, palindromes double the computers
    const setBoost = (k) => g.complete[k] ? 2 : 1;
    g.prevStagePrimes = () => g.stage ? T.stagePrimes[g.stage - 1] : 0;
    g.primeAt = (k) => T.small[k];
    g.used = (p) => g.nextMul[p] > 0;
    g.cost = (id) => { const u = UP_BY_ID[id]; return Math.ceil(u.base * Math.pow(u.mult, g.up[id])); };
    g.isUnlocked = (id) => UP_BY_ID[id].unlock(g);
    g.needs = (id) => { const r = UP_BY_ID[id].req; return r && !g.up[r] ? r : null; };
    g.canBuy = (id) => g.isUnlocked(id) && !g.needs(id) && g.up[id] < UP_BY_ID[id].max && g.points >= g.cost(id);
    g.visibleUpgrades = () => {
      const out = []; let teased = false;
      for (const u of ups) {
        if (u.unlock(g)) out.push({ u, locked: false });
        else if (!teased) { out.push({ u, locked: true }); teased = true; }
      }
      return out; // the next locked one is shown as ???
    };
    g.buy = (id) => {
      if (!g.canBuy(id)) return false;
      g.points -= g.cost(id); g.up[id]++;
      if (id === 'helper') g.helpers.push(null);
      if (id === 'machine') g.mSlots.push(null);
      if (id === 'eniac') g.eSlots.push(null);
      if (id === 'sieve') g.proofDirty = true;
      emit('buy', { id, level: g.up[id] });
      return true;
    };

    function addPoints(x) { g.points = Math.max(0, g.points + x); }

    function confirmPrime(n, src) {
      const prev = g.state[n - 1];
      if (prev === ST.PRIME || prev === ST.SIEVE) return;
      if (prev === ST.PROBABLE) g.probable--;
      setSt(n, ST.PRIME);
      g.found++;
      // which special kinds this prime is (a twin counts when it completes a pair)
      const kinds = (T.specialOf.get(n) || []).slice();
      const isF = (m) => m >= 2 && m <= N && (g.state[m - 1] === ST.PRIME || g.state[m - 1] === ST.SIEVE);
      if (isF(n - 2) || isF(n + 2)) kinds.push('twin');
      for (const k of kinds) {
        g.found_special[k] += (k === 'twin' && isF(n - 2) && isF(n + 2)) ? 2 : 1;
        const tot = g.specialTotals()[k];
        if (!g.complete[k] && g.found_special[k] >= tot) { g.complete[k] = true; emit('setComplete', { kind: k }); }
      }
      const special = kinds.reduce((m, k) => Math.max(m, SPECIAL_MULT[k]), 1);
      let chain = 0;
      if (src === 'hand') { g.chain++; chain = g.chain; if (g.chain > g.bestChain) g.bestChain = g.chain; }
      const gain = src === 'sieve' ? 0 : n * special * (src === 'hand' ? g.chainMult() : 1) * setBoost('mersenne');
      addPoints(gain); // a prime dug by trial division is worth its value (more if special, more in a chain); the sieve earns nothing
      emit('prime', { n, src, gain, kinds, special, chain });
      if (g.found === T.stagePrimes[g.stage] && !g.clearing) startClear();
    }
    function eliminate(n, src, factor) {
      const prev = g.state[n - 1];
      if (prev === ST.PROBABLE) {
        g.probable--; g.fakes++; setSt(n, ST.FAKE); addPoints(-10 * digits(n));
        emit('fake', { n, factor: factor || T.factor(n) });
        return true;
      }
      if (prev !== ST.UNKNOWN) return false;
      setSt(n, ST.COMPOSITE);
      return true;
    }

    // ---- stages: when every prime is found, the rest must be composite; they darken, then the next stage opens ----
    function startClear() {
      g.clearing = { cur: 2, to: g.limit, t: 0, dur: Math.min(1.2, 0.4 + g.limit / 2e6) };
      emit('stageComplete', { stage: g.stage, limit: g.limit });
    }
    function stepClear(dt) {
      const c = g.clearing;
      c.t += dt;
      const target = c.t >= c.dur ? c.to : Math.floor(2 + (c.to - 2) * c.t / c.dur);
      for (; c.cur <= target; c.cur++) {
        const st = g.state[c.cur - 1];
        if (st === ST.UNKNOWN || st === ST.PROBABLE) { g.partial.delete(c.cur); eliminate(c.cur, 'clear'); }
      }
      if (c.cur > c.to) {
        g.clearing = null;
        if (g.hand && g.state[g.hand.n - 1] !== ST.UNKNOWN) g.hand = null;
        for (let i = 0; i < g.helpers.length; i++) if (g.helpers[i] && g.state[g.helpers[i].n - 1] !== ST.UNKNOWN) g.helpers[i] = null;
        const L = g.limit;
        addPoints(STAGE_BONUS[g.stage]);
        if (g.stage === STAGES.length - 1) { g.won = true; g.wonAt = g.elapsed; emit('win', {}); return; }
        g.stage++; g.limit = STAGES[g.stage]; g.helperCursor = g.limit;
        emit('stage', { stage: g.stage, from: L, limit: g.limit, bonus: STAGE_BONUS[g.stage - 1] });
        // primes already used in the sieve carry on into the new area
        for (const p of T.small) { if (p > SQRT_LIMIT) break; if (g.used(p) && g.nextMul[p] <= g.limit) startWave(p, true); }
        g.proofDirty = true;
        checkReady();
      }
    }

    // ---- sieve: a prime's multiples are crossed out in increasing order (on the spiral: from the centre outwards) ----
    function startWave(p, cont) {
      if (g.waves.some(w => w.p === p)) return;
      g.waves.push({ p, front: g.nextMul[p] - p });
      emit('wave', { p, cont: !!cont });
    }
    // a prime can join the sieve once the sieve has settled everything below p² (its multiples start there)
    g.isReady = (p) => p >= 2 && p <= SQRT_LIMIT && !g.used(p) && g.state[p - 1] === ST.PRIME && p * p <= g.limit && p * p - 1 <= g.proven;
    function checkReady() {
      while (g.readyIdx < T.small.length) {
        const p = T.small[g.readyIdx];
        if (p > SQRT_LIMIT || p * p > g.limit || p * p - 1 > g.proven) break;
        if (!g.used(p)) emit('ready', { p });
        g.readyIdx++;
      }
    }
    function applySieve(p, auto) {
      if (!g.sieveOn() || !g.isReady(p)) return false;
      const c = g.sieveCost();
      if (g.points < c) return false;
      g.points -= c; g.sieved++;
      g.nextMul[p] = p * p;
      setSt(p, ST.SIEVE);
      startWave(p);
      emit('sieve', { p, auto: !!auto });
      g.proofDirty = true;
      return true;
    }
    g.applySieve = applySieve;
    const ringOf = (n) => Math.ceil((Math.sqrt(n) - 1) / 2);
    // every wave sweeps the numbers at the same speed, so they move outwards together (and the proof follows evenly)
    function stepWaves(dt) {
      if (!g.waves.length) return;
      const v = g.waveRate() * dt, L = g.limit;
      const rang = [];
      for (let i = g.waves.length - 1; i >= 0; i--) {
        const w = g.waves[i], p = w.p;
        const before = w.front;
        w.front = Math.min(L, w.front + v);
        let m = g.nextMul[p];
        while (m <= w.front) {
          emit('cross', { n: m, p, fresh: eliminate(m, 'sieve', p) });
          m += p; g.crosses++;
        }
        g.nextMul[p] = m;
        if (ringOf(Math.max(2, before)) !== ringOf(Math.max(2, w.front))) rang.push(p);
        if (m > L) { g.waves.splice(i, 1); emit('waveDone', { p, limit: L }); }
      }
      if (rang.length) emit('ring', { primes: rang.sort((a, b) => a - b), n: Math.floor(g.waves.length ? g.waves[0].front : L) });
      g.proofDirty = true;
    }
    // largest X such that every n ≤ X is settled: all primes ≤ √n have crossed their multiples past n
    function computeProven() {
      const L = g.limit;
      let X = Math.min(3, L), M = Infinity;
      for (let k = 0; k < T.small.length; k++) {
        const p = T.small[k];
        if (p * p > L) return L;
        M = Math.min(M, g.used(p) ? g.nextMul[p] - 1 : 0);
        const q = T.small[k + 1];
        const segEnd = Math.min(q * q - 1, L);
        if (M >= segEnd) { X = segEnd; if (X >= L) return L; continue; }
        return M >= p * p ? M : X;
      }
      return X;
    }
    function updateProof() {
      g.proofDirty = false;
      const X = computeProven();
      if (X <= g.proven) return;
      if (!g.reveal) g.reveal = { cur: g.proven + 1, to: X };
      else g.reveal.to = X;
      g.proven = X;
      checkReady();
    }
    // proven cells turn into primes a little at a time, so the gold spreads outwards behind the waves
    function stepReveal(dt) {
      const r = g.reveal;
      const per = Math.max(60, Math.ceil((r.to - r.cur + 1) * Math.min(1, dt * 2.5)));
      const end = Math.min(r.to, r.cur + per - 1);
      for (; r.cur <= end; r.cur++) {
        const n = r.cur, st = g.state[n - 1];
        if ((st === ST.UNKNOWN || st === ST.PROBABLE) && T.isPrime(n)) {
          g.partial.delete(n); if (g.hand && g.hand.n === n) g.hand = null;
          confirmPrime(n, 'sieve');
          emit('proved', { n });
        }
      }
      if (r.cur > r.to) g.reveal = null;
    }
    g.provenBound = () => g.proven;
    // which primes ≤ √n has the sieve not yet carried past n (for the tooltip)
    g.missingFor = (n) => {
      const out = [];
      for (const p of T.small) { if (p * p > n) break; if (!g.used(p) || g.nextMul[p] <= n) { out.push(p); if (out.length >= 4) break; } }
      return out;
    };

    // ---- trial division jobs ----
    function newJob(n) { return { n, d: 2, divs: 0, acc: 0, vis: 0 }; }
    // the largest divisor still worth trying: n − 1 at first, √n once you know why
    const lastDivisor = (n) => g.up.sqrt ? Math.floor(Math.sqrt(n)) : n - 1;
    function nextDivisor(job, d) {
      let x = d === 2 ? 3 : g.up.odd ? d + 2 : d + 1;
      if (g.up.table) while (x <= lastDivisor(job.n)) { const s = g.state[x - 1]; if (s !== ST.COMPOSITE && s !== ST.FAKE && s !== ST.ONE) break; x += g.up.odd ? 2 : 1; }
      return x;
    }
    const MR_BASES = [2, 3, 5, 7]; // enough to decide every n below 3.2 billion
    function stepJob(job, ops, src) {
      if (job.mr !== undefined) {
        // one round with base b costs about log₂ n multiplications (square-and-multiply)
        const per = Math.ceil(Math.log2(job.n));
        while (ops-- > 0) {
          job.sub = (job.sub || 0) + 1;
          if (job.sub < per) continue;
          job.sub = 0;
          const b = MR_BASES[job.mr];
          job.divs++;
          if (!T.isPrime(job.n) && b === 2 || (job.n % b === 0 && job.n !== b)) { job.factor = T.factor(job.n) || b; emit('div', { n: job.n, d: b, hit: true, src }); return 'composite'; }
          emit('div', { n: job.n, d: b, hit: false, src });
          if (++job.mr >= MR_BASES.length) return 'prime';
        }
        return null;
      }
      while (ops-- > 0) {
        const d = job.d;
        if (d > lastDivisor(job.n)) return 'prime';
        job.divs++;
        if (job.n % d === 0) { job.factor = d; emit('div', { n: job.n, d, hit: true, src }); return 'composite'; }
        emit('div', { n: job.n, d, hit: false, src });
        job.d = nextDivisor(job, d);
      }
      return job.d > lastDivisor(job.n) ? 'prime' : null;
    }
    function finishJob(job, res, src) {
      g.reserved.delete(job.n);
      const st = g.state[job.n - 1];
      if (st !== ST.UNKNOWN && st !== ST.PROBABLE) return;
      if (res === 'prime') { emit('jobPrime', { n: job.n, divs: job.divs, src }); confirmPrime(job.n, src); }
      else { eliminate(job.n, src, job.factor); if (src === 'hand' && g.chain) { emit('chainBreak', { chain: g.chain }); g.chain = 0; } emit('jobComposite', { n: job.n, factor: job.factor, divs: job.divs, src }); }
    }
    // progress in whole steps, by how far the divisor has got towards √n
    g.jobProgress = (j) => { const m = lastDivisor(j.n); return m < 2 ? 1 : Math.min(1, (j.d - 2) / (m - 1)); };
    // how many divisions a prime n would need, without and with the 素数表
    // divisions still to go on n before it is known to be prime (counting from where its work has got to), with what you know now
    g.remainingFor = (n) => {
      const j = g.partial.get(n) || g.helpers.find(x => x && x.n === n);
      let d = j ? j.d : 2, c = 0;
      const m = lastDivisor(n);
      while (d <= m) { c++; d = nextDivisor({ n }, d); }
      return c;
    };

    // The player's own guess that n is composite. It settles nothing: the computers and the sieve still work on n,
    // and a prime marked by mistake still has to be found. Only the hand skips it, so a sweep cannot break a chain on it.
    g.setMark = (n, on) => {
      if (!g.up.mark || n < 2 || n > g.limit || g.state[n - 1] !== ST.UNKNOWN || g.marks.has(n) === on) return false;
      if (on) { g.marks.add(n); if (g.hand && g.hand.n === n) g.hand = null; } else g.marks.delete(n);
      return true;
    };

    // returns null, or { code, a: [args] } for the page to show as a message
    g.clickCell = (n) => {
      if (n < 1 || n > N) return null;
      if (n > g.limit) return { code: 'locked', a: [n, g.limit] };
      const st = g.state[n - 1];
      if (st === ST.PRIME || st === ST.SIEVE) {
        if (!g.sieveOn()) return { code: 'isPrime', a: [n] };
        if (n > SQRT_LIMIT) return { code: 'tooBig', a: [n] };
        if (g.used(n)) return { code: 'used', a: [n] };
        if (n * n > g.limit) return { code: 'noMultiples', a: [n, g.limit] };
        if (n * n - 1 > g.proven) return { code: 'notReady', a: [n, n * n] };
        if (!applySieve(n)) return { code: 'sievePay', a: [n, g.sieveCost()] };
        return null;
      }
      if (st === ST.UNKNOWN || st === ST.PROBABLE) {
        if (g.marks.has(n)) return { code: 'marked', a: [n] };
        g.hit(n, true);
        return null;
      }
      if (st === ST.ONE) return { code: 'one', a: [] };
      return null;
    };

    // one manual division of n (a click, one beat of a long press, or a cell swept over); work on each cell is kept,
    // and hitting a cell a computer is on just helps that computer along
    // clicks are never limited (mash away); holding and sweeping hit at most handRate times a second
    g.handReady = () => g.up.hand > 0 && g.elapsed - g.lastHit >= 1 / g.handRate() - 1e-6;
    g.hit = (n, click) => {
      if (n < 2 || n > g.limit || g.marks.has(n)) return false;
      if (!click) { if (!g.handReady()) return false; g.lastHit = g.elapsed; }
      const st = g.state[n - 1];
      if (st !== ST.UNKNOWN && st !== ST.PROBABLE) return false;
      const hi = g.reserved.has(n) ? g.helpers.findIndex(j => j && j.n === n) : -1;
      if (hi >= 0) {
        const j = g.helpers[hi], r = stepJob(j, 1, 'hand');
        if (r) { g.helpers[hi] = null; finishJob(j, r, 'hand'); }
        return true;
      }
      let j = g.partial.get(n);
      if (!j) { j = newJob(n); g.partial.set(n, j); }
      g.hand = j;
      const r = stepJob(j, 1, 'hand');
      if (r) { g.partial.delete(n); if (g.hand === j) g.hand = null; finishJob(j, r, 'hand'); }
      return true;
    };

    // ---- tick ----
    g.tick = (dt) => {
      if (g.won) return;
      g.elapsed += dt;
      if (g.clearing) { stepClear(dt); return; }
      if (g.partial.size > 0 && Math.random() < dt * 2) for (const [n] of g.partial) { const st = g.state[n - 1]; if (st !== ST.UNKNOWN && st !== ST.PROBABLE) g.partial.delete(n); }
      // hand
      // computers (people), mechanical calculators (×10) and electronic computers (×1000) all work the same way
      const pick = () => {
        // they work from the outer edge of the stage inwards, the opposite way to the sieve
        if (g.helperCursor > g.limit) g.helperCursor = g.limit;
        while (g.helperCursor > g.proven && g.helperCursor >= 2 && (g.state[g.helperCursor - 1] !== ST.UNKNOWN || g.reserved.has(g.helperCursor))) g.helperCursor--;
        if (g.helperCursor <= g.proven || g.helperCursor < 2) { g.helperIdle += dt; if (g.helperIdle > 2) { g.helperCursor = g.limit; g.helperIdle = 0; } return null; }
        const c = g.helperCursor, j = g.partial.get(c) || newJob(c); g.partial.delete(c); if (g.hand === j) g.hand = null; g.reserved.add(c); g.helperCursor--;
        if (g.up.mr) j.mr = 0;
        return j;
      };
      let budget = 300000; // work per tick, so a huge farm cannot freeze the page
      const work = (slots, rate) => {
        for (let i = 0; i < slots.length && !g.clearing; i++) {
          let j = slots[i];
          if (j) { const st = g.state[j.n - 1]; if (st !== ST.UNKNOWN && st !== ST.PROBABLE) { g.reserved.delete(j.n); j = slots[i] = null; } }
          if (!slots.acc) slots.acc = [];
          const acc = (slots.acc[i] || 0) + rate * dt;
          let ops = Math.floor(acc);
          slots.acc[i] = acc - ops;
          while (ops > 0 && budget > 0 && !g.clearing) {
            if (!j) { j = slots[i] = pick(); if (!j) break; }
            ops--; budget--;
            const r = stepJob(j, 1, 'helper');
            if (r) { slots[i] = null; finishJob(j, r, 'helper'); j = null; }
          }
        }
      };
      if (g.helpers.length) work(g.helpers, g.helperRate());
      // A machine is worth a fixed number of computers as they are now, training included. When it was worth that many
      // untrained ones, training alone outgrew both machines within a few levels and they did under 6 % of the work (BALANCE.md).
      if (g.mSlots.length) work(g.mSlots, R.machine * g.helperRate());
      if (g.eSlots.length) work(g.eSlots, g.eniacRate() * g.helperRate());
      if (g.clearing) return;
      stepWaves(dt);
      if (g.proofDirty && g.sieveOn()) updateProof();
      if (g.reveal && !g.clearing) stepReveal(dt);
      if (g.clearing) return;
      // automatic sieving
      if (g.up.autoSieve) {
        g.autoT += dt;
        if (g.autoT > 0.3) {
          g.autoT = 0;
          for (const p of T.small) { if (p * p > g.limit) break; if (g.isReady(p) && !applySieve(p, true)) break; } // stops at the first it cannot pay for
        }
      }
    };

    // ---- save / load ----
    g.serialize = () => ({
      v: 11, state: g.state.slice(), points: g.points, up: { ...g.up }, fakes: g.fakes,
      elapsed: g.elapsed, won: g.won, wonAt: g.wonAt, stage: g.stage, nextMul: Array.from(g.nextMul),
      helperCursor: g.helperCursor, proven: g.proven, chain: g.chain, bestChain: g.bestChain,
      marks: [...g.marks],
    });
    g.load = (s) => {
      // a shorter state is a save from before the limit was raised: it holds the first numbers, and the rest are still unknown
      if (!s || s.v !== 11 || !s.state || s.state.length > g.state.length) return false;
      g.state.fill(0); g.state.set(s.state); g.points = s.points; Object.assign(g.up, { mark: 1 }, s.up); // marking was free in a save that does not know it, and its marks must still come off
      for (const u of ups) g.up[u.id] = Math.min(g.up[u.id], u.max); // a save from before a maximum was lowered
      g.fakes = s.fakes || 0; g.elapsed = s.elapsed || 0; g.wonAt = s.wonAt || 0;
      g.stage = s.stage || 0; g.limit = STAGES[g.stage];
      g.won = !!s.won && g.stage === STAGES.length - 1; // won under a lower limit: there is more to do g.proven = s.proven || 1;
      g.nextMul.set(s.nextMul || []); g.helperCursor = s.helperCursor || 2;
      // A save from when computers were split between trial division and the sieve: they all divide again,
      // and the primes already in the sieve count as hired.
      g.helpers = new Array(g.up.helper).fill(null); g.mSlots = new Array(g.up.machine || 0).fill(null); g.eSlots = new Array(g.up.eniac || 0).fill(null); g.hand = null; g.partial.clear(); g.reserved.clear();
      g.waves = []; g.reveal = null; g.clearing = null;
      g.sieved = 0;
      for (const p of T.small) { if (p > SQRT_LIMIT) break; if (!g.used(p)) continue; g.sieved++; if (g.nextMul[p] <= g.limit) g.waves.push({ p, front: g.nextMul[p] - p }); }
      g.found = 0; g.probable = 0;
      for (let n = 1; n <= N; n++) {
        const st = g.state[n - 1];
        if (st === ST.PROBABLE) g.probable++;
        else if (st === ST.PRIME || st === ST.SIEVE) g.found++;
      }
      g.chain = s.chain || 0; g.bestChain = s.bestChain || 0;
      g.marks = new Set((s.marks || []).filter(n => n >= 2 && n <= g.limit && g.state[n - 1] === ST.UNKNOWN)); // saves from before marks have none
      { const isF = (m) => m >= 2 && m <= N && (g.state[m - 1] === ST.PRIME || g.state[m - 1] === ST.SIEVE);
        for (const k in g.found_special) g.found_special[k] = 0;
        for (const [k, list] of Object.entries(T.special)) g.found_special[k] = list.filter(isF).length;
        for (let p = 3; p + 2 <= N; p += 2) if (isF(p) && isF(p + 2)) g.found_special.twin++;
        const tot = g.specialTotals(); g.complete = {}; for (const k in tot) if (g.found_special[k] >= tot[k]) g.complete[k] = true; }
      g.proofDirty = true; g.readyIdx = 0;
      g.dirtyMin = 0; g.dirtyMax = g.state.length - 1;
      return true;
    };
    return g;
  }

  // ---- the hard mode (HARD.md): pick the primes in order, by eye, with nothing to help; the first wrong pick ends the run ----
  function createHard() {
    const T = truth();
    const h = {
      state: new Uint8Array(TEX_W * TEX_C * TEX_H), limit: 0, dirtyMin: 0, dirtyMax: 0,
      last: 1, count: 0, won: false,
      over: null, // { n: the pick, due: the prime that was next, factor: a factor of n, 0 when n is prime }
      // The player's own notes that a number is composite, as in the game. They tell nothing (a prime can be marked), and a
      // marked number cannot be picked, so a stray press on it is not the end. Allowed by the author, 2026-12-05 (HARD.md).
      marks: new Set(),
    };
    h.state[0] = ST.ONE;
    const set = (n, s) => { h.state[n - 1] = s; if (n - 1 < h.dirtyMin) h.dirtyMin = n - 1; if (n - 1 > h.dirtyMax) h.dirtyMax = n - 1; };
    const nextPrime = (n) => { let m = n + 1; while (m <= N && !T.isPrime(m)) m++; return m; };
    // The board is open to one ring of the spiral beyond the ring of the last prime found. That is always far enough for the
    // next prime (a ring has 8k cells, the gaps between primes below N are a few hundred at most), and the edge, which
    // follows the last prime found and not the next one, gives nothing away.
    const open = () => { const s = Math.ceil(Math.sqrt(h.last)) | 1; h.limit = Math.min(N, (s + 2) * (s + 2)); };
    open();
    h.due = () => nextPrime(h.last);
    const inPlay = (n) => !h.over && !h.won && n > h.last && n <= h.limit;
    h.setMark = (n, on) => {
      if (!inPlay(n) || h.marks.has(n) === on) return false;
      if (on) h.marks.add(n); else h.marks.delete(n);
      return true;
    };
    // 'prime', 'over', or null when the pick means nothing (a number already passed, a marked one, one beyond the board, or the run is done)
    h.pick = (n) => {
      if (!inPlay(n) || h.marks.has(n)) return null;
      const due = nextPrime(h.last);
      if (n !== due) { h.over = { n, due, factor: T.isPrime(n) ? 0 : T.factor(n) }; return 'over'; }
      for (let m = h.last + 1; m < n; m++) { set(m, ST.COMPOSITE); h.marks.delete(m); } // passing over them was the player's call that they are composite
      set(n, ST.PRIME); h.count++; h.last = n; open();
      if (h.count === T.total) h.won = true;
      return 'prime';
    };
    return h;
  }

  // Where the view's centre has to go for the cell (x, y) to be on it: null when the whole cell is already on it (the view
  // stays put), else moved as little as will show it, a margin clear of the edge (a cell, less on a small view). The view is
  // w × h pixels at scale pixels a cell, centred on (cx, cy). It used to centre on the cell whenever it came within two
  // cells of the edge: in a half-wide window the board is six cells high, and the view jumped at almost every pick (HARD.md).
  function panToShow(cx, cy, scale, w, h, x, y) {
    const hw = w / 2 / scale, hh = h / 2 / scale;
    if (x >= cx - hw && x + 1 <= cx + hw && y >= cy - hh && y + 1 <= cy + hh) return null;
    const m = Math.min(1, hw / 2, hh / 2);
    const along = (c, half, v) => v - m < c - half ? v - m + half : v + 1 + m > c + half ? v + 1 + m - half : c;
    return [along(cx, hw, x), along(cy, hh, y)];
  }

  return { createGame, createHard, panToShow, ST, N, TEX_W, TEX_C, TEX_H, SIDE, SQRT_LIMIT, STAGES, UPGRADES, RATES, cellToN, nToCell, truth };
})();
if (typeof module !== 'undefined' && module && module.exports) module.exports = Pi3M;
