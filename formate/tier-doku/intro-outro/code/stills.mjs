// node stills.mjs <part> t1,t2,... -> stills/<part>_<t>.jpg ; + Kontaktblatt stills/<part>_sheet.jpg
import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
const [part, T] = process.argv.slice(2); const ts = T.split(',').map(Number); fs.mkdirSync('stills', { recursive: true });
const types = { '.js': 'text/javascript', '.html': 'text/html', '.json': 'application/json', '.woff2': 'font/woff2' };
const srv = http.createServer((q, s) => { const f = path.join(path.resolve('.'), decodeURIComponent(q.url.split('?')[0])); fs.readFile(f, (e, d) => { if (e) { s.writeHead(404); s.end(); return; } s.writeHead(200, { 'Content-Type': types[path.extname(f)] || 'application/octet-stream' }); s.end(d); }); });
await new Promise(r => srv.listen(0, r));
const br = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const p = await br.newPage({ viewport: { width: 540, height: 960 } });
p.on('pageerror', e => console.log('[err]', e.message)); p.on('console', m => { if (m.type() === 'error') console.log('[console]', m.text()); });
await p.goto(`http://localhost:${srv.address().port}/index.html?part=${part}&w=540`);
await p.waitForFunction(() => window.ready, null, { timeout: 120000 });
for (const t of ts) { const d = await p.evaluate(t => window.TD.frameAt(t, Math.round(t * 30)), t); fs.writeFileSync(`stills/${part}_${t}.jpg`, Buffer.from(d.split(',')[1], 'base64')); }
await br.close(); srv.close();
