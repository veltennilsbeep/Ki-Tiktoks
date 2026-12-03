import puppeteer from 'puppeteer-core';
import { spawn } from 'child_process';
import fs from 'fs';
const [a, bEnd, port] = process.argv.slice(2).map(Number);
const srv = spawn('python3', ['-m','http.server',String(port)], { stdio:'ignore' });
await new Promise(r=>setTimeout(r,800));
const b = await puppeteer.launch({ executablePath:'/usr/bin/google-chrome', headless:'new',
  args:['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'] });
const p = await b.newPage(); await p.setViewport({ width:1080, height:1920 });
await p.goto(`http://localhost:${port}/index.html`); await p.waitForFunction('window.READY', {timeout:60000});
fs.mkdirSync('frames',{recursive:true});
const t0=Date.now();
const NN=Math.ceil(await p.evaluate('DURATION')*30); for (let f=a; f<Math.min(bEnd,NN); f++) { const fn=`frames/${String(f).padStart(4,'0')}.jpg`; if (!process.env.FORCE && fs.existsSync(fn)) continue;
  await p.evaluate(t=>renderAt(t), f/30); await p.screenshot({ path:fn, type:'jpeg', quality:92 });
  console.log(f, ((Date.now()-t0)/1000).toFixed(1)); }
await b.close(); srv.kill();
