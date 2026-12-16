// ================= DAS HALLENBAD TEIL 2: extra world (Technikraum under the deck, stairwell, police outside, underwater look) =================
// Technikraum x 12.2..19, z -19..-11, floor -3.6, behind the underwater window (x 12, z -15.8..-12.2, y -3.4..-1.1)
const TR = {x0:12.2, x1:19.0, z0:-19.0, z1:-11.0, y0:-3.6, y1:-0.45};
// 1) the pool's east wall gets a real hole for the window (so you can see through it from both sides)
{ const del=[]; world.traverse(o=>{ if (o.isMesh && o.geometry && o.geometry.type==='BoxGeometry'){ const p=o.geometry.parameters;
    if (Math.abs(p.width-0.2)<1e-3 && Math.abs(p.height-HB.TP.d)<1e-3 && Math.abs(p.depth-(HB.TP.z1-HB.TP.z0))<1e-3 && Math.abs(o.position.x-(HB.TP.x1+0.1))<1e-3) del.push(o); } });
  del.forEach(o=>o.parent.remove(o));
  const U=HB.UWF, X=HB.TP.x1+0.1, D=HB.TP.d, wm=(l,h)=>tiled(1,1,'#cdeef5','#a6d8e4',[l/2,h/2]);
  TB(0.2,D,U.z0-HB.TP.z0,wm(U.z0-HB.TP.z0,D),X,-D/2,(HB.TP.z0+U.z0)/2); TB(0.2,D,HB.TP.z1-U.z1,wm(HB.TP.z1-U.z1,D),X,-D/2,(U.z1+HB.TP.z1)/2);
  TB(0.2,U.y0+D,U.z1-U.z0,wm(U.z1-U.z0,0.6),X,(-D+U.y0)/2,(U.z0+U.z1)/2); TB(0.2,-U.y1,U.z1-U.z0,wm(U.z1-U.z0,1),X,U.y1/2,(U.z0+U.z1)/2);
  HB.uwf.material.side = THREE.DoubleSide; HB.uwfMat.opacity = 0.28; HB.uwfMat.emissiveIntensity = 0.25; HB.uwf.layers.set(1);
  HB.uwShadow.visible = false; }
// 2) the room: concrete, pipes, pumps, chlorine canisters, desk with 3 monitors, red button, warning beacon
const MCON = tiled(1,1,'#b9bcb8','#a4a8a4',[3,2]);
TB(TR.x1-TR.x0+0.4,0.2,TR.z1-TR.z0+0.4,tiled(1,1,'#8f9490','#7d827e',[5,5]),(TR.x0+TR.x1)/2,TR.y0-0.1,(TR.z0+TR.z1)/2);
TB(TR.x1-TR.x0+0.4,TR.y1-TR.y0,0.2,MCON,(TR.x0+TR.x1)/2,(TR.y0+TR.y1)/2,TR.z0-0.1); TB(TR.x1-TR.x0+0.4,TR.y1-TR.y0,0.2,MCON,(TR.x0+TR.x1)/2,(TR.y0+TR.y1)/2,TR.z1+0.1);
TB(0.2,TR.y1-TR.y0,TR.z1-TR.z0,MCON,TR.x1+0.1,(TR.y0+TR.y1)/2,(TR.z0+TR.z1)/2);
// ceiling with the stair hole (x 14.2..15.7, z -18.3..-13.1)
const SW = {x0:14.2, x1:15.7, z0:-18.3, z1:-13.1};
for (const [a,b,c,d] of [[TR.x0,SW.x0,TR.z0,TR.z1],[SW.x1,TR.x1,TR.z0,TR.z1],[SW.x0,SW.x1,TR.z0,SW.z0],[SW.x0,SW.x1,SW.z1,TR.z1]]) TB(b-a,0.12,d-c,toon('#9a9d99'),(a+b)/2,TR.y1+0.06,(c+d)/2);
// stairwell above ground (behind the Technik door): landing at deck level, walls up to 2.6, roof
TB(SW.x1-SW.x0,0.3,1.5,tiled(1,1,'#8f9490','#7d827e',[1,1]),(SW.x0+SW.x1)/2,-0.15,-17.55);
TB(0.15,3.2,SW.z1-SW.z0,MCON,SW.x1+0.08,1.1,(SW.z0+SW.z1)/2); TB(SW.x1-SW.x0+0.3,3.2,0.15,MCON,(SW.x0+SW.x1)/2,1.1,SW.z0-0.08); TB(SW.x1-SW.x0+0.3,3.2,0.15,MCON,(SW.x0+SW.x1)/2,1.1,SW.z1+0.08);
TB(SW.x1-SW.x0+0.3,0.15,SW.z1-SW.z0+0.3,toon('#9a9d99'),(SW.x0+SW.x1)/2,2.7,(SW.z0+SW.z1)/2);
{ const l=mesh(new THREE.BoxGeometry(0.5,0.05,0.2),EM('#fff3dc',1.6)); l.position.set(14.95,2.6,-17.4); world.add(l); const L=new THREE.PointLight('#fff1dc',3,6,1.6); L.position.set(14.95,2.3,-17.2); world.add(L); }
// steel stairs: 18 steps down towards +z (z -16.8 .. -13.2), railing on the east side
for (let i=0;i<18;i++){ const z=-16.8+i*0.2+0.1, y=-(i+1)*0.2; B(1.3,0.05,0.22,'#6d747b',14.95,y,z,{metalness:0.5,roughness:0.5}); }
for (const x of [14.32,15.58]){ const s=B(0.05,0.2,5.2,'#5a6067',x,-1.8,-15.0); s.rotation.x=-Math.atan2(3.6,3.6); }
{ const c=new THREE.CatmullRomCurve3([v3w(15.62,0.95,-16.8),v3w(15.62,-2.65,-13.2),v3w(15.62,-2.65,-12.8)]); world.add(mesh(new THREE.TubeGeometry(c,24,0.025,8),'#e0b12a')); }
// pipes along the walls (blue = clean water, green = return), valves
const PIPE = (pts,r,col)=>{ const c=new THREE.CatmullRomCurve3(pts.map(p=>v3w(...p)),false,'catmullrom',0.02); const m=mesh(new THREE.TubeGeometry(c,64,r,12),col,{metalness:0.4,roughness:0.4}); world.add(m); return m; };
PIPE([[12.5,-3.6,-12.3],[12.5,-0.6,-12.3]],0.07,'#2b7fb8');                                   // Kaya's pipe (vertical, next to the window)
PIPE([[12.5,-0.75,-18.8],[12.5,-0.75,-16.2],[18.8,-0.75,-16.2]],0.09,'#2b7fb8');
PIPE([[18.8,-1.05,-18.8],[18.8,-1.05,-11.4],[12.5,-1.05,-11.4]],0.08,'#3f8f5a');
PIPE([[16.2,-3.6,-18.6],[16.2,-1.4,-18.6],[16.2,-1.4,-16.4],[16.2,-0.8,-16.3]],0.06,'#c9cfd4');
for (const [x,z] of [[16.6,-18.2],[18.2,-18.2]]){ const g=new THREE.Group(); g.position.set(x,TR.y0,z); world.add(g);       // pumps
  const body=mesh(new THREE.CylinderGeometry(0.34,0.34,0.8,24),'#2b6fb0',{metalness:0.3,roughness:0.5}); body.rotation.z=R/2; body.position.y=0.45; g.add(body);
  const mot=mesh(new THREE.CylinderGeometry(0.26,0.26,0.5,20),'#5a6067',{metalness:0.4}); mot.rotation.z=R/2; mot.position.set(0.6,0.45,0); g.add(mot); B(1.4,0.1,0.6,'#3a3f45',0.3,0.05,0,{},g);
  const tank=mesh(new THREE.CylinderGeometry(0.4,0.4,1.8,24),'#d9dcdf',{metalness:0.3}); tank.position.set(0,0.9,-0.0); tank.position.set(-0.2,0.9,0.0); tank.visible=false; g.add(tank); }
{ const f=mesh(new THREE.CylinderGeometry(0.55,0.55,2.2,28),'#d9dcdf',{metalness:0.3,roughness:0.4}); f.position.set(18.3,TR.y0+1.1,-14.4); world.add(f);           // sand filter
  SG(0.7,0.25,label('FILTER 1',{w:512,h:180,bg:'#2b7fb8',fg:'#fff',font:'900 110px "Inter Display"'}),18.3,TR.y0+1.5,-13.84,0); }
for (let i=0;i<5;i++){ const c=RBX(0.34,0.5,0.28,0.04,['#e8e04a','#f2f2ee','#e8e04a','#4ab0e8','#f2f2ee'][i],17.0+i*0.38,TR.y0+0.25,-11.4); }      // canisters
SG(0.9,0.3,label('CHLOR',{w:512,h:170,bg:'#e8e04a',fg:'#1b1b22',font:'900 120px "Inter Display"'}),17.8,TR.y0+0.85,-11.2,R);
// desk along the north wall with 3 monitors; the red emergency button
const DESK = {x0:12.4, x1:15.0, z:-11.42};
RBX(DESK.x1-DESK.x0,0.06,0.62,0.02,'#c9ccd2',(DESK.x0+DESK.x1)/2,TR.y0+0.8,DESK.z,{metalness:0.2});
for (const x of [DESK.x0+0.1,DESK.x1-0.1]) B(0.05,0.8,0.55,'#5a6067',x,TR.y0+0.4,DESK.z);
const MON = []; for (let i=0;i<3;i++){ const x=12.95+i*0.8; const g=new THREE.Group(); g.position.set(x,TR.y0+1.18,-11.3); world.add(g);
  RBX(0.66,0.4,0.05,0.015,'#1b1b22',0,0,0,{},g); const scr=new THREE.Mesh(new THREE.PlaneGeometry(0.61,0.35), new THREE.MeshBasicMaterial({color:'#ffffff', toneMapped:false})); scr.position.z=-0.027; scr.rotation.y=R; g.add(scr);
  B(0.05,0.3,0.05,'#2a2d33',0,-0.3,0.02,{},g); MON.push(scr); }
const camTex = (n, draw)=> canvasTex(480,270,(x,w,h)=>{ const gr=x.createLinearGradient(0,0,0,h); gr.addColorStop(0,'#2c4c66'); gr.addColorStop(1,'#132433'); x.fillStyle=gr; x.fillRect(0,0,w,h); draw && draw(x,w,h);
  x.fillStyle='rgba(0,0,0,.5)'; x.fillRect(0,0,w,30); x.fillStyle='#fff'; x.font='700 18px monospace'; x.fillText(n,10,21); x.fillStyle='#ff3b30'; x.beginPath(); x.arc(w-18,15,6,0,7); x.fill(); });
const MONTEX = [camTex('CAM 1  HALLE',(x,w,h)=>{ x.fillStyle='#5cc8e4'; x.fillRect(40,150,400,90); x.strokeStyle='#e9f0f1'; x.lineWidth=6; x.strokeRect(40,150,400,90); for (let i=1;i<5;i++){ x.fillStyle='#d0242a'; x.fillRect(40+i*80,150,3,90); } x.fillStyle='#c69a6a'; x.fillRect(0,30,w,22); }),
  camTex('CAM 2  EINGANG'), camTex('CAM 3  DUSCHEN',(x,w,h)=>{ x.fillStyle='#d9e6ea'; x.fillRect(0,30,w,h-30); x.fillStyle='#2b7fb8'; x.fillRect(0,130,w,10); x.fillStyle='#2b7fb8'; x.fillRect(300,80,120,80); })];
MON.forEach((m,i)=>{ m.material.map = MONTEX[i]; });
const BTN = new THREE.Group(); BTN.position.set(14.55,TR.y0+0.83,-11.62); world.add(BTN);
RBX(0.22,0.06,0.22,0.02,'#e8c21a',0,0,0,{},BTN); const btnCap = mesh(new THREE.CylinderGeometry(0.07,0.075,0.05,24),EM('#e0241a',0.6)); btnCap.position.y=0.05; BTN.add(btnCap);
{ const lb=SG(0.34,0.07,label('NOTVERRIEGELUNG',{w:768,h:150,bg:'#e8c21a',fg:'#1b1b22',font:'900 78px "Inter Display"'}),14.55,TR.y0+0.835,-11.84,0); lb.rotation.set(-R/2,0,R); }
const BEACON = new THREE.Group(); BEACON.position.set(13.6,TR.y1-0.25,-11.2); world.add(BEACON);
const beaconDome = mesh(new THREE.CylinderGeometry(0.09,0.11,0.16,20),EM('#ff8a1a',0.3)); BEACON.add(beaconDome);
const beaconL = new THREE.SpotLight('#ff7a1a',0,12,0.5,0.5,1.4); BEACON.add(beaconL); BEACON.add(beaconL.target);
const TRL = new THREE.PointLight('#d8e6ff',4,10,1.6); TRL.position.set(15.5,TR.y1-0.4,-14.5); world.add(TRL);
for (const [x,z] of [[13.4,-14.5],[17.2,-14.5],[17.2,-17.6]]){ const l=mesh(new THREE.BoxGeometry(1.0,0.05,0.18),EM('#f2f6ff',1.2)); l.position.set(x,TR.y1-0.04,z); world.add(l); }
SG(1.2,0.32,label('TECHNIK',{w:768,h:200,bg:'#5a6067',fg:'#fff',font:'900 140px "Inter Display"'}),16.6,TR.y0+2.4,-11.12,R);
// sign on the Technik door (hall side)
SG(0.5,0.32,label('TECHNIK',{w:512,h:330,bg:'#f2f2ee',fg:'#1b1b22',font:'900 110px "Inter Display"',sub:'Zutritt verboten',subFont:'700 56px Inter'}),HB.X1-0.08,1.7,-17.5,-R/2);
HB.TR=TR; HB.MON=MON; HB.BTN=BTN; HB.btnCap=btnCap; HB.beacon=[BEACON,beaconDome,beaconL]; HB.DESK=DESK;

// 3) police car on the street in front of the entrance, blue lights
const POL = new THREE.Group(); POL.position.set(2.0, 0, 18.6); POL.rotation.y = R/2; world.add(POL);
const BLUE = [];
{ const sideTex = txt(1024,256,(x)=>{ x.fillStyle='#e9edf2'; x.fillRect(0,0,1024,256); x.fillStyle='#1f4fa8'; x.fillRect(0,120,1024,70); x.fillStyle='#ffffff'; x.font='900 60px "Inter Display"'; x.textAlign='center'; x.fillText('POLIZEI',512,175); x.fillStyle='#ffd23a'; x.fillRect(0,190,1024,10); });
  const sm=new THREE.MeshStandardMaterial({map:sideTex,roughness:0.5}); const wm=toon('#e9edf2');
  const body=new THREE.Mesh(new THREE.BoxGeometry(1.85,0.78,4.7),[sm,sm,wm,toon('#333'),wm,wm]); body.position.y=0.62; body.castShadow=true; POL.add(body);
  const cab=new THREE.Mesh(new THREE.BoxGeometry(1.7,0.6,2.9),toon('#e9edf2')); cab.position.set(0,1.3,0.35); POL.add(cab);
  for (const s of [-1,1]) B(0.02,0.42,2.6,'#1d2533',s*0.86,1.3,0.35,{},POL);
  { const ws=B(1.6,0.48,0.02,'#26324a',0,1.32,-1.12,{},POL); ws.rotation.x=-0.5; B(1.6,0.45,0.02,'#26324a',0,1.32,1.81,{},POL); }
  for (const z of [-1.5,1.45]) for (const s of [-1,1]){ const w=mesh(new THREE.CylinderGeometry(0.34,0.34,0.24,16),'#1b1b20'); w.rotation.z=R/2; w.position.set(s*0.88,0.34,z); POL.add(w); }
  for (const s of [-1,1]){ B(0.4,0.14,0.03,EM('#fff2d0',2.2),s*0.62,0.78,-2.36,{},POL); B(0.32,0.14,0.03,EM('#ff2a2a',1.6),s*0.7,0.85,2.36,{},POL); }
  B(1.0,0.14,0.26,'#2a2d33',0,1.67,-0.2,{},POL);
  for (const s of [-1,1]){ const b=B(0.4,0.13,0.24,EM('#2a6bff',2.5),s*0.28,1.72,-0.2,{},POL); const L=new THREE.PointLight('#2a6bff',0,22,1.2); L.position.set(s*0.6,2.0,-0.2); POL.add(L); BLUE.push([b,L,s]); }
  B(1.66,0.06,2.8,'#f4f6fa',0,1.63,0.6,{},POL); }
UPD.push(t=>{ for (const [b,L,s] of BLUE){ const ph = (t*2.3 + (s>0?0.5:0)) % 1; const on = (ph<0.12 || (ph>0.2 && ph<0.32)) ? 1 : 0.06;
  const k = HB.blueOn ?? 1; b.material.emissiveIntensity = 0.4 + 2.8*on*k; L.intensity = 40*on*k; } });
// two officers (one speaks: "Polizei! Hände hoch, alle beide!")
function officer(x,z,ry, hair, skin){ const p=person({adult:true, seated:false, hairStyle:hair, hairCol:'#2a2018', skin, shirt:'#1d2c4f', jacket:'#1d2c4f', pants:'#1b2238', shoes:'#1b1b20', face:{mouth:'closed', brows:'angry', look:[0,0]}});
  const capm=mesh(new THREE.CylinderGeometry(0.15,0.14,0.1,18),'#1d2c4f'); capm.position.y=0.1; p.head.add(capm); B(0.22,0.02,0.1,'#111',0,0.06,0.13,{},p.head);
  const badge=mesh(sph(0.022),EM('#ffd23a',0.8)); badge.position.set(0,0.12,0.15); p.head.add(badge);
  SG(0.3,0.06,label('POLIZEI',{w:512,h:100,bg:'#1d2c4f',fg:'#ffffff',font:'900 76px "Inter Display"'}),0,1.15,0.2,0,p.g,0.3);
  p.g.position.set(x,0,z); p.g.rotation.y=ry; world.add(p.g); return p; }
HB.POL=POL;

// 4) underwater look: blue fog + tint when the camera is below the surface; bubbles
const UWFOG = new THREE.Fog('#1c86ad', 1.0, 13);
const bubTex = txt(64,64,(x)=>{ x.strokeStyle='rgba(255,255,255,0.9)'; x.lineWidth=4; x.beginPath(); x.arc(32,32,24,0,7); x.stroke(); x.fillStyle='rgba(255,255,255,0.25)'; x.beginPath(); x.arc(24,24,8,0,7); x.fill(); });
const BUBS = []; for (let i=0;i<40;i++){ const s=new THREE.Sprite(new THREE.SpriteMaterial({map:bubTex, transparent:true, depthWrite:false, opacity:0.8})); s.layers.set(1); s.visible=false; world.add(s); BUBS.push([s, rnd(), rnd(), rnd(), 0.03+rnd()*0.06]); }
HB.UWFOG=UWFOG; HB.BUBS=BUBS;
// splash particles (reused for each splash)
function splashFX(x,z,t0){ const P=[]; for (let i=0;i<26;i++){ const d=mesh(sph(0.05+rnd()*0.05),'#e9faff'); d.visible=false; world.add(d); P.push([d,(rnd()-0.5)*2.6,2.2+rnd()*2.6,(rnd()-0.5)*2.6]); }
  const ring=new THREE.Mesh(new THREE.RingGeometry(0.2,0.45,32), new THREE.MeshBasicMaterial({color:'#ffffff', transparent:true, opacity:0, depthWrite:false, side:THREE.DoubleSide})); ring.rotation.x=-R/2; ring.position.set(x,HB.WY+0.02,z); ring.layers.set(1); world.add(ring);
  UPD.push(t=>{ const u=t-t0; const on=u>0 && u<1.1; P.forEach(([d,vx,vy,vz])=>{ d.visible=on; if (!on) return; d.position.set(x+vx*u*0.6, HB.WY + vy*u - 4.9*u*u, z+vz*u*0.6); if (d.position.y<HB.WY) d.visible=false; });
    ring.material.opacity = (u>0 && u<1.6) ? 0.7*(1-u/1.6) : 0; ring.scale.setScalar(1+u*3); }); }

// roller grille: thinner bars, no outline pass (otherwise every cell gets a black contour)
{ const gt = txt(256,256,(x)=>{ x.clearRect(0,0,256,256); x.strokeStyle='#9aa3ab'; x.lineWidth=5; for (let i=0;i<=4;i++){ x.beginPath(); x.moveTo(0,i*64); x.lineTo(256,i*64); x.stroke(); } x.lineWidth=3; for (let i=0;i<=4;i++){ x.beginPath(); x.moveTo(i*64,0); x.lineTo(i*64,256); x.stroke(); } });
  gt.wrapS=gt.wrapT=THREE.RepeatWrapping; gt.repeat.set(5,1.15); HB.rgit.material.map = gt; HB.rgit.material.needsUpdate = true; HB.rgit.layers.set(1); }
