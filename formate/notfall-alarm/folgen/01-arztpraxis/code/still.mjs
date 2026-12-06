import { chromium } from '/opt/node-tools/node_modules/playwright/index.mjs';
const b = await chromium.launch({executablePath:'/usr/bin/google-chrome', args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-proxy-server']});
const p = await b.newPage({viewport:{width:1080,height:1920}});
p.on('pageerror', e=>console.log('ERR', e.message));
for (const a of process.argv.slice(2)){ const [s,t]=a.split(':');
  await p.goto(`http://localhost:8765/${process.env.PAGE||'scene.html'}?shot=${s}&t=${t}`);
  await p.waitForFunction(()=>window.__done===true,{timeout:240000});
  await p.screenshot({path:`out/${s}_${t}.png`}); console.log('done',a); }
await b.close();
