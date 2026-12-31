// node dbg.mjs t "px,py,pz" "tx,ty,tz" fov out.jpg
import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
const [t, P, T, fov, out] = process.argv.slice(2);
const types = { '.js': 'text/javascript', '.html': 'text/html', '.json': 'application/json', '.woff2': 'font/woff2' };
const srv = http.createServer((q, s) => { const f = path.join(path.resolve('.'), decodeURIComponent(q.url.split('?')[0])); fs.readFile(f, (e, d) => { if (e) { s.writeHead(404); s.end(); return; } s.writeHead(200, { 'Content-Type': types[path.extname(f)] || 'application/octet-stream' }); s.end(d); }); });
await new Promise(r => srv.listen(0, r));
const br = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const p = await br.newPage({ viewport: { width: 540, height: 960 } });
p.on('pageerror', e => console.log('[err]', e.message));
await p.goto(`http://localhost:${srv.address().port}/bartagame.html?ss=0.5`);
await p.waitForFunction(() => window.ready, null, { timeout: 120000 });
const d = await p.evaluate(([t, P, T, fov]) => { const s = window.TD.stateAt(+t, window.TD.baseState(), window.TD.words); const pp = P.split(',').map(Number), tt = T.split(',').map(Number);
  s.cam = { pos: pp, target: tt, fov: +fov, dist: Math.hypot(pp[0] - tt[0], pp[1] - tt[1], pp[2] - tt[2]) }; s.sub = ''; s.labels = []; return window.TD.renderState(s, 0, 'image/jpeg', 0.9); }, [t, P, T, fov]);
fs.writeFileSync(out, Buffer.from(d.split(',')[1], 'base64')); await br.close(); srv.close();
