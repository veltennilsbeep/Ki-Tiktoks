// Hochwertiger Video-Render für alle Formate (Nils, 12.12.2026)
// Rendert jedes Bild 1,5-fach (1620x2880), rechnet mit Lanczos auf 1080x1920 runter (sharp).
// Erkennt schwarze Bilder (WebGL-Kontext verloren, z. B. Speicher voll) -> beendet sich mit Code 3,
// rendert höchstens 90 Bilder pro Prozess (Speicher bleibt frisch). Neustarts macht render_hq.sh.
// Aufruf IM PROJEKTORDNER: node <repo>/studio/werkzeuge/render_hq.mjs <von> <bis(exkl.)> [ordner=out/frames] [seite=index.html]
// Voraussetzung: Projekt hat window.ready + window.renderFrame(n) und liest ?w=&h= (Standard aller Formate);
// im Projekt installiert: playwright, sharp (npm i sharp@0.33.5).
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { createRequire } from 'node:module';
const req = createRequire(path.resolve('package.json'));
const { chromium } = req('playwright'); const sharp = req('sharp');
const [a, b, dir = 'out/frames', page = 'index.html'] = process.argv.slice(2);
const SS = +(process.env.SS || 1.5), OW = 1080, OH = 1920, W = Math.round(OW * SS), H = Math.round(OH * SS), MAXN = +(process.env.MAXN || 90);
fs.mkdirSync(dir, { recursive: true });
const types = { '.js': 'text/javascript', '.mjs': 'text/javascript', '.html': 'text/html', '.png': 'image/png', '.jpg': 'image/jpeg', '.json': 'application/json', '.glb': 'model/gltf-binary', '.hdr': 'application/octet-stream', '.bin': 'application/octet-stream', '.wasm': 'application/wasm' };
const root = path.resolve('.');
const srv = http.createServer((q, s) => { const f = path.join(root, decodeURIComponent(q.url.split('?')[0])); fs.readFile(f, (e, d) => { if (e) { s.writeHead(404); s.end(); return; } s.writeHead(200, { 'Content-Type': types[path.extname(f)] || 'application/octet-stream' }); s.end(d); }); });
await new Promise(r => srv.listen(0, r));
const br = await chromium.launch({ executablePath: fs.existsSync('/usr/bin/google-chrome') ? '/usr/bin/google-chrome' : undefined, args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const p = await br.newPage({ viewport: { width: W, height: H } });
p.on('pageerror', e => console.log('[err]', e.message));
await p.goto(`http://localhost:${srv.address().port}/${page}?w=${W}&h=${H}${process.env.EXTRA || ''}`);
await p.waitForFunction(() => window.ready, null, { timeout: 600000 });
const end = async (code) => { await br.close(); srv.close(); process.exit(code); };
let n = 0; const t0 = Date.now();
for (let f = +a; f < +b; f++) {
  const o = `${dir}/f_${String(f).padStart(5, '0')}.png`; if (fs.existsSync(o)) continue;
  await p.evaluate(n => window.renderFrame(n), f);
  const d = await p.evaluate(() => document.querySelector('canvas').toDataURL('image/png')); const buf = Buffer.from(d.split(',')[1], 'base64');
  const st = await sharp(buf).stats(); if (st.channels[0].mean + st.channels[1].mean + st.channels[2].mean < 6) { console.log('SCHWARZ bei', f, '-> Neustart'); await end(3); }
  await sharp(buf).resize(OW, OH, { kernel: 'lanczos3' }).png({ compressionLevel: 3 }).toFile(o + '.tmp'); fs.renameSync(o + '.tmp', o); n++;
  if (n % 20 === 0) console.log('frame', f, ((Date.now() - t0) / 1000 / n).toFixed(2), 's/Bild');
  if (n >= MAXN) { console.log('Abschnitt fertig, Neustart nach', f); await end(0); }
}
console.log('fertig', a, b); await end(0);
