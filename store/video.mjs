// A short square video of a whole game: a bot plays through the debug handle in headless Chromium, and every frame of the
// video is one screenshot. The game only moves when this script moves it, so the pace is set here and not by the clock:
// each stage gets a fixed number of frames, however long it takes in the game.
// The sound is the game's own. The page is given an OfflineAudioContext in place of its AudioContext, which is rendered
// one video frame at a time (suspended at every frame's time while the game is moved), and the page's clock is the
// video's, so what the game schedules "now" lands on the frame that shows it.
//   node store/video.mjs <index.html> <frames dir> <chromium profile dir> [scale, 1 or 2] [last stage, for a trial]
// writes f00000.png … and sound.wav into the frames dir
import { spawn } from 'node:child_process';
import { writeFileSync, mkdirSync } from 'node:fs';

const [, , indexPath, outDir, profile, scaleArg, lastArg] = process.argv;
const DPR = +(scaleArg || 2), LAST = lastArg === undefined ? 99 : +lastArg;
mkdirSync(outDir, { recursive: true });
const SIZE = 1080, PORT = 9339;
// seconds of game a stage takes for the bot (from `node sim.js`), and the frames it gets (30 a second)
const STAGE_SEC = [24, 60, 30, 54, 132, 150, 144, 186, 228, 102, 156, 264, 216, 240, 195];
const STAGE_FRAMES = [75, 50, 40, 30, 24, 24, 24, 24, 24, 24, 24, 24, 24, 24, 45];
const ZOOM_FRAMES = 60, HOLD_FRAMES = 90, END_SCALE = 3, FILL = 0.76, FPS = 30, RATE = 44100, AUDIO_SEC = 60;

const chrome = spawn('chromium', ['--headless=new', `--remote-debugging-port=${PORT}`, `--user-data-dir=${profile}`, '--lang=en-US',
  '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', `--window-size=${SIZE},${SIZE}`, '--hide-scrollbars', 'about:blank'], { stdio: 'ignore' });
const sleep = (ms) => new Promise(r => setTimeout(r, ms));
let ws, id = 0, n = 0; const pending = new Map();
const send = (method, params = {}) => new Promise((res, rej) => { const i = ++id; pending.set(i, { res, rej }); ws.send(JSON.stringify({ id: i, method, params })); });
const ev = async (expression) => {
  const r = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
  if (r.exceptionDetails) throw new Error(JSON.stringify(r.exceptionDetails).slice(0, 600));
  return r.result.value;
};
// one frame of the video: the picture as it is now, then the sound up to the next frame's time
const shoot = async () => {
  await ev(`new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)))`);
  const r = await send('Page.captureScreenshot', { format: 'png' });
  writeFileSync(`${outDir}/f${String(n++).padStart(5, '0')}.png`, Buffer.from(r.data, 'base64'));
  await ev(`window.__next()`);
};

try {
  let target;
  for (let i = 0; i < 50 && !target; i++) { await sleep(200); try { target = (await (await fetch(`http://127.0.0.1:${PORT}/json`)).json()).find(t => t.type === 'page'); } catch (e) {} }
  ws = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise(r => ws.addEventListener('open', r));
  ws.addEventListener('message', (m) => { const d = JSON.parse(m.data); if (d.id && pending.has(d.id)) { const p = pending.get(d.id); pending.delete(d.id); d.error ? p.rej(new Error(d.error.message)) : p.res(d.result); } else if (d.method === 'Runtime.exceptionThrown') console.log('PAGE', JSON.stringify(d.params).slice(0, 400)); });
  await send('Page.enable'); await send('Runtime.enable');
  await send('Emulation.setDeviceMetricsOverride', { width: SIZE, height: SIZE, deviceScaleFactor: DPR, mobile: false });
  await send('Page.addScriptToEvaluateOnNewDocument', { source: `(() => {
    const Offline = window.OfflineAudioContext;
    window.AudioContext = function () {
      const c = new Offline(2, ${RATE * AUDIO_SEC}, ${RATE}); window.__actx = c;
      // to the game it is a running context that it cannot stop or start
      return new Proxy(c, { get(t, k) { if (k === 'state') return 'running'; if (k === 'resume') return () => Promise.resolve(); const v = t[k]; return typeof v === 'function' ? v.bind(t) : v; }, set(t, k, v) { t[k] = v; return true; } });
    };
  })()` });
  await send('Page.navigate', { url: `file://${indexPath}#debug` });
  await sleep(1500);
  await ev(`localStorage.setItem('pi-theme', 'dark'); localStorage.removeItem('pi-sound')`); await send('Page.reload'); await sleep(2500);
  await ev(`document.getElementById('fStart').click(); document.getElementById('bPhoto').click()`);
  await ev(`(() => {
    const g = window.__pi3m, tick = g.tick.bind(g);
    g.tick = (dt) => { if (window.__mine) tick(dt); }; // the page's own clock no longer moves the game
    // the page's clock is the video's: the sounds' gates and the chord changes count in video time
    window.__f = 0; performance.now = () => window.__f * 1000 / ${FPS};
    const ctx = window.__actx; let started = false, sus = null;
    window.__next = async () => {
      window.__f++; window.__hand = { div: 0, prime: 0 };
      sus = ctx.suspend(window.__f / ${FPS});
      if (started) ctx.resume(); else { started = true; window.__done = ctx.startRendering(); }
      await sus;
    };
    // The bot's hand is far faster in video time than a hand is: at most one of its divisions a frame is heard (the page
    // itself lets a hand divide 30 times a second), one of its primes every third frame, and none once the machines
    // have taken over. Everything else goes to the page as it is.
    window.__hand = { div: 0, prime: 0 };
    const on = g.onEvent;
    g.onEvent = (type, d) => {
      if (d && d.src === 'hand' && (type === 'div' || type === 'prime' || type === 'jobComposite')) {
        if (g.stage > 4) return;
        if (type === 'div' && window.__hand.div++ > 0) return;
        if (type === 'prime' && (window.__f % 3 || window.__hand.prime++ > 0)) return;
      }
      if (type === 'chainBreak') return;
      on(type, d);
    };
    window.__wav = async () => {
      ctx.resume(); const buf = await window.__done, len = Math.min(buf.length, Math.ceil(window.__f / ${FPS} * ${RATE}));
      const L = buf.getChannelData(0), R = buf.getChannelData(1), out = new DataView(new ArrayBuffer(44 + len * 4));
      const str = (o, s) => { for (let i = 0; i < s.length; i++) out.setUint8(o + i, s.charCodeAt(i)); };
      str(0, 'RIFF'); out.setUint32(4, 36 + len * 4, true); str(8, 'WAVEfmt '); out.setUint32(16, 16, true); out.setUint16(20, 1, true); out.setUint16(22, 2, true);
      out.setUint32(24, ${RATE}, true); out.setUint32(28, ${RATE} * 4, true); out.setUint16(32, 4, true); out.setUint16(34, 16, true); str(36, 'data'); out.setUint32(40, len * 4, true);
      let peak = 0; const rms = [];
      for (let i = 0, acc = 0; i < len; i++) {
        const l = Math.max(-1, Math.min(1, L[i])), r = Math.max(-1, Math.min(1, R[i]));
        out.setInt16(44 + i * 4, l * 32767, true); out.setInt16(46 + i * 4, r * 32767, true);
        peak = Math.max(peak, Math.abs(L[i]), Math.abs(R[i])); acc += L[i] * L[i];
        if (i % ${RATE} === ${RATE} - 1 || i === len - 1) { rms.push(+Math.sqrt(acc / ${RATE}).toFixed(3)); acc = 0; }
      }
      const bytes = new Uint8Array(out.buffer); let bin = '';
      for (let i = 0; i < bytes.length; i += 32768) bin += String.fromCharCode.apply(null, bytes.subarray(i, i + 32768));
      return { peak: +peak.toFixed(3), rms, b64: btoa(bin) };
    };
    window.__T = Pi3M.truth(); window.__bot = { cur: 2, clock: 0, hold: 0 };
    const css = document.createElement('style');
    css.textContent = '#banner, #toast, #bPhoto { display: none !important; }' +
      '#vEq { position: fixed; left: 0; right: 0; top: 0; height: 190px; z-index: 50; text-align: center; font: 500 58px "IBM Plex Mono", monospace; color: #8a91a3; padding-top: 34px; background: linear-gradient(#0b0d11 45%, rgba(11,13,17,0)); }' +
      '#vEq b { font-weight: 500; color: #ffd166; }';
    document.head.appendChild(css);
    document.body.insertAdjacentHTML('beforeend', '<div id="vEq"></div>');
    window.__eq = () => { document.getElementById('vEq').innerHTML = 'π(' + g.limit.toLocaleString('en-US') + ') = <b>' + g.found.toLocaleString('en-US') + '</b>'; };
    // the view follows the stage: a wheel event drops any move the page has under way, then the scale eases to the target
    window.__cam = (target, k) => { document.getElementById('overlay').dispatchEvent(new WheelEvent('wheel', { deltaY: 0, bubbles: true, cancelable: true })); const c = window.__pi3mCam; c.x = 0.5; c.y = 0.5; c.scale *= Math.pow(target / c.scale, k); };
    window.__fit = () => Math.min(${Math.min(140, 90 * DPR)}, ${SIZE * DPR * FILL} / (Math.ceil(Math.sqrt(g.limit)) + 3)); // the view counts in device pixels
    window.__step = (ticks, stage) => {
      const T = window.__T, b = window.__bot, dt = 0.1;
      window.__mine = true;
      try {
        for (let i = 0; i < ticks && !g.won && g.stage === stage; i++) {
          b.clock += dt;
          if (g.sieveOn() && b.clock > 0.5) { b.clock = 0; for (const p of T.small) { if (p * p > g.limit) break; if (g.isReady(p)) { g.applySieve(p); break; } } }
          b.hold += dt * g.handRate();
          while (b.hold >= 1) { b.hold--; if (b.cur <= g.proven) b.cur = g.proven + 1; while (b.cur <= g.limit && g.state[b.cur - 1] !== 0) b.cur++; if (b.cur > g.limit) b.cur = g.proven + 1; else g.hit(b.cur, true); }
          let bought = true;
          while (bought) { bought = false; let best = null; for (const u of g.UPGRADES) if (g.canBuy(u.id) && (!best || g.cost(u.id) < g.cost(best))) best = u.id; if (best) { g.buy(best); bought = true; } }
          g.tick(dt);
        }
      } finally { window.__mine = false; }
      window.__eq();
      return { stage: g.stage, won: g.won };
    };
    window.__pi3mCam.scale = window.__fit(); window.__eq();
  })()`);
  await sleep(800);
  for (let i = 0; i < 20; i++) await shoot(); // the untouched board, before the first division
  for (let s = 0; s < STAGE_SEC.length; s++) {
    const ticks = Math.max(1, Math.round(STAGE_SEC[s] / STAGE_FRAMES[s] / 0.1));
    let r, k = 0;
    do { r = await ev(`(() => { const r = window.__step(${ticks}, ${s}); window.__cam(window.__fit(), 0.14); return r; })()`); await shoot(); k++; } while (!r.won && r.stage === s && k < STAGE_FRAMES[s] * 4);
    console.log(`stage ${s}: ${k} frames`);
    if (r.won || s >= LAST) break;
  }
  // the game is stopped here with its last jobs still in their slots, and from close each is drawn as a ring on the finished board
  await ev(`(() => { const g = window.__pi3m; g.hand = null; g.helpers.fill(null); g.mSlots.fill(null); g.eSlots.fill(null); })()`);
  for (let i = 0; i < ZOOM_FRAMES; i++) { await ev(`window.__cam(${END_SCALE * DPR}, 0.09)`); await shoot(); }
  await ev(`window.__cam(${END_SCALE * DPR}, 1)`);
  for (let i = 0; i < HOLD_FRAMES; i++) await shoot();
  const wav = await ev(`window.__wav()`);
  writeFileSync(`${outDir}/sound.wav`, Buffer.from(wav.b64, 'base64'));
  console.log('frames', n, 'sound peak', wav.peak, 'rms a second', wav.rms.join(' '));
} finally { chrome.kill(); }
