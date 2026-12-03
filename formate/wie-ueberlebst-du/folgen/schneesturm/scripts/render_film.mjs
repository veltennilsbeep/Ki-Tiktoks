// node scripts/render_film.mjs <cues.json> <totalFrames> <outDir> [w] [h] [segLen]
// Rendert in Segmenten direkt in H.264 (vorhandene Segmente werden übersprungen -> fortsetzbar).
import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
import http from 'http'; import fs from 'fs'; import path from 'path'; import { spawn } from 'child_process';
const [cuesFile, total, outDir, w='720', h='1280', segLen='120', maxSegs='999'] = process.argv.slice(2); let doneSegs=0;
const cues = JSON.parse(fs.readFileSync(cuesFile,'utf8')); fs.mkdirSync(outDir,{recursive:true});
const root = path.resolve('.'); const types={'.js':'text/javascript','.html':'text/html','.json':'application/json','.gltf':'model/gltf+json','.jpg':'image/jpeg','.png':'image/png'};
const srv = http.createServer((q,r)=>{let p=decodeURIComponent(q.url.split('?')[0]);if(p==='/')p='/index.html';const f=path.join(root,p);
 fs.readFile(f,(e,d)=>{if(e){r.writeHead(404);r.end();return;}r.writeHead(200,{'Content-Type':types[path.extname(f)]||'application/octet-stream'});r.end(d);});}).listen(0);
await new Promise(r=>srv.on('listening',r)); const port=srv.address().port;
const browser = await chromium.launch({ executablePath:'/usr/bin/google-chrome', args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--use-gl=angle'] });
const page = await browser.newPage({ viewport:{width:540,height:960} });
page.on('pageerror', e=>console.log('PAGEERR', e.message));
await page.goto(`http://localhost:${port}/?w=${w}&h=${h}`); await page.waitForFunction('window.ready===true',{timeout:600000});
await page.evaluate(async c=>{ await window.loadFilm(); window.setTimeline(c); window.S.post.ao.setQualityMode('Low'); window.S.post.ao.configuration.halfRes=true; }, cues);
const N=+total, L=+segLen;
for (let s=0; s*L<N; s++){
  const out=path.join(outDir,`seg_${String(s).padStart(3,'0')}.mp4`); if(fs.existsSync(out)) continue; if(doneSegs>=+maxSegs) break; doneSegs++;
  const tmp=out+'.part.mp4'; const t0=Date.now();
  const ff=spawn('ffmpeg',['-v','error','-y','-f','rawvideo','-pix_fmt','rgba','-s',`${w}x${h}`,'-r','30','-i','-','-vf','vflip,scale=1080:1920:flags=lanczos','-c:v','libx264','-preset','veryfast','-crf','11','-pix_fmt','yuv420p','-r','30',tmp],{stdio:['pipe','inherit','inherit']});
  for (let f=s*L; f<Math.min(N,(s+1)*L); f++){
    let buf=null;
    for(let tr=0;tr<4;tr++){ const b64 = await page.evaluate(t=>window.renderRaw(t), f/30); buf=Buffer.from(b64,'base64');
      let s=0; for(let i=0;i<buf.length;i+=4*997) s+=buf[i]+buf[i+1]+buf[i+2]; const mean=s/(3*Math.ceil(buf.length/(4*997)));
      if(mean>4) break; console.log('schwarzes Bild bei Frame',f,'-> neu'); }
    if(!ff.stdin.write(buf)) await new Promise(r=>ff.stdin.once('drain',r)); }
  ff.stdin.end(); await new Promise(r=>ff.on('close',r)); fs.renameSync(tmp,out);
  console.log(`seg ${s} done in ${((Date.now()-t0)/1000).toFixed(0)}s`); }
console.log('ALL DONE'); await browser.close(); srv.close();
