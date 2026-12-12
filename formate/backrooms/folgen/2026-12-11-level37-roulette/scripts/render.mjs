// node scripts/render.mjs out.mp4 w h  – Frames direkt an ffmpeg (ein Encode)
import { chromium } from 'playwright-core'; import { spawn } from 'child_process'; import fs from 'fs';
const [outp, w = 720, h = 1280, nmax] = process.argv.slice(2);
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const p = await b.newPage({ viewport: { width: +w, height: +h } }); p.on('pageerror', e => { console.log('ERR', e.message); process.exit(1); });
await p.goto(`http://localhost:8765/index.html?w=${w}&h=${h}&q=0.94`); await p.waitForFunction(() => window.READY, null, { timeout: 600000 });
const N = nmax ? +nmax : Math.round(await p.evaluate(() => window.DUR * window.FPS));
const tmp = outp.replace(/\.mp4$/, '.part.mp4');
const ff = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'image2pipe', '-framerate', '30', '-c:v', 'mjpeg', '-i', '-', '-c:v', 'libx264', '-preset', 'slow', '-crf', '16', '-profile:v', 'high', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', tmp], { stdio: ['pipe', 'inherit', 'inherit'] });
const t0 = Date.now();
for (let n = 0; n < N; n++) { const d = await p.evaluate(n => window.renderFrame(n), n); const buf = Buffer.from(d.split(',')[1], 'base64'); if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r)); if (n % 60 === 0) console.log(n, '/', N, ((Date.now() - t0) / 1000).toFixed(0) + 's'); }
ff.stdin.end(); await new Promise(r => ff.on('close', c => { if (c === 0) fs.renameSync(tmp, outp); console.log('ffmpeg', c); r(); })); await b.close(); console.log('DONE', ((Date.now() - t0) / 1000).toFixed(0));
