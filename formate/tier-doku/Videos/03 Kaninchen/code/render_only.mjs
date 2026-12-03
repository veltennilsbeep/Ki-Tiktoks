// node render_video.mjs <seg_index> <n_segs> ; renders segments i, i+n, ... of SEG seconds each into seg/NNN.mp4
import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
import { spawn } from 'child_process';
import fs from 'fs';
const [wi, wn] = [parseInt(process.argv[2] || '0'), parseInt(process.argv[3] || '1')];
const FPS = 30, SEG = 6, SS = process.env.SS || '1.5';
const port = 8770 + wi;
fs.mkdirSync('seg', { recursive: true });
const server = spawn('python3', ['-m', 'http.server', String(port)], { stdio: 'ignore' });
await new Promise(r => setTimeout(r, 800));
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const page = await browser.newPage({ viewport: { width: 540, height: 960 } });
page.on('pageerror', e => console.log('[err]', e.message));
await page.goto(`http://localhost:${port}/kan.html?ss=${SS}`);
await page.waitForFunction(() => window.__ready === true, null, { timeout: 120000 });
const DUR = await page.evaluate(() => window.TD.DURATION);
const total = Math.round(DUR * FPS);
const nseg = Math.ceil(total / (SEG * FPS));
for (let si = wi; si < nseg; si += wn) { if (process.env.ONLY && !process.env.ONLY.split(",").includes(String(si))) continue;
  const out = `seg/${String(si).padStart(3, '0')}.mp4`;
  if (fs.existsSync(out)) continue;
  const f0 = si * SEG * FPS, f1 = Math.min(total, f0 + SEG * FPS);
  const tmp = out.replace('.mp4', '.tmp.mp4');
  const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-c:v', 'mjpeg', '-framerate', String(FPS), '-i', '-', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '18', '-pix_fmt', 'yuv420p', '-r', String(FPS), tmp]);
  const t0 = Date.now();
  for (let f = f0; f < f1; f++) {
    const d = await page.evaluate(f => window.TD.frameAt(f / 30, f, 'image/jpeg', 0.93), f);
    const buf = Buffer.from(d.split(',')[1], 'base64');
    if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
  }
  ff.stdin.end();
  const code = await new Promise(r => ff.on('close', r));
  if (code === 0) fs.renameSync(tmp, out);
  console.log(`seg ${si}/${nseg} frames ${f0}-${f1} ${((Date.now() - t0) / (f1 - f0)).toFixed(0)} ms/frame code ${code}`);
}
await browser.close(); server.kill();
console.log('worker done');
