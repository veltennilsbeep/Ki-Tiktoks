// Gemeinsamer Mini-Server + Headless-Chrome (SwiftShader)
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
import { chromium } from 'playwright';
const types = { '.js': 'text/javascript', '.mjs': 'text/javascript', '.html': 'text/html', '.png': 'image/png', '.jpg': 'image/jpeg', '.json': 'application/json', '.map': 'application/json' };
export async function open(w, h, page = 'index.html', extra = process.env.EXTRA || '') {
  const root = path.resolve('.');
  const srv = http.createServer((q, s) => { const f = path.join(root, decodeURIComponent(q.url.split('?')[0])); fs.readFile(f, (e, d) => { if (e) { s.writeHead(404); s.end(); return; } s.writeHead(200, { 'Content-Type': types[path.extname(f)] || 'application/octet-stream' }); s.end(d); }); });
  await new Promise(r => srv.listen(0, r)); const port = srv.address().port;
  const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await b.newPage({ viewport: { width: +w, height: +h } });
  p.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') console.log('[page]', m.text().slice(0, 300)); });
  p.on('pageerror', e => console.log('[err]', e.message));
  await p.goto(`http://localhost:${port}/${page}?w=${w}&h=${h}${extra}`);
  await p.waitForFunction(() => window.ready, null, { timeout: 300000 });
  return { p, close: async () => { await b.close(); srv.close(); } };
}
export async function grab(p, n) {
  await p.evaluate(n => window.renderFrame(n), n);
  const data = await p.evaluate(() => document.querySelector('canvas').toDataURL('image/png'));
  return Buffer.from(data.split(',')[1], 'base64');
}
