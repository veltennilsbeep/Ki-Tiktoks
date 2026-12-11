
// ================= TEIL 2: timing =================
const T_GLOVE = EV.ELEV+3.1, T_CLOSE = EV.ELEV+2.9, T_TELE = LN.t05[0]+0.8, T_OPEN = EV.OPEN;
const T_PUSH = EV.ELEV+1.45;
const IN_WIN = EV.CURT+2.4;                         // Ben stands in the window
const T_SANTA_IN = LN.w03[0]+0.3;                   // Santa steps through the curtain
const T_BEARD = LN.w03[0]+1.2, T_ID = LN.w03[0]+2.0;
const WINPOS = [9.2, WFL, Z0+1.25];
const YGAP = 2*Math.PI + 2.33;                    // from WINPOS through the curtain gap to Roth + Santa

// lift doors + display
UPD.push(t=>{ const closeL = ease((t-T_CLOSE)/0.7); const openG = ease((t-T_OPEN)/0.55);
  for (const [lf,s] of carL.userData.leaves){ lf.position.z = s*lerp(1.2,0.4,closeL); }
  for (const [lf,s] of carG.userData.leaves){ lf.position.z = s*lerp(0.4,1.2,openG); }
  let d = 0; if (t>T_CLOSE+1.4) d=1; if (t>T_OPEN-0.6) d=2; dispMat.map = DISP[d];
  // trolley: jammed in the door, Ben shoves it out into the Lager
  const u = ease((t-T_PUSH)/0.6); trolley.position.set(LC[0]+1.35+1.9*u, LF, EZ+0.1+0.5*u); trolley.rotation.y = R/2+0.5*u;
  // glove in the gap, slips off
  const g = clamp01((t-T_GLOVE)/0.12) * (1-ease((t-T_GLOVE-0.45)/0.25)); glove.visible = g>0.01;
  glove.position.set(LC[0]+1.06 + 0.1*(1-g), LF+1.15 - 0.35*ease((t-T_GLOVE-0.2)/0.4), EZ); });

// ---- characters ----
// Roth: in the Lager in front of Ben (hook), shouts over her shoulder, stays behind; later behind the curtain with Santa
const ROTH_L=[12.45,LF,LZ0+1.6];
walkerY(roth, [[0,12.45,LF,LZ0+1.55],[0.5,...ROTH_L],[LN.r05[0]+2.5,12.45,LF,LZ0+1.7],[LN.r05[1],12.45,LF,LZ0+1.75],[EV.ELEV+0.6,12.3,LF,LZ0+1.9],[EV.ELEV+2.6,10.6,LF,LZ0+3.4],[EV.ELEV+3.4,10.0,LF,LZ0+3.9],
  [T_TELE,10.0,LF,LZ0+3.9],[T_TELE+0.1,6.4,0,-9.4],[LN.w02[0]-0.9,5.4,0,-9.4],[LN.w02[0]-0.2,5.6,0,-10.1],[DUR+1,5.6,0,-10.1]],
  {face:t=> (t>LN.r06[0]-0.3 && t<LN.r06[1]+0.1) ? [12.5, LZ0-2] : (t>T_TELE ? (t<LN.k02[0]+1.5 ? [6.5,-10.25] : [8.0,-12]) : [camera.position.x,camera.position.z]), rate:7.5});
UPD.push(t=>{ const grab = 1-ease((t-0.45)/0.3), sh = win(t, LN.r06[0]-0.2, LN.r06[1]+0.2, 0.2), point = win(t, LN.r05[0]+0.5, LN.r05[1], 0.4);
  if ((roth.__amt||0)<0.3){ roth.arms[0].up.rotation.set(-1.3*grab-0.9*point, 0, -0.1); roth.arms[0].lo.rotation.set(-0.2*grab-0.3*point,0,0);
    roth.arms[1].up.rotation.set(-1.1+0.4*sh, 0, 0.12+0.5*sh); roth.arms[1].lo.rotation.set(-0.25,0,0); }
  roth.face.brow(0.5); roth.head.rotation.set(0, 0, 0);
  const inL = t < T_TELE; flash.visible = true; spot.intensity = (t < T_TELE ? 60*(1-ease((t-T_CLOSE)/0.8)) : 22*ease((t-T_OPEN)/0.4)) * (0.92+0.08*Math.sin(t*37));
  flash.getWorldPosition(spot.position);
  if (inL || t < T_OPEN){ spot.target.position.copy(camera.position); spot.target.position.y -= 0.25; } else { spot.target.position.set(8.6,1.2,-10.6); } });
// Santa: down the stairs into the Lager after r06, runs to the lift, glove in the gap; later behind the curtain, then into the window
const SL0=[12.5,LF,LZ0-1.2];
UPD.push(t=>{ santa.g.visible = t > EV.BELL-0.3; });
walkerY(santa, [[0,12.5,LF+2,LZ0-4],[LN.r06[0]-0.1,12.5,LF+2,LZ0-4],[LN.r06[1]+0.4,...SL0],[EV.ELEV+0.5,12.4,LF,LZ0+0.2],[EV.ELEV+1.6,10.6,LF,LZ0+2.6],[T_GLOVE,LC[0]+1.75,LF,EZ+0.1],[T_GLOVE+0.6,LC[0]+1.78,LF,EZ+0.12],[T_TELE,LC[0]+1.78,LF,EZ+0.12],
  [T_TELE+0.1,10.0,0,-6.0],[LN.w02[0]-1.6,10.0,0,-6.0],[LN.w02[0]-0.2,6.5,0,-10.25],[EV.TURN+0.2,6.5,0,-10.25],[T_SANTA_IN-0.1,7.5,0,-10.9],[T_SANTA_IN+0.7,7.75,WFL,WINPOS[2]+0.95],[DUR+1,7.8,WFL,WINPOS[2]+0.9]],
  {face:t=> t>EV.TURN ? [WINPOS[0],WINPOS[2]] : (t>T_TELE ? [5.6,-10.1] : [camera.position.x,camera.position.z]), rate:7.5});
UPD.push(t=>{ // stairs: y from z while coming down
  if (t>LN.r06[0]-0.1 && t<LN.r06[1]+0.4){ const z=santa.g.position.z; santa.g.position.y = LF + clamp01((LZ0-0.2 - z)/3.4)*(F2-LF); }
  if (t>T_SANTA_IN-0.1 && t<T_SANTA_IN+0.6) santa.g.position.y = WFL*ease((t-T_SANTA_IN)/0.4);
  const beard = ease((t-T_BEARD)/0.5); santa.beard.position.set(0,-0.1-0.2*beard,0.06+0.05*beard); santa.beard.rotation.x=0.6*beard; santa.mus.visible = beard<0.5;
  santa.beard.visible = beard<0.98; if (beard>0.98) {}
  const idUp = ease((t-T_ID)/0.4); pid.visible = t>T_ID-0.1;
  const reach = win(t, T_GLOVE-0.3, T_GLOVE+0.6, 0.15);
  if ((santa.__amt||0)<0.3 || t>T_SANTA_IN){ santa.arms[1].up.rotation.set(-1.75*idUp-1.4*reach - 0.9*win(t,T_BEARD-0.2,T_BEARD+0.6,0.2), 0, 0.15); santa.arms[1].lo.rotation.set(-0.9*idUp,0,0); pid.rotation.set(1.2*idUp,0,0);
    santa.arms[0].up.rotation.set(-0.5*win(t,LN.w03[1]-1.6,DUR+1,0.4)-1.2*win(t,T_BEARD-0.3,T_BEARD+0.7,0.2), 0, -0.15); santa.arms[0].lo.rotation.set(-0.8*win(t,T_BEARD-0.3,T_BEARD+0.7,0.2),0,0); }
  santa.head.rotation.set(0,0,0); santa.face.look(0,0); santa.face.brow(t>T_SANTA_IN ? 0.1 : 0.45); });
// girl + mother outside
walkerY(mom, [[0,32,SY,Z0-1.6],[EV.CURT+1.6,11.0,SY,Z0-1.5],[LN.k01[1]+0.5,10.6,SY,Z0-1.5],[LN.k01[1]+9,-2,SY,Z0-2.4],[LN.k02[0]-1.2,-2,SY,Z0-2.4],[LN.k02[0]+1.5,6.4,SY,Z0-1.9],[DUR+1,6.4,SY,Z0-1.9]],
  {face:t=> [kid.g.position.x, kid.g.position.z], rate:7.2});
walkerY(kid, [[0,31,SY,Z0-1.0],[EV.CURT+1.6,10.0,SY,Z0-1.0],[EV.CURT+2.6,9.15,SY,Z0-0.42],[LN.k01[1]+0.6,9.15,SY,Z0-0.42],[LN.k01[1]+9,-2.6,SY,Z0-1.8],[LN.k02[0]-2.2,-2.6,SY,Z0-1.8],[LN.k02[0]-0.15,9.0,SY,Z0-0.42],[DUR+1,9.0,SY,Z0-0.42]],
  {face:t=> (t>EV.CURT+2.6 && t<LN.k01[1]+0.6) || t>LN.k02[0]-0.15 ? [camera.position.x, camera.position.z] : [mom.g.position.x, mom.g.position.z], rate:9.5});
UPD.push(t=>{ const look = (t>EV.CURT+2.6 && t<LN.k01[1]+0.6) || t>LN.k02[0]-0.15;
  kid.head.rotation.set(look?-0.45:0,0,0); kid.face.look(0, look?0.6:0);
  const knock = t>LN.k02[0]-0.1 && t<LN.k02[0]+1.0 ? Math.abs(Math.sin((t-LN.k02[0])*14))*0.25 : 0, pointA = win(t, LN.k02[0]+0.9, DUR+1, 0.3);
  if ((kid.__amt||0)<0.3){ kid.arms[1].up.rotation.set(-1.9+knock-0.0*pointA, 0, 0.1); kid.arms[1].lo.rotation.set(-0.3*(1-pointA),0,0);
    kid.arms[0].up.rotation.set(-0.3*pointA*0+(-1.2*win(t,EV.CURT+2.6,LN.k01[1]+0.6,0.3)), 0, -0.15); }
  if (t<LN.k02[0]-0.15 && !(t>EV.CURT+2.6 && t<LN.k01[1]+0.6)){ kid.arms[1].up.rotation.set(-0.2,0,0.1); }
  // mother pulls her by the hand at the end of k01
  mom.arms[1].up.rotation.set(-0.6*win(t,LN.k01[1]-0.2,LN.k01[1]+4,0.3),0,0.1); });
// tram passes during t07
UPD.push(t=>{ const u=(t-(LN.t07[0]-2.0))/9.0; tram.position.set(lerp(-70,70,u), SY-0.1, Z0-11.7); tram.visible = u>-0.05 && u<1.05; });

// ================= CAMERA =================
const k=(t,p,yaw,pitch,fov,roll=0)=>[t,p[0],p[1],p[2],yaw,pitch,roll,fov];
const EL=LF+1.55, E0=1.55, EW=WFL+1.5;
const KA = [  // Lager + lift (Lager car coordinates)
 k(0.0,[12.48,EL,LZ0+2.32],-0.04,-0.16,66),
 k(0.45,[12.5,EL-0.03,LZ0+2.62],0.03,-0.2,62),           // Ben rips the bag back
 k(LN.b01[0]+0.3,[12.5,EL,LZ0+2.62],0.0,-0.1,58),
 k(LN.r05[0]+1.0,[12.52,EL,LZ0+2.66],0.02,-0.06,54),
 k(LN.r05[0]+4.4,[12.52,EL,LZ0+2.7],0.05,-0.1,54),
 k(LN.r05[0]+5.4,[12.5,EL,LZ0+2.72],0.14,-0.6,58),        // looks down at the bag
 k(LN.r05[0]+7.0,[12.5,EL,LZ0+2.74],0.12,-0.56,56),
 k(LN.r05[1]-0.9,[12.52,EL,LZ0+2.75],0.0,-0.05,44),       // she comes closer, threatening
 k(EV.BELL+0.1,[12.7,EL,LZ0+2.75],-0.06,0.04,56),         // bell from the stairwell behind her
 k(LN.r06[1],[12.8,EL,LZ0+2.75],-0.08,0.06,58),
 k(EV.R5+0.25,[12.52,EL,LZ0+2.75],0.0,-0.3,62),           // Regel 5
 k(EV.read_r5[1],[12.52,EL,LZ0+2.75],0.05,-0.3,62),
 k(EV.ELEV+0.45,[11.3,EL,LZ0+2.72],1.75,-0.05,68),         // turns left, runs
 k(EV.ELEV+0.95,[9.9,EL,LZ0+3.6],1.9,-0.12,70),
 k(T_PUSH,[9.15,EL,EZ],1.57,-0.32,68),                    // the trolley jammed in the door
 k(T_PUSH+0.45,[8.4,EL,EZ],1.57,-0.2,68),
 k(T_PUSH+0.9,[6.5,EL,EZ+0.05],1.75,-0.05,68),             // in the car
 k(T_CLOSE+0.1,[6.35,EL,EZ+0.05],4.55,-0.04,62),           // turned round: Santa runs at the door
 k(T_GLOVE+0.3,[6.4,EL,EZ+0.05],4.71,-0.32,52),          // the glove in the gap
 k(T_GLOVE+0.75,[6.45,EL,EZ+0.2],4.5,-0.05,50),
 k(T_TELE-0.05,[6.6,EL,EZ+0.7],4.28,0.55,42),              // up to the floor display
 k(LN.t05[1],[6.66,EL,EZ+0.76],4.29,0.57,38),
];
const KB = [  // EG (world coordinates)
 k(T_GLOVE+0.75,[6.45+DELTA[0],E0,EZ+0.2+DELTA[2]],4.5,-0.05,50),
 k(T_TELE-0.05,[6.6+DELTA[0],E0,EZ+0.7+DELTA[2]],4.28,0.55,42),
 k(LN.t05[1],[6.66+DELTA[0],E0,EZ+0.76+DELTA[2]],4.29,0.57,38),
 k(T_OPEN+0.6,[6.5+DELTA[0],E0,EZ+DELTA[2]],4.75,0.0,66),
 k(T_OPEN+1.3,[-11.4,E0,-6.6],5.0,0.0,70),                   // out into the dark EG, tree glittering
 k(LN.t06[0]+0.6,[-7.6,E0,-8.8],5.3,0.0,66),
 k(LN.t06[1],[-3.6,E0,-10.6],5.55,0.02,56),                  // the entrance: grille down, snow outside
 k(EV.R6+0.25,[-3.4,E0,-10.7],5.5,-0.3,62),                  // Regel 6
 k(EV.read_r6[1]-1.6,[-1.0,E0,-10.8],4.95,-0.28,64),
 k(EV.CURT+0.3,[3.2,E0,-10.7],4.75,-0.05,68),
 k(EV.CURT+1.2,[GAPX0+0.6,E0,-10.6],4.9,-0.05,68),           // curtain
 k(EV.CURT+1.7,[GAPX0+0.6,E0+0.1,WZ1-0.35],5.6,-0.1,70),       // through the gap, up into the window
 k(IN_WIN,[WINPOS[0],EW,WINPOS[2]],6.28,-0.2,62),
 k(LN.k01[0]+0.1,[WINPOS[0],EW,WINPOS[2]],6.28,-0.36,58),     // the girl at the glass
 k(LN.k01[1]+0.4,[WINPOS[0],EW,WINPOS[2]],6.28,-0.3,58),
 k(LN.w02[0]+0.3,[WINPOS[0],EW,WINPOS[2]],YGAP,-0.03,52),       // glance left: the two between the curtains
 k(LN.r07[1],[WINPOS[0],EW,WINPOS[2]],YGAP+0.02,-0.03,46),
 k(LN.t07[0]+1.6,[WINPOS[0],EW,WINPOS[2]],YGAP+0.02,-0.04,46),
 k(LN.t07[0]+3.0,[WINPOS[0],EW,WINPOS[2]],6.28+0.15,-0.1,52),  // tram passing outside
 k(LN.t07[1],[WINPOS[0],EW,WINPOS[2]],6.28+0.08,-0.22,56),
 k(LN.k02[0]+0.3,[WINPOS[0],EW,WINPOS[2]],6.28,-0.38,58),     // she knocks
 k(EV.TURN+0.25,[WINPOS[0],EW,WINPOS[2]],YGAP,-0.04,52),        // glance left again: Santa turns round, between the curtains
 k(LN.w03[0]-0.2,[WINPOS[0],EW,WINPOS[2]],YGAP-0.04,-0.04,50),
 k(LN.w03[0]+0.8,[WINPOS[0],EW,WINPOS[2]+0.05],8.25,-0.02,64),    // Ben turns round: Santa in the window
 k(T_ID+0.3,[WINPOS[0],EW,WINPOS[2]+0.05],8.3,-0.04,60),
 k(LN.w03[1],[WINPOS[0],EW,WINPOS[2]+0.05],8.32,-0.05,56),
 k(EV.R7+0.25,[WINPOS[0],EW,WINPOS[2]+0.05],8.3,-0.3,62),     // Regel 7
 k(EV.read_r7[1],[WINPOS[0],EW,WINPOS[2]+0.05],8.3,-0.3,62),
 k(EV.CARD+0.6,[WINPOS[0],EW,WINPOS[2]+0.05],8.3,-0.05,56),
 k(DUR+0.5,[WINPOS[0],EW,WINPOS[2]+0.05],8.3,-0.05,50),
];
for (const K of [KA,KB]) for (let i=1;i<K.length;i++) if (K[i][0] < K[i-1][0]+0.12){ console.warn('cam key pushed', i, K[i][0]); K[i][0]=K[i-1][0]+0.12; }
const camA = mono(KA), camB = mono(KB);
camera.rotation.order='YXZ';
const camAt = t=> t<T_TELE ? camA(t) : camB(t); window.__camAt = camAt;
UPD.push(t=>{ const c=camAt(t), c2=camAt(t+0.05);
  const sp = (t<T_TELE)===(t+0.05<T_TELE) ? Math.hypot(c2[1]-c[1], c2[3]-c[3])/0.05 : 0; const amp = clamp01(sp/1.6)*1.2;
  const still = win(t, IN_WIN, LN.w03[0], 0.4);                     // Ben stands like a mannequin
  const tense = 0.7*(1-still);
  const breathe = Math.sin(t*(4.2+2*tense))*(0.006+0.006*tense)*(1-0.6*still);
  const ride = (t>T_CLOSE+0.8 && t<T_OPEN) ? Math.sin(t*31)*0.0025 : 0;
  camera.position.set(c[1] + hh(t,1)*0.006*(1-0.7*still), c[2] + hh(t,2)*0.005 + Math.sin(t*10.5)*0.026*amp + breathe + ride, c[3]);
  camera.rotation.set(c[5] + (hh(t,4)*(0.008+0.006*tense) + Math.sin(t*10.5+1.2)*0.012*amp)*(1-0.7*still), c[4] + hh(t,3)*(0.008+0.006*tense)*(1-0.7*still), c[6] + hh(t,5)*0.006 + Math.sin(t*5.25)*0.014*amp);
  camera.fov=c[7]; camera.updateProjectionMatrix();
  // Ben's mirror body follows the camera
  benR.g.position.set(camera.position.x, camera.position.y-EW+WFL-0.02, camera.position.z); benR.g.rotation.y = camera.rotation.y + R; benR.g.visible = t>IN_WIN-1.0;
  benR.head.rotation.set(-camera.rotation.x*0.6,0,0); benR.face.blink(((t%3.3)/0.14)<1?1:0); });

// ---------- phone hand ----------
fp = fpArm({phone:true, sleeve:'#2e4f7a'}); camera.add(fp);
const READ = RULES.map(r=>[r[0]-0.15, r[4]+0.35]);
UPD.push(t=>{ let up=0; for (const [a,b] of READ) up=Math.max(up, win(t,a,b,0.4));
  fp.position.set(-0.02, -0.52 + up*0.40, -0.34); fp.rotation.set(0.28, 0.08, 0.04 + RULES.reduce((s,r)=> s + ((t>r[0]&&t<r[0]+0.35)? Math.sin(t*90)*0.03:0),0));
  let kk=0; RULES.forEach((r,i)=>{ if (t>=r[0]) kk=i+1; });
  fp.userData.screen.material.map = PHONE_TEX[kk]; fp.visible = up>0.01; });
// bag in Ben's hand (Lager) / gift box in the window
const hbag = makeBag(); camera.add(hbag); hbag.scale.setScalar(0.55);
const hgift = gift; camera.add(hgift);
const lh = fpArm({phone:false, sleeve:'#2e4f7a'}); camera.add(lh); lh.scale.set(-1,1,1);
UPD.push(t=>{ const yank = ease((t-0.15)/0.3); const hide = ease((t-(EV.ELEV+0.2))/0.4);
  hbag.visible = t < EV.ELEV+0.7; const look = win(t, LN.r05[0]+5.2, LN.r05[0]+7.4, 0.4); hbag.position.set(0.16-0.1*look, -0.5 + 0.03*(1-yank) - 0.25*hide + 0.12*look, -0.6 - 0.18*(1-yank)); hbag.rotation.set(0.1, R+0.3, 0.15*(1-yank));
  const push = win(t, T_PUSH-0.15, T_PUSH+0.6, 0.15);
  lh.visible = push>0.01; lh.position.set(0.1, -0.44 + push*0.3, -0.36 - push*0.1); lh.rotation.set(1.1, -0.2, -0.1);
  const gv = win(t, IN_WIN-0.6, DUR+1, 0.3); hgift.visible = gv>0.01 && !fp.visible; hgift.position.set(0.0, -0.62+0.12*gv, -0.42); hgift.rotation.set(0.35,0.1,0); });

// ---------- window glass reflection (dark outside: the glass mirrors the window, curtain gap and Ben) ----------
const reflShader = { name:'GlassReflection', uniforms:{ color:{value:null}, tDiffuse:{value:null}, textureMatrix:{value:null}, opacity:{value:+(P.get('refl')||0.4)}, focus:{value:0} },
  vertexShader: `uniform mat4 textureMatrix; varying vec4 vUv; varying float vY; void main(){ vUv = textureMatrix*vec4(position,1.0); vY=position.y; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0); }`,
  fragmentShader: `uniform vec3 color; uniform sampler2D tDiffuse; uniform float opacity; uniform float focus; varying vec4 vUv; varying float vY;
    void main(){ vec4 base = texture2DProj(tDiffuse, vUv); float l = dot(base.rgb, vec3(.3,.59,.11)); gl_FragColor = vec4(base.rgb*1.15, opacity>1.5 ? 1.0 : opacity*max(smoothstep(0.02,0.25,l),focus)*smoothstep(-1.25,-0.55,vY)); }` };
const refl = new Reflector(new THREE.PlaneGeometry(WX1-WX0-0.1, 3.9), { textureWidth: 540, textureHeight: 960, color: 0xffffff, multisample: 0, shader: reflShader });
refl.material.transparent = true; refl.material.depthWrite = false;
refl.position.set((WX0+WX1)/2, 2.0, Z0-0.17); refl.layers.set(1); world.add(refl);
{ const rc = refl.getReflectionCamera ? refl.getReflectionCamera(camera) : null; if (rc){ rc.layers.enable(3); rc.layers.enable(1); } }
UPD.push(t=>{ refl.visible = t > EV.CURT-0.5; const f = 0;   // Nils 11.12.: no mirror trick any more, Ben looks through the curtain gap directly
  refl.material.uniforms.opacity.value = 0.32 + 0.5*f; refl.material.uniforms.focus.value = 0.85*f; });

// ================= LIGHT =================
HEMI.color.set('#5a7a9a'); HEMI.groundColor.set('#3a2c24'); scene.environmentIntensity = 0.08;
sun.color.set('#8fb0ff'); sun.shadow.mapSize.set(2048,2048);
const greenPL=[]; for (const [x,y,z] of [[12.5,F2+2.3,Z1-0.9],[0,3.2,-13.2],[-14,3.0,-9.0]]){ const L=new THREE.PointLight('#3dff8a',2.6,9,1.6); L.position.set(x,y,z); world.add(L); greenPL.push(L); }
SG(0.7,0.22,label('⇦  NOTAUSGANG',{w:512,h:160,bg:'#1aa64a',fg:'#ffffff',font:'900 64px "Inter Display"'}),-14.0,3.0,-9.3,-R/2+R,world,1.4);
streetPL.forEach(L=>L.userData.i=L.intensity);
const backPL = new THREE.PointLight('#ffc890',0,5,1.6); backPL.position.set(7.5,2.5,-10.95); world.add(backPL);
UPD.push(t=>{ const inLager = t < T_TELE;
  const cx=camera.position.x, cz=camera.position.z; const eg = inLager ? 0 : ease((t-(T_OPEN-0.3))/0.5);
  sun.target.position.set(cx, inLager?LF:0, cz); sun.position.set(cx+3, (inLager?LF:0)+10, cz-6);
  sun.intensity = 0.5*eg; HEMI.intensity = 0.16 + 0.06*ease((t-T_CLOSE)/0.6);
  ceilLamp.emissiveIntensity = 0.0;
  lagerLamp.intensity = inLager ? 0.9*(1-ease((t-T_CLOSE)/0.6)) : 0;
  carL.userData.light.intensity = inLager ? 2.2 : 0; carG.userData.light.intensity = inLager ? 0 : 2.2*(1-0.6*ease((t-T_OPEN-1.5)/1.0));
  winPL.forEach(L=>L.intensity = 3.2*eg); backPL.intensity = 3.0*eg; streetPL.forEach(L=>L.intensity = L.userData.i*eg);
  greenPL.forEach((L,i)=>L.intensity = 2.6*eg);
});
