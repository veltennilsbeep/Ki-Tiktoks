// ================= VILLAGE (world) =================
const G0 = -0.75;            // road level; bus floor = 0
const BX = 1.9;              // bus lane centre (right lane, driving towards -z)
const world = new THREE.Group(); scene.add(world);
function wbox(w,h,d,col,x,y,z,opt,par=world){ const m=mesh(new THREE.BoxGeometry(w,h,d),col,opt); m.position.set(x,y,z); par.add(m); return m; }
function wrb(w,h,d,r,col,x,y,z,opt,par=world){ const m=mesh(rbox(w,h,d,r),col,opt); m.position.set(x,y,z); par.add(m); return m; }
function wsign(w,h,tex,x,y,z,ry=0,par=world){ const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h), new THREE.MeshStandardMaterial({map:tex,roughness:0.9})); m.position.set(x,y,z); m.rotation.y=ry; m.receiveShadow=true; par.add(m); return m; }
{ const gnd = mesh(new THREE.PlaneGeometry(700,700).rotateX(-Math.PI/2),'#8f9c6c'); gnd.position.set(0,G0-0.03,0); world.add(gnd); }
// main street (z), sidewalks, curbs, markings
wbox(8,0.03,600,'#5a5c61',0,G0,0);
for (let z=-290; z<290; z+=4.5) wbox(0.14,0.035,2.2,'#f2f0ea',0,G0+0.01,z);
for (const s of [-1,1]){ wbox(3.0,0.14,600,'#bdb7ab',s*5.5,G0+0.06,0); wbox(0.18,0.16,600,'#8d8a84',s*4.05,G0+0.07,0); }
// cross streets (gaps in the house rows)
const CROSS = [-62, 64, -150, 150];
for (const cz of CROSS){ wbox(140,0.031,8,'#5a5c61',0,G0+0.003,cz); }
// zebra crossing near the bakery
for (let i=0;i<7;i++) wbox(0.5,0.036,3.2,'#f2f0ea',-3.0+i*1.0,G0+0.012,30);
// houses
const HCOLS=['#e8d9c0','#d7b8a0','#c9d6dc','#efe3c8','#d9c3b0','#e6c9b5','#cfd9c4','#f0e0d0','#d6cbb8'];
const RCOLS=['#a5523a','#8e3f2f','#6b4a3a','#9c5a3c','#5e5550'];
function house(x,z,w,d,h,col,roof,ry){ const g=new THREE.Group(); g.position.set(x,G0,z); g.rotation.y=ry; world.add(g);
  wbox(w,h,d,col,0,h/2,0,{},g); wbox(w+0.1,0.35,d+0.1,'#9a948a',0,0.17,0,{},g);
  const rf=mesh(new THREE.CylinderGeometry(0.01,Math.max(w,d)*0.74,2.2,4,1),roof); rf.rotation.y=Math.PI/4; rf.scale.set(w/Math.max(w,d)*1.06,1,d/Math.max(w,d)*1.06); rf.position.y=h+1.1; g.add(rf);
  for (let fy=1.5; fy<h-0.6; fy+=2.5) for (let fx=-w/2+1.0; fx<w/2-0.5; fx+=1.8){ wbox(0.95,1.15,0.06,'#5f7f99',fx,fy,d/2+0.02,{},g); wbox(1.1,0.08,0.14,'#f3efe6',fx,fy-0.62,d/2+0.06,{},g); wbox(0.95,1.15,0.06,'#5f7f99',fx,fy,-d/2-0.02,{},g); }
  wbox(1.0,2.1,0.08,'#6b4a33',w*0.25,1.05,d/2+0.03,{},g);
  { const ex = Math.abs(Math.sin(ry))>0.5 ? [d/2,w/2] : [w/2,d/2];
    if (x+ex[0]>5.3 && x-ex[0]<31.5 && z+ex[1]>16.9 && z-ex[1]<29.1){ world.remove(g); (window.__RM=window.__RM||[]).push([x,z,ex[0],ex[1]].map(v=>+v.toFixed(2))); } }
  return g; }
function tree(x,z,s=1,cols){ const t=new THREE.Group(); t.add(at(mesh(new THREE.CylinderGeometry(0.12,0.18,2.2,8),'#5a3e2b'),0,1.1,0));
  const tc = cols||['#d9572b','#e8842f','#c0392b','#e9b23a','#5e8c3d','#7aa34a','#b64a2a']; const col=tc[Math.floor(rnd()*tc.length)];
  for (let k=0;k<4;k++) t.add(at(mesh(new THREE.IcosahedronGeometry(0.8+rnd()*0.6,1),col),(rnd()-.5)*1.1,2.6+rnd()*1.0,(rnd()-.5)*1.1));
  t.position.set(x,G0,z); t.scale.setScalar(s); world.add(t); t.traverse(o=>{o.castShadow=false;}); return t; }
const nearCross = z=> CROSS.some(c=>Math.abs(z-c)<7);
for (const s of [-1,1]){
  // front row (faces the street)
  for (let z=-280; z<280;){ const w=6+rnd()*4; const zc=z+w/2;
    if (!nearCross(zc) && !(s===1 && zc>16 && zc<30)){ house(s*(10.5+rnd()*1.0), zc, w, 7+rnd()*2, 5.2+rnd()*3.2, HCOLS[Math.floor(rnd()*HCOLS.length)], RCOLS[Math.floor(rnd()*RCOLS.length)], s>0?-Math.PI/2:Math.PI/2); }
    z += w + 1.4 + rnd()*1.6; }
  // back rows (bigger, fill the gaps up to the horizon)
  for (const xx of [24,38]) for (let z=-280; z<280;){ const w=8+rnd()*6; const zc=z+w/2;
    if (!nearCross(zc)) house(s*(xx+rnd()*3), zc, w, 9+rnd()*3, 6+rnd()*5, HCOLS[Math.floor(rnd()*HCOLS.length)], RCOLS[Math.floor(rnd()*RCOLS.length)], s>0?-Math.PI/2:Math.PI/2);
    z += w + 2 + rnd()*2; }
  // street trees + lamps on the sidewalk edge
  for (let z=-270; z<270; z+=13+rnd()*4) if (!nearCross(z) && !(z>-6&&z<3) && !(z>14&&z<32)) tree(s*6.6, z, 0.8+rnd()*0.25);
  for (let z=-270; z<270; z+=18){ if (nearCross(z)) continue; const g=new THREE.Group(); g.position.set(s*4.4,G0,z); world.add(g);
    g.add(at(mesh(new THREE.CylinderGeometry(0.05,0.07,4.6,8),'#4a4f57'),0,2.3,0)); g.add(at(mesh(rbox(0.6,0.12,0.25,0.04),'#4a4f57'),-s*0.3,4.6,0)); }
}
// along the cross streets: houses so the gaps never show empty land
for (const cz of CROSS) for (const s of [-1,1]) for (let x=16; x<70; x+=11) for (const sz of [-1,1]) house(s*x, cz+sz*10, 8, 8, 5+rnd()*3, HCOLS[Math.floor(rnd()*HCOLS.length)], RCOLS[Math.floor(rnd()*RCOLS.length)], sz>0?0:Math.PI);
// horizon ring: hills + church tower + far houses at both street ends
for (let i=0;i<26;i++){ const a=i/26*Math.PI*2; const r=200+rnd()*40; const h=mesh(new THREE.SphereGeometry(40+rnd()*25,20,10),'#8ea478'); h.scale.y=0.32; h.position.set(Math.cos(a)*r, G0-4, Math.sin(a)*r); world.add(h); h.castShadow=false; }
for (const zEnd of [-300,300]) for (let x=-60; x<=60; x+=10) house(x, zEnd+(zEnd<0?-6:6), 9, 9, 7+rnd()*6, HCOLS[Math.floor(rnd()*HCOLS.length)], RCOLS[Math.floor(rnd()*RCOLS.length)], zEnd<0?0:Math.PI);
{ const g=new THREE.Group(); g.position.set(-20,G0,-120); world.add(g); wbox(5,18,5,'#e9e1d0',0,9,0,{},g); const sp=mesh(new THREE.ConeGeometry(3.6,9,4),'#4b5a4a'); sp.rotation.y=Math.PI/4; sp.position.y=22.5; g.add(sp);
  const ck=canvasTex(128,128,(x,w,h)=>{ x.fillStyle='#f4f1ea'; x.beginPath(); x.arc(64,64,60,0,7); x.fill(); x.strokeStyle='#222'; x.lineWidth=8; x.beginPath(); x.moveTo(64,64); x.lineTo(64,22); x.moveTo(64,64); x.lineTo(94,74); x.stroke(); });
  wsign(2.4,2.4,ck,2.52,14,0,Math.PI/2,g); }
// parked cars (left curb + right curb away from the stop)
function parked(x,z,ry,col){ const g=new THREE.Group(); g.position.set(x,G0,z); g.rotation.y=ry; world.add(g);
  wrb(1.75,0.7,4.2,0.12,col,0,0.6,0,{},g); wrb(1.55,0.55,2.2,0.14,col,0,1.15,0.15,{},g); wbox(1.6,0.4,2.0,'#5f7f99',0,1.17,0.15,{},g);
  for (const sx of [-0.8,0.8]) for (const sz of [-1.3,1.3]){ const wh=mesh(new THREE.CylinderGeometry(0.32,0.32,0.22,16),'#202226'); wh.rotation.z=Math.PI/2; wh.position.set(sx,0.32,sz); g.add(wh); } return g; }
const PCOL=['#c0392b','#2c3e50','#e9e5da','#7a8c5a','#d9a33a','#3b5f9e','#8c2f45','#c9ccd1'];
for (let z=-240; z<240; z+=9+rnd()*8){ if (nearCross(z)) continue; parked(-3.0,z,Math.PI,PCOL[Math.floor(rnd()*PCOL.length)]); }
for (let z=-240; z<240; z+=11+rnd()*9){ if (nearCross(z) || (z>-80 && z<40)) continue; parked(3.0,z,0,PCOL[Math.floor(rnd()*PCOL.length)]); }
// ---- bus stop (right sidewalk, next to Ben's window)
{ const g=new THREE.Group(); g.position.set(5.6,G0+0.13,-5.6); world.add(g);
  const GL = new THREE.MeshStandardMaterial({color:'#cfe8f2', transparent:true, opacity:0.25, roughness:0.05, depthWrite:false});
  for (const [x,z] of [[-0.75,-1.6],[0.75,-1.6],[-0.75,1.6],[0.75,1.6]]) g.add(at(mesh(new THREE.CylinderGeometry(0.04,0.04,2.4,8),'#3d4249'),x,1.2,z));
  g.add(at(mesh(rbox(1.8,0.12,3.6,0.04),'#3d4249'),0,2.45,0));
  { const m=new THREE.Mesh(new THREE.BoxGeometry(0.03,2.1,3.2),GL); m.position.set(0.75,1.15,0); m.layers.set(1); g.add(m); }
  g.add(at(mesh(rbox(0.45,0.08,2.4,0.03),'#6b4a33'),0.35,0.48,0)); g.add(at(mesh(rbox(0.06,0.45,0.06,0.02),'#3d4249'),0.35,0.22,-1.0)); g.add(at(mesh(rbox(0.06,0.45,0.06,0.02),'#3d4249'),0.35,0.22,1.0));
  const ad=canvasTex(256,512,(x,w,h)=>{ x.fillStyle='#2f7fc1'; x.fillRect(0,0,w,h); x.fillStyle='#ffd23a'; x.font='900 54px Inter'; x.textAlign='center'; x.fillText('SOMMER',w/2,150); x.fillText('FEST',w/2,215); x.fillStyle='#fff'; x.font='700 30px Inter'; x.fillText('im Dorf',w/2,290); });
  wsign(1.2,2.0,ad,0.73,1.2,1.6,0,g).rotation.y=Math.PI;
  // H-sign
  const p = new THREE.Group(); p.position.set(-1.0,0,-2.6); g.add(p); p.add(at(mesh(new THREE.CylinderGeometry(0.04,0.04,2.6,8),'#8a8f96'),0,1.3,0));
  const hs=canvasTex(256,256,(x,w,h)=>{ x.fillStyle='#ffd23a'; x.beginPath(); x.arc(128,128,124,0,7); x.fill(); x.fillStyle='#1f8a4c'; x.beginPath(); x.arc(128,128,108,0,7); x.fill(); x.fillStyle='#ffd23a'; x.font='900 170px Inter'; x.textAlign='center'; x.fillText('H',128,190); });
  const m1=wsign(0.55,0.55,hs,0,2.5,0.03,0,p); const m2=wsign(0.55,0.55,hs,0,2.5,-0.03,Math.PI,p);
  const nm=canvasTex(512,128,(x,w,h)=>{ x.fillStyle='#fdfdfb'; x.fillRect(0,0,w,h); x.fillStyle='#1b1b22'; x.font='800 64px Inter'; x.textAlign='center'; x.fillText('Lindenweg',w/2,88); });
  wsign(0.8,0.2,nm,0,2.06,0.03,0,p); wsign(0.8,0.2,nm,0,2.06,-0.03,Math.PI,p); }
// ================= BAKERY (hollow: shop + Backstube), YARD, GARDENS =================
const FL = G0+0.15, HB = 3.1;                       // bakery floor, storey height
const BX0=5.6, BX1=13.6, BZ0=17.0, BZ1=29.0, PX=9.8; // shell + partition (shop | Backstube)
const GLS = new THREE.MeshStandardMaterial({color:'#d8eef6', transparent:true, opacity:0.16, roughness:0.05, depthWrite:false});
function gpane(w,h,d,x,y,z){ const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),GLS); m.position.set(x,y,z); m.layers.set(1); world.add(m); return m; }
// wall along z (constant x) with holes [z0,z1,bottom,top] (relative to FL)
function wz(x, z0, z1, holes, col, th=0.16, h=HB){ let cur=z0; holes=[...holes].sort((a,b)=>a[0]-b[0]);
  for (const [a,b,bo,tp] of holes){ if (a>cur) wbox(th,h,a-cur,col,x,FL+h/2,(cur+a)/2); if (bo>0) wbox(th,bo,b-a,col,x,FL+bo/2,(a+b)/2); wbox(th,h-tp,b-a,col,x,FL+tp+(h-tp)/2,(a+b)/2); cur=b; }
  if (cur<z1) wbox(th,h,z1-cur,col,x,FL+h/2,(cur+z1)/2); }
const CB = {out:'#f1dcc0', inn:'#f4ead8', tile:'#efe6d6', wood:'#a8774a', dark:'#5b3a26', steel:'#c4c8cc', flour:'#efe9dc'};
// floor: checker tiles (shop) + red tiles (Backstube)
{ const tx=canvasTex(512,512,(x,w,h)=>{ for(let i=0;i<8;i++) for(let j=0;j<8;j++){ x.fillStyle=(i+j)%2?'#e9dfcf':'#8f5b45'; x.fillRect(i*64,j*64,64,64);} x.strokeStyle='rgba(0,0,0,.18)'; x.lineWidth=2; for(let i=0;i<=8;i++){ x.beginPath(); x.moveTo(i*64,0); x.lineTo(i*64,512); x.stroke(); x.beginPath(); x.moveTo(0,i*64); x.lineTo(512,i*64); x.stroke(); } });
  tx.wrapS=tx.wrapT=THREE.RepeatWrapping; tx.repeat.set(4,12*0.5);
  const f=new THREE.Mesh(new THREE.BoxGeometry(PX-BX0,0.15,BZ1-BZ0), new THREE.MeshStandardMaterial({map:tx,roughness:0.85})); f.position.set((BX0+PX)/2,FL-0.075,(BZ0+BZ1)/2); f.receiveShadow=true; world.add(f);
  const t2=canvasTex(256,256,(x,w,h)=>{ x.fillStyle='#b8664a'; x.fillRect(0,0,w,h); x.strokeStyle='#8a4a36'; x.lineWidth=4; for(let i=0;i<=4;i++){ x.beginPath(); x.moveTo(i*64,0); x.lineTo(i*64,256); x.stroke(); x.beginPath(); x.moveTo(0,i*64); x.lineTo(256,i*64); x.stroke(); } });
  t2.wrapS=t2.wrapT=THREE.RepeatWrapping; t2.repeat.set(4,12);
  const f2=new THREE.Mesh(new THREE.BoxGeometry(BX1-PX,0.15,BZ1-BZ0), new THREE.MeshStandardMaterial({map:t2,roughness:0.9})); f2.position.set((PX+BX1)/2,FL-0.075,(BZ0+BZ1)/2); f2.receiveShadow=true; world.add(f2); }
// step in front of the door
wbox(1.6,0.12,1.8,'#b9a58c',BX0-0.4,G0+0.13,23.0);
// shell walls: front (street) with 2 shop windows + door; back with door + window; sides closed
const DZ0=22.4, DZ1=23.6, WIN1=[17.6,21.9], WIN2=[24.1,28.4];
wz(BX0, BZ0, BZ1, [[WIN1[0],WIN1[1],0.65,2.55],[DZ0,DZ1,0,2.35],[WIN2[0],WIN2[1],0.65,2.55]], CB.out);
wz(BX0+0.09, BZ0, BZ1, [[WIN1[0],WIN1[1],0.65,2.55],[DZ0,DZ1,0,2.35],[WIN2[0],WIN2[1],0.65,2.55]], CB.inn, 0.02);
const BDZ0=18.6, BDZ1=19.6;
wz(BX1, BZ0, BZ1, [[BDZ0,BDZ1,0,2.2],[24.2,25.6,1.1,2.2]], CB.out);
wz(BX1-0.09, BZ0, BZ1, [[BDZ0,BDZ1,0,2.2],[24.2,25.6,1.1,2.2]], '#e9e4da', 0.02);
for (const z of [BZ0,BZ1]){ wbox(BX1-BX0+0.16,HB,0.16,CB.out,(BX0+BX1)/2,FL+HB/2,z); wbox(BX1-BX0-0.2,HB,0.02,CB.inn,(BX0+BX1)/2,FL+HB/2,z+(z<20?0.09:-0.09)); }
// partition with doorway (z 19.6..20.6)
const PD0=19.55, PD1=20.65;
wz(PX, BZ0, BZ1, [[PD0,PD1,0,2.2]], '#efe3cc', 0.14);
// wainscot tiles in the shop (white glazed) + dark trim
for (const [x,z0,z1] of [[BX0+0.11,BZ0,BZ1],[PX-0.08,BZ0,BZ1]]) for (const [a,b] of [[z0,PD0],[PD1,z1]]) { if (x<6 && ((a<WIN1[1]&&b>WIN1[0])||(a<WIN2[1]&&b>WIN2[0]))) continue; wbox(0.02,1.0,b-a,'#f7f4ee',x,FL+0.5,(a+b)/2); }
// ceiling + upper storey + roof (outside look as in Teil 1)
wbox(BX1-BX0,0.12,BZ1-BZ0,'#f3efe6',(BX0+BX1)/2,FL+HB+0.06,(BZ0+BZ1)/2);
wbox(BX1-BX0+0.16,3.2,BZ1-BZ0+0.16,CB.out,(BX0+BX1)/2,FL+HB+1.7,(BZ0+BZ1)/2);
{ const rf=mesh(new THREE.CylinderGeometry(0.01,12*0.74,2.4,4,1),'#8e3f2f'); rf.rotation.y=Math.PI/4; rf.scale.set(8/12*1.06,1,1.06); rf.position.set((BX0+BX1)/2,FL+HB+3.3+1.2,(BZ0+BZ1)/2); world.add(rf);
  for (let fz=18.5; fz<=28; fz+=3) for (const xx of [BX0-0.06, BX1+0.06]){ wbox(0.06,1.2,1.1,'#5f7f99',xx,FL+HB+1.6,fz); wbox(0.14,0.08,1.25,'#f3efe6',xx,FL+HB+0.96,fz); } }
wbox(0.4,0.3,BZ1-BZ0+0.2,'#b9a58c',BX0-0.05,G0+0.15,(BZ0+BZ1)/2).scale.x=0.5;
// window frames, glass, sills (front)
for (const [a,b] of [WIN1,WIN2]){ for (const y of [0.65,2.55]) wbox(0.2,0.08,b-a+0.08,CB.dark,BX0,FL+y,(a+b)/2); for (const z of [a,b,(a+b)/2]) wbox(0.2,1.9,0.08,CB.dark,BX0,FL+1.6,z);
  gpane(0.03,1.9,b-a,BX0,FL+1.6,(a+b)/2); }
// shop window displays (bread on tiered shelves, visible from both sides)
for (const [a,b] of [WIN2]){ for (const [dx,y] of [[0.35,0.75],[0.6,1.05]]){ wbox(0.32,0.05,b-a-0.2,'#c79a62',BX0+dx,FL+y,(a+b)/2);
  for (let z=a+0.3; z<b-0.2; z+=0.42){ const br=mesh(cap(0.08,0.18),'#c98a3c'); br.rotation.x=Math.PI/2; br.position.set(BX0+dx,FL+y+0.09,z); world.add(br); } } }
// awning + sign (same as Teil 1)
for (let i=0;i<12;i++){ const m=mesh(new THREE.BoxGeometry(1.4,0.05,1.0), i%2?'#c0392b':'#f6f1e6'); m.position.set(BX0-0.6,FL+2.85,BZ0+0.5+i*1.0); m.rotation.z=-0.32; world.add(m); }
{ const sg=canvasTex(1024,192,(x,w,h)=>{ x.fillStyle='#3a2416'; x.fillRect(0,0,w,h); x.strokeStyle='#e9c46a'; x.lineWidth=10; x.strokeRect(10,10,w-20,h-20); x.fillStyle='#f4e2b8'; x.font='italic 900 118px Georgia'; x.textAlign='center'; x.fillText('Bäckerei Krause',w/2,138); });
  wsign(7.0,1.3,sg,BX0-0.1,FL+HB+0.35,23,-Math.PI/2); }
// sandwich board on the sidewalk
{ const sb=canvasTex(256,384,(x,w,h)=>{ x.fillStyle='#1d2a22'; x.fillRect(0,0,w,h); x.fillStyle='#f4f1ea'; x.font='700 40px Inter'; x.textAlign='center'; x.fillText('Frische',w/2,80); x.fillText('Brötchen',w/2,130); x.font='900 64px Inter'; x.fillStyle='#ffd23a'; x.fillText('0,45 €',w/2,250); });
  const bd=new THREE.Group(); bd.position.set(BX0-1.4,G0+0.13,21.0); bd.rotation.y=-Math.PI/2; world.add(bd); const s1=wsign(0.6,0.9,sb,0,0.5,0.1,0,bd); s1.rotation.x=-0.18; wbox(0.62,0.92,0.04,'#5b3a26',0,0.5,0.08,{},bd).rotation.x=-0.18; }
// shop door (glass door, hinge at DZ0, opens inward) + bell
const sdoor = new THREE.Group(); sdoor.position.set(BX0+0.02,FL,DZ0+0.03); world.add(sdoor);
{ const W=DZ1-DZ0-0.06; for (const [y,h] of [[0.06,0.12],[2.26,0.12]]) { const m=mesh(rbox(0.06,h,W,0.02),CB.dark); m.position.set(0,y,W/2); sdoor.add(m); }
  for (const z of [0.05,W-0.05]){ const m=mesh(rbox(0.06,2.3,0.1,0.02),CB.dark); m.position.set(0,1.15,z); sdoor.add(m); }
  const m=mesh(rbox(0.06,0.1,W,0.02),CB.dark); m.position.set(0,1.0,W/2); sdoor.add(m);
  const g=new THREE.Mesh(new THREE.BoxGeometry(0.02,2.1,W-0.1),GLS); g.position.set(0,1.15,W/2); g.layers.set(1); sdoor.add(g);
  const op=canvasTex(256,96,(x,w,h)=>{ x.fillStyle='#f4e2b8'; x.fillRect(0,0,w,h); x.fillStyle='#3a2416'; x.font='900 52px Inter'; x.textAlign='center'; x.fillText('OFFEN',w/2,66); });
  const s=new THREE.Mesh(new THREE.PlaneGeometry(0.5,0.18), new THREE.MeshStandardMaterial({map:op,roughness:0.9})); s.position.set(-0.04,1.55,W/2); s.rotation.y=-Math.PI/2; sdoor.add(s);
  const hd=mesh(cap(0.015,0.3),'#c9a227'); hd.position.set(0.06,1.05,W-0.12); sdoor.add(hd); }
const bell = mesh(new THREE.ConeGeometry(0.06,0.08,16,1,true),'#d9b23a',{side:THREE.DoubleSide}); bell.position.set(BX0+0.25,FL+2.3,DZ0+0.3); world.add(bell);
// counter (Theke) with glass display, register, bread shelves behind
const CX=8.0, CZ0=19.3, CZ1=27.2;
wbox(0.7,1.0,CZ1-CZ0,CB.wood,CX,FL+0.5,(CZ0+CZ1)/2); wbox(0.74,0.05,CZ1-CZ0+0.04,'#e9dfcf',CX,FL+1.02,(CZ0+CZ1)/2);
for (let z=CZ0+0.4; z<CZ1; z+=0.8) wbox(0.02,0.8,0.04,'#7d5534',CX-0.36,FL+0.5,z);
{ const vz0=CZ0+2.0, vz1=CZ1-0.4; gpane(0.02,0.3,vz1-vz0,CX-0.32,FL+1.18,(vz0+vz1)/2); gpane(0.66,0.02,vz1-vz0,CX,FL+1.34,(vz0+vz1)/2);
  const pc=['#c98a3c','#a86a2c','#e8c07a','#7a4a2a','#f0d9a0','#d26f6f']; let k=0;
  for (let z=vz0+0.2; z<vz1-0.1; z+=0.28){ for (const dx of [-0.15,0.15]){ const c=pc[(k++)%pc.length]; const p=mesh(k%3?sph(0.07):rbox(0.16,0.07,0.16,0.03),c); p.scale.y=0.6; p.position.set(CX+dx,FL+1.09,z); world.add(p); } } }
wrb(0.35,0.22,0.4,0.03,'#2b2d33',CX+0.05,FL+1.16,CZ0+0.55); wrb(0.3,0.04,0.22,0.01,'#4e8a5a',CX-0.05,FL+1.29,CZ0+0.55);
// bread shelf on the partition (shop side)
for (const y of [0.9,1.35,1.8,2.25]) { wbox(0.42,0.04,6.0,CB.wood,PX-0.28,FL+y,24.4); for (let z=21.6; z<27.3; z+=0.36){ const br=mesh(cap(0.085,0.2+0.08*((z*7)%1)),['#c98a3c','#a86a2c','#d9a15a'][Math.floor(z*3)%3]); br.rotation.x=Math.PI/2; br.rotation.z=0.4; br.position.set(PX-0.3,FL+y+0.1,z); world.add(br); } }
for (const z of [21.4,27.4]) wbox(0.42,1.5,0.04,CB.dark,PX-0.28,FL+1.55,z);
// chalk menu board + clock above the doorway
{ const mb=canvasTex(512,320,(x,w,h)=>{ x.fillStyle='#1d2a22'; x.fillRect(0,0,w,h); x.strokeStyle='#a8774a'; x.lineWidth=16; x.strokeRect(0,0,w,h); x.fillStyle='#f4f1ea'; x.font='700 40px Inter'; x.textAlign='left';
  [['Brötchen','0,45'],['Brezel','0,95'],['Bauernbrot','3,90'],['Streuselkuchen','1,80']].forEach((r,i)=>{ x.fillText(r[0],34,80+i*62); x.textAlign='right'; x.fillText(r[1]+' €',w-34,80+i*62); x.textAlign='left'; }); });
  wsign(1.4,0.88,mb,PX-0.09,FL+2.62,24.4,-Math.PI/2); }
{ const ck=canvasTex(128,128,(x,w,h)=>{ x.fillStyle='#fdfaf2'; x.beginPath(); x.arc(64,64,60,0,7); x.fill(); x.strokeStyle='#3a2416'; x.lineWidth=6; x.stroke(); x.lineWidth=7; x.beginPath(); x.moveTo(64,64); x.lineTo(64,24); x.moveTo(64,64); x.lineTo(96,58); x.stroke(); });
  wsign(0.34,0.34,ck,PX-0.08,FL+2.55,20.1,-Math.PI/2); }
// shop side walls: cake shelf + coffee machine (z=17), poster + plant (z=29)
{ wbox(1.3,0.9,0.45,CB.wood,7.0,FL+0.45,BZ0+0.32); wbox(1.34,0.04,0.5,'#e9dfcf',7.0,FL+0.92,BZ0+0.32);
  const cm=new THREE.Group(); cm.position.set(6.7,FL+0.94,BZ0+0.32); world.add(cm); wrb(0.42,0.5,0.36,0.04,'#c4c8cc',0,0.25,0,{},cm); wrb(0.3,0.1,0.2,0.02,'#2b2b31',0,0.42,0.08,{},cm); cm.add(at(mesh(new THREE.CylinderGeometry(0.05,0.04,0.09,12),'#f6f6f3'),0,0.06,0.1));
  for (let i=0;i<3;i++){ const ck=mesh(new THREE.CylinderGeometry(0.16,0.16,0.12,24),['#f0d9a0','#7a4a2a','#d26f6f'][i]); ck.position.set(7.15+i*0.0,FL+1.0,BZ0+0.32); ck.position.x=7.05+i*0.28; world.add(ck); }
  for (const y of [1.6,2.1]) wbox(1.6,0.04,0.3,CB.wood,7.2,FL+y,BZ0+0.25);
  for (let i=0;i<6;i++){ const j=mesh(new THREE.CylinderGeometry(0.07,0.07,0.2,14),['#e8c07a','#c98a3c','#f4f1ea'][i%3]); j.position.set(6.6+i*0.24,FL+1.72,BZ0+0.25); world.add(j);
    const b=mesh(rbox(0.2,0.24,0.14,0.02),['#c0392b','#3b5f9e','#f0c23b'][i%3]); b.position.set(6.6+i*0.24,FL+2.24,BZ0+0.25); world.add(b); }
  const po=canvasTex(256,360,(x,w,h)=>{ x.fillStyle='#f4e2b8'; x.fillRect(0,0,w,h); x.fillStyle='#3a2416'; x.font='italic 900 44px Georgia'; x.textAlign='center'; x.fillText('Seit 1962',w/2,70); x.fillStyle='#c98a3c'; x.beginPath(); x.ellipse(w/2,190,90,60,0,0,7); x.fill(); x.fillStyle='#3a2416'; x.font='700 30px Inter'; x.fillText('Krause & Sohn',w/2,320); });
  wsign(0.8,1.1,po,7.2,FL+1.9,BZ1-0.1,Math.PI);
  const pt=mesh(new THREE.CylinderGeometry(0.2,0.16,0.4,16),'#a5523a'); pt.position.set(6.2,FL+0.2,BZ1-0.4); world.add(pt); for (let i=0;i<5;i++){ const l=mesh(new THREE.IcosahedronGeometry(0.22,0),'#4f7a3a'); l.position.set(6.2+(i%2-0.5)*0.2,FL+0.55+i*0.12,BZ1-0.4+(i%3-1)*0.12); world.add(l); } }
// back facade (yard side): drain pipe, vent, sign, flour delivery
{ wbox(0.1,FL+HB+3.2-G0,0.1,'#8e9196',BX1+0.12,(FL+HB+3.2+G0)/2,21.3); wbox(0.04,0.5,0.6,'#6e7378',BX1+0.1,FL+2.2,22.4);
  for (let i=0;i<5;i++) wbox(0.05,0.03,0.5,'#4a4f57',BX1+0.12,FL+2.02+i*0.08,22.4);
  const ls=canvasTex(256,96,(x,w,h)=>{ x.fillStyle='#fdfdfb'; x.fillRect(0,0,w,h); x.fillStyle='#1b1b22'; x.font='800 34px Inter'; x.textAlign='center'; x.fillText('LIEFERANTEN',w/2,60); });
  wsign(0.7,0.26,ls,BX1+0.1,FL+2.45,19.1,Math.PI/2);
  for (let i=0;i<3;i++){ const sk=mesh(rbox(0.55,0.3,0.4,0.12),'#e8dcc2'); sk.position.set(BX1+0.55,G0+0.18+i*0.28,21.9+(i%2)*0.05); world.add(sk); }
  wbox(1.1,0.12,1.1,'#b8915e',BX1+0.6,G0+0.06,21.9); }
{ const pt=mesh(new THREE.CylinderGeometry(0.22,0.17,0.45,16),'#3f5a4a'); pt.position.set(5.95,FL+0.22,BZ0+0.35); world.add(pt);
  for (let i=0;i<9;i++){ const l=mesh(new THREE.IcosahedronGeometry(0.2+0.04*(i%3),0),['#4f7a3a','#5e8c3d','#3f6a2e'][i%3]); l.position.set(5.95+Math.sin(i*2.1)*0.22,FL+0.6+i*0.16,BZ0+0.35+Math.cos(i*2.1)*0.18); world.add(l); }
  const um=canvasTex(256,256,(x,w,h)=>{ x.fillStyle='#fdfaf2'; x.fillRect(0,0,w,h); x.fillStyle='#c0392b'; x.font='900 52px Inter'; x.textAlign='center'; x.fillText('HEUTE',w/2,80); x.fillStyle='#3a2416'; x.font='800 40px Inter'; x.fillText('Zwiebel-',w/2,150); x.fillText('kuchen',w/2,200); });
  wsign(0.6,0.6,um,6.1,FL+1.75,BZ0+0.1,0); }
// pendant lamps in the shop
for (const z of [19.6,23.0,26.4]){ world.add(at(mesh(new THREE.CylinderGeometry(0.008,0.008,0.6,6),'#2b2b31'),7.2,FL+2.8,z)); const sh=mesh(new THREE.ConeGeometry(0.22,0.18,24,1,true),'#2f4a3a',{side:THREE.DoubleSide}); sh.position.set(7.2,FL+2.45,z); world.add(sh);
  const bl=mesh(sph(0.06),'#fff6dc',{emissive:'#ffe7b0',emissiveIntensity:1.0}); bl.position.set(7.2,FL+2.38,z); world.add(bl); }
// partition door leaf (half open towards the Backstube)
const pdoor = new THREE.Group(); pdoor.position.set(PX+0.07,FL,PD0); world.add(pdoor);
{ const lf=mesh(rbox(0.05,2.15,PD1-PD0-0.04,0.015),'#d9cdb4'); lf.position.set(0,1.08,(PD1-PD0)/2); pdoor.add(lf); const w=mesh(sph(0.11),'#6d8fa8'); w.scale.set(0.3,1,1); w.position.set(0,1.6,(PD1-PD0)/2); pdoor.add(w); }
// ---- Backstube: deck oven, steel table, flour sacks, bread racks, back door
{ const ox=11.7, oz=BZ1-0.6;
  wbox(3.2,2.2,1.0,CB.steel,ox,FL+1.1,oz,{metalness:0.2}); for (const y of [0.55,1.15,1.75]){ wbox(2.6,0.34,0.04,'#3a2a22',ox,FL+y,oz-0.51); wbox(2.4,0.22,0.03,'#ff9a3a',ox,FL+y,oz-0.525,{emissive:'#ff7a1a',emissiveIntensity:0.9}); wbox(2.7,0.04,0.08,'#8e9196',ox,FL+y+0.22,oz-0.55); }
  wbox(0.5,0.6,0.5,CB.steel,ox+1.3,FL+2.5,oz,{}); world.add(at(mesh(new THREE.CylinderGeometry(0.14,0.14,0.7,16),'#8e9196'),ox+1.3,FL+3.0,oz)); }
{ const tx=11.6, tz=23.2; wbox(2.2,0.06,1.0,CB.steel,tx,FL+0.92,tz); for (const sx of [-1,1]) for (const sz of [-1,1]) wbox(0.05,0.9,0.05,'#8e9196',tx+sx*1.0,FL+0.45,tz+sz*0.42); wbox(2.1,0.03,0.9,'#b6babe',tx,FL+0.25,tz);
  for (let i=0;i<4;i++){ const d=mesh(sph(0.16),'#f1e4c8'); d.scale.set(1.2,0.45,0.9); d.position.set(tx-0.7+i*0.45,FL+1.0,tz-0.1); world.add(d); }
  const rp=mesh(new THREE.CylinderGeometry(0.04,0.04,0.5,12),'#c9a07a'); rp.rotation.z=Math.PI/2; rp.position.set(tx+0.6,FL+1.0,tz+0.3); world.add(rp);
  const fl=mesh(sph(0.5),CB.flour); fl.scale.set(1.4,0.02,0.9); fl.position.set(tx-0.2,FL+0.955,tz); world.add(fl); }
// flour sacks (Ben hides behind them)
const SACK=[[12.0,21.3],[11.55,21.25],[12.1,20.85],[11.7,21.0,1],[12.0,21.15,2]];
for (const [x,z,lv] of SACK){ const s=mesh(rbox(0.55,0.32,0.4,0.12),'#e8dcc2'); s.position.set(x,FL+0.16+(lv||0)*0.3,z); s.rotation.y=(x*13)%0.4; world.add(s);
  const lb=canvasTex(128,64,(c,w,h)=>{ c.fillStyle='#e8dcc2'; c.fillRect(0,0,w,h); c.fillStyle='#a33a2a'; c.font='900 30px Inter'; c.textAlign='center'; c.fillText('MEHL',w/2,42); }); const l=new THREE.Mesh(new THREE.PlaneGeometry(0.3,0.15), new THREE.MeshStandardMaterial({map:lb,roughness:1})); l.position.set(x+0.28*Math.cos(0),FL+0.18+(lv||0)*0.3,z); l.rotation.y=Math.PI/2; world.add(l); }
// rolling bread racks
for (const rz of [25.2,26.3]){ const g=new THREE.Group(); g.position.set(10.5,FL,rz); world.add(g); for (const sx of [-0.3,0.3]) for (const sz of [-0.35,0.35]) wbox(0.03,1.8,0.03,'#8e9196',sx,0.95,sz,{},g);
  for (let y=0.3;y<1.8;y+=0.22){ wbox(0.62,0.02,0.72,'#b6babe',0,y,0,{},g); for (let i=0;i<3;i++) for (let j=0;j<2;j++){ const b=mesh(sph(0.07),'#c98a3c'); b.scale.y=0.6; b.position.set(-0.18+j*0.36,y+0.04,-0.24+i*0.24); g.add(b); } } }
// wall shelf with tins + hooks with aprons
for (const y of [1.5,2.0]) wbox(0.3,0.04,2.2,'#a8774a',BX1-0.24,FL+y,26.6);
for (let i=0;i<6;i++) world.add(at(mesh(new THREE.CylinderGeometry(0.09,0.09,0.2,16),i%2?'#c4c8cc':'#9aa0a6'),BX1-0.24,FL+1.62+(i>2?0.5:0),25.8+(i%3)*0.5));
for (const z of [22.2,22.7]){ const ap=mesh(rbox(0.04,0.7,0.36,0.02),'#f6f6f3'); ap.position.set(BX1-0.14,FL+1.5,z); world.add(ap); }

// Backstube walls: white tile wainscot, shelf with tins and jars, calendar, dough mixer in the corner
{ const tt=canvasTex(256,256,(x,w,h)=>{ x.fillStyle='#f4f2ec'; x.fillRect(0,0,w,h); x.strokeStyle='#cfcabe'; x.lineWidth=3; for(let i=0;i<=8;i++){ x.beginPath(); x.moveTo(i*32,0); x.lineTo(i*32,256); x.stroke(); x.beginPath(); x.moveTo(0,i*32); x.lineTo(256,i*32); x.stroke(); } });
  tt.wrapS=tt.wrapT=THREE.RepeatWrapping;
  const tile=(w,h,rx,ry)=>{ const t=tt.clone(); t.needsUpdate=true; t.repeat.set(rx,ry); return new THREE.MeshStandardMaterial({map:t,roughness:0.5}); };
  const a=new THREE.Mesh(new THREE.BoxGeometry(BX1-PX-0.3,1.5,0.02),tile(0,0,(BX1-PX)/0.5,3)); a.position.set((PX+BX1)/2,FL+0.75,BZ0+0.1); a.receiveShadow=true; world.add(a);
  for (const [z0,z1] of [[BZ0+0.1,BDZ0],[BDZ1,24.2],[25.6,BZ1-1.2]]){ const b=new THREE.Mesh(new THREE.BoxGeometry(0.02,1.5,z1-z0),tile(0,0,(z1-z0)/0.5,3)); b.position.set(BX1-0.11,FL+0.75,(z0+z1)/2); b.receiveShadow=true; world.add(b); }
  wbox(2.4,0.04,0.3,'#a8774a',11.4,FL+1.85,BZ0+0.25); wbox(2.4,0.04,0.3,'#a8774a',11.4,FL+2.35,BZ0+0.25);
  const jc=['#e9dfcf','#c4c8cc','#d9a15a','#a86a2c','#efe9dc','#9aa0a6']; for (let i=0;i<9;i++){ const j=mesh(new THREE.CylinderGeometry(0.09,0.09,0.24+0.06*(i%3),16),jc[i%jc.length]); j.position.set(10.4+i*0.25,FL+2.0+0.03*(i%3),BZ0+0.25); world.add(j); const l=mesh(new THREE.CylinderGeometry(0.095,0.095,0.03,16),'#5b3a26'); l.position.set(10.4+i*0.25,FL+2.14+0.06*(i%3),BZ0+0.25); world.add(l); }
  for (let i=0;i<5;i++){ const b=mesh(rbox(0.32,0.26,0.24,0.03),['#c0392b','#f0c23b','#3b5f9e'][i%3]); b.position.set(10.5+i*0.45,FL+2.52,BZ0+0.25); world.add(b); }
  const cal=canvasTex(256,320,(x,w,h)=>{ x.fillStyle='#fdfaf2'; x.fillRect(0,0,w,h); x.fillStyle='#c0392b'; x.fillRect(0,0,w,70); x.fillStyle='#fff'; x.font='900 44px Inter'; x.textAlign='center'; x.fillText('DEZEMBER',w/2,50); x.fillStyle='#333'; x.font='700 26px Inter';
    for (let d=1; d<=31; d++){ const c=(d+1)%7, r=Math.floor((d+1)/7); x.fillStyle = d===9?'#c0392b':'#333'; x.fillText(String(d),24+c*34,110+r*42); } });
  wsign(0.5,0.62,cal,BX1-0.13,FL+1.95,21.6,-Math.PI/2);
  // dough mixer
  const g=new THREE.Group(); g.position.set(12.85,FL,17.75); world.add(g);
  wrb(0.6,0.9,0.6,0.06,'#d0d4d8',0,0.45,0,{},g); g.add(at(mesh(new THREE.CylinderGeometry(0.34,0.26,0.42,24,1,true),'#c4c8cc',{side:THREE.DoubleSide}),0,1.12,0.05));
  wrb(0.24,1.3,0.24,0.04,'#d0d4d8',0,1.25,-0.32,{},g); wrb(0.3,0.26,0.62,0.06,'#d0d4d8',0,1.78,-0.08,{},g); g.add(at(mesh(new THREE.CylinderGeometry(0.03,0.03,0.4,8),'#8e9196'),0,1.45,0.08));
  const dg=mesh(sph(0.28),'#f1e4c8'); dg.scale.y=0.45; dg.position.set(0,1.0,0.05); g.add(dg); }
// back door (opens outward, hinge at BDZ0)
const bkdoor = new THREE.Group(); bkdoor.position.set(BX1+0.06,FL,BDZ0+0.02); world.add(bkdoor);
{ const W=BDZ1-BDZ0-0.04; const lf=mesh(rbox(0.06,2.16,W,0.015),'#4f6b57'); lf.position.set(0,1.08,W/2); bkdoor.add(lf);
  for (const sx of [-0.04,0.04]){ const hd=mesh(cap(0.014,0.12),'#c9cbd0'); hd.rotation.x=Math.PI/2; hd.position.set(sx,1.0,W-0.12); bkdoor.add(hd); }
  const wi=mesh(rbox(0.07,0.5,W-0.3,0.01),'#6d8fa8'); wi.position.set(0,1.6,W/2); bkdoor.add(wi); }
wbox(0.9,0.1,1.4,'#9a958c',BX1+0.45,G0+0.08,(BDZ0+BDZ1)/2);
// interior lights (warm)
const PLs=[]; for (const [x,z,i] of [[7.2,20.0,5],[7.2,25.8,5],[11.6,22.5,6]]){ const L=new THREE.PointLight('#ffd9a0',i,9,1.6); L.position.set(x,FL+2.4,z); world.add(L); PLs.push(L); }
{ const L=new THREE.PointLight('#ff8a3a',2.5,4,2); L.position.set(11.7,FL+1.1,BZ1-1.4); world.add(L); PLs.push(L); }
// ---- yard (Hinterhof): cobbles, brick walls, bins, crates, bike, wooden fence with garden gate
const YX1=22.0;
{ const tx=canvasTex(512,512,(x,w,h)=>{ x.fillStyle='#8c877d'; x.fillRect(0,0,w,h); for(let j=0;j<16;j++) for(let i=0;i<16;i++){ const o=(j%2)*16; x.fillStyle=['#a39d92','#9a948a','#b0aa9e','#948f85'][(i*7+j*3)%4]; x.beginPath(); x.roundRect(i*32+o+2,j*32+2,28,28,7); x.fill(); } });
  tx.wrapS=tx.wrapT=THREE.RepeatWrapping; tx.repeat.set(3,4);
  const f=new THREE.Mesh(new THREE.BoxGeometry(YX1-BX1,0.06,BZ1-BZ0), new THREE.MeshStandardMaterial({map:tx,roughness:0.95})); f.position.set((BX1+YX1)/2,G0+0.02,(BZ0+BZ1)/2); f.receiveShadow=true; world.add(f); }
{ const bt=canvasTex(512,256,(x,w,h)=>{ x.fillStyle='#d9cfc0'; x.fillRect(0,0,w,h); for(let j=0;j<8;j++) for(let i=0;i<9;i++){ const o=(j%2)*28; x.fillStyle=['#a5523a','#9c4a33','#b25e42','#8e432f'][(i+j*2)%4]; x.fillRect(i*58+o-20,j*32+3,54,26);} });
  bt.wrapS=bt.wrapT=THREE.RepeatWrapping; bt.repeat.set(3,1);
  const M=new THREE.MeshStandardMaterial({map:bt,roughness:0.95});
  for (const z of [BZ0,BZ1]){ const w=new THREE.Mesh(new THREE.BoxGeometry(YX1-BX1+0.3,2.3,0.3),M); w.position.set((BX1+YX1)/2,G0+1.15,z); w.castShadow=w.receiveShadow=true; world.add(w); wbox(YX1-BX1+0.4,0.08,0.4,'#9a948a',(BX1+YX1)/2,G0+2.34,z); } }
// fence with gate (z 22.5..23.7)
const GZ0=22.5, GZ1=23.7;
for (let z=BZ0+0.1; z<BZ1; z+=0.16){ if (z>GZ0-0.05 && z<GZ1+0.05) continue; wbox(0.04,1.9,0.13,'#8a6a48',YX1,G0+0.95,z); }
for (const y of [0.4,1.5]) for (const [a,b] of [[BZ0,GZ0],[GZ1,BZ1]]) wbox(0.06,0.1,b-a,'#6e5238',YX1-0.04,G0+y,(a+b)/2);
for (const z of [GZ0-0.05,GZ1+0.05]) wbox(0.12,2.0,0.12,'#5e4430',YX1,G0+1.0,z);
const gate = new THREE.Group(); gate.position.set(YX1,G0,GZ0); world.add(gate);
for (let z=0.08; z<GZ1-GZ0-0.04; z+=0.16) wbox(0.04,1.7,0.13,'#9a7a56',0,0.95,z,{},gate);
for (const y of [0.4,1.4]) wbox(0.06,0.1,GZ1-GZ0-0.04,'#6e5238',-0.04,y,(GZ1-GZ0)/2,{},gate);
// bins, crates, bike, bench, lamp
for (const [z,c] of [[17.6,'#3b5f9e'],[18.3,'#2c3e50'],[19.0,'#c9a227']]){ wrb(0.62,1.0,0.6,0.05,c,YX1-0.6,G0+0.5,z); wrb(0.66,0.06,0.64,0.03,c,YX1-0.6,G0+1.03,z); }
for (let i=0;i<4;i++) for (let j=0;j<(i<2?3:2);j++){ const cr=mesh(rbox(0.6,0.3,0.42,0.03),i%2?'#d9822b':'#c0392b'); cr.position.set(15.0+j*0.02,G0+0.17+j*0.31,27.9-i*0.46); world.add(cr); }
{ const g=new THREE.Group(); g.position.set(16.6,G0,28.6); g.rotation.y=0.1; world.add(g); for (const z of [-0.5,0.5]){ const wh=new THREE.Mesh(new THREE.TorusGeometry(0.32,0.03,8,28),toon('#202226')); wh.position.set(0,0.34,z); wh.rotation.y=Math.PI/2; g.add(wh); }
  g.add(limb([0,0.34,-0.5],[0,0.75,0.05],0.025,'#2a7a5a')); g.add(limb([0,0.75,0.05],[0,0.34,0.5],0.025,'#2a7a5a')); g.add(limb([0,0.75,0.05],[0,0.85,-0.4],0.025,'#2a7a5a')); g.add(limb([0,0.34,-0.5],[0,0.85,-0.4],0.025,'#2a7a5a')); wrb(0.12,0.05,0.25,0.02,'#1b1b22',0,0.9,0.05,{},g); g.add(limb([0,0.85,-0.4],[0,1.0,-0.45],0.02,'#9aa0a6')); g.add(limb([-0.25,1.0,-0.45],[0.25,1.0,-0.45],0.018,'#1b1b22')); }
wrb(0.45,0.08,1.6,0.03,'#8a6a48',18.6,G0+0.45,BZ1-0.45); for (const dz of [-0.6,0.6]) wbox(0.35,0.42,0.06,'#5e4430',18.6,G0+0.21,BZ1-0.45+dz);
{ const g=new THREE.Group(); g.position.set(BX1+0.14,FL+2.5,20.6); world.add(g); g.add(at(mesh(rbox(0.25,0.06,0.18,0.02),'#2b2b31'),0.1,0,0)); g.add(at(mesh(sph(0.06),'#fff3cf',{emissive:'#ffe7b0',emissiveIntensity:0.6}),0.1,-0.05,0)); }
// ivy on the yard wall
for (let i=0;i<30;i++){ const l=mesh(new THREE.IcosahedronGeometry(0.18+rnd()*0.12,0),['#4f7a3a','#5e8c3d','#3f6a2e'][i%3]); l.position.set(BX1+0.6+rnd()*5,G0+0.9+rnd()*1.3,BZ0+0.2); l.scale.z=0.4; world.add(l); }
// ---- gardens behind the fence (vegetable beds, hedges, sheds, fruit trees, fences), up to the back row of houses
{ const lawn=['#8fb26a','#9cbc72','#86aa62'];
  for (let i=0;i<4;i++){ const z0=8+i*7.5; wbox(9.5,0.05,7.3,lawn[i%3],YX1+5,G0+0.01,z0+3.7);
    for (let z=z0; z<z0+7.4; z+=0.2) wbox(0.03,0.8,0.1,'#e9e4da',YX1+9.7,G0+0.4,z);
    wbox(9.5,0.06,0.06,'#e9e4da',YX1+5,G0+0.6,z0);
    for (let k=0;k<3;k++){ const bz=z0+1.2+k*1.9; wbox(2.6,0.22,1.0,'#6b4a33',YX1+2.6,G0+0.11,bz); for (let p=0;p<5;p++){ const pl=mesh(sph(0.12+rnd()*0.06),['#4f8a3a','#6aa44a','#c0392b'][(p+k)%3]); pl.scale.y=0.7; pl.position.set(YX1+1.6+p*0.5,G0+0.3,bz); world.add(pl); } }
    if (i%2===0){ wbox(1.8,1.9,1.6,['#a5523a','#5e7f99'][i%4/2],YX1+7.4,G0+0.95,z0+5.4); const rf=mesh(new THREE.CylinderGeometry(0.01,1.5,0.6,4,1),'#3e3a36'); rf.rotation.y=Math.PI/4; rf.scale.set(1.0,1,0.9); rf.position.set(YX1+7.4,G0+2.2,z0+5.4); world.add(rf); wbox(0.06,1.4,0.7,'#6b4a33',YX1+6.48,G0+0.7,z0+5.4); }
    else tree(YX1+7.0,z0+4.5,1.0,['#e8842f','#d9572b','#e9b23a']);
    const hd=mesh(rbox(0.8,1.2,7.2,0.3),'#4f7a3a'); hd.position.set(YX1+0.7,G0+0.6,z0+3.7); if (i===1||i===2) hd.visible=false; world.add(hd); }
  // path from the gate into the gardens
  for (let x=YX1+0.5; x<YX1+9.5; x+=0.7) wbox(0.55,0.04,0.55,'#cfc6b4',x,G0+0.03,23.1+Math.sin(x)*0.15);
  tree(YX1+3.6,19.3,0.8,['#e9b23a']); tree(YX1+4.2,27.4,0.9,['#d9572b']); }
// filler houses where the old row met the bakery (street facade stays closed) – filled in from __RM log
const FILL = [[10.9,12.85,7.9,7.2,6.4]];
for (const [x,z,w,d,h] of FILL) house(x,z,w,d,h,HCOLS[Math.floor(rnd()*HCOLS.length)],RCOLS[Math.floor(rnd()*RCOLS.length)],-Math.PI/2);

tree(7.0,14.5,0.9,['#d9572b','#e8842f']); tree(7.0,32,0.9,['#e9b23a']);

// ================= SCHOOL BUS =================
const BUS_W = 2.4, BUS_L = 11, Z0 = 2.0, ZF = Z0-BUS_L;
const bus = new THREE.Group(); scene.add(bus);
const C = {seat:'#1f5a3a', seatDark:'#184630', wall:'#e4e2da', ceil:'#ecebe6', floor:'#55565c', frame:'#26262c', yellow:'#f2b821', metal:'#c9cbd0'};
const bb=(o)=>{ bus.add(o); return o; };
bb(at(mesh(new THREE.BoxGeometry(BUS_W,0.05,BUS_L), C.floor), 0,-0.025,(Z0+ZF)/2));
bb(at(mesh(new THREE.BoxGeometry(0.62,0.012,BUS_L), '#3f4046'), 0,0.006,(Z0+ZF)/2));
const GAP=[-8.85,-8.0];   // driver's door (local -x side = world +x after the U-turn)
function zseg(s,f){ if (s===-1){ f(ZF-0.05,GAP[0]); f(GAP[1],Z0+0.05); } else f(ZF-0.05,Z0+0.05); }
for (const s of [-1,1]){
  const x = s*BUS_W/2;
  zseg(s,(a,c)=>bb(at(mesh(new THREE.BoxGeometry(0.06,0.95,c-a), C.wall), x,0.475,(a+c)/2)));
  zseg(s,(a,c)=>bb(at(mesh(rbox(0.12,0.06,c-a,0.02), C.frame), x-s*0.02,0.96,(a+c)/2)));
  bb(at(mesh(new THREE.BoxGeometry(0.06,0.22,BUS_L), C.wall), x,1.78,(Z0+ZF)/2));
  bb(at(mesh(rbox(0.1,0.05,BUS_L,0.02), C.frame), x-s*0.01,1.66,(Z0+ZF)/2));
  for (let z=Z0; z>=ZF; z-=0.9){ if (s===-1 && z<GAP[1]+0.02 && z>GAP[0]-0.6) continue; bb(at(mesh(rbox(0.09,0.72,0.09,0.02), C.frame), x-s*0.01,1.31,z)); if (!(s===-1 && z-0.45<GAP[1]+0.4 && z-0.45>GAP[0]-0.4)) bb(at(mesh(new THREE.BoxGeometry(0.04,0.03,0.8), C.frame), x-s*0.01,1.42,z-0.45)); }
  zseg(s,(a,c)=>bb(at(mesh(rbox(0.1,0.16,c-a,0.03), '#8e9196'), x-s*0.09,0.2,(a+c)/2)));
  // exterior skin: yellow body below the windows + strip above, black rub rail
  zseg(s,(a,c)=>bb(at(mesh(new THREE.BoxGeometry(0.05,1.38,c-a), C.yellow), x+s*0.05,0.27,(a+c)/2)));
  zseg(s,(a,c)=>bb(at(mesh(new THREE.BoxGeometry(0.06,0.08,c-a), '#1b1b20'), x+s*0.08,0.4,(a+c)/2)));
  bb(at(mesh(new THREE.BoxGeometry(0.05,0.36,BUS_L+0.1), C.yellow), x+s*0.05,1.84,(Z0+ZF)/2));
  for (const wz of [ZF+1.6, Z0-2.2]){ const wh=mesh(new THREE.CylinderGeometry(0.5,0.5,0.32,20),'#1d1e22'); wh.rotation.z=Math.PI/2; wh.position.set(x-s*0.12,G0+0.5,wz); bus.add(wh);
    const hc=mesh(new THREE.CylinderGeometry(0.24,0.24,0.34,14),'#aeb4bb'); hc.rotation.z=Math.PI/2; hc.position.set(x-s*0.1,G0+0.5,wz); bus.add(hc);
    const arch=mesh(new THREE.CylinderGeometry(0.62,0.62,0.06,20,1,false,0,Math.PI),'#1b1b20'); arch.rotation.z=Math.PI/2; arch.rotation.y=Math.PI/2; arch.position.set(x+s*0.08,G0+0.55,wz); }
}
bb(at(mesh(new THREE.BoxGeometry(BUS_W+0.1,0.55,BUS_L+0.1), '#2a2a2f'), 0,-0.32,(Z0+ZF)/2));   // underbody
{ const tx=canvasTex(1024,160,(x,w,h)=>{ x.fillStyle='#f2b821'; x.fillRect(0,0,w,h); x.fillStyle='#1b1b22'; x.font='900 112px Inter'; x.textAlign='center'; x.fillText('SCHULBUS',w/2,124); });
  for (const s of [-1,1]){ const m=wsign(3.6,0.56,tx,s*(BUS_W/2+0.085),0.62,-3.6,s*Math.PI/2,bus); } }
// ceiling
{ const g = new THREE.BufferGeometry(); const pos=[], idx=[]; const NA=48, NL=24, RX=BUS_W/2, RY=0.5;
  for (let j=0;j<=NL;j++) for (let i=0;i<=NA;i++){ const t=Math.PI*i/NA; pos.push(RX*Math.cos(t), RY*Math.sin(t), Z0 - BUS_L*j/NL); }
  for (let j=0;j<NL;j++) for (let i=0;i<NA;i++){ const a=j*(NA+1)+i, b=a+1, c=a+NA+1, d=c+1; idx.push(a,c,b, b,c,d); }
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos,3)); g.setIndex(idx); g.computeVertexNormals();
  const m = mesh(g, C.ceil, {side:THREE.DoubleSide}); m.position.set(0,1.89,0); bus.add(m);
  for (let z=Z0-0.6; z>ZF+0.5; z-=1.8) for (const s of [-1,1]){ const p = mesh(rbox(0.42,0.03,0.28,0.012), '#ffffff', {emissive:'#fffdf4', emissiveIntensity:0.6}); p.position.set(s*0.62,2.27,z); p.rotation.z = s*0.55; bus.add(p); }
  for (let z=Z0; z>ZF; z-=1.8){ const rib = new THREE.Mesh(new THREE.TorusGeometry(BUS_W/2-0.01, 0.012, 6, 40, Math.PI), toon('#cfcdc6')); rib.scale.set(1,0.42,1); rib.position.set(0,1.89,z); bus.add(rib); }
  bb(at(mesh(rbox(0.7,0.06,0.6,0.03), '#f4f3ef'), 0,2.33,-3.2)); bb(at(mesh(rbox(0.5,0.05,0.42,0.03), '#d9d7cf'), 0,2.30,-3.2)); }
// back wall with emergency door (x -0.4..0.4, y 0..1.85)
const DW=0.8, DH=1.85;
bb(at(mesh(new THREE.BoxGeometry((BUS_W-DW)/2,2.4,0.06), C.wall), -(BUS_W+DW)/4,1.2,Z0+0.03));
bb(at(mesh(new THREE.BoxGeometry((BUS_W-DW)/2,2.4,0.06), C.wall), (BUS_W+DW)/4,1.2,Z0+0.03));
bb(at(mesh(new THREE.BoxGeometry(DW,0.55,0.06), C.wall), 0,DH+0.275,Z0+0.03));
for (const s of [-1,1]) bb(at(mesh(new THREE.BoxGeometry((BUS_W-DW)/2,1.38,0.05), C.yellow), s*(BUS_W+DW)/4,0.27,Z0+0.08));
for (const s of [-1,1]){ bb(at(mesh(rbox(0.22,0.3,0.06,0.03),'#c0302a',{emissive:'#ff3020',emissiveIntensity:0.25}), s*0.95,0.55,Z0+0.12)); bb(at(mesh(rbox(0.4,0.5,0.04,0.02),'#4d6a80'), s*0.8,1.3,Z0+0.08)); }
bb(at(mesh(rbox(0.12,1.9,0.14,0.02), C.frame), -DW/2-0.04,0.95,Z0+0.075)); bb(at(mesh(rbox(0.12,1.9,0.14,0.02), C.frame), DW/2+0.04,0.95,Z0+0.075)); bb(at(mesh(rbox(DW+0.2,0.1,0.08,0.02), C.frame), 0,DH+0.03,Z0+0.075));
const doorPiv = new THREE.Group(); doorPiv.position.set(-DW/2,0,Z0+0.03); bus.add(doorPiv);
{ const leaf=mesh(rbox(DW-0.02,DH-0.02,0.06,0.02), C.yellow); leaf.position.set(DW/2,DH/2,0); doorPiv.add(leaf);
  const wi=mesh(rbox(DW-0.25,0.62,0.07,0.02),'#4d6a80'); wi.position.set(DW/2,1.3,0); doorPiv.add(wi);
  const inner=mesh(new THREE.BoxGeometry(DW-0.05,DH-0.05,0.01), C.wall); inner.position.set(DW/2,DH/2,-0.035); doorPiv.add(inner);
  const iw=mesh(new THREE.BoxGeometry(DW-0.25,0.62,0.012),'#4d6a80'); iw.position.set(DW/2,1.3,-0.042); doorPiv.add(iw);
  const nt=canvasTex(512,128,(x,w,h)=>{ x.fillStyle='#fdfdfb'; x.fillRect(0,0,w,h); x.fillStyle='#c0302a'; x.font='900 72px Inter'; x.textAlign='center'; x.fillText('NOTAUSSTIEG',w/2,92); });
  const lab=new THREE.Mesh(new THREE.PlaneGeometry(0.6,0.15), new THREE.MeshStandardMaterial({map:nt,roughness:0.9})); lab.position.set(DW/2,0.85,-0.045); lab.rotation.y=Math.PI; doorPiv.add(lab); }
// red lever (inside, right of the door)
const leverPiv = new THREE.Group(); leverPiv.position.set(DW/2+0.17,1.5,Z0-0.04); bus.add(leverPiv);
bb(at(mesh(rbox(0.16,0.26,0.04,0.02),'#c9cbd0'), DW/2+0.17,1.5,Z0-0.01));
{ const lv=mesh(cap(0.025,0.22),'#d8261e'); lv.position.set(0,0.0,-0.06); leverPiv.add(lv); const kn=mesh(sph(0.045),'#d8261e'); kn.position.set(0,0.14,-0.06); leverPiv.add(kn); }
{ const sg=canvasTex(256,128,(x,w,h)=>{ x.fillStyle='#d8261e'; x.fillRect(0,0,w,h); x.fillStyle='#fff'; x.font='900 44px Inter'; x.textAlign='center'; x.fillText('NOTFALL',w/2,58); x.font='700 30px Inter'; x.fillText('Hebel ziehen ↓',w/2,102); });
  const m=new THREE.Mesh(new THREE.PlaneGeometry(0.3,0.15), new THREE.MeshStandardMaterial({map:sg,roughness:0.9})); m.position.set(DW/2+0.17,1.78,Z0-0.005); m.rotation.y=Math.PI; bus.add(m); }
// front
{ const fz = ZF;
  bb(at(mesh(new THREE.BoxGeometry(BUS_W,0.95,0.06), '#2b2b31'), 0,0.6,fz-0.6));
  bb(at(mesh(new THREE.BoxGeometry(BUS_W+0.1,1.38,0.06), C.yellow), 0,0.27,fz-0.66));
  for (const s of [-1,1]) bb(at(mesh(rbox(0.3,0.18,0.06,0.03),'#fff7d8',{emissive:'#fff2c0',emissiveIntensity:0.5}), s*0.85,0.45,fz-0.7));
  bb(at(mesh(rbox(BUS_W,0.2,0.1,0.03), C.yellow), 0,1.95,fz+0.05));
  bb(at(mesh(rbox(BUS_W,0.08,0.4,0.03), C.frame), 0,1.06,fz-0.45));
  bb(at(mesh(rbox(0.08,0.9,0.08,0.03), C.frame), 0,1.5,fz-0.62));
  bb(at(mesh(rbox(0.2,0.12,0.06,0.02), '#18181c'), 0.3,1.8,fz+0.02));
  // v2: close the front corners (bus is now seen from outside up close): side walls between the side and the front face, roof cap, upper front panel
  for (const sx of [-1,1]){ const x=sx*(BUS_W/2+0.03);
    bb(at(mesh(new THREE.BoxGeometry(0.06,1.38,0.72), C.yellow), x,0.27,fz-0.33));
    bb(at(mesh(new THREE.BoxGeometry(0.06,0.92,0.72), '#3b4a55'), x,1.42,fz-0.33));
    bb(at(mesh(new THREE.BoxGeometry(0.07,0.06,0.74), '#1b1b20'), x,0.98,fz-0.33));
    bb(at(mesh(new THREE.BoxGeometry(0.06,0.5,0.72), C.yellow), x,2.13,fz-0.33)); }
  bb(at(mesh(new THREE.BoxGeometry(BUS_W+0.1,0.5,0.06), C.yellow), 0,2.13,fz-0.66));
  bb(at(mesh(rbox(BUS_W+0.12,0.1,0.8,0.04), '#f4f3ef'), 0,2.38,fz-0.3));
  // v2: windshield (the bus is now seen from the front, close up) - tinted glass, colour pass only, black rubber frame
  { const ws=new THREE.Mesh(new THREE.BoxGeometry(BUS_W-0.08,0.86,0.02), new THREE.MeshStandardMaterial({color:'#9fc3d6', transparent:true, opacity:0.32, roughness:0.05, depthWrite:false}));
    ws.position.set(0,1.5,fz-0.64); ws.layers.set(1); bus.add(ws);
    bb(at(mesh(rbox(BUS_W,0.06,0.08,0.02),'#1b1b20'),0,1.92,fz-0.64)); for (const sx of [-1,1]) bb(at(mesh(rbox(0.07,0.9,0.08,0.02),'#1b1b20'),sx*(BUS_W/2-0.03),1.5,fz-0.64));
    const dt=canvasTex(512,96,(x,w,h)=>{ x.fillStyle='#16161a'; x.fillRect(0,0,w,h); x.fillStyle='#ffb21e'; x.font='800 60px Inter'; x.textAlign='center'; x.fillText('7  SCHULE',w/2,70); });
    const d=new THREE.Mesh(new THREE.PlaneGeometry(1.3,0.22), new THREE.MeshStandardMaterial({map:dt,emissive:'#ffffff',emissiveMap:dt,emissiveIntensity:0.5})); d.position.set(0,1.82,fz-0.66); d.rotation.y=Math.PI; bus.add(d); }
  bb(at(mesh(rbox(0.7,0.9,0.05,0.02), '#7d8a86'), -0.75,0.55,fz+0.9));
  bb(at(mesh(rbox(0.5,0.75,0.12,0.06), '#2a2a30'), -0.75,0.95,fz+0.4));
  bb(at(mesh(rbox(0.5,0.12,0.5,0.04), '#2a2a30'), -0.75,0.5,fz+0.15));
  const sw=mesh(new THREE.TorusGeometry(0.2,0.025,8,28),'#18181c'); sw.position.set(-0.75,1.05,fz-0.2); sw.rotation.x=-1.0; bus.add(sw);
  for (const [x,z] of [[0.45,fz+0.95],[-0.45,fz+0.95]]) bb(at(mesh(new THREE.CylinderGeometry(0.022,0.022,2.2,16), C.metal), x,1.1,z));
  // driver ID card on the dashboard (real driver Kowalski, with moustache)
  const id=canvasTex(256,160,(x,w,h)=>{ x.fillStyle='#fdfdfb'; x.fillRect(0,0,w,h); x.fillStyle='#1f8a4c'; x.fillRect(0,0,w,34); x.fillStyle='#fff'; x.font='800 22px Inter'; x.fillText('FAHRER',12,25);
    x.fillStyle='#e8c9a8'; x.fillRect(14,46,80,100); x.fillStyle='#5a3a22'; x.fillRect(30,108,48,10); x.fillStyle='#1b1b22'; x.font='800 24px Inter'; x.fillText('H. Kowalski',104,90); x.font='600 18px Inter'; x.fillText('Linie 7',104,120); });
  const m=new THREE.Mesh(new THREE.PlaneGeometry(0.26,0.16), new THREE.MeshStandardMaterial({map:id,roughness:0.9})); m.position.set(0.35,1.11,fz-0.3); m.rotation.x=-1.2; bus.add(m); }
function seat(){ const g = new THREE.Group();
  g.add(at(mesh(rbox(0.86,0.14,0.46,0.06), C.seat), 0,0.44,0));
  const back = mesh(rbox(0.86,0.6,0.13,0.06), C.seat); back.position.set(0,0.76,0.24); back.rotation.x = -0.1; g.add(back);
  const top = mesh(cap(0.075,0.74), C.seatDark); top.rotation.z = Math.PI/2; top.position.set(0,1.07,0.27); g.add(top);
  const gh = new THREE.Mesh(new THREE.TorusGeometry(0.045,0.011,8,20,Math.PI), toon('#9a9ca2')); gh.position.set(0.25,1.14,0.27); g.add(gh);
  g.add(at(mesh(rbox(0.06,0.4,0.06,0.02), '#3a3a40'), 0.36,0.2,0)); g.add(at(mesh(rbox(0.86,0.04,0.04,0.015), '#3a3a40'), 0,0.05,0));
  return g; }
const SEAT_ROWS = [];
for (let z = 0.75, i=0; z > ZF+1.4; z -= 0.88, i++) for (const s of [-1,1]){ const st = seat(); st.position.set(s*0.77, 0, z); bus.add(st); SEAT_ROWS.push({x:s*0.77, z, s, i}); }
// light shafts through the right-hand windows (colour pass only)
shaftMat.uniforms.str.value = 0.022;
{ const d = new THREE.Vector3(-9,-5,-2.7).normalize();
  for (let z=Z0; z>ZF+0.3; z-=0.9){ const x=BUS_W/2-0.05, y0=1.0, y1=1.62, za=z-0.06, zb=z-0.84;
    const base=[[x,y0,za],[x,y1,za],[x,y1,zb],[x,y0,zb]]; const L=2.6; const pos=[], al=[];
    base.forEach(v=>{pos.push(...v); al.push(0);}); base.forEach(v=>{pos.push(v[0]+d.x*L,v[1]+d.y*L,v[2]+d.z*L); al.push(1);});
    const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3)); g.setAttribute('along',new THREE.Float32BufferAttribute(al,1));
    g.setIndex([0,1,5,0,5,4, 1,2,6,1,6,5, 2,3,7,2,7,6, 3,0,4,3,4,7]); const m=new THREE.Mesh(g,shaftMat); m.layers.set(1); m.renderOrder=10; bus.add(m); } }
camera.layers.enable(1);

// driver's door leaf (pivots outward at the front edge) + step
const bdoor = new THREE.Group(); bdoor.position.set(-BUS_W/2-0.06,0,GAP[0]); bus.add(bdoor);
{ const lf=mesh(rbox(0.05,2.55,GAP[1]-GAP[0]-0.02,0.02),C.yellow); lf.position.set(0,0.52,(GAP[1]-GAP[0])/2); bdoor.add(lf);
  const gw=mesh(rbox(0.06,0.7,GAP[1]-GAP[0]-0.2,0.02),'#4d6a80'); gw.position.set(0,1.3,(GAP[1]-GAP[0])/2); bdoor.add(gw); }
bb(at(mesh(rbox(0.5,0.08,GAP[1]-GAP[0],0.02),'#3f4046'), -BUS_W/2-0.1,-0.38,(GAP[0]+GAP[1])/2));


// ================= BUS MOTION (comes back down the street, stops opposite the bakery) =================
const BXL = -1.9;                                  // returning lane
const TB = EV.BUS;                                 // bus stands still
// v2 (Nils 10.12.): the bus races in fast and close during Kowalski's line, swerves into its lane and brakes right beside Ben
// v3 (Nils 10.12. abends): bus stays further away - still rolling towards Ben when he turns back to Kowalski, stops opposite the bakery later
const busZ = mono([[0,-36],[LN.k00b[0]+2.35,-17],[LN.k00b[1],-6],[LN.b01[1]+0.5,0],[EV.IN-1.0,7],[TB-0.6,13.6],[TB,14.0],[DUR+1,14.0]]);
const busXm = mono([[0,-0.6],[LN.b01[1],-1.0],[EV.IN,BXL],[DUR+1,BXL]]);
UPD.push(t=>{ const x=busXm(t)[1], z=busZ(t)[1]; bus.position.set(x,0,z);
  const vx=(busXm(t+0.05)[1]-x)/0.05, vz=(busZ(t+0.05)[1]-z)/0.05; bus.rotation.y = -R + Math.atan2(vx, Math.max(vz,1.5));
  bdoor.rotation.y = -1.5*ease((t-(TB+0.1))/0.5)*(1-ease((t-(TB+3.2))/0.6)); });
const busV = t=> (busZ(t+0.05)[1]-busZ(t)[1])/0.05;
// world position of a point in bus-local coords (bus turned by PI)

// ================= CHARACTERS =================
function seatPerson(rowIdx, side, opts, sx=0){
  const r = SEAT_ROWS.find(o=>o.i===rowIdx && o.s===side); if(!r) return null;
  const p = person({...opts, seated:true}); p.g.position.set(r.x + sx, 0.0, r.z - 0.02); p.g.rotation.y = Math.PI;
  for (const a of p.arms){ a.up.rotation.x = -0.5; a.lo.rotation.x = -0.9; }
  bus.add(p.g); return p; }
const cast = [
  [1,1,{hairStyle:'locs',hairCol:'#1c1410',shirt:'#3c6e3a',skin:SKIN.dark},0.15],
  [2,-1,{hairStyle:'buzz',hairCol:'#20160f',shirt:'#f0c23b',skin:SKIN.deep},0.12],
  [2,1,{hairStyle:'bun',hairCol:'#6b4a2b',shirt:'#7a4ca0',skin:SKIN.light},-0.2],
  [4,1,{hairStyle:'short',hairCol:'#2a1c12',shirt:'#3a78c2',skin:SKIN.mid},0.15],
  [4,-1,{hairStyle:'short',hairCol:'#e0b24a',shirt:'#22222a',skin:SKIN.light},0.15],
  [5,-1,{hairStyle:'bun',hairCol:'#151515',shirt:'#c25a7a',skin:SKIN.light},0],
  [6,1,{hairStyle:'buzz',hairCol:'#20160f',shirt:'#7a4ca0',skin:SKIN.dark},0.1],
  [8,1,{hairStyle:'curly',hairCol:'#3a2416',shirt:'#f0c23b',skin:SKIN.mid},-0.1],
];
const kids = cast.map(c=>seatPerson(...c));
const kidPh = kids.map(()=>rnd()*6);
UPD.push(t=>{ kids.forEach((p,i)=>{ if(!p) return; const look = win(t,TB-0.5,DUR+2,0.6);
  p.head.rotation.set(0, Math.sin(t*0.9+kidPh[i])*0.15*(1-look) + look*(p.g.position.x>0?-1.0:1.0)*0, Math.sin(t*0.7+kidPh[i])*0.04);
  p.g.rotation.y = Math.PI + look*(p.g.position.x<0?0.0:0.0); }); });
kids.forEach((p,i)=>{ if (p) blinks(p,3.2+i*0.37,i*0.9); });

// helper: walker along [t,x,z(,y)] keys in world coords; faces travel direction or a look-at target when standing
function walker(p, keys, {face=null, y=G0, rate=8.5, ys=null}={}){ const P=mono(keys); const Y = ys? mono(ys) : null;
  UPD.push(t=>{ const a=P(t), b=P(t+0.05); const sp=Math.hypot(b[1]-a[1],b[2]-a[2])/0.05;
    const yy = Y? Y(t)[1] : y; p.g.position.set(a[1],yy,a[2]);
    let ang; if (sp>0.2) ang=Math.atan2(b[1]-a[1],b[2]-a[2]); else { const f=face?face(t):[camera.position.x,camera.position.z]; ang=Math.atan2(f[0]-a[1],f[1]-a[2]); }
    p.g.rotation.y = ang; const amt=clamp01(sp/0.8); p.g.position.y += walkPose(p, t*rate, amt); p.__amt=amt; }); return P; }

// Herr Kowalski (moustache, orange vest) at his car (car door open)
const kow = person({adult:true, seated:false, hairStyle:'short', hairCol:'#5a3a22', skin:SKIN.light, shirt:'#5b8fd0', jacket:'#ff7f2a', pants:'#2f3a52', shoes:'#2a2420', face:{mouth:'closed', brows:'worried', look:[0,0]}});
{ const mu=mesh(cap(0.022,0.075),'#5a3a22'); mu.rotation.z=R/2; mu.position.set(0,-0.042,0.128); kow.head.add(mu);
  for (const s of [-1,1]){ const e=mesh(sph(0.02),'#5a3a22'); e.position.set(s*0.05,-0.05,0.118); kow.head.add(e); }
  for (const y of [0.66,0.84]){ const st=mesh(new THREE.TorusGeometry(0.16,0.016,6,32),'#e9eef2'); st.rotation.x=R/2; st.scale.set(1.07,0.74,1); st.position.y=y; kow.g.add(st); } }
world.add(kow.g);
const kcar = carModel({police:false, body:'#8aa1b5', frontRightDoor:false}); world.add(kcar.g);
kcar.g.position.set(3.25, G0, 24.0); kcar.dLF.rotation.y = -1.0;
const DRVP = [1.95,21.6];                               // where the driver stands talking to Kowalski
walker(kow, [[0,2.3,21.6],[LN.k02[0],2.3,21.6],[LN.k02[0]+0.9,2.6,21.0],[TB,2.6,21.0],[TB+2.0,2.3,20.45],[DUR+1,2.3,20.45]],
  {face:t=> t>TB+0.4 ? [busX(t), busZ2(t)] : [camera.position.x,camera.position.z]});
function busX(t){ return drvPos(t)[1]; } function busZ2(t){ return drvPos(t)[2]; }
UPD.push(t=>{ const wave=win(t,0.15,LN.b01[1]+0.3,0.25), wave2=win(t,LN.k02[0],LN.k02[1]+0.4,0.25), point=win(t,LN.bk02[0]-0.6,LN.bk02[0]+2.2,0.3), talk=win(t,LN.t02[0]-0.5,LN.t02[1]+0.3,0.4);
  if ((kow.__amt||0)<0.3){ kow.arms[1].up.rotation.set(-1.2*wave-1.3*wave2-1.45*point,0,0.2+0.6*wave+0.25*point); kow.arms[1].lo.rotation.set(-0.3*wave-0.1*point,0,0);
    kow.arms[0].up.rotation.set(-0.5*talk,0,-0.1-0.25*talk+0.2*Math.sin(t*3)*talk); kow.arms[0].lo.rotation.set(-1.1*talk,0,0); }
  if (point>0.01) kow.g.rotation.y = angLerp(kow.g.rotation.y, Math.atan2(BX0+1-kow.g.position.x, 23-kow.g.position.z), point);
  kow.head.rotation.set(0.05, 0, 0); kow.face.brow(0.3); });
mouthFor(kow,'kow'); blinks(kow,3.8,0.2);

// fake driver (no moustache, burgundy uniform): sits in the bus, gets out, talks to Kowalski, comes into the bakery, follows into the Backstube, opens the back door at the end
const drv = person({adult:true, seated:false, hairStyle:'buzz', hairCol:'#8d8a84', skin:SKIN.light, shirt:'#e9e6dc', jacket:'#7a2630', pants:'#3d3f46', shoes:'#2a2420', face:{mouth:'closed', brows:'angry', look:[0,0]}});
{ const badge = mesh(rbox(0.08,0.055,0.01,0.004), '#f4f4f4'); badge.position.set(0.09,0.9,0.12); drv.g.add(badge); }
world.add(drv.g);
const SEATW = [BXL+0.75, 14.0+8.65];                   // driver seat in world coords (bus stopped at z=14)
const TBELL = EV.BELL, TOUT = EV.OUT;
const DK = [[0,SEATW[0],SEATW[1]],[TB+0.2,SEATW[0],SEATW[1]],[TB+0.7,BXL+0.95,22.4],[TB+1.2,BXL+1.55,22.4],[TB+2.4,DRVP[0],DRVP[1]],
  [LN.bk02[0]+0.6,DRVP[0],DRVP[1]],[TBELL-1.0,4.4,22.5],[TBELL-0.35,BX0-0.4,23.0],[TBELL+0.4,6.3,22.6],[LN.drv01[0]+0.2,7.35,19.05],[LN.drv02[0]+0.3,7.4,19.0],
  [LN.drv02[1]+0.2,8.9,19.0],[LN.t03[0]+0.4,9.55,20.0],[TOUT+0.9,10.6,20.0],[TOUT+2.2,10.9,19.6],[LN.t04[0]+2.6,12.9,19.25],[LN.t04[0]+3.7,13.3,19.15],[LN.t04[1]+0.7,14.25,19.3],[EV.R8+1.0,14.35,19.3],[DUR+1,14.35,19.3]];
const drvPos = mono(DK);
const drvY = t=>{ if (t<TB+0.45) return 0; if (t<TB+1.0) return lerp(0,G0,ease((t-(TB+0.45))/0.45)); if (t<TBELL-0.5) return G0; if (t<TBELL-0.3) return lerp(G0,FL,ease((t-(TBELL-0.5))/0.2)); return FL; };
UPD.push(t=>{ const p=drvPos(t).slice(), q=drvPos(t+0.05).slice(); if (t<TB+0.2){ const th=bus.rotation.y, lx=-0.75, lz=-8.65; p[1]=bus.position.x+lx*Math.cos(th)+lz*Math.sin(th); p[2]=bus.position.z-lx*Math.sin(th)+lz*Math.cos(th); q[1]=p[1]; q[2]=p[2]; } const sp=Math.hypot(q[1]-p[1],q[2]-p[2])/0.05; const seated = t<TB+0.2;
  drv.g.position.set(p[1], (p[1]>13.7 && t>TOUT ? G0+0.02 : drvY(t)) + (seated?-0.12:0), p[2]);
  let face; if (sp>0.15) face=Math.atan2(q[1]-p[1],q[2]-p[2]); else if (t<TBELL-1.5) face=Math.atan2(kow.g.position.x-p[1],kow.g.position.z-p[2]); else if (t>TOUT) face=Math.atan2(camera.position.x-p[1],camera.position.z-p[2]); else face=Math.atan2(9.0-p[1],21.5-p[2]);
  if (seated) face = bus.rotation.y + R; drv.g.rotation.y = face;
  const amt = seated?0:clamp01(sp/0.8); drv.g.position.y += walkPose(drv, t*8.5, amt);
  drv.legs.forEach(L=>{ if (seated){ L.th.rotation.x=-R/2; L.kn.rotation.x=R/2; } });
  const lean = win(t,LN.drv01[0]-0.2,LN.bk03[1]+0.3,0.3);
  const hup = ease((t-(EV.read_r8[1]+1.7))/0.45);
  if (amt<0.3 && !seated){ drv.arms[1].up.rotation.set(-0.5*lean-2.7*hup,0,0.1+0.35*hup); drv.arms[1].lo.rotation.set(-1.2*lean-0.35*hup,0,0); drv.arms[0].up.rotation.set(-0.5*lean-2.7*hup,0,-0.1-0.35*hup); drv.arms[0].lo.rotation.set(-1.2*lean-0.35*hup,0,0); }
  if (hup>0) drv.face.brow(0.5*hup);
  drv.visible = true; drv.face.look(0,-0.2); });
mouthFor(drv,'drv'); blinks(drv,4.1,1.3);

// baker (Bäckerin): lilac shirt, white apron, behind the counter
const bak = person({adult:true, seated:false, hairStyle:'bun', hairCol:'#4a3426', skin:SKIN.light, shirt:'#9b7fd1', pants:'#3d3f46', shoes:'#f2f2f2', shortSleeves:true, face:{mouth:'closed', brows:'worried', look:[0,0]}});
{ const ap=mesh(rbox(0.3,0.62,0.03,0.02),'#f8f6f0'); ap.position.set(0,0.66,0.125); bak.g.add(ap); const bib=mesh(rbox(0.2,0.2,0.03,0.02),'#f8f6f0'); bib.position.set(0,0.92,0.12); bak.g.add(bib); }
world.add(bak.g);
walker(bak, [[0,9.1,24.2],[EV.IN,9.1,24.2],[LN.bk01[0]+0.4,8.95,22.4],[EV.BUS+0.2,8.9,22.0],[LN.bk02[0]+0.2,8.95,21.6],[LN.bk02[1]+0.6,8.95,21.6],[TBELL-0.2,8.8,21.2],[TBELL+0.6,8.7,20.6],[DUR+1,8.7,20.6]],
  {y:FL, face:t=> t<EV.IN-0.2 ? [5,24.2] : (t>TBELL-0.3 ? [drv.g.position.x, drv.g.position.z] : (t>EV.BUS+0.3 && t<LN.bk02[0]-0.2 ? [2.0,21.5] : [camera.position.x,camera.position.z]))});
UPD.push(t=>{ const wave=win(t,LN.bk01[0]-0.1,LN.bk01[1],0.25), point=win(t,LN.bk02[0]+1.4,LN.bk02[1]+0.6,0.25), dough=win(t,0,EV.IN-0.1,0.3);
  if ((bak.__amt||0)<0.3){ bak.arms[1].up.rotation.set(-1.0*wave-1.35*point-0.6*dough,0,0.15+0.5*wave-0.2*point); bak.arms[1].lo.rotation.set(-0.6*wave-1.0*dough,0,0);
    bak.arms[0].up.rotation.set(-0.6*dough,0,-0.1); bak.arms[0].lo.rotation.set(-1.0*dough,0,0); }
  if (point>0.01) bak.g.rotation.y = angLerp(bak.g.rotation.y, Math.atan2(PX+0.5-bak.g.position.x, (PD0+PD1)/2-bak.g.position.z), point);
  bak.face.brow(0.35); });
mouthFor(bak,'bak'); blinks(bak,3.6,0.4);

// Mia (curly red hair, mint shirt) comes through the garden gate
const mia = person({adult:false, seated:false, hairStyle:'curly',hairCol:'#c4521f',shirt:'#9fd1b8',skin:SKIN.light, shortSleeves:true, pants:'#3d5a8a', face:{mouth:'closed', brows:'worried', look:[0,0]}});
{ const bp=mesh(rbox(0.26,0.32,0.12,0.04),'#e06a3a'); bp.position.set(0,0.82,-0.16); mia.g.add(bp); }
world.add(mia.g);
walker(mia, [[0,26.0,23.1],[TOUT-0.5,26.0,23.1],[TOUT+0.4,YX1+1.2,23.1],[TOUT+0.9,YX1-0.2,23.0],[LN.m01[0]+1.2,17.9,21.2],[LN.m01[1],17.6,21.0],[DUR+1,17.6,21.0]], {rate:10});
UPD.push(t=>{ mia.g.visible = t>TOUT-0.6; const wave=win(t,LN.m02[0],LN.m02[1]+0.6,0.25), plead=win(t,LN.m01[0]+0.8,LN.m01[1]+0.3,0.3);
  if ((mia.__amt||0)<0.3){ mia.arms[1].up.rotation.set(-1.0*wave-0.5*plead,0,0.9*wave); mia.arms[1].lo.rotation.set(-0.4*wave-0.8*plead,0,0); mia.arms[0].up.rotation.set(-0.5*plead,0,-0.1); mia.arms[0].lo.rotation.set(-0.8*plead,0,0); }
  const sad = t>EV.read_r8[1] ? clamp01((t-(LN.t05k[0]+4.0))/0.5) : 0;
  mia.face.look(0,0.1-0.45*sad); mia.face.brow(0.4);
  if (sad>0 && (mia.__amt||0)<0.3){ mia.arms[0].up.rotation.set(-0.45*sad,0,0.35*sad); mia.arms[0].lo.rotation.set(-1.2*sad,0,0.3*sad); mia.arms[1].up.rotation.set(-0.45*sad,0,-0.35*sad); mia.arms[1].lo.rotation.set(-1.2*sad,0,-0.3*sad); } });
mouthFor(mia,'mia'); blinks(mia,3.4,0.6);

// police: two officers run in through the garden gate, blue light flashing behind the gardens
const RS = EV.read_r8[1], T5 = LN.t05k[0];
function cop(col){ const p = person({adult:true, seated:false, hairStyle:'buzz', hairCol:col, skin:SKIN.light, shirt:'#e6ecf3', jacket:'#23406e', pants:'#1d2840', shoes:'#1b1b1f', face:{mouth:'closed', brows:'angry', look:[0,0]}});
  const capc=mesh(new THREE.CylinderGeometry(0.135,0.14,0.08,22),'#1f3560'); capc.position.set(0,0.11,0); p.head.add(capc);
  const top=mesh(new THREE.CylinderGeometry(0.15,0.135,0.05,22),'#1f3560'); top.position.set(0,0.165,0.01); p.head.add(top);
  const brim=mesh(rbox(0.2,0.02,0.1,0.01),'#15161a'); brim.position.set(0,0.08,0.14); p.head.add(brim);
  const badge=mesh(rbox(0.04,0.04,0.01,0.005),'#e8c35a'); badge.position.set(0,0.12,0.14); p.head.add(badge);
  const ref=mesh(new THREE.CylinderGeometry(0.17,0.17,0.035,22),'#c9ced6'); ref.scale.set(1.05,1,0.72); ref.position.set(0,0.66,0); p.g.add(ref);
  const vest=mesh(rbox(0.26,0.1,0.03,0.01),'#e8edf3'); vest.position.set(0,0.98,-0.12); p.g.add(vest);
  world.add(p.g); return p; }
const cop1 = cop('#3b2a1e'), cop2 = cop('#8a6a48');
walker(cop1, [[0,25.0,23.1],[RS-0.6,25.0,23.1],[RS+0.2,22.0,23.1],[RS+0.8,19.6,23.0],[RS+1.5,16.9,22.5],[RS+2.1,15.2,21.7],[RS+2.6,14.6,20.35],[DUR+1,14.6,20.3]], {rate:11, face:()=>[drv.g.position.x,drv.g.position.z]});
walker(cop2, [[0,25.0,23.1],[RS-0.2,25.0,23.1],[RS+0.55,22.0,23.2],[RS+1.15,19.6,23.4],[RS+1.85,16.9,23.0],[RS+2.5,15.7,22.0],[RS+2.8,15.5,21.75],[DUR+1,15.5,21.75]], {rate:11, face:()=>[drv.g.position.x,drv.g.position.z]});
for (const [c,d] of [[cop1,0],[cop2,0.35]]){ blinks(c,3.9+d,0.2+d);
  UPD.push(t=>{ c.g.visible = t>RS-0.6; const grab = d? 0 : ease((t-(RS+2.6))/0.35);
    if ((c.__amt||0)<0.3){ c.arms[1].up.rotation.set(-1.25*grab,0,0.1); c.arms[1].lo.rotation.set(-0.35*grab,0,0); c.arms[0].up.rotation.set(-0.6*grab,0,-0.1); c.arms[0].lo.rotation.set(-0.9*grab,0,0); } }); }
const pcar = carModel({police:true}); pcar.g.position.set(29.6,G0,23.1); pcar.g.rotation.y = -Math.PI/2; world.add(pcar.g);
UPD.push(t=>{ pcar.g.visible = t>TOUT-1; const on=t>EV.R8+0.9; pcar.blMat.forEach((m,i)=>{ const ph=(t*1.6+i*0.5)%1; m.emissiveIntensity = on && (ph<0.08||(ph>0.16&&ph<0.24)) ? 3.5 : 0.15; }); });
const BLUE = [[28.5,G0+2.4,24.8],[27.0,G0+2.6,20.5],[12.0,G0+7.0,15.0]].map(p=>{ const L=new THREE.PointLight(0x3d6dff,0,22,1.4); L.position.set(...p); world.add(L); return L; });
UPD.push(t=>{ const on = clamp01((t-(EV.R8+0.9))/0.3); BLUE.forEach((L,i)=>{ const ph=(t*1.6+i*0.37)%1; const fl = (ph<0.08||(ph>0.16&&ph<0.24)) ? 1 : 0.06;
  L.intensity = on*fl*(i==2?40:28); L.visible = on>0; }); });

// doors
UPD.push(t=>{ const o1 = ease((t-(EV.IN-0.55))/0.35)*(1-ease((t-(EV.IN+0.5))/0.5)), o2 = ease((t-(TBELL-0.45))/0.35)*(1-ease((t-(TBELL+0.6))/0.5));
  sdoor.rotation.y = 1.25*Math.max(o1,o2); bell.rotation.z = (Math.max(win(t,EV.IN-0.5,EV.IN+0.6,0.1),win(t,TBELL-0.4,TBELL+0.7,0.1)))*Math.sin(t*30)*0.35;
  pdoor.rotation.y = 0.9 + 0.4*ease((t-(LN.bk02[1]+0.1))/0.4) - 0.25*ease((t-(LN.bk02[1]+1.2))/0.6) + 0.5*ease((t-(LN.t03[1]+0.2))/0.4);
  const ob = ease((t-(TOUT-0.35))/0.35)*(1-0.85*ease((t-(TOUT+1.2))/1.2)); const oc = ease((t-(LN.t04[0]+3.2))/0.9);
  bkdoor.rotation.y = 1.4*Math.max(ob, 0.9*oc);
  gate.rotation.y = -1.3*ease((t-(TOUT-0.2))/0.5); });


// ================= CAMERA =================
// keys in world coords: [t, x, y, z, yaw, pitch, roll, fov]; yaw 0 looks to -z, PI/2 to -x, PI to +z, 3PI/2 to +x (values run continuously)
const k=(t,p,yaw,pitch,fov,roll=0)=>[t,p[0],p[1],p[2],yaw,pitch,roll,fov];
const E=G0+1.55, EI=FL+1.42, EC=FL+1.24;        // eye outside / inside / crouched
const P0=[2.05,E,17.0];
const K = [
 // v2 hook (Nils 10.12.): Kowalski at his car first, whip round to the bus that is already close and fast
 k(0.0,[2.05,E,18.45],R+0.07,0.0,58),               // Ben in front of Kowalski's car: "Ben, steig in mein Auto!"
 k(0.9,[2.05,E,18.35],R+0.09,0.0,56),
 k(LN.k00b[0]+1.6,[2.05,E,18.3],R+0.1,0.0,56),
 k(LN.k00b[0]+2.3,[2.15,E,18.3],2*R+0.06,0.02,64),  // "Der Busfahrer, der dich entführen wollte ..." - whip round: the bus is coming
 k(LN.k00b[0]+3.4,[2.35,E,18.45],2*R+0.1,0.0,60),   // steps back, the bus gets closer
 k(LN.k00b[1]+0.05,[2.6,E,18.5],2*R+0.14,0.0,54),
 k(LN.b01[0]+0.6,[3.1,E,17.9],2*R+2.8,0.0,64),       // turns back to Kowalski, the bus still rolling behind him      // "Nein! Ich steig in kein Auto!"
 k(LN.b01[1],[3.1,E,17.85],2*R+2.82,0.0,60),
 k(EV.R5+0.2,[3.1,E,17.85],2*R+2.82,-0.32,64),
 k(EV.read_r5[1],[3.12,E,17.9],2*R+2.82,-0.3,64),
 k(LN.k02[0]+0.55,[3.0,E,18.7],4.6,0.0,70),          // turns and runs to the bakery
 k(LN.k02[0]+1.6,[3.7,E,20.3],3.95,0.0,72),
 k(EV.IN-0.45,[4.75,E+0.03,22.5],4.55,0.0,72),
 k(EV.IN+0.15,[5.95,EI,23.0],4.72,0.0,72),          // through the door (bell)
 k(EV.IN+0.7,[6.6,EI,22.75],4.45,0.0,68),
 k(LN.bk01[0]+0.65,[6.75,EI,22.5],4.3,0.0,62),         // the baker waves him behind the counter
 k(LN.bk01[1]-0.9,[7.25,EI,19.4],5.6,-0.02,66),
 k(LN.bk01[1]-0.2,[7.8,EI-0.05,18.75],6.6,-0.04,68),
 k(LN.bk01[1]+0.5,[8.75,EI-0.15,19.05],7.4,-0.05,66),
 k(LN.bk01[1]+1.15,[8.9,EC,20.3],7.85,0.0,60),           // crouched behind the counter, peeking through the shop window
 k(EV.BUS+1.2,[8.9,EC,20.3],7.92,0.0,50),
 k(LN.t02[0]+0.4,[8.9,EC+0.02,20.3],7.95,0.0,38),   // Kowalski and the driver talk calmly
 k(LN.t02[1],[8.9,EC+0.02,20.3],7.95,0.0,33),
 k(LN.bk02[0]+0.35,[8.9,EC,20.35],8.0,0.0,42),        // Kowalski points at the shop
 k(LN.bk02[0]+1.3,[8.85,EC,20.3],9.2,0.22,64),        // baker above him: "Ab in die Backstube"
 k(LN.bk02[1]-0.4,[8.95,EC+0.05,20.5],10.4,0.08,64),
 k(LN.bk02[1]+0.35,[9.35,EI-0.1,20.15],10.95,0.0,70),
 k(LN.bk02[1]+0.85,[10.3,EI,20.15],11.1,0.0,72),       // into the Backstube (oven glow)
 k(EV.R6+0.05,[10.9,EI,20.45],10.5,-0.1,68),
 k(EV.R6+0.5,[11.3,EI-0.05,20.8],9.75,-0.3,66),
 k(EV.read_r6[1],[12.1,EI-0.15,21.55],9.6,-0.3,66),
 k(EV.read_r6[1]+1.3,[13.05,EC-0.05,22.3],7.37,0.04,60),   // crouched behind the flour sacks, eyes on the doorway
 k(LN.drv01[1],[13.05,EC-0.05,22.3],7.27,0.04,54),
 k(LN.bk03[0]+0.2,[13.05,EC-0.05,22.3],7.28,0.04,52),
 k(LN.bk03[0]+0.9,[12.9,EC-0.03,22.25],6.1,0.02,62),
 k(LN.bk03[1]-0.3,[12.9,EC-0.03,22.25],6.12,0.02,60),
 k(LN.bk03[1]+0.5,[13.05,EC-0.05,22.3],7.28,0.04,50),
 k(LN.drv02[1],[13.05,EC-0.03,22.3],7.28,0.04,46),
 k(LN.t03[0]+0.5,[13.05,EC,22.25],7.22,0.04,50),
 k(LN.t03[0]+1.1,[13.0,EC+0.1,21.6],5.95,0.0,64),       // "Raus hier!" - to the back door
 k(LN.t03[1]+0.05,[13.05,EI-0.05,20.2],6.12,0.0,70),
 k(TOUT-0.1,[13.25,EI,19.35],5.02,0.0,72),
 k(TOUT+0.35,[13.8,EI,19.15],4.72,0.0,72),
 k(TOUT+0.9,[14.8,E,19.35],4.57,0.0,72),              // out into the yard: Mia at the garden gate
 k(TOUT+1.5,[15.45,E,19.8],4.27,0.0,64),
 k(LN.m01[0]+0.5,[15.6,E,19.9],4.14,0.0,60),
 k(LN.m01[1],[15.6,E,19.9],4.08,0.01,54),
 k(LN.m02[1],[15.6,E,19.9],4.02,0.0,52),
 k(EV.R7+0.2,[15.6,E,19.9],4.02,-0.32,66),
 k(EV.read_r7[1],[15.6,E,19.9],4.02,-0.3,66),
 k(LN.t04[0]+0.3,[15.6,E,19.9],4.08,0.01,56),
 k(LN.t04[0]+2.2,[15.6,E,19.9],4.1,0.01,50),
 k(LN.t04[0]+3.7,[15.75,E,20.0],1.32,0.0,60),         // "Aber woher wusste der Fahrer ..." - the back door opens behind him
 k(LN.t04[1],[15.8,E,20.05],1.27,0.0,54),
 k(EV.R8+0.2,[15.8,E,20.05],1.27,-0.3,64),             // Regel/Nachricht 8: POLIZEI
 k(RS-1.3,[15.8,E,20.05],1.33,-0.26,64),
 k(RS+0.4,[16.2,E,19.25],4.15,0.0,62),                 // the siren - looks to the gate: police car, officers run in
 k(RS+1.5,[16.2,E,19.25],4.05,0.0,58),
 k(RS+1.95,[16.35,E,19.3],3.5,0.0,60),
 k(RS+2.4,[16.6,E,19.4],2.25,0.0,62),
 k(RS+2.95,[16.9,E,19.45],1.72,-0.02,64),              // they grab the driver at the back door
 k(T5+5.15,[16.9,E,19.45],1.7,-0.03,58),
 k(LN.cta[0]+0.2,[16.85,E,19.4],1.72,-0.02,58),      // v2: story ends with the arrest, then the appeal over the scene
 k(DUR+0.5,[16.5,E+0.15,18.8],1.95,-0.02,62),
];
{ const i0=K.findIndex(q=>Math.abs(q[0]-(LN.k02[0]+0.55))<1e-6); for (let i=i0;i<K.length;i++) K[i][4]+=2*R; }
for (let i=1;i<K.length;i++) if (K[i][0] < K[i-1][0]+0.12){ console.warn('cam key pushed', i, K[i][0]); K[i][0]=K[i-1][0]+0.12; }
const camW = mono(K);
camera.rotation.order='YXZ';
const camAt = t=> camW(t); window.__camAt = camAt;
UPD.push(t=>{ const c=camAt(t), c2=camAt(t+0.05);
  const sp = Math.hypot(c2[1]-c[1], c2[3]-c[3])/0.05; const amp = clamp01(sp/1.6)*1.2;
  const tense = 0.5*win(t,0,LN.k02[1]+1,0.5) + 0.6*win(t,EV.BELL,LN.t03[1]+1,0.5) + 0.5*win(t,LN.t04[0]-1,DUR+1,0.5);
  const breathe = Math.sin(t*(4.2+2*tense))*(0.006+0.006*tense);
  camera.position.set(c[1] + hh(t,1)*0.006, c[2] + hh(t,2)*0.005 + Math.sin(t*10.5)*0.026*amp + breathe, c[3]);
  camera.rotation.set(c[5] + hh(t,4)*(0.008+0.006*tense) + Math.sin(t*10.5+1.2)*0.012*amp, c[4] + hh(t,3)*(0.008+0.006*tense), c[6] + hh(t,5)*0.006 + Math.sin(t*5.25)*0.014*amp);
  camera.fov=c[7]; camera.updateProjectionMatrix(); });

// ---------- phone hand ----------
fp = fpArm({phone:true}); camera.add(fp);
const READ = RULES.map(r=>[r[0]-0.15, r[4]+0.35]);
UPD.push(t=>{ let up=0; for (const [a,b] of READ) up=Math.max(up, win(t,a,b,0.4));
  fp.position.set(-0.02, -0.52 + up*0.40, -0.34); fp.rotation.set(0.28, 0.08, 0.04 + RULES.reduce((s,r)=> s + ((t>r[0]&&t<r[0]+0.35)? Math.sin(t*90)*0.03:0),0));
  let kk=0; RULES.forEach((r,i)=>{ if (t>=r[0]) kk=i+1; });
  fp.userData.screen.material.map = PHONE_TEX[kk]; fp.visible = up>0.01; });
// free hand pushes the doors
const lh = fpArm({phone:false}); camera.add(lh); lh.scale.set(-1,1,1);
UPD.push(t=>{ const r = Math.max(win(t,EV.IN-0.7,EV.IN+0.1,0.2), win(t,TOUT-0.55,TOUT+0.25,0.2));
  lh.visible = r>0.01; lh.position.set(0.12, -0.42 + r*0.3, -0.36 - r*0.06); lh.rotation.set(0.9, -0.2, -0.1); });

// ---- light: sun follows the camera; from the street side while Ben is on the street / in the shop, from the garden side once he is out back
shaftMat.uniforms.str.value = 0.03;
{ const d = new THREE.Vector3(9,-7.5,2.7).normalize();
  for (const [a,b] of [WIN1,WIN2]) for (let z=a; z<b-0.05; z+=(b-a)/2){ const x=BX0+0.02, y0=FL+0.7, y1=FL+2.5, za=z+0.05, zb=z+(b-a)/2-0.05;
    const base=[[x,y0,za],[x,y1,za],[x,y1,zb],[x,y0,zb]]; const L=3.4; const pos=[], al=[];
    base.forEach(v=>{pos.push(...v); al.push(0);}); base.forEach(v=>{pos.push(v[0]+d.x*L,v[1]+d.y*L,v[2]+d.z*L); al.push(1);});
    const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3)); g.setAttribute('along',new THREE.Float32BufferAttribute(al,1));
    g.setIndex([0,1,5,0,5,4, 1,2,6,1,6,5, 2,3,7,2,7,6, 3,0,4,3,4,7]); const m=new THREE.Mesh(g,shaftMat); m.layers.set(1); m.renderOrder=10; world.add(m); } }
camera.layers.enable(1);
UPD.push(t=>{ const back = t > TOUT-0.2; const cx=camera.position.x, cz=camera.position.z;
  sun.target.position.set(cx, G0, cz);
  if (back) sun.position.set(cx+8, G0+8.5, cz-4.5); else sun.position.set(cx-9, G0+7.5, cz-2.7);
  const inside = t>EV.IN-0.1 && t<TOUT-0.1;
  sun.intensity = inside ? 6.0 : 7.5; HEMI.intensity = inside ? 0.6 : 0.75;
  PLs.forEach(L=>L.visible = t>EV.IN-1.5 && t<TOUT+0.6); });
