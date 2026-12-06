import { chromium } from '/opt/node-tools/node_modules/playwright/index.mjs';
import fs from 'fs';
const [shot,f0,f1,dir] = [process.argv[2], +process.argv[3], +process.argv[4], process.argv[5]]; const FPS=30;
fs.mkdirSync(dir,{recursive:true});
const b = await chromium.launch({executablePath:'/usr/bin/google-chrome', args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-proxy-server']});
const p = await b.newPage({viewport:{width:1080,height:1920}});
p.on('pageerror', e=>console.log('ERR', e.message));
await p.goto((process.env.PAGE ? `http://localhost:8765/${process.env.PAGE}` : `http://localhost:8765/scene.html?shot=${shot}`));
await p.waitForFunction(()=>window.__done===true,{timeout:240000});
for (let f=f0; f<f1; f++){ await p.evaluate(t=>window.setT(t), f/FPS);
  await p.screenshot({path:`${dir}/${String(f).padStart(4,'0')}.jpg`, type:'jpeg', quality:97}); }
console.log('done',f0,f1); await b.close();
