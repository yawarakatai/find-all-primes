// Screenshots of the game for the store pages: a bot plays through the debug handle, in headless Chromium over CDP.
import { spawn } from 'node:child_process';
import { writeFileSync, mkdirSync } from 'node:fs';

const [, , indexPath, outDir, profile] = process.argv;
mkdirSync(outDir, { recursive: true });
const PORT = 9337;
const chrome = spawn('chromium', ['--headless=new', `--remote-debugging-port=${PORT}`, `--user-data-dir=${profile}`, '--lang=en-US',
  '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--window-size=1280,800', '--hide-scrollbars', 'about:blank'], { stdio: 'ignore' });
const sleep = (ms) => new Promise(r => setTimeout(r, ms));

let ws, id = 0; const pending = new Map();
const send = (method, params = {}) => new Promise((res, rej) => { const i = ++id; pending.set(i, { res, rej }); ws.send(JSON.stringify({ id: i, method, params })); });
const ev = async (expression) => {
  const r = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
  if (r.exceptionDetails) throw new Error(JSON.stringify(r.exceptionDetails).slice(0, 600));
  return r.result.value;
};
const shot = async (name, clip) => {
  await sleep(1200);
  const r = await send('Page.captureScreenshot', { format: 'png', ...(clip ? { clip: { ...clip, scale: 1 } } : {}) });
  writeFileSync(`${outDir}/${name}.png`, Buffer.from(r.data, 'base64')); console.log('shot', name);
};

// The bot of sim.js, run inside the page until the stage is reached.
const play = (stage) => ev(`(() => {
  const g = window.__pi3m, T = window.__T || (window.__T = Pi3M.truth());
  const b = window.__bot || (window.__bot = { cur: 2, clock: 0, hold: 0 });
  const dt = 0.1, t0 = performance.now();
  while (!g.won && g.stage < ${stage} && performance.now() - t0 < 4000) {
    b.clock += dt;
    if (g.sieveOn() && b.clock > 0.5) { b.clock = 0; for (const p of T.small) { if (p * p > g.limit) break; if (g.isReady(p)) { g.applySieve(p); break; } } }
    b.hold += dt * g.handRate();
    while (b.hold >= 1) { b.hold--; if (b.cur <= g.proven) b.cur = g.proven + 1; while (b.cur <= g.limit && g.state[b.cur - 1] !== 0) b.cur++; if (b.cur > g.limit) b.cur = g.proven + 1; else g.hit(b.cur, true); }
    let bought = true;
    while (bought) { bought = false; let best = null; for (const u of g.UPGRADES) if (g.canBuy(u.id) && (!best || g.cost(u.id) < g.cost(best))) best = u.id; if (best) { g.buy(best); bought = true; } }
    g.tick(dt);
  }
  return { stage: g.stage, won: g.won, limit: g.limit, min: g.elapsed / 60 };
})()`);
const playTo = async (stage) => { let r; do { r = await play(stage); await sleep(30); } while (!r.won && r.stage < stage); console.log(JSON.stringify(r)); return r; };

try {
  let target;
  for (let i = 0; i < 50 && !target; i++) { await sleep(200); try { target = (await (await fetch(`http://127.0.0.1:${PORT}/json`)).json()).find(t => t.type === 'page'); } catch (e) {} }
  ws = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise(r => ws.addEventListener('open', r));
  ws.addEventListener('message', (m) => { const d = JSON.parse(m.data); if (d.id && pending.has(d.id)) { const p = pending.get(d.id); pending.delete(d.id); d.error ? p.rej(new Error(d.error.message)) : p.res(d.result); } else if (d.method === 'Runtime.exceptionThrown' || (d.method === 'Runtime.consoleAPICalled' && d.params.type === 'error')) console.log('PAGE', JSON.stringify(d.params).slice(0, 400)); });
  await send('Page.enable'); await send('Runtime.enable');
  await send('Emulation.setDeviceMetricsOverride', { width: 1280, height: 800, deviceScaleFactor: 1, mobile: false });
  await send('Page.navigate', { url: `file://${indexPath}#debug` });
  await sleep(1500);
  await ev(`localStorage.setItem('pi-theme', 'dark')`); await send('Page.reload'); await sleep(2500);
  console.log('lang', await ev('document.documentElement.lang'), 'gl2', await ev('!!document.createElement("canvas").getContext("webgl2")'));
  await shot('00-first');
  await ev(`document.getElementById('fStart').click()`);
  await playTo(1); await sleep(5000); await shot('01-stage1');
  await playTo(3); await shot('02-stage3');
  await playTo(6); await shot('03-stage6');
  await playTo(9); await shot('04-stage9');
  await playTo(12); await shot('05-stage12');
  await playTo(99); await sleep(6000); await shot('06-won');
  await sleep(8000); await shot('07-won-later');
  await ev(`document.body.classList.add('photo'); window.__pi3mCam.scale = 4; window.__pi3mCam.x = 0.5; window.__pi3mCam.y = 0.5; window.dispatchEvent(new Event('resize'))`); await sleep(1500); await shot('cover-bg');
} finally { chrome.kill(); }
