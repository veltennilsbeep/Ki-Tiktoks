import * as THREE from 'three';
import { place, lerpPose, toLie } from './chars.js';
import { attachToHand } from './props.js';
import { P, cabinLight, cam, setup, hero, phoneInHand } from './shots.js';
import { HALL, CAB } from './world.js';

// Der ganze Film als Funktion der Zeit. Alle Schnitte/Aktionen hängen an der echten (geschnittenen) Sprachaufnahme.
let TL=null, SS=[], WD=[];
export function setTimeline(tl){ TL=tl; SS=tl.sentences.map(s=>s.s); WD=tl.words; }
const S_=i=>SS[i];
// Startzeit des ersten Wortes in Satz i, das mit prefix beginnt (bzw. Ende mit end=true)
function W(i,prefix,end=false){ const s=TL.sentences[i]; for(const w of WD){ if(w.s>=s.s-1e-3 && w.e<=s.e+1e-3 && w.w.startsWith(prefix)) return end?w.e:w.s; } throw new Error('Wort fehlt: '+i+' '+prefix); }

const cl=x=>Math.max(0,Math.min(1,x)), sm=t=>{t=cl(t);return t*t*(3-2*t);}, eo=t=>{t=cl(t);return 1-Math.pow(1-t,3);}, eio=t=>{t=cl(t);return t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;};
const seg=(t,a,b)=>cl((t-a)/(b-a)); const L=(a,b,k)=>a+(b-a)*k; const L3=(a,b,k)=>a.map((v,i)=>v+(b[i]-v)*k);
const V=(x,y,z)=>new THREE.Vector3(x,y,z);

// Handkamera / Erschütterung (deterministisch)
let T=0;
function shot(S,pos,tgt,fov,{shake=0.006,roll=0}={}){
  const n=(f,p)=>Math.sin(T*f+p)*0.6+Math.sin(T*f*2.37+p*1.7)*0.4;
  const p=pos.map((v,i)=>v+n(3.1+i*0.7,i)*shake), g=tgt.map((v,i)=>v+n(4.1+i*0.5,3+i)*shake*1.3);
  cam(S,p,g,fov,roll+n(5.3,9)*shake*60); }
// Stoß-Hüllkurve: kurzer heftiger Ausschlag ab Zeit a
const jolt=(t,a,dur=0.6)=>{ const k=(t-a)/dur; return k<0||k>1?0:Math.exp(-k*4)*(1-k); };

// ---------- Anzeige: Etagen laufen nach unten ----------
function floors(t,t0,t1,from,to,accel=1.6){ const k=Math.pow(seg(t,t0,t1),accel); const f=L(from,to,k); const fl=Math.floor(f+1e-6);
  return { text:fl===0?'E':String(fl), next:fl-1<=0?'E':String(fl-1), frac:1-(f-fl) }; }
function disp(S,o){ S.cabin.display.userData.set({ next:null, frac:0, arrowOn:true, dir:'down', ...o }); }
function blink(t,hz=5){ return Math.sin(t*Math.PI*2*hz)>0; }
// LED-Flackern (deterministisch)
function flicker(t,amt=1){ const a=Math.sin(t*37.1)+Math.sin(t*23.7+1.3)+Math.sin(t*61.3+0.7); const off=a>1.6?0.15:a>1.2?0.5:1; return L(1,off,amt); }

// ---------- Funken an den Fangbremsen ----------
function sparks(S,t,t0,strength=1){ const sp=S.cabin.sparks, a=sp.geometry.attributes.position.array, N=a.length/3; sp.visible=true;
  const W=(CAB.x1-CAB.x0)/2+0.27;
  for(let i=0;i<N;i++){ const side=i%2?1:-1, life=0.35+0.25*((i*0.618)%1), born=t0+((i*0.137)%1)*Math.max(0.05,t-t0+0.3)-0.3;
    let age=(t-born)%life; if(age<0) age+=life; const vx=side*(0.4+1.6*((i*0.311)%1)), vy=1.2+3.5*((i*0.713)%1), vz=-0.8+1.6*((i*0.457)%1);
    a[i*3]=side*W+vx*age; a[i*3+1]=(i%4<2?0.08:CAB.H+0.12)+vy*age-4.9*age*age; a[i*3+2]=-0.05+vz*age; }
  sp.geometry.attributes.position.needsUpdate=true; sp.material.opacity=strength; S.cabin.sparkLight.intensity=1.6*strength*(0.7+0.3*Math.sin(t*60)); }
function noSparks(S){ S.cabin.sparks.visible=false; S.cabin.sparkLight.intensity=0; }

// ---------- Figuren-Bausteine ----------
const HERO={ c:[0.12,0.1], ry:Math.PI };                      // Mitte, Blick Richtung Spiegel (Kamera vorne)
const PANEL={ p:[-0.5,0.1], ry:0 };                          // vor dem Bedienfeld
function hammer(t,base=P.hammer){ const k=0.5+0.5*Math.sin(t*Math.PI*2*3.2); const p=JSON.parse(JSON.stringify(base));
  p.aim.RupperArm=L3([0.05,-0.05,1],[0.05,0.25,1],k); p.aim.RlowerArm=L3([0.1,0.05,1],[0.1,0.45,0.9],k); return p; }
function breathe(p,t,k=1){ const o=JSON.parse(JSON.stringify(p)); o.rot=o.rot||{}; o.rot.Chest=[(o.rot.Chest?.[0]||0)+2*Math.sin(t*5)*k,(o.rot.Chest?.[1]||0),0]; return o; }
function lookAround(p,t,k=1){ const o=JSON.parse(JSON.stringify(p)); o.rot=o.rot||{}; const h=o.rot.head||[0,0,0]; o.rot.head=[h[0],h[1]+18*Math.sin(t*3.1)*k,h[2]]; return o; }
const STAND={ aim:{ LupperArm:[0.14,-1,0.02], RupperArm:[-0.14,-1,0.02], LlowerArm:[0.05,-1,0.15], RlowerArm:[-0.05,-1,0.15], LupperLeg:[0.06,-1,0], RupperLeg:[-0.06,-1,0], LlowerLeg:[0.02,-1,-0.02], RlowerLeg:[-0.02,-1,-0.02], Lfoot:[0.08,-0.35,1], Rfoot:[-0.08,-0.35,1] } };
const CROUCH_READY={ rot:{ head:[-25,0,0], middleBody:[18,0,0] }, aim:{ LupperArm:[0.35,-0.8,-0.3], RupperArm:[-0.35,-0.8,-0.3], LlowerArm:[0.1,-0.6,0.5], RlowerArm:[-0.1,-0.6,0.5], LupperLeg:[0.12,-0.6,0.8], RupperLeg:[-0.12,-0.6,0.8], LlowerLeg:[0.05,-1,-0.55], RlowerLeg:[-0.05,-1,-0.55], Lfoot:[0.08,-0.4,1], Rfoot:[-0.08,-0.4,1] } };
const WAIT={ rot:{ middleBody:[20,0,0], head:[-10,-15,0] }, aim:{ LupperArm:[0.4,-0.6,0.6], RupperArm:[-0.4,-0.6,0.6], LlowerArm:[-0.2,-0.4,0.9], RlowerArm:[0.2,-0.4,0.9], LupperLeg:[0.3,-0.15,1], RupperLeg:[-0.3,-0.15,1], LlowerLeg:[0.08,-1,-0.75], RlowerLeg:[-0.08,-1,-0.75], Lfoot:[0.1,-0.5,1], Rfoot:[-0.1,-0.5,1] } };
const KNEEL_HELP={ rot:{ middleBody:[40,0,0], Chest:[10,0,0], head:[-20,0,0] }, aim:{ RupperArm:[-0.1,-0.5,1], RlowerArm:[-0.05,-0.7,0.8], LupperArm:[0.3,-0.9,0.3], LlowerArm:[0.1,-1,0.3], LupperLeg:[0.12,-1,0.05], RupperLeg:[-0.12,-0.2,1], LlowerLeg:[0.05,-0.08,-1], RlowerLeg:[-0.05,-1,0], Lfoot:[0,-0.25,-1], Rfoot:[-0.08,-0.35,1] } };

// ---------- Der Film ----------
export function filmFrame(S,time){ T=time; const t=time;
  setup(S); noSparks(S); S.fade=0;
  const H=S.C.hero;
  // ===== EINSTIEG: Kabine stürzt im Schacht (Gefahr zuerst) =====
  if(t<S_(1)){ setup(S,{shaft:true}); cabinLight(S,'alarm',flicker(t,0.7)); S.scene.environmentIntensity=0.55; disp(S,{text:'9'});
    const yC=L(2,-30,Math.pow(seg(t,W(0,'stürzt')-0.2,S_(1)+0.4),1.3)); S.cabin.cab.position.y=yC;
    S.shaft.ropes.forEach((r,i)=>{ r.scale.y=40; r.position.y=yC+2.6+20; r.position.x=0.05+i*0.07+0.03*Math.sin(t*9+i); });
    hero(S,P.scared,0.12,0.1,Math.PI);
    const tA=W(0,'stürzt');
    if(t<tA){ const k=seg(t,0,tA); const y=L(7.5,-1.5,k*k); S.cabin.cab.position.y=y; S.shaft.ropes.forEach((r,i)=>{ r.position.y=y+22.6; });
      hero(S,P.scared,0.12,0.1,Math.PI); S.shaft.pl.position.set(-1.3,0.2,1.1); S.shaft.cool.position.set(1.2,y+3.2,-1.0);
      shot(S,[-1.5,-1.0,1.2],[0.1,L(5.5,1.4,k),0.0],62,{shake:0.025,roll:10}); }                     // Kabine rast an der Kamera vorbei nach unten
    else { const k=seg(t,tA,S_(1)); S.shaft.pl.position.set(1.4,yC+3.2,1.2); S.shaft.cool.position.set(-1.3,yC+2,-1.1); sparks(S,t,tA,0.7);
      shot(S,[1.5,yC+3.4,1.25],[0.1,yC+1.1,0.0],56,{shake:0.035,roll:-12}); }
    return; }
  // ===== "Wie überlebst du?" – rein in die Kabine, Kreisfahrt auf den Helden =====
  if(t<S_(2)){ cabinLight(S,'normal'); disp(S,{text:'12',dir:'up'}); hero(S,breathe(P.phone,t),...HERO.c,HERO.ry); phoneInHand(S);
    const k=eio(seg(t,S_(1),S_(2))); const a=L(-1.2,0.25,k), r=L(0.75,0.6,k);
    shot(S,[0.12+Math.sin(a)*r,L(1.95,1.62,k),0.1-Math.cos(a)*r],[0.12,L(1.45,1.55,k),0.1],L(58,40,k),{shake:0.003}); return; }
  // ===== Szene 1: Anzeige "12" -> Kamera fährt nach unten zu ihm =====
  if(t<S_(3)){ cabinLight(S,'normal'); disp(S,{text:'12',dir:'up'}); hero(S,breathe(P.phone,t),...HERO.c,HERO.ry); phoneInHand(S);
    const k=eio(seg(t,S_(2),S_(3)-0.05));
    shot(S,[L(0.1,0.02,k),L(1.86,1.52,k),L(-0.45,-0.62,k)],[L(0.15,0.1,k),L(2.16,1.22,k),L(0.69,0.4,k)],L(30,52,k),{shake:0.002}); return; }
  // ===== Szene 2a: "Plötzlich ruckelt die Kabine" =====
  const tR=W(3,'ruckelt');
  if(t<S_(4)){ const j=jolt(t,tR,0.7); cabinLight(S,t<tR?'normal':'alarm',t<tR?1:flicker(t,1)); disp(S,{text:'12',dir:t<tR?'up':'down',arrowOn:t<tR||blink(t)});
    const ks=sm(seg(t,tR,tR+0.35)); hero(S,lerpPose(P.phone,P.scared,ks),HERO.c[0],HERO.c[1]+0.04*j,HERO.ry,{dy:-0.03*j}); if(ks<0.5) phoneInHand(S);
    shot(S,[0.05,1.45,-0.55],[0.12,1.35,0.2],46,{shake:0.004+0.06*j}); return; }
  // ===== Szene 2b: Lichter flackern, schneller, Stockwerke ziehen vorbei =====
  if(t<S_(5)){ const t1=W(4,'der'), t2=W(4,'Stockwerke'), t3=W(4,'dir'); const fl=floors(t,S_(4),S_(5),12,8.2);
    cabinLight(S,'alarm',flicker(t,1)); disp(S,{...fl,arrowOn:blink(t)});
    hero(S,lookAround(breathe(P.scared,t,2),t,0.6),...HERO.c,HERO.ry);
    if(t<t1){ shot(S,[0.15,0.95,-0.35],[0.1,2.3,0.25],64,{shake:0.012}); }                                       // Untersicht: flackernde LED-Leisten
    else if(t<t2){ setup(S,{shaft:true}); cabinLight(S,'alarm',flicker(t,1)); S.scene.environmentIntensity=0.55; disp(S,{...fl,arrowOn:blink(t)});
      const k=seg(t,t1,t2); const yC=L(0,-12,k*k*0.6+k*0.4); S.cabin.cab.position.y=yC; S.shaft.ropes.forEach((r,i)=>{ r.scale.y=40; r.position.y=yC+2.6+20; });
      S.shaft.pl.position.set(-1.4,yC+3.2,1.2); S.shaft.cool.position.set(1.3,yC+2,-1.1);
      shot(S,[-1.5,yC+3.4,1.25],[-0.1,yC+1.1,0.0],56,{shake:0.03,roll:10}); }
    else if(t<t3){ const k=seg(t,t2,t3); shot(S,[L(0.12,0.14,k),L(1.82,1.9,k),L(-0.15,0.1,k)],[0.15,2.18,0.69],L(34,26,k),{shake:0.01}); }   // Anzeige
    else { const k=eo(seg(t,t3,S_(5))); shot(S,[0.08,1.6,L(-0.62,-0.5,k)],[0.12,1.5,0.2],L(46,38,k),{shake:0.012}); }   // Push-in aufs Gesicht
    return; }

  // ===== OPTION 1: Panik an den Knöpfen =====
  if(t<S_(9)){ const tH=W(5,'hämmerst'), tN=S_(6), tP=W(6,'passiert'), tG=W(7,'greifen'), tSt=W(8,'stoppt'), tU=W(8,'und'), tGe=W(8,'geschleudert');
    const fl=floors(t,S_(5),tSt,8.2,2.45,1.3);
    // Figur: zum Bedienfeld, hämmern, Stopp -> wird zu Boden geschleudert
    const fall=sm(seg(t,tSt+0.05,tU+0.25));
    const toPanel=sm(seg(t,S_(5),tH));
    if(t<tSt+0.05){ const x=L(HERO.c[0],PANEL.p[0],toPanel), z=L(HERO.c[1],PANEL.p[1],toPanel), ry=L(Math.PI,0.05,toPanel);
      const pose = t<tH ? lerpPose(P.scared,P.hammer,toPanel) : hammer(t); hero(S,pose,x,z,ry); }
    else { hero(S,toLie(P.hammer,P.dazed,fall),L(PANEL.p[0],-0.15,fall),L(PANEL.p[1],-0.05,fall),L(0.05,Math.PI*0.5,fall)); }
    const b=S.cabin.buttons; if(t>tH){ const q=(t-tH)*3.2; ['8','7','6','5'].forEach((n,i)=>{ const on=q>i*0.8; b[n].userData.lit(on?1:0); }); b[['8','7','6','5'][Math.floor(q)%4]].userData.press(0.5+0.5*Math.sin(t*Math.PI*2*3.2)); }
    const stopped=t>=tSt;
    if(!stopped){ cabinLight(S,'alarm',flicker(t,0.9)); disp(S,{...fl,arrowOn:blink(t)}); }
    else { cabinLight(S,'calm',flicker(t,0.35)); disp(S,{text:'3',next:'2',frac:0.45,arrowOn:false,dir:null}); }
    const j=jolt(t,tSt,0.8);
    if(t<tH){ shot(S,[0.5,1.5,-0.55],[-0.35,1.25,0.4],56,{shake:0.012}); }                                         // dreht sich zum Bedienfeld
    else if(t<tN){ const k=seg(t,tH,tN); shot(S,[L(-0.3,-0.33,k),1.48,L(0.25,0.3,k)],[-0.56,1.3,0.69],L(36,32,k),{shake:0.012,roll:-5}); }   // Hand + Knöpfe
    else if(t<tP){ shot(S,[0.14,1.86,0.0],[0.15,2.18,0.69],28,{shake:0.012}); }                                    // Anzeige zählt weiter
    else if(t<S_(7)){ const k=eo(seg(t,tP,S_(7))); shot(S,[L(-0.1,-0.2,k),1.62,L(0.45,0.5,k)],[-0.5,1.55,0.15],L(44,36,k),{shake:0.012}); }   // besorgtes Gesicht
    else if(t<tG){ setup(S,{shaft:true}); hero(S,hammer(t),...PANEL.p,0.05); cabinLight(S,'alarm',flicker(t,1)); S.scene.environmentIntensity=0.55; disp(S,{...fl,arrowOn:blink(t)});
      const k=seg(t,S_(7),tG); const yC=L(3,-3,k); S.cabin.cab.position.y=yC; S.shaft.ropes.forEach((r)=>{ r.scale.y=40; r.position.y=yC+22.6; });
      S.shaft.pl.position.set(0.8,1.0,0.6); S.shaft.cool.position.set(-0.6,-1,-0.6);
      S.shaft.pl.position.set(1.4,yC+2.6,1.2); S.shaft.cool.position.set(-1.3,yC+2,-1.1); shot(S,[1.5,yC+2.9,1.25],[0.3,yC+0.8,0.0],58,{shake:0.03,roll:-8}); }
    else if(t<tSt){ setup(S,{shaft:true}); hero(S,hammer(t),...PANEL.p,0.05); cabinLight(S,'alarm',flicker(t,1)); S.scene.environmentIntensity=0.5; disp(S,{...fl,arrowOn:blink(t)});   // Bremsen greifen: Funken
      const k=seg(t,tG,tSt); const yC=L(0.4,-0.1,eo(k)); S.cabin.cab.position.y=yC; S.shaft.ropes.forEach((r)=>{ r.scale.y=40; r.position.y=yC+22.6; });
      sparks(S,t,tG,1); S.shaft.pl.position.set(1.35,yC+1.4,1.0); S.shaft.cool.position.set(-1.3,yC+2,-1.1);
      shot(S,[1.5,yC+0.75,0.9],[0.98,yC+0.12,-0.05],50,{shake:0.025,roll:-6}); }
    else if(t<tGe){ shot(S,[0.62,1.8,-0.6],[-0.35,0.75,0.2],72,{shake:0.01+0.08*j}); }                              // Stopp, wird geschleudert
    else { const k=sm(seg(t,tGe,S_(9))); shot(S,[0.02,2.2,-0.12],[-0.1,0,0.02],L(64,58,k),{shake:0.004}); }       // von oben: benommen
    return; }

  // ===== OPTION 2: Sprung =====
  if(t<S_(12)){ const tSp=W(9,'springst'), tAu=W(9,'Aufprall'), tD=S_(10), tRi=W(10,'richtigen'), tSt=W(11,'stoppt'), tSu=W(11,'stürzt'), tBo=W(11,'Boden',true);
    const stopped=t>=tSt; const fl=floors(t,S_(9),tSt,8.2,3.45,1.2); const O2=[0.12,-0.22];
    if(!stopped){ cabinLight(S,'alarm',flicker(t,0.9)); disp(S,{...fl,arrowOn:blink(t)}); } else { cabinLight(S,'calm',flicker(t,0.3)); disp(S,{text:'4',next:'3',frac:0.5,arrowOn:false,dir:null}); }
    // Figur: Blick zur Anzeige -> in die Knie -> Sprung (Zeitlupe in der Luft) -> Aufprall
    const bend=sm(seg(t,tSp,tSp+0.35)), up=eo(seg(t,tAu-0.05,tAu+0.45));
    let pose, dy=0;
    const lookUp={ ...P.watch, rot:{ head:[-30,0,0] } };
    if(t<tSp) pose=lookAround(lookUp,t,0.15);
    else if(t<tAu) pose=lerpPose(lookUp,CROUCH_READY,bend);
    else if(t<tSt){ pose=lerpPose(CROUCH_READY,P.jump,up); dy=0.42*up+0.05*Math.sin((t-tAu)*2.2); }
    const fall=sm(seg(t,tSt,tSu+0.3));
    if(t<tSt) hero(S,pose,...O2,0,{dy});
    else hero(S,toLie(P.jump,P.out,fall),L(O2[0],0.0,fall),L(O2[1],0.05,fall),L(0,Math.PI*0.35,fall),{dy:0.4*(1-fall)});
    const j=jolt(t,tSt,0.8);
    if(t<tSp){ const k=seg(t,S_(9),tSp); shot(S,[L(0.4,0.35,k),1.75,-0.62],[0.15,1.95,0.69],L(52,46,k),{shake:0.01}); }            // über die Schulter zur Anzeige
    else if(t<tAu+0.6){ const k=seg(t,tSp,tAu+0.6); shot(S,[-0.68,L(1.0,1.35,k),-0.62],[0.15,L(1.0,1.45,k),0.25],76,{shake:0.01,roll:-3}); }   // in die Knie + Sprung, Kamera folgt
    else if(t<tRi){ const k=seg(t,tAu+0.6,tRi); shot(S,[L(0.3,0.25,k),1.85,L(0.5,0.45,k)],[0.12,1.95,-0.22],50,{shake:0.008}); }      // in der Luft, Gesicht
    else if(t<tSt){ shot(S,[0.35,1.8,0.3],[0.15,2.18,0.69],34,{shake:0.012}); }                                  // Anzeige rast
    else if(t<tBo){ shot(S,[-0.62,1.7,0.6],[0.1,0.7,-0.2],74,{shake:0.01+0.09*j}); }                                // Aufprall
    else { const k=eio(seg(t,tBo,S_(12))); shot(S,[L(0.12,0.05,k),L(1.95,2.15,k),L(0.2,-0.1,k)],[L(0.15,0.0,k),L(2.18,0.1,k),L(0.69,0.0,k)],L(32,60,k),{shake:0.002}); }  // Anzeige -> runter auf ihn
    return; }

  // ===== OPTION 3: Notruf, Schutzhaltung, stecken bleiben, Rettung =====
  if(t<S_(17)){ const tNk=W(12,'Notrufknopf'), tRu=W(12,'rufst'), tHo=W(13,'Hocke'), tR2=W(14,'ruckelt'), tBl=W(14,'bleibt'), tKa=S_(15), tWe=S_(16), tRk=W(16,'Rettungskräfte');
    const stopped=t>=tBl; const fl=floors(t,S_(12),tBl,8.2,4.0,1.0);
    if(!stopped){ cabinLight(S,'alarm',flicker(t,0.8)); disp(S,{...fl,arrowOn:blink(t)}); }
    else { const calm=sm(seg(t,tBl,tBl+0.8)); cabinLight(S,calm>0.5?'calm':'alarm',calm>0.5?1:flicker(t,0.6)); disp(S,{text:'4',arrowOn:t<tBl+1.2?blink(t,3):false,on:t<tKa?(blink(t,1.5)?1:0.25):1,dir:t<tBl+1.2?'down':null}); }
    const b=S.cabin.buttons; const pressed=t>tNk-0.05; if(pressed){ b.NOTRUF.userData.lit(1); b.NOTRUF.userData.press(t<tNk+0.3?1:0); S.cabin.mic.material.emissiveIntensity=t>tRu-0.1&&t<S_(13)+0.4?(blink(t,2)?3:0.6):1.2; }
    // Figur
    const toP=sm(seg(t,S_(12),tNk-0.05)), cov=sm(seg(t,S_(13),tHo+0.1)), calmDown=sm(seg(t,tKa,tKa+1.0));
    let pose;
    if(t<S_(13)) pose=t<tNk-0.05?lerpPose(P.scared,P.talk,toP):breathe(P.talk,t,1.5);
    else if(t<tKa) pose=lerpPose(P.talk,P.cover,cov);
    else pose=lerpPose(P.cover,WAIT,calmDown);
    const x=t<S_(13)?L(HERO.c[0],-0.52,toP):L(-0.52,0.15,cov), z=t<S_(13)?L(HERO.c[1],0.14,toP):L(0.14,-0.25,cov), ry=t<S_(13)?L(Math.PI,0,toP):L(0,0.4,cov);
    const j=jolt(t,tR2,0.7); hero(S,pose,x,z+0.03*j,ry);
    // Rettung: Türen werden von außen aufgezogen, Flur (höher) mit Abendsonne, Sanitäter kniet an der Kante
    const open=sm(seg(t,tRk,tRk+0.9));
    if(t>=tWe){ setup(S,{hall:true,doors:open}); S.lights.hemi.visible=true; cabinLight(S,'calm'); disp(S,{text:'4',arrowOn:false,dir:null});
      hero(S,lerpPose(WAIT,{...STAND,rot:{head:[-25,0,0]}},sm(seg(t,tRk+0.4,tRk+1.2))),0.15,-0.2,0.15);
      const m=S.C.m1; m.holder.visible=open>0.3; place(m,KNEEL_HELP,0.15,1.35,Math.PI); m.holder.position.y+=HALL.y; m.holder.updateMatrixWorld(true);
      const m2=S.C.m2; m2.holder.visible=open>0.3; place(m2,{...STAND,rot:{head:[20,0,0]}},0.95,1.6,Math.PI*1.1); m2.holder.position.y+=HALL.y; m2.holder.updateMatrixWorld(true);
      S.scene.environmentIntensity=0.7;
      if(t<tRk){ const k=seg(t,tWe,tRk); shot(S,[0.45,1.2,-0.6],[0.15,1.3,0.7],50,{shake:0.003}); }                    // geschlossene Tür, Stimmen
      else { const k=eo(seg(t,tRk,S_(17))); shot(S,[L(-0.25,-0.35,k),L(0.75,0.6,k),-0.6],[0.15,L(1.4,1.6,k),0.8],L(50,58,k),{shake:0.003}); }   // Türen auf, Licht flutet rein
      return; }
    if(t<tNk){ shot(S,[0.45,1.5,-0.5],[-0.4,1.2,0.45],54,{shake:0.01}); }                                              // greift zum Bedienfeld
    else if(t<tRu){ const k=seg(t,tNk,tRu); shot(S,[-0.43,1.06,L(0.42,0.46,k)],[-0.55,1.03,0.69],L(30,24,k),{shake:0.004}); }  // NOTRUF Nahaufnahme
    else if(t<S_(13)){ const k=seg(t,tRu,S_(13)); shot(S,[L(0.35,0.3,k),1.55,L(0.1,0.2,k)],[-0.52,1.42,0.3],L(48,42,k),{shake:0.005}); }   // spricht in die Sprechanlage
    else if(t<tR2){ const k=seg(t,S_(13),tR2); shot(S,[0.62,L(1.5,1.2,k),0.62],[0.0,0.6,-0.2],66,{shake:0.008,roll:3}); }   // geht in die Hocke
    else if(t<tBl){ shot(S,[0.62,1.55,0.62],[0.1,0.5,-0.25],66,{shake:0.01+0.07*j}); }                                   // ruckelt noch einmal
    else if(t<tKa){ const k=seg(t,tBl,tKa); shot(S,[L(0.12,0.14,k),1.88,L(-0.05,0.05,k)],[0.15,2.18,0.69],L(30,27,k),{shake:0.003}); }  // Anzeige bleibt stehen, Licht beruhigt sich
    else { const k=eio(seg(t,tKa,tWe)); shot(S,[L(0.6,0.62,k),L(2.0,1.35,k),L(-0.55,0.62,k)],[L(0.15,0.12,k),L(1.1,0.55,k),L(0.69,-0.25,k)],L(52,58,k),{shake:0.002}); }   // von der Tür zurück zu ihm
    return; }

  // ===== ENDE: im Flur, erleichtert, mit den Rettungskräften =====
  { setup(S,{hall:true,doors:1}); cabinLight(S,'calm'); disp(S,{text:'4',arrowOn:false,dir:null});
    const y=HALL.y, h=S.C.hero, a=S.C.m1, b=S.C.m2; h.holder.visible=a.holder.visible=b.holder.visible=true;
    const rel=breathe(P.relief,t,0.6);
    place(h,rel,0.12,1.5,0.15); h.holder.position.y+=y;
    place(a,P.support,-0.5,1.5,0.55); a.holder.position.y+=y;
    place(b,P.guide,0.78,1.6,-0.6); b.holder.position.y+=y;
    for(const c of [h,a,b]) c.holder.updateMatrixWorld(true);
    S.scene.environmentIntensity=0.8; S.exposure=0.95;
    const tW=S_(18); const k=eio(seg(t,S_(17),TL.duration+0.6));
    if(t<tW){ const kk=eo(seg(t,S_(17),tW)); shot(S,[L(0.6,1.25,kk),y+L(1.55,1.4,kk),L(2.6,3.45,kk)],[0.1,y+L(1.35,1.0,kk),1.2],L(44,58,kk),{shake:0.002}); }
    else { const kk=eio(seg(t,tW,TL.duration+0.6)); shot(S,[L(1.25,0.5,kk),y+L(1.4,1.75,kk),3.45],[0.1,y+L(1.0,1.2,kk),1.2],L(58,62,kk),{shake:0.002}); }
  }
}
