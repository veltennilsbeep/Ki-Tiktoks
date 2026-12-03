// Kamera-Check: Position/Ziel jedes Frames, meldet Sprünge (Beschleunigungs-Spitzen) und zu schnelle Fahrten.
import { chromium } from 'playwright-core'; import http from 'http'; import fs from 'fs'; import path from 'path';
const root = path.dirname(new URL(import.meta.url).pathname);
const types = { '.html': 'text/html', '.js': 'text/javascript', '.glb': 'model/gltf-binary', '.jpg': 'image/jpeg', '.png': 'image/png' };
const port = 9900 + Math.floor(Math.random() * 90);
const server = http.createServer((q, r) => { const p = path.join(root, decodeURIComponent(q.url.split('?')[0])); fs.readFile(p, (e, d) => { if (e) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'Content-Type': types[path.extname(p)] || 'application/octet-stream' }); r.end(d); }); }).listen(port);
const [videoJs, outJson] = process.argv.slice(2);
const exe = fs.readdirSync('/opt/pw-browsers').filter(d => /^chromium-\d+$/.test(d)).map(d => `/opt/pw-browsers/${d}/chrome-linux64/chrome`)[0];
const b = await chromium.launch({ executablePath: exe, args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const pg = await b.newPage({ viewport: { width: 1080, height: 1920 } }); pg.on('pageerror', e => console.log('ERR', e.message));
await pg.goto(`http://localhost:${port}/ws.html`); await pg.waitForFunction(() => window.READY, null, { timeout: 180000 });
await pg.addScriptTag({ type: 'module', content: fs.readFileSync(videoJs, 'utf8') }); await pg.waitForFunction(() => window.VIDEO_READY, null, { timeout: 180000 });
const tr = await pg.evaluate(() => { const o = []; const n = Math.round(window.DURATION * 30); for (let i = 0; i < n; i++) { const c = window.frameCfg(i / 30); o.push([i / 30, ...c.pos, ...c.target || c.t || [0, 0, 0], c.fov || 0]); } return o; });
fs.writeFileSync(outJson, JSON.stringify(tr)); console.log('frames', tr.length); await b.close(); server.close();
