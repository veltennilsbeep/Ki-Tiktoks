import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
const srv = http.createServer((q, s) => { const f = path.join(path.resolve('.'), decodeURIComponent(q.url.split('?')[0])); fs.readFile(f, (e, d) => { if (e) { s.writeHead(404); s.end(); return; } s.writeHead(200, { 'Content-Type': f.endsWith('.js') ? 'text/javascript' : f.endsWith('.html') ? 'text/html' : 'application/octet-stream' }); s.end(d); }); });
await new Promise(r => srv.listen(0, r));
const br = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const p = await br.newPage({ viewport: { width: 540, height: 960 } }); p.on('pageerror', e => console.log('[err]', e.message));
await p.goto(`http://localhost:${srv.address().port}/ftest.html?k=${process.argv[2] || 'a'}`); await p.waitForFunction(() => window.ready, null, { timeout: 60000 });
const shots = JSON.parse(fs.readFileSync(process.argv[3], 'utf8')); fs.mkdirSync('dbg', { recursive: true });
let i = 0; for (const [pose, cam, tgt, fov] of shots) { const d = await p.evaluate(a => window.shot(...a), [pose, cam, tgt, fov]); fs.writeFileSync(`dbg/ft_${i++}.jpg`, Buffer.from(d.split(',')[1], 'base64')); }
await br.close(); srv.close();
