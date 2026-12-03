import * as THREE from 'three';
import { P, cam, put, face, lerpPose, cycle } from './stage.js';
import { GEO, FOG, UNDER, PAL } from './art.js';
import { beachY, groundY, STAIR } from './world.js';
import { renderPhone } from './props.js';

// Der ganze Film als Funktion der Zeit. Alle Schnitte/Aktionen hängen an den Wort-Zeitstempeln der echten Sprachaufnahme.
let TL=null, SS=[], WD=[];
export function setTimeline(tl){ TL=tl; SS=tl.sentences.map(s=>s.s); WD=tl.words; }
const norm=s=>s.toLowerCase().replace(/[^a-zäöüß0-9]/g,'');
function w(i,prefix,end=false,frac=0.5){ const s=TL.sentences[i]; const p=norm(prefix);
  for(const x of WD){ if(x.s>=s.s-1e-3 && x.e<=s.e+1e-3 && norm(x.w).startsWith(p)) return end?x.e:x.s; }
  return s.s+(s.e-s.s)*frac; }
const cl=x=>Math.max(0,Math.min(1,x)), sm=t=>{t=cl(t);return t*t*(3-2*t);}, eo=t=>{t=cl(t);return 1-Math.pow(1-t,3);}, eio=t=>{t=cl(t);return t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;};
const seg=(t,a,b)=>cl((t-a)/(b-a)); const L=(a,b,k)=>a+(b-a)*k; const L3=(a,b,k)=>a.map((v,i)=>v+(b[i]-v)*k);
const Q3=(a,b,c,k)=>a.map((v,i)=>(1-k)*(1-k)*v+2*(1-k)*k*b[i]+k*k*c[i]);

// ---------- Kamera ----------
let T=0, SHK=0;
function shot(S,pos,tgt,fov,{shake=0.004,roll=0}={}){ shake+=SHK;
  const n=(f,p)=>Math.sin(T*f+p)*0.6+Math.sin(T*f*2.37+p*1.7)*0.4;
  const p=pos.map((v,i)=>v+n(3.1+i*0.7,i)*shake), g=tgt.map((v,i)=>v+n(4.1+i*0.5,3+i)*shake*1.3);
  cam(S,p,g,fov,roll+n(5.3,9)*shake*40); }
const jolt=(t,a,dur=0.6)=>{ const k=(t-a)/dur; return k<0||k>1?0:Math.exp(-k*4)*(1-k); };

// ---------- Posen (Figurenraum: x = links der Figur, y = oben, z = vorne) ----------
const LEGS={ LupperLeg:[0.06,-1,0], RupperLeg:[-0.06,-1,0], LlowerLeg:[0.02,-1,-0.02], RlowerLeg:[-0.02,-1,-0.02], Lfoot:[0.08,-0.35,1], Rfoot:[-0.08,-0.35,1] };
const LEGS_BENT={ LupperLeg:[0.1,-1,0.35], RupperLeg:[-0.1,-1,0.35], LlowerLeg:[0.04,-1,-0.3], RlowerLeg:[-0.04,-1,-0.3], Lfoot:[0.08,-0.35,1], Rfoot:[-0.08,-0.35,1] };
const LEGS_WIDE={ LupperLeg:[0.25,-1,0.1], RupperLeg:[-0.25,-1,0.1], LlowerLeg:[0.08,-1,-0.1], RlowerLeg:[-0.08,-1,-0.1], Lfoot:[0.15,-0.35,1], Rfoot:[-0.15,-0.35,1] };
const RING_ARMS={ LupperArm:[0.55,-0.8,0.2], LlowerArm:[0.2,-0.5,0.85], RupperArm:[-0.55,-0.8,0.2], RlowerArm:[-0.2,-0.5,0.85] };
const LIE_LEGS={ LupperLeg:[0.08,-1,0], RupperLeg:[-0.08,-1,0], LlowerLeg:[0.05,-1,0], RlowerLeg:[-0.05,-1,0], Lfoot:[0,-0.1,1], Rfoot:[0,-0.1,1] };
const HP={
  relax:  { rot:{ head:[4,8,0] }, aim:{ LupperArm:[0.25,-1,-0.1], RupperArm:[-0.25,-1,-0.1], LlowerArm:[0.1,-0.7,-0.6], RlowerArm:[-0.1,-0.7,-0.6], ...LEGS } },
  puzzled:{ rot:{ head:[6,-18,10] }, aim:{ LupperArm:[0.3,-0.9,0.2], RupperArm:[-0.25,-0.5,0.6], LlowerArm:[-0.3,0.9,0.3], RlowerArm:[0.35,0.2,0.9], ...LEGS } },
  lookAround:{ rot:{ head:[-6,40,0], neck:[0,10,0], Chest:[0,10,0] }, aim:{ LupperArm:[0.25,-1,0.1], RupperArm:[-0.25,-1,0.1], LlowerArm:[0.1,-0.8,0.5], RlowerArm:[-0.1,-0.8,0.5], ...LEGS } },
  shockBig:{ rot:{ head:[-20,0,0], Chest:[-10,0,0] }, aim:{ LupperArm:[0.75,-0.2,0.5], RupperArm:[-0.75,-0.2,0.5], LlowerArm:[0.1,1,0.25], RlowerArm:[-0.1,1,0.25], ...LEGS_WIDE } },
  holdRing:{ rot:{ head:[-6,0,0] }, aim:{ ...RING_ARMS, ...LEGS } },
  filmUp:{ rot:{ head:[-10,0,0], Chest:[-4,0,0] }, aim:{ LupperArm:[0.55,-0.8,0.2], LlowerArm:[0.2,-0.5,0.85], RupperArm:[-0.12,0.25,1], RlowerArm:[-0.02,0.45,1], ...LEGS } },
  reach:{ rot:{ head:[-30,-15,0], Chest:[-12,-10,0], middleBody:[-6,0,0] }, aim:{ LupperArm:[0.55,-0.8,0.2], LlowerArm:[0.2,-0.5,0.85], RupperArm:[-0.25,1,-0.45], RlowerArm:[-0.15,1,-0.5], LupperLeg:[0.06,-1,0.2], RupperLeg:[-0.06,-1,-0.3], LlowerLeg:[0.02,-1,-0.1], RlowerLeg:[-0.02,-1,-0.4], Lfoot:[0.08,-0.35,1], Rfoot:[-0.08,-0.2,1] } },
  ringBrace:{ rot:{ head:[-24,0,0], Chest:[-8,0,0] }, aim:{ LupperArm:[0.85,0.3,0.4], RupperArm:[-0.85,0.3,0.4], LlowerArm:[0.1,1,-0.2], RlowerArm:[-0.1,1,-0.2], ...LEGS_BENT } },
  bendGrab:{ rot:{ middleBody:[55,0,0], Chest:[15,0,0], head:[-25,0,0] }, aim:{ LupperArm:[0.15,-0.7,0.7], RupperArm:[-0.15,-0.7,0.7], LlowerArm:[0.05,-1,0.25], RlowerArm:[-0.05,-1,0.25], ...LEGS_BENT } },
  lieHold:{ lie:'back', rot:{ head:[10,0,0] }, aim:{ LupperArm:[0.35,0.15,1], RupperArm:[-0.35,0.15,1], LlowerArm:[0.15,0.5,1], RlowerArm:[-0.15,0.5,1], ...LIE_LEGS } },
  lieShock:{ lie:'back', rot:{ head:[18,0,0] }, aim:{ LupperArm:[0.6,0.4,0.7], RupperArm:[-0.6,0.4,0.7], LlowerArm:[0.1,0.9,0.4], RlowerArm:[-0.1,0.9,0.4], ...LIE_LEGS } },
  wetShake:{ rot:{ head:[8,0,0], Chest:[4,0,0] }, aim:{ LupperArm:[0.35,-0.9,0.1], RupperArm:[-0.35,-0.9,0.1], LlowerArm:[0.25,-0.8,0.3], RlowerArm:[-0.25,-0.8,0.3], ...LEGS } },
  lookDown:{ rot:{ head:[22,0,0], neck:[8,0,0] }, aim:{ LupperArm:[0.3,-0.9,0.15], RupperArm:[-0.3,-0.9,0.15], LlowerArm:[0.25,-0.7,0.5], RlowerArm:[-0.25,-0.7,0.5], ...LEGS } },
  thumbs:{ rot:{ head:[2,0,5] }, aim:{ LupperArm:[0.3,-0.9,0.15], LlowerArm:[0.25,-0.7,0.5], RupperArm:[-0.55,-0.45,0.7], RlowerArm:[-0.1,0.95,0.3], ...LEGS } },
};
function digPose(ph){ const k=0.5+0.5*Math.sin(ph);
  return { rot:{ middleBody:[25+30*k,0,0], Chest:[8,0,0], head:[-18-10*k,0,0] }, aim:{ LupperArm:[0.1,-0.3-0.4*k,0.9], LlowerArm:[-0.25,-0.1-0.6*k,0.9], RupperArm:[-0.25,-0.6-0.2*k,0.6], RlowerArm:[0.15,-0.5-0.4*k,0.8], ...LEGS_BENT } }; }
function flail(t){ const s=Math.sin(t*5), c=Math.cos(t*4);
  return { rot:{ head:[-25+8*s,10*c,0], Chest:[-8,0,6*s] }, aim:{ LupperArm:[0.7,0.6+0.4*s,0.3], RupperArm:[-0.7,0.6-0.4*s,0.3], LlowerArm:[0.4,0.9,0.2*c], RlowerArm:[-0.4,0.9,-0.2*c], LupperLeg:[0.2,-1,0.4*s], RupperLeg:[-0.2,-1,-0.4*s], LlowerLeg:[0.1,-1,-0.3], RlowerLeg:[-0.1,-1,-0.3], Lfoot:[0,-0.3,1], Rfoot:[0,-0.3,1] } }; }
function runPose(ph,{ stairs=false, look=0 }={}){ return cycle('run',ph,{ rot:{ middleBody:[stairs?20:12,0,0], head:[stairs?-14:-6,look,0] } }); }

// ---------- Zustand ----------
function base(S,t,{ wl=0, siren=false }={}){ const W=S.world; W.fx.reset();
  for(const c of [S.C.hero,S.C.cafe,...S.C.crowd]) c.holder.visible=false; S.phone.visible=false; S.phone.userData.live=false;
  W.sea.st.t=t; W.sea.st.wl=wl; W.sea.st.zf=-999; W.sea.st.flood=0; W.sea.st.rough=1; W.sea.st.hb=3.2; W.sea.st.toe=10;
  W.wave.st.t=t; W.wave.st.zf=-600; W.wave.st.amp=1; W.wave.st.curl=1; W.wave.st.x0=-170; W.wave.st.x1=170; W.wave.m.visible=true;
  W.siren.set(t,siren); W.beach.setHole(0); W.sky.material.uniforms.uT.value=t; W.sky.material.uniforms.uDark.value=0;
  W.seabed.fish.visible=false; S.C.hero.setWet(0); W.sea.st.hole=null; { const m=W.sea.m.material; m.transparent=false; m.opacity=1; m.depthWrite=true; }
  S.scene.fog.color.setHex(FOG.color); S.scene.fog.near=FOG.near; S.scene.fog.far=FOG.far; S.scene.background.setHex(PAL.skyHor); W.sky.visible=true;
  const pr=W.props; pr.unicorn.position.set(GEO.unicorn[0],beachY(GEO.unicorn[1])+0.17,GEO.unicorn[1]); pr.unicorn.rotation.set(0,0.6,0); pr.unicorn.visible=true;
  pr.shovel.position.set(GEO.shovel[0],beachY(GEO.shovel[1])+0.03,GEO.shovel[1]); pr.shovel.rotation.set(Math.PI/2,0,0.5); pr.shovel.visible=true;
  pr.plank.position.set(GEO.plank[0],beachY(GEO.plank[1])+0.05,GEO.plank[1]); pr.plank.rotation.set(0,0.25,0); pr.plank.userData.halves.forEach(h=>{ h.position.set(0,0,0); h.rotation.set(0,0,0); }); pr.plank.visible=true;
  for(const f of W.floaters){ f.position.copy(f.userData.base.p); f.rotation.copy(f.userData.base.r); f.visible=true; }
  W.coast.palms.forEach((p,i)=>p.userData.sway.rotation.set(0.02*Math.sin(t*1.3+i),0,0.03*Math.sin(t*0.9+i*2)));
  W.birds(t); SHK=0; S.fade=0; S.exposure=null; }
function under(S){ S.scene.fog.color.setHex(UNDER.color); S.scene.fog.near=UNDER.near; S.scene.fog.far=UNDER.far; S.scene.background.setHex(UNDER.color); S.world.sky.visible=false; }
function sea(S,{ wl=0, zf=null, amp=1, curl=1, hb=3.2, flood=0 }={}){ const W=S.world;
  W.sea.st.wl=wl; W.sea.st.hb=hb; W.sea.st.flood=flood;
  if(zf!==null){ W.sea.st.zf=zf; W.wave.st.zf=zf; W.wave.st.amp=amp; W.wave.st.curl=curl; W.wave.m.visible=amp>0.02; } else W.wave.m.visible=false;
  W.sea.update(); if(W.wave.m.visible) W.wave.update(); }
const WH=(S,x,z)=>S.world.sea.H(x,z);
const ampAt=zf=>zf< -14 ? 1 : L(1,0.22,sm((zf+14)/30));
// Treibgut: alles, was vom Wasser erreicht wird, schwimmt auf und treibt landeinwärts
function floatAll(S,t,zfAt){ const W=S.world;
  for(const f of W.floaters){ const b=f.userData.base.p;
    if(zfAt(t)+8<b.z) continue; let lo=t-14, hi=t; for(let i=0;i<18;i++){ const m=(lo+hi)/2; if(zfAt(m)+8>=b.z) hi=m; else lo=m; }
    const dt=t-hi; if(dt<0) continue; const sd=f.userData.seed; const drift=Math.min(dt*4.2,Math.max(0,(GEO.promZ1-1)-b.z));
    const x=b.x+Math.sin(sd*9+dt*0.8)*dt*0.8, z=b.z+drift; const y=Math.max(b.y,WH(S,x,z)-0.15+0.12*Math.sin(dt*3+sd*7));
    f.position.set(x,y,z); const tumble=f.userData.kind==='umbrella'?1.35:0.6; f.rotation.set(f.userData.base.r.x+sm(dt/1.2)*tumble*(sd>0.5?1:-1),f.userData.base.r.y+dt*(sd-0.5)*1.5,f.userData.base.r.z+Math.sin(dt*2+sd*5)*0.3); } }

// ---------- Figuren-Hilfen ----------
const H=()=>window.S.C.hero;
function bonePos(ch,n){ const v=new THREE.Vector3(); ch.primary[n].getWorldPosition(v); return v; }
const HS=GEO.hero;
function heroAt(S,pose,x,z,ry,dy=0){ return put(H(),pose,x,groundY(x,z)+dy,z,ry); }
function ringOnHero(S,ry){ const u=S.world.props.unicorn; const p=bonePos(H(),'middleBody'); u.position.set(p.x,p.y-0.12,p.z); u.rotation.set(0,ry+Math.PI,0); }
function holdPhone(S,ch){ const ph=S.phone; ph.visible=true; const h=bonePos(ch,'Rhand'), lo=bonePos(ch,'RlowerArm'); const d=h.clone().sub(lo).normalize();
  ph.position.copy(h).addScaledVector(d,0.06); const eye=bonePos(ch,'head').add(new THREE.Vector3(0,0.08,0)); ph.lookAt(eye); }
function holdShovel(S,ch){ const sh=S.world.props.shovel; const a=bonePos(ch,'Lhand'), b=bonePos(ch,'Rhand'); const d=b.clone().sub(a).normalize();
  sh.position.copy(a).addScaledVector(d,-0.35); sh.quaternion.setFromUnitVectors(new THREE.Vector3(0,-1,0),d); }

// ---------- Menschenmenge ----------
// Startplätze [x,z, Ruhepose, Blick ry, Spur auf der Treppe, Verzögerung]
const SPOTS=[[-6,6.2,'sit',2.6,-0.8,0.35],[-9.5,3.6,'stand',3.6,0.7,0.1],[7,5.5,'stand',2.8,-0.4,0.0],[9,2.6,'sit',3.4,0.9,0.5],[-14,7.5,'stand',2.9,0,0.45],
  [16,6.5,'sit',3.0,-0.9,0.2],[-3.5,8.6,'stand',3.3,0.4,0.6],[4.5,9.2,'stand',2.5,-0.2,0.15],[-18,4.0,'sit',3.6,0.6,0.7],[19,3.5,'stand',3.3,-0.6,0.3],
  [12.5,7.8,'stand',3.1,0.2,0.05],[-11,9.8,'stand',2.7,-0.5,0.55]];
const SX=GEO.stairX;
function crowdPath(i){ const [x,z,,,lane]=SPOTS[i]; return [[x,z,5.2],[SX+lane,9.6,5.2],[SX+lane,STAIR.bz1+0.2,2.8],[SX+lane*0.9,STAIR.z0,5.0],[SX+lane*0.9,STAIR.z1,2.9],[SX+[-7.5,-6,-4.5,-3,3,4.5,6,7.5,-8.7,8.7,-5.2,5.2][i],GEO.hillZ+0.35+(i%2)*0.5,3.5]]; }
function along(path,te){ let tt=te; for(let k=0;k<path.length-1;k++){ const a=path[k], b=path[k+1]; const d=Math.hypot(b[0]-a[0],b[1]-a[1]); const dur=d/b[2];
    if(tt<=dur){ const f=tt/dur; return { x:L(a[0],b[0],f), z:L(a[1],b[1],f), ry:face(b[0]-a[0],b[1]-a[1]), moving:true, seg:k, stairs:(k===1||k===3||k===5) }; } tt-=dur; }
  const e=path[path.length-1]; return { x:e[0], z:e[1], ry:Math.PI, moving:false, seg:path.length-1 }; }
function crowd(S,t,{ tRun=1e9, tReact=1e9, startTe=null }={}){ const C=S.C.crowd;
  for(let i=0;i<C.length;i++){ const ch=C[i]; const sp=SPOTS[i]; const te=(startTe!==null? startTe : t-tRun)-sp[5];
    if(te<0){ const scared=t>tReact+sp[5]*0.5; const pose= sp[2]==='sit' ? (scared? P.sitShock:P.sit) : (scared? (i%2?P.shock:HP.shockBig) : (i%3===0?P.look:P.stand));
      if(sp[2]==='sit') put(ch,pose,sp[0],beachY(sp[1]),sp[1],scared?Math.PI:sp[3],{ seatY:beachY(sp[1])+0.14 });
      else put(ch,pose,sp[0],groundY(sp[0],sp[1]),sp[1],scared?Math.PI:sp[3]); continue; }
    const p=along(crowdPath(i),te);
    if(p.moving) put(ch,runPose(te*9+i,{ stairs:p.stairs }),p.x,groundY(p.x,p.z),p.z,p.ry);
    else put(ch,i%2?P.shock:HP.lookDown,p.x,groundY(p.x,p.z),p.z,Math.PI); } }
const CAFE_P=[GEO.cafe.x+1.8,GEO.cafe.z-GEO.cafe.d/2-1.0];
function cafeOwner(S,t,{ tReact=1e9, tRun=1e9 }={}){ const ch=S.C.cafe; const [x,z]=CAFE_P;
  if(t<tRun){ put(ch,t>tReact? HP.shockBig : HP.relax,x,GEO.promY,z,Math.PI-0.3); return; }
  const path=[[x,z,4.5],[SX-0.6,STAIR.z0-0.2,4.5],[SX-0.6,STAIR.z1,2.9],[SX-6,GEO.hillZ+2.8,3]]; const p=along(path,t-tRun);
  if(p.moving) put(ch,runPose((t-tRun)*9,{ stairs:p.seg===1 }),p.x,groundY(p.x,p.z),p.z,p.ry); else put(ch,P.shock,p.x,groundY(p.x,p.z),p.z,Math.PI); }

// ---------- Abschnitte ----------
export function filmFrame(S,t){ T=t; if(!TL) return; const s=SS;
  if(t<s[2]) return intro(S,t);
  if(t<s[5]) return story(S,t);
  if(t<s[9]) return opt1(S,t);
  if(t<s[13]) return opt2(S,t);
  return opt3(S,t); }

function intro(S,t){ const W=S.world; const s=SS; base(S,t,{ wl:-2.6, siren:true });
  const tW=w(1,'wie'); const zf=L(-40,-30,seg(t,0,s[2])); sea(S,{ wl:-2.6, zf, amp:1 });
  heroAt(S,HP.shockBig,HS[0],HS[1],Math.PI);
  crowd(S,t,{ startTe:1.5+t*0.8 }); cafeOwner(S,t,{ tReact:-1, tRun:-1 });
  W.fx.lipSpray(W.wave.lipPts,t,{ near:[0,0,-40], maxd:60 }); W.fx.foamLine(-60,60,zf+9,()=>-2.4,t,{ size:1.2 }); W.fx.flushBlobs();
  W.lights.focus(HS[0],1,HS[1]-8,36);
  // Hook: Bild 1 = Welle in Aktion (Gesicht + Lippe), Reißschwenk und Flug zum Helden, Kreisfahrt bei "Wie überlebst du?"
  const t1=Math.min(1.2,w(0,'welle')+0.25); const hx=HS[0], hz=HS[1];
  if(t<t1){ const k=eio(seg(t,0,t1));
    shot(S,Q3([hx+4,5.5,zf+26],[hx+2,4,hz-14],[hx-1.4,1.75,hz-3.0],k),Q3([hx-2,10,zf+10],[hx-6,4,hz-30],[hx,1.55,hz],k),L(58,46,k),{ shake:0.025*(1-k), roll:L(-14,0,k) }); return; }
  if(t<tW){ const k=eo(seg(t,t1,tW)); shot(S,L3([hx-1.4,1.75,hz-3.0],[hx-1.7,1.5,hz-2.2],k),[hx,1.55,hz],L(46,44,k),{ shake:0.012 }); return; }
  const k=eo(seg(t,tW,s[2])); const a=L(-1.75,-0.55,k); const r=3.1;   // a: Winkel um die Figur (0 = landseitig hinter ihm, -PI/2 = links)
  shot(S,[hx+Math.sin(a)*r,L(0.9,0.7,k),hz+Math.cos(a)*r],[hx,L(1.8,2.6,k),hz-2.5],L(54,62,k),{ shake:0.01 }); }

function story(S,t){ const W=S.world; const s=SS;
  const tAls=w(2,'als'), tSir=w(2,'sirene'), tHor=s[3], tWel=w(3,'welle'), tAlle=s[4], tTr=w(4,'treppe'), tKu=w(4,'küste');
  const wl=-2.6*sm(seg(t,s[2]+0.05,s[2]+1.9)); base(S,t,{ wl, siren:t>tSir-0.1 });
  const zf=L(-120,-95,seg(t,tHor,s[5]+3)); const amp=t<tHor?0:L(0.15,0.95,sm(seg(t,tHor,tWel+1.0)));
  sea(S,{ wl, zf:t<tHor? null : zf, amp });
  { const f=W.seabed.fish; f.visible=t>tAls+0.8; const fx=HS[0]-1.5, fz=-10; f.position.set(fx,beachY(fz)+0.12+Math.abs(Math.sin(t*9))*0.18,fz); f.rotation.set(Math.sin(t*14)*0.4,t*2,Math.PI/2+Math.sin(t*11)*0.3); f.userData.tail.rotation.y=Math.sin(t*25)*0.6; }
  crowd(S,t,{ tRun:tSir+0.7, tReact:tSir+0.2 }); cafeOwner(S,t,{ tReact:tSir+0.3, tRun:tHor+0.8 });
  let hp=HP.relax; if(t>tAls+0.6) hp=HP.puzzled; if(t>tSir+0.2) hp=HP.lookAround; if(t>tHor+0.2) hp=lerpPose(HP.lookAround,HP.shockBig,sm(seg(t,tWel-0.3,tWel+0.3)));
  heroAt(S,hp,HS[0],HS[1],Math.PI);
  W.lights.focus(HS[0]+3,1,HS[1]+2,30);
  if(t<tSir){ const k=eio(seg(t,s[2],tSir-0.05)); W.lights.focus(HS[0],0,-6,28);   // vom zurückweichenden Wasser (Fisch zappelt) zum Helden
    shot(S,Q3([HS[0]+1.2,3.2,-9],[HS[0]+1.5,2.6,-3],[HS[0]-1.5,1.75,HS[1]-2.7],k),Q3([HS[0]-1.5,-0.6,-28],[HS[0]-0.5,1.3,-3],[HS[0],1.6,HS[1]],k),L(50,44,k),{ shake:0.006 }); return; }
  if(t<tHor){ const k=eo(seg(t,tSir,tHor)); const [sx,sz]=GEO.siren; SHK=0.03*jolt(t,tSir+0.15,0.8); W.lights.focus(sx,4,sz,16);
    shot(S,L3([sx-4.5,4.2,sz-6.5],[sx-2.2,5.6,sz-3.4],k),[sx,6.1,sz],L(44,36,k),{ shake:0.006 }); return; }
  const tRie=w(3,'riesige');
  if(t>=tRie-0.05&&t<tWel+0.9){ const k=eo(seg(t,tRie-0.05,tWel+0.9)); W.lights.focus(HS[0],0,-20,30); SHK=0.012*k;   // tief über dem trockenen Meeresboden: Welle wächst
    shot(S,L3([HS[0]-3,0.4,-14],[HS[0]-3,0.6,-17],k),[HS[0]-6,L(4,7,k),-100],L(34,30,k),{ shake:0.006 }); return; }
  if(t<tWel+0.9){ const k=eo(seg(t,tHor,tRie)); W.lights.focus(HS[0],1,HS[1],20);   // über die Schulter: Welle am Horizont
    shot(S,L3([HS[0]+0.7,2.15,HS[1]+3.4],[HS[0]+0.55,2.05,HS[1]+2.8],k),[HS[0]-0.4,L(3,6.5,k),-100],L(42,32,k),{ shake:0.006 }); return; }
  if(t<tAlle){ const k=eio(seg(t,tWel+0.9,tAlle)); W.lights.focus(0,1,8,26);
    shot(S,L3([-3,2.2,-2],[-2,2.6,-1],k),Q3([-6,5,-60],[-12,3,-10],[-6,1.6,10],k),44,{ shake:0.006 }); return; }
  if(t<tKu){ const k=eo(seg(t,tAlle,tKu)); W.lights.focus(SX,4,18,22);
    shot(S,L3([SX-9,8,15],[SX-8,10,21],k),L3([SX,2.2,13],[SX,6,27],k),50,{ shake:0.006 }); return; }
  const k=eio(seg(t,tKu,s[5])); W.lights.focus(HS[0],1,HS[1],20);
  shot(S,Q3([SX-5,7,14],[HS[0]+5,3,HS[1]-6],[HS[0]-0.4,1.65,HS[1]-1.7],k),Q3([SX,3,16],[HS[0],2,HS[1]],[HS[0],1.62,HS[1]],k),L(48,40,k),{ shake:0.008 }); }

function opt1(S,t){ const W=S.world; const s=SS;
  const tGrab=w(5,'schnappst'), tEin=w(5,'einhorn'), tFilm=w(5,'filmst'), tWind=s[6], tReiss=w(6,'reißt'), tDann=s[7], tEh=s[8], tUnter=w(8,'unter');
  const tHit=tEh-0.15; const zfAt=tt=>tt<tHit? -9-14*(tHit-tt) : Math.min(19,-9+20*(tt-tHit));
  const zf=zfAt(t); base(S,t,{ wl:-2.6, siren:true }); sea(S,{ wl:-2.6, zf, amp:t<tHit? ampAt(zf) : ampAt(zf)*Math.max(0,1-(t-tHit)/0.45), flood:t>tHit?1:0, hb:t>tHit? 3.4:3.2 });
  crowd(S,t,{ startTe:6+(t-s[5]) }); cafeOwner(S,t,{ tReact:-1, tRun:s[5]-6 }); floatAll(S,t,zfAt);
  W.fx.lipSpray(W.wave.lipPts,t,{ near:[HS[0],0,zf], maxd:50 });
  const ry=Math.PI; const u=W.props.unicorn; const hp0=[GEO.unicorn[0]-0.2,GEO.unicorn[1]+0.2];
  if(t<tEin+0.4){ const k=seg(t,tGrab-0.1,tEin+0.4); const pose=k<0.5? lerpPose(HP.lookAround,HP.bendGrab,sm(k*2)) : lerpPose(HP.bendGrab,HP.holdRing,sm(k*2-1));
    const m=sm(seg(t,s[5],tGrab+0.3)); heroAt(S,pose,L(HS[0],hp0[0],m),L(HS[1],hp0[1],m),ry);
    if(k>0.45){ const p=bonePos(H(),'middleBody'); const kk=sm((k-0.45)/0.4); u.position.set(L(GEO.unicorn[0],p.x,kk),L(beachY(GEO.unicorn[1])+0.17,p.y-0.12,kk),L(GEO.unicorn[1],p.z,kk)); u.rotation.set(0,L(0.6,ry+Math.PI,kk),0); } }
  else if(t<tReiss){ heroAt(S,t<tFilm? HP.holdRing : HP.filmUp,hp0[0],hp0[1],ry); ringOnHero(S,ry); if(t>tFilm-0.2){ holdPhone(S,H()); S.phone.userData.live=true; } }
  else if(t<tHit){ heroAt(S,t>tDann? HP.ringBrace : lerpPose(HP.filmUp,HP.reach,sm(seg(t,tReiss,tReiss+0.4))),hp0[0],hp0[1],ry+(t>tDann?0:sm(seg(t,tReiss,tReiss+0.6))*0.4)); ringOnHero(S,ry); }
  let php=null; if(t>=tReiss && t<tDann){ const k=t-tReiss; php=[hp0[0]-0.25+k*0.9,2.05+k*1.6-0.25*k*k,hp0[1]-0.45+k*2.4];
    const ph=S.phone; ph.visible=true; ph.position.set(...php); ph.rotation.set(k*3.1,k*4.3,k*2.2); W.fx.sandFly([hp0[0],groundY(...hp0),hp0[1]-1],t,Math.PI,{ str:0.8 }); }
  if(t>=tHit){ const dt=t-tHit; const ux=hp0[0]+Math.sin(dt*0.7)*0.6, uz=hp0[1]+Math.min(dt*1.4,6); u.position.set(ux,WH(S,ux,uz)+0.08,uz); u.rotation.set(0.15*Math.sin(dt*3),dt*0.6,0.2*Math.sin(dt*2.3)); }
  W.fx.foamLine(-50,50,zf+9,x=>WH(S,x,zf+9),t,{ size:1.3 });
  if(t>=tHit&&t<tHit+1.5) W.fx.splash([hp0[0],groundY(...hp0)+1,hp0[1]],t-tHit,{ size:1.0, n:150 });
  W.lights.focus(hp0[0],1,hp0[1],18);
  if(t<tEin+0.4){ const k=eo(seg(t,s[5],tEin+0.4)); W.fx.flushBlobs(); shot(S,L3([hp0[0]+3.6,1.3,hp0[1]-2.6],[hp0[0]+2.2,1.0,hp0[1]-1.9],k),[hp0[0],0.9,hp0[1]],46,{ shake:0.006 }); return; }
  if(t<tFilm-0.1){ const k=eo(seg(t,tEin+0.4,tFilm-0.1)); W.fx.flushBlobs(); shot(S,L3([hp0[0]-2.4,1.3,hp0[1]-2.8],[hp0[0]-1.6,1.5,hp0[1]-2.1],k),[hp0[0],1.25,hp0[1]],44,{ shake:0.006 }); return; }
  if(t<tReiss){ W.fx.flushBlobs(); holdPhone(S,H()); S.phone.userData.live=true; renderPhone(S); const ph=S.phone.position; const k=eio(seg(t,tFilm-0.1,tReiss-0.1));
    const back=bonePos(H(),'head').add(new THREE.Vector3(0.22,0.16,0.55)); const nrm=new THREE.Vector3(0,0,1).applyQuaternion(S.phone.quaternion); const end=ph.clone().addScaledVector(nrm,0.24).add(new THREE.Vector3(0,0.015,0));
    shot(S,L3(back.toArray(),end.toArray(),k),[ph.x,ph.y,ph.z],L(46,36,k),{ shake:0.003 }); return; }
  if(t<tDann){ W.fx.flushBlobs(); const k=seg(t,tWind,tDann); SHK=0.02*jolt(t,tReiss,0.6);
    shot(S,[hp0[0]+2.9,1.5+0.4*k,hp0[1]-1.6+0.8*k],[hp0[0]+0.2,1.9+0.5*k,hp0[1]+0.3],50,{ shake:0.006 }); return; }
  if(t<tHit){ const k=eo(seg(t,tDann,tHit)); SHK=0.02+0.03*k; W.fx.flushBlobs();
    shot(S,L3([hp0[0]+1.4,0.6,hp0[1]+3.2],[hp0[0]+1.0,0.45,hp0[1]+2.4],k),[hp0[0]-1,L(6,10,k),hp0[1]-14],L(56,64,k),{ shake:0.01, roll:-6*k }); return; }
  if(t<tUnter-0.1){ const k=eo(seg(t,tHit,tUnter)); SHK=0.03*jolt(t,tHit,0.8); W.fx.flushBlobs(); const up=u.position;
    shot(S,[up.x+1.3,up.y+2.6+0.3*k,up.z+2.6-k*0.5],[up.x,up.y+0.2,up.z-0.3],48,{ shake:0.012 }); return; }
  // unter Wasser
  under(S); W.wave.m.visible=false; const dt=t-tUnter; const hx=hp0[0], hz=hp0[1]+3; const surf=WH(S,hx,hz); const gy=groundY(hx,hz);
  const ch=put(H(),flail(t),hx,0,hz,ry+0.3*Math.sin(t)); ch.holder.position.y=L(surf-1.6,gy+0.25,eo(dt/1.6)); ch.holder.rotation.z=0.4*Math.sin(t*1.3); ch.holder.updateMatrixWorld(true);
  u.position.set(hx+0.4,surf+0.05,hz-0.3); const hd=bonePos(H(),'head'); W.fx.bubbles([hd.x,hd.y,hd.z+0.1],t,{ r:0.35, h:Math.max(0.5,surf-hd.y) }); W.fx.flushBlobs();
  shot(S,[hx+1.6,gy+0.6,hz-2.6],[hx,L(surf-0.6,gy+1.4,0.5),hz],60,{ shake:0.012 }); }

function opt2(S,t){ const W=S.world; const s=SS;
  const tGr=w(9,'gräbst'), tBrett=s[10], tOeff=w(10,'öffnung'), tKommt=w(11,'kommt'), tBricht=w(11,'bricht'), tLoch=s[12], tVoll=w(12,'voll');
  const tHit=tKommt+0.1; const zfAt=tt=>tt<tHit? -1-14*(tHit-tt) : Math.min(19,-1+14*(tt-tHit));
  const zf=zfAt(t); base(S,t,{ wl:-2.6, siren:true }); const hbOpt2=t<tHit? 3.2 : L(beachY(GEO.hole[1])-0.03,3.3,sm(seg(t,tVoll+0.5,tVoll+1.8)));
  sea(S,{ wl:-2.6, zf, amp:t<tHit? ampAt(zf):0, flood:t>tHit?1:0, hb:hbOpt2 });
  W.sea.st.hole=t>tHit? GEO.hole : null; W.sea.update();
  { const m=W.sea.m.material; const tr=t>tLoch-0.1; m.transparent=tr; m.opacity=tr?0.62:1; m.depthWrite=!tr; }
  crowd(S,t,{ startTe:8+(t-s[9]) }); cafeOwner(S,t,{ tReact:-1, tRun:s[9]-8 }); floatAll(S,t,zfAt);
  W.fx.lipSpray(W.wave.lipPts,t,{ near:[GEO.hole[0],0,zf], maxd:45 });
  const [hx,hz]=GEO.hole; const hy=beachY(hz); const pl=W.props.plank; const sh=W.props.shovel;
  W.beach.setHole(0.9*sm(seg(t,tGr,tBrett-0.3)));
  if(t<tGr){ const k=seg(t,s[9],tGr); heroAt(S,k<0.3? lerpPose(HP.lookAround,HP.bendGrab,sm(k/0.3)) : lerpPose(HP.bendGrab,digPose((t-s[9])*4),sm((k-0.3)/0.25)),hx+0.4,hz-1.0,0.2); if(k>0.27) holdShovel(S,H()); }
  else if(t<tBrett){ heroAt(S,digPose((t-tGr)*13),hx+0.4,hz-1.0,0.2); holdShovel(S,H()); W.fx.sandFly([hx+0.2,hy+0.1,hz-0.2],t,Math.PI+0.6,{ str:1 }); }
  else { sh.position.set(hx+1.6,hy+0.05,hz-1.4); sh.rotation.set(Math.PI/2,0,1.2); put(H(),t>tKommt?HP.lieShock:HP.lieHold,hx,hy-0.84,hz,Math.PI/2); }
  const plY=hy+0.04; const kp=sm(seg(t,tBrett+0.2,tOeff+0.3));
  if(t>=tBrett){ pl.position.set(L(GEO.plank[0],hx,kp),L(beachY(GEO.plank[1])+0.05,plY+0.03,kp),L(GEO.plank[1],hz,kp)); pl.rotation.set(0,L(0.25,0,kp),0);
    const kb=sm(seg(t,tBricht-0.25,tBricht+0.35)), bend=0.12*sm(seg(t,tKommt,tBricht-0.25)); const slide=sm(seg(t,tBricht+0.3,tLoch+0.4)); const lift=t>tHit? Math.max(0,WH(S,hx,hz)-plY):0;
    pl.userData.halves.forEach((h,i)=>{ const sg=i? 1:-1; const th=bend+kb*0.9; const Lh=1.25;
      h.rotation.set(0,0,sg*th*(1-slide*0.7)); h.position.set(sg*Lh*(1-Math.cos(th))+sg*slide*1.1,-Lh*Math.sin(th)*(1-slide)+lift*slide,0); }); }
  if(t>tHit){ W.fx.foamLine(-40,40,zf+9,x=>WH(S,x,zf+9),t,{ size:0.7 }); if(t<tHit+1.8) W.fx.splash([hx,hy+0.4,hz-1.6],t-tHit,{ size:0.5, n:120, up:0.7 }); }
  if(t>tLoch-0.2){ const hd=bonePos(H(),'head'); W.fx.bubbles([hd.x,hd.y,hd.z],t,{ r:0.25, h:1.2, str:sm(seg(t,tLoch,tVoll)) }); }
  W.lights.focus(hx,0,hz,14);
  if(t<tGr){ const k=eo(seg(t,s[9],tGr)); W.fx.flushBlobs(); shot(S,L3([hx+3.2,1.4,hz-3.2],[hx+2.4,1.2,hz-2.6],k),[hx+0.4,0.7,hz-0.9],46,{ shake:0.006 }); return; }
  if(t<tBrett){ const k=seg(t,tGr,tBrett); W.fx.flushBlobs(); const a=-0.4+k*1.1; shot(S,[hx+Math.sin(a)*3.4,1.0+0.5*k,hz-1.0-Math.cos(a)*3.4],[hx,hy+0.2-0.3*k,hz],48,{ shake:0.008 }); return; }
  if(t<tOeff+0.5){ const k=eo(seg(t,tBrett,tOeff+0.5)); W.fx.flushBlobs(); shot(S,L3([hx-2.2,2.4,hz-2.2],[hx-1.2,2.8,hz-1.4],k),[hx,hy-0.3,hz],48,{ shake:0.006 }); return; }
  if(t<s[11]){ const k=eo(seg(t,tOeff+0.5,s[11])); W.fx.flushBlobs(); shot(S,[hx+0.02,L(4.2,3.2,k),hz-0.25],[hx,hy,hz],44,{ shake:0.004, roll:L(0,25,k) }); return; }
  if(t<tHit+0.15){ const k=eo(seg(t,s[11],tHit+0.15)); SHK=0.02*k; W.fx.flushBlobs(); shot(S,[hx+1.8,hy+0.7,hz+7.5],[hx-0.5,L(5,7.5,k),hz-14],L(66,72,k),{ shake:0.01 }); return; }
  if(t<tLoch){ SHK=0.035*jolt(t,tHit,0.7)+0.03*jolt(t,tBricht,0.6); W.fx.flushBlobs(); const k=eo(seg(t,tHit,tLoch)); shot(S,L3([hx+2.2,1.5,hz-1.8],[hx+1.8,1.9,hz-1.4],k),[hx,hy,hz],46,{ shake:0.01 }); return; }
  W.fx.flushBlobs(); const k=eo(seg(t,tLoch,s[13])); shot(S,[hx+0.3,L(2.3,3.0,k),hz-0.9],[hx,hy-0.7,hz],50,{ shake:0.008 }); }

function opt3(S,t){ const W=S.world; const s=SS;
  const tDr=w(13,'drängelst'), tTre=w(13,'treppe'), tHue=w(13,'hügel'), tDie=s[14], tStr=w(14,'strand'), tDoch=w(14,'doch'), tUnv=w(14,'unversehrt'), tFol=s[15];
  const tHit=tDie-0.2; const zfAt=tt=>tt<tHit? -4-16*(tHit-tt) : Math.min(19.5,-4+9.5*(tt-tHit));
  const zf=zfAt(t); const recede=sm(seg(t,tFol-0.3,tFol+2.2));
  base(S,t,{ wl:-2.6, siren:t<tFol }); sea(S,{ wl:-2.6+recede*1.5, zf, amp:ampAt(zf)*(1-recede*0.7), flood:t>tHit?1:0, hb:3.5-recede*1.2 });
  W.fx.lipSpray(W.wave.lipPts,t,{ near:[0,0,zf], maxd:70 });
  crowd(S,t,{ startTe:2.6+(t-s[13])*0.75 }); cafeOwner(S,t,{ tReact:-1, tRun:s[13]-2.5 }); floatAll(S,t,zfAt);
  const hp=[[HS[0],HS[1],5.6],[SX-0.3,9.4,6.2],[SX+0.6,STAIR.bz1+0.2,3.2],[SX-0.5,STAIR.z0,6],[SX+0.4,STAIR.z0+5,3.6],[SX-0.7,STAIR.z0+10,3.6],[SX,STAIR.z1,3.6],[SX+0.2,GEO.hillZ+1.2,3]];
  const tRun=tDr-0.1; let pd=0; for(let k=1;k<hp.length;k++) pd+=Math.hypot(hp[k][0]-hp[k-1][0],hp[k][1]-hp[k-1][1])/hp[k][2]; const sp3=pd/Math.max(1,tHue+0.3-tRun); const p=along(hp,Math.max(0,t-tRun)*sp3); const top=[SX+0.2,GEO.hillZ+1.2];
  let hx=p.x, hz=p.z;
  if(t<tRun) heroAt(S,HP.lookAround,HS[0],HS[1],Math.PI);
  else if(p.moving){ heroAt(S,runPose((t-tRun)*10*Math.min(1.4,sp3),{ stairs:p.seg>=1&&p.seg!==2 }),hx,hz,p.ry+0.25*Math.sin(t*3)); }
  else { let pose=lerpPose(P.stand,HP.lookDown,sm(seg(t,tHue,tHue+0.6))); if(t>tStr+0.6) pose=HP.shockBig; if(t>tDoch) pose=lerpPose(HP.wetShake,HP.lookDown,sm(seg(t,tDoch,tUnv)));
    if(t>tFol) pose=lerpPose(HP.lookDown,P.shrug,sm(seg(t,tFol+0.6,tFol+1.3)));
    const ry=t<tFol+0.4? Math.PI : L(Math.PI,0.35,sm(seg(t,tFol+0.4,tFol+1.1)));
    heroAt(S,pose,top[0],top[1],ry); hx=top[0]; hz=top[1]; }
  const tSpl=tStr+0.4; const wet=sm(seg(t,tSpl+0.4,tSpl+1.0)); H().setWet(wet);
  if(t>tSpl&&t<tSpl+3.4) W.fx.splash([SX,GEO.promY+1,GEO.promZ1-1],t-tSpl,{ size:1.5, n:300, up:1.9, spread:0.7, dir:[0,0,0.5] });
  if(t>tSpl) W.fx.splash([-6,GEO.promY+1,GEO.beachEnd+1],t-tSpl+0.3,{ size:1.2, n:160, up:1.2 });
  const zl=Math.min(zf+9,GEO.promZ1-0.5); W.fx.foamLine(-60,60,zl,x=>WH(S,x,zl),t,{ size:1.4, n:170 });
  if(wet>0.5){ const c=bonePos(H(),'middleBody'); W.fx.drips([c.x,groundY(c.x,c.z),c.z],t,{ h:1.6, str:1 }); }
  W.fx.flushBlobs();
  if(t<tRun || (p.moving&&p.seg===0)){ W.lights.focus(hx,1,hz,18); const d=4.4; const gy=groundY(hx,hz); const ry=p.moving?p.ry:Math.PI;
    shot(S,[hx+Math.sin(ry)*d,gy+1.9,hz+Math.cos(ry)*d+2.2],[hx,gy+1.2,hz],48,{ shake:0.012 }); return; }
  if(t<tHue+0.5 && p.moving){ W.lights.focus(hx,groundY(hx,hz),hz+3,18); const gy=groundY(hx,hz); const cx=SX+GEO.stairW/2+2.6, cz=hz+3.2; const cy=Math.max(gy+3.0,groundY(cx,cz)+1.8);
    shot(S,[cx,cy,cz],[hx,gy+1.0,hz],52,{ shake:0.012 }); return; }
  if(t<tStr+0.5){ const k=eo(seg(t,tHue+0.5,tStr+0.5)); W.lights.focus(0,1,6,40); SHK=0.03*jolt(t,tHit,1.0);
    shot(S,L3([top[0]+1.6,GEO.hillY+2.3,top[1]+3.2],[top[0]+1.2,GEO.hillY+2.6,top[1]+2.4],k),[L(0,-4,k),2,L(-2,4,k)],50,{ shake:0.01 }); return; }
  if(t<tDoch){ const k=eio(seg(t,tStr+0.5,tDoch)); W.lights.focus(-4,1,16,34); SHK=0.035*jolt(t,tSpl+0.2,0.8);
    shot(S,Q3([top[0]+1.4,GEO.hillY+2.2,top[1]+1.4],[top[0]-1,GEO.hillY+1.6,top[1]-3],[top[0]-6,GEO.hillY-2.5,top[1]-12],k),Q3([top[0],GEO.hillY+1.4,top[1]-4],[-2,2,14],[-7,2.0,16],k),50,{ shake:0.01 }); return; }
  if(t<tFol){ const k=eo(seg(t,tDoch,tFol)); W.lights.focus(top[0],GEO.hillY,top[1]-6,22);   // oben, nass, Strand unten im Hintergrund
    shot(S,L3([top[0]+2.2,GEO.hillY+1.9,top[1]+1.6],[top[0]+1.8,GEO.hillY+1.8,top[1]+1.2],k),[top[0]-1.2,GEO.hillY+0.6,top[1]-5],46,{ shake:0.006 }); return; }
  // Schluss: schaut hinunter, dreht sich zur Kamera; im Hintergrund zieht sich die Welle zurück
  const k=eo(seg(t,tFol,tFol+2.5)); W.lights.focus(top[0],GEO.hillY,top[1]-4,20);
  shot(S,L3([top[0]-0.9,GEO.hillY+2.1,top[1]+3.2],[top[0]-0.6,GEO.hillY+1.9,top[1]+2.5],k),[top[0]+0.15,GEO.hillY+1.75,top[1]-2.0],L(50,46,k),{ shake:0.005 }); }
