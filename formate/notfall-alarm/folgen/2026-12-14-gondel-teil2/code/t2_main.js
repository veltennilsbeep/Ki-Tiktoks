// ================= DIE GONDEL TEIL 2: Handlung =================
UPD.push(t=>{ for (const f of ANIM) f(t); });
const EH = HT.F + 1.55;
// ---------- key times ----------
const T_SEAT = 4.1, T_START = 5.2, T_DISM = EV.read_r6[1] - 0.1;          // on the sled / drive off / get off
const T_RUN = EV.RUN, TR = Math.max(T_RUN, T_DISM + 0.9), T_CROUCH = TR + 3.5;
const T_TONI = 7.55;                                                         // Toni bursts out of the emergency exit
const T_DRV_OUT = 20.0, T_DRV_IN = LN.p01[0] - 0.55;                        // driver leaves the groomer / crouches at the desk
// ---------- parked gondola cabins in the station (lift closed) ----------
{ const LIN = GW.ST.X1-GW.ST.XT; GW.CABS.forEach((c,i)=>{ const s = 1.0 + i*3.4; const q = railPt(s); let rot = s<LIN ? R : (s<LIN+R*GW.ST.RT ? R-(s-LIN)/GW.ST.RT : 0); c.g.position.set(q[0],q[1],q[2]); c.g.rotation.y=rot; c.g.visible = q[0] < GW.ST.X1+0.5; }); }
// ---------- the snowmobile ride ----------
const SMK = [[0,12.8,12.2],[T_START,12.8,12.2],[6.4,15.4,12.4],[7.6,20.6,13.2],[8.8,28.3,14.6],[10.0,38.4,16.1],[11.2,50.0,17.1],[12.4,62.2,17.5],[13.6,74.6,17.4],[14.7,85.6,17.0],[15.6,92.0,17.4],[16.35,94.6,18.4],[16.9,95.2,18.9],[17.35,95.3,19.0],[DUR+1,95.3,19.0]];
const smP = mono(SMK);
const SMYAW = []; { let last=-R/2; for (let i=0;i<=1200;i++){ const t=T_START+i*0.01; const b=smP(t+0.12), c=smP(t-0.12); const mv=Math.hypot(b[1]-c[1],b[2]-c[2]);
  if (mv>0.03){ let y=Math.atan2(-(b[1]-c[1]), -(b[2]-c[2])); while (y-last>R) y-=2*R; while (y-last<-R) y+=2*R; last=y; } SMYAW.push(last); } }
const smYaw = t=>{ if (t<=T_START) return -R/2; const u=Math.min((t-T_START)/0.01,1199.99); const i=Math.floor(u); return SMYAW[i]+(SMYAW[i+1]-SMYAW[i])*(u-i); };
function smPose(t){ const a = smP(t); const b = smP(t+0.12), c = smP(t-0.12); const mv = Math.hypot(b[1]-c[1], b[2]-c[2]); const yaw = smYaw(t);
  const x=a[1], z=a[2]; const fx=-Math.sin(yaw), fz=-Math.cos(yaw);
  const y = gh(x,z); const pitch = Math.atan2(gh(x+fx*0.9,z+fz*0.9) - gh(x-fx*0.9,z-fz*0.9), 1.8);
  const sp = mv/0.24; return {x,y,z,yaw,pitch,sp}; }
const unwrap = y=>y;
// swerve: lean + roll when the groomer cuts in
const ROLL = mono([[0,0],[14.9,0],[15.5,0.05],[16.0,0.22],[16.5,0.26],[16.9,0.1],[17.4,-0.02],[17.7,0],[DUR+1,0]]);
UPD.push(t=>{ const p = smPose(t); SM.g.position.set(p.x, p.y, p.z); SM.g.rotation.order='YXZ'; SM.g.rotation.set(p.pitch, p.yaw, ROLL(t)[1]);
  SM.body.position.y = (p.sp>1 ? 0.02*Math.sin(t*23) + 0.015*Math.sin(t*37) : 0.0) + (t>T_START-0.4 && t<T_START+0.3 ? 0.01*Math.sin(t*60) : 0);
  const on = ease((t-4.75)/0.2); SM.on(on); SM.__p = p; });
// snow spray from the skis when fast
{ const N=260, base=[]; for (let i=0;i<N;i++) base.push([rnd()<0.5?-1:1, rnd(), rnd(), rnd()]);
  const geo=new THREE.BufferGeometry(); const arr=new Float32Array(N*3); geo.setAttribute('position',new THREE.BufferAttribute(arr,3));
  const pts=new THREE.Points(geo,new THREE.PointsMaterial({map:DOT,color:'#ffffff',size:0.05,transparent:true,opacity:0.9,depthWrite:false})); pts.frustumCulled=false; SM.g.add(pts);
  UPD.push(t=>{ const sp = SM.__p ? SM.__p.sp : 0; const k = clamp01((sp-2)/6) + (t>15.3 && t<17.3 ? 0.8 : 0); pts.visible = k>0.02; pts.material.opacity = 0.85*Math.min(k,1);
    for (let i=0;i<N;i++){ const [s,a,b,c]=base[i]; const u=((t*1.6+a)%1); arr[i*3]=s*(0.55+u*1.4*(0.6+b)) + (t>15.3&&t<17.3 ? -u*1.5 : 0); arr[i*3+1]=0.05+u*(1-u)*2.2*(0.4+c)*Math.min(k,1.2); arr[i*3+2]=-0.6+u*2.4*(0.5+c); } geo.attributes.position.needsUpdate=true; }); }
// Ben's arms on the handlebar (part of the sled while he sits on it)
const smArms = new THREE.Group(); SM.body.add(smArms);
for (const s of [-1,1]){ smArms.add(limb([s*0.34,1.04,-0.04],[s*0.3,1.22,0.22],0.05,'#2f6fc6')); smArms.add(limb([s*0.3,1.22,0.22],[s*0.24,1.42,0.42],0.06,'#2f6fc6'));
  const gl=mesh(rbox(0.1,0.09,0.12,0.04),'#1d2a52'); gl.position.set(s*0.34,1.045,-0.05); smArms.add(gl); }
UPD.push(t=>{ smArms.visible = t > T_SEAT+0.35 && t < T_DISM+0.1; SM.scr.material.map = PHONE_TEX[0]; let kk=0; RULES.forEach((r,i)=>{ if (t>=r[0]) kk=i+1; }); SM.scr.material.map = PHONE_TEX[kk]; SM.scr.material.needsUpdate = true; });
// ---------- the groomer: comes up the piste, turns across, stops ----------
const GRK = [[0,186,15.0],[8.0,146,15.0],[12.0,128.5,15.0],[13.9,120.5,15.0],[15.2,111.5,15.2],[16.2,106.0,15.6],[16.9,103.5,15.9],[17.3,102.8,16.0],[DUR+1,102.8,16.0]];
const grP = mono(GRK); const GYAW = mono([[0,R/2],[15.0,R/2],[16.0,R*0.78],[16.9,R*0.98],[17.3,R],[DUR+1,R]]);
UPD.push(t=>{ const a=grP(t); const x=a[1], z=a[2], yaw=GYAW(t)[1]; const fx=-Math.sin(yaw), fz=-Math.cos(yaw);
  GR.g.position.set(x, gh(x,z), z); GR.g.rotation.order='YXZ'; GR.g.rotation.set(Math.atan2(gh(x+fx*2,z+fz*2)-gh(x-fx*2,z-fz*2),4), yaw, 0); });
// ---------- characters ----------
// Wirtin (from Teil 1): grey bun, blouse, checked apron
const wirt = person({adult:true, seated:false, hairStyle:'bun', hairCol:'#c9c9c9', skin:SKIN.light, shirt:'#f4efe6', pants:'#2a3a2e', shoes:'#3a2a1e', face:{mouth:'closed', brows:'neutral', look:[0,0]}});
world.add(wirt.g); mouthFor(wirt,'wirt'); blinks(wirt,3.8,1.3);
{ const skirt=mesh(new THREE.CylinderGeometry(0.2,0.3,0.5,20),'#2a4a34'); skirt.position.y=0.38; wirt.g.add(skirt);
  const ck = txt(128,128,(x)=>{ x.fillStyle='#ffffff'; x.fillRect(0,0,128,128); x.fillStyle='rgba(200,32,42,.75)'; for (let i=0;i<8;i+=2){ x.fillRect(i*16,0,16,128); x.fillRect(0,i*16,128,16); } });
  const ap=new THREE.Mesh(new THREE.PlaneGeometry(0.3,0.55),new THREE.MeshStandardMaterial({map:ck,roughness:0.9})); ap.position.set(0,0.5,0.31); ap.rotation.x=-0.12; wirt.g.add(ap);
  const bib=new THREE.Mesh(new THREE.PlaneGeometry(0.22,0.2),new THREE.MeshStandardMaterial({map:ck,roughness:0.9})); bib.position.set(0,0.86,0.125); wirt.g.add(bib); }
walker2(wirt, [[0,8.05,HT.F,10.15],[1.5,8.2,HT.F,10.15],[2.4,8.75,HT.F,10.2],[DUR+1,8.75,HT.F,10.2]], {name:'wirt', stride:1.05});
UPD.push(t=>{ wirt.g.visible = t < 6.0; const grab = win(t, 0.55, 2.05, 0.2), reach = win(t, 1.9, 3.2, 0.3);
  wirt.arms[1].up.rotation.set(-1.45*grab - 1.2*reach*(1-grab), 0, 0.1); wirt.arms[1].lo.rotation.set(-0.3*grab,0,0); wirt.arms[0].up.rotation.set(-0.5*grab,0,-0.2); wirt.face.brow(0.55); });
// "Toni" (the fake one): red ski-school jacket too big, helmet; goggles up -> scar visible
const toni = person({adult:true, seated:false, hairStyle:'short', hairCol:'#2a2018', skin:SKIN.light, shirt:'#c8202a', jacket:'#c8202a', pants:'#1b1b22', shoes:'#2a2d33', face:{mouth:'closed', brows:'neutral', look:[0,0]}});
toni.torso.scale.set(1.3,1.08,1.22); world.add(toni.g); mouthFor(toni,'toni'); blinks(toni,3.3,0.4);
toni.arms.forEach(A=>A.up.children[0].scale.set(1.25,1.0,1.25));
{ const hel = mesh(new THREE.SphereGeometry(0.152,24,14,0,R*2,0,R*0.55),'#f2f2f2'); hel.position.y=0.02; toni.head.add(hel);
  const gog = new THREE.Group(); toni.head.add(gog); gog.position.set(0,0.16,-0.02); gog.rotation.x=-0.5;
  const band = mesh(new THREE.TorusGeometry(0.15,0.018,6,28),'#1b1b22'); band.rotation.x=R/2; gog.add(band);
  const vis = mesh(rbox(0.21,0.08,0.05,0.025),toon('#ff8a2a',{roughness:0.1,metalness:0.4,emissive:'#ff6a1a',emissiveIntensity:0.25})); vis.position.set(0,0,0.13); gog.add(vis);
  const scar = B(0.006,0.05,0.004,'#8a3a3a',0.04,-0.085,0.125,{},toni.head); scar.rotation.z=0.4;
  const stub = mesh(sph(0.128),'#b89a82'); stub.scale.set(0.95,0.7,0.9); stub.position.set(0,-0.075,0.012); toni.head.add(stub); }
const tPhone = RBX(0.07,0.15,0.012,0.012,'#1a1a20',0,-0.1,0.05,{},toni.arms[1].hand); tPhone.visible=false;
walker2(toni, [[0,9.0,HT.F,10.2],[T_TONI-0.05,9.0,HT.F,10.2],[T_TONI+0.55,10.7,HT.F,10.25],[T_TONI+1.0,11.6,0,10.6],[T_TONI+1.9,14.6,0,11.6],[T_TONI+2.5,15.6,0,11.9],[T_TONI+3.0,15.8,0,11.95],[DUR+1,15.8,0,11.95]],
  {name:'toni', stride:1.5, runAt:2.4, face:t=>[SM.g.position.x, SM.g.position.z]});
UPD.push(t=>{ toni.g.visible = t > T_TONI-0.05 && t < 13.5; const sh = win(t, LN.f04[0]-0.1, LN.f04[1]+0.3, 0.25);
  if ((toni.__amt||0) < 0.5){ toni.arms[0].up.rotation.set(-1.6*sh,0,-0.4*sh); toni.arms[0].lo.rotation.set(-0.5*sh,0,0); }
  const ph = win(t, LN.f04[1]+0.1, 14, 0.35); tPhone.visible = ph>0.05; if (ph>0.05){ toni.arms[1].up.rotation.set(-2.6*ph,0,0.55*ph); toni.arms[1].lo.rotation.set(-2.1*ph,0,0); tPhone.rotation.set(0,R/2,0); }
  toni.face.brow(0.7); });
// the groomer driver (Komplize): beanie, beard, hi-vis vest over a dark jacket, radio on the chest, flashlight
const fahr = person({adult:true, seated:false, hairStyle:'short', hairCol:'#4a3020', skin:'#e6b48e', shirt:'#2a2d33', jacket:'#2a2d33', pants:'#2a3140', shoes:'#2a2018', face:{mouth:'closed', brows:'neutral', look:[0,0]}});
fahr.torso.scale.set(1.18,1.05,1.12); world.add(fahr.g); mouthFor(fahr,'fahr'); blinks(fahr,3.5,0.9);
{ const vest = mesh(cap(0.168,0.24), toon('#d8f02a',{emissive:'#b8d01a',emissiveIntensity:0.12})); vest.scale.set(1.08,1.0,0.78); vest.position.y=0.8; fahr.g.add(vest); vest.scale.multiply(new THREE.Vector3(1.18,1.05,1.12));
  for (const y of [0.72,0.86]){ const st=mesh(new THREE.CylinderGeometry(0.171,0.171,0.035,32,1,true),toon('#e8e8e8',{emissive:'#ffffff',emissiveIntensity:0.5,side:THREE.DoubleSide})); st.scale.set(1.27,1,0.875); st.position.y=y; fahr.g.add(st); }
  const beanie = mesh(new THREE.SphereGeometry(0.142,20,12,0,R*2,0,R*0.5),'#c25a1a'); beanie.position.y=0.03; fahr.head.add(beanie); const rim=mesh(new THREE.TorusGeometry(0.135,0.02,8,24),'#c25a1a'); rim.rotation.x=R/2; rim.position.y=0.04; fahr.head.add(rim);
  const beard = mesh(sph(0.1),'#4a3020'); beard.scale.set(1.1,0.75,0.75); beard.position.set(0,-0.08,0.07); fahr.head.add(beard); const mus=mesh(cap(0.015,0.06),'#4a3020'); mus.rotation.z=R/2; mus.position.set(0,-0.04,0.13); fahr.head.add(mus);
  const radio = RBX(0.07,0.12,0.04,0.012,'#1b1b22',-0.1,0.9,0.15,{},fahr.g); const ant=B(0.01,0.1,0.01,'#1b1b22',-0.12,1.0,0.15,{},fahr.g); const led=mesh(sph(0.009),EM('#ff3a2a',0.2)); led.position.set(-0.085,0.94,0.172); fahr.g.add(led); fahr.led=led; }
const flash = new THREE.Group(); fahr.arms[1].hand.add(flash); flash.position.set(0,-0.06,0.05); flash.rotation.x = -R/2;
{ const bd=mesh(new THREE.CylinderGeometry(0.022,0.026,0.2,12),'#2a2d33'); flash.add(bd); const ln=mesh(new THREE.CylinderGeometry(0.03,0.03,0.02,12),EM('#fff6dc',3)); ln.position.y=0.1; flash.add(ln);
  const sp=new THREE.SpotLight('#fff2d6',0,22,0.32,0.5,1.4); sp.position.set(0,0.1,0); flash.add(sp); const tg=new THREE.Object3D(); tg.position.set(0,4,0); flash.add(tg); sp.target=tg; flash.sp=sp; }
const FK = [[0,100.3,gh(100.3,16.3),16.3],[T_DRV_OUT,100.3,gh(100.3,16.3),16.3],[T_DRV_OUT+0.75,99.6,gh(99.6,17.9),17.9],[T_DRV_OUT+1.95,98.4,gh(98.4,20.6),20.6],[T_DRV_OUT+3.25,97.0,LS.Y,23.6],[T_DRV_OUT+4.55,95.6,LS.Y,26.6],[T_DRV_OUT+5.45,94.85,LS.Y,28.6],[T_DRV_IN-0.05,94.5,LS.Y,29.55],[DUR+1,94.5,LS.Y,29.55]];
// y of the keys follows the terrain (piste -> station floor)
walker2(fahr, FK, {name:'fahr', stride:1.5, runAt:2.2, face:t=> t>T_DRV_IN-0.6 ? [GW.PULT.x, 31.3] : [camera.position.x, camera.position.z]});
UPD.push(t=>{ fahr.g.visible = t > T_DRV_OUT; const a=fahr.__P(t); fahr.g.position.y = Math.max(a[2], gh(a[1],a[3])) + (fahr.g.position.y - a[2]);
  // crouch in front of the desk
  const cr = ease((t-T_DRV_IN+0.1)/0.5);
  if (cr>0){ fahr.legs.forEach((L,i)=>{ L.th.rotation.set(-1.45*cr - (i?0.15:0)*cr,0,(i?1:-1)*0.18*cr); L.kn.rotation.set(2.25*cr,0,0); }); fahr.g.position.y -= 0.5*cr; fahr.g.rotation.x += 0.25*cr; }
  // flashlight: sweeps the floor while he walks in, then points down next to Ben; the other hand reaches out
  const fl = t > T_DRV_OUT+0.5; flash.sp.intensity = fl ? 55 : 0; flash.visible = t > T_DRV_OUT;
  if ((fahr.__amt||0) > 0.2 || cr < 0.5){ const sw = Math.sin(t*2.3)*0.35; fahr.arms[1].up.rotation.set(-1.05+0.1*Math.sin(t*1.7), sw, 0.15); fahr.arms[1].lo.rotation.set(-0.3,0,0); }
  else { fahr.arms[1].up.rotation.set(-0.9,0.3,0.25); fahr.arms[1].lo.rotation.set(-0.5,0,0); }
  const hand = win(t, LN.p01[0]+2.2, EV.R7+0.6, 0.4); if (hand>0.01){ fahr.arms[0].up.rotation.set(-1.25*hand,0,-0.1*hand); fahr.arms[0].lo.rotation.set(-0.25*hand,0,0); }
  const rad = win(t, EV.RADIO-0.1, LN.f05[1]+0.4, 0.15); fahr.led.material.emissiveIntensity = 0.2 + rad*3*(Math.sin(t*40)>0?1:0.3);
  if (rad>0.01){ fahr.head.rotation.y += -0.5*rad; fahr.head.rotation.x += 0.25*rad; }
  fahr.face.brow(t > LN.f05[0] ? 0.6 : 0.0); });
// ---------- snow bursts in through the emergency exit ----------
{ const N=220, base=[]; for (let i=0;i<N;i++) base.push([rnd(),rnd(),rnd(),rnd()]); const arr=new Float32Array(N*3); const geo=new THREE.BufferGeometry(); geo.setAttribute('position',new THREE.BufferAttribute(arr,3));
  const pts=new THREE.Points(geo,new THREE.PointsMaterial({map:DOT,color:'#f4f8ff',size:0.022,transparent:true,opacity:0.95,depthWrite:false})); pts.frustumCulled=false; world.add(pts);
  UPD.push(t=>{ const k = t<0 ? 0 : Math.max(0, 1 - t/2.6); pts.visible = k>0.01 && t<3.2; pts.material.opacity=0.95*Math.min(1,k*1.6);
    for (let i=0;i<N;i++){ const [a,b,c,d]=base[i]; const u=((t*0.9+a)%1); arr[i*3]=GW.SK.X1+1.2 - u*3.2; arr[i*3+1]=HT.F+0.2+b*2.0 + Math.sin(t*3+c*9)*0.15 - u*0.4; arr[i*3+2]=9.7+c*1.0 + (d-0.5)*u*2.2; } geo.attributes.position.needsUpdate=true; }); }
// ---------- doors ----------
UPD.push(t=>{ GW.exitDoor.rotation.y = 1.35*ease((t+0.05)/0.45)*(1-0.0) ; });
// ---------- Ben: phone hand (glove) + left hand ----------
fp = fpArm({phone:true, sleeve:'#2f6fc6', skin:'#1d2a52'}); camera.add(fp);
const lh = fpArm({phone:false, sleeve:'#2f6fc6', skin:'#1d2a52'}); camera.add(lh); lh.scale.set(-1,1,1);
const READ_ON_FOOT = [[EV.R7-0.15, EV.read_r7[1]+0.35]];
UPD.push(t=>{ let up=0; for (const [a,b] of READ_ON_FOOT) up=Math.max(up, win(t,a,b,0.4));
  fp.position.set(-0.02, -0.52 + up*0.40, -0.34); fp.rotation.set(0.28, 0.08, 0.04); fp.visible = up>0.01;
  let kk=0; RULES.forEach((r,i)=>{ if (t>=r[0]) kk=i+1; }); fp.userData.screen.material.map = PHONE_TEX[kk];
  // left hand: pushes the exit door, is held by the Wirtin, rips free
  const push = win(t, -0.5, 0.45, 0.12), held = win(t, 0.75, 2.0, 0.12);
  lh.visible = (push+held) > 0.01 && t < T_SEAT; lh.position.set(0.14 + 0.02*held, -0.4 + 0.25*push + 0.12*held + 0.04*Math.sin(t*25)*held, -0.42 - 0.25*held); lh.rotation.set(0.6+0.5*push - 0.4*held, -0.2, -0.1); });

// ================= CAMERA =================
const k=(t,p,yaw,pitch,fov,roll=0)=>[t,p[0],p[1],p[2],yaw,pitch,roll,fov];
const KA = [
 k(-0.3,[9.35,EH,10.2],4.45,-0.06,70),                        // hook: at the emergency exit, shoving it open
 k(0.3,[9.5,EH,10.2],4.42,-0.07,70),
 k(0.85,[9.5,EH,10.15],7.62,-0.1,64),                           // the Wirtin grabs his sleeve
 k(1.55,[9.55,EH,10.15],7.7,-0.12,62),
 k(2.15,[9.85,EH,10.2],4.4,-0.06,70),                          // rips free, back to the door
 k(2.7,[10.75,EH-0.05,10.25],4.15,-0.1,72),                    // out into the snow
 k(3.15,[11.4,1.56,10.75],4.05,-0.1,72),                        // turns left: the orange snowmobile
 k(3.6,[11.95,1.55,11.55],3.95,-0.28,70),
 k(T_SEAT,[12.4,1.72,12.2],4.70,-0.12,68),                      // on the seat
];
for (let i=1;i<KA.length;i++) if (KA[i][0] < KA[i-1][0]+0.12){ console.warn('cam key pushed', i, KA[i][0]); KA[i][0]=KA[i-1][0]+0.12; }
const camA = mono(KA);
// head on the sled: yaw/pitch offsets relative to the sled
const HK0 = [[T_SEAT,-0.01,-0.12,68],[4.7,0.0,-0.3,64],[5.4,0.0,-0.06,70],[T_TONI+0.6,0.0,-0.04,72],[LN.f04[0]-0.25,0.0,-0.03,72],[LN.f04[0]+0.3,3.0,-0.02,44],[LN.f04[1]-0.1,2.98,-0.02,40],[EV.R5-0.05,0.02,-0.08,72],
  [EV.R5+0.35,0.0,-0.46,60],[EV.read_r5[1]+0.05,0.0,-0.44,60],[EV.GROOM+0.3,0.0,-0.05,68],[LN.t04[0]+0.6,0.08,-0.04,62],[15.75,0.4,-0.03,60],[16.6,0.85,-0.04,62],[EV.R6-0.1,0.5,-0.08,64],
  [EV.R6+0.45,0.0,-0.5,60],[T_DISM,0.0,-0.48,60]];
const HK = mono(HK0.map(([t,a,b,f])=>[t,a, b>-0.2 && Math.abs(a)<1 ? b-0.1 : b, f]));
// on foot again: get off, run into the station, under the desk
const PX = GW.PULT.x, PZ = GW.PULT.z, CY = LS.Y+0.62;
const GZ=(x,z,h)=>gh(x,z)+h;
const KB = mono([
 k(T_DISM+0.4,[94.5,GZ(94.5,19.0,1.62),19.0],-3.3,-0.15,68),
 k(TR,[94.35,GZ(94.35,19.6,1.6),19.6],-3.22,-0.05,70),               // gets off, looks at the station
 k(TR+0.4,[94.28,GZ(94.28,20.45,1.6),20.45],-3.26,-0.03,71),
 k(TR+1.0,[94.2,LS.Y+1.6,22.4],-3.3,0.0,72),
 k(TR+1.5,[93.8,LS.Y+1.6,25.2],-3.33,0.32,72),                  // dark station, chairs hang still overhead
 k(TR+2.3,[94.05,LS.Y+1.55,28.6],-3.25,0.0,70),
 k(TR+2.6,[94.3,LS.Y+1.4,30.05],-4.6,-0.1,70),                   // turns round
 k(TR+2.95,[94.38,LS.Y+0.72,30.45],-5.7,-0.05,70),                // ducks down in front of the desk
 k(T_CROUCH,[PX,CY,PZ+0.08],-2*R+0.02,-0.02,70),                    // crawls under the desk, faces the opening
 k(T_CROUCH+0.8,[PX,CY,PZ+0.05],-2*R-0.06,0.0,68),
 k(T_CROUCH+1.5,[PX,CY,PZ+0.05],-2*R+0.05,0.0,66),                  // footsteps, flashlight
 k(T_DRV_IN,[PX,CY,PZ+0.05],-2*R+0.03,0.02,62),
 k(LN.p01[0]+1.5,[PX,CY,PZ+0.05],-2*R+0.0,0.08,56),                 // the driver, crouching, friendly
 k(LN.p01[1],[PX,CY,PZ+0.05],-2*R+0.0,0.08,54),
 k(EV.RADIO+0.4,[PX,CY,PZ+0.05],-2*R-0.02,0.04,44),                 // the radio crackles
 k(LN.f05[1]+0.2,[PX,CY,PZ+0.05],-2*R-0.02,0.04,42),
 k(LN.t05[1]-0.4,[PX,CY,PZ+0.05],-2*R+0.0,0.06,50),
 k(EV.R7+0.3,[PX,CY,PZ+0.05],-2*R+0.0,-0.32,62),                    // Regel 7
 k(EV.read_r7[1],[PX,CY,PZ+0.05],-2*R+0.0,-0.3,62),
 k(EV.CARD+0.6,[PX,CY,PZ+0.05],-2*R+0.08,0.15,58),                  // looks up at the dark chairs
 k(DUR+0.5,[PX,CY,PZ+0.05],-2*R+0.1,0.16,56),
]);
camera.rotation.order='YXZ';
const SEATL = new THREE.Vector3(0,1.72,0.42);
UPD.push(t=>{ let x,y,z,yaw,pitch,roll,fov;
  if (t < T_SEAT){ const c=camA(t); [x,y,z,yaw,pitch,roll,fov]=[c[1],c[2],c[3],c[4],c[5],c[6],c[7]]; }
  else if (t < T_DISM+0.4){ SM.g.updateMatrixWorld(true); const w = SEATL.clone().applyMatrix4(SM.g.matrixWorld); const h=HK(Math.min(t,T_DISM)); const p=SM.__p;
    // blend into the dismount
    const u = ease((t-T_DISM)/0.4); const c2=KB(T_DISM+0.4);
    x=lerp(w.x,c2[1],u); y=lerp(w.y,c2[2],u); z=lerp(w.z,c2[3],u); yaw=lerp(unwrap(p.yaw)+h[1], c2[4], u); pitch=lerp(p.pitch*0.8+h[2], c2[5], u); roll=lerp(ROLL(t)[1]*0.6, 0, u); fov=lerp(h[3], c2[7], u);
    if (t>T_START){ const sp=p.sp; y += 0.012*Math.sin(t*19)*clamp01(sp/8); pitch += 0.008*Math.sin(t*27)*clamp01(sp/8); } }
  else { const c=KB(t); [x,y,z,yaw,pitch,roll,fov]=[c[1],c[2],c[3],c[4],c[5],c[6],c[7]];
    const c2=KB(t+0.05); const sp=Math.hypot(c2[1]-c[1],c2[3]-c[3])/0.05; const amp=clamp01(sp/1.6)*1.1; y += Math.sin(t*10.5)*0.03*amp; pitch += Math.sin(t*10.5+1.2)*0.012*amp; roll += Math.sin(t*5.25)*0.016*amp; }
  const calm = t > T_CROUCH ? 0.6 : 1; const breathe = Math.sin(t*(t>T_CROUCH?5.8:4.4))*0.006;
  camera.position.set(x + hh(t,1)*0.005, y + hh(t,2)*0.004 + breathe, z);
  camera.rotation.set(pitch + hh(t,4)*0.01*calm, yaw + hh(t,3)*0.01*calm, roll + hh(t,5)*0.005);
  camera.fov=fov; camera.updateProjectionMatrix(); });
UPD.push(t=>{ const c=window.__CAM; if (!c) return; camera.position.set(c[0],c[1],c[2]); camera.rotation.set(c[4],c[3],0); camera.fov=c[5]; camera.updateProjectionMatrix(); });

// ================= LIGHT (late dusk: blue hour; warm ski room; dark lift station lit by the groomer) =================
HEMI.color.set('#8a96cc'); HEMI.groundColor.set('#5a4a6a'); HEMI.intensity = 0.5; scene.environmentIntensity = 0.16;
sun.color.set('#ff9a68'); sun.intensity = 2.6; sun.shadow.mapSize.set(2048,2048);
Object.assign(sun.shadow.camera,{left:-16,right:16,top:16,bottom:-16,near:0.5,far:80}); sun.shadow.camera.updateProjectionMatrix();
GW.lsLight(0);
UPD.push(t=>{ const cx=camera.position.x, cz=camera.position.z; const inSki = cx < SK.X1 && cz > HT.Z0; const inLS = cx > LS.X0-0.5 && cx < LS.X1+0.5 && cz > LS.Z0+1.0;
  sun.target.position.set(cx,camera.position.y-2,cz); sun.position.set(cx+30, camera.position.y+10, cz-10);
  sun.intensity = inSki ? 1.0 : (inLS ? 0.5 : 2.6); HEMI.intensity = inSki ? 0.2 : (inLS ? 0.2 : 0.5); });
GW.realToni.g.visible = false;
window.__camera=camera; window.__GW=GW;
