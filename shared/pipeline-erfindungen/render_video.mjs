// Usage: node render_video.mjs <video.js> <out.mp4> [stills t1 t2 ... | range t0 t1 | camtrace | zcheck t...]
import { chromium } from 'playwright-core'; import http from 'http'; import fs from 'fs'; import path from 'path'; import { spawn } from 'child_process';
const root = path.dirname(new URL(import.meta.url).pathname);
const types = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.glb': 'model/gltf-binary', '.jpg': 'image/jpeg', '.png': 'image/png', '.txt': 'text/plain' };
const port = 8768 + Math.floor(Math.random() * 500);
const server = http.createServer((q, r) => { const p = path.join(root, decodeURIComponent(q.url.split('?')[0])); fs.readFile(p, (e, d) => { if (e) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'Content-Type': types[path.extname(p)] || 'application/octet-stream' }); r.end(d); }); }).listen(port);
const [videoJs, out, mode, ...times] = process.argv.slice(2);
const exe = fs.readdirSync('/opt/pw-browsers').filter(d => /^chromium-\d+$/.test(d)).map(d => `/opt/pw-browsers/${d}/chrome-linux64/chrome`)[0];
const b = await chromium.launch({ executablePath: exe, args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const pg = await b.newPage({ viewport: { width: 1080, height: 1920 } });
pg.on('pageerror', e => console.log('ERR', e.message)); pg.on('console', m => console.log('[page]', m.text()));
await pg.goto(`http://localhost:${port}/ws.html`); await pg.waitForFunction(() => window.READY, null, { timeout: 180000 });
await pg.addScriptTag({ type: 'module', content: fs.readFileSync(videoJs, 'utf8') });
await pg.waitForFunction(() => window.VIDEO_READY, null, { timeout: 180000 });
const grab = async t => Buffer.from((await pg.evaluate(t => window.renderAt(window.frameCfg(t)), t)).split(',')[1], 'base64');
if (mode === 'stills') { for (const t of times) fs.writeFileSync(out.replace(/\.mp4$/, `_${(+t).toFixed(2)}.jpg`), await grab(+t)); }
else if (mode === 'zcheck') { for (const t of times) for (const k of [0, 1, 2]) { const b = (await pg.evaluate(([t, k]) => { const c = window.frameCfg(t); c.pos = [c.pos[0] + k * 0.0005, c.pos[1] + k * 0.0003, c.pos[2] + k * 0.0005]; c.overlay = null; return window.renderAt(c); }, [+t, k])).split(',')[1]; fs.writeFileSync(out.replace(/\.mp4$/, `_${(+t).toFixed(2)}_${k}.jpg`), Buffer.from(b, 'base64')); } }
else if (mode === 'camtrace') { const r = await pg.evaluate(() => { const o = []; for (let i = 0; i < Math.round(window.DURATION * 30); i++) { const c = window.frameCfg(i / 30); o.push([i / 30, ...c.pos, ...c.t, 0]); } return o; }); fs.writeFileSync(out, JSON.stringify(r)); }
else {
  const tmp = out.replace(/\.mp4$/, '.part.mp4'); const dur = await pg.evaluate(() => window.DURATION);
  const t0 = mode === 'range' ? +times[0] : 0, t1 = mode === 'range' ? Math.min(+times[1], dur) : dur;
  const ff = spawn('ffmpeg', ['-y', '-f', 'image2pipe', '-framerate', '30', '-c:v', 'mjpeg', '-i', '-', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '18', '-pix_fmt', 'yuv420p', '-r', '30', tmp], { stdio: ['pipe', 'ignore', 'inherit'] });
  const i0 = Math.round(t0 * 30), i1 = Math.round(t1 * 30);
  for (let i = i0; i < i1; i++) { const buf = await grab(i / 30); if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r)); if (i % 60 === 0) console.log('frame', i, '/', i1); }
  ff.stdin.end(); const code = await new Promise(r => ff.on('close', r)); if (code === 0) fs.renameSync(tmp, out); console.log('ffmpeg exit', code);
}
await b.close(); server.close();
