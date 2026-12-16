// ================= DAS HALLENBAD TEIL 2: Sprungturm -> unter Wasser -> Technikraum -> Eingangshalle mit Blaulicht =================
UPD.push(t=>{ for (const f of ANIM) f(t); });
const v3 = (x,y,z)=>new THREE.Vector3(x,y,z);
const EYE = 1.42, TOPY = 3.0;
const T_JUMP = EV.JUMP, T_KW = EV.KW, T_SURF = EV.SURF, T_OUT = EV.OUT, T_KEY = EV.KEY, T_TDOOR = EV.TDOOR, T_TR = EV.TR, T_BTN = EV.BTN, T_EH = EV.EH;
const T_WATER = T_JUMP + 1.2;                     // Ben hits the water
const T_BMJ = T_OUT + 1.55;                        // the fake Bademeister jumps in after him (Ben looks back)
const tw = (key,i)=>{ const l=LINES.find(l=>l[5]===key); return l[1] + l[4][i]; };
const FB = [tw('t06',6)-0.12, tw('t06',16)-0.12]; // flashback: "Er war eingesperrt und hat mich auf den Kameras gesehen."
const inFB = t=> t>=FB[0] && t<FB[1];
const UNDER = t=> t > T_WATER && t < T_SURF;

// ================= CHARACTERS =================
function bademeister(){ const p = person({adult:true, seated:false, hairStyle:'buzz', hairCol:'#2a2018', skin:'#d9a27a', shirt:HC.red, pants:'#f2f2ee', shoes:'#f2f2ee', shortSleeves:true, face:{mouth:'closed', brows:'angry', look:[0,0]}});
  p.torso.scale.set(1.3,1.06,0.86); world.add(p.g); p.arms.forEach(A=>A.up.children[0].scale.set(1.35,1.0,1.35));
  p.glasses=[]; for (const s of [-1,1]){ const gl=mesh(rbox(0.07,0.04,0.02,0.01),'#0d0d10'); gl.position.set(s*0.048,0.025,0.128); p.head.add(gl); p.glasses.push(gl); } p.glasses.push(B(0.06,0.012,0.012,'#0d0d10',0,0.035,0.13,{},p.head));
  const tat=mesh(new THREE.TorusGeometry(0.03,0.008,6,12),'#1d2a52'); tat.position.set(0.045,-0.155,0.03); tat.rotation.y=0.9; p.head.add(tat); B(0.008,0.05,0.008,'#1d2a52',0.05,-0.19,0.03,{},p.head);
  SG(0.17,0.042,label('BADEAUFSICHT',{w:768,h:180,bg:HC.red,fg:'#ffffff',font:'900 84px "Inter Display"'}),0,0.88,0.152,0,p.g); SG(0.24,0.06,label('BADEAUFSICHT',{w:768,h:180,bg:HC.red,fg:'#ffffff',font:'900 84px "Inter Display"'}),0,0.9,-0.152,R,p.g);
  return p; }
const bm = bademeister(); mouthFor(bm,'bm'); blinks(bm,3.6,0.4);
function badleiterin(){ const p = person({adult:true, seated:false, hairStyle:'short', hairCol:'#7a4a2a', skin:'#f0c8a8', shirt:'#f6f6f2', pants:'#1f2f5a', shoes:'#2a2d33', shortSleeves:true, face:{mouth:'closed', brows:'worried', look:[0,0]}});
  p.g.scale.setScalar(1.06); world.add(p.g);
  const pt=mesh(cap(0.04,0.16),'#7a4a2a'); pt.position.set(0,-0.02,-0.15); pt.rotation.x=0.35; p.head.add(pt); const tie=mesh(sph(0.025),'#d0242a'); tie.position.set(0,0.06,-0.14); p.head.add(tie);
  RBX(0.06,0.14,0.04,0.01,'#1b1b22',0.17,0.62,0.05,{},p.g); B(0.01,0.08,0.01,'#1b1b22',0.18,0.72,0.05,{},p.g);
  const keys=new THREE.Group(); p.arms[0].hand.add(keys); keys.add(mesh(new THREE.TorusGeometry(0.03,0.006,6,16),'#c9cfd4')); keys.children[0].position.set(0,-0.08,0.05);
  for (let i=0;i<4;i++){ const k=B(0.012,0.05,0.004,'#d9b23a',(i-1.5)*0.012,-0.12,0.05,{},keys); k.rotation.z=(i-1.5)*0.3; } p.keys=keys;
  SG(0.12,0.04,label('LEITUNG',{w:384,h:128,bg:'#f6f6f2',fg:'#2b7fb8',font:'900 90px "Inter Display"'}),-0.08,0.88,0.163,0,p.g); return p; }
const leit = badleiterin(); mouthFor(leit,'leit'); blinks(leit,3.2,1.1);
// Herr Kaya: ~60, grey hair + grey beard, red shirt with name tag, hands zip-tied in front
function makeKaya(){ const p = person({adult:true, seated:false, hairStyle:'short', hairCol:'#c4c4c4', skin:'#d9a27a', shirt:HC.red, pants:'#f2f2ee', shoes:'#f2f2ee', shortSleeves:true, face:{mouth:'closed', brows:'worried', look:[0,0]}});
  p.torso.scale.set(1.12,1.0,0.9); world.add(p.g);
  const beard=mesh(sph(0.1),'#d6d6d6'); beard.scale.set(1.05,0.8,0.62); beard.position.set(0,-0.085,0.07); p.head.add(beard);
  const mus=mesh(cap(0.014,0.07),'#d6d6d6'); mus.rotation.z=R/2; mus.position.set(0,-0.03,0.125); p.head.add(mus);
  SG(0.13,0.045,label('KAYA',{w:384,h:128,bg:'#ffffff',fg:'#d0242a',font:'900 100px "Inter Display"'}),0.07,0.88,0.15,0,p.g);
  SG(0.24,0.06,label('BADEAUFSICHT',{w:768,h:180,bg:HC.red,fg:'#ffffff',font:'900 84px "Inter Display"'}),0,0.9,-0.142,R,p.g);
  const zip=mesh(new THREE.TorusGeometry(0.035,0.008,6,16),'#1b1b22'); zip.visible=false; world.add(zip); p.zip=zip; return p; }
const kaya = makeKaya(); mouthFor(kaya,'kaya'); blinks(kaya,3.9,0.7);
const KX = 12.95, KZ = -13.2, KY = HB.TR.y0;     // tied to the blue pipe next to the window
const KAK = [[0,KX,KY,KZ],[T_EH-0.1,KX,KY,KZ],[T_EH,2.85,0,4.55],[DUR+1,2.85,0,4.55]];
walker2(kaya, KAK, {name:'kaya', stride:1.2, still:t=>Math.abs(t-T_EH)<0.35 || t<T_EH, face:t=> t<T_TR-0.3 ? [10.0,-13.4] : (t<T_EH ? [camera.position.x, camera.position.z] : (t<LN.t06[0]+0.2 ? [1.6,10.0] : [camera.position.x, camera.position.z]))});
function tiedHands(p, t, k=1){ p.arms.forEach((A,i)=>{ A.up.rotation.set(-0.55*k, 0, (i?-1:1)*0.32*k); A.lo.rotation.set(-0.95*k, 0, 0); }); }
const ZIPP = new THREE.Vector3();
UPD.push(t=>{ const tied = t < T_EH;
  if (tied){ tiedHands(kaya,t); // knocks the tied fists against the glass, then points up with the head
    const kn = win(t, T_KW-0.15, T_KW+1.3, 0.2); if (kn>0.01){ const b = Math.max(0,Math.sin((t-T_KW)*14))*kn; kaya.arms.forEach(A=>{ A.up.rotation.x -= 0.55*kn + 0.25*b; A.lo.rotation.x += 0.35*kn; }); }
    const up = win(t, T_KW+1.3, T_SURF, 0.3); if (up>0.01){ kaya.head.rotation.x = -0.35*up; kaya.head.rotation.y = 0.3*up; }
    kaya.arms[0].hand.getWorldPosition(ZIPP); const p2 = new THREE.Vector3(); kaya.arms[1].hand.getWorldPosition(p2); ZIPP.add(p2).multiplyScalar(0.5); kaya.zip.position.copy(ZIPP); }
  kaya.zip.visible = tied && kaya.g.visible;
  // after the button: a small relieved nod in the hall
  if (!tied){ const nod = win(t, tw('t06',16), LN.t06[1]+0.4, 0.3); kaya.head.rotation.x += 0.12*Math.sin((t-tw('t06',16))*5)*nod; } });
// cable to the pipe (only while tied)
const kTie = mesh(new THREE.CylinderGeometry(0.006,0.006,1,6),'#1b1b22'); world.add(kTie);
UPD.push(t=>{ kTie.visible = t < T_EH && !inFB(t); if (!kTie.visible) return; const a = kaya.zip.position, b = v3(12.5, a.y, -12.3); kTie.position.copy(a).add(b).multiplyScalar(0.5); kTie.scale.y = a.distanceTo(b); kTie.lookAt(b); kTie.rotateX(R/2); });

// the two fake staff: hook on the tower, the Bademeister jumps in after Ben, both end up trapped in the entrance hall
const LP = TOPY;
const LKK = [[0,9.6,LP,-18.7],[LN.l02[1]-0.2,9.5,LP,-17.95],[T_JUMP+0.3,9.4,LP,-17.6],[T_JUMP+2.0,9.3,LP,-16.6],[T_JUMP+2.1,1.0,0,8.6],
  [T_BTN-0.2,1.0,0,8.6],[T_BTN+1.4,1.2,0,10.6],[T_BTN+2.9,0.6,0,7.0],[DUR+1,0.6,0,7.0]];
walker2(leit, LKK, {name:'leit', stride:1.3, runAt:2.6, still:t=>Math.abs(t-T_JUMP-2.05)<0.3, face:t=> t<T_JUMP+2.05 ? [camera.position.x, camera.position.z] : (t<T_BTN+1.4 ? [1.6,14.0] : (t<T_BTN+2.4 ? [1.2,6.0] : (t<LN.p01[0]+0.3 ? [1.4,4.0] : [1.6,14.5])))});
UPD.push(t=>{ leit.g.visible = !inFB(t) && (t < T_JUMP+2.05 || t > T_BTN-0.3);
  // crouches and grabs for the ankle on the tower
  const g = win(t, 0, T_JUMP+0.5, 0.3); if (g>0.01 && t<T_JUMP+2){ leit.g.rotation.x = 0.3*g; leit.arms[1].up.rotation.set(-1.25*g,0,0.15); leit.arms[1].lo.rotation.set(-0.2*g,0,0); leit.arms[0].up.rotation.set(-0.6*g,0,-0.1); }
  const hu = win(t, LN.p01[0]+0.7, DUR+2, 0.35); if (hu>0.01){ leit.arms.forEach((A,i)=>{ A.up.rotation.set(-2.7*hu,0,(i?1:-1)*0.25*hu); A.lo.rotation.set(-0.2*hu,0,0); }); }
  // the keys drop
  const kd = clamp01((t - (LN.p01[0]+1.0))/0.35); if (kd>0){ leit.keys.visible = kd<1; } else leit.keys.visible = true; });
const droppedKeys = new THREE.Group(); droppedKeys.add(mesh(new THREE.TorusGeometry(0.03,0.006,6,16),'#c9cfd4')); for (let i=0;i<4;i++){ const k=B(0.012,0.05,0.004,'#d9b23a',(i-1.5)*0.012+0.03,0,0.01,{},droppedKeys); k.rotation.z=1.3+i*0.2; } droppedKeys.rotation.x=-R/2; world.add(droppedKeys);
UPD.push(t=>{ const u = (t - (LN.p01[0]+1.0)); droppedKeys.visible = u>0 && !inFB(t); if (!droppedKeys.visible) return; const f = clamp01(u/0.35); droppedKeys.position.set(0.5+0.12*f, Math.max(0.01, 0.75*(1-f*f)), 7.3); });

const BMK = [[0,10.78,0.95,-20.1],[T_JUMP,10.78,2.5,-20.1],[T_JUMP+0.6,10.45,LP,-19.9],[T_JUMP+1.6,9.4,LP,-18.2],[T_BMJ-0.9,9.3,LP,-17.0],[T_BMJ-0.35,9.2,LP,-16.15],
  [T_BMJ,9.1,1.9,-15.45],[T_BMJ+0.25,9.0,-0.9,-15.2],[T_BMJ+1.0,9.6,-1.15,-15.4],[T_BMJ+2.6,10.6,-1.15,-15.9],[T_BMJ+2.7,2.3,0,8.8],
  [T_BTN-0.2,2.3,0,8.8],[T_BTN+1.4,2.5,0,10.9],[T_BTN+2.3,2.75,0,8.1],[T_BTN+2.9,2.45,0,7.05],[T_BTN+3.5,1.6,0,7.05],[DUR+1,1.6,0,7.05]];
walker2(bm, BMK, {name:'bm', stride:1.45, runAt:2.6, still:t=>Math.abs(t-T_BMJ-2.65)<0.3 || (t>T_BMJ-0.4 && t<T_BMJ+2.65), face:t=> t<T_JUMP+0.7 ? [10.0,-20.1] : (t<T_BMJ+1.0 ? [camera.position.x, camera.position.z] : (t<T_BTN+1.4 ? [2.0,14.0] : (t<T_BTN+2.4 ? [2.2,6.0] : (t<LN.p01[0]+0.3 ? [1.4,4.0] : [1.6,14.5]))))});
const SAFE = RBX(0.6,0.55,0.55,0.04,'#7d868f',0,0,0); { const dial=mesh(new THREE.CylinderGeometry(0.07,0.07,0.03,16),'#2a2d33'); dial.rotation.x=R/2; dial.position.set(0,0.05,0.29); SAFE.add(dial); }
const TROL = new THREE.Group(); world.add(TROL); B(0.8,0.05,0.7,'#5a6067',0,0.22,0,{},TROL); for (const [x,z] of [[-0.32,-0.28],[0.32,-0.28],[-0.32,0.28],[0.32,0.28]]){ const w=mesh(new THREE.CylinderGeometry(0.06,0.06,0.04,12),'#1b1b20'); w.rotation.z=R/2; w.position.set(x,0.06,z); TROL.add(w); }
B(0.04,0.8,0.04,'#5a6067',-0.38,0.6,0.33,{},TROL); B(0.04,0.8,0.04,'#5a6067',0.38,0.6,0.33,{},TROL); B(0.8,0.04,0.04,'#5a6067',0,1.0,0.33,{},TROL); TROL.add(SAFE); SAFE.position.set(0,0.52,0);
UPD.push(t=>{ const climb = t < T_JUMP+0.6; bm.g.visible = !inFB(t) && (t < T_BMJ+2.65 || t > T_BTN-0.3);
  if (climb){ const ph=(t)*3.2; bm.arms.forEach((A,i)=>{ A.up.rotation.set(-2.4 - 0.35*Math.sin(ph+i*R),0,(i?1:-1)*0.1); A.lo.rotation.set(-0.3,0,0); }); bm.legs.forEach((L,i)=>{ L.th.rotation.x = -0.6 - 0.4*Math.sin(ph+i*R); L.kn.rotation.x = 0.9+0.4*Math.sin(ph+i*R); }); }
  const dive = win(t, T_BMJ-0.4, T_BMJ+0.35, 0.15); if (dive>0.01){ bm.g.rotation.x = 0.9*dive; bm.arms.forEach(A=>A.up.rotation.set(-2.8*dive,0,0)); }
  const swim = t > T_BMJ+0.35 && t < T_BMJ+2.7; if (swim){ bm.g.rotation.x = 1.2; const ph=t*4; bm.arms.forEach((A,i)=>{ A.up.rotation.set(-2.2 - 0.9*Math.sin(ph+i*R),0,0); A.lo.rotation.set(-0.3,0,0); }); }
  const hu = win(t, LN.p01[0]+0.55, DUR+2, 0.35); if (hu>0.01){ bm.arms.forEach((A,i)=>{ A.up.rotation.set(-2.7*hu,0,(i?1:-1)*0.3*hu); A.lo.rotation.set(-0.2*hu,0,0); }); }
  // takes off the sunglasses
  const sg = t > LN.p01[0]+1.25; bm.glasses.forEach(g=>g.visible=!sg);
  // trolley with the safe between them
  const a = leit.g.position, b = bm.g.position; TROL.position.set((a.x+b.x)/2+0.05, 0, Math.max(a.z,b.z)+(t>T_BTN+2.9?1.6:0.75)); TROL.visible = t > T_BTN-0.3 && !inFB(t);
  bm.face.brow(0.45); });
splashFX(9.0,-15.2,T_BMJ+0.2);
const cop1 = officer(1.0,15.3,R,'buzz',SKIN.light), cop2 = officer(2.05,15.6,R+0.15,'short',SKIN.dark);
mouthFor(cop1,'pol'); blinks(cop1,3.4,0.2); blinks(cop2,3.1,1.0);
UPD.push(t=>{ const vis = t > T_EH-0.05 && !inFB(t); cop1.g.visible = cop2.g.visible = vis; HB.blueOn = t > T_BTN ? 1 : 0;
  const s = ease((t-T_EH-0.2)/1.2); cop1.g.position.set(1.0, 0, 15.3 - 1.6*s); cop2.g.position.set(2.05, 0, 15.6 - 1.3*s);
  const pt = win(t, LN.p01[0]-0.1, LN.p01[1]+0.6, 0.3); cop1.arms[1].up.rotation.set(-1.5*pt,0,0.1); cop1.arms[1].lo.rotation.set(-0.1*pt,0,0);
  cop2.arms[0].up.rotation.set(-1.1,0,-0.2); cop2.arms[0].lo.rotation.set(-0.6,0,0);
  const o = ease((t-T_EH-0.05)/0.6); HB.sdoorL.rotation.y = -1.25*o; HB.sdoorR.rotation.y = 1.25*o; });
// the roller grille comes down after the button
UPD.push(t=>{ const g = ease((t-T_BTN-0.3)/2.0); HB.rgit.scale.y = Math.max(0.001,g); HB.rgit.position.y = 3.3 - 1.7*g; });

// ================= BEN: first-person arm + phone in the waterproof pouch, hands =================
fp = fpArm({phone:true, skin:'#e8b896', sleeve:'#e8b896'}); camera.add(fp);
fp.traverse(o=>{ if (o.isMesh && o.material && o.material.color && o.material.color.getHexString()==='22449e') o.material = toon('#e8b896'); });
{ const ph = fp.userData.phone; const pouch = new THREE.Mesh(rbox(0.092,0.19,0.022,0.01), new THREE.MeshStandardMaterial({color:'#bfe6ff', transparent:true, opacity:0.22, roughness:0.1, depthWrite:false})); pouch.position.z=-0.001; ph.add(pouch);
  const seal = mesh(rbox(0.094,0.018,0.024,0.006),'#2b7fb8'); seal.position.set(0,0.098,0); ph.add(seal);
  { const c = new THREE.CatmullRomCurve3([v3(-0.03,0.105,0),v3(-0.045,0.13,0.01),v3(-0.07,0.11,0.03),v3(-0.1,0.0,0.05),v3(-0.13,-0.2,0.06)]); ph.add(mesh(new THREE.TubeGeometry(c,20,0.0025,6),'#d0242a')); } }
const READ = [[EV.R5-0.2, EV.read_r5[1]+0.3]];
// the pouch floats up in front of the chest under water (on its lanyard)
UPD.push(t=>{ let up=0; for (const [a,b] of READ) up=Math.max(up, win(t,a,b,0.35));
  const fl = win(t, T_WATER+0.2, T_SURF-0.1, 0.4);
  fp.position.set(-0.02 + 0.06*fl + 0.015*Math.sin(t*2.3)*fl, -0.52 + up*0.40 + 0.2*fl + 0.02*Math.sin(t*1.7)*fl, -0.34 - 0.05*fl); fp.rotation.set(0.28 - 0.5*fl + 0.1*Math.sin(t*1.3)*fl, 0.08 + 0.25*fl*Math.sin(t*0.9), 0.04 + 0.2*fl*Math.sin(t*1.1));
  fp.visible = (up > 0.01 || fl > 0.01) && !inFB(t) && t < T_EH;
  // the hand only holds it while reading (under water it floats)
  fp.traverse(o=>{ if (o.userData && o.userData.isHand) o.visible = fl < 0.5; });
  const scr = fp.userData.screen.material; let kk=0; RULES.forEach((r,i)=>{ if (t>=r[0]) kk=i+1; }); scr.map = PHONE_TEX[kk]; scr.needsUpdate = true; });
const HANDS = [0,1].map(i=>{ const g=new THREE.Group(); camera.add(g); g.add(limb([0,0,0],[i?0.12:-0.12,-0.42,0.12],0.034,'#e8b896')); const palm=mesh(rbox(0.085,0.09,0.035,0.014),'#e8b896'); g.add(palm);
  for (let k=0;k<4;k++){ const f=mesh(cap(0.011,0.04),'#e8b896'); f.position.set(-0.03+k*0.02,0.05,-0.01); f.rotation.x=-0.9; g.add(f); } g.visible=false; return g; });
UPD.push(t=>{ HANDS.forEach((g,i)=>{ g.visible=false; });
  // breaststroke under water + swimming to the edge
  const sw = (t > T_WATER+0.5 && t < T_KW-0.2) || (t > T_SURF-0.6 && t < T_SURF+0.2) || (t > EV.read_r5[1]+0.2 && t < T_OUT+0.5);
  if (sw){ HANDS.forEach((g,i)=>{ g.visible=true; const ph=(t*2.6)%1, s=i?1:-1; const out=Math.sin(ph*R*2);
    g.position.set(s*(0.06+0.2*Math.max(0,out)), -0.2-0.06*Math.cos(ph*R*2), -0.42+0.1*Math.cos(ph*R*2)); g.rotation.set(-1.2, 0, s*(0.6+0.5*out)); }); }
  // pulls himself out at the edge
  const ex = win(t, T_OUT+0.35, T_OUT+1.2, 0.2); if (ex>0.01){ HANDS.forEach((g,i)=>{ g.visible=true; g.position.set((i?1:-1)*0.22, -0.18-0.25*clamp01((t-T_OUT-0.35)/0.8), -0.42); g.rotation.set(-0.4,0,(i?-1:1)*0.2); }); }
  // types the code on the keypad (right hand, one finger)
  const ty = win(t, T_KEY-0.15, T_KEY+1.45, 0.15); if (ty>0.01){ const g=HANDS[1]; g.visible=true; const k=Math.floor((t-T_KEY)/0.3); const tap=Math.max(0,Math.sin(((t-T_KEY)%0.3)/0.3*R));
    g.position.set(0.1+0.025*((k%3)-1), -0.18+0.03*(k%2), -0.36-0.05*tap); g.rotation.set(0.6,0,-0.2); }
  // pushes the heavy door
  const pd = win(t, T_TDOOR-0.25, T_TDOOR+0.2, 0.12); if (pd>0.01){ const g=HANDS[0]; g.visible=true; g.position.set(-0.12,-0.1,-0.4+0.05*(1-pd)); g.rotation.set(0.9,0,0.1); }
  // slams the button
  const bt = win(t, T_BTN-0.35, T_BTN+0.5, 0.15); if (bt>0.01){ const g=HANDS[1]; g.visible=true; const hit=ease((t-T_BTN+0.35)/0.35); g.position.set(0.02, -0.14-0.12*hit, -0.42-0.06*hit); g.rotation.set(-0.3,0,0); } });
// keypad: 1 - 9 - 5 - 2, then OPEN
const KPT = ['----','1---','19--','195-','1952','AUF'];
const kpTex = KPT.map((s,i)=>label(s,{w:256,h:100,bg:'#0a1a0a',fg:i===5?'#5fff7a':'#9fffb0',font:'700 70px monospace'}));
UPD.push(t=>{ let i = 0; if (t > T_KEY) i = Math.min(4, 1+Math.floor((t-T_KEY)/0.3)); if (t > T_KEY+1.35) i = 5; HB.kpScr.material.map = kpTex[i]; if (HB.kpScr.material.emissiveMap) HB.kpScr.material.emissiveMap = kpTex[i];
  const o = ease((t-T_TDOOR)/0.6); HB.tdoor.rotation.y = 1.4*o; });

// ================= TECHNIKRAUM: button, beacon, monitors (live views rendered into textures) =================
const RT_MON = new THREE.WebGLRenderTarget(480, 270); RT_MON.texture.colorSpace = THREE.SRGBColorSpace;
const monCam = new THREE.PerspectiveCamera(58, 480/270, 0.05, 120);
const pastBen = person({adult:false, seated:false, hairStyle:'short', hairCol:'#5a3a22', skin:'#e8b896', shirt:'#e8b896', pants:'#e8b896', shoes:'#e8b896', shortSleeves:true, face:{mouth:'closed', brows:'worried', look:[0,0]}});
world.add(pastBen.g); { const tr=mesh(cap(0.15,0.08),'#1f5fb4'); tr.scale.set(1.0,1,0.75); tr.position.y=0.5; pastBen.g.add(tr); } pastBen.g.position.set(17.6,0,-10.6); pastBen.g.rotation.y=R*1.5; pastBen.g.visible=false;
pastBen.arms[1].up.rotation.set(-1.0,0,0.2); pastBen.arms[1].lo.rotation.set(-0.8,0,0);
const kayaFB = makeKaya(); kayaFB.g.position.set(13.75,HB.TR.y0,-12.05); kayaFB.g.rotation.y = 0; kayaFB.g.visible=false; blinks(kayaFB,3.3,0.2);
const fbPhone = RBX(0.07,0.14,0.012,0.01,'#1b1b22',0,0,0); fbPhone.visible=false;
{ const s=new THREE.Mesh(new THREE.PlaneGeometry(0.06,0.12), new THREE.MeshBasicMaterial({map:PHONE_TEX[0], toneMapped:false})); s.position.z=0.007; fbPhone.add(s); fbPhone.userData.s=s; }
const MONSCR = HB.MON[1].material; const MONTEX0 = MONSCR.map;
UPD.push(t=>{
  // beacon + red button glow after the hit
  const on = t > T_BTN; const [bc,dome,L] = HB.beacon; bc.rotation.y = t*7; dome.material.emissiveIntensity = on ? 1.2 + 1.0*Math.max(0,Math.sin(t*14)) : 0.2; L.intensity = on ? 30 : 0;
  L.target.position.set(Math.sin(t*7)*2, -1, Math.cos(t*7)*2); HB.btnCap.position.y = 0.05 - 0.025*win(t,T_BTN,T_BTN+0.4,0.1); HB.btnCap.material.emissiveIntensity = on ? 2.2 : 0.6;
  // flashback props
  const fb = inFB(t); kayaFB.g.visible = fb; fbPhone.visible = fb;
  if (fb){ tiedHands(kayaFB,t,1); kayaFB.arms.forEach(A=>{ A.up.rotation.x = -0.75; A.lo.rotation.x = -1.2; }); kayaFB.head.rotation.set(0.35,0,0);
    kayaFB.arms[1].hand.getWorldPosition(fbPhone.position); fbPhone.position.y += 0.02; fbPhone.position.z += 0.06; fbPhone.rotation.set(-0.9,0,0);
    kayaFB.zip.visible = true; kayaFB.arms[0].hand.getWorldPosition(kayaFB.zip.position); }
  else kayaFB.zip.visible = false;
  // which live view is on the middle monitor
  let mode = null; if (t > T_BTN-0.2 && t < T_EH) mode = 'eh'; if (fb) mode = 'dg';
  if (!mode){ MONSCR.map = MONTEX0; return; }
  if (mode==='eh'){ monCam.position.set(4.6, 2.7, 12.6); monCam.lookAt(1.5, 0.8, 8.2); }
  else { monCam.position.set(15.0, 2.4, -8.0); monCam.lookAt(17.6, 1.1, -10.6); }
  const hide = [fp, kaya.g, ...HANDS]; const hv = hide.map(o=>o.visible); hide.forEach(o=>o.visible=false); pastBen.g.visible = mode==='dg';
  const fogS = scene.fog; scene.fog = null;
  renderer.setRenderTarget(RT_MON); renderer.render(scene, monCam); renderer.setRenderTarget(null);
  scene.fog = fogS; hide.forEach((o,i)=>o.visible=hv[i]); pastBen.g.visible=false; MONSCR.map = RT_MON.texture; });

// ================= UNDER WATER: fog, tint, bubbles =================
const inPool = ()=>{ const c=camera.position; return c.y < HB.WY-0.02 && c.x > HB.TP.x0 && c.x < HB.TP.x1 && c.z > HB.TP.z0 && c.z < HB.TP.z1; };
UPD.push(t=>{ const uw = inPool(); scene.fog = uw ? HB.UWFOG : null;
  renderer.domElement.style.filter = inFB(t) ? 'sepia(0.55) saturate(0.8) contrast(1.05) brightness(1.05)' : (uw ? 'saturate(1.15) hue-rotate(-8deg) brightness(0.95)' : 'none');
  // cut flash into the entrance hall
  const fl = 1 - clamp01(Math.abs(t - T_EH)/0.12); if (fl>0 && !inFB(t)) renderer.domElement.style.filter = `brightness(${(1+1.6*fl).toFixed(3)})`;
  const fl2 = Math.max(1 - clamp01(Math.abs(t - FB[0])/0.1), 1 - clamp01(Math.abs(t - FB[1])/0.1)); if (fl2>0) renderer.domElement.style.filter = `brightness(${(1+1.4*fl2).toFixed(3)})` + (inFB(t)?' sepia(0.55)':'');
  HB.WATERS.forEach(w=>{ w.material.opacity = uw ? 0.75 : 0.42; });
  HB.uwLight.intensity = 10; HB.uwfMat.emissiveIntensity = 0.35;
  const bubbling = (t > T_WATER && t < T_WATER+1.4) || (t > T_KW+1.2 && t < T_SURF+0.1) || (uw && Math.sin(t*1.3)>0.6);
  const cp = camera.position, fw = new THREE.Vector3(0,0,-1).applyQuaternion(camera.quaternion);
  HB.BUBS.forEach(([s,a,b,c,sz],i)=>{ s.visible = uw && bubbling; if (!s.visible) return; const u = ((t*0.8 + a) % 1);
    s.position.set(cp.x + fw.x*(0.5+b*1.2) + (c-0.5)*0.9, cp.y - 0.6 + u*1.4, cp.z + fw.z*(0.5+b*1.2) + (a-0.5)*0.9); s.scale.setScalar(sz); }); });
splashFX(9.2,-15.25,T_WATER);

// ================= CAMERA =================
const k=(t,p,yaw,pitch,fov,roll=0)=>[t,p[0],p[1],p[2],yaw,pitch,roll,fov];
const B0 = [9.2,TOPY+EYE,-16.35];
const KC1 = mono([
 k(-0.2,B0,5.0,-0.75,62),
 k(0.05,B0,5.2,-0.7,62),                                              // looking down from the 3-m board ...
 k(0.55,[9.2,TOPY+EYE,-16.4],6.05,-0.42,66),                           // ... whips round: she grabs for his ankle
 k(LN.l02[1]-0.3,[9.2,TOPY+EYE,-16.42],6.0,-0.5,62),
 k(T_JUMP-0.25,[9.2,TOPY+EYE,-16.42],6.0,-0.38,64),                    // the Bademeister on the ladder behind her
 k(T_JUMP+0.12,[9.2,TOPY+EYE+0.05,-16.2],R*1.0+0.05,-0.55,72),         // turns and jumps
 k(T_JUMP+0.42,[9.2,TOPY+EYE+0.2,-15.85],R+0.05,-1.0,76),
 k(T_JUMP+0.7,[9.2,TOPY+EYE-0.42,-15.6],R+0.05,-1.2,77),
 k(T_JUMP+0.9,[9.2,TOPY+EYE-1.52,-15.45],R+0.05,-1.3,78),
 k(T_JUMP+1.05,[9.2,TOPY+EYE-2.92,-15.35],R+0.05,-1.35,78),
 k(T_WATER,[9.2,HB.WY+0.05,-15.25],R+0.05,-1.35,78),
 k(T_WATER+0.2,[9.22,-0.85,-15.15],R+0.1,-1.1,76),
 k(T_WATER+0.45,[9.25,-1.25,-15.05],R+0.2,-0.9,74),                    // under water
 k(T_WATER+1.25,[9.7,-2.0,-14.7],4.2,-0.25,68),
 k(T_KW-1.2,[10.6,-2.1,-13.95],4.42,-0.02,64),                       // the window: a man behind the glass
 k(T_KW,[10.95,-2.15,-13.75],4.38,0.04,58),                               // he knocks against the glass
 k(LN.t05[1]-0.5,[11.1,-2.1,-13.65],4.38,0.06,50),                   // Herr Kaya. The real one.
 k(T_SURF-0.3,[11.0,-1.2,-13.8],4.5,0.45,62),
 k(T_SURF,[10.9,HB.WY+0.22,-14.05],4.55,0.25,68),                      // surfaces
 k(T_SURF+0.3,[10.95,HB.WY+0.24,-14.1],4.5,0.05,68),
 k(EV.R5+0.45,[11.0,HB.WY+0.24,-14.2],4.5,-0.3,66),                    // phone: Regel 5
 k(EV.read_r5[1],[11.0,HB.WY+0.24,-14.6],4.5,-0.28,66),
 k(T_OUT+0.35,[11.55,HB.WY+0.24,-15.6],4.7,0.1,68),                         // swims to the edge
 k(T_OUT+0.75,[11.65,0.85,-15.7],4.7,0.05,70),
 k(T_OUT+1.0,[12.05,1.15,-15.8],3.7,0.02,70),
 k(T_OUT+1.25,[12.6,EYE,-15.85],2.7,0.0,68),                            // out
 k(T_BMJ-0.1,[12.7,EYE,-15.95],R*0.5+0.35,-0.05,62),                   // looks back: the Bademeister jumps in after him
 k(T_BMJ+0.6,[12.75,EYE,-16.0],R*0.5+0.4,-0.2,62),
 k(T_KEY-0.35,[13.3,EYE,-17.2],3.98,-0.12,66),                         // the keypad: 1-9-5-2
 k(T_KEY+1.3,[13.35,EYE,-17.25],4.0,-0.14,62),
 k(T_TDOOR-0.05,[13.05,EYE,-17.45],4.4,-0.05,66),
 k(T_TDOOR+0.35,[12.75,EYE,-17.6],4.65,0.0,68),                         // steps back, the heavy door swings open
 k(T_TDOOR+0.9,[14.25,EYE,-17.55],4.71,-0.05,70),                       // through the door
 k(T_TDOOR+1.3,[14.95,EYE,-17.45],R+0.1,-0.55,70),                     // stairs down
 k(T_TR+0.2,[14.95,-1.0+EYE,-15.8],R-0.05,-0.45,70),
 k(T_TR+0.9,[14.95,HB.TR.y0+EYE+0.3,-13.6],1.75,-0.15,66),              // "Ben!" - Kaya at the pipe
 k(T_TR+1.4,[14.9,HB.TR.y0+EYE,-13.05],1.52,-0.08,60),
 k(LN.k01[0]+2.0,[14.8,HB.TR.y0+EYE,-12.75],1.62,-0.1,60),
 k(LN.k01[0]+2.6,[14.7,HB.TR.y0+EYE,-12.45],2.92,-0.62,64),            // the red button
 k(T_BTN+0.1,[14.65,HB.TR.y0+EYE-0.1,-12.35],2.93,-0.72,64),
 k(T_BTN+0.6,[14.65,HB.TR.y0+EYE,-12.35],2.75,-0.4,60),                // beacon, siren
 k(T_BTN+1.3,[14.6,HB.TR.y0+EYE,-12.3],2.45,-0.18,40),                 // the monitor: the grille comes down
 k(T_EH+0.2,[14.5,HB.TR.y0+EYE,-12.15],2.42,-0.17,30),
]);
const E0 = [1.1,EYE,3.0];
const KC2 = mono([
 k(T_EH-0.2,E0,R+0.08,0.02,60),
 k(T_EH,E0,R+0.08,0.02,60),                                            // the entrance hall: grille down, both trapped, blue light
 k(LN.p01[0],[1.35,EYE,3.2],R+0.05,0.02,56),
 k(LN.p01[1]+0.1,[1.35,EYE,3.4],R+0.02,0.03,50),                     // hands up
 k(LN.t06[0]+0.5,[1.4,EYE,3.45],R+0.95,-0.04,58),                       // Herr Kaya next to him
 k(FB[0],[1.4,EYE,3.45],R+0.95,-0.04,56),
 k(FB[1],[1.4,EYE,3.47],R+1.0,-0.04,54),
 k(LN.t06[1]-0.5,[1.4,EYE,3.5],R+1.05,-0.03,52),
 k(EV.CARD+0.3,[1.4,EYE,3.55],R+0.1,0.02,56),                          // back to the two behind the grille
 k(DUR+0.5,[1.4,EYE,3.7],R+0.08,0.02,52),
]);
const KFB = mono([                                                       // flashback: over Kaya's shoulder, he types with tied hands, Ben on the monitor
 k(FB[0]-0.1,[13.0,HB.TR.y0+2.05,-12.95],3.57,-0.46,52),
 k(FB[1]+0.1,[13.05,HB.TR.y0+2.0,-12.8],3.57,-0.44,44),
]);
camera.rotation.order='YXZ';
UPD.push(t=>{ const c = inFB(t) ? KFB(t) : (t < T_EH ? KC1(t) : KC2(t)); let [x,y,z,yaw,pitch,roll,fov]=[c[1],c[2],c[3],c[4],c[5],c[6],c[7]];
  const S = inFB(t) ? KFB : (t < T_EH ? KC1 : KC2); const c2=S(t+0.05); const sp=Math.hypot(c2[1]-c[1],c2[3]-c[3])/0.05; const amp = UNDER(t) ? 0 : clamp01(sp/1.6)*(sp>3?1.2:0.7);
  y += Math.sin(t*10.5)*0.03*amp; pitch += Math.sin(t*10.5+1.2)*0.012*amp; roll += Math.sin(t*5.25)*0.016*amp;
  if (UNDER(t)){ y += Math.sin(t*1.6)*0.03; roll += Math.sin(t*1.1)*0.03; }
  if (t > T_SURF && t < T_OUT){ y += Math.sin(t*2.2)*0.025; roll += Math.sin(t*1.5)*0.02; }               // treading water
  if (t > T_BTN && t < T_BTN+0.25){ const u=(t-T_BTN)/0.25; y -= 0.03*Math.sin(u*R); }
  const breathe = Math.sin(t*4.6)*0.006*(t<T_JUMP?1.6:1);
  camera.position.set(x + hh(t,1)*0.005, y + hh(t,2)*0.004 + breathe, z);
  camera.rotation.set(pitch + hh(t,4)*0.01, yaw + hh(t,3)*0.01, roll + hh(t,5)*0.005);
  camera.fov=fov; camera.updateProjectionMatrix(); });
UPD.push(t=>{ const c=window.__CAM; if (!c) return; camera.position.set(c[0],c[1],c[2]); camera.rotation.set(c[4],c[3],0); camera.fov=c[5]; camera.updateProjectionMatrix(); });

// ================= LIGHT =================
HEMI.color.set('#eaf4ff'); HEMI.groundColor.set('#8fb4c4'); HEMI.intensity = 0.9; scene.environmentIntensity = 0.3;
sun.color.set('#fff4e0'); sun.intensity = 2.4; sun.shadow.mapSize.set(2048,2048);
Object.assign(sun.shadow.camera,{left:-14,right:14,top:14,bottom:-14,near:0.5,far:60}); sun.shadow.camera.updateProjectionMatrix();
UPD.push(t=>{ const cx=camera.position.x, cz=camera.position.z; sun.target.position.set(cx,0,cz); sun.position.set(cx+4, 24, cz+7);
  // in the Technikraum (below the deck) the "sun" would leak through: dim it, the room has its own lamps
  const tr = camera.position.y < -0.6 && camera.position.x > 12.1; sun.intensity = tr ? 0.0 : 2.4; HEMI.intensity = tr ? 0.55 : (inPool() ? 0.75 : 0.9); });
window.__camera=camera;
