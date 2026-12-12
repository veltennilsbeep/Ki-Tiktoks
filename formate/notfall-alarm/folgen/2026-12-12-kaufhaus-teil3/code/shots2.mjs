import { chromium } from '/opt/node-tools/node_modules/playwright/index.mjs';
const b = await chromium.launch({executablePath:'/usr/bin/google-chrome', args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-proxy-server']});
const p = await b.newPage({viewport:{width:1080,height:1920}});
p.on('pageerror', e=>console.log('ERR', e.message)); p.on('console', m=>{ console.log('CONSOLE', m.type(), m.text()); });
await p.goto(`http://localhost:${process.env.PORT||8765}/${process.env.PAGE||"schulbus.html"}?ss=${process.env.SS||1}`);
await p.waitForFunction(()=>window.__done===true,{timeout:240000});
console.log('X', await p.evaluate(()=>window.__X));
for (const t of process.argv.slice(2)){ await p.evaluate(t=>window.setT(t), +t); await p.screenshot({path:`${process.env.OUT||"out"}/s_${t}.jpg`, type:'jpeg', quality:70}); console.log('shot',t); }
await b.close();
