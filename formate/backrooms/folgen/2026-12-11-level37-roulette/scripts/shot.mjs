// node scripts/shot.mjs url out.png w h
import { chromium } from 'playwright-core'; 
const [url,out,w=1024,h=1024]=process.argv.slice(2);
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const p=await b.newPage({viewport:{width:+w,height:+h}});p.on('pageerror',e=>console.log('ERR',e.message));p.on('console',m=>{if(m.type()==='error')console.log('LOG',m.text().slice(0,300))});
await p.goto(url);await p.waitForFunction(()=>window.READY,null,{timeout:600000});await p.screenshot({path:out});await b.close();
