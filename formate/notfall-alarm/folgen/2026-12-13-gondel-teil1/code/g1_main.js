// ================= DIE GONDEL TEIL 1: timing =================
UPD.push(t=>{ for (const f of ANIM) f(t); });
const E0 = 1.55, EH = HT.F + 1.55, EC = HT.F + 1.02;     // eye heights: platform, hut, crouching
const T_GRAB = LN.f02[0]+0.35, T_RIP = EV.DEPART, T_JUMP = EV.DEPART+4.1;   // Toni steps out at the platform end (cabin crawls at 2 m/s)
const T_HUTDOOR = EV.RUNH+2.3, T_SKIDOOR = EV.read_r3[1]+0.51, T_HIDE = EV.RUNS+2.6;
const T_TONI_IN = EV.STOMP; const F03 = LINES.find(l=>l[5]==='f03'); const T_GOGGLES = F03[1] + F03[4][4] - 0.2;
const T_WIRT = LN.w02[0]-1.2;
// ---------- cabins on the loop ----------
const LIN = ST.X1-ST.XT, LARC = R*ST.RT, LTOT = 2*LIN + LARC;
// cabins: crawl, then 2 m/s along the platform (Toni can step out), then out onto the cable at 5 m/s
const D = t=>{ const u = t - EV.DEPART; let e = 0;
  if (u<=0) e = 0; else if (u<0.6) e = u*u/0.6; else if (u<4.6) e = 0.6 + 2*(u-0.6);
  else if (u<6.0) e = 8.6 + 2*(u-4.6) + 3*(u-4.6)*(u-4.6)/2.8; else e = 13.5 + 5*(u-6.0);
  return 0.08*t + e; };
const sOf = p=> p<0 ? 30*p : (p>LTOT ? LTOT + 30*(p-LTOT) : p);
const TONI_CAB = 4, SKI_CAB = 5, P0 = i=> 25.39 + 7.5*(i-TONI_CAB);
function cabAt(i,t){ const s = sOf(P0(i) + D(t)); const q = railPt(s); let rot;
  if (s < LIN) rot = R; else if (s < LIN+LARC) rot = R - (s-LIN)/ST.RT; else rot = 0; return {x:q[0], y:q[1], z:q[2], rot, s}; }
UPD.push(t=>{ CABS.forEach((c,i)=>{ const a = cabAt(i,t); c.g.position.set(a.x, a.y, a.z); c.g.rotation.y = a.rot; c.g.visible = Math.abs(a.x) < 160;
  const sw = a.x>ST.X1 ? 0.04*Math.sin(t*1.3+i) : 0.012*Math.sin(t*2+i); c.body.rotation.z = sw;
  const boarding = a.s > LIN+LARC && a.x > -4.5 && a.x < 3.6; const open = i===TONI_CAB ? (t < T_JUMP+0.5 ? 1 : 1-ease((t-T_JUMP-0.5)/0.5)) : (i===SKI_CAB && t < 4 ? 1-ease((t-2.6)/0.5) : (boarding ? 1 : 0));
  c.doors.forEach(([d,s])=> d.position.x = s*(0.34 + 0.6*open)); }); bull.rotation.y = -D(t)/ST.RT; });
const CAB_FLOOR = 0.28;   // top of the cabin floor (floor box 0.2 ± 0.07)
const cabPos = (i,t)=>{ const a = cabAt(i,t); return [a.x, CAB_FLOOR, a.z + (a.rot===0 ? 0.5 : -0.5)]; };
// ---------- characters ----------
// "Toni": red ski-school jacket (too big, no badge on the sleeve), helmet, goggles; without goggles a stranger with a scar
const toni = person({adult:true, seated:false, hairStyle:'short', hairCol:'#2a2018', skin:SKIN.light, shirt:'#c8202a', jacket:'#c8202a', pants:'#1b1b22', shoes:'#2a2d33', face:{mouth:'closed', brows:'neutral', look:[0,0]}});
toni.torso.scale.set(1.3,1.08,1.22); world.add(toni.g); mouthFor(toni,'toni'); blinks(toni,3.3,0.4);
toni.arms.forEach(A=>A.up.children[0].scale.set(1.25,1.0,1.25));
{ const hel = mesh(new THREE.SphereGeometry(0.152,24,14,0,R*2,0,R*0.55),'#f2f2f2'); hel.position.y=0.02; toni.head.add(hel); const st=mesh(new THREE.TorusGeometry(0.152,0.012,6,24),'#1b1b22'); st.rotation.x=R/2; st.position.y=0.03; toni.head.add(st);
  const gog = new THREE.Group(); toni.head.add(gog); gog.position.set(0,0.03,0.0); toni.gog = gog;
  const band = mesh(new THREE.TorusGeometry(0.15,0.018,6,28),'#1b1b22'); band.rotation.x=R/2; gog.add(band);
  const vis = mesh(rbox(0.21,0.08,0.05,0.025),toon('#ff8a2a',{roughness:0.1,metalness:0.4,emissive:'#ff6a1a',emissiveIntensity:0.25})); vis.position.set(0,0,0.13); gog.add(vis);
  const scar = B(0.006,0.05,0.004,'#8a3a3a',0.04,-0.085,0.125,{},toni.head); scar.rotation.z=0.4;
  const stub = mesh(sph(0.128),'#b89a82'); stub.scale.set(0.95,0.7,0.9); stub.position.set(0,-0.075,0.012); toni.head.add(stub); }
const tPhone = RBX(0.07,0.15,0.012,0.012,'#1a1a20',0,-0.1,0.05,{},toni.arms[1].hand); tPhone.visible=false;
// Wirtin: ~60, grey bun, white blouse, red-checked apron, dark green skirt
const wirt = person({adult:true, seated:false, hairStyle:'bun', hairCol:'#c9c9c9', skin:SKIN.light, shirt:'#f4efe6', pants:'#2a3a2e', shoes:'#3a2a1e', face:{mouth:'closed', brows:'neutral', look:[0,0]}});
world.add(wirt.g); mouthFor(wirt,'wirt'); blinks(wirt,3.8,1.3);
{ const skirt=mesh(new THREE.CylinderGeometry(0.2,0.3,0.5,20),'#2a4a34'); skirt.position.y=0.38; wirt.g.add(skirt);
  const ck = txt(128,128,(x)=>{ x.fillStyle='#ffffff'; x.fillRect(0,0,128,128); x.fillStyle='rgba(200,32,42,.75)'; for (let i=0;i<8;i+=2){ x.fillRect(i*16,0,16,128); x.fillRect(0,i*16,128,16); } });
  const ap=new THREE.Mesh(new THREE.PlaneGeometry(0.3,0.55),new THREE.MeshStandardMaterial({map:ck,roughness:0.9})); ap.position.set(0,0.5,0.31); ap.rotation.x=-0.12; wirt.g.add(ap);
  const bib=new THREE.Mesh(new THREE.PlaneGeometry(0.22,0.2),new THREE.MeshStandardMaterial({map:ck,roughness:0.9})); bib.position.set(0,0.86,0.125); wirt.g.add(bib); }
const rag = RBX(0.14,0.02,0.1,0.01,'#e9e1cf',0,-0.1,0.05,{},wirt.arms[1].hand);
// two late skiers hurry into a cabin in the hook
const skiers=[]; for (const [col,hc] of [['#2f6fc6','#ffb43a'],['#2fb3a3','#c8202a']]){ const p=person({adult:true, seated:false, hairStyle:'short', hairCol:'#3b2a1e', skin:SKIN.light, shirt:col, jacket:col, pants:'#1b1b22', shoes:'#2a2d33'});
  const hel=mesh(new THREE.SphereGeometry(0.15,20,12,0,R*2,0,R*0.55),hc); p.head.add(hel); world.add(p.g);
  const sk=new THREE.Group(); p.g.add(sk); sk.position.set(0.22,1.25,-0.05); sk.rotation.set(0.15,0,0.35); B(0.08,1.65,0.03,hc,0,0,0,{},sk); B(0.08,1.65,0.03,hc,0.09,0,0,{},sk); skiers.push(p); }
// ---- Toni: in the cabin door (rides along), grabs Ben, is pulled off, jumps out at the exit, runs back; later in the ski room on the phone
const tK = []; for (let t=0; t<T_JUMP-0.1; t+=0.2) tK.push([t, ...cabPos(TONI_CAB,t)]); tK.push([T_JUMP, ...cabPos(TONI_CAB,T_JUMP)]);
{ const c = cabPos(TONI_CAB, T_JUMP); tK.push([T_JUMP+0.4, c[0]+0.85, 0, 2.6],[T_JUMP+0.85, c[0]+1.6, 0, 2.95],[T_JUMP+1.25, c[0]+1.85, 0, 3.05],[T_JUMP+1.5, c[0]+1.7, 0, 3.1]); }
tK.push([EV.RUNH+1.4, 3.2, 0, 3.6],[EV.RUNH+1.45, 3.2, 0, 3.6],
  [T_TONI_IN-0.6, 4.0, HT.F, 14.95],[T_TONI_IN+1.0, 5.7, HT.F, 14.85],[LN.w02[1], 5.7, HT.F, 14.85],[LN.w02[1]+1.2, 6.3, HT.F, 14.6],[DUR+1, 6.3, HT.F, 14.6]);
walker2(toni, tK, {name:'toni', stride:1.4, still:t=> t < T_JUMP, face:t=> t < T_JUMP ? [camera.position.x, camera.position.z] : (t>T_TONI_IN+0.8 && t<LN.w02[0]+1.6 ? [5.0,17.5] : [camera.position.x, camera.position.z])});
const T_TONI_GONE = EV.RUNH+1.42;
UPD.push(t=>{ toni.g.visible = !(t > T_TONI_GONE && t < T_TONI_IN-0.55);
  if (t > T_JUMP && t < T_JUMP+0.4){ const j=(t-T_JUMP)/0.4; toni.g.position.y += Math.sin(j*R)*0.06; }   // step down out of the door
  // waving Ben over, grabbing his arm, holding on to the door
  const wave = win(t, LN.f01[0]-0.1, LN.f01[1]+0.2, 0.3), grab = win(t, T_GRAB, T_RIP+0.2, 0.15), hold = t<T_JUMP ? 1 : 0;
  if (t < T_JUMP){ toni.arms[0].up.rotation.set(-1.9*hold+0.4, 0, -0.5); toni.arms[0].lo.rotation.set(-0.5,0,0);
    toni.arms[1].up.rotation.set(-1.3*wave*(0.8+0.2*Math.sin(t*9)) - 1.45*grab, 0, 0.3*wave); toni.arms[1].lo.rotation.set(-0.6*wave-0.2*grab,0,0); }
  // phone at the ear in the ski room, goggles pushed up
  const ph = win(t, T_TONI_IN+0.6, LN.f03[1]+0.5, 0.35); tPhone.visible = ph>0.05;
  if (t > T_TONI_IN && (toni.__amt||0)<0.4){ toni.arms[1].up.rotation.set(-2.6*ph, 0, 0.55*ph); toni.arms[1].lo.rotation.set(-2.1*ph,0,0); tPhone.rotation.set(0,R/2,0); }
  const gg = ease((t-T_GOGGLES)/0.4); toni.gog.position.set(0, 0.03+0.13*gg, -0.02*gg); toni.gog.rotation.x = -0.5*gg;
  if (t > T_GOGGLES-0.3 && t < T_GOGGLES+0.5) toni.arms[0].up.rotation.set(-2.5*win(t,T_GOGGLES-0.3,T_GOGGLES+0.5,0.15),0,-0.3);
  toni.face.brow(t > T_TONI_IN ? 0.65 : (t>LN.f02[0]-0.2 ? 0.5 : 0.0)); });
// ---- Wirtin: wipes a table, steps into Ben's way; later comes round the rack end to Ben
walker2(wirt, [[0,-2.6,HT.F,11.9],[EV.RUNH+2.6,-2.6,HT.F,11.9],[LN.w01[0]-0.2,-1.5,HT.F,11.95],[LN.w01[1]+0.3,-1.5,HT.F,11.95],[EV.RUNS+0.5,-1.5,HT.F,11.95],[EV.RUNS+0.55,6.0,HT.F,16.6],
  [T_WIRT-3.25,3.4,HT.F,14.95],[T_WIRT-2.3,4.9,HT.F,15.5],[T_WIRT,9.3,HT.F,15.55],[T_WIRT+1.2,9.75,HT.F,13.7],[LN.w02[0]+0.4,10.0,HT.F,13.3],[DUR+1,10.0,HT.F,13.3]],
  {name:'wirt', stride:1.05, face:t=> t < LN.w01[0]-0.6 ? [-2.6,13.4] : [camera.position.x, camera.position.z]});
UPD.push(t=>{ wirt.g.visible = !(t > EV.RUNS+0.52 && t < T_WIRT-3.2);
  if ((wirt.__amt||0) < 0.35){ const wipe = t < LN.w01[0]-0.4; if (wipe){ wirt.arms[1].up.rotation.set(-0.95+0.1*Math.sin(t*5),0,0.2+0.25*Math.cos(t*5)); wirt.arms[1].lo.rotation.set(-0.6,0,0); wirt.g.rotation.x += 0.18; }
    const stop = win(t, LN.w01[0]-0.2, LN.w01[1]+0.4, 0.25); if (stop){ wirt.arms[0].up.rotation.set(-1.35*stop,0,-0.3*stop); wirt.arms[0].lo.rotation.set(-0.2,0,0); }
    const sh = win(t, LN.w02[0]+0.3, DUR+1, 0.35); if (sh>0.01){ wirt.arms[0].up.rotation.set(-1.3*sh,0,-0.1); wirt.arms[0].lo.rotation.set(-0.4*sh,0,0); } }
  rag.visible = t < EV.RUNS; wirt.face.brow(t < EV.RUNS ? 0.45 : -0.2); });
// ---- skiers: from the stand to cabin 3 (doors open), ride along inside
skiers.forEach((p,k)=>{ const ci = SKI_CAB; const sx = k?0.3:-0.3; const c0 = cabPos(ci,1.7);
  const keys=[[-1.5, 2.0+k*0.6, 0, 3.6-k*0.3],[1.6, c0[0]+sx, 0, 2.5],[2.2, cabPos(ci,2.2)[0]+sx, CAB_FLOOR, c0[2]-0.25]];
  for (let t=2.5; t<=EV.DEPART+8; t+=0.3){ const c=cabPos(ci,t); keys.push([t, c[0]+sx, CAB_FLOOR, c[2]-0.25]); }
  walker2(p, keys, {stride:1.25, still:t=> t>2.25, face:t=>[cabPos(ci,t)[0]+sx, 6] });
  UPD.push(t=>{ const c=cabAt(ci,t); p.g.visible = c.x < ST.X1-0.3; }); });
// ---------- doors ----------
UPD.push(t=>{ hutDoor.rotation.y = -1.4*ease((t-T_HUTDOOR+1.0)/0.4) * (1-ease((t-T_HUTDOOR-2.5)/0.6));
  skiDoor.rotation.y = -1.35*Math.max(ease((t-T_SKIDOOR+0.75)/0.35)*(1-ease((t-T_SKIDOOR-1.3)/0.5)), ease((t-T_TONI_IN+0.6)/0.4)*(1-ease((t-T_TONI_IN-1.4)/0.5)), ease((t-T_WIRT+3.6)/0.4)*(1-ease((t-T_WIRT+2.0)/0.5))); });

// ---------- Ben: phone hand (glove) ----------
fp = fpArm({phone:true, sleeve:'#2f6fc6', skin:'#1d2a52'}); camera.add(fp);
const lh = fpArm({phone:false, sleeve:'#2f6fc6', skin:'#1d2a52'}); camera.add(lh); lh.scale.set(-1,1,1);
const READ = RULES.map(r=>[r[0]-0.15, r[4]+0.35]);
UPD.push(t=>{ let up=0; for (const [a,b] of READ) up=Math.max(up, win(t,a,b,0.4));
  fp.position.set(-0.02, -0.52 + up*0.40, -0.34); fp.rotation.set(0.28, 0.08, 0.04 + RULES.reduce((s,r)=> s + ((t>r[0]&&t<r[0]+0.35)? Math.sin(t*90)*0.03:0),0));
  let kk=0; RULES.forEach((r,i)=>{ if (t>=r[0]) kk=i+1; }); fp.userData.screen.material.map = PHONE_TEX[kk]; fp.visible = up>0.01;
  // left hand: pulled by Toni, rips free; pushes the hut door
  const pull = win(t, T_GRAB, T_RIP+0.15, 0.12), push = win(t, T_HUTDOOR-1.1, T_HUTDOOR-0.4, 0.15) + win(t, T_SKIDOOR-0.95, T_SKIDOOR-0.3, 0.15);
  lh.visible = (pull+push) > 0.01; lh.position.set(0.12 - 0.04*pull, -0.42 + 0.22*pull + 0.3*push, -0.38 - 0.18*pull); lh.rotation.set(0.7+0.4*push, -0.2, -0.1); });

// ================= CAMERA =================
const k=(t,p,yaw,pitch,fov,roll=0)=>[t,p[0],p[1],p[2],yaw,pitch,roll,fov];
const KA = [
 k(0.0,[-4.6,E0,3.5],4.72,0.04,72),                         // hook: looking down the platform to the exit, cabins leaving into the dusk
 k(1.1,[-3.6,E0,3.7],4.82,0.03,70),
 k(2.3,[-0.6,E0,3.8],5.9,0.02,66),
 k(LN.f01[0]+0.2,[0.6,E0,4.3],6.38,0.02,62),               // Toni in the door, waving
 k(LN.f01[1],[0.6,E0,4.3],6.4,0.0,60),
 k(EV.R1+0.25,[0.6,E0,4.3],6.4,-0.3,62),                    // Regel 1
 k(EV.read_r1[1],[0.6,E0,4.3],6.38,-0.3,62),
 k(LN.t01[0]+0.9,[0.6,E0,4.25],6.33,-0.08,50),             // looks closer: jacket too big
 k(LN.t01[0]+2.6,[0.6,E0,4.2],6.42,-0.12,32),                // the sleeve: no ski-school badge
 k(LN.t01[1]-0.2,[0.6,E0,4.2],6.3,-0.02,48),
 k(T_GRAB+0.1,[0.75,E0,3.85],6.18,-0.1,58),                 // he grabs Ben's arm
 k(T_RIP+0.2,[0.6,E0,4.25],6.05,-0.04,66),                  // rips free
 k(T_RIP+1.5,[0.7,E0,4.25],5.55,-0.02,62),                  // the cabin pulls Toni out
 k(EV.R2+0.25,[0.8,E0,4.2],5.0,-0.2,60),                    // Regel 2
 k(EV.read_r2[1],[0.8,E0,4.2],5.0,-0.16,60),                // Toni runs back
 k(EV.RUNH+0.35,[0.7,E0,4.8],2.75,-0.05,70),                  // turns, runs to the hut
 k(EV.RUNH+0.9,[-1.0,E0-0.1,5.4],3.1,-0.08,70),             // down the steps
 k(T_HUTDOOR-0.3,[-1.6,E0,8.2],3.16,0.0,68),                 // the hut door
 k(T_HUTDOOR+0.5,[-1.65,EH,10.2],3.1,0.0,66),                // inside
 k(LN.w01[0]+0.1,[-1.6,EH,10.25],3.0,-0.04,62),               // the Wirtin in his way
 k(LN.w01[1],[-1.6,EH,10.25],2.98,-0.02,58),
 k(EV.R3+0.25,[-1.6,EH,10.25],3.0,-0.3,62),                   // Regel 3
 k(EV.read_r3[0]+1.2,[-1.6,EH,10.25],2.9,-0.28,62),              // still reading, already moving
 k(EV.read_r3[0]+1.7,[-0.75,EH,10.45],2.55,-0.24,66),              // round the table, past her
 k(EV.read_r3[0]+2.2,[-0.55,EH,11.7],2.4,-0.12,70),
 k(T_SKIDOOR-0.2,[3.0,EH,14.9],4.71,0.0,68),                       // ski room door
 k(T_SKIDOOR+0.5,[5.2,EH,14.9],5.0,-0.06,68),
 k(T_HIDE-0.64,[9.7,EH-0.1,13.3],5.9,-0.08,68),                    // round the rack end
 k(T_HIDE,[10.0,EC,11.95],7.4,0.0,64),                              // crouches behind the rack
 k(T_HIDE+0.4,[10.0,EC,11.95],8.453,0.0,60),                         // peeks to the door
 k(T_TONI_IN+1.0,[10.0,EC,11.95],8.433,0.06,54),
 k(LN.f03[0]+1.0,[10.0,EC,11.95],8.413,0.08,46),               // he phones
 k(T_GOGGLES+0.5,[10.0,EC,11.95],8.403,0.1,36),                // goggles off: a stranger
 k(LN.f03[1],[10.0,EC,11.95],8.413,0.08,40),
 k(LN.t02[1]-0.3,[10.0,EC,11.95],8.433,0.04,50),
 k(T_WIRT+0.4,[10.0,EC,11.95],8.883,0.04,58),
 k(LN.w02[0]+0.3,[10.0,EC,11.95],9.523,0.55,64),                // a hand on his shoulder: the Wirtin
 k(LN.w02[1]-1.0,[10.0,EC,11.95],9.533,0.56,60),
 k(LN.w02[1]+0.3,[10.0,EC,11.95],8.483,0.06,56),                // Toni turns round
 k(EV.R4+0.25,[10.0,EC,11.95],8.583,-0.25,62),                  // Regel 4
 k(EV.read_r4[1]-1.5,[9.8,EC,11.95],7.383,-0.15,62),
 k(EV.read_r4[1],[9.75,EC,11.95],6.003,-0.02,62),              // back left: NOTAUSGANG
 k(EV.CARD+0.6,[9.75,EC,11.95],6.013,0.0,56),
 k(DUR+0.5,[9.75,EC,11.95],6.013,0.0,52),
];
for (let i=1;i<KA.length;i++) if (KA[i][0] < KA[i-1][0]+0.12){ console.warn('cam key pushed', i, KA[i][0]); KA[i][0]=KA[i-1][0]+0.12; }
const camA = mono(KA); camera.rotation.order='YXZ'; window.__camAt = camA;
UPD.push(t=>{ const c=camA(t), c2=camA(t+0.05);
  const sp = Math.hypot(c2[1]-c[1], c2[3]-c[3])/0.05; const amp = clamp01(sp/1.6)*1.25;
  const crouch = t > T_HIDE-0.2 ? 0.5 : 1; const pull = win(t, T_GRAB, T_RIP, 0.12);
  const breathe = Math.sin(t*(t>T_HIDE?6.0:4.4))*0.008;
  camera.position.set(c[1] + hh(t,1)*0.006 + 0.03*pull*Math.sin(t*23), c[2] + hh(t,2)*0.005 + Math.sin(t*10.5)*0.03*amp + breathe, c[3] - 0.05*pull);
  camera.rotation.set(c[5] + hh(t,4)*0.012*crouch + Math.sin(t*10.5+1.2)*0.012*amp, c[4] + hh(t,3)*0.012*crouch, c[6] + hh(t,5)*0.006 + Math.sin(t*5.25)*0.016*amp);
  camera.fov=c[7]; camera.updateProjectionMatrix(); });
UPD.push(t=>{ const c=window.__CAM; if (!c) return; camera.position.set(c[0],c[1],c[2]); camera.rotation.set(c[4],c[3],0); camera.fov=c[5]; camera.updateProjectionMatrix(); });

// ================= LIGHT (dusk outside, warm hut, cold ski room) =================
HEMI.color.set('#9aa6d8'); HEMI.groundColor.set('#6a5a7a'); HEMI.intensity = 0.55; scene.environmentIntensity = 0.18;
sun.color.set('#ffb27a'); sun.intensity = 3.2; sun.shadow.mapSize.set(2048,2048);
Object.assign(sun.shadow.camera,{left:-14,right:14,top:14,bottom:-14,near:0.5,far:70}); sun.shadow.camera.updateProjectionMatrix();
const hutHemi = new THREE.HemisphereLight('#ffd7a8','#6a4a2a',0.0); scene.add(hutHemi);
UPD.push(t=>{ const cx=camera.position.x, cz=camera.position.z; const inside = cz > HT.Z0+0.3 || (t > T_HUTDOOR+0.3);
  sun.target.position.set(cx,0,cz); sun.position.set(cx+24, 9, cz-8);
  sun.intensity = inside ? 1.2 : 3.2; HEMI.intensity = inside ? 0.18 : 0.55; hutHemi.intensity = inside ? 0.55 : 0.0;
  GW.camLed.material.emissiveIntensity = (Math.sin(t*6)>0) ? 3 : 0.4; });
