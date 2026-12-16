// node stills.mjs <page> <outdir> t1 t2 ...   (ss=1, mit Overlays)
import { chromium } from '/opt/node-tools/node_modules/playwright/index.mjs';
import fs from 'fs';
const [page, dir, ...ts] = process.argv.slice(2); fs.mkdirSync(dir,{recursive:true});
const b = await chromium.launch({executablePath:'/usr/bin/google-chrome', args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-proxy-server']});
const p = await b.newPage({viewport:{width:1080,height:1920}});
p.on('pageerror', e=>console.log('ERR', e.message)); p.on('console', m=>{ if (m.type()==='error' || m.type()==='warning') console.log('CONSOLE', m.text().slice(0,200)); });
await p.goto(`http://127.0.0.1:${process.env.PORT||8771}/${page}?ss=${process.env.SS||1}`);
await p.waitForFunction(()=>window.__done===true,{timeout:240000});
for (const t of ts){ await p.evaluate(t=>window.setT(t), +t); await p.screenshot({path:`${dir}/t${String((+t).toFixed(2)).padStart(6,'0')}.jpg`, type:'jpeg', quality:70}); }
console.log('done'); await b.close();
