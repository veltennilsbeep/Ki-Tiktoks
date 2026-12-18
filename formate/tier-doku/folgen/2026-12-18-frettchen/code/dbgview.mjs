// node dbgview.mjs '[[t,[x,y,z],[tx,ty,tz],fov],...]' name -> dbg/name_i.jpg
import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
const srv = http.createServer((q, s) => { const f = path.join(path.resolve('.'), decodeURIComponent(q.url.split('?')[0])); fs.readFile(f, (e, d) => { if (e) { s.writeHead(404); s.end(); return; } s.writeHead(200, { 'Content-Type': f.endsWith('.js') ? 'text/javascript' : f.endsWith('.html') ? 'text/html' : f.endsWith('.json') ? 'application/json' : 'application/octet-stream' }); s.end(d); }); });
await new Promise(r => srv.listen(0, r));
const br = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const p = await br.newPage({ viewport: { width: 540, height: 960 } }); p.on('pageerror', e => console.log('[err]', e.message));
await p.goto(`http://localhost:${srv.address().port}/frettchen.html?ss=0.5`); await p.waitForFunction(() => window.ready, null, { timeout: 90000 });
const V = JSON.parse(process.argv[2]); fs.mkdirSync('dbg', { recursive: true });
let i = 0; for (const [t, pos, tg, fov] of V) { const d = await p.evaluate(([t, pos, tg, fov]) => { const s = window.TD.stateAt(t, window.TD.baseState(), window.TD.words); if (pos) s.cam = { pos, target: tg, fov, dist: Math.hypot(pos[0]-tg[0], pos[1]-tg[1], pos[2]-tg[2]) }; return window.TD.renderState(s, 0, 'image/jpeg', 0.9); }, [t, pos, tg, fov]);
  fs.writeFileSync(`dbg/${process.argv[3]}_${i++}.jpg`, Buffer.from(d.split(',')[1], 'base64')); }
await br.close(); srv.close();
