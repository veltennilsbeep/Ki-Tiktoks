// node render.mjs stills out_dir t1 t2 ...   |  node render.mjs clip out.mp4 t0 t1
import { chromium } from 'playwright-core';
import { spawn } from 'child_process';
import fs from 'fs';
const [mode, out, ...ts] = process.argv.slice(2);
const exe = fs.readdirSync('/opt/pw-browsers').filter(d=>d.startsWith('chromium-'))[0];
const LAUNCH = { executablePath: `/opt/pw-browsers/${exe}/chrome-linux64/chrome`, args: ['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'] };
let browser = await chromium.launch(LAUNCH);
const page = await browser.newPage({ viewport: { width: 540, height: 960 } });
page.on('console', m => { if (m.type()==='error') console.log('PAGE', m.text()); });
page.on('pageerror', e => console.log('PAGEERR', e.message));
const SSQ = mode === 'hq' ? (process.env.SS || '2') : '1';
await page.goto('http://127.0.0.1:8765/index.html?ss=' + SSQ);
await page.waitForFunction(() => window.VIDEO_READY || window.LOAD_ERR, null, { timeout: 120000 });
const err = await page.evaluate(() => window.LOAD_ERR); if (err) { console.log(err); process.exit(1); }
const grab = async t => Buffer.from((await page.evaluate(t => window.renderAt(t), t)).split(',')[1], 'base64');
if (mode === 'trace') { console.log(JSON.stringify(await page.evaluate(() => window.TIMES))); const d = await page.evaluate(async () => { const o = []; for (let i = 0; i < window.DURATION * 30; i++) o.push(window.traceAt(i / 30)); return o; }); fs.writeFileSync(out, JSON.stringify(d)); }
else if (mode === 'seqstills') { fs.mkdirSync(out, { recursive: true }); const [t0, t1] = ts.map(Number); let last; for (let t = t0; t <= t1 + 1e-6; t += 1/30) last = await grab(t); fs.writeFileSync(`${out}/seq_${t1.toFixed(2)}.jpg`, last); }
else if (mode === 'stills') {
  fs.mkdirSync(out, { recursive: true });
  for (const t of ts) { const s = Date.now(); fs.writeFileSync(`${out}/t${(+t).toFixed(2)}.jpg`, await grab(+t)); console.log(t, (Date.now()-s)+'ms'); }
} else if (mode === 'hq') {
  // Maximal-Qualität: 2160×3840 als verlustfreies PNG → Lanczos auf 1080×1920 → verlustfreies Zwischenvideo (x264 qp 0)
  const [t0, t1] = ts.map(Number); const fps = 30; const tmp = out.replace(/\.mkv$/, '.part.mkv');
  const ff = spawn('ffmpeg', ['-y','-loglevel','error','-f','image2pipe','-framerate','30','-c:v','png','-i','-','-vf','scale=1080:1920:flags=lanczos+accurate_rnd+full_chroma_int','-c:v','libx264rgb','-qp','0','-preset','ultrafast','-r','30', tmp], { stdio: ['pipe','inherit','inherit'] });
  const n = Math.round((t1 - t0) * fps); const s = Date.now();
  let pg = page;
  const fresh = async () => { for (let k = 0; k < 20; k++) { try { try { await browser.close(); } catch (e) {} await new Promise(r => setTimeout(r, 5000)); browser = await chromium.launch(LAUNCH); pg = await browser.newPage({ viewport: { width: 540, height: 960 } }); await pg.goto('http://127.0.0.1:8765/index.html?ss=' + SSQ); await pg.waitForFunction(() => window.VIDEO_READY && window.renderPNG, null, { timeout: 180000 }); console.log('BROWSER NEU'); return; } catch (e) { console.log('NEULADEN fehlgeschlagen', e.message.slice(0, 80)); } } throw new Error('Seite lädt nicht'); };
  const shot = async t => { for (let k = 0; k < 12; k++) { try { const lost = await pg.evaluate(() => window.__glLost && window.__glLost()); if (lost) throw new Error('context lost'); const d = await pg.evaluate(t => window.renderPNG(t), t); const lost2 = await pg.evaluate(() => window.__glLost && window.__glLost()); if (!lost2) return Buffer.from(d.split(',')[1], 'base64'); throw new Error('context lost after'); } catch (e) { console.log('NEUSTART', t.toFixed(2), e.message); await fresh(); } } throw new Error('frame failed ' + t); };
  for (let i = 0; i < n; i++) { const b = await shot(t0 + i / fps); if (!ff.stdin.write(b)) await new Promise(r => ff.stdin.once('drain', r)); if (i % 30 === 0) console.log('frame', i, '/', n, ((Date.now()-s)/(i+1)|0)+'ms/frame'); }
  ff.stdin.end(); await new Promise(r => ff.on('close', c => { if (c === 0) fs.renameSync(tmp, out); r(); }));
  console.log('frames', n, ((Date.now()-s)/n|0)+'ms/frame');
} else {
  const [t0, t1] = ts.map(Number); const fps = 30;
  const tmp = out.replace(/\.mp4$/, '.part.mp4');
  const ff = spawn('ffmpeg', ['-y','-loglevel','error','-f','image2pipe','-framerate','30','-c:v','mjpeg','-i','-','-c:v','libx264','-preset','veryfast','-crf','18','-pix_fmt','yuv420p','-r','30', tmp], { stdio: ['pipe','inherit','inherit'] });
  const n = Math.round((t1 - t0) * fps); const s = Date.now();
  for (let i = 0; i < n; i++) { const b = await grab(t0 + i / fps); if (!ff.stdin.write(b)) await new Promise(r => ff.stdin.once('drain', r)); }
  ff.stdin.end(); await new Promise(r => ff.on('close', c => { if (c === 0) fs.renameSync(tmp, out); r(); }));
  console.log('frames', n, ((Date.now()-s)/n|0)+'ms/frame');
}
await browser.close();
