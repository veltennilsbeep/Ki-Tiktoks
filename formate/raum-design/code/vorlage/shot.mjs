import puppeteer from 'puppeteer-core';
import { spawn } from 'child_process';
import fs from 'fs';
const [mode, arg, arg2] = process.argv.slice(2);
const srv = spawn('python3', ['-m','http.server','8765'], { stdio:'ignore' });
await new Promise(r=>setTimeout(r,800));
const b = await puppeteer.launch({ executablePath:'/usr/bin/google-chrome', headless:'new',
  args:['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'] });
const p = await b.newPage(); await p.setViewport({ width:1080, height:1920 });
p.on('console', m=>console.log('PAGE', m.text())); p.on('pageerror', e=>console.log('ERR', e.message));
await p.goto('http://localhost:8765/index.html'+(process.env.Q||'')); await p.waitForFunction('window.READY', {timeout:60000});
if (mode==='stills') {
  fs.mkdirSync((process.env.D||'stills'),{recursive:true});
  for (const t of arg.split(',').map(Number)) { await p.evaluate(t=>renderAt(t), t); await p.screenshot({ path:`${process.env.D||'stills'}/${t.toFixed(2)}.jpg`, quality:88 }); }
} else {
  const fps=30, dur=await p.evaluate('DURATION'), N=Math.round(dur*fps);
  const ff = spawn('ffmpeg',['-y','-f','image2pipe','-framerate',String(fps),'-c:v','mjpeg','-i','-','-c:v','libx264','-preset','veryfast','-crf','18','-pix_fmt','yuv420p', arg||'bautest.mp4'],{stdio:['pipe','ignore','inherit']});
  const t0=Date.now();
  for (let f=0; f<N; f++) { await p.evaluate(t=>renderAt(t), f/fps);
    const buf = await p.screenshot({ type:'jpeg', quality:92 }); if(!ff.stdin.write(buf)) await new Promise(r=>ff.stdin.once('drain',r));
    if (f%30===0) console.log('frame',f,'/',N, ((Date.now()-t0)/1000/(f+1)).toFixed(2)+'s/f'); }
  ff.stdin.end(); await new Promise(r=>ff.on('close',r));
}
await b.close(); srv.kill();
