// node ov.mjs '<json [[pos,target,fov,t],...]>' name  -> dbg/name_i.jpg (CAMOV-Überblick)
import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
const views = JSON.parse(process.argv[2]), name = process.argv[3] || 'ov'; fs.mkdirSync('dbg', { recursive: true });
const types = { '.js': 'text/javascript', '.html': 'text/html', '.json': 'application/json', '.woff2': 'font/woff2' };
const srv = http.createServer((q, s) => { const f = path.join(path.resolve('.'), decodeURIComponent(q.url.split('?')[0])); fs.readFile(f, (e, d) => { if (e) { s.writeHead(404); s.end(); return; } s.writeHead(200, { 'Content-Type': types[path.extname(f)] || 'application/octet-stream' }); s.end(d); }); });
await new Promise(r => srv.listen(0, r));
const br = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const p = await br.newPage({ viewport: { width: 540, height: 960 } });
p.on('pageerror', e => console.log('[err]', e.message, e.stack?.split('\n')[1])); p.on('console', m => { if (m.type() === 'error') console.log('[console]', m.text()); });
await p.goto(`http://localhost:${srv.address().port}/index.html?w=540&h=960`);
await p.waitForFunction(() => window.ready, null, { timeout: 180000 });
let i = 0; for (const [pos, target, fov, t, extra] of views) { const d = await p.evaluate(([pos, target, fov, t, extra]) => { window.CAMOV = { pos, target, fov }; if (extra) Object.assign(window, extra); return window.TD.frameAt(t, 0); }, [pos, target, fov, t, extra || null]); fs.writeFileSync(`dbg/${name}_${i++}.jpg`, Buffer.from(d.split(',')[1], 'base64')); }
await br.close(); srv.close();
