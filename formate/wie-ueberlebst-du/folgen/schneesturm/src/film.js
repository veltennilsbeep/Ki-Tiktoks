import * as THREE from 'three';
import { P, cam, put, lerpPose, cycle, face } from './stage.js';
import { SPOT, gh, windU } from './world.js';
import { beamCone } from './snowfx.js';
import { CAB, FOG, PAL, LIGHT } from './art.js';

// Der ganze Film als Funktion der Zeit. Staging (Figuren, Wetter, Requisiten) und Kamera sind getrennt:
// stage(S,t) baut den Zustand, die Shot-Liste (je ~1,5 s, harte Schnitte, je eine ruhige Bewegung) setzt die Kamera.
let TL=null, SS=[], SE=[], WD=[], SHOTS=[];
const norm=s=>s.toLowerCase().replace(/[^a-zäöüß0-9]/g,'');
function w(i,prefix,end=false,frac=0.5){ const s=TL.sentences[i]; const p=norm(prefix);
  for(const x of WD){ if(x.s>=s.s-1e-3 && x.e<=s.e+1e-3 && norm(x.w).startsWith(p)) return end?x.e:x.s; }
  return s.s+(s.e-s.s)*frac; }
const S_=i=>SS[i], E_=i=>SE[i];
const cl=x=>Math.max(0,Math.min(1,x)), sm=t=>{t=cl(t);return t*t*(3-2*t);}, eo=t=>{t=cl(t);return 1-Math.pow(1-t,3);}, eio=t=>{t=cl(t);return t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;};
const seg=(t,a,b)=>cl((t-a)/(b-a)); const L=(a,b,k)=>a+(b-a)*k; const L3=(a,b,k)=>a.map((v,i)=>v+(b[i]-v)*k);
const V=(a)=>new THREE.Vector3(...a);

// ---------------- Posen ----------------
const LEGS={ LupperLeg:[0.06,-1,0], RupperLeg:[-0.06,-1,0], LlowerLeg:[0.02,-1,-0.02], RlowerLeg:[-0.02,-1,-0.02], Lfoot:[0.08,-0.35,1], Rfoot:[-0.08,-0.35,1] };
const LEGS_BENT={ LupperLeg:[0.1,-1,0.3], RupperLeg:[-0.1,-1,0.3], LlowerLeg:[0.04,-1,-0.28], RlowerLeg:[-0.04,-1,-0.28], Lfoot:[0.08,-0.35,1], Rfoot:[-0.08,-0.35,1] };
const ARMS={ LupperArm:[0.16,-1,0.02], RupperArm:[-0.16,-1,0.02], LlowerArm:[0.06,-1,0.2], RlowerArm:[-0.06,-1,0.2] };
const STRAPS={ LupperArm:[0.12,-1,0.12], RupperArm:[-0.12,-1,0.12], LlowerArm:[-0.25,0.45,0.85], RlowerArm:[0.25,0.45,0.85] }; // Hände an den Gurten
const Q={
  stand:{ aim:{ ...ARMS, ...LEGS } },
  look:{ rot:{ head:[-6,0,0] }, aim:{ ...ARMS, ...LEGS } },
  lookDown:{ rot:{ head:[28,0,0], neck:[8,0,0], Chest:[8,0,0] }, aim:{ ...ARMS, ...LEGS } },
  lookBack:{ rot:{ middleBody:[0,28,0], Chest:[0,30,0], head:[-4,38,0] }, aim:{ ...ARMS, LupperArm:[0.3,-0.9,-0.1], ...LEGS } },
  lookAround:{ rot:{ Chest:[0,-18,0], head:[-8,-30,0] }, aim:{ LupperArm:[0.35,-0.9,0.2], RupperArm:[-0.35,-0.9,0.2], LlowerArm:[0.1,-0.6,0.7], RlowerArm:[-0.1,-0.6,0.7], ...LEGS } },
  cold:{ rot:{ head:[10,0,0], Chest:[6,0,0] }, aim:{ LupperArm:[0.15,-0.9,0.4], RupperArm:[-0.15,-0.9,0.4], LlowerArm:[-0.8,0.25,0.4], RlowerArm:[0.8,0.25,0.4], ...LEGS } },
  shield:{ rot:{ head:[12,-10,0], middleBody:[8,0,0] }, aim:{ LupperArm:[0.4,-0.2,0.85], LlowerArm:[-0.55,0.75,0.3], RupperArm:[-0.2,-0.9,0.3], RlowerArm:[-0.1,-0.5,0.8], ...LEGS_BENT } },
  shock:{ rot:{ head:[-10,0,0], Chest:[-8,0,0] }, aim:{ LupperArm:[0.55,-0.55,0.55], RupperArm:[-0.55,-0.55,0.55], LlowerArm:[-0.2,0.9,0.4], RlowerArm:[0.2,0.9,0.4], ...LEGS_BENT } },
  freeze:{ rot:{ head:[-2,0,0], Chest:[-4,0,0] }, aim:{ LupperArm:[0.35,-0.9,0.15], RupperArm:[-0.35,-0.9,0.15], LlowerArm:[0.25,-0.5,0.8], RlowerArm:[-0.25,-0.5,0.8], ...LEGS_BENT } },
  digA:{ rot:{ middleBody:[38,0,0], Chest:[14,0,0], head:[-14,0,0] }, aim:{ LupperArm:[0.3,-0.75,0.6], RupperArm:[-0.3,-0.75,0.6], LlowerArm:[0.2,-0.85,0.5], RlowerArm:[-0.2,-0.85,0.5], ...LEGS_BENT } },
  digB:{ rot:{ middleBody:[30,-25,0], Chest:[10,-25,0], head:[-14,15,0] }, aim:{ LupperArm:[-0.5,-0.7,0.3], RupperArm:[-0.85,-0.45,0.1], LlowerArm:[-0.6,-0.6,0.2], RlowerArm:[-0.9,-0.2,-0.1], ...LEGS_BENT } },
  digC:{ rot:{ middleBody:[30,25,0], Chest:[10,25,0], head:[-14,-15,0] }, aim:{ LupperArm:[0.85,-0.45,0.1], RupperArm:[0.5,-0.7,0.3], LlowerArm:[0.9,-0.2,-0.1], RlowerArm:[0.6,-0.6,0.2], ...LEGS_BENT } },
  push:{ rot:{ middleBody:[14,0,0], head:[-4,0,0] }, aim:{ LupperArm:[0.2,0.05,1], RupperArm:[-0.2,0.05,1], LlowerArm:[0.05,0.1,1], RlowerArm:[-0.05,0.1,1], LupperLeg:[0.08,-1,0.4], RupperLeg:[-0.08,-1,-0.35], LlowerLeg:[0.04,-1,0], RlowerLeg:[-0.04,-1,-0.2], Lfoot:[0.08,-0.35,1], Rfoot:[-0.08,-0.35,1] } },
  reach:{ rot:{ middleBody:[16,0,0], head:[18,0,0] }, aim:{ LupperArm:[0.18,-0.55,0.8], RupperArm:[-0.18,-0.55,0.8], LlowerArm:[-0.15,-0.5,0.85], RlowerArm:[0.15,-0.5,0.85], ...LEGS } },
  hold:{ rot:{ head:[20,0,0], neck:[6,0,0] }, aim:{ LupperArm:[0.22,-0.85,0.45], RupperArm:[-0.22,-0.85,0.45], LlowerArm:[-0.45,0.1,0.9], RlowerArm:[0.45,0.1,0.9], ...LEGS } },
  holdUp:{ rot:{ head:[6,0,0] }, aim:{ LupperArm:[0.2,-0.65,0.7], RupperArm:[-0.2,-0.65,0.7], LlowerArm:[-0.45,0.55,0.7], RlowerArm:[0.45,0.55,0.7], ...LEGS } },
  holdScared:{ rot:{ head:[-4,-30,0], Chest:[0,-14,0] }, aim:{ LupperArm:[0.22,-0.8,0.5], RupperArm:[-0.22,-0.8,0.5], LlowerArm:[-0.45,0.3,0.85], RlowerArm:[0.45,0.3,0.85], ...LEGS_BENT } },
  relief:{ rot:{ head:[-14,0,0], Chest:[-6,0,0] }, aim:{ LupperArm:[0.2,-0.75,0.55], RupperArm:[-0.2,-0.75,0.55], LlowerArm:[-0.45,0.45,0.75], RlowerArm:[0.45,0.45,0.75], ...LEGS } },
  wave:{ rot:{ head:[-4,0,0] }, aim:{ ...ARMS, RupperArm:[-0.7,0.6,0.2], RlowerArm:[-0.2,1,0.1], ...LEGS } },
  lampPoint:{ rot:{ head:[6,0,0] }, aim:{ ...ARMS, RupperArm:[-0.2,-0.2,1], RlowerArm:[-0.05,0,1], ...LEGS } },
};
const walk=(ph,extra)=>cycle('walk',ph,{ aim:{ ...STRAPS }, ...(extra||{}) });

// ---------------- Kamera ----------------
let T=0;
function shot(S,pos,tgt,fov=40,roll=0){ const n=(f,p)=>Math.sin(T*f+p)*0.6+Math.sin(T*f*2.37+p*1.7)*0.4; const a=0.0025;
  cam(S,pos.map((v,i)=>v+n(0.9+i*0.3,i)*a),tgt.map((v,i)=>v+n(1.1+i*0.2,3+i)*a*1.3),fov,roll); }
const orbit=(c,r,h,a0,a1)=>k=>{ const a=L(a0,a1,k); return [c[0]+Math.sin(a)*r,c[1]+h,c[2]+Math.cos(a)*r]; };
const headPos=ch=>{ const v=new THREE.Vector3(); ch.primary.head.getWorldPosition(v); return v; };
const handPos=(ch,s)=>{ const v=new THREE.Vector3(); ch.primary[s+'hand'].getWorldPosition(v); return v; };

// ---------------- Zeitplan (aus der echten Sprachaufnahme) ----------------
export function setTimeline(tl){ TL=tl; SS=tl.sentences.map(s=>s.s); SE=tl.sentences.map(s=>s.e); WD=tl.words; buildShots(); }
let K={};
function keys(){ K={
  intro:S_(1), walk0:S_(2), dense:S_(3), back:w(4,'schaust'), back1:w(4,'niemand'), wind:S_(5), follow:S_(6), sturm:w(6,'sturm'), spur:S_(7), riesig:w(7,'riesige'), bear:S_(8), bearAuf:w(8,'bär'),
  run:S_(9), tuer:S_(10), dig:S_(11), drueck:w(11,'drückst'), drin:S_(12), stuhl:S_(13), karte:w(13,'karte'), kreis:w(13,'kreis'), tisch:S_(14), funk:w(14,'funkgerät'),
  ein:S_(15), einE:w(15,'ein',true), rausch:S_(16), ruf:S_(17), rufW:w(17,'rufzeichen'), antw:S_(18), kratz:S_(19), bebt:S_(20), ploetz:S_(21), wir:w(21,'wir'), licht:w(21,'licht',true),
  schein:S_(22), auf:S_(23), gruppe:w(23,'deine'), weg:S_(24), folge:S_(25), end:TL.duration+0.45 }; }

// ---------------- Wetter ----------------
function weather(t){ if(t<K.walk0) return 0.88; if(t<K.dense) return 0.06; if(t<K.back) return L(0.06,0.78,sm(seg(t,K.dense,K.back))); if(t<K.wind) return 0.82;
  if(t<K.run) return L(0.95,0.88,seg(t,K.wind,K.run)); if(t<K.schein) return 0.95; return L(0.95,0.55,sm(seg(t,K.schein,K.auf+1))); }
function inSideTime(t){ return t>=K.drin-0.15; }
function dusk(t){ return sm(seg(t,K.drin,K.schein)); }

// ---------------- Positionen ----------------
const DOOR=[CAB.x0-0.7,CAB.doorZ]; const IN=[CAB.x0+1.0,CAB.doorZ]; const TABLE=[CAB.x1-1.08,CAB.doorZ-0.62];
function heroAt(t){ // [x,z,ry,pose]
  if(t<K.walk0) return [-14.2,0.2,face(0.4,1),Q.shield];
  if(t<K.back){ const x=-20.5+(t-K.walk0)*0.95; return [x,0.05,Math.PI/2,walk((t-K.walk0)*5.6)]; }
  const xs=-20.5+(K.back-K.walk0)*0.95;
  if(t<K.wind){ const k=sm(seg(t,K.back,K.back+0.9)); const x=xs+0.25*eo(seg(t,K.back,K.back+0.5)); const ry=L(Math.PI/2,Math.PI/2+2.6,k);
    return [x,0.05,ry, k<0.3? walk((t-K.walk0)*5.6) : lerpPose(Q.lookBack,Q.look,sm(seg(t,K.back1,K.wind)))]; }
  const x1=xs+0.25;
  if(t<K.follow){ const k=sm(seg(t,K.wind,K.wind+1.2)); return [x1,0.05,L(Math.PI/2+2.6,Math.PI/2+2.6+3.4,k),lerpPose(Q.lookAround,Q.cold,sm(seg(t,K.wind+1,K.follow)))]; }
  if(t<K.spur){ const x=x1+(t-K.follow)*1.05; return [x,0.05,Math.PI/2,walk((t-K.follow)*5.2,{ rot:{ middleBody:[6,0,0], head:[22,0,0] } })]; }
  const x2=x1+(K.spur-K.follow)*1.05;
  if(t<K.bear) return [x2,0.05,L(Math.PI/2,Math.PI/2+0.25,sm(seg(t,K.riesig,K.bear))),Q.lookDown];
  if(t<K.run) return [x2,0.05,L(Math.PI/2+0.25,face(5,9),sm(seg(t,K.bear,K.bear+0.8))), lerpPose(Q.look,Q.shock,sm(seg(t,K.bearAuf,K.bearAuf+0.4)))];
  if(t<K.tuer){ const u=t-K.run; return [x2+u*4.2,0.05-u*0.3,Math.PI/2+0.2,cycle('run',u*13)]; }
  if(t<K.dig){ const k=eo(seg(t,K.tuer,K.tuer+0.8)); return [L(DOOR[0]-2.2,DOOR[0],k),L(DOOR[1]+1.6,DOOR[1],k),Math.PI/2, k<1?cycle('run',(t-K.tuer)*11):Q.freeze]; }
  if(t<K.drueck-0.25){ const ph=(t-K.dig)/0.5; const i=Math.floor(ph), f=ph-i; const A=i%2?Q.digB:Q.digC; return [DOOR[0]-0.15,DOOR[1],Math.PI/2, lerpPose(Q.digA,A,Math.sin(f*Math.PI))]; }
  if(t<K.drin){ const k=seg(t,K.drueck-0.25,K.drueck+0.35); const k2=seg(t,K.drueck+0.35,K.drin+0.3); return [L(DOOR[0]-0.15,DOOR[0]+0.35,eo(k))+k2*1.0,DOOR[1],Math.PI/2, k2>0?walk(k2*6):Q.push]; }
  if(t<K.stuhl){ const k=eo(seg(t,K.drin,K.drin+1.0)); return [L(DOOR[0]+1.5,IN[0]+0.2,k),IN[1],Math.PI/2, k<1?walk((t-K.drin)*5):lerpPose(Q.look,Q.lookAround,sm(seg(t,K.drin+1,K.stuhl)))]; }
  if(t<K.tisch) return [IN[0]+0.2,IN[1],L(Math.PI/2,Math.PI/2-0.6,sm(seg(t,K.stuhl,K.stuhl+0.6)))+L(0,0.55,sm(seg(t,K.karte,K.karte+0.7))),Q.look];
  if(t<K.ein){ const k=sm(seg(t,K.tisch+0.2,K.funk)); const x=L(IN[0]+0.2,TABLE[0],k), z=L(IN[1],TABLE[1],k);
    const p= k<1? walk((t-K.tisch)*5) : lerpPose(Q.reach,Q.hold,sm(seg(t,K.funk+0.35,K.funk+0.8))); return [x,z,Math.PI/2,p]; }
  if(t<K.kratz) return [TABLE[0],TABLE[1],Math.PI/2, t<K.antw? Q.hold : lerpPose(Q.hold,Q.holdUp,sm(seg(t,K.antw,K.antw+0.35)))];
  if(t<K.ploetz){ const k=sm(seg(t,K.kratz+0.4,K.bebt+0.6)); return [TABLE[0]+0.35*k,TABLE[1]+0.05*k,L(Math.PI/2,-Math.PI/2+0.6,sm(seg(t,K.kratz,K.kratz+0.6))),Q.holdScared]; }
  if(t<K.auf) return [TABLE[0]+0.35,TABLE[1]+0.05,-Math.PI/2+0.6, lerpPose(Q.holdScared,Q.relief,sm(seg(t,K.wir,K.licht)))];
  return [TABLE[0]+0.35-eo(seg(t,K.gruppe,K.gruppe+1.2))*1.2,TABLE[1]+0.05,-Math.PI/2, Q.relief];
}
// Gruppe: Reihenfolge (vorne -> hinten) W1, W2, [Held], W3
function groupAt(t,h){ const d={ w1:4.6, w2:2.3, w3:-2.4 }; const out={}; if(t<K.walk0) return null;
  if(t<K.back){ const v=t<K.dense?0:1.25*Math.max(0,t-K.dense)*0.55; for(const k in d){ const x=h[0]+d[k]+(d[k]>0?v:-v*0.4); out[k]=[x,0.05+(k==='w2'?0.25:k==='w3'?-0.45:0),Math.PI/2,walk((t-K.walk0)*5.6+(k==='w2'?1.2:k==='w3'?2.4:0.6))]; } return out; }
  if(t<K.schein) return null;
  // Rückkehr mit Lampen: vom Weg (Westen) zur Hütte
  const ks=seg(t,K.schein,K.auf+0.2); const base=[ [-5.5,1.5], [-6.8,-0.5], [-7.6,2.5] ]; const goal=[ [DOOR[0]-0.25,DOOR[1]+0.1],[DOOR[0]-1.3,DOOR[1]+0.9],[DOOR[0]-1.5,DOOR[1]-0.9] ];
  ['w1','w2','w3'].forEach((k,i)=>{ const q=sm(ks); const x=L(base[i][0],goal[i][0],q), z=L(base[i][1],goal[i][1],q); const moving=q<0.98;
    out[k]=[x,z,Math.atan2(goal[i][0]-base[i][0],goal[i][1]-base[i][1]), moving?walk(t*5.4+i):(i===0?Q.lampPoint:Q.stand)]; }); return out; }
function bearAt(t){ // [x,z,ry,walk,sp,look,glint]
  const b=SPOT.bear; const dir=Math.atan2(-14.5-b[0],-1.5-b[1]);
  if(t>=K.bear&&t<K.run+0.6){ const k=seg(t,K.bear+0.35,K.run+0.6); return [b[0]+Math.sin(dir)*k*1.6,b[1]+Math.cos(dir)*k*1.6,dir,(t-K.bear)*4.5,k>0&&k<1?0.8:0,[0,0.1],t<K.bear+0.9?sm(seg(t,K.bear+0.1,K.bear+0.35))*(1-sm(seg(t,K.bear+0.65,K.bear+0.9))):0]; }
  return null; }

// ---------------- Staging ----------------
const lampState={};
function stage(S,t){ const W=S.world; const k=weather(t); const inside=inSideTime(t)&&!camOutside; stageArgs=[k,inside];
  W.lights.storm(k,inside); const dk=dusk(t); if(!inside){ W.lights.hemi.intensity*=L(1,0.3,dk); W.lights.sun.intensity*=L(1,0.2,dk); W.lights.rim.intensity*=L(1,0.3,dk); } if(inside) W.lights.hemi.intensity=0.4;
  W.sky.material.uniforms.uStorm.value=k; S.exposure=L(1.0,0.7,dk*(inside?0:1)); W.sky.material.uniforms.uStorm.value=k; W.sky.material.uniforms.uT.value=t;
  const fn=inside?[6,42]: t<K.walk0? [7,55] :[L(FOG.calm[0],FOG.storm[0],Math.pow(k,0.8)),L(FOG.calm[1],FOG.storm[1],Math.pow(k,0.7))];
  S.scene.fog.near=fn[0]; S.scene.fog.far=fn[1]; S.scene.fog.color.set(PAL.fogCalm).lerp(new THREE.Color(PAL.fogStorm),k).lerp(new THREE.Color(0x46505f),dusk(t)*0.85);
  S.scene.environmentIntensity=inside?0.25:L(0.7,1.0,k);
  windU.uTime.value=t; windU.uWind.value=k;
  for(const c of Object.values(S.C)) c.holder.visible=false;
  // Held
  const h=heroAt(t); put(S.C.hero,h[3],h[0],gh(h[0],h[1])+(h[0]>CAB.x0&&h[0]<CAB.x1&&h[1]>CAB.z0&&h[1]<CAB.z1?W.cabin.FY+0.03-gh(h[0],h[1]):0),h[1],h[2]);
  // Gruppe
  const g=groupAt(t,h); if(g) for(const key in g){ const q=g[key]; put(S.C[key],q[3],q[0],gh(q[0],q[1]),q[1],q[2]); }
  // Stirnlampen / Lichtkegel (nur am Ende)
  lamps(S,t,g);
  // Bär
  const b=bearAt(t); if(b){ W.bear.set(b[0],gh(b[0],b[1])-0.02,b[1],b[2]); W.bear.pose({ walk:b[3], sp:b[4], look:b[5], glint:b[6], sniff:t*3 }); } else W.bear.g.visible=false;
  // Spuren: Fußspuren verwehen ab "Sturm" (Front wandert von vorne nach hinten über den Weg); Tatzen ab "zweite Spur"
  const erase=t<K.sturm?99:t<K.spur?L(6,h[0]-0.2,eio(seg(t,K.sturm,K.sturm+1.6))):h[0]-0.2;
  const paws=t>=K.spur-0.1&&t<K.drin?1:0; W.prints.set(t<K.follow-0.3?-99:erase,paws); W.prints.shoes.visible=t>=K.follow-0.3&&t<K.run+2; W.prints.paws.visible=paws>0; W.prints.paws2.visible=t>=K.auf&&camOutside;
  // Hütte: Schneewehe, Tür, Lichtspalt, Licht innen
  const C=W.cabin; const dig=seg(t,K.dig,K.drueck-0.2); C.drift.scale.set(L(0.55,0.32,dig),L(1.25,0.28,eo(dig)),L(1.0,0.75,dig)); C.drift.position.x=CAB.x0-0.08;
  let door=0; if(t>=K.drueck-0.25&&t<K.ploetz) door=t<K.drin+0.8? eo(seg(t,K.drueck-0.2,K.drueck+0.5))*1.35 : L(1.35,0,eio(seg(t,K.drin+0.8,K.drin+1.6))); // er drückt sie auf, später fällt sie zu
  if(t>=K.kratz&&t<K.auf){ door=0; const sh=t<K.ploetz? (t<K.bebt? 0.008*Math.sin(t*40)*sm(seg(t,K.kratz+0.4,K.kratz+0.8)) : 0.03*Math.sin(t*33)*Math.exp(-(t-K.bebt)*1.2)) : 0; door=sh; }
  if(t>=K.auf) door=eo(seg(t,K.auf+0.15,K.gruppe+0.2))*1.3;
  C.door.rotation.y=door; C.handle.rotation.x= t>=K.kratz&&t<K.bebt+0.8 ? -0.6*Math.max(0,Math.sin((t-K.kratz)*5))*sm(seg(t,K.kratz+0.8,K.kratz+1.1)) : 0;
  // Lichtspalt: hell, Schatten des Bären wandert während "kratzt" / "bebt" darunter
  const bearSh= t>=K.kratz+0.5&&t<K.ploetz+0.6 ? sm(seg(t,K.kratz+0.5,K.kratz+1.1))*(1-sm(seg(t,K.ploetz,K.ploetz+0.6))) : 0;
  C.gap.forEach((m,i)=>{ const c=(i-5.5)/6; const shadow=bearSh*Math.exp(-Math.pow((c-0.25*Math.sin(t*1.7))/0.45,2)); m.material.color.setRGB(1.6,1.75,2.0).multiplyScalar(L(1.0,0.04,shadow)); m.visible=door<0.05; });
  C.gapL.intensity=inside&&door<0.05?0.6*(1-bearSh*0.85):0;
  C.spill.forEach((m,i)=>{ const c=(i-5.5)/6; const shadow=bearSh*Math.exp(-Math.pow((c-0.25*Math.sin(t*1.7))/0.45,2)); m.material.opacity=0.9*(1-0.95*shadow); m.visible=inside&&door<0.05; });
  // Lampen der Gruppe: Fenster flackert warm, Lichtkeil fällt in die Hütte
  const lk=t>=K.schein-0.1&&t<K.auf+0.4? sm(seg(t,K.schein-0.1,K.schein+0.4)) : 0; const fl=lk*(0.6+0.4*Math.sin(t*17)*Math.sin(t*7.7));
  C.wins[0].inG.material.color.set(0xdbe7f5).multiplyScalar(inside?1.0:0.5).lerp(new THREE.Color(1.6,1.45,1.1),fl);
  if(!S.winBeam){ S.winBeam=beamCone(5,0.35,1.1,0xffe8c0,0.16); S.scene.add(S.winBeam); }
  S.winBeam.visible=inside&&lk>0.05; if(S.winBeam.visible){ const a=0.35*Math.sin(t*1.3); S.winBeam.position.set(CAB.x0+0.05,1.4,CAB.winZ); S.winBeam.lookAt(CAB.x0+3,0.6+0.2*Math.sin(t*2.1),CAB.winZ+Math.sin(a)*2.0); S.winBeam.material.uniforms.uStr.value=0.18*fl; }
  const lampOn=t>=K.drin-0.6; C.lamp.intensity=lampOn?LIGHT.lamp*(0.92+0.08*Math.sin(t*13)*Math.sin(t*7.3)):0; C.lampSpot.intensity=lampOn?22:0; W.flame.visible=lampOn;
  C.winL.intensity=inside?LIGHT.window:0; C.winN.intensity=inside?1.1:0; C.wins.forEach(x=>{ x.outG.material.opacity=lampOn?0.85:0.0; x.inG.material.color.set(0xdbe7f5).multiplyScalar(inside?1.0:0.5); });
  // Schaukelstuhl
  const rk = t<K.stuhl-0.6? 0 : t<K.kratz? 0.11*Math.sin((t-K.stuhl)*2.4)*(t<K.tisch?1:L(1,0.45,seg(t,K.tisch,K.kratz))) : t<K.auf? 0.16*Math.sin((t-K.kratz)*3.2) : 0.16*Math.sin((t-K.kratz)*3.2)*Math.exp(-(t-K.auf)*2.2)*(t>K.folge?0:1);
  W.rock.rotation.x=rk;
  // Funkgerät: auf dem Tisch -> in den Händen
  radioState(S,t);
  // Schnee + Wetter-FX
  // Schneebrocken beim Freiräumen
  W.fx.clearChunks(); if(t>=K.dig&&t<K.drueck+0.8){ const n=Math.floor((t-K.dig)/0.5); for(let i=Math.max(0,n-2);i<=n;i++){ const t0=K.dig+i*0.5+0.18; if(t0>K.drueck-0.2) continue; W.fx.chunk([DOOR[0]+0.45,0.6,DOOR[1]],t-t0,[ -0.4, i%2?1:-1 ],{ n:28, off:(i%3)*30 }); } }
  // Atem (kalte Luft) – draußen
  if(!inside&&t>K.walk0){ const hp=headPos(S.C.hero); const f=new THREE.Vector3(Math.sin(h[2]),0,Math.cos(h[2])); W.fx.breathe(hp.add(new THREE.Vector3(0,-0.1,0)),f,t,t>K.run&&t<K.dig?0.7:1.7,k>0.5?0.25:0.4); } else W.fx.breath.visible=false;
}
let camOutside=false, stageArgs=[0,false];
function radioState(S,t){ const W=S.world; const r=W.radio; const hero=S.C.hero; const held=t>=K.funk+0.55&&t<K.auf+3;
  if(held){ hero.holder.updateMatrixWorld(true); const a=handPos(hero,'L'), b=handPos(hero,'R'); const m=a.add(b).multiplyScalar(0.5); const f=new THREE.Vector3(Math.sin(hero.holder.rotation.y),0,Math.cos(hero.holder.rotation.y));
    r.position.copy(m).addScaledVector(f,0.04); r.position.y-=0.06; r.rotation.set(0.12,hero.holder.rotation.y+Math.PI,0); }
  else { r.position.copy(r.userData.home.p); r.rotation.set(0,r.userData.home.ry,0); }
  const on=t>=K.einE-0.1; const flick=t<K.ruf? 0.4+0.3*Math.sin(t*37)*Math.sin(t*23) : 1.0;
  W.dial.material.emissiveIntensity=on?(t<K.rufW?0.8*flick:1.8):0; W.led.material.emissiveIntensity=on&&(t>=K.rufW&&Math.sin(t*14)>0||t>=K.wir&&t<K.licht+0.2)?4:0;
  W.rlight.intensity=on?(t<K.rufW?0.15*flick:0.45):0; }
function lamps(S,t,g){ const on=g&&t>=K.schein-0.2; if(!S.lamps){ S.lamps={}; for(const k of ['w1','w2','w3']){ const sp=new THREE.SpotLight(0xfff0d0,0,28,0.36,0.5,1.2); S.scene.add(sp); S.scene.add(sp.target); const bc=beamCone(10,0.06,1.6,0xfff0d0,0.32); S.scene.add(bc);
      const ht=new THREE.CanvasTexture((()=>{ const c=document.createElement('canvas'); c.width=c.height=128; const x=c.getContext('2d'); const g=x.createRadialGradient(64,64,0,64,64,64); g.addColorStop(0,'rgba(255,246,225,1)'); g.addColorStop(0.18,'rgba(255,236,200,0.55)'); g.addColorStop(1,'rgba(255,230,190,0)'); x.fillStyle=g; x.fillRect(0,0,128,128); return c; })());
      const halo=new THREE.Sprite(new THREE.SpriteMaterial({ map:ht, transparent:true, depthWrite:false, blending:THREE.AdditiveBlending, fog:false })); halo.scale.setScalar(1.1); halo.renderOrder=9; S.scene.add(halo); S.lamps[k]={ sp, bc, halo }; } }
  for(const k in S.lamps){ const L_=S.lamps[k]; const c=S.C[k]; const vis=on&&c.holder.visible; L_.sp.intensity=vis?70*(0.85+0.15*Math.sin(t*9+k.length)):0; L_.bc.visible=vis; L_.halo.visible=vis;
    c.mats && Object.values(c.meshes).forEach(m=>{ (Array.isArray(m.material)?m.material:[m.material]).forEach(x=>{ if(x.userData.glow&&/Glas/.test(x.name)) x.emissiveIntensity=vis?6:0; }); });
    if(!vis) continue; const hp=headPos(c); const ry=c.holder.rotation.y; const f=new THREE.Vector3(Math.sin(ry),-0.18,Math.cos(ry)).normalize(); const p=hp.clone().addScaledVector(f,0.18).add(new THREE.Vector3(0,0.08,0));
    L_.sp.position.copy(p); L_.sp.target.position.copy(p).addScaledVector(f,10); L_.sp.target.updateMatrixWorld(); L_.bc.position.copy(p); L_.bc.lookAt(p.clone().add(f)); L_.halo.position.copy(p).addScaledVector(f,0.05); L_.halo.material.opacity=0.85+0.15*Math.sin(t*11+k.length*2); L_.halo.scale.setScalar(Math.min(2.2,Math.max(0.25,S.camera.position.distanceTo(p)*0.13))); } }

// ---------------- Shot-Liste ----------------
// Jeder Eintrag: [Start, Ende, (S,k,t)=>{ Kamera; Lichtfokus }]. Grenzen aus den Wort-Zeitstempeln.
function buildShots(){ keys(); const H=t=>heroAt(t); const hp=(t,y=1.6)=>{ const h=H(t); return [h[0],gh(h[0],h[1])+y,h[1]]; };
  const sp=(a,b,n)=>{ const r=[]; for(let i=0;i<=n;i++) r.push(a+(b-a)*i/n); return r; };
  const A=[];
  const add=(a,b,f,o={})=>A.push([a,b,f,o]);
  // EINSTIEG: Gefahr (Sturm über dem Wald) – Kamera nah an einer verschneiten Tanne, zieht zurück, fährt zur Hauptfigur, dreht sich zu ihr
  add(0,K.intro,(S,k,t)=>{ const H0=hp(0,1.55); const a=eio(seg(t,0,1.6)), b=eio(seg(t,1.2,K.intro));
    const p1=L3([-11.6,1.5,-2.6],[-9.4,3.0,-0.6],a); const p=L3(p1,[H0[0]+2.4,H0[1]+0.15,H0[2]+2.4],b);
    const g1=L3([-9.5,5.2,-8.2],[-12,3.5,-7],a); const g=L3(g1,H0,eio(seg(t,1.3,K.intro-0.1)));
    S.world.lights.focus(-10,2,-2,24); shot(S,p,g,L(44,40,b)); },{ out:true });
  add(K.intro,K.walk0,(S,k)=>{ const c=hp(K.intro-0.01,1.5); shot(S,orbit([c[0],c[1]-1.5,c[2]],2.4,1.55,0.95,1.35)(k),c,38); S.world.lights.focus(c[0],1,c[2],8); },{ out:true });
  // SZENE 1: Gruppe wandert – von hinten, gelbe Jacke zwischen den anderen; dann seitlich im Gegenlicht
  const m1=L(K.walk0,K.dense,0.52);
  add(K.walk0,m1,(S,k,t)=>{ const c=hp(t,1.2); shot(S,[c[0]-L(5.6,4.8,k),2.1,c[2]+1.0],[c[0]+2.5,1.25,c[2]-0.2],38); S.world.lights.focus(c[0]+1,1,0,12); },{ out:true });
  add(m1,K.dense,(S,k,t)=>{ const c=hp(t,1.2); shot(S,[c[0]+L(9.4,8.8,k),0.95,c[2]-0.9],[c[0]+1.0,1.3,c[2]+0.1],34); S.world.lights.focus(c[0]+2,1,0,12); },{ out:true });
  // SZENE 2: Sturm setzt ein – Baumkronen im Wind, dann Gruppe als Silhouette, er dreht sich um
  const m2=L(K.dense,K.back,0.5);
  add(K.dense,m2,(S,k,t)=>{ const c=hp(t,1.2); shot(S,[c[0]+1.0,L(1.3,1.7,k),c[2]-2.6],L3([c[0]+2.5,6.5,c[2]+7.5],[c[0]+2.0,2.0,c[2]+1.5],eio(k)),44); S.world.lights.focus(c[0]+2,2,3,14); },{ out:true });
  add(m2,K.back+0.5,(S,k,t)=>{ const c=hp(t,1.55); shot(S,[c[0]-2.3,1.8,c[2]+0.9-k*0.2],[c[0]+3,1.45,c[2]-0.3],38); S.world.lights.focus(c[0]+2,1,0,10); },{ out:true });
  // SZENE 3: Allein – Gesicht beim Zurückschauen, Blick über die Schulter auf den leeren Weg, langsamer Push-in aufs Gesicht
  const b1=K.back+0.5, b2=K.back1+0.3;
  add(b1,b2,(S,k,t)=>{ const c=hp(t,1.62); shot(S,[c[0]-2.0,L(1.6,1.68,k),c[2]+0.9],c,34); S.world.lights.focus(c[0],1,0,8); },{ out:true });
  add(b2,K.wind,(S,k,t)=>{ const c=hp(t,1.62); shot(S,[c[0]+1.8,1.78,c[2]+0.5-k*0.08],[c[0]-8,1.3,c[2]-0.3],44); S.world.lights.focus(c[0]-3,1,0,10); },{ out:true });
  add(K.wind,L(K.wind,K.follow,0.5),(S,k,t)=>{ const c=hp(t,1.64); shot(S,[c[0]-L(1.6,0.95,eio(k)),c[1]+0.05,c[2]+L(0.6,0.35,k)],c,32); S.world.lights.focus(c[0],1,0,6); },{ out:true });
  add(L(K.wind,K.follow,0.5),K.follow,(S,k,t)=>{ const c=hp(t,1.0); shot(S,[c[0]+L(5,4.4,k),L(4.8,4.2,k),c[2]+5.5],c,44); S.world.lights.focus(c[0],1,0,10); },{ out:true });
  // SZENE 4: Spuren – Fußspuren am Boden, Windböe verweht sie, Schwenk auf die Tatzenabdrücke
  const f1=L(K.follow,K.spur,0.5);
  add(K.follow,f1,(S,k,t)=>{ const c=hp(t,0.2); shot(S,[c[0]+L(2.6,2.2,k),0.45,c[2]-0.5],[c[0]-0.4,0.35,c[2]],40); S.world.lights.focus(c[0]+2,0,0,8); },{ out:true });
  add(f1,K.spur,(S,k,t)=>{ const c=hp(t,0); shot(S,[c[0]+L(1.6,2.6,k),2.6,c[2]+1.6],[c[0]+3.2,0,c[2]],44); S.world.lights.focus(c[0]+3,0,0,8); },{ out:true });
  const s1=L(K.spur,K.riesig,0.6);
  add(K.spur,s1,(S,k,t)=>{ const c=hp(t,1.5); shot(S,[c[0]+1.3,1.25,c[2]+1.4],[c[0]-0.2,1.55,c[2]-0.1],36); S.world.lights.focus(c[0],1,0,8); },{ out:true });
  add(s1,K.riesig+0.5,(S,k,t)=>{ const c=hp(t,0); // Schwenk vom Fußabdruck auf die Tatzen daneben
    const a=[c[0]+1.2,0.15,0.1], b=[-10.4,0.1,1.2]; shot(S,[c[0]+0.4,1.35,c[2]-1.4],L3(a,b,eio(k)),40); S.world.lights.focus(c[0]+1,0,0,8); },{ out:true });
  add(K.riesig+0.5,K.bear,(S,k,t)=>{ shot(S,[-11.7+k*0.3,0.8,2.0],[-10.4,0.02,-0.2],40); S.world.lights.focus(-10,0,0,6); },{ out:true });
  // SZENE 5: Bär – Silhouette zwischen den Tannen (Augen blitzen), dann das erschrockene Gesicht
  const br=L(K.bear,K.run,0.55);
  add(K.bear,br,(S,k,t)=>{ const b=SPOT.bear; const c=hp(t,1.5); shot(S,[c[0]+0.8,1.5,c[2]+1.0+k*0.4],[b[0],1.15,b[1]],30); S.world.lights.focus(b[0],1,b[1],8); },{ out:true });
  add(br,K.run,(S,k,t)=>{ const c=hp(t,1.6); shot(S,[c[0]+L(0.9,0.75,k),1.55,c[2]+L(1.5,1.3,k)],c,32); S.world.lights.focus(c[0],1,0,6); },{ out:true });
  // SZENE 6: Hütte – er rennt, Tür zugeschneit, freiräumen, aufdrücken, Kamera folgt hinein
  const r1=L(K.run,K.tuer,0.5);
  add(K.run,r1,(S,k,t)=>{ const c=hp(t,1.2); shot(S,[c[0]+3.0,0.8,c[2]-1.5],[c[0],1.2,c[2]],44); S.world.lights.focus(c[0],1,0,8); },{ out:true });
  add(r1,K.tuer,(S,k,t)=>{ const c=hp(t,1.2); shot(S,[c[0]-4.5+k*0.8,2.4,c[2]+2.6],[CAB.x0,1.4,CAB.doorZ],40); S.world.lights.focus(0,1,-3,14); },{ out:true });
  add(K.tuer,K.dig,(S,k)=>{ shot(S,[DOOR[0]-L(3.4,2.4,eio(k)),L(1.4,1.2,k),DOOR[1]+L(1.6,1.2,k)],[CAB.x0,0.9,CAB.doorZ],38); S.world.lights.focus(CAB.x0,1,CAB.doorZ,7); },{ out:true });
  const d1=L(K.dig,K.drueck,0.5);
  add(K.dig,d1,(S,k)=>{ shot(S,[DOOR[0]+0.3,L(0.9,1.1,k),DOOR[1]+L(2.4,2.0,k)],[DOOR[0]+0.5,0.75,DOOR[1]],40); S.world.lights.focus(CAB.x0,1,CAB.doorZ,6); },{ out:true });
  add(d1,K.drueck,(S,k)=>{ shot(S,[DOOR[0]-1.7,L(1.9,1.7,k),DOOR[1]-L(0.9,0.6,k)],[DOOR[0]+0.8,0.8,DOOR[1]+0.1],40); S.world.lights.focus(CAB.x0,1,CAB.doorZ,6); },{ out:true });
  add(K.drueck,K.drin,(S,k,t)=>{ const c=hp(t,1.45); shot(S,[c[0]-L(1.6,1.1,k),1.6,c[2]-0.45],[c[0]+2.5,1.2,c[2]],44); S.world.lights.focus(CAB.x0,1,CAB.doorZ,6); },{ out:true });
  // SZENE 7: Niemand ist da – leerer Raum, schaukelnder Stuhl, Karte -> Funkgerät
  add(K.drin,K.stuhl,(S,k)=>{ shot(S,[CAB.x1-0.5,1.9,CAB.z1-0.45],[CAB.x0+0.6,1.1,CAB.doorZ-0.2],52); });
  const c1=L(K.stuhl,K.karte,0.55);
  add(K.stuhl,c1,(S,k,t)=>{ const c=hp(t,1.6); shot(S,[c[0]-0.75,L(1.8,1.7,k),c[2]-1.45+k*0.15],[CAB.x1-0.9,0.95,CAB.z1-0.8],44); });
  add(c1,K.karte,(S,k)=>{ const ch=S.world.chair.position; shot(S,[ch.x-L(1.3,1.0,k),0.55,ch.z-1.15],[ch.x,0.75,ch.z],40); });
  add(K.karte,K.tisch+0.75,(S,k)=>{ // Fahrt über die Karte bis zum Funkgerät
    const mp=[CAB.x1-0.1,1.62,CAB.doorZ-0.25]; const rp=S.world.radio.userData.home.p; const a=eio(k);
    shot(S,L3([mp[0]-0.95,1.66,mp[2]+0.35],[rp.x-0.85,rp.y+0.42,rp.z+0.3],a),L3([mp[0],1.62,mp[2]+0.25],[rp.x,rp.y+0.12,rp.z],a),L(40,38,a)); });
  // SZENE 8: Funkgerät
  add(K.tisch+0.75,K.ein,(S,k,t)=>{ const c=hp(t,1.3); shot(S,[TABLE[0]-0.2,1.75,TABLE[1]-1.7],[c[0]+0.5,1.1,c[2]],40); });
  add(K.ein,K.rausch,(S,k,t)=>{ const r=S.world.radio.position; shot(S,[r.x-0.15,r.y+0.32,r.z-0.55+k*0.06],[r.x,r.y+0.1,r.z],34); });
  const ra=L(K.rausch,K.ruf,0.5);
  add(K.rausch,ra,(S,k,t)=>{ const c=hp(t,1.62); shot(S,[c[0]+0.95,1.6,c[2]-L(0.75,0.6,k)],c,34); });
  add(ra,K.ruf,(S,k,t)=>{ const c=hp(t,1.35); shot(S,[c[0]+0.25,1.25,c[2]-L(1.3,1.15,k)],[c[0]+0.3,1.3,c[2]],38); });
  const rf=L(K.ruf,K.antw,0.5);
  add(K.ruf,rf,(S,k,t)=>{ const r=S.world.radio.position; const h=hp(t,1.5); shot(S,[r.x+0.55,r.y+L(0.2,0.26,k),r.z+0.36],[h[0],1.6,h[2]],46); });
  add(rf,K.antw,(S,k,t)=>{ const c=hp(t,1.64); shot(S,[c[0]+0.85,1.66,c[2]+L(0.55,0.45,k)],c,32); });
  add(K.antw,K.kratz,(S,k,t)=>{ const c=hp(t,1.6); shot(S,[c[0]+0.1,1.62,c[2]+1.15],[c[0]+0.1,1.55,c[2]],38); });
  // SZENE 9: Etwas vor der Tür – Klinke, er weicht zurück, Schatten unter der Tür, Stuhl wackelt
  const k1=L(K.kratz,K.bebt,0.5);
  add(K.kratz,k1,(S,k)=>{ shot(S,[CAB.x0+1.4,1.25,CAB.doorZ+0.75],[CAB.x0+0.05,1.15,CAB.doorZ+0.3],38); });
  add(k1,K.bebt,(S,k,t)=>{ const c=hp(t,1.5); shot(S,[c[0]+0.5,1.55,c[2]-1.25+k*0.2],[CAB.x0,1.2,CAB.doorZ],42); });
  add(K.bebt,K.ploetz,(S,k)=>{ shot(S,[CAB.x0+1.3,0.36,CAB.doorZ-0.35+k*0.15],[CAB.x0,0.35,CAB.doorZ],44); });
  const p1=L(K.ploetz,K.licht,0.33), p2=L(K.ploetz,K.licht,0.68);
  add(K.ploetz,p1,(S,k)=>{ const ch=S.world.chair.position; shot(S,[ch.x-1.7,1.05+k*0.15,ch.z-1.4],[ch.x,0.75,ch.z],40); });
  add(p1,p2,(S,k,t)=>{ const r=S.world.radio.position; shot(S,[r.x+0.4,r.y+0.28,r.z+L(0.45,0.38,k)],[r.x,r.y+0.12,r.z],36); });
  add(p2,K.schein,(S,k,t)=>{ const c=hp(t,1.62); shot(S,[c[0]-0.85,1.62,c[2]-L(0.45,0.38,k)],c,34); });
  // SZENE 10: Wiedersehen – Lampen zwischen den Bäumen, Tür geht auf, Gruppe steht davor, Bär weg, Stuhl steht still
  const l1=L(K.schein,K.auf,0.5);
  add(K.schein,l1,(S,k,t)=>{ shot(S,[DOOR[0]+0.3,1.6,DOOR[1]-2.2],[-6,1.4,1.0],44); S.world.lights.focus(-3,1,-2,14); },{ out:true });
  add(l1,K.auf,(S,k)=>{ shot(S,[CAB.x1-1.4,1.55,CAB.winZ+0.9],[CAB.x0,1.35,CAB.winZ],46); });
  const a1=L(K.auf,K.weg,0.5);
  add(K.auf,a1,(S,k,t)=>{ const c=hp(t,1.5); shot(S,[c[0]+0.35,1.6,c[2]+L(1.05,0.95,k)],[CAB.x0-1,1.3,CAB.doorZ],44); });
  add(a1,K.weg,(S,k)=>{ shot(S,[DOOR[0]-3.6,1.5,DOOR[1]+L(2.2,1.6,k)],[CAB.x0,1.25,CAB.doorZ],40); S.world.lights.focus(CAB.x0-2,1,CAB.doorZ,8); },{ out:true });
  add(K.weg,K.folge,(S,k)=>{ shot(S,[DOOR[0]+0.2,L(2.0,2.35,k),DOOR[1]-0.9],[DOOR[0]-5.5,0.4,DOOR[1]+6.5],44); S.world.lights.focus(DOOR[0]-3,0,DOOR[1]+3,10); },{ out:true });
  add(K.folge,K.end+0.5,(S,k)=>{ const ch=S.world.chair.position; const a=eio(k); shot(S,L3([CAB.x0+0.3,1.6,CAB.doorZ+0.4],[ch.x-1.2,1.1,ch.z-1.0],a),L3([CAB.x1-1,1.1,CAB.doorZ+0.6],[ch.x,0.75,ch.z],a),44); });
  SHOTS=A; }
export function shotInfo(){ return SHOTS.map(s=>[+s[0].toFixed(2),+s[1].toFixed(2),+(s[1]-s[0]).toFixed(2)]); }

// ---------------- Frame ----------------
export function filmFrame(S,time){ T=time; const t=time; let sh=SHOTS.find(s=>t>=s[0]&&t<s[1])||SHOTS[SHOTS.length-1];
  camOutside=!!sh[3].out; stage(S,t);
  const k=cl((t-sh[0])/(sh[1]-sh[0])); const kk=eio(L(0.08,0.92,k))*0+sm(k);
  if(!sh[3].out) S.world.lights.focus(8,1,-6,6);
  sh[2](S,kk,t); S.camera.updateMatrixWorld(true);
  if(!S.camFill){ S.camFill=new THREE.PointLight(0xffe2c4,0,4,2); S.scene.add(S.camFill); }
  S.camFill.intensity=stageArgs[1]?0.45:0; S.camFill.position.copy(S.camera.position).add(new THREE.Vector3(0,0.25,0));
  S.world.fx.update(S,t,stageArgs[0],{ inside:stageArgs[1], hide:[[CAB.x0+0.08,-1,CAB.z0+0.08],[CAB.x1-0.08,4.2,CAB.z1-0.08]], dir:[1,0,0.32] }); }
