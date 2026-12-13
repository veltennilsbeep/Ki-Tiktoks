// ================= DIE GONDEL T2/T3: gemeinsame Welt (Basis Teil 1 + Piste, Pistenraupe, Sesselbahn, Mittelstation, Hotelzimmer) =================
// Gelände: Gipfel-Plateau y=0 (x<31), dann Piste nach +x mit Neigung PA; zwei ebene Terrassen für die Sessellift-Stationen.
const PA = 0.27, TPA = Math.tan(PA);
const LS = {X0:88, X1:98, Z0:22.5, Z1:32.5};          // Liftstation oben (Sesselbahn)
const MS = {X0:160, X1:172, Z0:21.5, Z1:33.5};        // Mittelstation
function soft(u){ return u>3 ? u : (u>-3 ? (u+3)*(u+3)/12 : 0); }
function gh0(x){ return -TPA*soft(x-34); }
function pad(x,z,P,bl){ const dx=Math.max(P.X0-x, 0, x-P.X1), dz=Math.max(P.Z0-z, 0, z-P.Z1); const d=Math.hypot(dx,dz); const u=Math.min(Math.max(1-d/bl,0),1); return u*u*(3-2*u); }
LS.Y = gh0((LS.X0+LS.X1)/2); MS.Y = gh0((MS.X0+MS.X1)/2);
function gh(x,z){ let h=gh0(x); const a=pad(x,z,LS,9), b=pad(x,z,MS,9); h = h*(1-a) + LS.Y*a; h = h*(1-b) + MS.Y*b; return h; }
// ================= DIE GONDEL: world (Bergstation, Skihütte, Skiraum) =================
// x: +x = valley side (cable leaves the station there), z: +z = towards the hut (north).
const DOT = txt(64,64,(x)=>{ const g=x.createRadialGradient(32,32,0,32,32,32); g.addColorStop(0,'rgba(255,255,255,1)'); g.addColorStop(0.45,'rgba(255,255,255,0.9)'); g.addColorStop(1,'rgba(255,255,255,0)'); x.fillStyle=g; x.fillRect(0,0,64,64); });
scene.background = new THREE.Color('#2a2f5a');
const GW = {};
const snowT = txt(256,256,(x)=>{ x.fillStyle='#e8eef7'; x.fillRect(0,0,256,256); for (let i=0;i<700;i++){ x.fillStyle=`rgba(${rnd()>0.5?255:200},${rnd()>0.5?255:215},255,${0.25+rnd()*0.5})`; x.fillRect(rnd()*256,rnd()*256,1+rnd()*3,1+rnd()*3); } });
snowT.wrapS=snowT.wrapT=THREE.RepeatWrapping;
function flat(w,d,x,y,z,tex,rep,col='#ffffff',par=world,rough=0.85){ const t=tex.clone(); t.needsUpdate=true; t.wrapS=t.wrapT=THREE.RepeatWrapping; t.repeat.set(w/rep,d/rep);
  const m=new THREE.Mesh(new THREE.PlaneGeometry(w,d),new THREE.MeshStandardMaterial({map:t,color:col,roughness:rough})); m.rotation.x=-R/2; m.position.set(x,y,z); m.receiveShadow=true; par.add(m); return m; }
// ---------- sky dome: dusk gradient ----------
{ const t = txt(16,512,(x)=>{ const g=x.createLinearGradient(0,0,0,512); g.addColorStop(0,'#141a40'); g.addColorStop(0.35,'#3b3f86'); g.addColorStop(0.55,'#9a6aa8'); g.addColorStop(0.68,'#ff9e6a'); g.addColorStop(0.75,'#ffc98a'); g.addColorStop(1,'#ffd9a8'); x.fillStyle=g; x.fillRect(0,0,16,512); });
  const sky = new THREE.Mesh(new THREE.SphereGeometry(400,32,16), new THREE.MeshBasicMaterial({map:t, side:THREE.BackSide, fog:false, depthWrite:false})); sky.position.y=-60; scene.add(sky); GW.sky=sky; }
// ---------- terrain: summit plateau, slope down to the valley (+x), mountain ring ----------
flat(70,70,-4,0,4,snowT,3);
// (slope: see PISTE heightfield below)
// plateau edges fall away on the other sides too
for (const [x,z,w,d,ry] of [[-4,-34,90,30,0],[-4,42,90,30,R],[-40,4,90,30,R/2]]){ const m=new THREE.Mesh(new THREE.PlaneGeometry(w,d),new THREE.MeshStandardMaterial({color:'#dfe7f2',roughness:0.9})); m.position.set(x,-6,z); m.rotation.set(-R/2+0.45,ry,0,'YXZ'); world.add(m); }
// mountain ring
const MTN=[]; for (let i=0;i<34;i++){ const a=i/34*R*2+rnd()*0.1, r=150+rnd()*110; const h=55+rnd()*95, w=60+rnd()*60; if (Math.cos(a)>0.45) continue;
  const g=new THREE.Group(); g.position.set(Math.cos(a)*r, -70, Math.sin(a)*r); world.add(g);
  const m=new THREE.Mesh(new THREE.ConeGeometry(w,h+70,7),toon(['#5b6488','#4f5a80','#646d93'][i%3])); m.position.y=(h+70)/2; m.rotation.y=rnd()*3; g.add(m);
  const cap=new THREE.Mesh(new THREE.ConeGeometry(w*0.42,(h+70)*0.42,7),toon('#f2f4fb')); cap.position.y=(h+70)*0.79+0.5; cap.rotation.y=m.rotation.y; g.add(cap); MTN.push(g); }
// valley lights (village far below in +x)
{ const N=420, pos=new Float32Array(N*3); for (let i=0;i<N;i++){ const x=260+rnd()*140, z=(rnd()-0.5)*(x-150)*1.6; pos[i*3]=x; pos[i*3+1]=gh(x,z)+0.6+rnd()*2; pos[i*3+2]=z; }
  const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.BufferAttribute(pos,3)); const pts=new THREE.Points(g,new THREE.PointsMaterial({map:DOT,transparent:true,depthWrite:false,color:'#ffd18a',size:1.6,sizeAttenuation:true,fog:false})); world.add(pts); }

// ---------- Bergstation ----------
const ST = {X0:-9.5, X1:9.0, Z0:-4.6, Z1:4.6, ROOF:4.7, RAIL:3.75, ZI:-2.0, ZO:1.2, XT:-6.0, RT:1.6, ZC:-0.4};
const conc = txt(256,256,(x)=>{ x.fillStyle='#b9b7b1'; x.fillRect(0,0,256,256); for (let i=0;i<500;i++){ x.fillStyle=`rgba(${rnd()>0.5?80:220},${rnd()>0.5?80:220},${rnd()>0.5?80:220},0.06)`; x.fillRect(rnd()*256,rnd()*256,2+rnd()*5,2+rnd()*5); } x.strokeStyle='rgba(70,70,70,.25)'; x.lineWidth=3; x.strokeRect(0,0,256,256); });
B(ST.X1-ST.X0, 0.5, ST.Z1-ST.Z0, '#9d9a93', (ST.X0+ST.X1)/2, -0.25, 0);
flat(ST.X1-ST.X0, ST.Z1-ST.Z0, (ST.X0+ST.X1)/2, 0.005, 0, conc, 2.0);
// yellow safety lines along the boarding edge + the channel the cabins glide in
for (const z of [ST.ZO+0.95, ST.ZI-0.95]) B(ST.X1-ST.X0-3.5, 0.012, 0.1, '#ffcc2a', (ST.X0+ST.X1)/2+1.8, 0.012, z);
B(ST.X1-ST.X0-4, 0.02, 2.0, '#6d6b66', 1.5, 0.006, ST.ZC);
// roof: steel frame + corrugated roof with snow
const STEEL='#3d4552';
for (let x=ST.X0+0.3; x<=ST.X1; x+=3.1) for (const z of [ST.Z0+0.2, ST.Z1-0.2]){ B(0.25,ST.ROOF,0.25,STEEL,x,ST.ROOF/2,z); }
for (let x=ST.X0+0.3; x<=ST.X1; x+=3.1) B(0.2,0.35,ST.Z1-ST.Z0,STEEL,x,ST.ROOF-0.2,0);
B(ST.X1-ST.X0+1.2,0.18,ST.Z1-ST.Z0+1.4,'#7a8292',(ST.X0+ST.X1)/2,ST.ROOF+0.05,0);
B(ST.X1-ST.X0+1.0,0.35,ST.Z1-ST.Z0+1.2,'#f4f7fc',(ST.X0+ST.X1)/2,ST.ROOF+0.3,0);                 // snow on the roof
for (let i=0;i<8;i++){ const ic=mesh(new THREE.ConeGeometry(0.05,0.35+rnd()*0.3,6),toon('#dbeaff',{roughness:0.1})); ic.rotation.x=R; ic.position.set(ST.X0+1+i*2.2+rnd(),ST.ROOF-0.25,ST.Z1+0.7); world.add(ic); }
// back wall (south) with windows + the signs, west wall closed (bullwheel housing)
B(ST.X1-ST.X0,ST.ROOF,0.25,'#c9c3b5',(ST.X0+ST.X1)/2,ST.ROOF/2,ST.Z0-0.1);
B(0.3,ST.ROOF,ST.Z1-ST.Z0,'#c9c3b5',ST.X0-0.15,ST.ROOF/2,0);
for (let x=ST.X0+2; x<ST.X1-1; x+=3.1){ const w=B(1.8,1.1,0.05,'#2b3550',x,2.6,ST.Z0+0.04); }
// front (north) half wall with a gap (stairs out to the hut)
B(7.6,1.1,0.25,'#c9c3b5',ST.X0+3.8,0.55,ST.Z1+0.1); B(6.4,1.1,0.25,'#c9c3b5',ST.X1-3.2,0.55,ST.Z1+0.1);
B(15.0,0.1,0.32,'#8d8577',ST.X0+7.5,1.12,ST.Z1+0.1);
// signs
const ttl = label('BERGSTATION  ·  2.340 m',{w:2048,h:256,bg:'#b3172c',fg:'#ffffff',font:'900 150px "Inter Display"'});
SG(7.5,0.94,ttl,0,ST.ROOF-0.75,ST.Z0+0.06,0,world,0.35);
const lastTex = txt(1024,512,(x)=>{ x.fillStyle='#14161c'; x.fillRect(0,0,1024,512); x.fillStyle='#ffb43a'; x.font='900 92px "Inter Display"'; x.textAlign='center'; x.fillText('LETZTE TALFAHRT',512,140);
  x.font='900 190px "Liberation Mono"'; x.fillStyle='#ff5a2a'; x.fillText('16:30',512,330); x.fillStyle='#9aa3b5'; x.font='700 52px Inter'; x.fillText('Last descent  ·  jetzt: 16:28',512,440); });
SG(2.6,1.3,lastTex,-2.2,2.7,ST.Z0+0.07,0,world,1.1);
{ const L=new THREE.PointLight('#ffb070',1.4,4,1.8); L.position.set(-2.2,2.6,ST.Z0+0.8); world.add(L); }
// the webcam (clue for later parts): camera on a pole + sign
{ const p=B(0.08,1.4,0.08,STEEL,5.2,3.95,ST.Z0+0.35); const cam=new THREE.Group(); cam.position.set(5.2,4.55,ST.Z0+0.45); world.add(cam);
  RBX(0.26,0.16,0.36,0.03,'#e9edf2',0,0,0.1,{},cam); const lens=mesh(new THREE.CylinderGeometry(0.06,0.06,0.04,14),'#1b1b20'); lens.rotation.x=R/2; lens.position.z=0.3; cam.add(lens); cam.rotation.set(0.35,0.4,0);
  const led=mesh(sph(0.025),EM('#ff2a2a',3)); led.position.set(0.09,0.06,0.28); cam.add(led); GW.camLed=led;
  SG(1.9,0.42,label('●  LIVE-BILD BERGSTATION',{w:1024,h:224,bg:'#1b1b22',fg:'#ff5a4a',font:'900 92px "Inter Display"'}),5.2,3.1,ST.Z0+0.07,0,world,0.6); }
SG(2.4,0.5,label('SKISCHULE ALPENBLICK',{w:1024,h:212,bg:'#ffffff',fg:'#b3172c',font:'900 104px "Inter Display"'}),-6.5,2.2,ST.Z0+0.07,0,world,0.3);
// warm lamps under the roof
const stPL=[]; for (const x of [-5.5,-0.5,4.5]){ const lp=B(1.2,0.06,0.25,EM('#fff1d0',1.4),x,ST.ROOF-0.45,0); const L=new THREE.PointLight('#ffdcae',6,11,1.5); L.position.set(x,ST.ROOF-0.7,0.5); world.add(L); stPL.push(L); }
// bullwheel (turns) at the west end
const bull = new THREE.Group(); bull.position.set(ST.XT,ST.RAIL+0.35,ST.ZC); world.add(bull);
{ const rim=mesh(new THREE.TorusGeometry(ST.RT,0.09,10,48),'#c8202a'); rim.rotation.x=R/2; bull.add(rim); for (let i=0;i<6;i++){ const sp=B(ST.RT*2,0.06,0.06,'#8a8f96',0,0,0,{},bull); sp.rotation.y=i*R/6; }
  const hub=mesh(new THREE.CylinderGeometry(0.25,0.25,0.4,16),'#555'); bull.add(hub); B(0.4,0.9,0.4,STEEL,0,0.6,0,{},bull); }
// rail (U-shaped track the cabins hang from)
function railPt(s){ // s in metres along the loop, 0 = where the incoming line enters the station at x=ST.X1
  const Lin = ST.X1-ST.XT, Larc = R*ST.RT;
  if (s < 0) return [ST.X1 - s, railY(ST.X1 - s), ST.ZI, -R/2];
  if (s < Lin) return [ST.X1 - s, ST.RAIL, ST.ZI, -R/2];
  if (s < Lin+Larc){ const a = (s-Lin)/ST.RT; return [ST.XT - Math.sin(a)*ST.RT, ST.RAIL, ST.ZC - Math.cos(a)*ST.RT, -R/2 - a]; }
  const x = ST.XT + (s-Lin-Larc); return [x, railY(x), ST.ZO, R/2]; }
function railY(x){ return x<=ST.X1 ? ST.RAIL : ST.RAIL - (x-ST.X1)*Math.tan(0.12); }
for (const z of [ST.ZI, ST.ZO]){ const r=B(ST.X1-ST.XT+0.2,0.12,0.12,'#6f747b',(ST.X1+ST.XT)/2,ST.RAIL+0.32,z); }
{ const arc=mesh(new THREE.TorusGeometry(ST.RT,0.06,8,32,R),'#6f747b'); arc.rotation.set(R/2,0,R/2); arc.position.set(ST.XT,ST.RAIL+0.32,ST.ZC); world.add(arc); }
// the haul cable leaves into the valley (two lines down the slope), first tower
for (const z of [ST.ZI, ST.ZO]){ const L=400, a=0.12; const c=mesh(new THREE.CylinderGeometry(0.025,0.025,L,6),'#2a2d33'); c.rotation.z=R/2-a; c.position.set(ST.X1+Math.cos(a)*L/2, ST.RAIL+0.32-Math.sin(a)*L/2, z); world.add(c); }
{ const tw=new THREE.Group(); const x=ST.X1+38; const th=railY(x)+0.3-gh(x,0); tw.position.set(x,gh(x,0),-0.4); world.add(tw); B(0.6,th,0.6,'#8a8f96',0,th/2,0,{},tw); B(0.4,0.4,4.4,'#8a8f96',0,th,0,{},tw); }
for (const x of [ST.X1+110, ST.X1+190]){ const tw=new THREE.Group(); const th=railY(x)+0.3-gh(x,0); tw.position.set(x,gh(x,0),-0.4); world.add(tw); B(0.8,th,0.8,'#8a8f96',0,th/2,0,{},tw); B(0.4,0.4,4.4,'#8a8f96',0,th,0,{},tw); }
// ---------- cabins ----------
const CAB_COLS=['#c8202a','#ffb43a','#2f6fc6','#c8202a','#2fb3a3','#ffb43a','#c8202a','#2f6fc6'];
const winMat = new THREE.MeshStandardMaterial({color:'#2a3550',roughness:0.15,metalness:0.3});
function cabin(col,num){ const g=new THREE.Group(); world.add(g);
  const body=new THREE.Group(); body.position.y=-ST.RAIL; g.add(body);
  RBX(1.55,0.14,1.55,0.06,col,0,0.2,0,{},body);                                    // floor
  RBX(1.55,0.95,0.1,0.04,col,0,0.62,-0.73,{},body);                                 // back
  for (const sx of [-1,1]) RBX(0.1,0.95,1.55,0.04,col,sx*0.73,0.62,0,{},body);     // sides
  for (const sx of [-1,1]) RBX(0.12,1.8,0.1,0.03,col,sx*0.7,1.08,0.73,{},body);    // door posts
  RBX(1.55,0.14,1.55,0.06,col,0,1.98,0,{},body);                                   // roof band
  const top=mesh(new THREE.CylinderGeometry(0.55,0.8,0.25,16),col); top.position.y=2.15; body.add(top);
  for (const [w,d,x,z] of [[1.42,0.04,0,-0.74],[0.04,1.42,-0.74,0],[0.04,1.42,0.74,0]]){ const m=new THREE.Mesh(new THREE.BoxGeometry(w,0.82,d),winMat); m.position.set(x,1.5,z); body.add(m); }
  for (const [x,z] of [[-0.74,-0.74],[0.74,-0.74]]) B(0.07,0.85,0.07,'#e9edf2',x,1.5,z,{},body);
  { const ins=new THREE.PointLight('#fff1d0',0.6,2.2,1.8); ins.position.set(0,1.7,0); body.add(ins); }
  const doors=[]; for (const s of [-1,1]){ const d=new THREE.Group(); body.add(d); B(0.68,1.7,0.04,col,0,1.08,0,{},d); const w=new THREE.Mesh(new THREE.BoxGeometry(0.6,0.75,0.05),winMat); w.position.set(0,1.5,0); d.add(w); d.position.set(s*0.34,0,0.8); doors.push([d,s]); }
  B(1.3,0.1,0.45,'#3a3a40',0,0.55,-0.5,{},body); B(1.3,0.1,0.45,'#3a3a40',0,0.55,0.5,{},body).visible=false;   // bench
  SG(0.36,0.26,label(String(num),{w:256,h:184,bg:'#ffffff',fg:'#1b1b22',font:'900 140px "Inter Display"'}),0.78,0.82,0,R/2,body,0.2);
  // hanger + grip
  const hg=mesh(new THREE.CylinderGeometry(0.045,0.045,1.25,8),'#9aa0a8'); hg.position.set(0,2.9,0); body.add(hg); B(0.5,0.08,0.08,'#9aa0a8',0,2.3,0,{},body); B(0.34,0.22,0.22,'#55595f',0,3.55,0,{},body);
  // ski holders on the back
  for (const s of [-1,1]) B(0.05,1.2,0.08,'#2a2d33',s*0.4,0.9,-0.8,{},body);
  return {g, body, doors}; }
const CABS=[]; for (let i=0;i<10;i++) CABS.push(cabin(CAB_COLS[i%CAB_COLS.length], 41+i));
GW.CABS = CABS;

// ---------- the hut (Skihütte „Gipfelstube“) ----------
const HT = {X0:-7, X1:4, Z0:9, Z1:18, F:0.3, H:3.0};
const wood = txt(256,256,(x)=>{ for (let i=0;i<8;i++){ x.fillStyle=['#8a5a34','#7a4e2c','#93623a','#835532'][i%4]; x.fillRect(0,i*32,256,32); x.fillStyle='rgba(40,20,10,.35)'; x.fillRect(0,i*32+29,256,3); for (let k=0;k<6;k++){ x.fillStyle='rgba(60,30,15,.18)'; x.fillRect(rnd()*256,i*32+rnd()*28,30+rnd()*60,2); } } });
const plank = txt(256,256,(x)=>{ for (let i=0;i<8;i++){ x.fillStyle=['#a8754a','#9a6a42','#b07c50'][i%3]; x.fillRect(i*32,0,32,256); x.fillStyle='rgba(40,20,10,.35)'; x.fillRect(i*32+30,0,2,256); } });
function woodWallX(z,x0,x1,holes=[],y0=HT.F,h=HT.H){ let cur=x0; holes.sort((a,b)=>a[0]-b[0]);
  const seg=(a,b,yb,hh)=>{ const m=new THREE.Mesh(new THREE.BoxGeometry(b-a,hh,0.22),new THREE.MeshStandardMaterial({map:(()=>{const t=wood.clone(); t.needsUpdate=true; t.wrapS=t.wrapT=THREE.RepeatWrapping; t.repeat.set((b-a)/2,hh/2); return t;})(),roughness:0.85})); m.position.set((a+b)/2,yb+hh/2,z); m.castShadow=m.receiveShadow=true; world.add(m); };
  for (const [a,b,bot,top] of holes){ if (a>cur) seg(cur,a,y0,h); if (bot>0) seg(a,b,y0,bot); seg(a,b,y0+top,h-top); cur=b; } if (cur<x1) seg(cur,x1,y0,h); }
function woodWallZ(x,z0,z1,holes=[],y0=HT.F,h=HT.H){ let cur=z0; holes.sort((a,b)=>a[0]-b[0]);
  const seg=(a,b,yb,hh)=>{ const m=new THREE.Mesh(new THREE.BoxGeometry(0.22,hh,b-a),new THREE.MeshStandardMaterial({map:(()=>{const t=wood.clone(); t.needsUpdate=true; t.wrapS=t.wrapT=THREE.RepeatWrapping; t.repeat.set((b-a)/2,hh/2); return t;})(),roughness:0.85})); m.position.set(x,yb+hh/2,(a+b)/2); m.castShadow=m.receiveShadow=true; world.add(m); };
  for (const [a,b,bot,top] of holes){ if (a>cur) seg(cur,a,y0,h); if (bot>0) seg(a,b,y0,bot); seg(a,b,y0+top,h-top); cur=b; } if (cur<z1) seg(cur,z1,y0,h); }
B(HT.X1-HT.X0+6.4,0.3,HT.Z1-HT.Z0,'#6b5a4a',(HT.X0+HT.X1)/2+3.2,0.15,(HT.Z0+HT.Z1)/2);       // base (hut + ski room)
flat(HT.X1-HT.X0,HT.Z1-HT.Z0,(HT.X0+HT.X1)/2,HT.F+0.005,(HT.Z0+HT.Z1)/2,plank,1.6,'#ffffff');
// walls: south with the entrance door + windows, north with the big panorama window, west with the fireplace, east with the ski room door
woodWallX(HT.Z0,HT.X0,HT.X1,[[-2.2,-1.1,0,2.15],[-6.0,-4.4,1.0,2.2],[0.5,2.4,1.0,2.2]]);
woodWallX(HT.Z1,HT.X0,HT.X1+6.4,[[-5.5,-1.0,0.9,2.5],[0.0,3.0,0.9,2.5],[6.0,8.6,1.1,2.3]]);
woodWallZ(HT.X0,HT.Z0,HT.Z1,[]);
woodWallZ(HT.X1,HT.Z0,HT.Z1,[[14.4,15.5,0,2.15]]);
// roof (gable) with snow
{ for (const s of [-1,1]){ const r=B(HT.X1-HT.X0+6.4+1.0,0.2,(HT.Z1-HT.Z0)/2/Math.cos(0.5)+0.6,'#5a3a24',(HT.X0+HT.X1)/2+3.2,HT.F+HT.H+1.15,(HT.Z0+HT.Z1)/2+s*(HT.Z1-HT.Z0)/4); r.rotation.x=s*0.5;
    const sn=B(HT.X1-HT.X0+6.4+1.0,0.25,(HT.Z1-HT.Z0)/2/Math.cos(0.5)+0.6,'#f4f7fc',(HT.X0+HT.X1)/2+3.2,HT.F+HT.H+1.38,(HT.Z0+HT.Z1)/2+s*(HT.Z1-HT.Z0)/4); sn.rotation.x=s*0.5; }
  for (const x of [HT.X0, HT.X1+6.4]){ const tri=new THREE.Shape(); tri.moveTo(-(HT.Z1-HT.Z0)/2,0); tri.lineTo((HT.Z1-HT.Z0)/2,0); tri.lineTo(0,2.3); const m=new THREE.Mesh(new THREE.ShapeGeometry(tri),toon('#7a4e2c',{side:THREE.DoubleSide})); m.rotation.y=R/2; m.position.set(x,HT.F+HT.H,(HT.Z0+HT.Z1)/2); world.add(m); } }
B(HT.X1-HT.X0+6.4,0.12,HT.Z1-HT.Z0,'#5a3a24',(HT.X0+HT.X1)/2+3.2,HT.F+HT.H+0.06,(HT.Z0+HT.Z1)/2);  // ceiling
for (let x=HT.X0+0.8;x<HT.X1+6.2;x+=1.6) B(0.2,0.22,HT.Z1-HT.Z0,'#4a2e1c',x,HT.F+HT.H-0.1,(HT.Z0+HT.Z1)/2);
// panorama window glass (north) + entrance door leaf (open inwards later)
for (const [a,b,bo,to] of [[-5.5,-1.0,0.9,2.5],[0.0,3.0,0.9,2.5],[6.0,8.6,1.1,2.3]]){ glass(b-a,to-bo,0.04,(a+b)/2,HT.F+(bo+to)/2,HT.Z1); B(b-a,0.08,0.3,'#4a2e1c',(a+b)/2,HT.F+bo-0.04,HT.Z1-0.1); }
for (const [a,b] of [[-6.0,-4.4],[0.5,2.4]]) glass(b-a,1.2,0.04,(a+b)/2,HT.F+1.6,HT.Z0);
const hutDoor = new THREE.Group(); hutDoor.position.set(-2.2,HT.F,HT.Z0); world.add(hutDoor);
{ B(1.1,2.12,0.07,'#5a3a24',0.55,1.06,0,{},hutDoor); B(0.08,0.3,0.06,'#c9a46a',0.95,1.0,0.06,{},hutDoor); B(0.6,0.35,0.06,'#2b3550',0.55,1.6,0.04,{},hutDoor); }
GW.hutDoor = hutDoor;
SG(2.4,0.55,label('GIPFELSTUBE',{w:1024,h:236,bg:'#5a3a24',fg:'#ffe9b0',font:'900 150px "Inter Display"'}),-1.65,HT.F+2.5,HT.Z0-0.13,R,world,0.4);
// fireplace (west wall) with fire
{ const fx=HT.X0+0.45, fz=13.2; B(0.7,1.6,1.8,'#8d8577',fx,HT.F+0.8,fz); B(0.75,0.15,2.1,'#6f6a62',fx+0.05,HT.F+1.65,fz); B(0.5,1.4,1.0,'#7a756c',fx-0.1,HT.F+2.4,fz);
  B(0.45,0.9,1.1,'#1b1612',fx+0.15,HT.F+0.55,fz); const logs=[]; for (let i=0;i<3;i++){ const l=mesh(new THREE.CylinderGeometry(0.07,0.07,0.8,8),'#4a2e1c'); l.rotation.set(0,i*0.6,R/2); l.position.set(fx+0.25,HT.F+0.15+i*0.06,fz-0.1+i*0.1); world.add(l); }
  const fl=[]; for (let i=0;i<5;i++){ const f=mesh(new THREE.ConeGeometry(0.12+0.04*(i%2),0.5,8),EM(i%2?'#ffb43a':'#ff6a2a',2.6)); f.position.set(fx+0.25,HT.F+0.4,fz-0.3+i*0.15); world.add(f); fl.push(f); }
  const L=new THREE.PointLight('#ff9a4a',5,9,1.6); L.position.set(fx+0.9,HT.F+0.9,fz); world.add(L); GW.fire={L,fl};
  // antlers above the fireplace
  const ant=new THREE.Group(); ant.position.set(HT.X0+0.15,HT.F+2.35,fz); world.add(ant); RBX(0.06,0.4,0.3,0.03,'#5a3a24',0,0,0,{},ant);
  for (const s of [-1,1]) for (let k=0;k<3;k++){ const b=mesh(cap(0.02,0.22),'#e9e1cf'); b.position.set(0.12,0.12+k*0.1,s*(0.12+k*0.06)); b.rotation.set(s*0.6,0,-0.4); ant.add(b); } }
UPD.push(t=>{ GW.fire.fl.forEach((f,i)=>{ const k=1+0.25*Math.sin(t*(9+i*2.1)+i)+0.15*Math.sin(t*17+i*3); f.scale.set(1,k,1); }); GW.fire.L.intensity = 5*(0.85+0.15*Math.sin(t*13)*Math.sin(t*7.3)); });
// bar counter (east part, along z) with taps, shelves, bottles
{ const bx=1.9; B(0.7,1.05,3.2,'#7a4e2c',bx,HT.F+0.53,11.2); B(0.85,0.07,3.4,'#5a3a24',bx,HT.F+1.08,11.2);
  for (let i=0;i<3;i++){ const tp=mesh(new THREE.CylinderGeometry(0.025,0.025,0.35,8),'#c9ccd2'); tp.position.set(bx-0.1,HT.F+1.28,10.6+i*0.25); world.add(tp); }
  for (let j=0;j<2;j++){ B(0.3,0.05,3.2,'#5a3a24',HT.X1-0.2,HT.F+1.5+j*0.55,11.2); for (let i=0;i<9;i++){ const c=['#2f6b3a','#7a2638','#d1a44a','#3a5a8a'][(i+j)%4]; const b=mesh(new THREE.CylinderGeometry(0.035,0.04,0.26,8),toon(c,{roughness:0.2})); b.position.set(HT.X1-0.22,HT.F+1.66+j*0.55,9.85+i*0.34); world.add(b); } }
  SG(1.2,0.3,label('Gipfel-Glühwein 4,50',{w:1024,h:256,bg:'#2a1a10',fg:'#ffe9b0',font:'800 110px Inter'}),HT.X1-0.13,HT.F+2.55,11.2,-R/2,world,0.4); }
// tables with chairs upside down on them
const TBL=[]; for (const [x,z] of [[-4.6,11.0],[-4.6,15.8],[-1.6,11.0],[-1.6,15.8],[-3.1,13.4]]){ const g=new THREE.Group(); g.position.set(x,HT.F,z); world.add(g);
  B(1.2,0.06,0.8,'#9a6a42',0,0.76,0,{},g); for (const [a,b] of [[-0.5,-0.32],[0.5,-0.32],[-0.5,0.32],[0.5,0.32]]) B(0.06,0.74,0.06,'#7a4e2c',a,0.37,b,{},g);
  for (const s of [-1,1]){ const c=new THREE.Group(); c.position.set(0.3*s,0.79,0); c.rotation.x=R; g.add(c); B(0.42,0.05,0.42,'#7a4e2c',0,0,0,{},c); for (const [a,b] of [[-0.18,-0.18],[0.18,-0.18],[-0.18,0.18],[0.18,0.18]]) B(0.04,0.45,0.04,'#7a4e2c',a,0.24,b,{},c); B(0.42,0.45,0.04,'#7a4e2c',0,-0.22,-0.19,{},c); }
  TBL.push(g); }
// red-checked curtains, lamps, wet floor rag
const hutPL=[]; for (const [x,z] of [[-3.5,11.5],[-3.5,15.5],[1.0,12.0]]){ const sh=mesh(new THREE.ConeGeometry(0.3,0.25,16,1,true),toon('#2a1a10',{side:THREE.DoubleSide})); sh.position.set(x,HT.F+2.55,z); world.add(sh); const bb=mesh(sph(0.07),EM('#ffe2a8',2.4)); bb.position.set(x,HT.F+2.45,z); world.add(bb);
  const L=new THREE.PointLight('#ffcf8a',4,8,1.6); L.position.set(x,HT.F+2.3,z); world.add(L); hutPL.push(L); }
// ski room door (east wall), sign
const skiDoor = new THREE.Group(); skiDoor.position.set(HT.X1,HT.F,14.4); world.add(skiDoor);
{ B(0.06,2.12,1.1,'#6b4a2e',0,1.06,0.55,{},skiDoor); B(0.06,0.28,0.06,'#c9a46a',0.05,1.0,0.95,{},skiDoor); }
GW.skiDoor = skiDoor;
SG(0.9,0.28,label('SKIRAUM',{w:768,h:240,bg:'#ffffff',fg:'#1b1b22',font:'900 140px "Inter Display"'}),HT.X1-0.13,HT.F+2.4,14.95,-R/2,world,0.3);
// ---------- ski room (x 4..10.4) ----------
const SK = {X0:HT.X1, X1:HT.X1+6.4, Z0:HT.Z0, Z1:HT.Z1};
flat(SK.X1-SK.X0,SK.Z1-SK.Z0,(SK.X0+SK.X1)/2,HT.F+0.006,(SK.Z0+SK.Z1)/2,txt(128,128,(x)=>{ x.fillStyle='#4a4f57'; x.fillRect(0,0,128,128); x.fillStyle='#41454c'; for (let i=0;i<8;i++) x.fillRect(0,i*16,128,3); }),1.2,'#ffffff');
woodWallX(SK.Z0,SK.X0,SK.X1,[]);
woodWallZ(SK.X1,SK.Z0,SK.Z1,[[9.6,10.8,0,2.15]]);
// emergency exit (back left = east wall, south end)
const exitDoor = new THREE.Group(); exitDoor.position.set(SK.X1-0.06,HT.F,9.65); world.add(exitDoor); B(0.08,2.1,1.1,'#5a6470',0,1.05,0.55,{},exitDoor); B(0.06,0.06,0.8,'#c9302c',-0.07,1.0,0.55,{},exitDoor); B(0.06,0.06,0.8,'#c9302c',0.07,1.0,0.55,{},exitDoor); GW.exitDoor=exitDoor;
SG(0.62,0.24,label('NOTAUSGANG',{w:768,h:300,bg:'#1aa64a',fg:'#ffffff',font:'900 104px "Inter Display"'}),SK.X1-0.14,HT.F+2.4,10.2,-R/2,world,1.6);
{ const L=new THREE.PointLight('#5dff8a',1.4,3.5,1.8); L.position.set(SK.X1-0.6,HT.F+2.3,10.2); world.add(L); }
// ski racks (rows along x) with skis + poles, boot dryers, helmets
const SKICOL=['#c8202a','#2f6fc6','#ffb43a','#1b1b22','#2fb3a3','#e9edf2','#7a4ca0'];
function rack(z, x0, x1, face){ const g=new THREE.Group(); world.add(g); B(x1-x0,0.06,0.1,'#6f747b',(x0+x1)/2,HT.F+1.3,z,{},g); B(x1-x0,0.06,0.1,'#6f747b',(x0+x1)/2,HT.F+0.35,z,{},g);
  for (const x of [x0,x1]) B(0.06,1.5,0.4,'#6f747b',x,HT.F+0.75,z,{},g);
  let k=0; for (let x=x0+0.12; x<x1-0.1; x+=0.13){ const c=SKICOL[(k*3+Math.round(z*7))%SKICOL.length]; const s=B(0.075,1.65,0.03,c,x,HT.F+0.84,z+face*0.07,{},g); s.rotation.x=face*0.08; const tip=mesh(new THREE.CylinderGeometry(0.035,0.035,0.03,10),c); tip.rotation.x=R/2; tip.position.set(x,HT.F+1.67,z+face*0.13); g.add(tip); k++; }
  return g; }
rack(11.3, 4.8, 9.6, 1); rack(12.9, 4.8, 7.6, -1); rack(13.1, 4.8, 7.6, 1);
for (let i=0;i<6;i++){ const x=5.0+i*0.75; B(0.5,0.7,0.35,'#8a8f96',x,HT.F+0.35,17.6); for (const s of [-1,1]){ const bt=RBX(0.14,0.28,0.3,0.05,SKICOL[(i+s+7)%7],x+s*0.12,HT.F+0.84,17.6,{},world); } }
for (let i=0;i<8;i++){ const h=mesh(new THREE.SphereGeometry(0.15,14,10,0,R*2,0,R/2),SKICOL[i%7]); h.position.set(5.0+i*0.55,HT.F+1.95,17.8); world.add(h); B(0.5,0.04,0.3,'#5a3a24',5.0+i*0.55,HT.F+1.93,17.8); }
// east wall: rental skis leaning on the wall, a pole bin, Pistenplan + Skiverleih signs, glove shelf
{ let k=0; for (let z=14.1; z<17.0; z+=0.15){ const c=SKICOL[(k*5+2)%SKICOL.length]; const s=B(0.03,1.62,0.075,c,SK.X1-0.3,HT.F+0.81,z); s.rotation.z=-0.12;
    const tip=mesh(new THREE.CylinderGeometry(0.035,0.035,0.03,10),c); tip.rotation.z=R/2; tip.position.set(SK.X1-0.2,HT.F+1.62,z); world.add(tip); k++; }
  B(0.08,0.06,3.0,'#6f747b',SK.X1-0.12,HT.F+1.45,15.55); B(0.08,0.06,3.0,'#6f747b',SK.X1-0.12,HT.F+0.2,15.55);
  SG(1.3,0.62,label('PISTENPLAN',{w:768,h:368,bg:'#f4f1e8',fg:'#1f3d6b',font:'900 92px "Inter Display"'}),SK.X1-0.06,HT.F+2.35,15.9,-R/2,world,0.5);
  SG(1.0,0.26,label('SKIVERLEIH',{w:768,h:200,bg:'#c8202a',fg:'#ffffff',font:'900 120px "Inter Display"'}),SK.X1-0.06,HT.F+2.35,14.4,-R/2,world,0.5);
  B(0.3,0.04,1.6,'#5a3a24',SK.X1-0.17,HT.F+2.0,12.75);
  for (let i=0;i<6;i++){ const g=RBX(0.18,0.08,0.13,0.03,SKICOL[(i*2+1)%7],SK.X1-0.2,HT.F+2.07,12.1+i*0.26,{},world); }
  // pole bin in the middle of the room
  const bin=mesh(new THREE.CylinderGeometry(0.28,0.25,0.6,16,1,true),'#6f747b',{side:THREE.DoubleSide}); bin.position.set(8.6,HT.F+0.3,14.9); world.add(bin);
  for (let i=0;i<14;i++){ const a=i*2.4, r=0.05+0.15*((i*37)%10)/10; const pl=mesh(new THREE.CylinderGeometry(0.012,0.012,1.25,6),SKICOL[i%7]); pl.position.set(8.6+r*Math.cos(a),HT.F+0.65,14.9+r*Math.sin(a)); pl.rotation.set(0.12*Math.sin(a),0,0.12*Math.cos(a)); world.add(pl); }
  // bench along the south wall rack side
  B(2.2,0.08,0.4,'#7a5636',7.6,HT.F+0.45,16.95); for (const x of [6.7,8.5]) B(0.08,0.42,0.34,'#5a3a24',x,HT.F+0.21,16.95);
  for (const [x,c] of [[7.0,'#2f6fc6'],[8.1,'#c8202a']]) RBX(0.42,0.3,0.26,0.06,c,x,HT.F+0.64,16.95,{},world);   // backpacks
}
const skPL=[]; for (const [x,z] of [[6.0,12.0],[8.4,15.5]]){ const tb=B(1.0,0.05,0.12,EM('#e8f4ff',1.5),x,HT.F+HT.H-0.05,z); const L=new THREE.PointLight('#dfeeff',2.4,6,1.7); L.position.set(x,HT.F+HT.H-0.3,z); world.add(L); skPL.push(L); }
// outside: snowmobile behind the ski room (part 2), path from the station to the hut, piles, fence, ski stand
// (snowmobile: see SCHNEEMOBIL below)
for (let i=0;i<14;i++){ const h=mesh(sph(0.6+rnd()*0.8),'#f2f5fa'); h.scale.y=0.35; h.position.set(-12+rnd()*30, 0.0, 6+rnd()*16); if (h.position.x>HT.X0-1 && h.position.x<SK.X1+1 && h.position.z>HT.Z0-1 && h.position.z<HT.Z1+1) continue; if (h.position.x>SK.X1-1 && h.position.z>8 && h.position.z<21) continue;   /* Weg von Schneemobil + Toni frei */ world.add(h); }
for (let i=0;i<9;i++){ const x=-9+i*1.6; B(0.1,1.0,0.1,'#5a3a24',x,0.5,21.5); } B(14,0.08,0.06,'#5a3a24',-2.6,0.8,21.5);
{ const st=new THREE.Group(); st.position.set(-5.2,0,6.6); world.add(st); B(2.4,0.08,0.08,'#5a3a24',0,1.0,0,{},st); for (const x of [-1.1,1.1]) B(0.08,1.0,0.08,'#5a3a24',x,0.5,0,{},st); for (let i=0;i<7;i++){ const s=B(0.075,1.7,0.03,SKICOL[i%7],-0.9+i*0.3,0.85,0.06,{},st); s.rotation.x=-0.15; } }
// a few wooden steps from the platform down to the snow (north gap)
for (let i=0;i<3;i++) B(1.6,0.12,0.45,'#8d8577',-1.2,-0.06-i*0.0,ST.Z1+0.4+i*0.45);
// ---------- snowfall (wraps around the camera, so it is there everywhere) ----------
{ const N=1400, base=[]; for (let i=0;i<N;i++) base.push([rnd()*44, rnd()*14, rnd()*44, rnd()*6.28, 0.4+rnd()*0.5]);
  const geo=new THREE.BufferGeometry(); const arr=new Float32Array(N*3); geo.setAttribute('position',new THREE.BufferAttribute(arr,3));
  const pts=new THREE.Points(geo,new THREE.PointsMaterial({map:DOT,color:'#ffffff',size:0.03,transparent:true,opacity:0.85,depthWrite:false})); pts.frustumCulled=false; world.add(pts); GW.snow=pts;
  const wrap=(v,c,L)=> c - L/2 + (((v - c + L/2) % L) + L) % L;
  UPD.push(t=>{ const cx=camera.position.x, cy=camera.position.y, cz=camera.position.z; const wx=t*0.25+(GW.wind||0)*t;
    for (let i=0;i<N;i++){ const [x,y,z,ph,v]=base[i]; arr[i*3]=wrap(x+Math.sin(t*0.7+ph)*0.3+wx,cx,44); arr[i*3+1]=wrap(y-t*0.8*v,cy,14); arr[i*3+2]=wrap(z+Math.cos(t*0.5+ph)*0.2,cz,44); } geo.attributes.position.needsUpdate=true; }); }
GW.ST=ST; GW.HT=HT; GW.SK=SK;
