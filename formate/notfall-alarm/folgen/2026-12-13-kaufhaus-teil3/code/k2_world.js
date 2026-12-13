
// ================= TEIL 2: additions to the Kaufhaus =================
bag.visible=false; bag2.visible=false; etui.visible=false;
GRILLS.forEach(g=>g.scale.y=1);
const WX0=4.8, WX1=11.2, WZ1=Z0+2.6, WFL=0.45, GAPX0=6.9, GAPX1=8.1;   // Schaufenster box, curtain gap
const SY=0;                                                             // street level outside

// ---------- south facade (EG): main entrance + Schaufenster, upper storeys closed ----------
B(X1-X0,TOP+0.6-4.0,0.4,KC.wall,0,4.0+(TOP+0.6-4.0)/2,Z0-0.2);
for (const [a,b] of [[X0,-2.2],[2.2,WX0],[WX1,X1]]) B(b-a,4.0,0.4,KC.wall,(a+b)/2,2.0,Z0-0.2);
B(4.4,1.0,0.4,KC.wall,0,3.5,Z0-0.2);                                      // lintel over the entrance
glass(4.4,3.0,0.04,0,1.5,Z0-0.2);
for (const x of [-2.2,0,2.2]) B(0.1,3.0,0.14,'#6f747b',x,1.5,Z0-0.2); B(4.5,0.12,0.16,'#6f747b',0,3.0,Z0-0.2);
for (const x of [-0.25,0.25]) B(0.04,0.9,0.04,'#c9ccd2',x,1.1,Z0-0.12);
{ const gt=txt(256,256,(x)=>{ x.clearRect(0,0,256,256); x.fillStyle='rgba(150,155,162,0.95)'; for (let i=0;i<256;i+=16){ x.fillRect(0,i,256,9);} x.fillStyle='rgba(90,95,100,1)'; for (let i=0;i<256;i+=16) x.fillRect(0,i+9,256,2);
    x.fillStyle='rgba(0,0,0,0)'; });
  gt.wrapT=THREE.RepeatWrapping; gt.repeat.set(1,5);
  const gm=new THREE.Mesh(new THREE.PlaneGeometry(4.5,3.0),new THREE.MeshStandardMaterial({map:gt,transparent:true,alphaTest:0.3,roughness:0.5,metalness:0.6,side:THREE.DoubleSide}));
  gm.position.set(0,1.5,Z0+0.12); world.add(gm); B(4.7,0.3,0.35,'#5c6067',0,3.15,Z0+0.12); }
SG(1.6,0.32,label('AUSGANG',{w:512,h:128,bg:'#1aa64a',fg:'#fff',font:'900 84px "Inter Display"'}),0,3.55,Z0+0.02,0,world,1.2);
// glass of the window (seen from the street side too)
glass(WX1-WX0,4.0,0.04,(WX0+WX1)/2,2.0,Z0-0.2);
B(WX1-WX0+0.2,0.15,0.2,'#6f747b',(WX0+WX1)/2,0.05,Z0-0.2); B(WX1-WX0+0.2,0.15,0.2,'#6f747b',(WX0+WX1)/2,3.95,Z0-0.2);

// ---------- the Schaufenster "Winterzauber" ----------
const SF = new THREE.Group(); world.add(SF);
B(WX1-WX0,WFL,WZ1-Z0,'#f2f4f8',(WX0+WX1)/2,WFL/2,(Z0+WZ1)/2,{},SF);
for (let i=0;i<26;i++){ const s=mesh(sph(0.25+rnd()*0.3),'#fbfcff'); s.scale.y=0.28; s.position.set(WX0+0.3+rnd()*(WX1-WX0-0.6),WFL,Z0+0.2+rnd()*2.2); SF.add(s); }
for (const x of [WX0,WX1]) B(0.15,4.0,WZ1-Z0,'#2a3350',x,2.0,(Z0+WZ1)/2,{},SF);
B(WX1-WX0,0.15,WZ1-Z0,'#1d2238',(WX0+WX1)/2,3.98,(Z0+WZ1)/2,{},SF);
// curtain: velvet folds left and right of the gap, a valance above
const curtL = new THREE.Group(), curtR = new THREE.Group(); SF.add(curtL); SF.add(curtR);
function folds(g, x0, x1){ const n=Math.round((x1-x0)/0.11); for (let i=0;i<n;i++){ const c=mesh(new THREE.CylinderGeometry(0.075,0.085,3.55,10),i%2?'#7d1022':'#931a2c'); c.position.set(x0+(i+0.5)*(x1-x0)/n, WFL+1.75, WZ1-0.05+((i%2)?0.03:-0.02)); g.add(c); } }
folds(curtL, WX0, GAPX0); folds(curtR, GAPX1, WX1);
B(WX1-WX0,0.45,0.2,'#6e0c1c',(WX0+WX1)/2,3.72,WZ1-0.02,{},SF);
for (let x=WX0+0.2;x<WX1;x+=0.35){ const t=mesh(sph(0.03),'#d1a44a'); t.position.set(x,3.46,WZ1-0.14); SF.add(t); }
// sign inside, readable from the street (mirrored copy faces in)
{ const t=label('WINTERZAUBER',{w:1536,h:256,bg:'#1d2a52',fg:'#ffe9b0',font:'900 170px "Inter Display"'}); SG(3.4,0.56,t,(WX0+WX1)/2,3.55,Z0+0.12,R,world,0.8); SG(3.4,0.56,t,(WX0+WX1)/2,3.55,Z0+0.14,0,world,0.8); }
// mannequins in winter coats
function mannequin(x,z,ry,col,hat,pose=0){ const p=person({adult:true, seated:false, hairStyle:'buzz', hairCol:'#e9e6e0', skin:'#ece8e1', shirt:col, jacket:col, pants:'#2a2a33', shoes:'#2a2420'});
  p.head.children.slice().forEach(c=>{ if (!(c.geometry && c.geometry.type==='SphereGeometry' && c.scale.x<0.7)) p.head.remove(c); });
  addCoat(p,col); const h=mesh(hat==='beanie'?new THREE.SphereGeometry(0.14,18,12,0,R*2,0,R*0.55):new THREE.CylinderGeometry(0.1,0.15,0.16,18), hat==='beanie'?'#e9e4da':'#2a2a33'); h.position.y=hat==='beanie'?0.03:0.12; p.head.add(h);
  const sc=mesh(new THREE.TorusGeometry(0.085,0.035,8,20),'#c8202a'); sc.rotation.x=R/2; sc.position.y=1.03; p.g.add(sc);
  p.arms[0].up.rotation.set(-0.3*pose,0,-0.25); p.arms[1].up.rotation.set(0.2,0,0.2+0.3*pose); p.head.rotation.set(0.05,0.25*pose,0);
  p.g.position.set(x,WFL,z); p.g.rotation.y=ry; SF.add(p.g); return p; }
const MANN=[mannequin(5.6,Z0+1.3,R-0.3,'#3a5a8a','hat',1), mannequin(6.7,Z0+0.8,R+0.15,'#c96b2f','beanie',0), mannequin(10.4,Z0+1.0,R+0.35,'#2f6b3a','beanie',1), mannequin(5.4,Z0+2.05,R+0.5,'#e8e2d6','hat',0)];
// sleigh with presents, little firs
{ const g=new THREE.Group(); g.position.set(10.1,WFL,Z0+2.0); g.rotation.y=-0.4; SF.add(g);
  B(1.2,0.35,0.6,'#b3172c',0,0.35,0,{},g); B(0.12,0.5,0.6,'#b3172c',-0.58,0.55,0,{},g); B(0.1,0.7,0.6,'#b3172c',0.6,0.6,0,{},g);
  for (const q of [-1,1]){ B(1.5,0.04,0.04,'#d1a44a',0.05,0.06,q*0.26,{},g); for (const x of [-0.4,0.4]) B(0.04,0.18,0.04,'#d1a44a',x,0.12,q*0.26,{},g); }
  const gc=['#2c5bb8','#d1a44a','#2f8f5a','#f2f2f2']; for (let i=0;i<4;i++){ const s=0.22+0.06*i; RBX(s,s,s,0.02,gc[i],-0.3+i*0.2,0.55+s/2,(i%2?0.1:-0.1),{},g); } }
for (const [x,z,s] of [[5.3,Z0+2.2,1.0],[11.0,Z0+0.5,0.7],[7.3,Z0+2.3,0.8]]){ const c=mesh(new THREE.ConeGeometry(0.35*s,1.3*s,10),'#285e34'); c.position.set(x,WFL+0.65*s,z); SF.add(c);
  for (let i=0;i<8;i++){ const b=mesh(sph(0.03),EM(['#ffcf6b','#ff4a3d','#6be0ff'][i%3],2)); const a=i*2.3, yy=0.2+i*0.12*s; b.position.set(x+Math.cos(a)*0.3*s*(1-yy/(1.3*s)),WFL+yy,z+Math.sin(a)*0.3*s*(1-yy/(1.3*s))); SF.add(b); } }
const winPL=[]; for (const [x,z] of [[6.2,Z0+1.0],[9.8,Z0+1.0]]){ const L=new THREE.PointLight('#ffd7a0',3.2,6,1.6); L.position.set(x,3.6,z); world.add(L); winPL.push(L); const sp=mesh(new THREE.CylinderGeometry(0.08,0.12,0.2,10),'#1b1b20'); sp.position.set(x,3.85,z); SF.add(sp); }

// ---------- Parfümerie counters in the dark EG ----------
function counter(x,z,w,ry){ const g=new THREE.Group(); g.position.set(x,0,z); g.rotation.y=ry; world.add(g);
  B(w,0.95,0.6,'#f0ebe2',0,0.475,0,{},g); B(w+0.06,0.05,0.66,'#d1a44a',0,0.97,0,{},g); glass(w-0.1,0.35,0.55,0,1.17,0,g);
  for (let i=0;i<Math.floor(w/0.22);i++){ const c=['#ff9fcf','#ffd27a','#9fd8ff','#c9b8ff','#ffffff'][i%5]; const b=mesh(new THREE.CylinderGeometry(0.035,0.045,0.14+0.06*(i%3),10),toon(c,{transparent:true,opacity:0.85})); b.position.set(-w/2+0.15+i*0.22,1.06+0.04*(i%3),0); g.add(b); }
  B(0.06,1.6,0.06,'#d1a44a',w/2-0.05,1.75,0.2,{},g); return g; }
counter(-8.6,-11.6,2.6,0); counter(-5.2,-11.6,2.0,0); counter(-9.0,-2.8,2.6,0); counter(-5.6,-2.8,2.2,0);
SG(2.6,0.42,label('PARFÜMERIE',{w:1024,h:160,bg:'#f7f2e8',fg:'#6e2e5c',font:'900 110px "Inter Display"'}),-7.0,3.2,-13.6,0,world,0.35);

// ---------- freight lift: Lager car (west wall of the Lager) and EG car (west wall of the EG), identical inside ----------
const EZ = LZ0+4.6;                                // Lager door centre
const LC = [6.4, LF, EZ], GC = [-14.4, 0, -6.2];   // car centres (door on the +x side of both)
const DELTA = [GC[0]-LC[0], GC[1]-LC[1], GC[2]-LC[2]];
const plate = txt(256,256,(x)=>{ x.fillStyle='#8d939b'; x.fillRect(0,0,256,256); x.strokeStyle='#6c7178'; x.lineWidth=6; for (let i=0;i<8;i++) for (let j=0;j<8;j++){ x.beginPath(); const cx=i*32+16, cy=j*32+16; if ((i+j)%2){ x.moveTo(cx-8,cy-8); x.lineTo(cx+8,cy+8);} else { x.moveTo(cx+8,cy-8); x.lineTo(cx-8,cy+8);} x.stroke(); } });
plate.wrapS=plate.wrapT=THREE.RepeatWrapping; plate.repeat.set(2,2);
const DISP = ['L','1','E'].map(c=>txt(128,128,(x)=>{ x.fillStyle='#120a08'; x.fillRect(0,0,128,128); x.fillStyle='#ff5a2a'; x.font='900 96px "Inter Display"'; x.textAlign='center'; x.fillText(c,64,100); }));
const dispMat = new THREE.MeshBasicMaterial({map:DISP[0]});
const CARS=[];
function liftCar(c, outer){ const g=new THREE.Group(); g.position.set(c[0],c[1],c[2]); world.add(g); const H=2.5;
  const fl=new THREE.Mesh(new THREE.PlaneGeometry(2.4,2.2),new THREE.MeshStandardMaterial({map:plate,roughness:0.5,metalness:0.5})); fl.rotation.x=-R/2; fl.position.y=0.01; g.add(fl); B(2.4,0.1,2.2,'#55595f',0,-0.05,0,{},g);
  B(0.08,H,2.2,'#a7adb5',-1.2,H/2,0,{},g);
  for (const s of [-1,1]) B(2.4,H,0.08,'#a7adb5',0,H/2,s*1.1,{},g);
  B(2.4,0.08,2.2,'#7d838b',0,H,0,{},g);
  for (let i=0;i<5;i++) B(0.02,H-0.2,0.06,'#8e949c',-1.15,H/2,-0.9+i*0.45,{},g);                           // ribbed back wall
  B(0.05,0.05,1.9,'#c9ccd2',-1.12,0.95,0,{},g); for (const s of [-1,1]) B(2.0,0.05,0.05,'#c9ccd2',0.1,0.95,s*1.04,{},g);
  B(0.06,0.3,0.22,'#2a2a30',0.9,1.95,0.93,{},g); const d=new THREE.Mesh(new THREE.PlaneGeometry(0.19,0.19),dispMat); d.position.set(0.866,1.99,0.93); d.rotation.y=-R/2; g.add(d);
  B(0.06,0.6,0.25,'#3a3d44',0.95,1.25,1.05,{},g); for (let i=0;i<4;i++){ const b=mesh(new THREE.CylinderGeometry(0.03,0.03,0.02,12),EM(i===3?'#ffcf6b':'#dfe6ee',i===3?1.6:0.6)); b.rotation.x=R/2; b.position.set(0.95,1.45-i*0.12,1.02); g.add(b); }
  const lamp=B(0.8,0.03,0.3,EM('#e8f2ff',1.4),0,H-0.05,0,{},g);
  const L=new THREE.PointLight('#dfeaff',2.2,6,1.6); L.position.set(0,H-0.3,0); g.add(L);
  // front wall with the door opening (z -0.8..0.8, h 2.1) and two sliding leaves
  for (const s of [-1,1]) B(0.12,H,0.3,'#9aa0a8',1.2,H/2,s*0.95,{},g); B(0.12,H-2.1,2.2,'#9aa0a8',1.2,2.1+(H-2.1)/2,0,{},g);
  const leaves=[]; for (const s of [-1,1]){ const lf=B(0.05,2.1,0.82,'#b5bbc3',1.14,1.05,s*0.4,{},g); B(0.051,1.6,0.02,'#8e949c',1.14,1.05,s*0.05,{},lf); lf.position.z=s*0.4; leaves.push([lf,s]); }
  g.userData.leaves=leaves; g.userData.light=L;
  if (outer){ // shaft enclosure seen from the shop floor
    for (const s of [-1,1]) B(2.6,F1-0.5,0.2,'#c7c2b8',0,(F1-0.5)/2,s*1.25,{},g); B(0.2,F1-0.5-2.5,2.7,'#c7c2b8',1.32,2.5+(F1-0.5-2.5)/2,0,{},g);
    for (const s of [-1,1]) B(0.2,2.5,0.25,'#c7c2b8',1.32,1.25,s*1.12,{},g);
    B(0.06,2.2,0.06,'#e8c440',1.36,1.1,0.86,{},g); B(0.06,2.2,0.06,'#e8c440',1.36,1.1,-0.86,{},g);
    SG(1.4,0.3,label('LASTENAUFZUG',{w:1024,h:200,bg:'#e8c440',fg:'#1b1b22',font:'900 110px "Inter Display"'}),1.44,2.75,0,R/2,g,0.3).rotation.y=-R/2; }
  CARS.push(g); return g; }
const carL = liftCar(LC,false), carG = liftCar(GC,true);
// Lager wall around the lift door (the solid west wall was replaced in the patch)
B(0.2,3.3,0.2,'#bdb9b0',LX0,LF+1.6,EZ-0.9);
SG(1.4,0.3,label('LASTENAUFZUG',{w:1024,h:200,bg:'#e8c440',fg:'#1b1b22',font:'900 110px "Inter Display"'}),LX0+0.12,LF+2.45,EZ,R/2,world,0.3);
for (const s of [-1,1]) B(0.06,2.1,0.06,'#e8c440',LX0+0.12,LF+1.05,EZ+s*0.84);
// the jammed cleaning trolley (Frau Yilmaz)
const trolley = putzwagen(LC[0]+1.35, LF, EZ+0.1, R/2);
// Santa's white glove that grabs into the closing gap
const glove = new THREE.Group(); world.add(glove);
{ const pm=mesh(rbox(0.09,0.1,0.04,0.015),'#f6f6f2'); glove.add(pm); for (let i=0;i<4;i++){ const f=mesh(cap(0.012,0.05),'#f6f6f2'); f.position.set(-0.03+i*0.02,0.08,0); glove.add(f); }
  const cf=mesh(new THREE.CylinderGeometry(0.06,0.06,0.06,12),'#f6f6f2'); cf.position.y=-0.08; glove.add(cf); const sl=mesh(new THREE.CylinderGeometry(0.055,0.055,0.25,12),'#c8202a'); sl.position.y=-0.22; glove.add(sl); }
glove.rotation.set(0,0,R/2); glove.visible=false;

// ---------- outside: the street in the snow ----------
const OUT = new THREE.Group(); world.add(OUT);
const snowTex = txt(256,256,(x)=>{ x.fillStyle='#dfe5ee'; x.fillRect(0,0,256,256); for (let i=0;i<500;i++){ x.fillStyle=`rgba(255,255,255,${0.3+rnd()*0.6})`; x.fillRect(rnd()*256,rnd()*256,2+rnd()*4,2+rnd()*4); } x.fillStyle='rgba(150,160,175,.25)'; for (let i=0;i<=256;i+=64){ x.fillRect(i,0,3,256); x.fillRect(0,i,256,3);} });
snowTex.wrapS=snowTex.wrapT=THREE.RepeatWrapping;
function ground(w,d,x,z,y,tex,rep,col){ const t=tex.clone(); t.needsUpdate=true; t.repeat.set(w/rep,d/rep); const m=new THREE.Mesh(new THREE.PlaneGeometry(w,d),new THREE.MeshStandardMaterial({map:t,color:col||'#ffffff',roughness:0.8})); m.rotation.x=-R/2; m.position.set(x,y,z); m.receiveShadow=true; OUT.add(m); return m; }
const roadTex = txt(256,256,(x)=>{ x.fillStyle='#34373e'; x.fillRect(0,0,256,256); for (let i=0;i<300;i++){ x.fillStyle=`rgba(230,236,245,${rnd()*0.35})`; x.fillRect(rnd()*256,rnd()*256,3+rnd()*10,2); } });
roadTex.wrapS=roadTex.wrapT=THREE.RepeatWrapping;
const ZS0=Z0-0.4, ZS1=Z0-6.0, ZR1=Z0-15.0, ZF1=Z0-19.0;   // near sidewalk, road, far sidewalk
ground(160,ZS0-ZS1,0,(ZS0+ZS1)/2,SY,snowTex,2.4); B(160,0.16,0.3,'#a9aeb6',0,SY-0.05,ZS1,{},OUT);
ground(160,ZS1-ZR1,0,(ZS1+ZR1)/2,SY-0.12,roadTex,6);
for (const z of [Z0-9.0,Z0-10.4,Z0-12.0,Z0-13.4]) B(160,0.03,0.07,'#8e949c',0,SY-0.1,z,{},OUT);
ground(160,ZR1-ZF1,0,(ZR1+ZF1)/2,SY,snowTex,2.4); B(160,0.16,0.3,'#a9aeb6',0,SY-0.05,ZR1,{},OUT);
// houses opposite: lit windows, snow on the roofs; and the facade of the Kaufhaus itself left/right
const HC=['#7a4a3a','#d8c8a8','#5a6e8a','#b7a07a','#8a3f3f','#c9b9a1','#4e5e4a','#a5866a'];
function winTex(cols,rows,seed){ return txt(256,512,(x)=>{ x.fillStyle='rgba(0,0,0,0)'; x.clearRect(0,0,256,512); for (let i=0;i<cols;i++) for (let j=0;j<rows;j++){ const lit=((i*7+j*13+seed)%5)<3;
  x.fillStyle = lit ? ['#ffd890','#ffe9b8','#ffc670'][(i+j+seed)%3] : '#1f2433'; const w=256/cols, h=512/rows; x.fillRect(i*w+w*0.22,j*h+h*0.18,w*0.56,h*0.6);
  if (lit && (i+j+seed)%4===0){ x.fillStyle='#ff4a3d'; for (let k=0;k<6;k++){ x.beginPath(); x.arc(i*w+w*0.25+k*w*0.1,j*h+h*0.2,3,0,7); x.fill(); } } } }); }
let hx=-80; let hs=1; while (hx<80){ const w=7+((hs*37)%5), h=11+((hs*53)%8); const col=HC[hs%HC.length]; const z=ZF1-0.2-w*0.0;
  B(w,h,8,col,hx+w/2,h/2,z-4,{},OUT); const t=winTex(Math.round(w/1.8),Math.round(h/2.6),hs); const m=new THREE.Mesh(new THREE.PlaneGeometry(w-0.4,h-1.4),new THREE.MeshStandardMaterial({map:t,transparent:true,emissive:'#ffffff',emissiveMap:t,emissiveIntensity:0.9}));
  m.position.set(hx+w/2,h/2+0.4,z+0.02); OUT.add(m);
  B(w+0.3,0.35,1.0,'#f4f6fa',hx+w/2,h+0.1,z-0.3,{},OUT); const rf=B(w,0.25,8.6,'#eef2f8',hx+w/2,h+0.25,z-4,{},OUT);
  if (hs%3===0){ B(2.2,2.6,0.2,'#3a2a22',hx+w/2,1.3,z+0.05,{},OUT); B(2.4,0.12,0.4,'#2a2a30',hx+w/2,2.7,z+0.2,{},OUT); }
  hx+=w+0.2; hs++; }
// left and right of the Kaufhaus on the near side: more houses so the street never ends
for (const [x0,x1] of [[-80,X0-0.4],[X1+0.4,80]]){ let x=x0; let k=3; while (x<x1-1){ const w=Math.min(8,x1-x); const h=14+(k%4)*2; B(w,h,6,HC[k%HC.length],x+w/2,h/2,Z0+3,{},OUT);
  const t=winTex(Math.max(1,Math.round(w/1.8)),Math.round(h/2.6),k+5); const m=new THREE.Mesh(new THREE.PlaneGeometry(w-0.4,h-1.4),new THREE.MeshStandardMaterial({map:t,transparent:true,emissive:'#ffffff',emissiveMap:t,emissiveIntensity:0.9})); m.rotation.y=R; m.position.set(x+w/2,h/2+0.4,Z0-0.02); OUT.add(m); x+=w+0.1; k++; } }
// Kaufhaus front above the window: big LINDNER letters (seen from below in the reflection/outside shots)
// street lamps
const lampPos=[]; for (let x=-60;x<=60;x+=12){ lampPos.push(x); const p=B(0.12,5.2,0.12,'#2a2d33',x,2.6,ZS1+0.6,{},OUT); B(0.9,0.08,0.1,'#2a2d33',x+0.4,5.15,ZS1+0.6,{},OUT); const hd=mesh(sph(0.2),EM('#ffe2a8',2.2)); hd.scale.y=0.6; hd.position.set(x+0.8,5.0,ZS1+0.6); OUT.add(hd);
  const p2=B(0.12,5.2,0.12,'#2a2d33',x+6,2.6,ZR1-0.6,{},OUT); const hd2=mesh(sph(0.2),EM('#ffe2a8',2.2)); hd2.scale.y=0.6; hd2.position.set(x+6,5.0,ZR1-0.6); OUT.add(hd2); }
const streetPL=[]; for (const x of [0,12,-12]){ const L=new THREE.PointLight('#ffcf8a',14,16,1.4); L.position.set(x+0.8,4.8,ZS1+0.6); OUT.add(L); streetPL.push(L); }
{ const L=new THREE.PointLight('#ffcf8a',10,18,1.4); L.position.set(6,4.8,ZR1-0.6); OUT.add(L); streetPL.push(L); }
// garlands of lights across the street
for (const x of [-18,-6,6,18]){ const n=40; const pts=[]; for (let i=0;i<=n;i++){ const u=i/n; pts.push([x, 6.2-1.0*Math.sin(u*R), ZS1+0.6+(ZR1-0.6-(ZS1+0.6))*u]); }
  const im=new THREE.InstancedMesh(new THREE.SphereGeometry(0.07,8,6),new THREE.MeshBasicMaterial({color:'#ffd98a'}),pts.length); const M=new THREE.Matrix4(); pts.forEach((p,i)=>{ M.makeTranslation(...p); im.setMatrixAt(i,M); }); OUT.add(im);
  const st=new THREE.Mesh(new THREE.OctahedronGeometry(0.45,0),EM('#fff0b0',1.8)); st.scale.set(1,1.2,0.3); st.rotation.y=R/2; st.position.set(x,5.0,(ZS1+ZR1)/2); OUT.add(st); }
// Glühwein stand on the near sidewalk
{ const g=new THREE.Group(); g.position.set(-3.2,SY,ZS1+1.6); OUT.add(g);
  B(2.8,1.1,1.4,'#7a4e33',0,0.55,0,{},g); B(2.9,0.08,1.5,'#5a3824',0,1.12,0,{},g); for (const x of [-1.35,1.35]) B(0.1,1.4,0.1,'#5a3824',x,1.8,0.6,{},g);
  const rf=B(3.2,0.12,1.9,'#a8202c',0,2.55,0.1,{},g); rf.rotation.x=-0.25; B(3.3,0.3,0.2,'#f4f6fa',0,2.75,-0.6,{},g);
  B(2.8,1.4,0.1,'#6b4129',0,1.85,-0.65,{},g);
  SG(1.8,0.38,label('GLÜHWEIN',{w:1024,h:200,bg:'#1b1b22',fg:'#ffd27a',font:'900 140px "Inter Display"'}),0,2.25,0.71,0,g,0.9);
  for (let i=0;i<14;i++){ const b=mesh(sph(0.045),EM(['#ffcf6b','#ff4a3d'][i%2],2.2)); b.position.set(-1.4+i*0.215,2.42-0.06*Math.sin(i/13*R),0.78); g.add(b); }
  for (let i=0;i<5;i++){ const c=mesh(new THREE.CylinderGeometry(0.04,0.035,0.1,10),'#f2f2f2'); c.position.set(-0.9+i*0.4,1.21,0.45); g.add(c); }
  const L=new THREE.PointLight('#ffb070',4,6,1.5); L.position.set(0,2.0,1.2); g.add(L); }
// snow falling (deterministic in t)
const SN=1400, snowBase=[]; for (let i=0;i<SN;i++) snowBase.push([-24+rnd()*48, rnd()*11, Z0-0.5-rnd()*19, rnd()*6.28, 0.5+rnd()*0.5]);
const snowGeo=new THREE.BufferGeometry(); const snowArr=new Float32Array(SN*3); snowGeo.setAttribute('position',new THREE.BufferAttribute(snowArr,3));
const snow=new THREE.Points(snowGeo,new THREE.PointsMaterial({color:'#ffffff',size:0.07,transparent:true,opacity:0.9,depthWrite:false})); snow.frustumCulled=false; OUT.add(snow);
UPD.push(t=>{ for (let i=0;i<SN;i++){ const [x,y,z,ph,v]=snowBase[i]; const yy=((y - t*0.9*v)%11+11)%11; snowArr[i*3]=x+Math.sin(t*0.7+ph)*0.25; snowArr[i*3+1]=yy; snowArr[i*3+2]=z+Math.cos(t*0.5+ph)*0.15; } snowGeo.attributes.position.needsUpdate=true; });
// tram
const tram = new THREE.Group(); OUT.add(tram);
{ const tt=txt(1024,256,(x)=>{ x.fillStyle='#e8e4d6'; x.fillRect(0,0,1024,256); x.fillStyle='#c8202a'; x.fillRect(0,190,1024,40); for (let i=0;i<10;i++){ x.fillStyle='#ffe0a0'; x.fillRect(30+i*100,50,78,100);} x.fillStyle='#1b1b22'; x.font='900 40px Inter'; x.fillText('4  Hauptbahnhof',30,40); });
  const body=new THREE.Mesh(new THREE.BoxGeometry(18,2.9,2.5),[toon('#e8e4d6'),toon('#e8e4d6'),toon('#d8d4c6'),toon('#555'),new THREE.MeshStandardMaterial({map:tt,emissive:'#ffffff',emissiveMap:tt,emissiveIntensity:0.5}),new THREE.MeshStandardMaterial({map:tt,emissive:'#ffffff',emissiveMap:tt,emissiveIntensity:0.5})]);
  body.position.y=1.75; tram.add(body); B(18.2,0.2,2.6,'#f4f6fa',0,3.25,0,{},tram); B(0.1,1.2,0.1,'#222',0,3.9,0,{},tram); B(1.6,0.06,0.1,'#222',0,4.5,0,{},tram);
  const L=new THREE.PointLight('#ffe0a0',4,8,1.6); L.position.set(0,1.8,1.8); tram.add(L); }
B(160,0.04,0.04,'#333',0,6.4,Z0-11.7,{},OUT);
// pedestrians on both sidewalks
const PEDS=[];
function walkerP(col, hatCol, x0, z, dir, t0, speed, kid=false){ const p=person({adult:!kid, seated:false, hairStyle:['short','bun','curly','buzz'][PEDS.length%4], hairCol:['#3b2a1e','#1b1b1b','#8a5a2e','#cfcfcf'][PEDS.length%4], skin:[SKIN.light,SKIN.mid,SKIN.dark][PEDS.length%3], shirt:col, jacket:col, pants:'#2a2a33', shoes:'#2a2420'});
  addCoat(p,col); const h=mesh(new THREE.SphereGeometry(0.145,18,12,0,R*2,0,R*0.55),hatCol); h.position.y=0.03; p.head.add(h);
  if (kid) p.g.scale.setScalar(0.82); OUT.add(p.g); const L=180; walkerY(p, [[-20,x0-dir*speed*(t0+20),SY,z],[DUR+5,x0+dir*speed*(DUR+5-t0),SY,z]], {rate:7.5}); PEDS.push(p); return p; }
const pedCols=['#3a5a8a','#7a2638','#c96b2f','#2f6b3a','#4a3d6e','#9a9a9a','#2e6e7a','#8a5a20'];
[[ -2,Z0-2.6, 1,0,1.2],[14,Z0-3.6,-1,0,1.1],[-14,Z0-4.4,1,6,1.3],[24,Z0-2.2,-1,20,1.15],[-24,Z0-3.2,1,30,1.25],[20,Z0-4.6,-1,44,1.2],[-20,Z0-2.8,1,52,1.1],[30,Z0-3.8,-1,60,1.2],
 [-8,Z0-16.4,1,0,1.2],[10,Z0-17.4,-1,3,1.1],[-20,Z0-16.8,1,15,1.3],[18,Z0-17.0,-1,28,1.2],[-16,Z0-16.2,1,40,1.15],[22,Z0-17.6,-1,55,1.25]].forEach((r,i)=> walkerP(pedCols[i%8], ['#c8202a','#e9e4da','#2a2a33','#d1a44a'][i%4], r[0], r[1], r[2], r[3], r[4]));
// the little girl (red hat) and her mother
const kid = person({adult:false, seated:false, hairStyle:'long', hairCol:'#8a5a2e', skin:SKIN.light, shirt:'#ff9fcf', jacket:'#ff9fcf', pants:'#3a4a6a', shoes:'#c8202a', face:{mouth:'open', brows:'neutral', look:[0,0]}});
addCoat(kid,'#ff9fcf'); { const h=mesh(new THREE.SphereGeometry(0.145,18,12,0,R*2,0,R*0.55),'#c8202a'); h.position.y=0.03; kid.head.add(h); const pom=mesh(sph(0.05),'#f6f6f2'); pom.position.y=0.15; kid.head.add(pom); }
kid.g.scale.setScalar(0.82); OUT.add(kid.g); mouthFor(kid,'kid'); blinks(kid,3.1,0.4);
const mom = person({adult:true, seated:false, hairStyle:'bobLong', hairCol:'#5a3a24', skin:SKIN.light, shirt:'#2e4f7a', jacket:'#2e4f7a', pants:'#2a2a33', shoes:'#2a2420'});
hairExtra(mom,'bobLong','#5a3a24'); addCoat(mom,'#2e4f7a'); OUT.add(mom.g); blinks(mom,3.6,1.2);
{ const b=makeBag(); b.scale.setScalar(1.1); mom.arms[0].hand.add(b); b.position.set(0,-0.42,0); }

// ---------- Ben's body (only seen in the window reflection) + the gift box he holds ----------
const benR = person({adult:false, seated:false, hairStyle:'short', hairCol:'#5a3a24', skin:SKIN.mid, shirt:'#2e4f7a', jacket:'#2e4f7a', pants:'#2a2a33', shoes:'#f2f2f2'});
benR.g.traverse(o=>o.layers.set(3)); world.add(benR.g);
const gift = new THREE.Group(); { const gb=RBX(0.34,0.24,0.26,0.02,'#2c5bb8',0,0,0,{},gift); B(0.36,0.25,0.05,'#d1a44a',0,0,0,{},gift); B(0.05,0.25,0.28,'#d1a44a',0,0,0,{},gift); const bw=mesh(new THREE.TorusGeometry(0.05,0.015,6,14),'#d1a44a'); bw.position.y=0.14; gift.add(bw); }
const giftR = gift.clone(); giftR.traverse(o=>o.layers.set(3)); benR.g.add(giftR); giftR.position.set(0,0.72,0.28);
benR.arms.forEach((a,i)=>{ a.up.rotation.set(-0.75,0,(i?1:-1)*0.15); a.lo.rotation.set(-0.7,0,0); });
// the police ID: toy wallet with a star
const pid = new THREE.Group(); { B(0.1,0.07,0.01,'#1b1b20',0,-0.04,0,{},pid); const c=SG(0.095,0.065,txt(256,180,(x)=>{ x.fillStyle='#e9eef5'; x.fillRect(0,0,256,180); x.fillStyle='#1f4fa8'; x.fillRect(0,0,256,46); x.fillStyle='#fff'; x.font='900 34px "Inter Display"'; x.fillText('POLIZEI',60,36);
  x.fillStyle='#ffd23a'; x.beginPath(); for (let i=0;i<10;i++){ const a=i/10*R*2-R/2, r=i%2?18:40; x.lineTo(60+Math.cos(a)*r,112+Math.sin(a)*r);} x.closePath(); x.fill(); x.fillStyle='#1b1b22'; x.font='700 20px Inter'; x.fillText('DIENSTAUSWEIS',112,100); x.fillText('Nr. 0815',112,130); }),0,0.035,0.006,0,pid); }
santa.arms[1].hand.add(pid); pid.position.set(0,-0.1,0.05); pid.rotation.set(0,0,0); pid.visible=false;
// stubble under the beard (the man ~50)
const stub = mesh(sph(0.126),'#c9a58c'); stub.scale.set(0.95,0.75,0.9); stub.position.set(0,-0.07,0.02); santa.head.add(stub);
