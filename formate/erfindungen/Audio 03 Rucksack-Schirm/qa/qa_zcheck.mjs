// Z-Fighting-Check: jedes Bild zweimal rendern, Kamera um 0,05 mm verschoben. Flächen, die dabei umkippen, flackern im Video.
import { chromium } from 'playwright-core'; import http from 'http'; import fs from 'fs'; import path from 'path';
const root = path.dirname(new URL(import.meta.url).pathname);
const types = { '.html': 'text/html', '.js': 'text/javascript', '.glb': 'model/gltf-binary', '.jpg': 'image/jpeg', '.png': 'image/png' };
const port = 9300 + Math.floor(Math.random() * 500);
const server = http.createServer((q, r) => { const p = path.join(root, decodeURIComponent(q.url.split('?')[0])); fs.readFile(p, (e, d) => { if (e) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'Content-Type': types[path.extname(p)] || 'application/octet-stream' }); r.end(d); }); }).listen(port);
const [videoJs, outDir, t0, t1, step, jit] = process.argv.slice(2); const JITV = +(jit || 0.001);
const exe = fs.readdirSync('/opt/pw-browsers').filter(d => /^chromium-\d+$/.test(d)).map(d => `/opt/pw-browsers/${d}/chrome-linux64/chrome`)[0];
const b = await chromium.launch({ executablePath: exe, args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const pg = await b.newPage({ viewport: { width: 1080, height: 1920 } }); pg.on('pageerror', e => console.log('ERR', e.message));
await pg.goto(`http://localhost:${port}/ws.html`); await pg.waitForFunction(() => window.READY, null, { timeout: 180000 });
await pg.addScriptTag({ type: 'module', content: fs.readFileSync(videoJs, 'utf8') }); await pg.waitForFunction(() => window.VIDEO_READY, null, { timeout: 180000 });
fs.mkdirSync(outDir, { recursive: true });
for (let t = +t0; t < +t1; t += +step) {
  const r = await pg.evaluate(async ([t, JIT]) => {
    const load = u => new Promise(res => { const im = new Image(); im.onload = () => { const c = document.createElement('canvas'); c.width = 270; c.height = 480; const g = c.getContext('2d'); g.drawImage(im, 0, 0, 270, 480); res(g.getImageData(0, 0, 270, 480)); }; im.src = u; });
    const R = k => { const c = window.frameCfg(t);  window.__dbgHook && window.__dbgHook(); window.__dbgHook && window.__dbgHook(); window.__dbgHook && window.__dbgHook(); c.overlay = null; c.pos = c.pos.map((v, i) => v + (i === 0 ? JIT * k : i === 1 ? JIT * 0.6 * k : 0)); return window.renderAt(c); };
    const A = await load(R(0)), B = await load(R(1)), C = await load(R(2)); const W = 270, H = 480; const m = new Uint8Array(W * H); let n = 0;
    const df = (X, Y, i) => Math.abs(X.data[i * 4] - Y.data[i * 4]) + Math.abs(X.data[i * 4 + 1] - Y.data[i * 4 + 1]) + Math.abs(X.data[i * 4 + 2] - Y.data[i * 4 + 2]);
    for (let i = 0; i < W * H; i++) { if (df(A, B, i) > 60 && df(B, C, i) > 60 && df(A, C, i) < 30) m[i] = 1; }
    let pts = []; for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) { const i = y * W + x; if (m[i] && (m[i - 1] + m[i + 1] + m[i - W] + m[i + W]) >= 2) { n++; if (pts.length < 2000) pts.push(i); } }
    let mask = null; if (n > 6) { const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'); g.putImageData(A, 0, 0); g.fillStyle = '#ff00ff'; for (const i of pts) g.fillRect(i % W - 1, Math.floor(i / W) - 1, 3, 3); mask = c.toDataURL('image/jpeg', 0.85); }
    return { n, mask };
  }, [t, JITV]);
  if (r.n > 6) { fs.writeFileSync(`${outDir}/z_${t.toFixed(2)}.jpg`, Buffer.from(r.mask.split(',')[1], 'base64')); console.log(`FLACKERN ${t.toFixed(2)} s: ${r.n} px`); }
}
console.log('zcheck fertig'); await b.close(); server.close();
