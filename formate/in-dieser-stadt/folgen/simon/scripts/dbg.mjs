import { chromium } from 'playwright'; import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
const root=path.resolve('.'); const types={'.js':'text/javascript','.html':'text/html','.json':'application/json','.jpg':'image/jpeg'};
const srv=http.createServer((q,s)=>{const f=path.join(root,decodeURIComponent(q.url.split('?')[0]));fs.readFile(f,(e,d)=>{if(e){console.log('404',q.url);s.writeHead(404);s.end();return;}s.writeHead(200,{'Content-Type':types[path.extname(f)]||'application/octet-stream'});s.end(d);});}).listen(5199);
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const p=await b.newPage({viewport:{width:270,height:480}}); p.on('console',m=>console.log('[c]',m.text().slice(0,400))); p.on('pageerror',e=>console.log('[err]',e.message, e.stack?.slice(0,500)));
await p.goto('http://localhost:5199/index.html?w=270&h=480'); 
for(let i=0;i<60;i++){ const r=await p.evaluate(()=>!!window.ready); if(r){console.log('ready',i);break;} await new Promise(r=>setTimeout(r,2000)); }
await b.close(); srv.close();
