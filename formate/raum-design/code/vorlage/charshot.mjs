import puppeteer from 'puppeteer-core'; import { spawn } from 'child_process';
const srv = spawn('python3', ['-m','http.server','8820'], { stdio:'ignore' }); await new Promise(r=>setTimeout(r,800));
const b = await puppeteer.launch({ executablePath:'/usr/bin/google-chrome', headless:'new', args:['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader'] });
const p = await b.newPage(); await p.setViewport({ width:540, height:960 }); p.on('pageerror', e=>console.log('ERR', e.message));
for (const q of process.argv.slice(2)) { await p.goto('http://localhost:8820/chars.html?'+q); await p.waitForFunction('window.READY',{timeout:120000});
  console.log(q, JSON.stringify(await p.evaluate('window.INFO'))); await p.screenshot({path:'ct/'+q.replace(/[&=]/g,'_')+'.jpg',quality:85}); }
await b.close(); srv.kill();
