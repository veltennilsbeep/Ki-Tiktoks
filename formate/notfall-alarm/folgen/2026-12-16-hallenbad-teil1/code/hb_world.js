// ================= STADTBAD: Schwimmhalle, Duschgang, Eingangshalle, Technikraum, Straße draußen (Winterabend) =================
// Koordinaten: Deck (Beckenumgang) y=0. Halle x -14..14, z -21..6, Decke 9 m.
// Sportbecken x -12..0, z -18..-2 (1,8 m tief). Tauchbecken x 3..12, z -19..-8 (4 m tief), Sprungturm im Süden (x 7..10.4).
// Duschgang hinter der Ostwand (x 14..20, z -13..-7, Tür bei z -10). Technik-Tür Ostwand z -17.5, Technikraum unter dem Deck (x 12.3..18, z -18..-11, Boden -3.6).
// Glasfront Nord z=6 (x -6..8, Tür x 0..2), dahinter Eingangshalle (z 6..14) mit Kasse, Drehkreuz, Rollgitter; draußen Straße (z>14) und Fensterfront West (x=-14).
scene.background = new THREE.Color('#0b1430');
const HB = {Y:0, H:9, X0:-14, X1:14, Z0:-21, Z1:6, SP:{x0:-12,x1:0,z0:-18,z1:-2,d:1.8}, TP:{x0:3,x1:12,z0:-19,z1:-8,d:4.0}, WY:-0.12};
const HC = {tile:'#e9f0f1', tile2:'#cfe3ea', band:'#2b7fb8', deck:'#dfe6e6', wall:'#f2f1ec', wood:'#c69a6a', steel:'#9aa3ab', dark:'#22262c', red:'#d0242a', concrete:'#c7c9c6', pool:'#8fd3e6', poolDeep:'#3f9fc4'};
function tileTex(base, line, n=8, sz=512, band=null){ return txt(sz,sz,(x)=>{ x.fillStyle=base; x.fillRect(0,0,sz,sz); x.strokeStyle=line; x.lineWidth=3; const s=sz/n;
  for (let i=0;i<=n;i++){ x.beginPath(); x.moveTo(i*s,0); x.lineTo(i*s,sz); x.stroke(); x.beginPath(); x.moveTo(0,i*s); x.lineTo(sz,i*s); x.stroke(); }
  if (band){ x.fillStyle=band; x.fillRect(0,sz*0.45,sz,s*0.9); } }); }
function tiled(w,h,base,line,rep,band=null){ const t=tileTex(base,line,8,512,band); t.wrapS=t.wrapT=THREE.RepeatWrapping; t.repeat.set(rep[0],rep[1]); return new THREE.MeshStandardMaterial({map:t, roughness:0.55, metalness:0}); }
function TB(w,h,d,mat,x,y,z,par=world){ const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat); m.position.set(x,y,z); m.castShadow=true; m.receiveShadow=true; par.add(m); return m; }
// ---------- deck (with holes for the pools) ----------
const MDECK = tiled(1,1,'#e3e9e8','#c3cdcf',[1,1]);
function deck(x0,x1,z0,z1){ const m=MDECK.clone(); m.map=MDECK.map.clone(); m.map.needsUpdate=true; m.map.repeat.set((x1-x0)/2,(z1-z0)/2); TB(x1-x0,0.4,z1-z0,m,(x0+x1)/2,-0.2,(z0+z1)/2); }
deck(-14,-12,-21,6); deck(0,3,-21,6); deck(12,14,-21,6); deck(-12,0,-2,6); deck(3,12,-8,6); deck(-12,0,-21,-18); deck(3,12,-21,-19);
// gutters + white coping around both pools
for (const P of [HB.SP, HB.TP]){
  for (const [w,d,x,z] of [[P.x1-P.x0+0.5,0.25,(P.x0+P.x1)/2,P.z0-0.12],[P.x1-P.x0+0.5,0.25,(P.x0+P.x1)/2,P.z1+0.12],[0.25,P.z1-P.z0,P.x0-0.12,(P.z0+P.z1)/2],[0.25,P.z1-P.z0,P.x1+0.12,(P.z0+P.z1)/2]]){
    RBX(w,0.06,d,0.02,'#f7f7f4',x,0.0,z); }
  // pool shell: tiled walls + floor
  const D=P.d, W=P.x1-P.x0, L=P.z1-P.z0;
  const fm = tiled(1,1,'#bfe6f0','#9fd0de',[W/2,L/2]);
  TB(W,0.2,L,fm,(P.x0+P.x1)/2,-D-0.1,(P.z0+P.z1)/2);
  for (const [w,h,d,x,z,rx,rz] of [[W,D,0.2,(P.x0+P.x1)/2,P.z0-0.1,W/2,D/2],[W,D,0.2,(P.x0+P.x1)/2,P.z1+0.1,W/2,D/2],[0.2,D,L,P.x0-0.1,(P.z0+P.z1)/2,L/2,D/2],[0.2,D,L,P.x1+0.1,(P.z0+P.z1)/2,L/2,D/2]]){
    TB(w,D,d,tiled(1,1,'#cdeef5','#a6d8e4',[rx,rz]),x,-D/2,z); }
}
// lane lines on the Sportbecken floor + T-ends
for (let i=0;i<6;i++){ const x=-11+i*2+1; B(0.25,0.02,14.4,'#1d3d6a',x,-HB.SP.d+0.01,-10); B(1.0,0.02,0.25,'#1d3d6a',x,-HB.SP.d+0.01,-17.0); B(1.0,0.02,0.25,'#1d3d6a',x,-HB.SP.d+0.01,-3.0); }
// diving pool: dark cross on the floor + depth markings
B(0.4,0.02,6,'#1d3d6a',7.5,-HB.TP.d+0.01,-13.5); B(6,0.02,0.4,'#1d3d6a',7.5,-HB.TP.d+0.01,-13.5);
function depthMark(t,x,z,ry){ SG(0.9,0.32,label(t,{w:512,h:180,bg:'#f7f7f4',fg:'#1d3d6a',font:'900 130px "Inter Display"'}),x,0.012,z,ry).rotation.x=-R/2; }
depthMark('1,80 m',-1.2,-1.0,0); depthMark('1,80 m',-10.5,-1.0,0); depthMark('4,00 m',4.5,-7.4,0); depthMark('4,00 m',12.9,-12.0,0);
{ const m=world.children[world.children.length-1]; m.rotation.z=R/2; }
// water: transparent (layer 1 = no outline pass), slight ripple animated
const WATM = new THREE.MeshStandardMaterial({color:'#5cc8e4', transparent:true, opacity:0.42, roughness:0.08, metalness:0.05, depthWrite:false, emissive:'#0e5f86', emissiveIntensity:0.18, side:THREE.DoubleSide});
const ripTex = txt(512,512,(x)=>{ x.fillStyle='#808080'; x.fillRect(0,0,512,512); for (let i=0;i<140;i++){ x.strokeStyle=`rgba(255,255,255,${0.05+0.08*rnd()})`; x.lineWidth=2+rnd()*5; x.beginPath(); const cx=rnd()*512, cy=rnd()*512, r=10+rnd()*40; x.ellipse(cx,cy,r*1.8,r*0.6,rnd()*0.4,0,7); x.stroke(); } });
ripTex.wrapS=ripTex.wrapT=THREE.RepeatWrapping; ripTex.repeat.set(4,4); WATM.bumpMap=ripTex; WATM.bumpScale=0.6;
const WATERS = [];
for (const P of [HB.SP, HB.TP]){ const w=new THREE.Mesh(new THREE.PlaneGeometry(P.x1-P.x0, P.z1-P.z0), WATM); w.rotation.x=-R/2; w.position.set((P.x0+P.x1)/2, HB.WY, (P.z0+P.z1)/2); w.layers.set(1); world.add(w); WATERS.push(w); }
// caustic light patches on the pool floors
const causTex = txt(512,512,(x)=>{ x.clearRect(0,0,512,512); x.strokeStyle='rgba(255,255,255,0.55)'; x.lineWidth=4; for (let i=0;i<60;i++){ x.beginPath(); const cx=rnd()*512, cy=rnd()*512; x.moveTo(cx,cy); for (let k=0;k<5;k++) x.lineTo(cx+(rnd()-0.5)*90, cy+(rnd()-0.5)*90); x.stroke(); } });
causTex.wrapS=causTex.wrapT=THREE.RepeatWrapping;
const CAUS = [];
for (const P of [HB.SP, HB.TP]){ const t=causTex.clone(); t.needsUpdate=true; t.repeat.set((P.x1-P.x0)/3,(P.z1-P.z0)/3); const m=new THREE.Mesh(new THREE.PlaneGeometry(P.x1-P.x0,P.z1-P.z0), new THREE.MeshBasicMaterial({map:t, transparent:true, opacity:0.22, depthWrite:false, blending:THREE.AdditiveBlending, color:'#bff4ff'}));
  m.rotation.x=-R/2; m.position.set((P.x0+P.x1)/2,-P.d+0.03,(P.z0+P.z1)/2); m.layers.set(1); world.add(m); CAUS.push(m); }
UPD.push(t=>{ ripTex.offset.set(t*0.02, t*0.013); CAUS.forEach((m,i)=>m.material.map.offset.set(Math.sin(t*0.4+i)*0.08, t*0.025)); });
// lane ropes (red/white floats)
const ropeTex = txt(512,32,(x)=>{ for (let i=0;i<16;i++){ x.fillStyle = (i%8<2)?'#d0242a':(i%2?'#ffffff':'#2b7fb8'); x.fillRect(i*32,0,32,32); } }); ropeTex.wrapS=THREE.RepeatWrapping; ropeTex.repeat.set(8,1);
for (let i=1;i<6;i++){ const x=-12+i*2; const r=new THREE.Mesh(new THREE.CylinderGeometry(0.06,0.06,16,12), new THREE.MeshStandardMaterial({map:ropeTex, roughness:0.5})); r.rotation.x=R/2; r.rotation.z=R/2; r.rotation.set(R/2,0,0); r.position.set(x,HB.WY+0.02,-10); r.castShadow=true; world.add(r); }
// starting blocks
for (let i=0;i<6;i++){ const x=-11+i*2; const g=new THREE.Group(); g.position.set(x,0,-1.55); world.add(g); RBX(0.5,0.7,0.6,0.04,'#f2f2ee',0,0.35,0,{},g); const top=RBX(0.52,0.06,0.62,0.02,'#2b7fb8',0,0.72,-0.05,{},g); top.rotation.x=-0.12;
  SG(0.3,0.3,label(String(i+1),{w:128,h:128,bg:'#2b7fb8',fg:'#fff',font:'900 100px "Inter Display"'}),0,0.45,0.302,0,g); }
// ladders into the pools
function poolLadder(x,z,ry){ const g=new THREE.Group(); g.position.set(x,0,z); g.rotation.y=ry; world.add(g); for (const s of [-0.25,0.25]){ const c=new THREE.CatmullRomCurve3([v3w(s,-1.2,0.12),v3w(s,0.0,0.12),v3w(s,0.85,0.05),v3w(s,0.85,-0.25),v3w(s,0.0,-0.35)]); g.add(mesh(new THREE.TubeGeometry(c,24,0.025,8),'#c9cfd4',{metalness:0.6,roughness:0.3})); }
  for (let k=0;k<3;k++) B(0.5,0.03,0.08,'#c9cfd4',0,-0.3-k*0.3,0.12,{},g); }
function v3w(x,y,z){ return new THREE.Vector3(x,y,z); }
poolLadder(-0.4,-4.0,-R/2); poolLadder(-11.6,-15.0,R/2); poolLadder(11.6,-9.5,-R/2);

// ---------- walls: tiles up to 2.4 m with a blue band, white above ----------
const MWT = (len)=> tiled(1,1,HC.tile,'#c9d6da',[len/2,1.2],null);
function wallSeg(ax, c, a0, a1, y0, y1, th=0.3, mat=null){ const L=a1-a0, Hh=y1-y0; if (L<=0.01||Hh<=0.01) return; const m = mat || (y1<=2.45 ? MWT(L) : toon(HC.wall));
  if (ax==='x') TB(L,Hh,th,m,(a0+a1)/2,(y0+y1)/2,c); else TB(th,Hh,L,m,c,(y0+y1)/2,(a0+a1)/2); }
function wallH(ax, c, a0, a1, holes, th=0.3){ // holes: [a0,a1,y0,y1]
  let cur=a0; holes=[...holes].sort((p,q)=>p[0]-q[0]);
  for (const h of holes){ wallSeg(ax,c,cur,h[0],0,2.4,th); wallSeg(ax,c,cur,h[0],2.4,HB.H,th); cur=h[1];
    wallSeg(ax,c,h[0],h[1],0,h[2],th); wallSeg(ax,c,h[0],h[1],h[3],Math.min(h[3]>2.4?HB.H:2.4,HB.H),th); if (h[3]<2.4) wallSeg(ax,c,h[0],h[1],2.4,HB.H,th); }
  wallSeg(ax,c,cur,a1,0,2.4,th); wallSeg(ax,c,cur,a1,2.4,HB.H,th);
  // blue tile band
  let c2=a0; for (const h of holes){ if (h[0]>c2) bandSeg(ax,c,c2,h[0],th); c2=h[1]; } bandSeg(ax,c,c2,a1,th); }
function bandSeg(ax,c,a0,a1,th){ const L=a1-a0; if (L<0.05) return; if (ax==='x') B(L,0.18,th+0.02,HC.band,(a0+a1)/2,2.3,c); else B(th+0.02,0.18,L,HC.band,c,2.3,(a0+a1)/2); }
// south wall (behind the tower)
wallH('x', HB.Z0-0.15, HB.X0, HB.X1, []);
// east wall: Duschen door (z -10.8..-9.2), Technik door (z -18.1..-16.9)
wallH('z', HB.X1+0.15, HB.Z0, HB.Z1, [[-10.8,-9.2,0,2.3],[-18.1,-16.9,0,2.2]]);
// west wall: big window front (z -19.5..4.5, y 0.9..7.6)
wallH('z', HB.X0-0.15, HB.Z0, HB.Z1, [[-19.5,4.5,0.9,7.6]]);
for (let z=-19.5; z<=4.51; z+=3){ B(0.22,6.7,0.16,'#5c6670',HB.X0-0.15,4.25,z); }
for (const y of [0.9,4.25,7.6]) B(0.22,0.14,24,'#5c6670',HB.X0-0.15,y,-7.5);
glass(0.06,6.7,24,HB.X0-0.15,4.25,-7.5);
// north wall: glass front to the entrance hall (x -6..8, y 0..3.2), door opening x 0..2
wallSeg('x', HB.Z1+0.15, HB.X0, -6, 0, 2.4); wallSeg('x', HB.Z1+0.15, HB.X0, -6, 2.4, HB.H); wallSeg('x', HB.Z1+0.15, 8, HB.X1, 0, 2.4); wallSeg('x', HB.Z1+0.15, 8, HB.X1, 2.4, HB.H);
wallSeg('x', HB.Z1+0.15, -6, 8, 3.2, HB.H); bandSeg('x',HB.Z1+0.15,HB.X0,-6,0.3); bandSeg('x',HB.Z1+0.15,8,HB.X1,0.3);
for (const x of [-6,-4,-2,0,2,4,6,8]) B(0.12,3.2,0.14,'#5c6670',x,1.6,HB.Z1+0.15);
B(14,0.12,0.14,'#5c6670',1,3.2,HB.Z1+0.15); B(14,0.08,0.14,'#5c6670',1,0.05,HB.Z1+0.15);
for (const [x0,x1] of [[-6,0],[2,8]]) glass(x1-x0,3.1,0.04,(x0+x1)/2,1.6,HB.Z1+0.15);
// ceiling: wooden slats + beams + lamps
B(28.6,0.3,27.6,'#e8e2d6',0,HB.H+0.15,-7.5);
for (let z=-20.5; z<6; z+=0.6) B(28,0.06,0.32,HC.wood,0,HB.H-0.04,z);
for (let x=-12; x<=12; x+=4) B(0.35,0.7,27,'#a97f55',x,HB.H-0.4,-7.5);
const LAMPS=[]; for (let x=-10; x<=10; x+=4) for (let z=-18; z<=3; z+=5){ const l=mesh(new THREE.CylinderGeometry(0.42,0.42,0.12,24),EM('#fff6e0',2.2)); l.position.set(x,HB.H-0.8,z); world.add(l); LAMPS.push(l); }
const HL=[]; for (const [x,z] of [[-6,-14],[-6,-4],[6,-14],[6,-3],[0,3],[10,-18]]){ const L=new THREE.PointLight('#fff1dc',26,24,1.6); L.position.set(x,7.2,z); world.add(L); HL.push(L); }
// hall clock (north wall, above the glass front) + STADTBAD lettering + ceiling camera
const CLOCK_T = PART===1 ? [19,52] : [19,56];
const clockTex = txt(512,512,(x)=>{ x.fillStyle='#fbfbf7'; x.beginPath(); x.arc(256,256,250,0,7); x.fill(); x.lineWidth=18; x.strokeStyle='#1b1b22'; x.stroke();
  for (let i=0;i<60;i++){ const a=i/60*R*2; const r0=i%5?220:195; x.lineWidth=i%5?5:12; x.beginPath(); x.moveTo(256+Math.sin(a)*r0,256-Math.cos(a)*r0); x.lineTo(256+Math.sin(a)*235,256-Math.cos(a)*235); x.stroke(); }
  const [hh_,mm]=CLOCK_T; const am=mm/60*R*2, ah=((hh_%12)+mm/60)/12*R*2; x.lineCap='round';
  x.lineWidth=22; x.beginPath(); x.moveTo(256,256); x.lineTo(256+Math.sin(ah)*130,256-Math.cos(ah)*130); x.stroke();
  x.lineWidth=14; x.beginPath(); x.moveTo(256,256); x.lineTo(256+Math.sin(am)*200,256-Math.cos(am)*200); x.stroke();
  x.strokeStyle='#d0242a'; x.lineWidth=6; x.beginPath(); x.moveTo(256,256); x.lineTo(256+Math.sin(1.2)*210,256-Math.cos(1.2)*210); x.stroke(); x.fillStyle='#1b1b22'; x.beginPath(); x.arc(256,256,16,0,7); x.fill(); });
const clock = new THREE.Mesh(new THREE.CircleGeometry(0.75,48), new THREE.MeshStandardMaterial({map:clockTex, roughness:0.6, emissive:'#ffffff', emissiveMap:clockTex, emissiveIntensity:0.25}));
clock.position.set(4.6,5.0,HB.Z1-0.02); clock.rotation.y=R; world.add(clock); { const rim=mesh(new THREE.TorusGeometry(0.76,0.05,10,48),'#1b1b22'); rim.position.copy(clock.position); rim.rotation.y=R; world.add(rim); }
SG(7.5,1.4,label('STADTBAD',{w:2048,h:380,bg:'#2b7fb8',fg:'#ffffff',font:'900 300px "Inter Display"'}),-1.0,5.0,HB.Z1-0.02,R);
{ const cam=new THREE.Group(); cam.position.set(-4.2,7.6,HB.Z1-0.35); world.add(cam); B(0.05,0.5,0.05,'#2a2d33',0,0.25,0.1,{},cam); RBX(0.24,0.18,0.42,0.04,'#f2f2f2',0,0,0,{},cam).rotation.x=0.45;
  const led=mesh(sph(0.025),EM('#ff2a2a',3)); led.position.set(0,0.02,-0.22); cam.add(led); HB.CEILCAM = cam; }
{ const cam=new THREE.Group(); cam.position.set(13.6,7.4,-14.0); world.add(cam); RBX(0.42,0.18,0.24,0.04,'#f2f2f2',0,0,0,{},cam); const led=mesh(sph(0.025),EM('#ff2a2a',3)); led.position.set(-0.22,0.02,0); cam.add(led); }
// signs on the east wall
SG(1.5,0.42,label('DUSCHEN',{w:768,h:210,bg:'#2b7fb8',fg:'#fff',font:'900 130px "Inter Display"'}),HB.X1-0.02,2.65,-10.0,-R/2,world,0.25);
SG(1.6,0.5,label('TECHNIK',{w:768,h:240,bg:'#f2c230',fg:'#1b1b22',font:'900 120px "Inter Display"',sub:'Zutritt verboten',subFont:'800 50px Inter'}),HB.X1-0.02,2.55,-17.5,-R/2);
// Technik door (grey steel) with keypad – pivot so Teil 2 can open it
const tdoor = new THREE.Group(); tdoor.position.set(HB.X1+0.02,0,-16.95); world.add(tdoor);
RBX(0.06,2.18,1.16,0.02,'#7d868f',0,1.09,-0.58,{},tdoor); B(0.05,0.04,0.25,'#2a2d33',-0.05,1.0,-1.0,{},tdoor);
const keypad = RBX(0.04,0.22,0.15,0.015,'#2a2d33',HB.X1-0.04,1.3,-16.7); const kpScr = SG(0.1,0.04,label('----',{w:256,h:100,bg:'#0a1a0a',fg:'#5fff7a',font:'700 70px monospace'}),HB.X1-0.065,1.37,-16.7,-R/2,world,0.6);
HB.tdoor = tdoor; HB.kpScr = kpScr;
// shower door leaf (open, pushed into the corridor)
{ const d=new THREE.Group(); d.position.set(HB.X1+0.15,0,-9.2); world.add(d); RBX(1.55,2.25,0.05,0.02,'#d7e3e8',0.78,1.13,0,{},d); d.rotation.y=-1.35; }
// lifeguard chair at the Sportbecken + benches + plants + rescue ring
{ const g=new THREE.Group(); g.position.set(-12.9,0,-6.5); world.add(g); for (const [x,z] of [[-0.35,-0.35],[0.35,-0.35],[-0.35,0.35],[0.35,0.35]]){ const l=mesh(new THREE.CylinderGeometry(0.04,0.04,2.0,10),'#f2f2ee'); l.position.set(x,1.0,z); g.add(l); }
  RBX(0.9,0.1,0.8,0.03,'#d0242a',0,2.0,0,{},g); RBX(0.9,0.7,0.1,0.03,'#d0242a',0,2.4,-0.4,{},g); const um=mesh(new THREE.ConeGeometry(0.9,0.4,12),'#d0242a'); um.position.set(0,3.6,0); g.add(um); }
for (const [x,z,ry] of [[-13.4,-14,R/2],[-13.4,0,R/2],[13.4,0,-R/2],[13.4,-4.5,-R/2],[6,5.4,R]]){ const g=new THREE.Group(); g.position.set(x,0,z); g.rotation.y=ry; world.add(g); RBX(2.2,0.08,0.45,0.03,'#c69a6a',0,0.45,0,{},g); for (const s of [-0.9,0.9]) B(0.06,0.45,0.4,'#5c6670',s,0.22,0,{},g); }
for (const [x,z] of [[-13.3,4.8],[13.3,4.8],[-6.6,5.4],[8.6,5.4]]){ RBX(0.55,0.6,0.55,0.05,'#f2f2ee',x,0.3,z); const pl=mesh(sph(0.45),'#4f8a4a'); pl.scale.set(1,1.3,1); pl.position.set(x,1.1,z); world.add(pl); }
{ const ring=mesh(new THREE.TorusGeometry(0.32,0.09,12,24),'#ff6a1a'); ring.position.set(HB.X0+0.05,1.6,-1.5); ring.rotation.y=R/2; world.add(ring); for (let i=0;i<4;i++){ const s=B(0.2,0.05,0.2,'#ffffff',HB.X0+0.06,1.6+Math.sin(i*R/2)*0.32,-1.5+Math.cos(i*R/2)*0.32); } }
// posters on the south wall
SG(2.2,1.4,txt(512,320,(x)=>{ x.fillStyle='#2b7fb8'; x.fillRect(0,0,512,320); x.fillStyle='#fff'; x.font='900 54px "Inter Display"'; x.textAlign='center'; x.fillText('BADEREGELN',256,70); x.font='600 30px Inter'; ['1. Vor dem Baden duschen','2. Nicht vom Rand springen','3. Anweisungen der','    Badeaufsicht befolgen'].forEach((l,i)=>x.fillText(l,256,130+i*44)); }),-6,1.6,HB.Z0+0.02,0);
SG(2.0,1.2,txt(512,300,(x)=>{ x.fillStyle='#f2c230'; x.fillRect(0,0,512,300); x.fillStyle='#1b1b22'; x.font='900 60px "Inter Display"'; x.textAlign='center'; x.fillText('SCHWIMMKURS',256,90); x.font='700 34px Inter'; x.fillText('Mo + Mi  17:00',256,160); x.fillText('bei Herrn Kaya',256,215); }),-1.6,1.6,HB.Z0+0.02,0);

// ---------- SPRUNGTURM (concrete core, 3-m platform east, 5-m platform west, ladder on the east face) ----------
const TW = {x0:7.0, x1:10.4, z0:-21.0, z1:-19.2, P3:{x0:8.4,x1:10.0,z1:-16.0,y:3.0}, P5:{x0:7.0,x1:8.6,z1:-15.4,y:5.0}, LX:10.42, LZ:-20.1};
B(1.4,5.2,TW.z1-TW.z0,HC.concrete,7.7,2.6,(TW.z0+TW.z1)/2); B(2.0,3.0,TW.z1-TW.z0,HC.concrete,9.4,1.5,(TW.z0+TW.z1)/2); B(1.96,0.03,TW.z1-TW.z0-0.04,'#2b7fb8',9.4,3.015,(TW.z0+TW.z1)/2);
for (const z of [TW.z0+0.05]){ B(2.0,0.05,0.05,'#2b7fb8',9.4,4.0,z); B(2.0,0.04,0.04,'#2b7fb8',9.4,3.55,z); }
// platforms (blue non-slip top) + railings
for (const [P,col] of [[TW.P3,'#2b7fb8'],[TW.P5,'#2b7fb8']]){ const L=P.z1-TW.z1+0.3; B(P.x1-P.x0,0.22,L,HC.concrete,(P.x0+P.x1)/2,P.y-0.11,TW.z1+L/2-0.3); B(P.x1-P.x0-0.04,0.03,L-0.02,col,(P.x0+P.x1)/2,P.y+0.015,TW.z1+L/2-0.3);
  for (const x of [P.x0+0.04,P.x1-0.04]){ for (const z of [TW.z1+0.1, P.z1-0.9]){ const p=mesh(new THREE.CylinderGeometry(0.03,0.03,1.0,10),'#2b7fb8'); p.position.set(x,P.y+0.5,z); world.add(p); } B(0.05,0.05,P.z1-0.9-TW.z1,'#2b7fb8',x,P.y+1.0,(TW.z1+0.1+P.z1-0.9)/2); B(0.04,0.04,P.z1-0.9-TW.z1,'#2b7fb8',x,P.y+0.55,(TW.z1+0.1+P.z1-0.9)/2); } }
SG(0.8,0.3,label('3 m',{w:256,h:100,bg:'#f7f7f4',fg:'#1d3d6a',font:'900 80px "Inter Display"'}),9.2,2.75,TW.P3.z1+0.01,0);
SG(0.8,0.3,label('5 m',{w:256,h:100,bg:'#f7f7f4',fg:'#1d3d6a',font:'900 80px "Inter Display"'}),7.8,4.75,TW.P5.z1+0.01,0);
// 1-m springboard
{ B(0.9,1.0,0.8,HC.concrete,4.5,0.5,-19.6); const bd=RBX(0.55,0.08,3.6,0.03,'#f7f7f4',4.5,1.04,-17.6); bd.rotation.x=0.02; B(0.5,0.02,3.4,'#2b7fb8',4.5,1.09,-17.6); }
// ladder on the east face of the core (rails + rungs), Ben climbs it facing west
for (const dz of [-0.28,0.28]) B(0.06,3.6,0.06,'#c9cfd4',TW.LX+0.08,1.8,TW.LZ+dz,{metalness:0.6,roughness:0.3});
for (let y=0.3; y<3.05; y+=0.3){ const r=mesh(new THREE.CylinderGeometry(0.022,0.022,0.56,10),'#c9cfd4',{metalness:0.6,roughness:0.3}); r.rotation.x=R/2; r.position.set(TW.LX+0.08,y,TW.LZ); world.add(r); }
for (const dz of [-0.28,0.28]){ const c=new THREE.CatmullRomCurve3([v3w(TW.LX+0.08,3.0,TW.LZ+dz),v3w(TW.LX+0.08,3.9,TW.LZ+dz),v3w(TW.LX-0.25,4.0,TW.LZ+dz),v3w(TW.LX-0.45,3.0,TW.LZ+dz)]); world.add(mesh(new THREE.TubeGeometry(c,20,0.03,8),'#c9cfd4',{metalness:0.6,roughness:0.3})); }
// stairs to the 5 m on the west side (for completeness)
for (let i=0;i<12;i++){ B(0.9,0.12,0.32,HC.concrete,6.5,0.4+i*0.38,-20.6+0.0); }
// ---------- UNTERWASSERFENSTER (east wall of the diving pool) ----------
const UWF = {x:12.0, z0:-15.8, z1:-12.2, y0:-3.4, y1:-1.1};
const uwfMat = new THREE.MeshStandardMaterial({color:'#7fe8ff', emissive:'#36c4ff', emissiveIntensity:0.4, transparent:true, opacity:0.85, roughness:0.1});
const uwf = new THREE.Mesh(new THREE.PlaneGeometry(UWF.z1-UWF.z0, UWF.y1-UWF.y0), uwfMat); uwf.position.set(UWF.x-0.01,(UWF.y0+UWF.y1)/2,(UWF.z0+UWF.z1)/2); uwf.rotation.y=-R/2; world.add(uwf);
for (const [w,h,y,z] of [[0.12,UWF.y1-UWF.y0+0.24,(UWF.y0+UWF.y1)/2,UWF.z0-0.06],[0.12,UWF.y1-UWF.y0+0.24,(UWF.y0+UWF.y1)/2,UWF.z1+0.06]]) B(0.08,h,w,'#3a4048',UWF.x-0.02,y,z);
for (const y of [UWF.y0-0.06,UWF.y1+0.06]) B(0.08,0.12,UWF.z1-UWF.z0+0.24,'#3a4048',UWF.x-0.02,y,(UWF.z0+UWF.z1)/2);
const uwLight = new THREE.PointLight('#7fdcff',0,9,1.5); uwLight.position.set(UWF.x-1.2,-2.3,-14); world.add(uwLight);
// a dark silhouette moving behind the window (Herr Kaya) – only a hint in Teil 1
const uwShadow = new THREE.Mesh(new THREE.PlaneGeometry(0.7,1.1), new THREE.MeshBasicMaterial({color:'#0a2a3a', transparent:true, opacity:0, depthWrite:false}));
uwShadow.position.set(UWF.x+0.05,-2.4,-14); uwShadow.rotation.y=-R/2; world.add(uwShadow); HB.uwf=uwf; HB.uwfMat=uwfMat; HB.uwLight=uwLight; HB.uwShadow=uwShadow; HB.UWF=UWF;

// ---------- DUSCHGANG (x 14..20, z -13..-7) ----------
const DG = {x0:14.3, x1:20, z0:-13, z1:-7, H:2.7};
TB(DG.x1-DG.x0,0.3,DG.z1-DG.z0,tiled(1,1,'#cfd9dc','#aab8bc',[3,3]),(DG.x0+DG.x1)/2,-0.15,(DG.z0+DG.z1)/2);
TB(DG.x1-DG.x0,0.2,DG.z1-DG.z0,toon('#eef2f2'),(DG.x0+DG.x1)/2,DG.H+0.1,(DG.z0+DG.z1)/2);
const MDW = (L)=>tiled(1,1,'#e4eef0','#bfd0d4',[L/1.5,1.6]);
TB(DG.x1-DG.x0,DG.H,0.2,MDW(6),(DG.x0+DG.x1)/2,DG.H/2,DG.z0-0.1); TB(DG.x1-DG.x0,DG.H,0.2,MDW(6),(DG.x0+DG.x1)/2,DG.H/2,DG.z1+0.1); TB(0.2,DG.H,DG.z1-DG.z0,MDW(6),DG.x1+0.1,DG.H/2,(DG.z0+DG.z1)/2);
B(0.2,0.14,DG.z1-DG.z0,HC.band,DG.x1-0.01,1.4,(DG.z0+DG.z1)/2); B(DG.x1-DG.x0,0.14,0.2,HC.band,(DG.x0+DG.x1)/2,1.4,DG.z0+0.01); B(DG.x1-DG.x0,0.14,0.2,HC.band,(DG.x0+DG.x1)/2,1.4,DG.z1-0.01);
for (let i=0;i<4;i++){ for (const [z,dz] of [[DG.z1-0.05,-1],[DG.z0+0.05,1]]){ const x=15.4+i*1.2; const pipe=mesh(new THREE.CylinderGeometry(0.02,0.02,0.9,8),'#c9cfd4',{metalness:0.6,roughness:0.3}); pipe.position.set(x,1.85,z+dz*0.04); world.add(pipe);
  const arm=B(0.04,0.04,0.25,'#c9cfd4',x,2.28,z+dz*0.14); const head=mesh(new THREE.CylinderGeometry(0.08,0.05,0.05,16),'#c9cfd4',{metalness:0.6,roughness:0.3}); head.position.set(x,2.24,z+dz*0.26); world.add(head);
  const btn=mesh(new THREE.CylinderGeometry(0.04,0.04,0.03,12),'#d0242a'); btn.rotation.x=R/2; btn.position.set(x,1.25,z+dz*0.02); world.add(btn); } }
for (const [x,z] of [[16,-10],[18.5,-10]]){ const dr=mesh(new THREE.CylinderGeometry(0.08,0.08,0.01,16),'#5c6670'); dr.position.set(x,0.006,z); world.add(dr); }
const DGL = new THREE.PointLight('#f6fbff',8,10,1.5); DGL.position.set(17.2,2.4,-10); world.add(DGL);
for (const x of [15.5,18.5]){ const l=mesh(new THREE.BoxGeometry(0.9,0.05,0.3),EM('#ffffff',1.8)); l.position.set(x,DG.H-0.03,-10); world.add(l); }
// team board "UNSER TEAM" with three photos (Herr Kaya = real lifeguard)
function portrait(x, {skin='#e8b896', hair='#6a5040', beard=null, shirt='#d0242a', name='', role='', glasses=false, bun=false}){
  x.fillStyle='#bfe0ea'; x.fillRect(0,0,300,360); x.fillStyle=shirt; x.beginPath(); x.ellipse(150,380,120,110,0,0,7); x.fill();
  x.fillStyle=skin; x.fillRect(130,210,40,50); x.beginPath(); x.ellipse(150,170,70,86,0,0,7); x.fill();
  x.fillStyle=hair; x.beginPath(); x.ellipse(150,110,74,44,0,R,2*R); x.fill(); if (bun){ x.beginPath(); x.arc(150,70,26,0,7); x.fill(); }
  if (beard){ x.fillStyle=beard; x.beginPath(); x.ellipse(150,222,62,44,0,0,R); x.fill(); x.fillRect(118,196,64,14); }
  x.fillStyle='#1b1b22'; x.beginPath(); x.arc(126,165,7,0,7); x.arc(174,165,7,0,7); x.fill(); x.lineWidth=4; x.strokeStyle='#1b1b22'; x.beginPath(); x.moveTo(112,145); x.lineTo(138,148); x.moveTo(162,148); x.lineTo(188,145); x.stroke();
  if (glasses){ x.lineWidth=5; x.beginPath(); x.arc(126,165,16,0,7); x.moveTo(190,165); x.arc(174,165,16,0,7); x.stroke(); }
  if (!beard){ x.beginPath(); x.arc(150,205,16,0.2,R-0.2); x.stroke(); }
  if (shirt==='#d0242a'){ x.fillStyle='#fff'; x.fillRect(176,300,60,22); x.fillStyle='#1b1b22'; x.font='700 14px Inter'; x.fillText(name.split(' ').pop().toUpperCase(),180,316); } }
const teamTex = txt(1024,640,(x)=>{ x.fillStyle='#2b7fb8'; x.fillRect(0,0,1024,640); x.fillStyle='#fff'; x.font='900 64px "Inter Display"'; x.textAlign='center'; x.fillText('UNSER TEAM',512,80);
  const P=[{name:'Herr Kaya', role:'Bademeister', hair:'#bdbdbd', beard:'#cfcfcf', skin:'#d9a27a'},{name:'Frau Lange', role:'Kasse', hair:'#c08a3e', bun:true, shirt:'#2b7fb8', skin:'#f0c8a8'},{name:'Herr Brandt', role:'Technik', hair:'#3a2a20', shirt:'#5c6670', glasses:true, skin:'#e8b896'}];
  P.forEach((p,i)=>{ const ox=42+i*322; x.save(); x.translate(ox,120); x.fillStyle='#fff'; x.fillRect(-8,-8,316,470); const c=document.createElement('canvas'); c.width=300; c.height=360; portrait(c.getContext('2d'),p); x.drawImage(c,0,0);
    x.fillStyle='#1b1b22'; x.textAlign='center'; x.font='900 40px "Inter Display"'; x.fillText(p.name,150,405); x.font='700 28px Inter'; x.fillStyle='#55555d'; x.fillText(p.role,150,445); x.restore(); }); });
SG(2.4,1.5,teamTex,DG.x1-0.13,1.62,-10.0,-R/2); HB.DG = DG;
// steam: soft sprites
const steamTex = txt(128,128,(x)=>{ const g=x.createRadialGradient(64,64,4,64,64,62); g.addColorStop(0,'rgba(255,255,255,0.55)'); g.addColorStop(1,'rgba(255,255,255,0)'); x.fillStyle=g; x.fillRect(0,0,128,128); });
const STEAM=[]; for (let i=0;i<16;i++){ const s=new THREE.Sprite(new THREE.SpriteMaterial({map:steamTex, transparent:true, opacity:0.22, depthWrite:false})); s.position.set(14.8+rnd()*4.6, 1.6+rnd()*1.0, -12.6+rnd()*5.2); s.scale.setScalar(1.2+rnd()*1.2); s.layers.set(1); world.add(s); STEAM.push([s, rnd()*6]); }
UPD.push(t=>{ STEAM.forEach(([s,o])=>{ s.position.y = 1.6 + ((t*0.12+o)%1.1); s.material.opacity = 0.18*Math.sin(((t*0.12+o)%1.1)/1.1*R); }); });
// dripping water from the ceiling (small drops)
const DROPS=[]; for (let i=0;i<6;i++){ const d=mesh(sph(0.014),'#bfe8ff'); world.add(d); DROPS.push([d, 15+i*0.9, -8.0-((i*7)%5)*0.9, i*0.37]); }
UPD.push(t=>{ DROPS.forEach(([d,x,z,o])=>{ const u=((t+o)%1.0); d.position.set(x, DG.H-0.05 - u*u*DG.H, z); }); });

// ---------- EINGANGSHALLE (x -6..8, z 6.2..14) ----------
const EH = {x0:-6, x1:8, z0:6.25, z1:14};
TB(EH.x1-EH.x0,0.4,EH.z1-EH.z0,tiled(1,1,'#cfc6b6','#b3a996',[7,4]),(EH.x0+EH.x1)/2,-0.2,(EH.z0+EH.z1)/2);
B(EH.x1-EH.x0,0.2,EH.z1-EH.z0,'#ece8e0',(EH.x0+EH.x1)/2,3.5,(EH.z0+EH.z1)/2);
B(0.3,3.5,EH.z1-EH.z0,'#e6dccb',EH.x0-0.15,1.75,(EH.z0+EH.z1)/2); B(0.3,3.5,EH.z1-EH.z0,'#e6dccb',EH.x1+0.15,1.75,(EH.z0+EH.z1)/2);
// front: glass doors to the street (x 0..3), rest glass with frames
for (const x of [-6,-3,0,1.5,3,5.5,8]) B(0.12,3.4,0.14,'#5c6670',x,1.7,EH.z1);
B(14,0.12,0.14,'#5c6670',1,3.4,EH.z1); glass(6,3.3,0.04,-3,1.65,EH.z1); glass(5,3.3,0.04,5.5,1.65,EH.z1);
const sdoorL = new THREE.Group(); sdoorL.position.set(0,0,EH.z1); world.add(sdoorL); glass(1.48,3.0,0.04,0.74,1.5,0,sdoorL); B(0.05,3.0,0.06,'#5c6670',1.46,1.5,0,{},sdoorL); B(0.05,0.9,0.05,'#c9cfd4',1.3,1.2,0.08,{},sdoorL);
const sdoorR = new THREE.Group(); sdoorR.position.set(3,0,EH.z1); world.add(sdoorR); glass(1.48,3.0,0.04,-0.74,1.5,0,sdoorR); B(0.05,3.0,0.06,'#5c6670',-1.46,1.5,0,{},sdoorR); B(0.05,0.9,0.05,'#c9cfd4',-1.3,1.2,0.08,{},sdoorR);
HB.sdoorL=sdoorL; HB.sdoorR=sdoorR;
// glass door hall -> entrance (pivot, opened by the Badleiterin) in the opening x 0..2 of the glass front
const gdoor = new THREE.Group(); gdoor.position.set(0.02,0,HB.Z1+0.15); world.add(gdoor); glass(1.96,3.0,0.04,0.98,1.5,0,gdoor); B(0.06,3.0,0.07,'#5c6670',1.95,1.5,0,{},gdoor); B(0.05,0.9,0.05,'#c9cfd4',1.75,1.2,-0.08,{},gdoor); HB.gdoor=gdoor;
// Rollgitter (rolled up above the glass front, Teil 2 lets it down) – box + grid
const gridTex = txt(256,256,(x)=>{ x.clearRect(0,0,256,256); x.strokeStyle='#8f98a0'; x.lineWidth=10; for (let i=0;i<=8;i++){ x.beginPath(); x.moveTo(0,i*32); x.lineTo(256,i*32); x.stroke(); } x.lineWidth=6; for (let i=0;i<=8;i++){ x.beginPath(); x.moveTo(i*32,0); x.lineTo(i*32,256); x.stroke(); } });
gridTex.wrapS=gridTex.wrapT=THREE.RepeatWrapping; gridTex.repeat.set(10,2.2);
const rgit = new THREE.Mesh(new THREE.PlaneGeometry(14,3.2), new THREE.MeshStandardMaterial({map:gridTex, transparent:true, alphaTest:0.4, side:THREE.DoubleSide, roughness:0.6, metalness:0.4}));
rgit.position.set(1,1.6,HB.Z1+0.45); rgit.rotation.y=R; world.add(rgit); rgit.scale.y=0.001; rgit.position.y=3.3; HB.rgit=rgit;
B(14.2,0.35,0.35,'#7d868f',1,3.45,HB.Z1+0.45);
// Kassenhäuschen
{ const g=new THREE.Group(); g.position.set(5.2,0,9.4); world.add(g); B(2.6,1.1,1.8,'#2b7fb8',0,0.55,0,{},g); B(2.7,0.06,1.9,'#e8e2d6',0,1.12,0,{},g); for (const [x,z] of [[-1.28,-0.88],[1.28,-0.88],[-1.28,0.88],[1.28,0.88]]) B(0.08,1.4,0.08,'#5c6670',x,1.8,z,{},g);
  B(2.7,0.12,1.9,'#2b7fb8',0,2.55,0,{},g); glass(2.5,1.3,0.03,0,1.8,-0.9,g); SG(1.6,0.3,label('KASSE',{w:512,h:96,bg:'#2b7fb8',fg:'#fff',font:'900 70px "Inter Display"'}),0,2.55,-0.97,R,g);
  // empty spot where the safe stood
  B(0.6,0.02,0.6,'#9a9890',0.6,1.13,0.3,{},g); HB.KASSE = g; }
// turnstiles
for (const x of [0.4,1.6]){ RBX(0.25,1.0,0.8,0.04,'#c9cfd4',x-0.55,0.5,7.6); const arm=B(0.5,0.04,0.04,'#c9cfd4',x,0.9,7.6); }
RBX(0.25,1.0,0.8,0.04,'#c9cfd4',2.05,0.5,7.6);
for (const [x,z] of [[-4.5,12.8],[-2.6,12.8]]){ RBX(1.0,1.8,0.5,0.05,'#d0242a',x,0.9,z); SG(0.7,0.3,label('SNACKS',{w:512,h:200,bg:'#d0242a',fg:'#fff',font:'900 120px "Inter Display"'}),x,1.5,z-0.26,R); }
SG(3,0.8,label('Öffnungszeiten',{w:1024,h:280,bg:'#f2f2ee',fg:'#1b1b22',font:'900 100px "Inter Display"',sub:'Mo–So  7–20 Uhr',subFont:'800 70px Inter'}),-5.83,2.2,9.5,R/2);
const EHL=[]; for (const [x,z] of [[-3,9],[3,9],[1,12.5]]){ const L=new THREE.PointLight('#ffe8c8',7,9,1.6); L.position.set(x,3.1,z); world.add(L); EHL.push(L); const l=mesh(new THREE.CylinderGeometry(0.3,0.3,0.06,20),EM('#fff3dc',2)); l.position.set(x,3.38,z); world.add(l); }

// ---------- DRAUSSEN: Winterabend, Straßen rundherum, Häuser mit Licht, Laternen, Schnee ----------
const SNOW='#e9eef5';
// ground (snow) around the building footprint only (pools + Technikraum lie below ground level)
B(200,0.2,400,SNOW,-114.6,-0.45,0); B(200,0.2,400,SNOW,120.3,-0.45,0); B(34.9,0.2,200,SNOW,2.85,-0.45,-121.8); B(34.9,0.2,200,SNOW,2.85,-0.45,114.2); B(5.5,0.2,21,SNOW,17.55,-0.45,3.7);
const HOUSEC=['#c9b8a0','#a8b4bf','#d6c3a8','#b9a58c','#c4ccd2','#a88f7a','#d2c8b8'];
const winTex = (seed0, lit)=> txt(256,256,(x)=>{ x.fillStyle='#4a5260'; x.fillRect(0,0,256,256); for (let r=0;r<4;r++) for (let c=0;c<4;c++){ const on = ((r*7+c*13+seed0)%5)<lit; x.fillStyle = on ? '#ffd38a' : '#1c2433'; x.fillRect(16+c*60,16+r*60,36,40); } });
const WT = [0,1,2,3].map(i=>winTex(i*3,2+(i%2)));
function house(x,z,w,d,h,ry=0){ const g=new THREE.Group(); g.position.set(x,-0.35,z); g.rotation.y=ry; world.add(g); B(w,h,d,HOUSEC[Math.floor(Math.abs(x*7+z*3))%HOUSEC.length],0,h/2,0,{},g);
  const roof=mesh(new THREE.ConeGeometry(Math.max(w,d)*0.74,2.2,4),'#6a4a3a'); roof.rotation.y=R/4; roof.scale.set(w/Math.max(w,d),1,d/Math.max(w,d)); roof.position.y=h+1.1; g.add(roof);
  const snowR=mesh(new THREE.ConeGeometry(Math.max(w,d)*0.75,0.5,4),SNOW); snowR.rotation.y=R/4; snowR.scale.set(w/Math.max(w,d),1,d/Math.max(w,d)); snowR.position.y=h+1.95; g.add(snowR);
  for (const [fz,fr] of [[d/2+0.01,0],[-d/2-0.01,R]]){ const t=WT[Math.floor(Math.abs(x+z))%4]; const m=new THREE.Mesh(new THREE.PlaneGeometry(w*0.8,h*0.75), new THREE.MeshStandardMaterial({map:t, emissive:'#ffffff', emissiveMap:t, emissiveIntensity:0.9, roughness:0.9})); m.position.set(0,h*0.5,fz); m.rotation.y=fr; g.add(m); }
  for (const [fx,fr] of [[w/2+0.01,R/2],[-w/2-0.01,-R/2]]){ const t=WT[Math.floor(Math.abs(x*3+z))%4]; const m=new THREE.Mesh(new THREE.PlaneGeometry(d*0.8,h*0.75), new THREE.MeshStandardMaterial({map:t, emissive:'#ffffff', emissiveMap:t, emissiveIntensity:0.9, roughness:0.9})); m.position.set(fx,h*0.5,0); m.rotation.y=fr; g.add(m); }
  return g; }
// streets: west (x -24), north (z 20), plus pavements
B(7,0.05,200,'#3b3f47',-22,-0.32,0); B(200,0.05,7,'#3b3f47',0,-0.32,21); B(2,0.08,200,'#9aa0a8',-17.5,-0.3,0); B(200,0.08,2,'#9aa0a8',0,-0.3,16.2);
for (let z=-90; z<=90; z+=6) B(0.15,0.06,2.4,'#e9e9e2',-22,-0.29,z); for (let x=-90; x<=90; x+=6) B(2.4,0.06,0.15,'#e9e9e2',x,-0.29,21);
// house rows
for (let z=-80; z<=40; z+=11) house(-33, z, 8, 9, 7+((z*7)%5+5)%5, 0);
for (let x=-60; x<=70; x+=11) house(x, 31, 9, 8, 7+((x*5)%4+4)%4, 0);
for (let x=-40; x<=70; x+=12) if (x>-14 || x<-20) house(x, -38, 9, 8, 8, 0);
for (let z=-60; z<=20; z+=12) house(30, z, 8, 9, 8, 0);
// the bath building's own outer shell (seen from the street): box around the hall
B(35,10,0.3,'#d7d2c6',3,4.6,-21.6); B(0.3,10,28,'#d7d2c6',20.45,4.6,-7.5); B(6.2,10,0.3,'#d7d2c6',17.3,4.6,6.4);
// horizon ring: dark hills + far buildings
for (let i=0;i<36;i++){ const a=i/36*R*2; const r=130; const h=10+((i*37)%9); const b=B(18,h,8,'#2a3348',Math.cos(a)*r,h/2-0.4,Math.sin(a)*r); b.rotation.y=-a; }
{ const hill=mesh(new THREE.CylinderGeometry(190,200,26,48,1,true),'#1e2a44',{side:THREE.BackSide}); hill.position.y=8; world.add(hill); }
// street lamps (warm)
const LAMPP=[]; for (const [x,z] of [[-18.5,-16],[-18.5,-4],[-18.5,8],[-6,17.3],[6,17.3],[16,17.3]]){ const p=mesh(new THREE.CylinderGeometry(0.06,0.08,5,10),'#2a2d33'); p.position.set(x,2.2,z); world.add(p); const h=mesh(sph(0.22),EM('#ffcf7a',3)); h.position.set(x,4.8,z); world.add(h);
  const L=new THREE.PointLight('#ffc070',14,14,1.6); L.position.set(x,4.6,z); world.add(L); LAMPP.push(L); }
// parked cars + snow heaps along the streets
for (const [x,z,ry,col] of [[-20.2,-9,0,'#8c2f45'],[-20.2,1,0,'#3b5f9e'],[-9,19.4,R/2,'#c9ccd1'],[12,19.4,R/2,'#2c3e50']]){ const g=new THREE.Group(); g.position.set(x,-0.3,z); g.rotation.y=ry; world.add(g); RBX(1.8,0.75,4.2,0.2,col,0,0.6,0,{},g); RBX(1.6,0.6,2.2,0.2,col,0,1.2,0.2,{},g); RBX(1.65,0.12,2.0,0.06,SNOW,0,1.55,0.2,{},g);
  for (const [wx,wz] of [[-0.85,-1.3],[0.85,-1.3],[-0.85,1.3],[0.85,1.3]]){ const w=mesh(new THREE.CylinderGeometry(0.33,0.33,0.25,16),'#1b1b22'); w.rotation.z=R/2; w.position.set(wx,0.33,wz); g.add(w); } }
for (let i=0;i<14;i++){ const s=mesh(sph(0.7+rnd()*0.5),SNOW); s.scale.y=0.4; s.position.set(-17.2,-0.3,-60+i*9); world.add(s); }
// falling snow outside (points, round sprite)
{ const N=900, pos=new Float32Array(N*3); for (let i=0;i<N;i++){ let x,z; do { x=-60+rnd()*120; z=-50+rnd()*90; } while (x>-14.6 && x<14.8 && z>-21.8 && z<14.2); pos[i*3]=x; pos[i*3+1]=rnd()*14; pos[i*3+2]=z; }
  const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.BufferAttribute(pos,3)); const sp=txt(32,32,(x)=>{ const gr=x.createRadialGradient(16,16,1,16,16,15); gr.addColorStop(0,'rgba(255,255,255,1)'); gr.addColorStop(1,'rgba(255,255,255,0)'); x.fillStyle=gr; x.fillRect(0,0,32,32); });
  const pts=new THREE.Points(g,new THREE.PointsMaterial({size:0.14,map:sp,transparent:true,depthWrite:false,color:'#ffffff'})); pts.layers.set(1); world.add(pts);
  UPD.push(t=>{ pts.position.y = -((t*0.6)%2); pts.position.x = Math.sin(t*0.3)*0.4; }); }

// wall graphics against empty white: waves mural (north + south upper walls), swimmer pictograms (east), window band (north/south high)
const waveTex = txt(2048,256,(x)=>{ x.clearRect(0,0,2048,256); for (const [y,c,a] of [[60,'#2b7fb8',1],[120,'#5cc8e4',1],[180,'#9fe0f0',1]]){ x.strokeStyle=c; x.lineWidth=34; x.beginPath(); for (let i=0;i<=2048;i+=8){ const yy=y+22*Math.sin(i/2048*R*2*6+y); if (i===0) x.moveTo(i,yy); else x.lineTo(i,yy);} x.stroke(); } });
for (const [z,ry] of [[HB.Z1-0.01,R],[HB.Z0+0.01,0]]){ const m=new THREE.Mesh(new THREE.PlaneGeometry(28,2.2), new THREE.MeshStandardMaterial({map:waveTex, transparent:true, roughness:0.8})); m.position.set(0,7.6,z); m.rotation.y=ry; world.add(m); }
{ const m=new THREE.Mesh(new THREE.PlaneGeometry(27,2.2), new THREE.MeshStandardMaterial({map:waveTex, transparent:true, roughness:0.8})); m.position.set(HB.X1-0.01,7.6,-7.5); m.rotation.y=-R/2; world.add(m); }
const pict = (draw)=>txt(256,256,(x)=>{ x.fillStyle='#2b7fb8'; x.beginPath(); x.roundRect(0,0,256,256,30); x.fill(); x.fillStyle='#fff'; x.strokeStyle='#fff'; x.lineWidth=14; x.lineCap='round'; draw(x); });
const P_SWIM = pict(x=>{ x.beginPath(); x.arc(70,110,22,0,7); x.fill(); x.beginPath(); x.moveTo(95,125); x.lineTo(190,105); x.moveTo(110,120); x.lineTo(150,80); x.stroke(); for (let i=0;i<3;i++){ x.beginPath(); for (let k=0;k<=200;k+=10) x.lineTo(28+k, 170+i*26+8*Math.sin(k/14)); x.stroke(); } });
const P_DIVE = pict(x=>{ x.beginPath(); x.arc(150,60,20,0,7); x.fill(); x.beginPath(); x.moveTo(140,80); x.lineTo(110,150); x.lineTo(90,190); x.moveTo(130,100); x.lineTo(170,140); x.stroke(); x.beginPath(); for (let k=0;k<=200;k+=10) x.lineTo(28+k, 215+8*Math.sin(k/14)); x.stroke(); });
for (const [z,t] of [[-2,P_SWIM],[-6,P_DIVE],[2,P_SWIM]]) SG(1.4,1.4,t,HB.X1-0.02,4.4,z,-R/2);
for (const [x,t] of [[-10,P_SWIM],[-3,P_DIVE],[12,P_SWIM]]) SG(1.4,1.4,t,x,4.4,HB.Z0+0.02,0);
// high window band (dark winter sky) on north + south walls
for (const z of [HB.Z0-0.15, HB.Z1+0.15]){ for (let x=-12; x<=12; x+=3){ B(2.4,0.9,0.34,'#18233f',x,6.2,z); } }
HB.HL=HL; HB.EHL=EHL; HB.EH=EH; HB.TW=TW; HB.WATERS=WATERS;
