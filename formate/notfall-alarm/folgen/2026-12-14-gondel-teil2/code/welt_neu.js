// ================= GONDEL T2/T3: neue Welt-Teile =================
// Koordinaten: +x = Tal (Piste läuft nach +x runter), +z = Norden (Hütte). Blickrichtung einer Kamera mit yaw ψ = (−sin ψ, −cos ψ).
// ---------- piste heightfield (corduroy from the groomer, track marks) ----------
const cord = txt(512,512,(x)=>{ x.fillStyle='#eef2f8'; x.fillRect(0,0,512,512);
  for (let i=0;i<64;i++){ x.fillStyle = i%2 ? 'rgba(150,165,200,0.16)' : 'rgba(255,255,255,0.35)'; x.fillRect(0,i*8,512,4); }
  for (let i=0;i<900;i++){ x.fillStyle=`rgba(${rnd()>0.5?255:190},${rnd()>0.5?255:205},255,${0.2+rnd()*0.4})`; x.fillRect(rnd()*512,rnd()*512,1+rnd()*3,1+rnd()*2); } });
cord.wrapS=cord.wrapT=THREE.RepeatWrapping;
{ const X0=31, X1=430, Z0=-170, Z1=170, NX=200, NZ=170;
  const geo=new THREE.PlaneGeometry(X1-X0, Z1-Z0, NX, NZ); geo.rotateX(-R/2); const p=geo.attributes.position, uv=geo.attributes.uv;
  for (let i=0;i<p.count;i++){ const x=p.getX(i)+(X0+X1)/2, z=p.getZ(i); p.setXYZ(i, x, gh(x,z), z); uv.setXY(i, x/6, z/6); }
  geo.computeVertexNormals(); const t=cord.clone(); t.needsUpdate=true; t.wrapS=t.wrapT=THREE.RepeatWrapping; t.rotation=R/2;
  const m=new THREE.Mesh(geo,new THREE.MeshStandardMaterial({map:t,color:'#ffffff',roughness:0.88})); m.receiveShadow=true; world.add(m); GW.piste=m; }
// ski tracks + snowmobile track (dark grey lines on the snow, slightly above the surface)
function trackLine(pts, w, col, op){ const pos=[], idx=[]; for (let i=0;i<pts.length;i++){ const [x,z]=pts[i]; const [x2,z2]=pts[Math.min(i+1,pts.length-1)], [x1,z1]=pts[Math.max(i-1,0)];
    let dx=x2-x1, dz=z2-z1; const L=Math.hypot(dx,dz)||1; dx/=L; dz/=L; const nx=-dz*w/2, nz=dx*w/2;
    pos.push(x+nx, gh(x+nx,z+nz)+0.02, z+nz, x-nx, gh(x-nx,z-nz)+0.02, z-nz); if (i<pts.length-1){ const a=i*2; idx.push(a,a+1,a+2, a+1,a+3,a+2); } }
  const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3)); g.setIndex(idx); g.computeVertexNormals();
  const m=new THREE.Mesh(g,new THREE.MeshBasicMaterial({color:col,transparent:true,opacity:op,depthWrite:false})); world.add(m); return m; }
for (let k=0;k<7;k++){ const z0=7+rnd()*12, ph=rnd()*6, a=1.2+rnd()*2; const pts=[]; for (let x=34;x<230;x+=2) pts.push([x, z0+Math.sin(x*0.09+ph)*a]); trackLine(pts,0.09,'#9aa8c4',0.35); }
// ---------- piste poles (orange/black), every 12 m on both edges ----------
const poleT = txt(32,256,(x)=>{ for (let i=0;i<8;i++){ x.fillStyle = i%2 ? '#1b1b22' : '#ff7a1a'; x.fillRect(0,i*32,32,32); } });
const poleMat = new THREE.MeshStandardMaterial({map:poleT, roughness:0.6});
const POLES=[]; for (let x=14; x<300; x+=12) for (const z of [4.5, 21.0]){ if (x>LS.X0-6 && x<LS.X1+4 && z>20) continue; if (x>MS.X0-6 && x<MS.X1+4 && z>20) continue;
  const pz = z + (rnd()-0.5)*0.6; const m=new THREE.Mesh(new THREE.CylinderGeometry(0.035,0.035,1.9,8),poleMat); m.position.set(x,gh(x,pz)+0.95,pz); m.castShadow=true; world.add(m); POLES.push(m); }
// pine forest on both sides (instanced: trunks, two foliage tiers, snow caps)
{ const spots=[]; const ok=(x,z)=>{ if (z>-7 && z<35) return false; return true; };
  for (let i=0;i<900;i++){ const x=32+rnd()*300, z=(rnd()<0.5 ? -9-rnd()*110 : 36+rnd()*110); if (!ok(x,z)) continue; spots.push([x,z,0.8+rnd()*1.1, rnd()*6]); }
  for (let i=0;i<60;i++){ const x=-45+rnd()*70, z=(rnd()<0.5 ? -36-rnd()*40 : 44+rnd()*50); spots.push([x,z,0.8+rnd()*0.9, rnd()*6]); }
  const n=spots.length; const parts=[[new THREE.CylinderGeometry(0.12,0.16,1.2,6),'#4a3626',0.6],[new THREE.ConeGeometry(1.25,2.6,8),'#1f4430',2.0],[new THREE.ConeGeometry(0.95,2.1,8),'#24503a',3.2],[new THREE.ConeGeometry(0.62,1.0,8),'#eef3fa',4.05]];
  const mtx=new THREE.Matrix4(), q=new THREE.Quaternion(), sc=new THREE.Vector3(), ps=new THREE.Vector3();
  for (const [g,c,y] of parts){ const im=new THREE.InstancedMesh(g,toon(c),n); im.castShadow=true; im.receiveShadow=true;
    spots.forEach(([x,z,s,r],i)=>{ q.setFromAxisAngle(new THREE.Vector3(0,1,0),r); sc.set(s,s*1.15,s); ps.set(x, gh(x,z)+y*s*1.15, z); mtx.compose(ps,q,sc); im.setMatrixAt(i,mtx); }); world.add(im); }
  GW.trees=spots; }
// a few snow drifts / rocks along the piste edges
for (let i=0;i<40;i++){ const x=36+rnd()*200, z=(rnd()<0.5? 1+rnd()*2.5 : 22+rnd()*3); if (x>LS.X0-8 && x<LS.X1+6) continue; if (x>MS.X0-8 && x<MS.X1+6) continue;
  const h=mesh(sph(0.5+rnd()*0.7),'#f2f5fa'); h.scale.set(1.4,0.35,1); h.position.set(x,gh(x,z),z); world.add(h); }

// ---------- plateau between the hut and the piste: groomed snow, trees, sign, fence (no empty white field) ----------
{ const t=cord.clone(); t.needsUpdate=true; t.wrapS=t.wrapT=THREE.RepeatWrapping; t.repeat.set(22/6,30/6); t.rotation=R/2;
  const m=new THREE.Mesh(new THREE.PlaneGeometry(22,30),new THREE.MeshStandardMaterial({map:t,roughness:0.88})); m.rotation.x=-R/2; m.position.set(21,0.012,12); m.receiveShadow=true; world.add(m);
  // snowmobile track from the hut to the piste
  const pts=[]; for (let x=12.8;x<36;x+=0.8) pts.push([x, 12.2+Math.max(0,x-15)*0.12]); trackLine(pts,0.9,'#b8c4da',0.45);
  // trees on the plateau sides
  const spots=[]; for (let i=0;i<70;i++){ const x=11+rnd()*21, z = rnd()<0.5 ? 24+rnd()*16 : -7-rnd()*24; spots.push([x,z,0.7+rnd()*0.9,rnd()*6]); }
  const parts=[[new THREE.CylinderGeometry(0.12,0.16,1.2,6),'#4a3626',0.6],[new THREE.ConeGeometry(1.25,2.6,8),'#1f4430',2.0],[new THREE.ConeGeometry(0.95,2.1,8),'#24503a',3.2],[new THREE.ConeGeometry(0.62,1.0,8),'#eef3fa',4.05]];
  const q=new THREE.Quaternion(), sc=new THREE.Vector3(), ps=new THREE.Vector3(), mtx=new THREE.Matrix4();
  for (const [geo,col,y] of parts){ const im=new THREE.InstancedMesh(geo,toon(col),spots.length); im.castShadow=true;
    spots.forEach(([x,z,s2,r],i)=>{ q.setFromAxisAngle(new THREE.Vector3(0,1,0),r); sc.set(s2,s2*1.15,s2); ps.set(x, y*s2*1.15, z); mtx.compose(ps,q,sc); im.setMatrixAt(i,mtx); }); world.add(im); }
  // piste sign "TALABFAHRT"
  const sg=new THREE.Group(); sg.position.set(15.5,0,3.6); sg.rotation.y=-0.5; world.add(sg);
  B(0.08,2.3,0.08,'#5a5f6a',0,1.15,0,{},sg);
  const tt=txt(512,256,(x)=>{ x.fillStyle='#1b1b22'; x.fillRect(0,0,512,256); x.fillStyle='#f2f2f2'; x.fillRect(8,8,496,240); x.fillStyle='#c8202a'; x.beginPath(); x.arc(80,128,58,0,7); x.fill();
    x.fillStyle='#fff'; x.font='bold 80px Arial'; x.textAlign='center'; x.fillText('3',80,156); x.fillStyle='#1b1b22'; x.font='bold 64px Arial'; x.textAlign='left'; x.fillText('TALABFAHRT',150,118); x.font='bold 44px Arial'; x.fillText('→ Mittelstation',150,186); });
  const pl=new THREE.Mesh(new THREE.PlaneGeometry(1.4,0.7),new THREE.MeshStandardMaterial({map:tt,roughness:0.7})); pl.position.set(0,2.0,0.05); sg.add(pl);
  const bk=new THREE.Mesh(new THREE.PlaneGeometry(1.4,0.7),new THREE.MeshStandardMaterial({color:'#5a5f6a'})); bk.position.set(0,2.0,0.04); bk.rotation.y=R; sg.add(bk);
  // red snow fence along the south edge of the plateau
  for (let x=12;x<31;x+=2.2){ B(0.05,1.1,0.05,'#6a4a30',x,0.55,-0.8,{},world); }
  const fz=txt(256,64,(x)=>{ x.clearRect(0,0,256,64); x.fillStyle='#e8502a'; for (let i=0;i<16;i++) x.fillRect(i*16,0,9,64); for (let j=0;j<4;j++) x.fillRect(0,j*16,256,5); });
  const fm=new THREE.Mesh(new THREE.PlaneGeometry(19,0.8),new THREE.MeshStandardMaterial({map:fz,transparent:true,alphaTest:0.3,side:THREE.DoubleSide,roughness:0.8})); fz.wrapS=THREE.RepeatWrapping; fz.repeat.set(8,1); fm.position.set(21.5,0.6,-0.8); world.add(fm);
}
// far mountains beyond the valley (+x) so the horizon is never empty
for (let i=0;i<16;i++){ const a=-0.9+i/15*1.8+(rnd()-0.5)*0.06, r=340+rnd()*40; const h=70+rnd()*60, w=120+rnd()*60;
  const g=new THREE.Group(); g.position.set(Math.cos(a)*r, -150, Math.sin(a)*r); world.add(g);
  const m=new THREE.Mesh(new THREE.ConeGeometry(w,h+80,7),toon(['#4c5680','#46507a','#56608a'][i%3])); m.position.y=(h+80)/2; m.rotation.y=rnd()*3; g.add(m);
  const cp=new THREE.Mesh(new THREE.ConeGeometry(w*0.4,(h+80)*0.4,7),toon('#e9edf8')); cp.position.y=(h+80)*0.8+0.5; cp.rotation.y=m.rotation.y; g.add(cp); }
// ---------- SCHNEEMOBIL (front = local −z, seat top ≈ 0.98) ----------
function snowmobile(){ const g=new THREE.Group(); world.add(g); const body=new THREE.Group(); g.add(body);
  for (const s of [-1,1]){ const ski=new THREE.Group(); ski.position.set(s*0.48,0.05,-0.85); body.add(ski); RBX(0.14,0.05,1.25,0.02,'#2a2d33',0,0,0,{},ski);
    const tip=RBX(0.14,0.05,0.35,0.02,'#2a2d33',0,0.1,-0.72,{},ski); tip.rotation.x=0.55; B(0.05,0.42,0.05,'#3a3f46',0,0.25,0.05,{},ski); }
  RBX(0.78,0.34,1.7,0.08,'#2a2d33',0,0.3,0.55,{},body);                                     // track tunnel
  for (let i=0;i<9;i++) B(0.74,0.05,0.07,'#15161a',0,0.12,-0.1+i*0.17,{},body);            // track lugs
  RBX(0.95,0.42,1.15,0.16,'#ff8a1a',0,0.56,-0.6,{},body);                                 // hood
  RBX(0.7,0.18,0.5,0.08,'#ff8a1a',0,0.76,-0.15,{},body);
  RBX(0.95,0.08,0.5,0.03,'#1b1b22',0,0.38,-1.05,{},body);                                  // bumper
  const ws=new THREE.Mesh(new THREE.BoxGeometry(0.7,0.42,0.02),new THREE.MeshStandardMaterial({color:'#2a3550',transparent:true,opacity:0.55,roughness:0.1})); ws.position.set(0,1.02,-0.3); ws.rotation.x=-0.5; body.add(ws);
  RBX(0.58,0.2,1.05,0.08,'#15161a',0,0.88,0.55,{},body);                                   // seat
  RBX(0.6,0.12,0.25,0.05,'#ff8a1a',0,0.62,1.2,{},body);                                    // tail + light
  const tl=B(0.3,0.06,0.03,EM('#ff2a2a',2.2),0,0.66,1.33,{},body);
  // handlebar + grips + phone mount
  const hb=mesh(new THREE.CylinderGeometry(0.018,0.018,0.78,8),'#9aa0a8'); hb.rotation.z=R/2; hb.position.set(0,1.02,-0.05); body.add(hb);
  for (const s of [-1,1]) { const gr=mesh(new THREE.CylinderGeometry(0.026,0.026,0.14,10),'#15161a'); gr.rotation.z=R/2; gr.position.set(s*0.34,1.02,-0.05); body.add(gr); }
  B(0.05,0.2,0.05,'#3a3f46',0,0.92,-0.1,{},body);
  const mount=new THREE.Group(); mount.position.set(0,1.1,-0.13); mount.rotation.x=-0.75; body.add(mount); RBX(0.09,0.17,0.02,0.01,'#1a1a20',0,0,0,{},mount);
  const scr=new THREE.Mesh(new THREE.PlaneGeometry(0.075,0.155),new THREE.MeshBasicMaterial({color:'#ffffff',toneMapped:false})); scr.position.z=0.011; mount.add(scr);
  const key=B(0.02,0.05,0.02,'#c9ccd2',0.18,0.86,-0.2,{},body); const fob=B(0.04,0.06,0.01,'#c8202a',0.18,0.8,-0.2,{},body);
  // headlights
  const hl=[]; for (const s of [-1,1]){ const l=mesh(sph(0.07),EM('#fff4d6',0.2)); l.scale.set(1.3,0.8,0.5); l.position.set(s*0.22,0.62,-1.15); body.add(l); hl.push(l); }
  const spot=new THREE.SpotLight('#fff1d0',0,38,0.5,0.9,1.2); spot.position.set(0,0.65,-1.2); body.add(spot); const tgt=new THREE.Object3D(); tgt.position.set(0,-0.6,-12); body.add(tgt); spot.target=tgt;
  SG(0.5,0.12,label('ALPENBLICK',{w:512,h:120,bg:'#ff8a1a',fg:'#1b1b22',font:'900 84px "Inter Display"'}),0.48,0.6,-0.6,R/2,body,0.15);
  return {g, body, scr, mount, hl, spot, key}; }
const SM = snowmobile(); GW.SM = SM;
SM.on = (k)=>{ SM.hl.forEach(l=>l.material.emissiveIntensity = 0.2 + 3.0*k); SM.spot.intensity = 9*k; };

// ---------- PISTENRAUPE (groomer, front = local −z) ----------
function groomer(){ const g=new THREE.Group(); world.add(g); const RED='#c8202a';
  for (const s of [-1,1]){ const tr=new THREE.Group(); tr.position.set(s*1.55,0,0.2); g.add(tr); RBX(0.9,0.9,4.4,0.35,'#22252b',0,0.45,0,{},tr);
    for (let i=0;i<22;i++) B(0.95,0.06,0.1,'#3a3f46',0,0.9,-2.0+i*0.19,{},tr); for (const z of [-1.6,-0.5,0.6,1.7]){ const w=mesh(new THREE.CylinderGeometry(0.3,0.3,0.92,14),'#5a5f66'); w.rotation.z=R/2; w.position.set(0,0.45,z); tr.add(w); } }
  RBX(2.3,0.9,4.0,0.12,RED,0,1.2,0.3,{},g);                                                    // chassis
  RBX(2.1,1.5,1.9,0.14,RED,0,2.35,-0.35,{},g);                                                  // cab
  const cg=new THREE.MeshStandardMaterial({color:'#1d2638',roughness:0.1,metalness:0.4}); { const f=new THREE.Mesh(new THREE.BoxGeometry(1.85,0.9,0.05),cg); f.position.set(0,2.55,-1.32); f.rotation.x=0.18; g.add(f);
    for (const s of [-1,1]){ const sw=new THREE.Mesh(new THREE.BoxGeometry(0.05,0.85,1.5),cg); sw.position.set(s*1.06,2.55,-0.35); g.add(sw); } }
  RBX(2.2,0.12,2.0,0.05,'#1b1b22',0,3.13,-0.35,{},g);
  const bar=B(1.9,0.1,0.12,'#1b1b22',0,3.28,-1.15,{},g); const lamps=[]; for (let i=0;i<4;i++){ const l=mesh(new THREE.CylinderGeometry(0.11,0.11,0.12,14),EM('#fff4d6',3.5)); l.rotation.x=R/2; l.position.set(-0.75+i*0.5,3.28,-1.25); g.add(l); lamps.push(l); }
  for (const s of [-1,1]){ const l=mesh(new THREE.CylinderGeometry(0.13,0.13,0.1,14),EM('#fff4d6',3.5)); l.rotation.x=R/2; l.position.set(s*0.85,1.45,-1.72); g.add(l); lamps.push(l); }
  const beacon=mesh(new THREE.CylinderGeometry(0.1,0.12,0.2,12),EM('#ffa31a',2.5)); beacon.position.set(0.6,3.3,0.1); g.add(beacon);
  // front blade (wide, curved) on arms
  const blade=new THREE.Group(); blade.position.set(0,0.55,-2.9); g.add(blade); RBX(4.6,0.95,0.2,0.06,'#d9d9d2',0,0,0,{},blade); B(4.6,0.12,0.3,'#8a8f96',0,-0.45,-0.08,{},blade);
  for (const s of [-1,1]) B(0.15,0.15,1.2,'#3a3f46',s*0.9,0.2,0.65,{},blade);
  // rear tiller + finisher mat
  const til=new THREE.Group(); til.position.set(0,0.4,2.9); g.add(til); RBX(4.2,0.6,0.9,0.15,'#d9d9d2',0,0,0,{},til); B(4.2,0.04,0.8,'#5a5f66',0,-0.3,0.75,{},til);
  for (const s of [-1,1]) B(0.15,0.15,1.0,'#3a3f46',s*0.8,0.3,-0.55,{},til);
  SG(1.4,0.3,label('BERGBAHNEN',{w:768,h:170,bg:RED,fg:'#ffffff',font:'900 110px "Inter Display"'}),1.161,1.35,0.6,R/2,g,0.2);
  SG(1.4,0.3,label('BERGBAHNEN',{w:768,h:170,bg:RED,fg:'#ffffff',font:'900 110px "Inter Display"'}),-1.161,1.35,0.6,-R/2,g,0.2);
  const spots=[]; for (const [x,y,z] of [[-0.6,3.2,-1.4],[0.6,3.2,-1.4]]){ const sp=new THREE.SpotLight('#fff1d0',90,60,0.6,0.45,1.1); sp.position.set(x,y,z); g.add(sp); const tg=new THREE.Object3D(); tg.position.set(x*3,-1,-20); g.add(tg); sp.target=tg; spots.push(sp); }
  const bl=new THREE.PointLight('#ffa31a',0,9,1.8); bl.position.set(0.6,3.6,0.1); g.add(bl);
  // seats inside the cab (driver left, passenger right)
  return {g, lamps, beacon, bl, spots, blade}; }
const GR = groomer(); GW.GR = GR;
UPD.push(t=>{ const k = 0.5+0.5*Math.sin(t*9); GR.beacon.material.emissiveIntensity = 0.6+2.4*k; GR.bl.intensity = 3*k*(GR.g.visible?1:0); GR.beacon.rotation.y = t*7; });

// ---------- SESSELBAHN (2er-Sessel) ----------
const LZ1 = 26.0, LZ2 = 29.0, LZC = 27.5, LRT = 1.5;           // down side / up side / bullwheel centre z / radius
const LXT = LS.X0+2.4, LXB = MS.X1-2.4;                         // bullwheel centres (top station / Mittelstation)
const LH = 4.0;                                                 // cable height above station floor
function cableY(x){ if (x <= LS.X1) return LS.Y+LH; if (x >= MS.X0) return MS.Y+LH; const u=(x-LS.X1)/(MS.X0-LS.X1); return LS.Y+LH + (MS.Y-LS.Y)*u + 10*Math.pow(Math.sin(R*u),2); }
const LIN = LXB-LXT, LARC = R*LRT, LTOT = 2*LIN + 2*LARC;
function linePt(s){ s = ((s%LTOT)+LTOT)%LTOT;              // s=0: leaving the top bullwheel on the down side
  if (s < LIN){ const x=LXT+s; return [x, cableY(x), LZ1, -R/2]; }
  if (s < LIN+LARC){ const a=(s-LIN)/LRT; const x=LXB+Math.sin(a)*LRT, z=LZC-Math.cos(a)*LRT; return [x, cableY(LXB), z, -R/2 + a]; }
  if (s < 2*LIN+LARC){ const x=LXB-(s-LIN-LARC); return [x, cableY(x), LZ2, R/2]; }
  const a=(s-2*LIN-LARC)/LRT; const x=LXT-Math.sin(a)*LRT, z=LZC+Math.cos(a)*LRT; return [x, cableY(LXT), z, R/2 + a]; }
// cable (two lines as thin tubes following cableY)
for (const z of [LZ1, LZ2]){ const pts=[]; for (let x=LXT; x<=LXB+0.01; x+=1.5) pts.push(new THREE.Vector3(x, cableY(x)+0.05, z));
  const tube=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),120,0.028,6,false),toon('#2a2d33')); world.add(tube); }
// towers
for (const x of [112, 130, 146]){ const gy=gh(x,LZC), cy=cableY(x); const tw=new THREE.Group(); tw.position.set(x,gy,LZC); world.add(tw); const th=cy-gy;
  B(0.55,th+0.2,0.55,'#8a8f96',0,(th+0.2)/2,0,{},tw); B(0.35,0.35,4.0,'#8a8f96',0,th+0.25,0,{},tw);
  for (const z of [-1.5,1.5]){ B(1.3,0.18,0.25,'#5a5f66',0,th+0.12,z,{},tw); for (let i=0;i<4;i++){ const w=mesh(new THREE.CylinderGeometry(0.09,0.09,0.08,12),'#3a3f46'); w.rotation.x=R/2; w.position.set(-0.45+i*0.3,th+0.02,z); tw.add(w); } }
  for (let i=0;i<Math.floor(th/0.5);i++) B(0.4,0.03,0.08,'#6f747b',0,0.5+i*0.5,0.3,{},tw); }
// chairs
function chair(col){ const g=new THREE.Group(); world.add(g);
  B(0.18,0.22,0.3,'#55595f',0,0,0,{},g); const h=mesh(new THREE.CylinderGeometry(0.03,0.03,2.9,8),'#9aa0a8'); h.position.set(0,-1.45,0.12); g.add(h);
  B(0.05,0.05,0.5,'#9aa0a8',0,-2.9,-0.08,{},g);
  const seat=new THREE.Group(); seat.position.set(0,-3.35,0); g.add(seat);
  RBX(1.15,0.08,0.5,0.03,col,0,0,0,{},seat); RBX(1.15,0.6,0.07,0.03,col,0,0.33,0.27,{},seat);           // seat + backrest
  for (const s of [-1,1]){ B(0.05,0.3,0.5,'#9aa0a8',s*0.6,0.15,0,{},seat); }
  B(1.25,0.05,0.05,'#9aa0a8',0,0.62,0.3,{},seat); for (const s of [-1,1]) B(0.04,0.35,0.04,'#9aa0a8',s*0.6,0.8,0.3,{},seat);
  const bar=new THREE.Group(); bar.position.set(0,0.64,0.3); seat.add(bar);                                // safety bar, pivots at the top
  B(1.2,0.04,0.04,'#c9ccd2',0,0,0,{},bar); for (const s of [-1,1]) B(0.04,0.04,0.75,'#c9ccd2',s*0.58,0,-0.37,{},bar);
  B(1.2,0.04,0.04,'#c9ccd2',0,0,-0.75,{},bar); B(0.04,0.6,0.04,'#c9ccd2',0,-0.3,-0.75,{},bar); B(0.7,0.04,0.2,'#c9ccd2',0,-0.6,-0.7,{},bar);
  return {g, seat, bar}; }
const CHAIR_COLS=['#2f6fc6','#2f6fc6','#c8202a']; const CH=[]; const NCH=13;
for (let i=0;i<NCH;i++){ const c=chair(CHAIR_COLS[i%3]); c.s0 = i*LTOT/NCH; c.bar.rotation.x = -1.6; CH.push(c); }
GW.CH = CH; GW.linePt = linePt; GW.LTOT = LTOT;
GW.liftD = t=>0;                                               // distance the line has moved (set per part)
GW.benChair = -1; GW.benChairS = null;                         // Ben's chair may detach (slows in stations)
function placeChairs(t){ const D=GW.liftD(t); CH.forEach((c,i)=>{ const s = (i===GW.benChair && GW.benChairS) ? GW.benChairS(t) : c.s0 + D; const q=linePt(s); c.g.position.set(q[0],q[1],q[2]); c.g.rotation.y=q[3];
  c.g.rotation.z = (i===GW.benChair ? (GW.benSwing ? GW.benSwing(t) : 0) : 0.02*Math.sin(t*1.3+i)); c.__s = s; }); }
UPD.push(placeChairs);
// ---------- Liftstation oben (Sesselbahn), dark ----------
function station(P, name, top){ const cx=(P.X0+P.X1)/2, cz=(P.Z0+P.Z1)/2, w=P.X1-P.X0+1, d=P.Z1-P.Z0+1, Y=P.Y;
  B(w+1,3,d+1,'#9d9a93',cx,Y-1.5,cz); flat(w+1,d+1,cx,Y+0.006,cz,conc,2.0);
  const H=5.4, grp={};
  for (const [x,z] of [[P.X0-0.3,P.Z0-0.3],[P.X0-0.3,P.Z1+0.3],[P.X1+0.3,P.Z0-0.3],[P.X1+0.3,P.Z1+0.3],[cx,P.Z0-0.3],[cx,P.Z1+0.3]]) B(0.3,H,0.3,STEEL,x,Y+H/2,z);
  B(w+1.6,0.25,d+1.6,'#5a6270',cx,Y+H+0.1,cz); B(w+1.3,0.4,d+1.3,'#f4f7fc',cx,Y+H+0.4,cz);
  for (let i=0;i<10;i++){ const ic=mesh(new THREE.ConeGeometry(0.05,0.3+rnd()*0.3,6),toon('#dbeaff',{roughness:0.1})); ic.rotation.x=R; ic.position.set(P.X0+i*(w/10),Y+H-0.2,P.Z0-1.0); world.add(ic); }
  // uphill wall (top station) / downhill wall (bottom) closed, north wall closed with windows, south (piste side) open
  const xw = top ? P.X0-0.35 : P.X1+0.35; B(0.25,H,d+0.6,'#c9c3b5',xw,Y+H/2,cz);
  B(w+0.6,H,0.25,'#c9c3b5',cx,Y+H/2,P.Z1+0.35); for (let x=P.X0+1.5; x<P.X1-0.8; x+=2.6) B(1.6,1.0,0.05,'#2b3550',x,Y+2.6,P.Z1+0.21);
  B(w+0.6,1.1,0.25,'#c9c3b5',cx,Y+H-0.55,P.Z0-0.35);                                                       // header over the open side
  const ttl=label(name,{w:2048,h:256,bg:'#1f5fa8',fg:'#ffffff',font:'900 140px "Inter Display"'}); SG(6.0,0.75,ttl,cx,Y+H-0.55,P.Z0-0.49,R,world,0.25);
  // bullwheel + drive housing
  const bx = top ? LXT : LXB; const bw=new THREE.Group(); bw.position.set(bx, Y+LH+0.35, LZC); world.add(bw);
  { const rim=mesh(new THREE.TorusGeometry(LRT,0.08,10,48),'#1f5fa8'); rim.rotation.x=R/2; bw.add(rim); for (let i=0;i<6;i++){ const sp=B(LRT*2,0.06,0.06,'#8a8f96',0,0,0,{},bw); sp.rotation.y=i*R/6; }
    const hub=mesh(new THREE.CylinderGeometry(0.25,0.25,0.4,16),'#555'); bw.add(hub); B(0.5,0.9,0.5,STEEL,0,0.65,0,{},bw); }
  B(2.2,1.2,1.6,'#5a6270',bx,Y+LH+1.6,LZC); B(0.2,LH+1.5,0.2,STEEL,bx,Y+(LH+1.5)/2,LZC+2.0);
  // rails the chairs ride on in the station
  { const a = top ? bx : P.X0-0.5, b = top ? P.X1+0.5 : bx; for (const z of [LZ1, LZ2]) B(b-a,0.1,0.1,'#6f747b',(a+b)/2,Y+LH+0.3,z); }
  // boarding / exit line
  B(3.0,0.012,0.1,'#ffcc2a',bx+(top?2.2:-2.2),Y+0.012,LZ1+0.75); B(3.0,0.012,0.1,'#ffcc2a',bx+(top?2.2:-2.2),Y+0.012,LZ1-0.75);
  return grp; }
station(LS,'SESSELBAHN  KAMMLIFT',true);
station(MS,'MITTELSTATION',false);
// operator console (Steuerpult) in the top station: kneehole faces −z (towards the open piste side)
const PULT = {x:94.4, z:31.3};
{ const g=new THREE.Group(); g.position.set(PULT.x, LS.Y, PULT.z); world.add(g); const C='#d5d2c8';
  B(1.8,0.06,0.85,'#e6e3da',0,0.93,0,{},g);                       // top
  for (const s of [-1,1]) B(0.32,0.9,0.85,C,s*0.74,0.45,0,{},g);  // side cabinets (kneehole between them, 1.16 wide)
  B(1.16,0.9,0.05,C,0,0.45,0.4,{},g);                              // back panel (closed side, north)
  const pn=new THREE.Group(); pn.position.set(0,1.06,0.12); pn.rotation.x=-0.6; g.add(pn); RBX(1.7,0.05,0.55,0.02,'#3a3f46',0,0,0,{},pn);
  const btn=[]; for (let i=0;i<8;i++){ const b=mesh(new THREE.CylinderGeometry(0.03,0.03,0.03,12),EM(['#2ad16a','#ff3a2a','#ffcc2a','#2a8aff'][i%4],0.3)); b.position.set(-0.6+i*0.17,0.035,-0.05); pn.add(b); btn.push(b); }
  const stop=mesh(new THREE.CylinderGeometry(0.07,0.07,0.06,16),EM('#ff2a2a',0.5)); stop.position.set(0.55,0.04,0.15); pn.add(stop);
  const scr=RBX(0.5,0.02,0.3,0.01,EM('#2a3a5a',0.4),-0.4,0.03,0.12,{},pn); GW.pultBtn=btn; GW.pultScr=scr;
  SG(0.9,0.2,label('STEUERPULT  ·  KAMMLIFT',{w:768,h:170,bg:'#1b1b22',fg:'#ffcc2a',font:'800 70px Inter'}),0,0.75,-0.43,R,g,0.3);
  // stuff under the desk: cable duct, a dropped glove
  B(0.12,0.08,0.8,'#2a2d33',-0.45,0.04,0.05,{},g); }
GW.PULT = PULT;
// webcam „LIVE-BILD SESSELBAHN“ on the south-east corner post, a second one at the Mittelstation
function webcam(x,y,z,ry,text){ const cam=new THREE.Group(); cam.position.set(x,y,z); cam.rotation.set(0.35,ry,0); world.add(cam);
  RBX(0.26,0.16,0.36,0.03,'#e9edf2',0,0,0.1,{},cam); const lens=mesh(new THREE.CylinderGeometry(0.06,0.06,0.04,14),'#1b1b20'); lens.rotation.x=R/2; lens.position.z=0.3; cam.add(lens);
  const led=mesh(sph(0.025),EM('#ff2a2a',3)); led.position.set(0.09,0.06,0.28); cam.add(led); return led; }
GW.liftLed = webcam(LS.X1+0.3, LS.Y+4.4, LS.Z0-0.55, R+0.75, '');
SG(2.2,0.42,label('●  LIVE-BILD SESSELBAHN',{w:1024,h:196,bg:'#1b1b22',fg:'#ff5a4a',font:'900 84px "Inter Display"'}),LS.X1-0.9,LS.Y+3.9,LS.Z0-0.5,R,world,0.6);
GW.msLed = webcam(MS.X0-0.3, MS.Y+4.4, MS.Z0-0.55, R-0.75, '');
SG(2.2,0.42,label('●  LIVE-BILD MITTELSTATION',{w:1024,h:196,bg:'#1b1b22',fg:'#ff5a4a',font:'900 76px "Inter Display"'}),MS.X0+0.9,MS.Y+3.9,MS.Z0-0.5,R,world,0.6);
UPD.push(t=>{ const k=(Math.sin(t*6)>0)?3:0.4; GW.liftLed.material.emissiveIntensity=k; });
// station lights (top station: off in T2, on in T3 when the lift starts; Mittelstation: on)
const lsLamps=[]; for (const x of [90.5, 94.5]){ const lp=B(1.2,0.06,0.25,EM('#fff1d0',0.0),x,LS.Y+5.0,27.5); const L=new THREE.PointLight('#ffdcae',0,13,1.5); L.position.set(x,LS.Y+4.6,27.0); world.add(L); lsLamps.push([lp,L]); }
GW.lsLight = k=>{ lsLamps.forEach(([lp,L])=>{ lp.material.emissiveIntensity=1.6*k; L.intensity=7*k; L.visible=k>0.01; }); GW.pultBtn.forEach(b=>b.material.emissiveIntensity=0.3+1.8*k); GW.pultScr.material.emissiveIntensity=0.4+1.4*k; };
const msLamps=[]; for (const x of [163.5, 168.5]){ B(1.2,0.06,0.25,EM('#fff1d0',1.6),x,MS.Y+5.0,27.5); const L=new THREE.PointLight('#ffdcae',7,13,1.5); L.position.set(x,MS.Y+4.6,27.0); world.add(L); msLamps.push(L); }
// ---------- Mittelstation: Bergwacht + Polizei (T3) ----------
const MSX = {};
{ const sm2=[]; for (const [x,z,ry,col] of [[157.0,18.5,0.4,'#c8202a'],[161.5,17.2,-0.3,'#c8202a'],[150.0,12.0,1.2,'#1f5fa8']]){ const g=new THREE.Group(); g.position.set(x,gh(x,z),z); g.rotation.y=ry; world.add(g);
    RBX(0.95,0.45,1.2,0.16,col,0,0.56,-0.6,{},g); RBX(0.78,0.34,1.7,0.08,'#2a2d33',0,0.3,0.55,{},g); RBX(0.58,0.2,1.05,0.08,'#15161a',0,0.88,0.55,{},g);
    for (const s of [-1,1]) RBX(0.14,0.05,1.25,0.02,'#2a2d33',s*0.48,0.05,-0.85,{},g);
    const bc=mesh(new THREE.CylinderGeometry(0.08,0.08,0.16,12),EM(col==='#1f5fa8'?'#3a7aff':'#3a7aff',2.5)); bc.position.set(0,1.25,0.2); g.add(bc); B(0.04,0.4,0.04,'#3a3f46',0,1.0,0.2,{},g);
    SG(0.6,0.14,label(col==='#1f5fa8'?'POLIZEI':'BERGWACHT',{w:512,h:120,bg:col,fg:'#ffffff',font:'900 84px "Inter Display"'}),0.48,0.6,-0.6,R/2,g,0.25); sm2.push(bc); }
  const blues=[]; for (const [x,z] of [[157,18.5],[150,12]]){ const L=new THREE.PointLight('#3a6aff',0,16,1.6); L.position.set(x,gh(x,z)+1.6,z); world.add(L); blues.push(L); }
  // floodlights on tripods, aimed at where the groomer stops
  const floods=[]; for (const [x,z] of [[163,19.5],[148,19.0]]){ const g=new THREE.Group(); g.position.set(x,gh(x,z),z); world.add(g); for (const a of [0,2.1,4.2]){ const l=B(0.04,1.9,0.04,'#3a3f46',Math.cos(a)*0.35,0.9,Math.sin(a)*0.35,{},g); l.rotation.set(Math.sin(a)*0.18,0,-Math.cos(a)*0.18); }
    const head=RBX(0.5,0.35,0.2,0.04,EM('#fff4d6',3),0,1.95,0,{},g); head.lookAt(155,gh(155,14)+1,14); const sp=new THREE.SpotLight('#eef4ff',140,45,0.5,0.5,1.1); sp.position.set(x,gh(x,z)+2.0,z); world.add(sp); sp.target.position.set(155,gh(155,14),14); world.add(sp.target); floods.push(sp); }
  MSX.beacons=sm2; MSX.blues=blues; MSX.floods=floods; }
UPD.push(t=>{ const on = GW.msOn ? GW.msOn(t) : 0; MSX.beacons.forEach((b,i)=>{ const k=(Math.sin(t*14+i*2)>0)?1:0; b.material.emissiveIntensity=0.3+3.5*k*on; });
  MSX.blues.forEach((L,i)=>{ const k=(Math.sin(t*14+i*2)>0)?1:0.15; L.intensity=26*k*on; L.visible=on>0.01; }); MSX.floods.forEach(s=>{ s.intensity=140*on; s.visible=on>0.01; }); });
GW.MSX = MSX;

// ---------- HOTELZIMMER (für Videoanruf + Rückblende), weit weg bei z=-1000 ----------
const HZ = {x:0, y:0, z:-1000};
{ const g=new THREE.Group(); g.position.set(HZ.x,HZ.y,HZ.z); world.add(g); GW.hotel=g;
  const wallT=txt(256,256,(x)=>{ x.fillStyle='#d9cdb8'; x.fillRect(0,0,256,256); for (let i=0;i<16;i++){ x.fillStyle='rgba(255,255,255,.12)'; x.fillRect(i*16,0,6,256); } });
  const W2=(w,h,x,y,z,ry)=>{ const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshStandardMaterial({map:wallT,roughness:0.9})); m.position.set(x,y,z); m.rotation.y=ry; m.receiveShadow=true; g.add(m); };
  W2(6,2.8,0,1.4,-2.5,0); W2(6,2.8,0,1.4,2.5,R); W2(5,2.8,-3,1.4,0,R/2); W2(5,2.8,3,1.4,0,-R/2);
  B(6,0.05,5,'#6b5240',0,0,0,{},g); B(6,0.05,5,'#efe9dd',0,2.8,0,{},g);
  // bed: head against the west wall (x=-3), Toni half sitting, facing +x
  B(2.1,0.45,1.6,'#5a3a24',-1.95,0.22,0,{},g); B(2.0,0.2,1.5,'#f4f1ea',-1.95,0.55,0,{},g); B(0.12,1.1,1.7,'#5a3a24',-2.95,0.55,0,{},g);
  for (const z of [-0.35,0.35]){ const pl=RBX(0.35,0.4,0.6,0.15,'#ffffff',-2.7,0.85,z,{},g); pl.rotation.z=0.5; }
  const quilt=RBX(1.5,0.22,1.55,0.1,'#7aa0c8',-1.35,0.72,0,{},g);
  const hw=RBX(0.3,0.12,0.22,0.06,'#e0503a',-1.6,0.86,0.45,{},g);                                          // Wärmflasche
  B(0.5,0.55,0.45,'#5a3a24',-2.6,0.28,1.1,{},g); const tea=mesh(new THREE.CylinderGeometry(0.05,0.045,0.1,12),'#ffffff'); tea.position.set(-2.55,0.6,1.05); g.add(tea);
  const lampL=new THREE.PointLight('#ffcf8a',5,6,1.6); lampL.position.set(-2.5,1.3,1.2); g.add(lampL); const sh=mesh(new THREE.ConeGeometry(0.18,0.22,14,1,true),toon('#efe2c8',{side:THREE.DoubleSide})); sh.position.set(-2.55,1.0,1.1); g.add(sh);
  // TV on the wall behind the bed? -> TV opposite the bed (east wall) so Toni watches it, and a second view: phone camera sees Toni with the window behind
  const tv=RBX(1.3,0.78,0.06,0.02,'#111114',2.95,1.45,0,{},g); tv.rotation.y=-R/2;
  const tvScr=new THREE.Mesh(new THREE.PlaneGeometry(1.2,0.68),new THREE.MeshBasicMaterial({color:'#ffffff',toneMapped:false})); tvScr.position.set(2.91,1.45,0); tvScr.rotation.y=-R/2; g.add(tvScr); GW.tvScr=tvScr;
  const tvL=new THREE.PointLight('#9ab8ff',2.2,4,1.6); tvL.position.set(2.4,1.45,0); g.add(tvL);
  // window with the dark village outside, curtains
  const winT=txt(256,256,(x)=>{ x.fillStyle='#141a3a'; x.fillRect(0,0,256,256); for (let i=0;i<40;i++){ x.fillStyle='#ffd18a'; x.fillRect(rnd()*256,140+rnd()*100,3,3); } x.fillStyle='#2a3060'; x.beginPath(); x.moveTo(0,150); x.lineTo(80,60); x.lineTo(160,130); x.lineTo(256,40); x.lineTo(256,256); x.lineTo(0,256); x.fill(); });
  SG(1.4,1.2,winT,-1.2,1.5,-2.47,0,g,0.6); for (const s of [-1,1]) B(0.35,2.2,0.06,'#a0383a',-1.2+s*0.85,1.4,-2.42,{},g);
  SG(0.9,0.6,label('HOTEL ALPENROSE',{w:768,h:300,bg:'#5a3a24',fg:'#ffe9b0',font:'800 92px Inter'}),0.8,2.1,-2.47,0,g,0.2);
  B(0.6,0.9,0.4,'#5a3a24',1.8,0.45,-2.2,{},g); const jacket=RBX(0.5,0.7,0.12,0.04,'#c8202a',0.8,1.3,2.44,{},g);   // ski school jacket on a hook (the stolen one was his spare)
}
GW.HZ = HZ;
// the sick (real) Toni in the hotel bed
const realToni = person({adult:true, seated:true, hairStyle:'short', hairCol:'#8a5a2e', skin:'#f0c3a8', shirt:'#e9e4d8', pants:'#7aa0c8', shoes:'#e9e4d8', face:{mouth:'closed', brows:'neutral', look:[0,0]}});
realToni.g.position.set(HZ.x-2.35, HZ.y+0.55, HZ.z); realToni.g.rotation.y = R/2; realToni.torso.rotation.x=-0.0; world.add(realToni.g);
realToni.g.rotation.order='YXZ'; realToni.g.rotation.x = -0.32;   // leaning back into the pillows
{ const nose=mesh(sph(0.022),'#e07a6a'); nose.position.set(0,0.0,0.135); realToni.head.add(nose); const towel=RBX(0.2,0.04,0.1,0.02,'#ffffff',0,0.12,0.06,{},realToni.head); towel.rotation.x=-0.3; }
GW.realToni = realToni;

// ---------- light culling (only lights near the camera count; keeps the render fast) ----------
const LIGHTS=[]; scene.traverse(o=>{ if ((o.isPointLight||o.isSpotLight) && o.distance>0) LIGHTS.push(o); });
GW.CABS.forEach(c=>c.body.traverse(o=>{ if (o.isPointLight){ o.intensity=0; o.visible=false; o.__off=true; } }));
UPD.push(t=>{ const c=camera.position, w=new THREE.Vector3(); for (const L of LIGHTS){ if (L.__off) { L.visible=false; continue; } if (L.__keep!==undefined){ L.visible=L.__keep; continue; }
  L.getWorldPosition(w); const near = w.distanceTo(c) < L.distance + (L.isSpotLight ? 40 : 14); if (L.__want===undefined) L.__want=true; L.visible = near && L.__want && L.intensity>0.001; } });
