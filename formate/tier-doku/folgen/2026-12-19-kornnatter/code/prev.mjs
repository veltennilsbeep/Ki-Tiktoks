// node prev.mjs <von> <bis> -> prev/f_NNNNN.jpg (540x960 Vorschau, Schnitt-Zeit-Bilder)
import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
const [a, b, st = 1] = process.argv.slice(2).map(Number); fs.mkdirSync('prev', { recursive: true });
const types = { '.js': 'text/javascript', '.html': 'text/html', '.json': 'application/json', '.woff2': 'font/woff2' };
const srv = http.createServer((q, s) => { const f = path.join(path.resolve('.'), decodeURIComponent(q.url.split('?')[0])); fs.readFile(f, (e, d) => { if (e) { s.writeHead(404); s.end(); return; } s.writeHead(200, { 'Content-Type': types[path.extname(f)] || 'application/octet-stream' }); s.end(d); }); });
await new Promise(r => srv.listen(0, r));
const br = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const p = await br.newPage({ viewport: { width: 540, height: 960 } });
p.on('pageerror', e => console.log('[err]', e.message));
await p.goto(`http://localhost:${srv.address().port}/kornnatter.html?ss=0.5`);
await p.waitForFunction(() => window.ready, null, { timeout: 120000 });
const N = await p.evaluate(() => window.NFRAMES);
for (let f = a; f < Math.min(b, N); f += st) { const o = `prev/f_${String(f).padStart(5, '0')}.jpg`; if (fs.existsSync(o)) continue;
  const d = await p.evaluate(n => { window.TD.frameAt(n / 30, n); const c = document.querySelector('canvas'); const t = document.createElement('canvas'); t.width = 540; t.height = 960; t.getContext('2d').drawImage(c, 0, 0, 540, 960); return t.toDataURL('image/jpeg', 0.9); }, f);
  fs.writeFileSync(o, Buffer.from(d.split(',')[1], 'base64')); }
console.log('fertig', a, b, N); await br.close(); srv.close();
