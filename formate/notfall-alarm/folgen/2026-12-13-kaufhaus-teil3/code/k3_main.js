// ================= TEIL 3: timing =================
UPD.push(t=>{ for (const f of ANIM) f(t); });          // walker2 first, scene code below may override limbs
const WINPOS = [9.2, WFL, Z0+1.25];
const EW = WFL+1.5, E0 = 1.55;
const T_TUG = 0.12, T_SHOVE = EV.JUMP-0.35, T_TOPPLE = EV.JUMP-0.15;
const T_FLOOR = EV.JUMP+1.15;                          // Ben lands on the EG floor
const T_BELL = LN.t08[0]+1.3;                          // Santa's bell behind him
const T_DOORK = LN.t09[0]+0.9;                         // the key turns in the side door
const T_SANTA_OUT = EV.OUT+2.0, T_GRAB = EV.OUT+2.5;  // Santa bursts out, the cop grabs him
const T_FLIP = EV.BADGE+0.55, T_DROP = EV.BADGE+1.55;
// flashbacks inside t10 (word times)
const tw = (key,i)=> { const l = LINES.find(l=>l[5]===key); return l[1] + l[4][i]; };
const FB1 = [tw('t10',8)-0.12, tw('t10',22)-0.12];      // "Sie hat gesehen, wie Frau Roth ..." -> "und meine Nummer"
const FB2 = [FB1[1], tw('t10',28)-0.1];                 // "... stand auf dem Bon." -> "Niemand"
const inFB = t=> t>=FB1[0] && t<FB2[1];
const T_PHONE = tw('t10',32)+0.1;                        // Yilmaz shows her phone with the chat

// ---------- props ----------
// mannequin that Santa knocks over (moved a bit to his left)
MANN[1].g.position.set(7.05, WFL, Z0+1.4); MANN[1].g.rotation.y = R-0.4;
UPD.push(t=>{ const u = ease((t-T_TOPPLE)/0.55); const b = u>0.98 ? 0.04*Math.sin((t-T_TOPPLE-0.55)*22)*Math.exp(-(t-T_TOPPLE-0.55)*6) : 0;
  MANN[1].g.rotation.set(0, R-0.4, 0); MANN[1].g.rotateOnAxis(new THREE.Vector3(1,0,0.3).normalize(), -(1.45*u + b)); MANN[1].g.position.y = WFL + 0.05*u; });
// right curtain bulges when Ben pushes through
const curtFolds = curtR.children.filter(c=>Math.abs(c.position.x-9.15)<0.5);
UPD.push(t=>{ const u = win(t, EV.JUMP+0.45, EV.JUMP+1.4, 0.25); curtFolds.forEach(c=>{ const d=c.position.x-9.15; c.rotation.set(-0.35*u*(1-Math.abs(d)*1.6), 0, 0.25*u*Math.sign(d)); }); });
// Santa: no beard any more (pulled down in Teil 2), stubble, police ID; back of the ID = toy
santa.beard.visible = false; santa.mus.visible = false;
{ const back = SG(0.095,0.065,txt(256,180,(x)=>{ x.fillStyle='#ffd23a'; x.fillRect(0,0,256,180); x.fillStyle='#c8202a'; x.font='900 40px "Inter Display"'; x.textAlign='center'; x.fillText('POLIZEI-SET',128,72); x.fillStyle='#1b1b22'; x.font='800 30px Inter'; x.fillText('ab 6 Jahren',128,118); x.font='600 18px Inter'; x.fillText('Spielzeug · Made in China',128,156); }),0,-0.04,-0.007,R,pid); }
// Frau Yilmaz (turquoise smock, keys, phone) + a copy for the flashback at the vitrine
function makeYil(){ const p = person({adult:true, seated:false, hairStyle:'bun', hairCol:'#55504c', skin:SKIN.mid, shirt:'#2fb3a3', pants:'#3a4a5a', shoes:'#f2f2f2', face:{mouth:'closed', brows:'neutral', look:[0,0]}});
  addCoat(p,'#2fb3a3'); world.add(p.g); return p; }
const yil = makeYil(), yilFB = makeYil(); mouthFor(yil,'yil'); blinks(yil,3.9,1.1); blinks(yilFB,3.6,0.3);
const keys = new THREE.Group(); yil.arms[0].hand.add(keys); keys.position.set(0,-0.1,0.02);
{ const ring=mesh(new THREE.TorusGeometry(0.03,0.004,6,16),'#c9ccd2'); keys.add(ring); for (let i=0;i<4;i++){ const k=B(0.012,0.06,0.004,['#d1a44a','#c9ccd2','#b8b8b8','#d1a44a'][i],0.0,-0.05,0,{},keys); k.position.set(-0.02+i*0.013,-0.05,0); k.rotation.z=-0.3+i*0.2; } }
const chatTex = canvasTex(360,760,(x,w,h)=>{ x.fillStyle='#f2f4f7'; x.fillRect(0,0,w,h); x.fillStyle='#2fb3a3'; x.fillRect(0,0,w,92); x.fillStyle='#fff'; x.font='800 26px Inter'; x.fillText('Ben (Kundenbon)',70,58); x.beginPath(); x.arc(38,48,20,0,7); x.fill();
  const msgs=['Regel 1: Fahr NICHT die Rolltreppe runter.','Regel 2: Lauf in die Spielzeugabteilung.','Regel 3: Personaltür, Treppe ins Lager.','Regel 4: Gib ihr nichts.','Regel 5: Der Lastenaufzug ist offen.','Regel 6: Geh ins Schaufenster.','Regel 7: Glaub ihm nicht.','Regel 8: Seitentür. Ich mach dir auf.'];
  let y=120; msgs.forEach(m=>{ x.font='600 19px Inter'; const ww=Math.min(300,x.measureText(m).width+28); x.fillStyle='#2fb3a3'; x.beginPath(); x.roundRect(w-ww-16,y,ww,50,14); x.fill(); x.fillStyle='#fff'; x.fillText(m,w-ww-2,y+32); y+=66; });
  x.fillStyle='#8a8f96'; x.font='600 16px Inter'; x.fillText('gesendet · gelesen ✓✓',190,y+6); });
const yPhone = new THREE.Group(); yil.arms[1].hand.add(yPhone); yPhone.position.set(0,-0.1,0.06);
{ yPhone.add(mesh(rbox(0.078,0.158,0.01,0.01),'#1a1a20')); const s=new THREE.Mesh(new THREE.PlaneGeometry(0.07,0.146),new THREE.MeshBasicMaterial({map:chatTex,toneMapped:false})); s.position.z=0.0055; yPhone.add(s); }
// perfume tables in the EG (Ben runs through, flacons fall)
const PARF = [-5.5, 0, -1.6];
const flacons = [];
{ const g = new THREE.Group(); g.position.set(...PARF); g.rotation.y = 0.75; world.add(g);
  RBX(1.8,0.85,0.8,0.03,'#f4efe6',0,0.425,0,{},g); B(1.86,0.04,0.86,'#d1a44a',0,0.87,0,{},g);
  const cols=['#e8b4c8','#b4d4e8','#f2d28a','#c8b4e8','#9fd8b8','#f0a890']; let k=0;
  for (let i=0;i<6;i++) for (let j=0;j<2;j++){ const f=new THREE.Group(); f.position.set(-0.7+i*0.28,0.89,-0.18+j*0.36); g.add(f);
    const body=mesh(rbox(0.09,0.13,0.06,0.02),toon(cols[k%6],{roughness:0.15,metalness:0.1,transparent:true,opacity:0.85})); body.position.y=0.065; f.add(body);
    const cap=mesh(new THREE.CylinderGeometry(0.018,0.018,0.04,10),'#d1a44a'); cap.position.y=0.15; f.add(cap); flacons.push({f, i, j, k}); k++; }
  const t2=RBX(1.2,0.95,0.6,0.03,'#f4efe6',-1.6,0.475,1.5,{},g);
  for (let i=0;i<4;i++){ const f=mesh(rbox(0.1,0.16,0.07,0.02),toon(cols[(i+2)%6],{roughness:0.15})); f.position.set(-2.0+i*0.26,1.03,1.5); g.add(f); }
  SG(1.6,0.4,label('PARFÜMERIE',{w:1024,h:256,bg:'#1d2a52',fg:'#ffe9b0',font:'900 150px "Inter Display"'}),0,2.9,0,0,g,0.6);
  for (const s of [-1,1]) B(0.02,0.8,0.02,'#777',s*0.7,3.5,0,{},g); }
const T_PARF = EV.RUN+2.95;   // Ben brushes the table
UPD.push(t=>{ for (const {f,i,j,k} of flacons){ const fall = (i>=2 && i<=4) || (k%5===0); if (!fall){ f.position.y=0.89; f.rotation.set(0,0,0); continue; }
  const u = clamp01((t - T_PARF - i*0.05)/0.45); const dir = j? -1 : 1; const off = u>0 && i>=2 && i<=4;
  f.rotation.set(dir*1.5*ease(u), 0, 0.6*u*(k%2?1:-1)); f.position.z = -0.18+j*0.36 + (off? dir*-0.55*u : 0); f.position.y = 0.89 - (off ? 0.86*u*u : 0.03*u); } });
// bag in Ben's left hand (camera space) + free right hand + phone hand
fp = fpArm({phone:true, sleeve:'#2e4f7a'}); camera.add(fp);
const hbag = makeBag(); camera.add(hbag); hbag.scale.setScalar(0.55);
const lh = fpArm({phone:false, sleeve:'#2e4f7a'}); camera.add(lh); lh.scale.set(-1,1,1);
// Santa's grip on the bag: a red glove that pulls on it in camera space during the hook
const glove2 = new THREE.Group(); camera.add(glove2);
{ const gm = mesh(rbox(0.09,0.1,0.05,0.025),'#c8202a'); glove2.add(gm); const cuff=mesh(new THREE.CylinderGeometry(0.055,0.055,0.06,14),'#f2f2f2'); cuff.position.y=0.07; glove2.add(cuff);
  const sl = limb([0,0.08,0],[-0.3,0.2,-0.7],0.045,'#c8202a'); glove2.add(sl); }
const READ = RULES.map(r=>[r[0]-0.15, r[4]+0.35]);
UPD.push(t=>{ let up=0; for (const [a,b] of READ) up=Math.max(up, win(t,a,b,0.4));
  fp.position.set(-0.02, -0.52 + up*0.40, -0.34); fp.rotation.set(0.28, 0.08, 0.04 + RULES.reduce((s,r)=> s + ((t>r[0]&&t<r[0]+0.35)? Math.sin(t*90)*0.03:0),0));
  let kk=0; RULES.forEach((r,i)=>{ if (t>=r[0]) kk=i+1; }); fp.userData.screen.material.map = PHONE_TEX[kk]; fp.visible = up>0.01 && !inFB(t);
  // the bag: held low on the left, tugged by Santa in the hook, yanked back, swings while running
  const tug = t<T_SHOVE ? Math.max(0,Math.sin((t-T_TUG)*7.5))*ease((t-T_TUG)/0.2) : 0; const yank = ease((t-T_SHOVE)/0.25);
  const runSw = win(t, EV.JUMP+0.3, LN.t09[0], 0.4) + win(t, EV.OUT, EV.OUT+1.8, 0.3);
  const read = up; const low = Math.max(read, win(t, LN.t10[0]-0.5, DUR+1, 0.5));
  hbag.visible = !inFB(t); hbag.position.set(0.17 - 0.07*tug*(1-yank) + 0.03*Math.sin(t*9)*runSw, -0.5 + 0.06*tug*(1-yank) - 0.18*low + 0.02*Math.abs(Math.sin(t*9))*runSw, -0.62 - 0.12*tug*(1-yank));
  hbag.rotation.set(0.1 + 0.15*Math.sin(t*9)*runSw, R+0.3, 0.2*tug*(1-yank));
  glove2.visible = t < T_SHOVE+0.15; glove2.position.copy(hbag.position).add(new THREE.Vector3(-0.07, 0.17, -0.02)); glove2.position.x -= 0.4*ease((t-T_SHOVE)/0.2); glove2.rotation.set(0.2,0,0.4);
  // free right hand: shoves Santa, later pushes the staff door
  const shove = win(t, T_SHOVE-0.15, T_SHOVE+0.35, 0.12), door = win(t, EV.RUN+4.25, EV.RUN+4.8, 0.15);
  lh.visible = (shove+door)>0.01 && !inFB(t); lh.position.set(0.1 - 0.05*shove, -0.44 + 0.32*Math.max(shove,door), -0.36 - 0.14*shove); lh.rotation.set(1.1, -0.2, -0.1); });

// ---------- characters ----------
// Santa: in the window holding the bag, shoved into the mannequin, through the curtain, follows Ben through the EG, out of the side door, caught
walker2(santa, [[0,7.7,WFL,Z0+2.1],[T_SHOVE+0.05,7.7,WFL,Z0+2.1],[T_SHOVE+0.45,7.35,WFL,Z0+2.15],[T_BELL-1.6,7.35,WFL,Z0+2.15],[T_BELL-1.0,7.5,WFL,WZ1+0.2],[T_BELL-0.6,7.5,0,WZ1+0.9],
  [LN.t08[1]-0.6,5.6,0,-10.4],[EV.RUN+0.4,4.6,0,-10.0],[EV.RUN+1.05,1.8,0,-9.2],[EV.RUN+1.9,-1.0,0,-6.6],[EV.RUN+2.77,-3.9,0,-3.9],[EV.RUN+3.37,-4.1,0,-1.2],[EV.RUN+3.83,-4.4,0,0.9],[EV.RUN+4.2,-5.6,0,2.0],
  [EV.RUN+4.74,-8.0,0,2.6],[EV.RUN+5.14,-9.8,0,3.0],[EV.RUN+5.41,-11.0,0,3.35],[EV.RUN+5.46,-15.5,0,3.4],[T_SANTA_OUT-1.3,-15.5,0,3.4],[T_SANTA_OUT,-20.4,0,3.4],[T_GRAB,-21.7,0,3.3],[T_DROP+0.5,-21.7,0,3.3],[T_DROP+2.6,-22.6,0,0.6],[DUR+1,-22.6,0,0.6]],
  {name:'santa', stride:1.45, face:t=> t>T_GRAB ? [-24.4,0.3] : [camera.position.x, camera.position.z]});
UPD.push(t=>{ santa.g.visible = !(t>EV.RUN+5.43 && t<T_SANTA_OUT-1.35) && !inFB(t);
  // hook: right arm reaches for the bag, grips, staggers back after the shove
  const grip = 1-ease((t-T_SHOVE)/0.2); const stag = win(t, T_SHOVE, T_SHOVE+0.9, 0.15);
  if (t < T_SHOVE+0.9){ santa.arms[1].up.rotation.set(-0.7*grip - 0.6*stag, 0, -0.25*grip); santa.arms[1].lo.rotation.set(-0.75*grip,0,0); santa.arms[0].up.rotation.set(-0.7*stag,0,-0.4*stag); santa.g.rotation.x = -0.18*stag; }
  // caught: two cops hold him, he raises the ID, the cop takes it
  const idUp = win(t, LN.w05[0]+0.3, T_FLIP-0.1, 0.25); pid.visible = idUp>0.01;
  if (t > T_GRAB-0.1){ santa.arms[1].up.rotation.set(-2.0*idUp - 0.2, 0, 0.2); santa.arms[1].lo.rotation.set(-0.5*idUp,0,0); pid.rotation.set(1.3*idUp,0,0);
    santa.arms[0].up.rotation.set(0.5, 0, -0.35); santa.arms[0].lo.rotation.set(-0.3,0,0); santa.g.rotation.x = 0.1*Math.sin(t*6)*win(t,T_GRAB,LN.w05[1],0.3); }
  santa.face.brow(0.55); });
// Roth: steps out of the dark at the main entrance with the torch, comes closer; later led out of the side door by cop2; in the flashback at the counter
const ROTH_E = [0.25,0,-12.55];
walker2(roth, [[0,-1.8,0,-12.6],[EV.ROTH-0.3,-1.8,0,-12.6],[EV.ROTH+0.7,...ROTH_E],[LN.r08[0]+3.2,0.9,0,-11.95],[LN.r08[1],1.15,0,-11.75],[EV.RUN+0.3,1.15,0,-11.75],[EV.RUN+2.5,-1.5,0,-8.5],[EV.RUN+3.0,-1.5,0,-8.5],
  [EV.RUN+3.05,8.85,F2,-3.75],[FB1[1]+0.05,8.85,F2,-3.75],[FB1[1]+0.1,-19.4,0,3.4],[FB2[1]+0.1,-19.4,0,3.4],[FB2[1]+1.2,-21.6,0,3.2],[FB2[1]+3.2,-22.0,0,0.9],[DUR+1,-22.0,0,0.9]],
  {name:'roth', stride:1.15, face:t=> inFB(t) ? [8.45,-2.9] : (t>FB2[1] ? [-24.4,0.3] : [camera.position.x, camera.position.z])});
UPD.push(t=>{ roth.g.visible = !(t>EV.RUN+3.0 && t<FB1[0]-0.05) && !(t>FB1[1]+0.05 && t<FB2[1]+0.1) && (inFB(t) ? t<FB1[1] : true);
  // torch held up into Ben's face during r08, lowered after
  const torch = win(t, EV.ROTH, LN.t08[0]+1.0, 0.35); flash.visible = t<EV.RUN+3.0;
  if ((roth.__amt||0)<0.5 && t<EV.RUN+2.0){ roth.arms[1].up.rotation.set(-1.45*torch-0.3, 0, 0.12); roth.arms[1].lo.rotation.set(-0.25*torch,0,0); roth.arms[0].up.rotation.set(-0.2 - 0.6*win(t,LN.r08[0]+3.5,LN.r08[1],0.4), 0, -0.12); roth.arms[0].lo.rotation.set(-0.9*win(t,LN.r08[0]+3.5,LN.r08[1],0.4),0,0); }
  flash.getWorldPosition(spot.position); spot.target.position.copy(camera.position); spot.target.position.y -= 0.2;
  spot.intensity = 70*torch*(0.93+0.07*Math.sin(t*37)) + 18*win(t, LN.t08[0]+1.0, EV.RUN+1.5, 0.4);
  // flashback: hand slips the case into the bag
  if (inFB(t) && t<FB1[1]){ const u = ease((t-FB1[0]-0.4)/0.9); roth.arms[0].up.rotation.set(-0.9 - 0.25*u, 0.2, -0.05); roth.arms[0].lo.rotation.set(-0.7 + 0.35*u, 0, 0); roth.head.rotation.set(0.25, 0.35*Math.sin(t*2), 0); }
  // led out by cop2: hands behind her back
  if (t > FB2[1]){ roth.arms.forEach((A,i)=>{ A.up.rotation.set(0.55,0,(i?-1:1)*0.25); A.lo.rotation.set(-1.2,0,0); }); roth.head.rotation.set(0.25,0,0); }
  roth.face.brow(t > FB2[1] ? 0.2 : 0.6); });
// flashback props: bag on the counter, the case in Roth's hand
const fbBag = makeBag(); world.add(fbBag); fbBag.position.set(8.15,F2+1.12,-3.05); fbBag.rotation.y = 0.6; fbBag.scale.setScalar(0.8);
const fbCase = RBX(0.16,0.05,0.11,0.015,'#1d2a52',0,0,0,{},world);
UPD.push(t=>{ const on = inFB(t) && t<FB1[1]; fbBag.visible = on; fbCase.visible = on;
  if (on){ const u = ease((t-FB1[0]-0.4)/0.9); const h = new THREE.Vector3(); roth.arms[0].hand.getWorldPosition(h); fbCase.position.set(h.x, h.y-0.06 - 0.15*u, h.z); fbCase.rotation.set(0.2,0.4,0); fbCase.visible = u<0.97; } });
// Yilmaz: outside the side door with keys + phone, steps aside; at the end shows her phone
walker2(yil, [[0,-21.6,0,4.0],[EV.DOOR,-21.0,0,3.6],[EV.OUT-0.1,-21.0,0,3.6],[EV.OUT+0.6,-21.3,0,5.0],[EV.OUT+1.4,-22.6,0,4.4],[LN.w05[0],-24.9,0,2.6],[LN.t10[0]-0.4,-25.75,0,2.35],[DUR+1,-25.75,0,2.35]],
  {name:'yil', stride:1.1, face:t=> t>EV.OUT+1.6 && t<LN.t10[0]-0.4 ? [-21.2,2.7] : [camera.position.x, camera.position.z]});
UPD.push(t=>{ yil.g.visible = t > EV.DOOR-0.6 && !inFB(t);
  const wave = win(t, LN.y01[0], LN.y01[1], 0.25); const show = win(t, T_PHONE, DUR+1, 0.35); const hold = win(t, EV.DOOR, EV.OUT+0.4, 0.2);
  if ((yil.__amt||0)<0.4){ yil.arms[0].up.rotation.set(-1.25*hold - 0.4*wave, 0, -0.15 - 0.6*wave*Math.max(0,Math.sin(t*9))); yil.arms[0].lo.rotation.set(-0.3*hold - 0.6*wave,0,0);
    yil.arms[1].up.rotation.set(-0.95*show - 0.25, 0, 0.15 - 0.3*show); yil.arms[1].lo.rotation.set(-0.4 - 0.75*show, 0, 0); }
  yPhone.rotation.set(-0.3 - 1.0*show, R, 0); yPhone.position.set(0,-0.1,-0.03); yPhone.scale.setScalar(1 + 1.2*show);
  yil.face.brow(0.2); });
// Yilmaz in the flashback: wipes the vitrine, looks up at the counter
yilFB.g.position.set(11.9,F2,-2.2); yilFB.g.rotation.y = -1.5;
UPD.push(t=>{ yilFB.g.visible = inFB(t) && t<FB1[1]; const w=Math.sin(t*5.2); const look = ease((t-FBM)/0.4);
  yilFB.arms[1].up.rotation.set(-1.05+0.12*w*(1-look),0,0.25+0.2*Math.cos(t*5.2)*(1-look)); yilFB.arms[1].lo.rotation.set(-0.7,0,0); yilFB.arms[0].up.rotation.set(-0.3,0,-0.1);
  yilFB.head.rotation.set(0.35*(1-look), -0.45*look, 0); yilFB.face.look(look*-0.6, look*0.1); yilFB.face.brow(0.4*look); });
// cops: cop1 intercepts Santa at the side door, takes the ID, drops it; cop2 brings Roth out of the side door

walker2(cop1, [[0,-22.6,0,0.2],[T_SANTA_OUT-1.2,-22.6,0,0.2],[T_GRAB,-22.35,0,3.75],[T_DROP+0.3,-22.35,0,3.75],[T_DROP+2.5,-23.2,0,0.2],[DUR+1,-23.2,0,0.2]], {stride:1.4, runAt:3.5, face:t=> t>T_SANTA_OUT-0.4 ? [santa.g.position.x, santa.g.position.z] : [-20.2,3.4]});
walker2(cop2, [[0,-21.8,0,-1.4],[FB1[0]-0.3,-21.8,0,-1.4],[FB1[0]-0.25,-18.7,0,3.4],[FB2[1]+0.3,-18.7,0,3.4],[FB2[1]+1.5,-21.2,0,3.6],[FB2[1]+3.4,-21.75,0,1.7],[DUR+1,-21.75,0,1.7]],
  {stride:1.4, runAt:3.5, face:t=> t>FB2[1] ? [-22.3,-1.0] : [santa.g.position.x, santa.g.position.z]});
const pidDrop = new THREE.Group(); world.add(pidDrop);
UPD.push(t=>{ cop2.g.visible = !(t>FB1[0]-0.28 && t<FB2[1]+0.15) || inFB(t)===false && t>FB2[1];
  const grab = ease((t-T_GRAB)/0.25);
  if ((cop1.__amt||0)<0.4){ const take = win(t, EV.BADGE-0.1, T_DROP+0.1, 0.2), flip = ease((t-T_FLIP)/0.35);
    cop1.arms[0].up.rotation.set(-1.25*grab*(1-take) , 0, 0.3*grab); cop1.arms[0].lo.rotation.set(-0.4*grab,0,0);
    cop1.arms[1].up.rotation.set(-1.0*grab - 0.55*take, 0, 0.05); cop1.arms[1].lo.rotation.set(-0.5*grab - 0.4*take,0,0); }
  if (t > FB2[1]){ cop2.arms[1].up.rotation.set(-0.7,0,-0.3); cop2.arms[1].lo.rotation.set(-0.5,0,0); }
  // the ID: from Santa's hand to cop1's hand, flipped, dropped into the snow
  if (t > EV.BADGE && pid.parent !== cop1.arms[1].hand){ cop1.arms[1].hand.add(pid); pid.position.set(0,-0.1,0.06); }
  if (t <= EV.BADGE && pid.parent !== santa.arms[1].hand){ santa.arms[1].hand.add(pid); pid.position.set(0,-0.1,0.05); }
  if (t > EV.BADGE){ const flip = ease((t-T_FLIP)/0.35); pid.visible = t < T_DROP; pid.rotation.set(1.3, R*flip, 0); pid.scale.setScalar(1.6); }
  else pid.scale.setScalar(1);
  // dropped copy lying in the snow
  pidDrop.visible = t > T_DROP; if (t > T_DROP){ const u = clamp01((t-T_DROP)/0.55); pidDrop.position.set(lerp(-21.75,-23.85,u), 1.3 + 0.6*Math.sin(u*R) - 1.27*u, lerp(2.0,1.05,u)); pidDrop.rotation.set(-R/2*u - 2.5*(1-u), 0.5 + 3*(1-u), 0); } });
{ const c = pid.clone(true); c.traverse(o=>o.visible=true); c.position.set(0,0,0); c.scale.setScalar(2.4); c.rotation.set(0,R,0); pidDrop.add(c); }

// ================= CAMERA =================
const k=(t,p,yaw,pitch,fov,roll=0)=>[t,p[0],p[1],p[2],yaw,pitch,roll,fov];
const YS = 8.3;   // towards Santa in the window
const KA = [
 k(0.0,[WINPOS[0],EW,WINPOS[2]],YS,-0.14,70),
 k(T_TUG+0.5,[WINPOS[0]+0.05,EW,WINPOS[2]-0.05],YS+0.03,-0.2,68),      // he pulls, Ben pulls back
 k(T_SHOVE,[WINPOS[0]+0.08,EW,WINPOS[2]-0.08],YS+0.02,-0.16,66),
 k(EV.JUMP,[WINPOS[0]+0.05,EW,WINPOS[2]],YS-0.15,-0.2,62),             // the mannequin falls
 k(EV.JUMP+0.45,[9.2,EW,-12.3],9.42,-0.05,70),                          // spins round to the curtain
 k(EV.JUMP+0.8,[9.15,EW,-11.65],9.42,0.0,72),
 k(EV.JUMP+1.0,[9.2,EW-0.05,-11.0],9.3,0.05,72),                         // through the velvet
 k(T_FLOOR,[9.3,E0-0.12,-10.5],8.9,-0.12,72),                            // lands on the EG floor
 k(T_FLOOR+0.45,[8.6,E0,-10.3],7.9,-0.02,70),                             // turns west, runs
 k(T_FLOOR+1.55,[6.2,E0,-10.25],7.85,0.0,70),
 k(EV.ROTH-0.2,[3.4,E0,-10.3],7.6,0.0,66),
 k(EV.ROTH+0.45,[2.55,E0,-10.2],7.05,0.02,64),                          // stops: Roth + torch at the grille
 k(LN.r08[0]+2.0,[2.65,E0,-10.05],7.02,0.03,62),
 k(LN.r08[1]-0.5,[2.85,E0,-9.85],7.05,0.05,60),
 k(T_BELL-0.15,[2.9,E0,-9.8],7.12,0.0,62),
 k(T_BELL+0.45,[2.9,E0,-9.8],4.85,-0.02,64),                             // the bell: Santa comes through the curtain behind him
 k(T_BELL+2.2,[2.95,E0,-9.75],4.95,-0.02,60),
 k(T_BELL+2.9,[2.95,E0,-9.7],7.1,-0.05,64),                           // between the two
 k(EV.R8+0.25,[2.95,E0,-9.7],7.15,-0.3,64),                               // Regel 8
 k(EV.read_r8[1],[2.95,E0,-9.7],7.2,-0.3,64),
 k(EV.RUN+0.4,[1.8,E0,-9.2],8.52,-0.04,70),                               // runs north-west
 k(EV.RUN+1.24,[-1.0,E0,-6.6],8.62,0.0,70),
 k(EV.RUN+2.11,[-3.9,E0,-3.9],8.85,-0.06,70),                              // round the perfume table
 k(EV.RUN+2.71,[-4.1,E0,-1.2],9.1,-0.1,70),
 k(EV.RUN+3.18,[-4.4,E0,0.9],8.9,-0.02,70),
 k(EV.RUN+3.54,[-5.6,E0,2.0],8.4,0.0,70),
 k(EV.RUN+4.08,[-8.0,E0,2.6],8.15,0.0,68),
 k(EV.RUN+4.48,[-9.8,E0,3.0],8.05,0.0,68),
 k(EV.RUN+4.75,[-11.0,E0,3.35],7.9,0.0,68),                               // through the staff door
 k(EV.RUN+5.65,[-15.0,E0,3.4],7.85,0.0,66),
 k(LN.t09[0]+0.2,[-17.9,E0,3.4],7.85,-0.02,66),                           // at the side door
 k(T_DOORK+0.2,[-18.2,E0,3.4],7.85,-0.1,60),                            // the knob turns
 k(EV.DOOR+0.4,[-18.3,E0,3.4],7.85,-0.02,66),                              // door flies open: Yilmaz
 k(LN.y01[1]-0.3,[-18.5,E0,3.4],7.9,-0.02,64),
 k(EV.OUT+0.5,[-20.6,E0,3.4],7.95,0.0,70),                                 // out into the snow
 k(EV.OUT+0.95,[-21.8,E0,3.25],8.2,0.0,70),
 k(EV.OUT+1.45,[-23.0,E0,1.9],8.6,0.0,70),
 k(EV.OUT+1.9,[-23.9,E0,0.75],9.6,-0.01,68),
 k(EV.OUT+2.3,[-24.3,E0,0.4],10.35,-0.02,64),                             // turns round: the door
 k(T_GRAB+0.4,[-24.4,E0,0.3],10.14,0.0,56),                                // the cop grabs him
 k(LN.w05[1]-0.3,[-24.4,E0,0.3],10.12,0.02,50),
 k(T_FLIP+0.3,[-24.4,E0,0.3],10.06,0.0,46),                                 // the cop looks at the ID, flips it
 k(T_DROP+0.35,[-24.4,E0,0.3],10.2,-0.6,52),                                // tossed into the snow in front of Ben
 k(LN.t10[0]-0.1,[-24.35,E0-0.05,0.35],10.0,-0.95,44),                     // POLIZEI-SET, ab 6 Jahren
 k(LN.t10[0]+0.9,[-24.4,E0,0.3],8.85,-0.06,58),                            // to Yilmaz
 k(FB1[0]-0.05,[-24.4,E0,0.3],8.8,-0.05,54),
 k(FB2[1],[-24.4,E0,0.3],10.3,-0.05,58),                                    // back in the alley: Roth is led out
 k(FB2[1]+1.6,[-24.4,E0,0.3],10.15,-0.04,52),
 k(T_PHONE+0.7,[-24.45,E0,0.45],8.82,-0.2,44),                              // the chat on her phone
 k(EV.CARD+0.5,[-24.45,E0,0.45],8.82,-0.12,50),
 k(DUR+0.5,[-24.45,E0,0.45],8.82,-0.1,46),
];
const FBM = (FB1[0]+FB1[1])/2;
const KF = [  // flashbacks: Roth slips the case into the bag, pan to Yilmaz who looks up; then the Kundenbon
 k(FB1[0],[7.35,F2+1.55,-1.3],5.73,-0.24,50),
 k(FBM-0.2,[7.4,F2+1.55,-1.35],5.75,-0.27,44),
 k(FBM+0.5,[7.45,F2+1.55,-1.4],4.93,-0.12,46),
 k(FB1[1]-0.05,[7.5,F2+1.55,-1.4],4.9,-0.1,40),
 k(FB2[0],[7.95,F2+1.55,-2.7],2*R,-1.38,34),
 k(FB2[1],[7.95,F2+1.48,-2.75],2*R,-1.42,28),
];
for (const K of [KA,KF]) for (let i=1;i<K.length;i++) if (K[i][0] < K[i-1][0]+0.12){ console.warn('cam key pushed', i, K[i][0]); K[i][0]=K[i-1][0]+0.12; }
const camA = mono(KA), camF = mono(KF);
camera.rotation.order='YXZ';
const camAt = t=> inFB(t) ? camF(t) : camA(t); window.__camAt = camAt;
const RUNS = [[EV.JUMP+0.4, EV.ROTH+0.3], [EV.RUN+0.2, LN.t09[0]+0.1], [EV.OUT+0.2, EV.OUT+1.4]];
UPD.push(t=>{ const c=camAt(t), c2=camAt(t+0.05);
  const sp = inFB(t)===inFB(t+0.05) ? Math.hypot(c2[1]-c[1], c2[3]-c[3])/0.05 : 0; const amp = clamp01(sp/1.6)*1.25;
  const fbk = inFB(t) ? 0.25 : 1;
  const tense = 0.8; const breathe = Math.sin(t*5.0)*0.009*fbk;
  const land = (t>T_FLOOR-0.05 && t<T_FLOOR+0.35) ? -Math.sin((t-T_FLOOR+0.05)/0.4*R)*0.12 : 0;
  camera.position.set(c[1] + hh(t,1)*0.006*fbk, c[2] + hh(t,2)*0.005*fbk + Math.sin(t*10.5)*0.03*amp + breathe + land, c[3]);
  camera.rotation.set(c[5] + (hh(t,4)*(0.008+0.006*tense) + Math.sin(t*10.5+1.2)*0.012*amp)*fbk, c[4] + hh(t,3)*(0.008+0.006*tense)*fbk, c[6] + hh(t,5)*0.006*fbk + Math.sin(t*5.25)*0.016*amp);
  camera.fov=c[7]; camera.updateProjectionMatrix();
  // flashback look: warm sepia, soft vignette (CSS on the canvas, captured by the screenshot)
  renderer.domElement.style.filter = inFB(t) ? 'sepia(0.55) saturate(0.8) contrast(1.05) brightness(1.05)' : 'none';
  fbVig.style.opacity = inFB(t) ? 1 : 0; });
const fbVig = document.createElement('div'); fbVig.style.cssText='position:absolute;inset:0;pointer-events:none;background:radial-gradient(ellipse at center, rgba(0,0,0,0) 55%, rgba(30,18,8,.55) 100%);opacity:0;z-index:2';
document.getElementById('wrap').appendChild(fbVig);
const fbTag = document.createElement('div'); fbTag.textContent='3 STUNDEN VORHER'; fbTag.style.cssText='position:absolute;left:60px;top:250px;font:800 44px Inter;color:#fff6e0;letter-spacing:3px;text-shadow:0 3px 12px rgba(0,0,0,.6);opacity:0;z-index:3';
document.getElementById('wrap').appendChild(fbTag);
UPD.push(t=>{ fbTag.style.opacity = inFB(t) ? 1 : 0; });

// ================= LIGHT =================
HEMI.color.set('#5a7a9a'); HEMI.groundColor.set('#3a2c24'); scene.environmentIntensity = 0.08;
sun.color.set('#8fb0ff'); sun.shadow.mapSize.set(2048,2048);
const greenPL=[]; for (const [x,y,z] of [[0,3.2,-13.2],[-14,3.0,-9.0],[-8,3.0,2.0]]){ const L=new THREE.PointLight('#3dff8a',2.6,9,1.6); L.position.set(x,y,z); world.add(L); greenPL.push(L); }
streetPL.forEach(L=>L.userData.i=L.intensity);
const fbPL=[]; for (const [x,z] of [[9.0,-1.5],[11.5,-3.5],[7.0,-4.5]]){ const L=new THREE.PointLight('#ffdcae',0,12,1.5); L.position.set(x,F2+3.2,z); world.add(L); fbPL.push(L); }
const winPL2 = new THREE.PointLight('#ffd7a0',2.6,6,1.6); winPL2.position.set(8.5,3.4,Z0+1.4); world.add(winPL2);
UPD.push(t=>{ const fb = inFB(t); const outside = t > EV.DOOR-0.2;
  const cx=camera.position.x, cz=camera.position.z;
  sun.target.position.set(cx, fb?F2:0, cz); sun.position.set(cx+3, (fb?F2:0)+10, cz-6);
  sun.intensity = fb ? (t<FB1[1] ? 4.2 : 1.2) : 0.45; sun.color.set(fb?'#fff1dc':'#8fb0ff');
  HEMI.intensity = fb ? 0.95 : 0.2; HEMI.color.set(fb?'#ffe7c8':'#5a7a9a'); scene.environmentIntensity = fb ? 0.32 : 0.08;
  ceilLamp.emissiveIntensity = fb ? 1.2 : 0.0; fbPL.forEach(L=>L.intensity = fb ? 6 : 0);
  lagerLamp.intensity = 0; carL.userData.light.intensity = 0; carG.userData.light.intensity = 0;
  winPL.forEach(L=>L.intensity = fb ? 0 : 3.0); winPL2.intensity = fb ? 0 : 2.6;
  streetPL.forEach(L=>L.intensity = fb ? 0 : L.userData.i); greenPL.forEach(L=>L.intensity = fb ? 0 : 2.6);
  K3.blueOn = fb ? 0 : 1; });

// ---------- doors ----------
UPD.push(t=>{ K3.staffDoor.rotation.y = 1.5*ease((t-(EV.RUN+4.3))/0.3);
  K3.thumb.rotation.x = R/2*ease((t-T_DOORK)/0.35);
  const o = clamp01((t-EV.DOOR)/0.35); K3.sideDoor.rotation.y = -1.75*(1-Math.pow(1-o,3)) + (o>=1 ? 0.05*Math.sin((t-EV.DOOR-0.35)*14)*Math.exp(-(t-EV.DOOR-0.35)*5) : 0); });
// ---------- torch glare when Roth points it at Ben ----------
const glare = document.createElement('div'); glare.style.cssText='position:absolute;width:900px;height:900px;margin:-450px 0 0 -450px;border-radius:50%;pointer-events:none;z-index:2;background:radial-gradient(circle, rgba(255,250,235,.95) 0%, rgba(255,240,210,.55) 12%, rgba(255,230,190,.18) 32%, rgba(255,230,190,0) 60%);opacity:0';
document.getElementById('wrap').appendChild(glare);
UPD.push(t=>{ const torch = win(t, EV.ROTH, LN.t08[0]+1.0, 0.35); if (torch<0.01 || inFB(t)){ glare.style.opacity=0; return; }
  const v = new THREE.Vector3(); flash.userData.lens.getWorldPosition(v); const d = v.clone().sub(camera.position); const fwd = new THREE.Vector3(0,0,-1).applyQuaternion(camera.quaternion);
  if (d.dot(fwd) <= 0){ glare.style.opacity=0; return; } v.project(camera);
  glare.style.left = ((v.x*0.5+0.5)*1080).toFixed(1)+'px'; glare.style.top = ((-v.y*0.5+0.5)*1920).toFixed(1)+'px'; glare.style.opacity = (1.0*torch*(0.92+0.08*Math.sin(t*37))).toFixed(3); });
UPD.push(t=>{ const c=window.__CAM; if (!c) return; camera.position.set(c[0],c[1],c[2]); camera.rotation.set(c[4],c[3],0); camera.fov=c[5]; camera.updateProjectionMatrix(); });
tram.visible = false; UPD.push(t=>{ tram.visible=false; });
