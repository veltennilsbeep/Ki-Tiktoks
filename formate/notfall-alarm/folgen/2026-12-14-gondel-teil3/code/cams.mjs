// node cams.mjs <t> name:x,y,z,yaw,pitch,fov ...
import { chromium } from '/opt/node-tools/node_modules/playwright/index.mjs';
const b = await chromium.launch({executablePath:'/usr/bin/google-chrome', args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-proxy-server']});
const p = await b.newPage({viewport:{width:1080,height:1920}});
p.on('pageerror', e=>console.log('ERR', e.message)); p.on('console', m=>{ if (m.type()==='error' && !m.text().includes('404')) console.log('CONSOLE', m.text().slice(0,300)); });
await p.goto(`http://localhost:${process.env.PORT||8765}/${process.env.PAGE||'kaufhaus3_test.html'}?ss=1`);
await p.waitForFunction(()=>window.__done===true,{timeout:240000});
if (!process.env.OVL) await p.addStyleTag({content:'.sub,.notif,.endc{display:none!important}'});
const t=+process.argv[2];
for (const a of process.argv.slice(3)){ const [n,v]=a.split(':'); await p.evaluate(([c,t])=>{ window.__CAM=c; window.setT(t); }, [v.split(',').map(Number), t]);
  await p.screenshot({path:`${process.env.OUT||"/tmp/k3"}/${n}.jpg`, type:'jpeg', quality:70}); console.log('shot',n); }
await b.close();
