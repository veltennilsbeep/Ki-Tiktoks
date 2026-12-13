// Kontrollgang Bewegung + Kollision (Nils, 13.12.): node kontrolle.mjs <seite_probe.html> [fps=15] [von] [bis]
// Server muss im code-Ordner auf PORT (8765) laufen. Meldet: Tempo-Sprünge (Kamera = Ben, alle Figuren),
// Kamera in Objekten, Figuren in Objekten, Figuren ineinander, Füße im Boden.
import { chromium } from '/opt/node-tools/node_modules/playwright/index.mjs';
const [page, fpsA, vonA, bisA] = process.argv.slice(2); const FPS = +(fpsA||15);
const b = await chromium.launch({executablePath:'/usr/bin/google-chrome', args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-proxy-server']});
const p = await b.newPage({viewport:{width:270,height:480}});
p.on('pageerror', e=>console.log('ERR', e.message));
await p.goto(`http://localhost:${process.env.PORT||8765}/${page}?ss=1`);
await p.waitForFunction(()=>window.__done===true,null,{timeout:300000});
const res = await p.evaluate(async ([FPS, von, bis])=>{
  const {scene, camera, THREE, persons} = window.__dbg; const DUR = window.DUR;
  const pset = new Set(); persons.forEach((q,i)=>q.g.traverse(o=>pset.add(o)));
  const camSet = new Set(); camera.traverse(o=>camSet.add(o));
  const meshes = []; scene.traverse(o=>{ if (o.isMesh && !pset.has(o) && !camSet.has(o) && o.geometry) { if (!o.geometry.boundingBox) o.geometry.computeBoundingBox(); meshes.push(o); } });
  const vis = o=>{ while (o){ if (!o.visible) return false; o=o.parent; } return true; };
  const nm = o=>{ let s=[]; let q=o; for (let k=0;k<3&&q;k++){ if (q.name) s.push(q.name); q=q.parent; } const c=new THREE.Vector3(); o.getWorldPosition(c); return (s.join('<')||o.geometry.type)+'@'+[c.x,c.y,c.z].map(v=>v.toFixed(1)).join(','); };
  const out = []; const box = new THREE.Box3(); const v = new THREE.Vector3();
  const prev = {}; const spd = {};
  const t0 = von? +von : 0, t1 = bis? +bis : DUR;
  for (let f=Math.round(t0*FPS); f<=Math.round(t1*FPS); f++){ const t=f/FPS; window.setT(t); scene.updateMatrixWorld(true);
    const boxes = []; for (const m of meshes){ if (!vis(m) || m.layers.mask===8) continue; box.copy(m.geometry.boundingBox).applyMatrix4(m.matrixWorld); const sz=box.getSize(v); if (Math.max(sz.x,sz.y,sz.z)>6 || Math.min(sz.x,sz.z)<0.015) continue; if (m.geometry.type==='SphereGeometry' && sz.y<0.35 && sz.y<0.5*Math.min(sz.x,sz.z)) continue; /* flache Schnee-/Watte-Haufen */ boxes.push([box.clone(), m]); }
    const cam = camera.getWorldPosition(new THREE.Vector3());
    const ents = [['Ben(Kamera)', cam.clone().setY(cam.y-1.5), true]]; persons.forEach((q,i)=>{ if (vis(q.g) && q.g.layers.mask!==8){ const w=q.g.getWorldPosition(new THREE.Vector3()); if (Math.abs(w.x)<0.01 && Math.abs(w.z)<0.01) return; ents.push([q.__name||('Figur'+i), w, false]); } });
    for (const [n,pos,isCam] of ents){ const k=n+'|'+(isCam?'':pos.x.toFixed(0)); 
      if (prev[n]){ const s=pos.distanceTo(prev[n])*FPS; if (spd[n]!==undefined && s>0.4 && Math.abs(s-spd[n])>2.2 && s<25) out.push([t,'Tempo-Sprung',n,`${spd[n].toFixed(1)}→${s.toFixed(1)} m/s`]); if (s>25 && !isCam) {} spd[n]=s; }
      prev[n]=pos.clone(); }
    // camera inside objects
    const benHips = cam.clone().setY(cam.y-0.7);
    for (const [bx,m] of boxes){ const e=bx.clone().expandByScalar(0.12); if (e.containsPoint(cam)) out.push([t,'Kamera in Objekt','Ben',nm(m)]); else if (bx.clone().expandByScalar(0.08).containsPoint(benHips)) out.push([t,'Ben (Hüfte) in Objekt','Ben',nm(m)]); }
    // persons inside objects / feet in floor
    persons.forEach((q,i)=>{ if (!vis(q.g)) return; const w=q.g.getWorldPosition(new THREE.Vector3()); if (Math.abs(w.x)<0.01 && Math.abs(w.z)<0.01) return; const n=q.__name||('Figur'+i);
      const hips=w.clone().setY(w.y+0.9), feet=w.clone().setY(w.y+0.12);
      for (const [bx,m] of boxes){ const sz=bx.getSize(new THREE.Vector3());
        if (bx.containsPoint(hips) || bx.containsPoint(feet)) out.push([t,'Figur in Objekt',n,nm(m)]);
        else if (w.x>bx.min.x+0.05 && w.x<bx.max.x-0.05 && w.z>bx.min.z+0.05 && w.z<bx.max.z-0.05 && sz.y<0.8 && bx.max.y>w.y+0.04 && bx.max.y<w.y+0.6 && bx.min.y<w.y) out.push([t,'Füße im Boden',n,`${(bx.max.y-w.y).toFixed(2)} m in ${nm(m)}`]); } });
    // persons overlapping each other or the camera
    for (let a=0;a<ents.length;a++) for (let c=a+1;c<ents.length;c++){ const A=ents[a][1], C=ents[c][1]; if (Math.abs(A.y-C.y)<1.0 && Math.hypot(A.x-C.x,A.z-C.z)<(ents[a][2]?0.42:0.5)) out.push([t,'Figuren ineinander',ents[a][0]+' + '+ents[c][0],Math.hypot(A.x-C.x,A.z-C.z).toFixed(2)+' m']); }
  }
  return out; }, [FPS, vonA, bisA]);
// merge consecutive hits
const groups = []; for (const [t,typ,who,info] of res){ const key=typ+'|'+who+'|'+info.replace(/[\d.]+ m(\/s)?/g,'').replace(/@.*/,''); const g=groups.find(g=>g.key===key && t-g.t1<=1.5/FPS+1e-6); if (g){ g.t1=t; g.n++; } else groups.push({key,typ,who,info,t0:t,t1:t,n:1}); }
groups.sort((a,b)=>a.t0-b.t0);
for (const g of groups) console.log(`${g.t0.toFixed(2)}–${g.t1.toFixed(2)} s  ${g.typ}: ${g.who} – ${g.info}${g.n>1?` (${g.n}×)`:''}`);
console.log('TREFFER', groups.length); await b.close();
