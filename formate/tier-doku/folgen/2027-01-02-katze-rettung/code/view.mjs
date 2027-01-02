import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
const types = { '.js': 'text/javascript', '.html': 'text/html', '.json': 'application/json', '.woff2': 'font/woff2' };
const srv = http.createServer((q, s) => { const f = path.join(path.resolve('.'), decodeURIComponent(q.url.split('?')[0])); fs.readFile(f, (e, d) => { if (e) { s.writeHead(404); s.end(); return; } s.writeHead(200, { 'Content-Type': types[path.extname(f)] || 'application/octet-stream' }); s.end(d); }); });
await new Promise(r => srv.listen(0, r));
const br = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const p = await br.newPage({ viewport: { width: 540, height: 960 } }); p.on('pageerror', e => console.log('[err]', e.message));
await p.goto(`http://localhost:${srv.address().port}/index.html?w=540&h=960`); await p.waitForFunction(() => window.ready, null, { timeout: 180000 });
const jobs = JSON.parse(process.argv[2]); let i = 0;
for (const [tc, pos, tgt, fov] of jobs) { const d = await p.evaluate(([tc, pos, tgt, fov]) => window.TD.view(tc, pos, tgt, fov), [tc, pos, tgt, fov]); fs.writeFileSync(`dbg/v${i++}.jpg`, Buffer.from(d.split(',')[1], 'base64')); }
const info = await p.evaluate((tc) => { const s = window.TD.stateAt(window.TD.toOld(tc), { cam: { pos: [0, 0, 0], target: [0, 0, 0], fov: 40 }, labels: [] }, null); return JSON.stringify({ tw: s.gtfx.tw, leo: [s.leo.x, s.leo.y, s.leo.z, s.leo.rot] }); }, jobs[0][0]); console.log(info);
await br.close(); srv.close();
