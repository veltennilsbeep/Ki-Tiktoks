// usage: node scripts/run.mjs '<js expression evaluated in page after window.ready>' [outPngPrefix]
import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
import http from 'http'; import fs from 'fs'; import path from 'path';
const root = path.resolve('.'); const types={'.js':'text/javascript','.html':'text/html','.json':'application/json','.gltf':'model/gltf+json','.bin':'application/octet-stream','.jpg':'image/jpeg','.png':'image/png','.fbx':'application/octet-stream','.hdr':'application/octet-stream'};
const srv = http.createServer((q,r)=>{let p=decodeURIComponent(q.url.split('?')[0]);if(p==='/')p='/index.html';const f=path.join(root,p);
 fs.readFile(f,(e,d)=>{if(e){r.writeHead(404);r.end();return;}r.writeHead(200,{'Content-Type':types[path.extname(f)]||'application/octet-stream'});r.end(d);});}).listen(+(process.env.PORT||8124));
const browser = await chromium.launch({ executablePath:'/usr/bin/google-chrome', args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--use-gl=angle'] });
const page = await browser.newPage({ viewport:{width:540,height:960} });
page.on('console', m=>{ if(m.type()==='error'||m.text().startsWith('[log]')) console.log('PAGE', m.type(), m.text()); });
page.on('pageerror', e=>console.log('PAGEERR', e.message)); page.on('response', r=>{ if(r.status()>=400) console.log('HTTP', r.status(), r.url()); });
await page.goto('http://localhost:'+(process.env.PORT||8124)+'/'+(process.argv[4]||''));
await page.waitForFunction('window.ready===true',{timeout:600000});
const res = await page.evaluate(process.argv[2]);
if (process.argv[3]) { // res is array of dataURLs
  const arr = Array.isArray(res)?res:[res]; arr.forEach((d,i)=>{ if(typeof d==='string'&&d.startsWith('data:')){fs.writeFileSync(`${process.argv[3]}${arr.length>1?'_'+i:''}.${d.startsWith('data:image/jpeg')?'jpg':'png'}`,Buffer.from(d.split(',')[1],'base64'));} });
  console.log('wrote', arr.length);
} else console.log(JSON.stringify(res,null,1).slice(0,6000));
await browser.close(); srv.close();
