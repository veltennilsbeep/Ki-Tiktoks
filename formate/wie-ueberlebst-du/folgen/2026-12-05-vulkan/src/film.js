import * as THREE from 'three';
import { P, cam, put, bikePose, face, lerpPose, cycle } from './stage.js';
import { SPOT } from './world.js';
import { HOUSE, FOG, LIGHT, GRADE } from './art.js';
import { VOLC, ASH } from './volcano.js';

// Vulkan: der ganze Film als Funktion der Zeit. Schnitte/Aktionen hängen an den Wort-Zeitstempeln (plan/timeline.json).
// Kamera-Regel: ca. 1,5 s pro Einstellung (nie > 2 s), in jeder Einstellung genau eine ruhige Bewegung, harte Schnitte.
let TL=null, SS=[], SE=[], WD=[];
export function setTimeline(tl){ TL=tl; SS=tl.sentences.map(s=>s.s); SE=tl.sentences.map(s=>s.e); WD=tl.words; }
const S_=i=>SS[i], E_=i=>SE[i];
const norm=s=>s.toLowerCase().replace(/[^a-zäöüß0-9]/g,'');
function w(i,prefix,end=false,frac=0.5){ const s=TL.sentences[i]; const p=norm(prefix);
  for(const x of WD){ if(x.s>=s.s-1e-3 && x.e<=s.e+1e-3 && norm(x.w).startsWith(p)) return end?x.e:x.s; }
  return s.s+(s.e-s.s)*frac; }
const cl=x=>Math.max(0,Math.min(1,x)), sm=t=>{t=cl(t);return t*t*(3-2*t);}, eo=t=>{t=cl(t);return 1-Math.pow(1-t,3);}, ei=t=>{t=cl(t);return t*t*t;}, eio=t=>{t=cl(t);return t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;};
const seg=(t,a,b)=>cl((t-a)/(b-a)); const L=(a,b,k)=>a+(b-a)*k; const L3=(a,b,k)=>a.map((v,i)=>v+(b[i]-v)*k);

// ---------- Kamera ----------
let T=0;
function shot(S,pos,tgt,fov,{shake=0.003,roll=0}={}){
  const n=(f,p)=>Math.sin(T*f+p)*0.6+Math.sin(T*f*2.37+p*1.7)*0.4;
  const p=pos.map((v,i)=>v+n(3.1+i*0.7,i)*shake), g=tgt.map((v,i)=>v+n(4.1+i*0.5,3+i)*shake*1.3);
  cam(S,p,g,fov,roll+n(5.3,9)*shake*40); }
const jolt=(t,a,dur=0.4)=>{ const k=(t-a)/dur; return k<0||k>1?0:Math.exp(-k*4)*(1-k); };
// Abschnitt [a,b] in gleich lange Einstellungen teilen (je <= 1.8 s); fns zyklisch, k = 0..1 innerhalb der Einstellung
function cuts(t,a,b,fns,maxLen=1.75){ const n=Math.max(1,Math.ceil((b-a)/maxLen)); const d=(b-a)/n; const i=Math.min(n-1,Math.floor((t-a)/d)); const k=cl((t-a-i*d)/d); return fns[i%fns.length](sm(k)*0.85+k*0.15,i); }
// Einstellungen an festen Zeitpunkten: list = [[t0, fn], ...]
function at(t,list,end){ for(let i=list.length-1;i>=0;i--){ if(t>=list[i][0]){ const t1=i+1<list.length?list[i+1][0]:end; const k=cl((t-list[i][0])/(t1-list[i][0])); return list[i][1](sm(k)*0.85+k*0.15,t-list[i][0]); } } return list[0][1](0,0); }
const orbitP=(c,r,h,a)=>[c[0]+Math.sin(a)*r,h,c[2]+Math.cos(a)*r];

// ---------- Zustand ----------
const HS=[SPOT.hero[0],0.14,SPOT.hero[1]];
const H=()=>window.S.C.hero;
function hand(ch,side='R'){ const v=new THREE.Vector3(); ch.primary[side+'hand'].getWorldPosition(v); return v; }
function headPos(ch){ const v=new THREE.Vector3(); ch.primary.head.getWorldPosition(v); return v; }
const VOL_TOP=[VOLC.x,VOLC.h+30,VOLC.z];
// Ausbruch: Vulkanzeit
let tExp=0;   // Zeitpunkt der Explosion (Wort "explodiert")
// Aschewand-Front (z) als Funktion der Zeit seit Explosion
function setFog(S,col,near,far){ const f=S.scene.fog; f.color.setHex(col); f.near=near; f.far=far; }
function reset(S,t,{ mood=1, age=-1, ash=0, front=-2000, fall=0, fallC=null, fog=null, inside=false, lava=null }={}){ const W=S.world;
  W.lights.mood(mood); W.sky.material.uniforms.uDark.value=mood; W.sky.material.uniforms.uT.value=t;
  for(const c of Object.values(S.C)) c.holder.visible=false; S.phone.visible=false; W.fx.reset();
  W.tornado.g.visible=false; W.debris.visible=false; W.hero.ruin.visible=false; W.hero.g.visible=true; W.hero.inner.visible=true;
  W.hero.bulb.intensity=0; W.hero.bulbM.emissiveIntensity=0.2; W.hero.hallLamp.intensity=inside?3.2:0; W.hero.stairL.intensity=0;
  W.hero.doorLeaf.rotation.y=0; W.hero.door.rotation.y=0;
  W.bike.visible=true; W.bike.position.set(SPOT.bike[0],0.14,SPOT.bike[1]); W.bike.rotation.set(0,-0.25,0.14); spinBike(W.bike,0,0);
  W.car.visible=true; W.car.position.set(SPOT.car[0],0.02,SPOT.car[1]); W.car.rotation.set(0,Math.PI,0); W.car.userData.body.rotation.set(0,0,0); W.car.userData.body.position.set(0,0,0); W.car.userData.rdoor.rotation.y=0;
  W.flyTree.visible=false;
  W.bins.forEach(b=>{ b.position.copy(b.userData.base); b.rotation.set(0,b.position.z>0?Math.PI:0,0); });
  W.trees.forEach((tr,i)=>{ tr.visible=true; const k=age>0?0.6:0.15; tr.userData.sway.rotation.set(0.03*k*Math.sin(t*1.7+i),0,0.04*k*Math.sin(t*1.3+i*1.3)); });
  W.houses.forEach(h=>{ h.roof.visible=true; h.roof.rotation.set(0,0,0); h.roof.position.y=h.roof.userData.y0; });
  W.volcano.set(age,t,{ lava });
  W.volcano.wall.set(front,t);
  W.volcano.ashfall.set(fallC||[0,0,0],t,{ dens:fall });
  W.volcano.smoke.set([0,0,0],t,0);
  ASH.value=ash; W.lights.sun.color.setHex(LIGHT.sunColor); const gu=S.post.grade.uniforms; gu.uSat.value=GRADE.saturation; gu.uHi.value.set(...GRADE.highlightTint); gu.uSh.value.set(...GRADE.shadowTint);
  // Vulkan-Glühen: Randlicht kommt aus Richtung Vulkan und wird orange, sobald er ausbricht
  const r=W.lights.rim; r.position.set(VOLC.x*0.2,40,VOLC.z*0.2); r.color.setHex(age>0?0xff7a3a:LIGHT.rimColor); r.intensity=age>0?L(1.3,2.6,cl(age/3)):LIGHT.rim;
  setFog(S,...(fog||[FOG.color,FOG.near,FOG.far]));
  S.scene.environmentIntensity=inside?0.35:0.8; S.exposure=null; S.fade=0; }

// Fahrrad / Auto (aus dem Tornado-Projekt übernommen)
function spinBike(b,dist,ph){ const u=b.userData; u.back.rotation.z=-dist/u.R; u.front.rotation.z=-dist/u.R; u.crank.rotation.z=-ph; }
function rideBike(S,x,y,z,ry,dist,ph,{ hectic=1 }={}){ const b=S.world.bike; b.visible=true; b.position.set(x,y,z); b.rotation.set(0,ry-Math.PI/2,0); spinBike(b,dist,ph);
  const ch=H(); put(ch,bikePose(ph,hectic,0),0,0,0,ry,{ seatY:0 });
  b.updateMatrixWorld(true); const seat=b.localToWorld(b.userData.saddle.clone()); const v=new THREE.Vector3(); ch.primary.lowerBody.getWorldPosition(v);
  ch.holder.position.add(seat.sub(v)).add(new THREE.Vector3(0,0.06,0)); ch.holder.updateMatrixWorld(true); return b; }
function inCar(S,ch,pose,lx,lz,{ seat=0.7 }={}){ const car=S.world.car; car.updateMatrixWorld(true); const p=car.localToWorld(new THREE.Vector3(lx,0,lz));
  put(ch,pose,p.x,0,p.z,car.rotation.y+Math.PI/2,{ seatY:car.position.y+seat }); }
function neighbors(S,{ pose=P.drive, wpose=P.sit }={}){ inCar(S,S.C.man,pose,0.05,-0.38); inCar(S,S.C.woman,wpose,0.05,0.38); }
const carL=(S,lx,ly,lz)=>{ const c=S.world.car; c.updateMatrixWorld(true); const v=c.localToWorld(new THREE.Vector3(lx,ly,lz)); return [v.x,v.y,v.z]; };

// Asche-Nebel-Stufen
const HAZE=[0x8b847c, 26, 190], THICK=[0x7d766f, 1.0, 13], MED=[0x857e76, 8, 75], AFTER=[0xb3aca2, 30, 230];

// ======================================================================
export function filmFrame(S,time){ T=time; const t=time; const W=S.world; const fx=W.fx; const hero=H();
  tExp=w(3,'explodiert');
  // ---------------- EINSTIEG: Gefahr zuerst (Vorgriff: Vulkan bricht aus), dann zur Hauptfigur ----------------
  if(t<S_(2)){ const tB=w(0,'bricht'); reset(S,t,{ mood:1, age:t+6, front:t<w(0,'bricht')?-2000:-190+t*6, fall:0.25, fallC:[0.6,0,5.6] });
    put(hero,P.scared,...HS,Math.PI+0.25);
    if(t<tB){ const k=eo(seg(t,0,tB)); W.lights.focus(10,2,-20,40); // nah am Krater, Kamera zieht zurück
      shot(S,[L(48,30,k),L(175,150,k),L(-120,-60,k)],[VOLC.x-2,L(205,215,k),VOLC.z],L(50,54,k),{ shake:0.3 }); return; }
    if(t<S_(1)+0.25){ const k=eio(seg(t,tB,S_(1)+0.25)); W.lights.focus(1,1,4,14); // über der Straße: vom Vulkan herunter zur Hauptfigur drehen
      const p=L3([3.5,9,15],[1.9,1.75,3.5],k); const g=L3(VOL_TOP,[0.6,1.6,5.6],eio(seg(t,tB+0.1,S_(1)+0.2)));
      shot(S,p,g,L(40,38,k),{ shake:0.02 }); return; }
    { const k=eo(seg(t,S_(1)+0.25,S_(2))); W.lights.focus(1,1,4,12); // "Wie überlebst du?" – ruhiger Bogen ums Gesicht
      const a=L(Math.PI+0.55,Math.PI+0.25,k); shot(S,orbitP([0.6,0,5.6],L(1.9,1.6,k),L(1.7,1.62,k),a),[0.6,1.55,5.6],36,{ shake:0.004 }); return; } }

  // ---------------- SZENE 1: draußen, Boden bebt, Berg explodiert, Aschewolke ----------------
  if(t<S_(5)){ const age=t-tExp; const tBebt=w(2,'bebt'); const quake=t>=tBebt-0.1? 0.03+0.05*jolt(t,tBebt-0.1,1.2) : 0;
    const md=age>0?L(0.2,1,sm(age/2.5)):0.2; const front=age>0? L(-230,-105,eo(seg(t,S_(4),E_(4)+1))) : -2000;
    reset(S,t,{ mood:md, age, front, fog:null });
    if(t>=tBebt-0.1) W.bins.forEach((b,i)=>{ if(Math.abs(b.userData.base.x)<25){ b.rotation.z=Math.sin(t*31+i)*0.06; b.position.y=b.userData.base.y+Math.abs(Math.sin(t*23+i))*0.04; } });
    if(t<S_(3)){ // ruhiger Nachmittag, Hauptfigur im Vorgarten; dann bebt der Boden
      put(hero,t<tBebt?P.look:P.scared,...HS,Math.PI-0.3); W.lights.focus(1,1,5,14);
      return at(t,[[S_(2),k=>shot(S,[L(-5.5,-4.2,k),1.35,L(1.2,2.0,k)],[0.4,1.3,5.4],40)],
        [L(S_(2),tBebt,0.55),k=>shot(S,[L(2.6,2.1,k),1.5,L(3.0,3.3,k)],[0.6,1.5,5.6],34)],
        [tBebt-0.1,k=>shot(S,[L(3.6,3.2,k),0.35,L(1.4,1.8,k)],[1.2,0.5,5.0],46,{ shake:quake*1.6 })]],S_(3)); }
    if(t<S_(4)){ // der Berg explodiert (Hauptfigur schaut hin)
      put(hero,age>0?P.shock:P.lookUp,...HS,Math.PI-0.15); W.lights.focus(0,1,2,24);
      const sh=0.02+0.12*jolt(t,tExp,0.7);
      return at(t,[[S_(3),k=>shot(S,[L(-0.8,-0.5,k),2.1,L(9.2,8.8,k)],[L(14,17,k),L(12,14,k),-51],46,{ shake:0.01+0.05*jolt(t,tExp,0.6) })],
        [tExp+0.35,k=>shot(S,[L(6,2,k),L(20,26,k),L(-20,-30,k)],[VOLC.x,L(190,240,k),VOLC.z],L(36,40,k),{ shake:sh })]],S_(4)); }
    // Eine riesige Aschewolke rollt auf dich zu
    put(hero,P.shock,...HS,Math.PI-0.1); W.lights.focus(0,1,0,30);
    return cuts(t,S_(4),S_(5),[
      k=>shot(S,[L(6,7.5,k),0.5,L(1.0,1.5,k)],[L(18,22,k),L(14,18,k),-80],44,{ shake:0.01 }),
      k=>shot(S,[L(-0.9,-0.5,k),L(1.9,1.8,k),L(8.0,7.6,k)],[L(4,8,k),L(10,12,k),-60],42,{ shake:0.008 }),
      k=>{ const a=L(Math.PI+0.5,Math.PI+0.2,k); shot(S,orbitP([0.6,0,5.6],L(1.5,1.25,k),1.62,a),[0.6,1.58,5.6],38,{ shake:0.006 }); }]); }

  // ---------------- OPTION 1: Fahrrad ----------------
  if(t<S_(8)){ const age=t-tExp; const tUnd=w(5,'und'), tDoch=S_(6), tKn=w(7,'knallst')+0.25; const t1=S_(5);
    const tRide=w(5,'fahrrad'); const V=7.0; const tStop=tKn;
    const dist=(tt)=>{ const d=Math.min(tt,tStop)-tRide; return d<=0?0: d<1.0? 0.5*V*d*d : V*0.5+V*(d-1.0); };
    const bz=4.55, bx=(tt)=>1.6-dist(tt);
    const front=t<E_(6)? L(-140,4.5,sm(seg(t,t1+0.5,E_(6)))) : L(4.5,60,seg(t,E_(6),E_(6)+1.5));
    const dense=sm(seg(t,E_(6)-0.6,S_(7)+0.4));
    const fog=dense>0? [THICK[0],L(HAZE[1],THICK[1],dense),L(HAZE[2],THICK[2],dense)] : HAZE;
    reset(S,t,{ mood:1, age, front: dense>0.9?-2000:front, fall:L(0.3,1,dense), fallC:[bx(t)-4,0,bz], fog }); W.car.visible=false;
    const xHit=bx(tStop)-0.9; const bin=W.bins.reduce((best,b)=>(b.userData.base.z>0&&Math.abs(b.userData.base.x-xHit)<Math.abs(best.userData.base.x-xHit))?b:best,W.bins[0]);
    if(t>S_(6)){ bin.position.set(xHit,0.14,bz); bin.rotation.set(0,0.3,0); }
    if(t<tRide){ // läuft zum Fahrrad
      const k=seg(t,t1,tRide); const hx=L(0.6,2.15,eo(k)), hz=L(5.6,6.0,eo(k));
      put(hero, k<0.8? cycle('run',(t-t1)*12) : P.pushDoor, hx,0.14,hz, L(Math.PI,1.7,eo(k*1.6))); W.lights.focus(2,1,6,8);
      return at(t,[[t1,k=>shot(S,[L(-1.8,-1.2,k),1.5,L(2.4,3.0,k)],[L(0.8,2.0,k),1.1,5.9],42,{ shake:0.006 })],
        [L(t1,tRide,0.55),k=>shot(S,[L(0.6,1.0,k),1.3,L(8.4,8.2,k)],[2.5,0.9,6.2],40,{ shake:0.006 })]],tRide); }
    if(t<tDoch){ // fährt los, so schnell er kann
      const x=bx(t); const ph=(t-tRide)*11+dist(t)*1.5; rideBike(S,x,0.14,bz,-Math.PI/2,dist(t),ph); W.lights.focus(x,1,4,14);
      if(t<tRide+0.6){ W.bike.rotation.z+=0.1*(1-eo(seg(t,tRide,tRide+0.5))); }
      return cuts(t,tRide,tDoch,[
        k=>shot(S,[x-L(4.6,4.0,k),1.2,1.8],[x-2.0,1.0,4.6],40,{ shake:0.01 }),
        k=>shot(S,[x-L(6.0,5.0,k),0.8,3.2],[x+10,L(5,7,k),2.0],46,{ shake:0.012 }),
        k=>shot(S,[x+L(1.6,2.0,k),2.4,6.8],[x-1.5,1.0,4.5],42,{ shake:0.01 })]); }
    if(t<S_(7)){ // die Aschewolke holt ihn ein
      const x=bx(t); const ph=(t-tRide)*12+dist(t)*1.6; rideBike(S,x,0.14,bz,-Math.PI/2,dist(t),ph); W.lights.focus(x,1,2,26);
      return cuts(t,S_(6),S_(7),[
        k=>shot(S,[x+L(4,3,k),1.3,5.3],[x-12,L(5,6,k),1.5],46,{ shake:0.012 }),
        k=>{ const hd=headPos(hero).toArray(); shot(S,[hd[0]-L(0.9,1.1,k),hd[1]+0.15,hd[2]+1.7],[hd[0],hd[1]-0.05,hd[2]],L(42,38,k),{ shake:0.02 }); }]); }
    // Du siehst nichts mehr ... und knallst gegen eine Mülltonne
    const kc=t-tStop;
    if(t<tStop){ const x=bx(t); const ph=(t-tRide)*12+dist(t)*1.6; rideBike(S,x,0.14,bz,-Math.PI/2,dist(t),ph,{ hectic:1.4 }); W.lights.focus(x,1,4,8);
      const tUnd2=w(7,'und');
      return at(t,[[S_(7),k=>{ const hd=headPos(hero).toArray(); shot(S,[hd[0]-L(1.4,1.1,k),hd[1]+0.15,hd[2]+L(0.5,0.3,k)],[hd[0],hd[1]-0.05,hd[2]],38,{ shake:0.02 }); }],
        [L(S_(7),tUnd2,0.5),k=>shot(S,[xHit-L(3.4,3.0,k),0.8,2.4],[xHit+1.5,0.8,4.6],44,{ shake:0.012 })]],tStop); }
    { // Aufprall: Rad stoppt, er fliegt über den Lenker, Tonne kippt
      const xs=bx(tStop); const b=W.bike; b.visible=true; b.position.set(xs,0.14,bz); b.rotation.set(0,-Math.PI,0); b.rotateZ(-0.5*Math.min(1,kc/0.4)); b.position.y=0.14+0.2*Math.sin(Math.min(1,kc/0.4)*Math.PI);
      spinBike(b,dist(tStop)+kc*3,tStop*14);
      const fl=eo(seg(kc,0,0.5)); const hx=L(xs,xs-3.0,fl), hy=0.14+Math.sin(Math.min(1,kc/0.5)*Math.PI)*0.9;
      put(hero,kc<0.5?P.leap:P.shock,hx,0,bz,-Math.PI/2); hero.holder.position.y=hy; hero.holder.rotateX(L(0.3,1.45,eo(seg(kc,0,0.55)))); if(kc>0.5) hero.holder.position.y=0.25;
      bin.position.set(xHit-L(0,0.8,eo(seg(kc,0,0.5))),0.14+0.3*eo(seg(kc,0,0.4)),bz+0.2*eo(seg(kc,0,0.5))); bin.rotation.set(0,0.3,0); bin.rotateZ(L(0,1.5,eo(seg(kc,0,0.45))));
      fx.star([xHit,0.9,bz],[xHit+2,1.4,0],kc,{ size:1.2 }); W.lights.focus(xs,1,4,8);
      if(kc<0.6) shot(S,[xs-1.2,0.9,L(1.6,1.8,kc/0.6)],[xs-1.0,0.6,4.6],44,{ shake:0.03+0.1*jolt(t,tStop,0.4) });
      else shot(S,[xs-L(5.4,5.8,seg(kc,0.6,1.6)),L(1.9,2.3,seg(kc,0.6,1.6)),L(2.4,2.1,seg(kc,0.6,1.6))],[xs-2.2,0.3,4.6],46,{ shake:0.004 });
      return; } }

  // ---------------- OPTION 2: Nachbarn im Auto ----------------
  if(t<S_(12)){ const age=t-tExp; const tRueck=w(9,'rücksitz'), tVer=w(10,'verstopft'), tMot=w(10,'motor'), tBleibt=w(11,'bleibt');
    const tGo=E_(9)-0.15; const tStall=tVer+0.15, tStop=w(11,'stehen');
    // Fahrt: losfahren, dann ruckelnd ausrollen bis "stehen"
    const v0=6;
    const drive=(tt)=>{ if(tt<tGo) return 0; const a=Math.min(tt,tStall)-tGo; let d=a<1.2?0.5*(v0/1.2)*a*a:v0*0.6+v0*(a-1.2);
      if(tt>tStall){ const u=Math.min(tt,tStop)-tStall, D=tStop-tStall; d+=v0*(u-u*u/(2*D)) - 0.25*Math.sin(u*9)*(1-u/D); } return d; };
    const dd=drive(t); W.car.position.x=SPOT.car[0]-dd;
    reset(S,t,{ mood:1, age, fall:1, fallC:[SPOT.car[0]-dd-3,0,1.5], fog:MED, ash:0.25 }); W.car.position.x=SPOT.car[0]-dd; W.car.userData.wheels.forEach(wh=>wh.rotation.z=-dd/0.33); W.bike.visible=false;
    const cx=W.car.position.x;
    // stotternder Motor: Karosserie ruckelt
    if(t>tStall&&t<tStop+0.6){ const b=W.car.userData.body; b.rotation.z=0.015*Math.sin(t*38)*Math.max(0,Math.sin((t-tStall)*5)); b.position.y=0.01*Math.abs(Math.sin(t*41)); }
    const smk=t>tVer? sm(seg(t,tVer,tVer+0.6)) : 0; W.volcano.smoke.set(carL(S,1.85,0.95,0),t,smk);
    const pass=t>=tRueck;
    if(t<S_(9)){ // Nachbarn sitzen schon im Auto
      neighbors(S,{ pose:P.drive, wpose:P.sitTurn }); put(hero,P.scared,-6.8,0.14,4.6,Math.PI+0.9); W.lights.focus(-9,1,2,10);
      return cuts(t,S_(8),S_(9),[
        k=>shot(S,carL(S,L(5.2,4.4,k),1.95,L(-1.4,-0.9,k)),carL(S,0,1.0,0),40,{ shake:0.005 }),
        k=>shot(S,[L(-5.6,-6.2,k),1.65,L(7.2,7.0,k)],carL(S,0,0.9,0),42,{ shake:0.004 })]); }
    if(t<S_(10)){ // springt auf den Rücksitz
      neighbors(S,{ pose:P.sitTurn, wpose:P.sitTurn }); W.lights.focus(-9,1,2,8);
      const tL=L(S_(9),tRueck,0.35); W.car.userData.rdoor.rotation.y=-L(0,1.0,eo(seg(t,tL-0.2,tL+0.15)))*(1-sm(seg(t,tRueck+0.35,S_(10))));
      if(t<tL){ const k=seg(t,S_(9),tL); put(hero,cycle('run',(t-S_(9))*12),L(-6.8,-8.4,k),0.14,L(4.6,3.4,k),Math.PI+0.7); }
      else if(!pass){ const k=seg(t,tL,tRueck); const p=carL(S,-0.6,0,-1.6), q=carL(S,-0.9,0,-0.3); put(hero,P.leap,L(p[0],q[0],ei(k)),0.02+Math.sin(k*Math.PI)*0.25,L(p[2],q[2],ei(k)),Math.PI); }
      else inCar(S,hero,P.sit,-1.0,-0.35);
      return at(t,[[S_(9),k=>shot(S,[L(-5.4,-5.8,k),1.4,6.6],carL(S,-0.5,0.9,-0.6),42,{ shake:0.006 })],
        ],S_(10)); }
    neighbors(S,{ pose:P.drive, wpose:t<tVer?P.sit:P.sitShock }); inCar(S,hero,t<tVer?P.sit:P.sitShock,-1.0,-0.35);
    if(t<S_(11)){ // Asche verstopft den Motor: Rauch aus der Motorhaube
      W.lights.focus(cx-2,1,2,10);
      return at(t,[[S_(10),k=>shot(S,carL(S,L(4.6,3.4,k),1.5,L(-1.8,-1.4,k)),carL(S,1.7,0.9,0),44,{ shake:0.01 })]],S_(11)); }
    // Auto bleibt mitten auf der Straße stehen
    W.lights.focus(cx,1,1,12);
    return cuts(t,S_(11),E_(11)+0.12,[
      k=>shot(S,carL(S,-0.9,1.38,L(-0.05,0.1,k)),carL(S,6,0.95,0.1),58,{ shake:0.01 }),
      k=>shot(S,[cx+L(-2,1,k),L(6,7,k),L(-8,-9,k)],[cx,0.6,1.6],40,{ shake:0.004 })]); }

  // ---------------- OPTION 3: ins Haus, alles dicht ----------------
  { const tHaus=w(12,'haus'), tSchl=w(12,'schließt'), tRaus=w(14,'raus'), tGrau=w(15,'grau');
    const doorX=HOUSE.doorX, frontZ=HOUSE.z-HOUSE.d/2;
    if(t<S_(13)){ const age=t-tExp; reset(S,t,{ mood:1, age, front:L(-150,-60,seg(t,S_(12),S_(13))), fall:0.35, fallC:[1,0,5], fog:HAZE, inside:t>=tSchl-0.4 });
      if(t<tSchl-0.4){ // rennt ins Haus
        const k=seg(t,S_(12),tSchl-0.4); const p=L3([0.6,0.14,5.6],[doorX,0.32,frontZ+0.45],eo(k)); put(hero,cycle('run',(t-S_(12))*12),p[0],p[1],p[2],face(doorX-0.6,frontZ-5.6));
        W.hero.doorLeaf.rotation.y=-1.7*eo(seg(t,S_(12)+0.3,S_(12)+0.9)); W.lights.focus(1,1,7,10);
        return at(t,[[S_(12),k2=>shot(S,[L(-1.6,-0.8,k2),1.7,L(2.4,3.2,k2)],[p[0],1.2,p[2]+1],42,{ shake:0.01 })],
          [L(S_(12),tSchl-0.4,0.5),k2=>shot(S,[L(-0.8,-0.4,k2),1.5,L(6.4,6.8,k2)],[doorX,1.3,frontZ],40,{ shake:0.006 })]],tSchl-0.4); }
      // drinnen: Tür zu, Fenster neben der Tür zu (Flur)
      const k=seg(t,tSchl-0.4,S_(13)); W.hero.doorLeaf.rotation.y=-1.7*(1-eo(seg(t,tSchl-0.4,tSchl+0.2)));
      const tTurn=L(tSchl,S_(13),0.5);
      if(t<tTurn) put(hero,t<tSchl+0.4?P.pushDoor:P.look,doorX,0.3,frontZ+0.75,Math.PI); else put(hero,P.scared,doorX,0.3,frontZ+0.6,0.15);
      W.lights.focus(1.6,1,11,6);
      return at(t,[[tSchl-0.4,k2=>shot(S,[L(1.45,1.6,k2),1.75,L(13.0,12.6,k2)],[doorX,1.3,frontZ+0.3],46,{ shake:0.004+0.04*jolt(t,tSchl+0.15,0.35) })],
        [tTurn,k2=>shot(S,[L(1.3,1.6,k2),1.62,L(12.0,11.7,k2)],[doorX,1.5,frontZ+0.6],40,{ shake:0.003 })]],S_(13)); }
    if(t<S_(14)){ // Draußen regnet es Asche (Haus von außen, Licht an, Asche legt sich)
      const age=t-tExp; const k0=seg(t,S_(13),S_(14)); reset(S,t,{ mood:1, age, fall:1, fallC:[1,0,4], fog:MED, ash:L(0.25,0.5,k0) });
      W.hero.hallLamp.intensity=1.5; W.bike.visible=false; W.lights.focus(1,1,7,14);
      return cuts(t,S_(13),S_(14),[
        k=>shot(S,[L(-6,-4.5,k),1.6,L(-1.5,-1.2,k)],[1,2.0,9.5],42,{ shake:0.003 }),
        k=>shot(S,[L(3.2,2.8,k),L(0.6,0.9,k),7.2],[1.0,0.5,6.0],44,{ shake:0.003 })]); }
    // ---- 3 Tage später: alles grau ----
    reset(S,t,{ mood:0.35, age:40, lava:0.15, fall:0.12, fallC:[1,0,5], fog:AFTER, ash:1 }); W.volcano.set(-1,t); W.car.visible=true; W.bike.visible=false; S.post.grade.uniforms.uHi.value.set(1,1,1); S.post.grade.uniforms.uSh.value.set(0.96,0.98,1.02);
    W.trees.forEach(tr=>tr.userData.sway.rotation.set(0,0,0)); W.lights.sun.color.setHex(0xe9e4da); S.post.grade.uniforms.uSat.value=0.62;
    if(t<S_(15)){ // Tür geht auf, er tritt hinaus
      const k=seg(t,S_(14),S_(15)); W.hero.doorLeaf.rotation.y=-1.7*eo(seg(t,S_(14)+0.2,S_(14)+0.9));
      const kw=seg(t,S_(14)+0.35,S_(15)); const p=L3([doorX,0.32,frontZ+0.6],[1.0,0.14,6.4],eo(kw)); put(hero,kw>0&&kw<0.95?cycle('walk',(t-S_(14))*8):P.look,...p,Math.PI);
      W.lights.focus(1,1,7,10);
      return at(t,[[S_(14),k2=>shot(S,[L(2.9,2.6,k2),1.5,L(4.6,5.0,k2)],[doorX,1.4,frontZ],42,{ shake:0.003 })],
        [L(S_(14),S_(15),0.5),k2=>shot(S,[L(-1.2,-0.6,k2),1.4,L(3.2,3.4,k2)],[p[0],1.4,p[2]],40,{ shake:0.003 })]],S_(15)); }
    if(t<S_(16)){ // die ganze Stadt ist grau, aber du lebst
      put(hero,t<tGrau?P.look:P.shrug,1.0,0.14,6.4,Math.PI+0.3); W.lights.focus(1,1,4,24);
      return at(t,[[S_(15),k=>shot(S,[L(-4,-6,k),L(5,7.5,k),L(-1,-2,k)],[1.0,L(2,3,k),5],48,{ shake:0.002 })],
        [L(S_(15),S_(16),0.5),k=>{ const hd=headPos(hero).toArray(); shot(S,orbitP([1.0,0,6.4],L(1.8,1.5,k),1.65,L(Math.PI+0.6,Math.PI+0.2,k)),[hd[0],hd[1]-0.08,hd[2]],36,{ shake:0.003 }); }]],S_(16)); }
    // Schluss: Welche Option hättest du gewählt?
    put(hero,P.shrug,1.0,0.14,6.4,Math.PI+0.15); W.lights.focus(1,1,4,14);
    return at(t,[[S_(16),k=>shot(S,[L(-1.8,-1.4,k),1.5,L(2.6,3.0,k)],[1.0,1.5,6.4],L(46,40,k),{ shake:0.002 })],
      [L(S_(16),TL.duration,0.5),k=>shot(S,[L(1.4,1.2,k),1.62,L(4.2,4.6,k)],[1.0,1.6,6.4],L(36,32,k),{ shake:0.002 })]],E_(16)+1); }
}
