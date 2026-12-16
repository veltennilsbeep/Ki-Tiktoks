// ================= DAS HALLENBAD TEIL 1: Beckenrand -> Duschgang -> Sprungturm =================
UPD.push(t=>{ for (const f of ANIM) f(t); });
const v3 = (x,y,z)=>new THREE.Vector3(x,y,z);
const EYE = 1.42;
const T_GRAB = LN.m02[0] + 0.15, T_FREE = LN.b01[0] + 0.05, T_WALK = LN.b01[0] + 0.3;
const T_VID = EV.VID, T_PF2 = EV.PF2, T_RUN = EV.RUN, T_TOWER = EV.TOWER, T_TOP = EV.TOP, T_DOOR = EV.DOOR;

// ================= CHARACTERS =================
// --- the fake Bademeister: red shirt (too big), sunglasses indoors, neck tattoo, whistle ---
function bademeister(){ const p = person({adult:true, seated:false, hairStyle:'buzz', hairCol:'#2a2018', skin:'#d9a27a', shirt:HC.red, pants:'#f2f2ee', shoes:'#f2f2ee', shortSleeves:true, face:{mouth:'closed', brows:'angry', look:[0,0]}});
  p.torso.scale.set(1.3,1.06,0.86); world.add(p.g); p.arms.forEach(A=>A.up.children[0].scale.set(1.35,1.0,1.35));
  for (const s of [-1,1]){ const gl=mesh(rbox(0.07,0.04,0.02,0.01),'#0d0d10'); gl.position.set(s*0.048,0.025,0.128); p.head.add(gl); } B(0.06,0.012,0.012,'#0d0d10',0,0.035,0.13,{},p.head);
  const tat=mesh(new THREE.TorusGeometry(0.03,0.008,6,12),'#1d2a52'); tat.position.set(0.045,-0.155,0.03); tat.rotation.y=0.9; p.head.add(tat); B(0.008,0.05,0.008,'#1d2a52',0.05,-0.19,0.03,{},p.head);
  const lab = SG(0.17,0.042,label('BADEAUFSICHT',{w:768,h:180,bg:HC.red,fg:'#ffffff',font:'900 84px "Inter Display"'}),0,0.88,0.152,0,p.g); const lab2 = SG(0.24,0.06,label('BADEAUFSICHT',{w:768,h:180,bg:HC.red,fg:'#ffffff',font:'900 84px "Inter Display"'}),0,0.9,-0.152,R,p.g);
  const wh = mesh(new THREE.CylinderGeometry(0.014,0.014,0.06,10),'#f2c230'); wh.rotation.x=R/2; wh.position.set(0,-0.07,0.15); p.head.add(wh); p.whistle = wh;
  const cord = mesh(new THREE.TorusGeometry(0.11,0.005,6,24),'#1b1b22'); cord.rotation.x=R/2-0.4; cord.position.set(0,0.98,0.03); p.g.add(cord);
  return p; }
const bm = bademeister(); mouthFor(bm,'bm'); blinks(bm,3.6,0.4);
// path: rushes in from the glass front -> stops in front of Ben -> grabs -> follows to the showers -> door of the Duschgang -> chases -> foot of the ladder -> backs away
const BMK = [[0,7.4,0,2.6],[0.35,7.65,0,1.7],[2.3,8.85,0,-3.25],[T_GRAB-0.35,8.9,0,-3.4],[T_GRAB+0.1,9.05,0,-3.65],[T_FREE+0.5,9.05,0,-3.65],
  [T_FREE+2.6,11.6,0,-6.6],[T_PF2-2.6,13.0,0,-9.3],[T_PF2-0.8,14.45,0,-9.95],[T_PF2-0.1,14.7,0,-9.95],[LN.m03[1]+0.2,16.4,0,-10.0],[T_RUN+0.9,16.4,0,-10.0],
  [T_RUN+2.0,14.4,0,-10.0],[T_RUN+2.9,13.1,0,-11.8],[T_TOWER+0.4,13.15,0,-17.2],[T_TOWER+1.4,11.55,0,-19.6],[T_DOOR+1.2,11.6,0,-19.5],[T_DOOR+2.6,12.9,0,-17.6],[DUR+1,12.9,0,-17.6]];
walker2(bm, BMK, {name:'bm', stride:1.45, runAt:2.6, face:t=> (t>T_DOOR+1.0 && t<T_DOOR+2.8) ? [1.0,6.0] : [camera.position.x, camera.position.z]});
UPD.push(t=>{ // whistle in the mouth at the start and in the shower door; grab with the right hand; reaches for Ben as he runs past
  bm.whistle.position.z = (t<0.6 || (t>T_PF2-0.3 && t<T_PF2+0.6)) ? 0.15 : -0.2; bm.whistle.visible = bm.whistle.position.z>0;
  const grab = win(t, T_GRAB-0.25, T_FREE+0.25, 0.25); if (grab>0.01){ bm.arms[1].up.rotation.set(-1.35*grab,0,0.12); bm.arms[1].lo.rotation.set(-0.25*grab,0,0); }
  const hand = win(t, LN.m03[0]+0.3, T_RUN+0.4, 0.35); if (hand>0.01){ bm.arms[1].up.rotation.set(-1.15*hand,0,0.1); bm.arms[1].lo.rotation.set(-0.35*hand,0,0); bm.arms[1].hand.rotation.set(-0.8*hand,0,0); }
  const snatch = win(t, T_RUN+0.15, T_RUN+1.0, 0.2); if (snatch>0.01){ bm.arms[1].up.rotation.set(-1.4*snatch,0,0.5*snatch); }
  const up = win(t, T_TOWER+1.3, T_DOOR+1.0, 0.3); if (up>0.01){ bm.arms[1].up.rotation.set(-2.5*up,0,0.2); bm.arms[0].up.rotation.set(-0.9*up,0,-0.1); }
  bm.face.brow(0.45); });
// --- the "Badleiterin": white polo, ponytail, keys + radio, bursts in through the glass door ---
const leit = person({adult:true, seated:false, hairStyle:'short', hairCol:'#7a4a2a', skin:'#f0c8a8', shirt:'#f6f6f2', pants:'#1f2f5a', shoes:'#2a2d33', shortSleeves:true, face:{mouth:'closed', brows:'worried', look:[0,0]}});
leit.g.scale.setScalar(1.06); world.add(leit.g); mouthFor(leit,'leit'); blinks(leit,3.2,1.1);
{ const pt=mesh(cap(0.04,0.16),'#7a4a2a'); pt.position.set(0,-0.02,-0.15); pt.rotation.x=0.35; leit.head.add(pt); const tie=mesh(sph(0.025),'#d0242a'); tie.position.set(0,0.06,-0.14); leit.head.add(tie);
  const radio=RBX(0.06,0.14,0.04,0.01,'#1b1b22',0.17,0.62,0.05,{},leit.g); const ant=B(0.01,0.08,0.01,'#1b1b22',0.18,0.72,0.05,{},leit.g);
  const keys=mesh(new THREE.TorusGeometry(0.03,0.006,6,16),'#c9cfd4'); keys.position.set(0,-0.08,0.05); leit.arms[0].hand.add(keys); for (let i=0;i<4;i++){ const k=B(0.012,0.05,0.004,'#d9b23a',(i-1.5)*0.012,-0.12,0.05,{},leit.arms[0].hand); k.rotation.z=(i-1.5)*0.3; }
  SG(0.12,0.04,label('LEITUNG',{w:384,h:128,bg:'#f6f6f2',fg:'#2b7fb8',font:'900 90px "Inter Display"'}),-0.08,0.88,0.163,0,leit.g); }
const LK = [[0,2.9,0,11.6],[T_DOOR-1.1,2.9,0,11.6],[T_DOOR-0.45,2.75,0,9.2],[T_DOOR+0.1,2.6,0,7.3],[T_DOOR+0.45,1.4,0,6.4],[T_DOOR+0.9,1.6,0,4.5],[T_DOOR+2.6,3.4,0,-1.6],[LN.l01[1]-0.3,4.4,0,-5.2],[DUR+1,4.4,0,-5.2]];
walker2(leit, LK, {name:'leit', stride:1.4, runAt:2.6, face:t=>[9.2,-17.5]});
UPD.push(t=>{ leit.g.visible = t > T_DOOR-0.5; const w = win(t, LN.l01[0]+3.0, LN.l01[1]+0.6, 0.3); if (w>0.01){ leit.arms[1].up.rotation.set(-2.4*w + 0.25*Math.sin(t*9)*w,0,0.3*w); leit.arms[1].lo.rotation.set(-0.5*w,0,0); } });
UPD.push(t=>{ const o = ease((t-T_DOOR+0.3)/0.35)*(1-ease((t-T_DOOR-2.0)/0.8)); HB.gdoor.rotation.y = 1.45*o; });

// ================= BEN: first-person arm + phone in a waterproof pouch on a lanyard =================
fp = fpArm({phone:true, skin:'#e8b896', sleeve:'#e8b896'}); camera.add(fp);
fp.traverse(o=>{ if (o.isMesh && o.material && o.material.color && o.material.color.getHexString()==='22449e') o.material = toon('#e8b896'); });
{ const ph = fp.userData.phone; const pouch = new THREE.Mesh(rbox(0.092,0.19,0.022,0.01), new THREE.MeshStandardMaterial({color:'#bfe6ff', transparent:true, opacity:0.22, roughness:0.1, depthWrite:false})); pouch.position.z=-0.001; ph.add(pouch);
  const seal = mesh(rbox(0.094,0.018,0.024,0.006),'#2b7fb8'); seal.position.set(0,0.098,0); ph.add(seal);
  { const c = new THREE.CatmullRomCurve3([v3(-0.03,0.105,0),v3(-0.045,0.13,0.01),v3(-0.07,0.11,0.03),v3(-0.1,0.0,0.05),v3(-0.13,-0.2,0.06)]); ph.add(mesh(new THREE.TubeGeometry(c,20,0.0025,6),'#d0242a')); } }
const ui = new THREE.Mesh(new THREE.PlaneGeometry(0.066,0.142), new THREE.MeshBasicMaterial({transparent:true, toneMapped:false, depthWrite:false}));
ui.position.z = 0.0011; fp.userData.screen.add(ui); ui.visible=false;
ui.material.map = canvasTex(360,760,(x,w,h)=>{ x.clearRect(0,0,w,h); x.fillStyle='rgba(0,0,0,.45)'; x.fillRect(0,0,w,70); x.fillRect(0,h-110,w,110);
  x.fillStyle='#ff3b30'; x.beginPath(); x.arc(30,36,10,0,7); x.fill(); x.fillStyle='#fff'; x.font='700 22px Inter'; x.fillText('Video · heute 19:45',50,44);
  x.fillStyle='rgba(255,255,255,.35)'; x.fillRect(30,h-70,300,8); x.fillStyle='#fff'; x.fillRect(30,h-70,190,8); x.beginPath(); x.arc(220,h-66,12,0,7); x.fill();
  x.font='600 18px Inter'; x.fillText('0:07',30,h-30); x.fillText('0:11',290,h-30); });
// the video Ben recorded at 19:45: selfie at the edge of the pool, behind him through the glass front two men carry the safe out of the Kasse
const RT_VID = new THREE.WebGLRenderTarget(300, 620); RT_VID.texture.colorSpace = THREE.SRGBColorSpace;
const vidCam = new THREE.PerspectiveCamera(64, 300/620, 0.05, 120);
const selfBen = person({adult:false, seated:false, hairStyle:'short', hairCol:'#5a3a22', skin:'#e8b896', shirt:'#e8b896', pants:'#e8b896', shoes:'#e8b896', shortSleeves:true, face:{mouth:'smile', brows:'neutral', look:[0,0]}});
world.add(selfBen.g); { const tr=mesh(cap(0.15,0.08),'#1f5fb4'); tr.scale.set(1.0,1,0.75); tr.position.y=0.5; selfBen.g.add(tr); }
selfBen.g.position.set(2.0,0,-0.6); selfBen.g.rotation.y=R*0.98; selfBen.arms[1].up.rotation.set(-1.4,0,0.3); selfBen.g.visible=false;
vidCam.position.set(1.8,1.35,-1.45); vidCam.lookAt(2.6,1.55,6.0);
const thief1 = bademeister(); thief1.g.visible=false; const thief2 = person({adult:true, seated:false, hairStyle:'buzz', hairCol:'#1b1b22', skin:'#c98e66', shirt:'#2a2d33', pants:'#2a2d33', shoes:'#111', face:{mouth:'closed', brows:'angry', look:[0,0]}}); thief2.torso.scale.set(1.15,1.05,1.05); world.add(thief2.g); thief2.g.visible=false;
const safe = RBX(0.6,0.55,0.55,0.04,'#7d868f',0,0,0); safe.visible=false; { const dial=mesh(new THREE.CylinderGeometry(0.07,0.07,0.03,16),'#2a2d33'); dial.rotation.x=R/2; dial.position.set(0,0.05,0.29); safe.add(dial); }
// past motion (video time u: 0..1 over the clip), carried between them
function pastPose(u){ const x = lerp(5.0, 1.2, u), z = lerp(9.6, 12.8, u); thief1.g.position.set(x+0.45, 0, z-0.15); thief2.g.position.set(x-0.45, 0, z+0.15);
  thief1.g.rotation.y = thief2.g.rotation.y = Math.atan2(-3.8, 3.2) + R; const ph = u*14; gait(thief1, ph, 0.7, 0); gait(thief2, ph+1.0, 0.7, 0);
  for (const p of [thief1, thief2]){ p.arms.forEach(A=>{ A.up.rotation.set(-0.9,0,0); A.lo.rotation.set(-0.5,0,0); }); }
  safe.position.set(x, 0.72, z); safe.rotation.y = thief1.g.rotation.y; }
const T_VID_END = LN.t03[1] + 0.1;
UPD.push(t=>{ if (t < T_VID - 0.1 || t > T_VID_END) return;
  const u = clamp01((t - T_VID + 0.4)/(T_VID_END - T_VID + 0.4)); pastPose(0.15 + 0.7*u);
  // zoom onto the red shirt during "Ich hab die Diebe gefilmt"
  const z = ease((t - LN.t03[0])/1.4); vidCam.fov = lerp(64, 26, z); vidCam.updateProjectionMatrix();
  const look = v3(lerp(2.6, thief1.g.position.x, z), lerp(1.55, 1.25, z), lerp(6.0, thief1.g.position.z, z)); vidCam.position.set(1.8 + Math.sin(t*3)*0.01, 1.35, -1.45); vidCam.lookAt(look);
  const vis = [selfBen.g, thief1.g, thief2.g, safe]; const hide = [bm.g, leit.g, fp];
  vis.forEach(o=>o.visible=true); const hv = hide.map(o=>o.visible); hide.forEach(o=>o.visible=false);
  selfBen.g.visible = z < 0.95;
  const si = sun.intensity; renderer.setRenderTarget(RT_VID); renderer.render(scene, vidCam); renderer.setRenderTarget(null); sun.intensity = si;
  vis.forEach(o=>o.visible=false); hide.forEach((o,i)=>o.visible=hv[i]); });

// phone up while reading / watching the video
const READ = [[EV.R1-0.2, EV.read_r1[1]+0.3],[EV.R2-0.2, T_VID_END],[EV.R3-0.2, EV.read_r3[1]+0.25],[EV.R4-0.2, EV.read_r4[1]+0.3]];
UPD.push(t=>{ let up=0; for (const [a,b] of READ) up=Math.max(up, win(t,a,b,0.35));
  const vid = t > T_VID && t < T_VID_END; const big = ease((t-LN.t03[0]+0.1)/0.5)*(1-ease((t-T_VID_END+0.35)/0.35));
  fp.position.set(-0.02 + 0.04*big, -0.52 + up*0.40 + 0.12*big, -0.34 + 0.06*big); fp.rotation.set(0.28 - 0.22*big, 0.08 - 0.08*big, 0.04 - 0.04*big);
  fp.visible = up > 0.01;
  const scr = fp.userData.screen.material;
  if (vid){ scr.map = RT_VID.texture; ui.visible = true; } else { let kk=0; RULES.forEach((r,i)=>{ if (t>=r[0]) kk=i+1; }); scr.map = PHONE_TEX[kk]; ui.visible = false; }
  scr.needsUpdate = true; });
// both hands on the ladder while climbing (bare arms)
const HANDS = [0,1].map(i=>{ const g=new THREE.Group(); camera.add(g); g.add(limb([0,0,0],[i?0.12:-0.12,-0.42,0.12],0.034,'#e8b896')); const palm=mesh(rbox(0.085,0.09,0.035,0.014),'#e8b896'); g.add(palm);
  for (let k=0;k<4;k++){ const f=mesh(cap(0.011,0.04),'#e8b896'); f.position.set(-0.03+k*0.02,0.05,-0.01); f.rotation.x=-0.9; g.add(f); } g.visible=false; return g; });
UPD.push(t=>{ const on = t > T_TOWER-0.2 && t < T_TOP+0.25; HANDS.forEach((g,i)=>{ g.visible = on; if (!on) return; const ph = (t - T_TOWER)*3.4 + i*R; const reach = 0.5+0.5*Math.sin(ph);
  g.position.set(i?0.17:-0.17, -0.05 + 0.22*reach - 0.08, -0.38); g.rotation.set(-0.3,0,i?-0.15:0.15); }); });

// ================= UNTERWASSERFENSTER: lights up with Regel 4, a shadow moves behind it =================
UPD.push(t=>{ const k = ease((t-EV.R4)/0.8); HB.uwfMat.emissiveIntensity = 0.4 + 2.2*k; HB.uwLight.intensity = 30*k; HB.uwShadow.material.opacity = 0.75*k;
  HB.uwShadow.position.z = -14 + 0.6*Math.sin((t-EV.R4)*1.6)*k; });

// ================= CAMERA =================
const k=(t,p,yaw,pitch,fov,roll=0)=>[t,p[0],p[1],p[2],yaw,pitch,roll,fov];
const C0 = [9.4,EYE,-5.0];
const BOARD = [17.5,EYE+0.05,-10.72];
const KC = mono([
 k(-0.2,C0,1.25,-0.18,72),
 k(0.12,C0,1.3,-0.16,72),                                              // the pool, the empty hall: whistle!
 k(0.55,C0,R-0.12,-0.02,70),                                            // whips round: he storms towards Ben
 k(2.3,C0,R-0.22,0.06,68),
 k(EV.R1-0.1,C0,R-0.26,0.05,68),
 k(EV.R1+0.4,C0,R-0.26,-0.3,68),                                        // phone
 k(EV.read_r1[1]+0.1,C0,R-0.26,-0.3,68),
 k(LN.t01[0]+0.55,C0,2.72,0.3,60),                                     // the hall clock: 19:52
 k(LN.t01[0]+1.8,C0,2.55,0.32,60),                                      // ceiling camera
 k(LN.t01[0]+3.0,C0,1.55,0.02,70),                                      // nobody else here
 k(LN.t01[1]-0.15,C0,R-0.3,0.08,66),                                    // back to him
 k(T_GRAB,C0,R-0.3,0.02,66),
 k(T_GRAB+0.25,[9.32,EYE-0.02,-4.88],R-0.25,-0.12,66),                  // yanked by the arm
 k(T_FREE+0.15,[9.45,EYE,-5.05],R-0.4,-0.02,68),
 k(T_WALK+0.5,[9.75,EYE,-5.4],R*1.5-0.35,0.0,70),                       // tears loose, heads for DUSCHEN
 k(T_WALK+2.0,[12.5,EYE,-8.45],R*1.5-0.55,0.0,70),
 k(T_WALK+2.9,[14.05,EYE,-9.95],R*1.5,0.0,70),                          // through the door
 k(T_WALK+3.6,[15.6,EYE+0.02,-10.3],R*1.5+0.04,0.02,64),
 k(LN.t02[0]+2.6,[17.0,EYE+0.04,-10.65],R*1.5+0.02,0.06,58),           // up to the team board
 k(LN.t02[1]-0.3,BOARD,R*1.5,0.08,54),                                   // Herr Kaya, grey beard
 k(EV.R2-0.1,BOARD,R*1.5,0.08,46),
 k(EV.R2+0.45,BOARD,R*1.5+0.05,-0.32,64),                               // phone: Regel 2
 k(T_VID_END-0.2,BOARD,R*1.5+0.05,-0.3,64),
 k(T_PF2+0.05,BOARD,R*1.5+0.02,-0.12,66),
 k(T_PF2+0.6,BOARD,R*0.5+0.06,0.0,66),                                  // whistle behind him: he's in the door
 k(LN.m03[0]+0.7,[17.8,EYE,-10.74],R*0.5+0.3,-0.02,62),                // he comes closer
 k(LN.m03[1],[18.1,EYE,-10.75],R*0.5+0.4,0.0,60),
 k(EV.R3+0.4,[18.1,EYE,-10.75],R*0.5+0.4,-0.3,64),
 k(T_RUN,[18.1,EYE,-10.77],R*0.5+0.38,-0.28,66),
 k(T_RUN+0.3,[17.6,EYE-0.08,-11.15],R*0.5+0.5,0.1,70),                // his hand snaps at the phone
 k(T_RUN+0.65,[16.7,EYE-0.14,-11.55],R*0.5+0.05,-0.06,72),            // ducks under his arm
 k(T_RUN+1.0,[15.4,EYE-0.05,-10.95],R*0.5+0.25,-0.02,72),
 k(T_RUN+1.4,[14.0,EYE,-10.1],R*0.5+0.2,0.0,72),
 k(T_RUN+1.85,[13.0,EYE,-11.7],-0.25,0.0,72),                          // along the east deck
 k(T_TOWER-0.85,[13.0,EYE,-16.9],-0.15,0.05,72),
 k(T_TOWER-0.35,[12.2,EYE,-19.3],R*0.5+0.3,0.1,71),
 k(T_TOWER,[11.0,EYE,-20.1],R*0.5,0.12,70),                             // the ladder
 k(T_TOWER+0.6,[10.95,EYE+0.8,-20.1],R*0.5,0.5,70),
 k(T_TOP-0.5,[10.9,EYE+2.2,-20.1],R*0.5,0.4,70),
 k(T_TOP,[10.2,3.0+EYE,-20.0],R*0.5+0.4,0.05,70),                       // over the top
 k(T_TOP+0.55,[9.5,3.0+EYE,-19.3],R*0.85,0.02,66),                     // turns north, the door bangs
 k(LN.l01[0]+0.4,[9.25,3.0+EYE,-18.0],R-0.18,-0.04,48),                 // the Badleiterin far away
 k(LN.l01[1]-0.6,[9.2,3.0+EYE,-16.9],R-0.15,-0.12,52),
 k(LN.l01[1]+0.1,[9.2,3.0+EYE,-16.75],R-0.42,-0.42,58),                // he's at the foot of the ladder
 k(EV.R4+0.45,[9.2,3.0+EYE,-16.65],R-0.2,-0.42,64),                    // phone: Regel 4
 k(EV.read_r4[1]+0.2,[9.2,3.0+EYE,-16.55],R-0.2,-0.42,64),
 k(EV.CARD+0.6,[9.2,3.0+EYE,-16.4],4.0,-0.95,64),              // the edge: 7 m down to the glowing window
 k(DUR+0.5,[9.2,3.0+EYE,-16.35],4.0,-0.98,58),
]);
camera.rotation.order='YXZ';
UPD.push(t=>{ const c=KC(t); let [x,y,z,yaw,pitch,roll,fov]=[c[1],c[2],c[3],c[4],c[5],c[6],c[7]];
  const c2=KC(t+0.05); const sp=Math.hypot(c2[1]-c[1],c2[3]-c[3])/0.05; const amp=clamp01(sp/1.6)*(sp>3?1.2:0.7);
  y += Math.sin(t*10.5)*0.03*amp; pitch += Math.sin(t*10.5+1.2)*0.012*amp; roll += Math.sin(t*5.25)*0.016*amp;
  if (t > T_GRAB && t < T_GRAB+0.5){ const u=(t-T_GRAB)/0.5; roll += 0.05*Math.sin(u*R)*(1-u); x += -0.03*Math.sin(u*R); }
  if (t > T_TOWER && t < T_TOP){ const u=(t-T_TOWER)/(T_TOP-T_TOWER); y += 0.04*Math.sin(u*R*6); }
  const breathe = Math.sin(t*4.6)*0.006*(t>T_TOP?1.6:1);
  camera.position.set(x + hh(t,1)*0.005, y + hh(t,2)*0.004 + breathe, z);
  camera.rotation.set(pitch + hh(t,4)*0.01, yaw + hh(t,3)*0.01, roll + hh(t,5)*0.005);
  camera.fov=fov; camera.updateProjectionMatrix(); });
UPD.push(t=>{ const c=window.__CAM; if (!c) return; camera.position.set(c[0],c[1],c[2]); camera.rotation.set(c[4],c[3],0); camera.fov=c[5]; camera.updateProjectionMatrix(); });

// ================= LIGHT: bright hall, warm lamps, dark winter evening outside =================
HEMI.color.set('#eaf4ff'); HEMI.groundColor.set('#8fb4c4'); HEMI.intensity = 0.9; scene.environmentIntensity = 0.3;
sun.color.set('#fff4e0'); sun.intensity = 2.4; sun.shadow.mapSize.set(2048,2048);
Object.assign(sun.shadow.camera,{left:-14,right:14,top:14,bottom:-14,near:0.5,far:60}); sun.shadow.camera.updateProjectionMatrix();
UPD.push(t=>{ const cx=camera.position.x, cz=camera.position.z; sun.target.position.set(cx,0,cz); sun.position.set(cx+4, 24, cz+7); });
window.__camera=camera;
