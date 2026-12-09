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
// ---- bakery (right side, where Ben runs)
const BAK = new THREE.Group(); BAK.position.set(9.6,G0,23); BAK.rotation.y=-Math.PI/2; world.add(BAK);   // front faces -x (the street)
{ const g=BAK; wbox(12,6.4,8,'#f1dcc0',0,3.2,0,{},g); const rf=mesh(new THREE.CylinderGeometry(0.01,12*0.74,2.4,4,1),'#8e3f2f'); rf.rotation.y=Math.PI/4; rf.scale.set(1.06,1,8/12*1.06); rf.position.y=7.6; g.add(rf);
  wbox(12.1,0.6,8.1,'#b9a58c',0,0.3,0,{},g);
  wbox(3.2,1.8,0.08,'#6d8fa8',-2.8,1.75,4.03,{},g); wbox(3.2,1.8,0.08,'#6d8fa8',2.8,1.75,4.03,{},g);
  for (const xx of [-2.8,2.8]){ for (let i=0;i<5;i++) g.add(at(mesh(sph(0.16),'#c98a3c'),xx-1.1+i*0.55,1.05,4.1)); g.add(at(mesh(rbox(3.0,0.06,0.3,0.02),'#7a5a3a'),xx,0.92,4.1)); }
  wbox(1.3,2.4,0.08,'#5b3a26',0,1.2,4.04,{},g); wbox(0.5,0.9,0.09,'#6d8fa8',0,1.6,4.05,{},g);
  // awning
  for (let i=0;i<12;i++){ const m=mesh(new THREE.BoxGeometry(1.0,0.05,1.4), i%2?'#c0392b':'#f6f1e6'); m.position.set(-5.5+i*1.0,2.95,4.6); m.rotation.x=0.32; g.add(m); }
  const sg=canvasTex(1024,192,(x,w,h)=>{ x.fillStyle='#3a2416'; x.fillRect(0,0,w,h); x.strokeStyle='#e9c46a'; x.lineWidth=10; x.strokeRect(10,10,w-20,h-20); x.fillStyle='#f4e2b8'; x.font='italic 900 118px Georgia'; x.textAlign='center'; x.fillText('Bäckerei Krause',w/2,138); });
  wsign(7.0,1.3,sg,0,4.1,4.06,0,g);
  for (let fx=-4.5; fx<=4.5; fx+=3) wbox(1.1,1.2,0.06,'#5f7f99',fx,5.0,4.03,{},g);
  // sandwich board
  const sb=canvasTex(256,384,(x,w,h)=>{ x.fillStyle='#1d2a22'; x.fillRect(0,0,w,h); x.fillStyle='#f4f1ea'; x.font='700 40px Inter'; x.textAlign='center'; x.fillText('Frische',w/2,80); x.fillText('Brötchen',w/2,130); x.font='900 64px Inter'; x.fillStyle='#ffd23a'; x.fillText('0,45 €',w/2,250); });
  const bd=new THREE.Group(); bd.position.set(2.0,0.15,5.4); g.add(bd); const s1=wsign(0.6,0.9,sb,0,0.5,0.1,0,bd); s1.rotation.x=-0.18; wbox(0.62,0.92,0.04,'#5b3a26',0,0.5,0.08,{},bd).rotation.x=-0.18; }
tree(7.0,14.5,0.9,['#d9572b','#e8842f']); tree(7.0,33,0.9,['#e9b23a']);

// ================= SCHOOL BUS =================
const BUS_W = 2.4, BUS_L = 11, Z0 = 2.0, ZF = Z0-BUS_L;
const bus = new THREE.Group(); scene.add(bus);
const C = {seat:'#1f5a3a', seatDark:'#184630', wall:'#e4e2da', ceil:'#ecebe6', floor:'#55565c', frame:'#26262c', yellow:'#f2b821', metal:'#c9cbd0'};
const bb=(o)=>{ bus.add(o); return o; };
bb(at(mesh(new THREE.BoxGeometry(BUS_W,0.05,BUS_L), C.floor), 0,-0.025,(Z0+ZF)/2));
bb(at(mesh(new THREE.BoxGeometry(0.62,0.012,BUS_L), '#3f4046'), 0,0.006,(Z0+ZF)/2));
for (const s of [-1,1]){
  const x = s*BUS_W/2;
  bb(at(mesh(new THREE.BoxGeometry(0.06,0.95,BUS_L), C.wall), x,0.475,(Z0+ZF)/2));
  bb(at(mesh(rbox(0.12,0.06,BUS_L,0.02), C.frame), x-s*0.02,0.96,(Z0+ZF)/2));
  bb(at(mesh(new THREE.BoxGeometry(0.06,0.22,BUS_L), C.wall), x,1.78,(Z0+ZF)/2));
  bb(at(mesh(rbox(0.1,0.05,BUS_L,0.02), C.frame), x-s*0.01,1.66,(Z0+ZF)/2));
  for (let z=Z0; z>=ZF; z-=0.9){ bb(at(mesh(rbox(0.09,0.72,0.09,0.02), C.frame), x-s*0.01,1.31,z)); bb(at(mesh(new THREE.BoxGeometry(0.04,0.03,0.8), C.frame), x-s*0.01,1.42,z-0.45)); }
  bb(at(mesh(rbox(0.1,0.16,BUS_L,0.03), '#8e9196'), x-s*0.09,0.2,(Z0+ZF)/2));
  // exterior skin: yellow body below the windows + strip above, black rub rail
  bb(at(mesh(new THREE.BoxGeometry(0.05,1.38,BUS_L+0.1), C.yellow), x+s*0.05,0.27,(Z0+ZF)/2));
  bb(at(mesh(new THREE.BoxGeometry(0.06,0.08,BUS_L+0.1), '#1b1b20'), x+s*0.08,0.4,(Z0+ZF)/2));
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

// ================= BUS MOTION =================
// stops at the bus stop (z=0) at t=1.25; leaves after Ben jumps out; waits at the far junction; U-turn during "Er dreht um!"
const TSTOP = 1.25, TJ = EV.JUMP, TD = LN.f04[1] + 1.6, ZW = -48, TU = LN.k03[0] - 1.2, UD = 4.2;
function busPose(t){
  if (t < TSTOP){ const u = 1 - t/TSTOP; return {x:BX, z:2.6*u*u, yaw:0}; }
  if (t < TD) return {x:BX, z:0, yaw:0};
  if (t < TU){ const u = clamp01((t-TD)/5.5); return {x:BX, z: ZW*(u*u*(3-2*u)), yaw:0}; }
  const u = clamp01((t-TU)/UD); const a = R*ease(u); const r = BX;   // semicircle around x=0
  const pre = Math.min(t-TU, 0.0);
  const back = Math.max(0, t-TU-UD)*3.0;
  return {x: r*Math.cos(a), z: ZW - 4.0*Math.sin(a) + back, yaw: a};
}
UPD.push(t=>{ const p=busPose(t); bus.position.set(p.x,0,p.z); bus.rotation.y = -p.yaw;
  const open = ease((t-(EV.LEVER+0.45))/0.45) * (1 - ease((t-(TD-0.6))/0.6)); doorPiv.rotation.y = -1.75*open;
  leverPiv.rotation.x = 1.1*ease((t-(EV.LEVER+0.15))/0.25); });

// ================= CHARACTERS =================
function seatPerson(rowIdx, side, opts, sx=0){
  const r = SEAT_ROWS.find(o=>o.i===rowIdx && o.s===side); if(!r) return null;
  const p = person({...opts, seated:true}); p.g.position.set(r.x + sx, 0.0, r.z - 0.02); p.g.rotation.y = Math.PI;
  for (const a of p.arms){ a.up.rotation.x = -0.5; a.lo.rotation.x = -0.9; }
  bus.add(p.g); return p; }
const cast = [
  [1,-1,{hairStyle:'curly',hairCol:'#c4521f',shirt:'#e06a3a',skin:SKIN.light},-0.18],
  [1,1,{hairStyle:'locs',hairCol:'#1c1410',shirt:'#3c6e3a',skin:SKIN.dark},0.15],
  [2,-1,{hairStyle:'buzz',hairCol:'#20160f',shirt:'#f0c23b',skin:SKIN.deep},0.12],
  [2,1,{hairStyle:'bun',hairCol:'#6b4a2b',shirt:'#7a4ca0',skin:SKIN.light},-0.2],
  [4,1,{hairStyle:'short',hairCol:'#2a1c12',shirt:'#3a78c2',skin:SKIN.mid},0.15],
  [4,-1,{hairStyle:'short',hairCol:'#e0b24a',shirt:'#22222a',skin:SKIN.light},0.15],
  [5,-1,{hairStyle:'bun',hairCol:'#151515',shirt:'#c25a7a',skin:SKIN.light},0],
  [6,1,{hairStyle:'buzz',hairCol:'#20160f',shirt:'#7a4ca0',skin:SKIN.dark},0.1],
  [7,-1,{hairStyle:'short',hairCol:'#8a5a2a',shirt:'#3c6e3a',skin:SKIN.light},0.1],
  [8,1,{hairStyle:'curly',hairCol:'#3a2416',shirt:'#f0c23b',skin:SKIN.mid},-0.1],
  [0,-1,{hairStyle:'short',hairCol:'#3b2a1e',shirt:'#5b8fd0',skin:SKIN.light},-0.15],
];
const kids = cast.map(c=>seatPerson(...c));
// kids react: look at the driver / at Ben when things happen
const kidPh = kids.map(()=>rnd()*6);
UPD.push(t=>{ kids.forEach((p,i)=>{ if(!p) return; const lookBack = win(t,EV.LEVER-0.2,TD,0.4);
  p.head.rotation.set(0, Math.sin(t*0.9+kidPh[i])*0.15*(1-lookBack) + lookBack*(p.g.position.x>0?-1.2:1.2), Math.sin(t*0.7+kidPh[i])*0.04); }); });
kids.forEach((p,i)=>{ if (p) blinks(p,3.2+i*0.37,i*0.9); });
// own seat: lap (only while seated)
const lap = new THREE.Group(); bus.add(lap);
for (const dx of [-0.09,0.09]){ lap.add(limb([dx,0.56,0.0],[dx,0.58,-0.42],0.075,'#3d5a8a')); lap.add(limb([dx,0.56,-0.42],[dx,0.12,-0.48],0.065,'#3d5a8a'));
  const sh=mesh(rbox(0.12,0.09,0.24,0.04),'#f2f2f2'); sh.position.set(dx,0.05,-0.56); lap.add(sh); }
const SEAT_A = [0.52, -1.89], SEAT_B = [0.5, 0.75];   // Ben's seat (row 3, aisle half) and back row
UPD.push(t=>{ const b = t > EV.MOVE + 1.2; lap.position.set((b?SEAT_B:SEAT_A)[0], 0, (b?SEAT_B:SEAT_A)[1]+0.05); lap.visible = !(t>EV.MOVE && t<EV.MOVE+1.9) && t < EV.LEVER+0.6; });

// Mia (window half of Ben's bench)
const mia = person({hairStyle:'curly',hairCol:'#c4521f',shirt:'#9fd1b8',skin:SKIN.light, shortSleeves:true, face:{mouth:'closed', brows:'worried', look:[0,0]}});
bus.add(mia.g); mia.g.position.set(1.0,0,-1.91); mia.g.rotation.y = R;
for (const a of mia.arms){ a.up.rotation.x = -0.5; a.lo.rotation.x = -0.9; }
UPD.push(t=>{ // turns to Ben (+x side looks to -x -> rotate head positive)
  const toBen = Math.max(win(t,0.25,LN.l01[1]+0.6,0.3), win(t,LN.l02[0]-0.4,LN.l02[1]+0.3,0.35), 0.7*win(t,LN.f01[0],LN.f02[1],0.4));
  const toBack = win(t,EV.MOVE,TD+3,0.5);
  mia.head.rotation.set(0.05 - 0.08*win(t,LN.l02[0]-0.4,LN.l02[1],0.3), 0.9*toBen*(1-toBack) + 1.3*toBack, 0.08*toBen);
  mia.g.rotation.y = R + 0.45*toBen*(1-toBack) + 0.6*toBack; mia.g.position.x = 1.0 - 0.1*win(t,LN.l02[0]-0.4,LN.l02[1]+0.3,0.35);
  mia.face.look(0.4*toBen, -0.2*toBen); mia.face.brow(0.35);
  const grab = win(t,0.3,LN.l01[1]+0.4,0.25); mia.arms[1].up.rotation.set(-0.5-0.8*grab,0,0.5*grab); mia.arms[1].lo.rotation.set(-0.9+0.3*grab,0,0); });
mouthFor(mia,'mia'); blinks(mia,3.4,0.6);

// fake driver (no moustache, burgundy uniform)
const drv = person({adult:true, seated:false, hairStyle:'buzz', hairCol:'#8d8a84', skin:SKIN.light, shirt:'#e9e6dc', jacket:'#7a2630', pants:'#3d3f46', shoes:'#2a2420', face:{mouth:'closed', brows:'angry', look:[0,0]}});
{ const badge = mesh(rbox(0.08,0.055,0.01,0.004), '#f4f4f4'); badge.position.set(0.09,0.9,0.12); drv.g.add(badge); }
bus.add(drv.g);
// path in bus frame: [t, x, z]; faces the direction of travel, or Ben when standing
const DK = [[0,-0.75,ZF+0.35],[1.3,-0.75,ZF+0.35],[1.9,-0.1,ZF+1.0],[LN.f01[0]-0.2,0.0,ZF+1.6],[LN.f01[1],0.0,-4.9],[LN.f03[0],0.0,-4.9],[LN.f03[1]+0.2,0.0,-1.5],
  [EV.R3+0.5,0.0,-1.5],[EV.LEVER+0.3,0.0,-0.9],[EV.JUMP-0.1,0.05,1.35],[TD-0.6,0.05,1.35],[TD+1.6,-0.1,ZF+1.0],[TD+2.4,-0.75,ZF+0.35]];
const drvP = mono(DK);
UPD.push(t=>{ const p=drvP(t), q=drvP(t+0.05); const sp=Math.hypot(q[1]-p[1],q[2]-p[2])/0.05;
  const seated = t<1.3 || t>TD+2.4;
  drv.g.position.set(p[1], seated?-0.12:0, p[2]);
  let face = sp>0.15 ? Math.atan2(q[1]-p[1], q[2]-p[2]) : Math.atan2(0.5-p[1], (t<EV.MOVE+1.4?SEAT_A[1]:3.5)-p[2]);
  if (seated) face = R;
  drv.g.rotation.y = face;
  const amt = seated?0:clamp01(sp/0.8); const bob = walkPose(drv, t*8.5, amt); drv.g.position.y += bob;
  if (seated){ drv.legs.forEach(L=>{ L.th.rotation.x=-R/2; L.kn.rotation.x=R/2; }); }
  const cross = win(t,LN.f02[0],LN.f02[1]+0.6,0.3), point = Math.max(win(t,LN.f03[0]+1.2,LN.f03[1]+0.4,0.3), win(t,LN.f04[0]-0.2,LN.f04[1]+0.3,0.2));
  if (amt<0.3 && !seated){ drv.arms[0].up.rotation.set(-0.9*cross,0,-0.1-0.5*cross); drv.arms[0].lo.rotation.set(-1.5*cross,0,0);
    drv.arms[1].up.rotation.set(-0.9*cross-1.3*point,0,0.1+0.5*cross); drv.arms[1].lo.rotation.set(-1.5*cross-0.1*point,0,0); }
  drv.head.rotation.x = 0.08 - 0.25*win(t,LN.f04[0]-0.3,LN.f04[1]+0.3,0.3); drv.face.look(0,-0.3); });
mouthFor(drv,'drv'); blinks(drv,4.1,1.3);

// Herr Kowalski (real driver: moustache, orange hi-vis vest) + his car
const kow = person({adult:true, seated:false, hairStyle:'short', hairCol:'#5a3a22', skin:SKIN.light, shirt:'#5b8fd0', jacket:'#ff7f2a', pants:'#2f3a52', shoes:'#2a2420', face:{mouth:'closed', brows:'worried', look:[0,0]}});
{ const mu=mesh(cap(0.022,0.075),'#5a3a22'); mu.rotation.z=R/2; mu.position.set(0,-0.042,0.128); kow.head.add(mu);
  for (const s of [-1,1]){ const e=mesh(sph(0.02),'#5a3a22'); e.position.set(s*0.05,-0.05,0.118); kow.head.add(e); }
  for (const y of [0.66,0.84]){ const st=mesh(new THREE.TorusGeometry(0.16,0.016,6,32),'#e9eef2'); st.rotation.x=R/2; st.scale.set(1.07,0.74,1); st.position.y=y; kow.g.add(st); } }
world.add(kow.g);
const kcar = carModel({police:false, body:'#8aa1b5', frontRightDoor:false}); world.add(kcar.g);
kcar.g.position.set(3.25, G0, 24.0); kcar.g.rotation.y = 0;     // parked at the right curb, nose towards +z
const KK = [[0,1.9,24.6],[EV.CAR,1.9,24.6],[EV.CAR+0.6,2.0,23.2],[LN.k01[0]+0.4,2.2,20.4],[LN.k01[1],2.25,19.6],[LN.k02[1],2.3,19.5],[DUR+1,2.3,19.5]];
const kowP = mono(KK);
UPD.push(t=>{ const p=kowP(t), q=kowP(t+0.05); const sp=Math.hypot(q[1]-p[1],q[2]-p[2])/0.05;
  kow.g.visible = t > EV.CAR-0.1;
  kow.g.position.set(p[1],G0,p[2]);
  const toBen = Math.atan2(camera.position.x-p[1], camera.position.z-p[2]);
  const look = win(t,LN.k03[0]-0.2,LN.k03[1]+0.4,0.3);
  kow.g.rotation.y = sp>0.2 ? Math.atan2(q[1]-p[1],q[2]-p[2]) : toBen;
  const amt=clamp01(sp/0.8); kow.g.position.y += walkPose(kow, t*9, amt);
  const wave = win(t,LN.k02[0]-0.1,LN.k02[1]+0.3,0.3), wave2 = win(t,LN.k03[0]-0.1,LN.k03[1]+0.3,0.25), calm = win(t,LN.k01[0]+0.6,LN.k01[1],0.4);
  if (amt<0.3){ kow.arms[1].up.rotation.set(-1.2*wave-1.4*wave2,0,0.15+0.9*wave); kow.arms[1].lo.rotation.set(-0.3*wave,0,0);
    kow.arms[0].up.rotation.set(-0.7*calm,0,-0.1-0.3*calm); kow.arms[0].lo.rotation.set(-1.0*calm,0,0); }
  kow.head.rotation.set(0.05, 0.35*look, 0); kow.face.brow(0.3+0.2*look); });
mouthFor(kow,'kow'); blinks(kow,3.8,0.2);
UPD.push(t=>{ const o = ease((t-EV.CAR)/0.5); kcar.dLF.rotation.y = -1.0*o; });   // driver door (left side, street side)

// ================= CAMERA =================
// keys in world coords: [t, x, y, z, yaw, pitch, roll, fov]; yaw 0 looks to -z (bus front), R looks to +z
const k=(t,p,yaw,pitch,fov,roll=0)=>[t,p[0],p[1],p[2],yaw,pitch,roll,fov];
const Bw=(x,y,z)=>[BX+x,y,z];
const SA=Bw(0.5,1.3,-1.8), SB=Bw(0.5,1.3,0.82), SM=Bw(0.28,1.3,-1.72), E=G0+1.55;
const MV=EV.MOVE, LV=EV.LEVER, JP=EV.JUMP;
const K = [
 k(0.0, SA, 0.16,-0.02,70),
 k(0.45,SA, 0.12,-0.02,70),
 k(0.95,SM,-1.05,-0.1,64),
 k(LN.l01[1]-0.15,SM,-1.1,-0.1,62),
 k(LN.l01[1]+0.35,SA,0.10,0.0,64),
 k(LN.f01[1],SA,0.06,0.0,56),
 k(EV.R1+0.2,SA,0.06,-0.32,66),
 k(EV.read_r1[1],SA,0.06,-0.32,66),
 k(LN.b01[0]+0.2,SA,0.10,0.02,60),
 k(LN.f02[1],SA,0.07,0.02,52),
 k(LN.l02[0]+0.2,SM,-1.15,-0.12,58),
 k(LN.l02[1]-0.2,Bw(0.33,1.28,-1.7),-1.18,-0.1,60),
 k(LN.t01[0]+0.5,Bw(0.66,1.47,-1.95),-0.82,-0.2,58),
 k(LN.t01[1],Bw(0.68,1.47,-1.97),-0.84,-0.2,54),
 k(EV.R2+0.2,SA,0.05,-0.32,66),
 k(EV.read_r2[1],SA,0.05,-0.3,66),
 k(MV+0.35,Bw(0.2,1.5,-1.75),0.4,0.0,70),
 k(MV+0.95,Bw(0.05,1.52,-1.15),R-0.1,-0.02,72),
 k(MV+1.5,Bw(0.05,1.52,0.25),R,-0.04,72),
 k(MV+1.8,Bw(0.35,1.35,0.6),0.3,-0.02,72),
 k(MV+2.2,SB,0.05,0.0,68),
 k(LN.f03[0]+0.3,SB,0.05,0.0,64),
 k(LN.f03[1],SB,0.04,0.01,56),
 k(EV.R3+0.15,SB,0.04,-0.3,66),
 k(EV.read_r3[1],SB,0.04,-0.28,66),
 k(LV+0.35,Bw(0.45,1.4,0.9),R+0.12,0.12,70),
 k(LV+0.7,Bw(0.35,1.44,1.05),R+0.08,0.0,72),
 k(LV+1.05,Bw(0.1,1.5,1.55),R,-0.05,72),
 k(JP-0.25,Bw(0.0,1.5,2.05),R,-0.22,74),
 k(JP+0.15,Bw(0.0,E+0.1,2.9),R,-0.3,74),
 k(JP+0.45,Bw(0.05,E-0.15,3.3),R+0.7,-0.05,74),
 k(LN.f04[0]+0.3,Bw(0.2,E,3.8),0.05,0.12,64),
 k(LN.f04[1],Bw(0.25,E,4.2),0.05,0.12,62),
 k(LN.f04[1]+0.8,Bw(0.35,E,5.4),R-0.1,0.0,72),
 k(LN.t02[0]+0.8,[2.0,E,9.5],R,0.0,72),
 k(EV.CAR,[2.0,E,14.0],R+0.08,0.0,70),
 k(EV.CAR+0.7,[2.05,E,16.0],R+0.05,0.0,66),
 k(LN.k01[0]+0.5,[2.05,E,16.8],R+0.02,0.01,60),
 k(LN.k01[1],[2.05,E,17.0],R+0.03,0.02,56),
 k(LN.k02[0]+0.4,[2.05,E,17.0],R-0.08,0.0,58),
 k(LN.k02[1],[2.05,E,17.0],R-0.1,0.02,56),
 k(LN.t03[0]+0.3,[2.05,E,17.05],R+0.03,0.04,40),
 k(LN.t03[1],[2.05,E,17.05],R+0.03,0.04,36),
 k(EV.R4+0.2,[2.05,E,17.0],R,-0.3,66),
 k(EV.read_r4[1],[2.05,E,17.0],R,-0.3,66),
 k(LN.k03[0]+0.1,[2.05,E,17.0],R+0.05,0.03,56),
 k(LN.k03[0]+0.8,[2.0,E,16.9],0.05,0.0,46),
 k(LN.k03[1]+0.15,[2.0,E,16.9],0.04,0.0,42),
 k(LN.t04[0]+0.6,[2.05,E,17.0],R+0.02,0.03,56),
 k(LN.t04[1],[2.05,E,17.0],R+0.03,0.03,52),
 k(DUR+0.5,[2.05,E,17.0],R+0.03,0.03,50),
];
const camW = mono(K);
camera.rotation.order='YXZ';
function camAt(t){ const c=camW(t); if (t<TSTOP){ const p=busPose(t); c[3]+=p.z; } return c; }
UPD.push(t=>{ const c=camAt(t), c2=camAt(t+0.05);
  const sp = Math.hypot(c2[1]-c[1], c2[3]-c[3])/0.05; const amp = clamp01(sp/1.6) * (t>JP?1.3:0.7);
  const tense = 0.6*win(t,LN.f03[0],LN.f04[1]+2,0.5) + 0.5*win(t,LN.t04[0]-3,DUR+1,0.5);
  const breathe = Math.sin(t*(4.2+2*tense))*(0.006+0.006*tense);
  const brake = t<TSTOP+0.5 ? Math.sin(clamp01((t-0.6)/1.1)*R)*0.05 : 0;
  const rumble = t<TSTOP ? (Math.sin(t*23)*0.004+Math.sin(t*37+1)*0.003)*(1-t/TSTOP) : 0;
  camera.position.set(c[1] + hh(t,1)*0.006, c[2] + hh(t,2)*0.005 + Math.sin(t*10.5)*0.026*amp + breathe + rumble, c[3]);
  camera.rotation.set(c[5] - brake + hh(t,4)*(0.008+0.006*tense) + Math.sin(t*10.5+1.2)*0.012*amp + rumble*0.6, c[4] + hh(t,3)*(0.008+0.006*tense), c[6] + hh(t,5)*0.006 + Math.sin(t*5.25)*0.014*amp);
  camera.fov=c[7]; camera.updateProjectionMatrix(); });

// ---------- phone hand + lever hand ----------
fp = fpArm({phone:true}); camera.add(fp);
const READ = RULES.map(r=>[r[0]-0.15, r[4]+0.35]);
UPD.push(t=>{ let up=0; for (const [a,b] of READ) up=Math.max(up, win(t,a,b,0.4));
  fp.position.set(-0.02, -0.52 + up*0.40, -0.34); fp.rotation.set(0.28, 0.08, 0.04 + RULES.reduce((s,r)=> s + ((t>r[0]&&t<r[0]+0.35)? Math.sin(t*90)*0.03:0),0));
  let kk=0; RULES.forEach((r,i)=>{ if (t>=r[0]) kk=i+1; });
  fp.userData.screen.material.map = PHONE_TEX[kk]; fp.visible = up>0.01; });
const lh = fpArm({phone:false}); camera.add(lh); lh.scale.set(-1,1,1);
UPD.push(t=>{ const r = win(t,LV+0.05,LV+0.7,0.2); const pull = ease((t-(LV+0.15))/0.25);
  lh.visible = r>0.01; lh.position.set(0.1, -0.42 + r*0.36 - pull*0.1, -0.36); lh.rotation.set(0.5 + 0.4*pull, -0.1, -0.1); });

// ---- sun follows the camera (shadows stay sharp everywhere)
UPD.push(t=>{ sun.target.position.set(camera.position.x, G0, camera.position.z); sun.position.set(camera.position.x+9, G0+7.5, camera.position.z-2.7);
  const inside = t < JP-0.1; sun.intensity = inside ? 7.0 : 7.5; HEMI.intensity = inside ? 0.85 : 0.75; });

