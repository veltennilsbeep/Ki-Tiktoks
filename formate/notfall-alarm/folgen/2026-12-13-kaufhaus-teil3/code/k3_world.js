// ================= TEIL 3: Personalgang, Seitentür, Seitengasse mit Polizeiauto =================
// Corridor: from the shop floor (west shop slot z≈3.4, front at x=-11.65) straight west through the
// Kaufhaus wall (opening z 2.3..4.5) into a low service annex (x -20..-16), side door at x=-20.
// Outside: alley x -27.6..-16 between the Kaufhaus and the houses, open to the main street in the south.
const PG = {X_IN:-11.65, X_W:-16, X_OUT:-20, Z0:2.2, Z1:4.6, ZC:3.4, H:3.0, DZ0:2.9, DZ1:3.9, DH:2.15};
const AL = {X0:-27.6, X1:-16, Z0:Z0, Z1:19.5};
const K3 = {};
const CONC='#a9a79f', CONC2='#bcb8ae';

// ---------- Kaufhaus west wall with the opening for the corridor ----------
B(0.4,TOP+0.6,PG.Z0+0.1-Z0,KC.wall,X0-0.2,TOP/2,(Z0+PG.Z0+0.1)/2);
B(0.4,TOP+0.6,Z1-(PG.Z1-0.1),KC.wall,X0-0.2,TOP/2,(PG.Z1-0.1+Z1)/2);
B(0.4,TOP+0.6-PG.H,PG.Z1-PG.Z0-0.2,KC.wall,X0-0.2,PG.H+(TOP+0.6-PG.H)/2,PG.ZC);

// ---------- the corridor inside (former shop slot) ----------
const pgFloorTex = txt(512,128,(x)=>{ x.fillStyle='#8f8c84'; x.fillRect(0,0,512,128); for (let i=0;i<400;i++){ x.fillStyle=`rgba(${rnd()>0.5?60:200},${rnd()>0.5?60:200},${rnd()>0.5?60:200},0.06)`; x.fillRect(rnd()*512,rnd()*128,2+rnd()*6,2+rnd()*6); }
  // wet trolley tracks (two dark lines) and a few shoe prints leading to the side door
  x.strokeStyle='rgba(40,46,52,0.55)'; x.lineWidth=5; for (const y of [52,76]){ x.beginPath(); x.moveTo(0,y); for (let i=0;i<=16;i++) x.lineTo(i*32, y+Math.sin(i*0.9)*3); x.stroke(); }
  x.fillStyle='rgba(40,46,52,0.35)'; for (let i=0;i<9;i++){ x.beginPath(); x.ellipse(30+i*55, i%2?44:84, 11, 5, 0, 0, 7); x.fill(); } });
{ const fl=new THREE.Mesh(new THREE.PlaneGeometry(PG.X_IN-PG.X_OUT, PG.Z1-PG.Z0), new THREE.MeshStandardMaterial({map:pgFloorTex, roughness:0.35, metalness:0.1})); fl.rotation.x=-R/2; fl.position.set((PG.X_IN+PG.X_OUT)/2, 0.012, PG.ZC); fl.receiveShadow=true; world.add(fl); }
// side walls + ceiling over the whole length (inside slot + annex)
for (const z of [PG.Z0-0.1, PG.Z1+0.1]) B(PG.X_IN-PG.X_OUT, PG.H, 0.2, CONC2, (PG.X_IN+PG.X_OUT)/2, PG.H/2, z);
B(PG.X_IN-PG.X_OUT, 0.15, PG.Z1-PG.Z0+0.4, '#8e8b84', (PG.X_IN+PG.X_OUT)/2, PG.H+0.075, PG.ZC);
// the slot around the corridor is closed off: front facade towards the shop floor with the staff door
const SLOT0=1.2, SLOT1=5.6;
B(0.2, F1-0.6, PG.DZ0-SLOT0, '#d8d2c4', PG.X_IN, (F1-0.6)/2, (SLOT0+PG.DZ0)/2);
B(0.2, F1-0.6, SLOT1-PG.DZ1, '#d8d2c4', PG.X_IN, (F1-0.6)/2, (PG.DZ1+SLOT1)/2);
B(0.2, F1-0.6-PG.DH, PG.DZ1-PG.DZ0, '#d8d2c4', PG.X_IN, PG.DH+(F1-0.6-PG.DH)/2, PG.ZC);
for (const z of [PG.DZ0, PG.DZ1]) B(0.26, PG.DH+0.06, 0.08, '#7d7a73', PG.X_IN, PG.DH/2, z);
SG(0.9,0.42,label('NUR FÜR PERSONAL',{w:768,h:360,bg:'#ffffff',fg:'#c8202a',font:'900 64px "Inter Display"'}),PG.X_IN+0.11,1.65,SLOT0+0.85,R/2,world,0.25);
// the staff door leaf: hinged at DZ1, swings into the corridor (open = rotation +1.5)
const staffDoor = new THREE.Group(); staffDoor.position.set(PG.X_IN, 0, PG.DZ1); world.add(staffDoor);
{ const lf=B(0.05,PG.DH-0.04,PG.DZ1-PG.DZ0-0.04,'#d6d2c8',0,(PG.DH-0.04)/2,-(PG.DZ1-PG.DZ0)/2,{},staffDoor);
  B(0.06,0.4,0.03,'#9a9a9a',0.04,1.6,-(PG.DZ1-PG.DZ0)+0.18,{},staffDoor); B(0.1,0.03,0.12,'#c9ccd2',0.07,1.0,-(PG.DZ1-PG.DZ0)+0.12,{},staffDoor);
  const s=SG(0.5,0.24,label('PERSONAL',{w:512,h:240,bg:'#ffffff',fg:'#1b1b22',font:'900 80px "Inter Display"'}),0.03,1.55,-(PG.DZ1-PG.DZ0)/2,R/2,staffDoor,0.2); }
K3.staffDoor = staffDoor;
// dressing: pipes under the ceiling, lockers, fuse box, wet-floor sign, mop bucket
for (const [z,y,r,c] of [[PG.Z0+0.25,PG.H-0.2,0.07,'#8a8f96'],[PG.Z0+0.5,PG.H-0.16,0.05,'#b35a3a'],[PG.Z1-0.3,PG.H-0.22,0.09,'#6f747b']]){ const p=mesh(new THREE.CylinderGeometry(r,r,PG.X_IN-PG.X_OUT,10),c); p.rotation.z=R/2; p.position.set((PG.X_IN+PG.X_OUT)/2,y,z); world.add(p);
  for (let x=PG.X_OUT+0.6;x<PG.X_IN;x+=1.6) B(0.04,0.2,0.04,'#55595f',x,y+0.12,z); }
for (let i=0;i<5;i++){ const x=-14.9+i*0.5; const lk=B(0.46,1.85,0.45,['#4f6f8f','#5a7a9a'][i%2],x,0.925,PG.Z1-0.25); for (let j=0;j<3;j++) B(0.3,0.015,0.01,'#2e3e52',x,1.5+j*0.05,PG.Z1-0.47); B(0.03,0.12,0.02,'#c9ccd2',x+0.15,1.1,PG.Z1-0.48); }
B(0.5,0.7,0.14,'#c9c6bd',-12.6,1.7,PG.Z0+0.07); { const t=SG(0.3,0.12,label('⚡ 400 V',{w:512,h:200,bg:'#ffd23a',fg:'#1b1b22',font:'900 110px Inter'}),-12.6,1.85,PG.Z0+0.15,0,world,0.2); }
{ const g=new THREE.Group(); g.position.set(-13.4,0,PG.Z0+0.45); g.rotation.y=0.5; world.add(g);   // wet-floor sign
  for (const s of [-1,1]){ const p=B(0.34,0.62,0.02,'#ffd23a',0,0.31,s*0.1,{},g); p.rotation.x=s*0.17; }
  SG(0.26,0.26,label('!',{w:256,h:256,bg:'#ffd23a',fg:'#1b1b22',font:'900 200px "Inter Display"'}),0,0.42,0.12,0,g); }
{ const b=mesh(new THREE.CylinderGeometry(0.2,0.17,0.34,14),'#2a6fb3'); b.position.set(-17.3,0.17,PG.Z0+0.3); world.add(b); const st=mesh(new THREE.CylinderGeometry(0.015,0.015,1.3,6),'#c9a46a'); st.position.set(-17.3,0.75,PG.Z0+0.3); st.rotation.z=0.25; world.add(st); }
// cold fluorescent tubes, one of them flickers
const tubeL=[]; for (const x of [-12.9,-15.2,-18.3]){ const tb=B(1.0,0.05,0.12,EM('#e8f4ff',1.5),x,PG.H-0.04,PG.ZC); const L=new THREE.PointLight('#dfeeff',2.6,5.5,1.7); L.position.set(x,PG.H-0.3,PG.ZC); world.add(L); tubeL.push([L,tb]); }
UPD.push(t=>{ const f = (Math.sin(t*37)>0.6 && Math.sin(t*3.1)>0.2) ? 0.25 : 1; tubeL[1][0].intensity=2.6*f; tubeL[1][1].material.emissiveIntensity=1.5*f; });

// ---------- the annex outside (service wing), side door with the green exit sign ----------
const ANX = {X0:PG.X_OUT-0.2, X1:X0-0.4, Z0:PG.Z0-0.4, Z1:PG.Z1+0.4, H:3.4};
B(ANX.X1-ANX.X0, ANX.H, 0.3, KC.wall, (ANX.X0+ANX.X1)/2, ANX.H/2, ANX.Z0);
B(ANX.X1-ANX.X0, ANX.H, 0.3, KC.wall, (ANX.X0+ANX.X1)/2, ANX.H/2, ANX.Z1);
B(ANX.X1-ANX.X0+0.3, 0.25, ANX.Z1-ANX.Z0+0.3, '#6f6d68', (ANX.X0+ANX.X1)/2, ANX.H+0.12, PG.ZC);
B(ANX.X1-ANX.X0+0.3, 0.2, ANX.Z1-ANX.Z0+0.3, '#f4f6fa', (ANX.X0+ANX.X1)/2, ANX.H+0.33, PG.ZC);      // snow on the roof
// west wall with the door opening
B(0.3, ANX.H, PG.DZ0-ANX.Z0, KC.wall, PG.X_OUT-0.05, ANX.H/2, (ANX.Z0+PG.DZ0)/2);
B(0.3, ANX.H, ANX.Z1-PG.DZ1, KC.wall, PG.X_OUT-0.05, ANX.H/2, (PG.DZ1+ANX.Z1)/2);
B(0.3, ANX.H-PG.DH, PG.DZ1-PG.DZ0, KC.wall, PG.X_OUT-0.05, PG.DH+(ANX.H-PG.DH)/2, PG.ZC);
for (const z of [PG.DZ0, PG.DZ1]) B(0.36, PG.DH+0.06, 0.08, '#55595f', PG.X_OUT-0.05, PG.DH/2, z);
SG(0.62,0.26,label('NOTAUSGANG',{w:768,h:320,bg:'#1aa64a',fg:'#ffffff',font:'900 104px "Inter Display"'}),PG.X_OUT+0.12,PG.DH+0.32,PG.ZC,R/2,world,1.4);
{ const L=new THREE.PointLight('#5dff8a',0.9,3.2,1.8); L.position.set(PG.X_OUT+0.5,PG.DH+0.3,PG.ZC); world.add(L); }
// the steel door: hinged at DZ0 (south), opens outwards (towards -x) = rotation.y negative
const sideDoor = new THREE.Group(); sideDoor.position.set(PG.X_OUT-0.12, 0, PG.DZ0+0.02); world.add(sideDoor);
const thumb = new THREE.Group();
{ const w=PG.DZ1-PG.DZ0-0.04; B(0.06,PG.DH-0.04,w,'#7f8790',0,(PG.DH-0.04)/2,w/2,{},sideDoor);
  B(0.07,0.06,w-0.3,'#c9302c',0.03,1.0,w/2,{},sideDoor);                                   // panic bar (red)
  for (const s of [-1,1]) B(0.12,0.05,0.05,'#c9302c',0.06,1.0,w/2+s*(w/2-0.18),{},sideDoor);
  sideDoor.add(thumb); thumb.position.set(0.06,1.22,w-0.12);                                 // lock knob: turns when the key goes in outside
  const rs=mesh(new THREE.CylinderGeometry(0.035,0.035,0.02,14),'#c9ccd2'); rs.rotation.z=R/2; thumb.add(rs);
  const bar=B(0.03,0.07,0.015,'#e6e9ee',0.02,0,0,{},thumb);
  SG(0.36,0.22,label('NOTAUSGANG',{w:512,h:300,bg:'#1aa64a',fg:'#ffffff',font:'900 68px "Inter Display"'}),0.035,1.55,w/2,R/2,sideDoor,0.6); }
K3.sideDoor = sideDoor; K3.thumb = thumb;
// outside lamp over the door + staff sign
{ const lp=B(0.25,0.12,0.3,'#2a2d33',PG.X_OUT-0.35,PG.DH+0.55,PG.ZC); const bl=mesh(sph(0.09),EM('#ffe2a8',2.4)); bl.position.set(PG.X_OUT-0.4,PG.DH+0.45,PG.ZC); world.add(bl);
  const L=new THREE.PointLight('#ffcf8a',5,7,1.6); L.position.set(PG.X_OUT-0.8,PG.DH+0.4,PG.ZC); world.add(L); K3.doorLamp=L;
  SG(1.7,0.3,label('LINDNER · PERSONALEINGANG',{w:1536,h:270,bg:'#1d2a52',fg:'#ffe9b0',font:'900 92px "Inter Display"'}),PG.X_OUT-0.21,PG.DH+0.95,PG.ZC,-R/2,world,0.5); }

// ---------- the alley ----------
// near houses on the main street now stop at the alley (patched in make_k3.py); alley floor
ground(AL.X1-AL.X0+0.4, AL.Z1-(Z0-0.4), (AL.X0+AL.X1)/2, (AL.Z1+Z0-0.4)/2, 0.005, snowTex, 2.4);
// tyre tracks of the police car in the snow
for (const dx of [-0.8,0.8]) B(0.28,0.006,22,'#b9c2cf',-23.2+dx,0.012,-4.5,{},OUT);
// the Kaufhaus west facade above the annex: windows of the offices, LINDNER lettering
{ const t=winTex(10,3,11); const m=new THREE.Mesh(new THREE.PlaneGeometry(26,8.4),new THREE.MeshStandardMaterial({map:t,transparent:true,emissive:'#ffffff',emissiveMap:t,emissiveIntensity:0.55})); m.rotation.y=-R/2; m.position.set(X0-0.42,F1+4.4,3.0); OUT.add(m);
  SG(9,1.4,label('LINDNER',{w:1536,h:256,bg:'#1d2a52',fg:'#ffe9b0',font:'900 200px "Inter Display"'}),X0-0.43,TOP-1.4,0,-R/2,OUT,1.1); }
for (const z of [-6,10]){ const p=mesh(new THREE.CylinderGeometry(0.07,0.07,TOP,8),'#6f747b'); p.position.set(X0-0.5,TOP/2,z); OUT.add(p); }
// houses on the west side of the alley (fronts face the alley), closing block in the north
{ let z=-8.2, k=2; while (z<AL.Z1+6){ const w=Math.min(7+(k%3)*1.5, AL.Z1+6-z); const h=12+(k%4)*2.2; const col=HC[(k+3)%HC.length];
    B(8,h,w,col,AL.X0-4,h/2,z+w/2,{},OUT);
    const t=winTex(Math.max(2,Math.round(w/1.8)),Math.round(h/2.6),k+20); const m=new THREE.Mesh(new THREE.PlaneGeometry(w-0.4,h-1.6),new THREE.MeshStandardMaterial({map:t,transparent:true,emissive:'#ffffff',emissiveMap:t,emissiveIntensity:0.85}));
    m.rotation.y=R/2; m.position.set(AL.X0+0.02,h/2+0.5,z+w/2); OUT.add(m);
    B(0.9,0.35,w+0.3,'#f4f6fa',AL.X0+0.25,h+0.1,z+w/2,{},OUT);                                   // snow on the eaves
    if (k%2===0){ B(0.15,2.2,1.1,'#3a2a22',AL.X0+0.05,1.1,z+w/2,{},OUT); B(0.4,0.1,1.3,'#2a2a30',AL.X0+0.2,2.3,z+w/2,{},OUT); }
    z+=w+0.1; k++; }
  for (const [x0,x1] of [[AL.X0-8,AL.X1]]){ const h=15; B(x1-x0,h,6,HC[5],(x0+x1)/2,h/2,AL.Z1+3,{},OUT);
    const t=winTex(7,6,33); const m=new THREE.Mesh(new THREE.PlaneGeometry(x1-x0-0.6,h-1.6),new THREE.MeshStandardMaterial({map:t,transparent:true,emissive:'#ffffff',emissiveMap:t,emissiveIntensity:0.85})); m.rotation.y=R; m.position.set((x0+x1)/2,h/2+0.5,AL.Z1-0.02); OUT.add(m);
    B(x1-x0+0.3,0.35,0.9,'#f4f6fa',(x0+x1)/2,h+0.1,AL.Z1+0.25,{},OUT); } }
// corner house on the main street: its side towards the alley gets windows too
{ const h=16; B(0.4,h,6.2,HC[2],AL.X0-0.3,h/2,Z0+3,{},OUT); const t=winTex(3,6,41); const m=new THREE.Mesh(new THREE.PlaneGeometry(5.6,h-1.6),new THREE.MeshStandardMaterial({map:t,transparent:true,emissive:'#ffffff',emissiveMap:t,emissiveIntensity:0.85}));
  m.rotation.y=R/2; m.position.set(AL.X0-0.08,h/2+0.5,Z0+3); OUT.add(m); B(0.9,0.35,6.4,'#f4f6fa',AL.X0-0.1,h+0.1,Z0+3,{},OUT); }
// bins, a bicycle stand, snow heaps, wall lamps
for (const [x,z,c] of [[-26.9,-4.0,'#2f6b3a'],[-26.9,-2.9,'#3a5a8a'],[-26.9,12.2,'#7a7a7a'],[-16.7,9.0,'#2f6b3a']]){ const b=RBX(0.7,1.15,0.8,0.05,c,x,0.58,z,{},OUT); B(0.75,0.12,0.86,'#f4f6fa',x,1.2,z,{},OUT); }
for (const [x,z,s] of [[-26.8,0.6,1.0],[-16.6,-9.5,1.3],[-26.6,16.5,1.1],[-17.0,13.8,0.8]]){ const h=mesh(sph(0.7*s),'#f2f5fa'); h.scale.set(1,0.38,1.3); h.position.set(x,0.05,z); OUT.add(h); }
const alleyPL=[]; for (const z of [-5.5,9.0]){ B(0.5,0.08,0.1,'#2a2d33',AL.X0+0.25,4.6,z,{},OUT); const hd=mesh(sph(0.16),EM('#ffe2a8',2.2)); hd.scale.y=0.6; hd.position.set(AL.X0+0.5,4.5,z); OUT.add(hd);
  const L=new THREE.PointLight('#ffcf8a',7,11,1.5); L.position.set(AL.X0+0.8,4.3,z); OUT.add(L); alleyPL.push(L); }

// ---------- police car (VW-Passat-like estate, blue/silver), parked facing south, blue lights ----------
const POL = new THREE.Group(); POL.position.set(-23.2, 0, -3.0); OUT.add(POL);   // front towards -z
{ const sideTex = txt(1024,256,(x)=>{ x.fillStyle='#e9edf2'; x.fillRect(0,0,1024,256); x.fillStyle='#1f4fa8'; x.fillRect(0,120,1024,70); x.fillStyle='#ffffff'; x.font='900 60px "Inter Display"'; x.textAlign='center'; x.fillText('POLIZEI',512,175); x.fillStyle='#ffd23a'; x.fillRect(0,190,1024,10); });
  const sm=new THREE.MeshStandardMaterial({map:sideTex,roughness:0.5}); const wm=toon('#e9edf2'); const wsh=toon('#1f4fa8');
  const body=new THREE.Mesh(new THREE.BoxGeometry(1.85,0.78,4.7),[sm,sm,wm,toon('#333'),wm,wm]); body.position.y=0.62; body.castShadow=true; POL.add(body);
  const cab=new THREE.Mesh(new THREE.BoxGeometry(1.7,0.6,2.9),toon('#e9edf2')); cab.position.set(0,1.3,0.35); POL.add(cab);
  for (const s of [-1,1]) B(0.02,0.42,2.6,'#1d2533',s*0.86,1.3,0.35,{},POL);                       // side windows
  { const ws=B(1.6,0.48,0.02,'#26324a',0,1.32,-1.12,{},POL); ws.rotation.x=-0.5; const rw=B(1.6,0.45,0.02,'#26324a',0,1.32,1.81,{},POL); }
  for (const z of [-1.5,1.45]) for (const s of [-1,1]){ const w=mesh(new THREE.CylinderGeometry(0.34,0.34,0.24,16),'#1b1b20'); w.rotation.z=R/2; w.position.set(s*0.88,0.34,z); POL.add(w); const hc=mesh(new THREE.CylinderGeometry(0.18,0.18,0.25,10),'#b9bec6'); hc.rotation.z=R/2; hc.position.copy(w.position); POL.add(hc); }
  for (const s of [-1,1]){ const hl=B(0.4,0.14,0.03,EM('#fff2d0',2.2),s*0.62,0.78,-2.36,{},POL); const tl=B(0.32,0.14,0.03,EM('#ff2a2a',1.6),s*0.7,0.85,2.36,{},POL); }
  B(1.9,0.16,0.12,'#2a2a30',0,0.35,-2.36,{},POL); B(1.9,0.16,0.12,'#2a2a30',0,0.35,2.36,{},POL);
  B(1.0,0.14,0.26,'#2a2d33',0,1.67,-0.2,{},POL);                                                  // light bar
  K3.blue=[]; for (const s of [-1,1]){ const b=B(0.4,0.13,0.24,EM('#2a6bff',2.5),s*0.28,1.72,-0.2,{},POL); const L=new THREE.PointLight('#2a6bff',0,16,1.3); L.position.set(s*0.6,1.9,-0.2); POL.add(L); K3.blue.push([b,L,s]); }
  B(1.66,0.06,2.8,'#f4f6fa',0,1.63,0.6,{},POL);                                                  // a bit of snow on the roof
  const hlL=new THREE.SpotLight('#fff2d0',8,22,0.5,0.6,1.4); hlL.position.set(0,0.8,-2.4); hlL.target.position.set(0,0,-12); POL.add(hlL); POL.add(hlL.target); }
UPD.push(t=>{ for (const [b,L,s] of K3.blue){ const ph = (t*2.3 + (s>0?0.5:0)) % 1; const on = (ph<0.12 || (ph>0.2 && ph<0.32)) ? 1 : 0.06;
  b.material.emissiveIntensity = 0.4 + 2.8*on; L.intensity = (K3.blueOn===undefined?1:K3.blueOn) * 22 * on; } });

// ---------- two police officers (don't speak) ----------
function officer(x,z,ry, hair, skin){ const p=person({adult:true, seated:false, hairStyle:hair, hairCol:'#2a2018', skin, shirt:'#1d2c4f', jacket:'#1d2c4f', pants:'#1b2238', shoes:'#1b1b20'});
  addCoat(p,'#1d2c4f'); const cap=mesh(new THREE.CylinderGeometry(0.15,0.14,0.1,18),'#1d2c4f'); cap.position.y=0.1; p.head.add(cap); const vis=B(0.22,0.02,0.1,'#111',0,0.06,0.13,{},p.head);
  const badge=mesh(sph(0.022),EM('#ffd23a',0.8)); badge.position.set(0,0.12,0.15); p.head.add(badge);
  const st=B(0.34,0.06,0.02,'#c9ccd2',0,1.25,0.2,{},p.g); const tx=SG(0.3,0.06,label('POLIZEI',{w:512,h:100,bg:'#1d2c4f',fg:'#ffffff',font:'900 76px "Inter Display"'}),0,1.15,0.2,0,p.g,0.3);
  p.g.position.set(x,0,z); p.g.rotation.y=ry; OUT.add(p.g); blinks(p,3.4,x); return p; }
const cop1 = officer(-21.8,-1.2,R/2+0.3,'buzz',SKIN.light), cop2 = officer(-24.6,-4.8,R/2-0.2,'short',SKIN.dark);
K3.cops=[cop1,cop2];

// ---------- snow in the alley ----------
{ const N=700, base=[]; for (let i=0;i<N;i++) base.push([AL.X0+rnd()*(AL.X1-AL.X0), rnd()*10, -10+rnd()*29, rnd()*6.28, 0.5+rnd()*0.5]);
  const geo=new THREE.BufferGeometry(); const arr=new Float32Array(N*3); geo.setAttribute('position',new THREE.BufferAttribute(arr,3));
  const pts=new THREE.Points(geo,new THREE.PointsMaterial({color:'#ffffff',size:0.07,transparent:true,opacity:0.9,depthWrite:false})); pts.frustumCulled=false; OUT.add(pts);
  UPD.push(t=>{ for (let i=0;i<N;i++){ const [x,y,z,ph,v]=base[i]; arr[i*3]=x+Math.sin(t*0.7+ph)*0.25; arr[i*3+1]=((y-t*0.9*v)%10+10)%10; arr[i*3+2]=z+Math.cos(t*0.5+ph)*0.15; } geo.attributes.position.needsUpdate=true; }); }
window.K3 = K3;
