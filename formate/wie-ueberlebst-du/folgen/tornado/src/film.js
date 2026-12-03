import * as THREE from 'three';
import { P, cam, put, bikePose, stairPose, face, lerpPose, cycle } from './stage.js';
import { SPOT, CELLAR } from './world.js';
import { HOUSE, LIGHT } from './art.js';

// Der ganze Film als Funktion der Zeit. Alle Schnitte/Aktionen hängen an den Wort-Zeitstempeln der echten Sprachaufnahme.
let TL=null, SS=[], SE=[], WD=[];
export function setTimeline(tl){ TL=tl; SS=tl.sentences.map(s=>s.s); SE=tl.sentences.map(s=>s.e); WD=tl.words; }
const S_=i=>SS[i], E_=i=>SE[i];
const norm=s=>s.toLowerCase().replace(/[^a-zäöüß0-9]/g,'');
function w(i,prefix,end=false,frac=0.5){ const s=TL.sentences[i]; const p=norm(prefix);
  for(const x of WD){ if(x.s>=s.s-1e-3 && x.e<=s.e+1e-3 && norm(x.w).startsWith(p)) return end?x.e:x.s; }
  return s.s+(s.e-s.s)*frac; }

const cl=x=>Math.max(0,Math.min(1,x)), sm=t=>{t=cl(t);return t*t*(3-2*t);}, eo=t=>{t=cl(t);return 1-Math.pow(1-t,3);}, ei=t=>{t=cl(t);return t*t*t;}, eio=t=>{t=cl(t);return t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;};
const seg=(t,a,b)=>cl((t-a)/(b-a)); const L=(a,b,k)=>a+(b-a)*k; const L3=(a,b,k)=>a.map((v,i)=>v+(b[i]-v)*k);
const add=(a,b)=>a.map((v,i)=>v+b[i]);

// ---------- Kamera mit dezentem, deterministischem Wackeln ----------
let T=0;
function shot(S,pos,tgt,fov,{shake=0.004,roll=0}={}){
  const n=(f,p)=>Math.sin(T*f+p)*0.6+Math.sin(T*f*2.37+p*1.7)*0.4;
  const p=pos.map((v,i)=>v+n(3.1+i*0.7,i)*shake), g=tgt.map((v,i)=>v+n(4.1+i*0.5,3+i)*shake*1.3);
  cam(S,p,g,fov,roll+n(5.3,9)*shake*40); }
const jolt=(t,a,dur=0.6)=>{ const k=(t-a)/dur; return k<0||k>1?0:Math.exp(-k*4)*(1-k); };

// ---------- Zustand ----------
const HS=[SPOT.hero[0],0.14,SPOT.hero[1]];
function reset(S,t,{ mood=1, ruin=false, inside=false }={}){ const W=S.world;
  W.lights.mood(mood); W.sky.material.uniforms.uDark.value=mood; W.sky.material.uniforms.uT.value=t;
  for(const c of Object.values(S.C)) c.holder.visible=false; S.phone.visible=false; W.fx.reset();
  W.tornado.g.visible=false;
  W.hero.g.visible=!ruin; W.hero.ruin.visible=ruin; W.debris.visible=ruin; W.hero.inner.visible=true;
  W.hero.bulb.intensity=0; W.hero.bulbM.emissiveIntensity=0.2; W.hero.hallLamp.intensity=0; W.hero.stairL.intensity=0;
  W.hero.doorLeaf.rotation.y=0; W.hero.door.rotation.y=0;
  W.hero.shelves.forEach(s=>s.items.forEach(it=>{ it.position.copy(it.userData.base.p); it.rotation.copy(it.userData.base.r); }));
  W.bike.visible=true; W.bike.position.set(SPOT.bike[0],0.14,SPOT.bike[1]); W.bike.rotation.set(0,-0.25,0.14); spinBike(W.bike,0,0);
  W.car.visible=true; W.car.position.set(SPOT.car[0],0.02,SPOT.car[1]); W.car.rotation.set(0,Math.PI,0); W.car.userData.body.rotation.set(0,0,0); W.car.userData.body.position.set(0,0,0); W.car.userData.rdoor.rotation.y=0;
  W.flyTree.position.set(SPOT.tree[0],0.1,SPOT.tree[1]); W.flyTree.rotation.set(0,0.4,0);
  W.bins.forEach(b=>{ b.position.copy(b.userData.base); b.rotation.set(0,b.position.z>0?Math.PI:0,0); });
  W.trees.forEach(tr=>{ tr.userData.sway.rotation.set(0,0,0); tr.visible=true; });
  W.houses.forEach(h=>{ h.roof.visible=true; h.roof.rotation.set(0,0,0); h.roof.position.y=h.roof.userData.y0; });
  if(ruin) ruinWorld(S);
  S.scene.environmentIntensity=inside?0.35:0.8; S.exposure=null; S.fade=0; }
// Verwüstete Nachbarschaft (nach dem Tornado)
function ruinWorld(S){ const W=S.world;
  W.houses.forEach((h,i)=>{ if(Math.abs(h.x)<60 && (i%3!==1)){ h.roof.visible=(i%3===2); if(h.roof.visible){ h.roof.rotation.set(0.12,0.2,-0.08); h.roof.position.y=h.roof.userData.y0-0.5; } } });
  W.trees.forEach((tr,i)=>{ if(Math.abs(tr.position.x)<11&&tr.position.z>0){ tr.visible=false; return; } if(Math.abs(tr.position.x)<60){ if(i%2===0) tr.userData.sway.rotation.set(1.45,0,0.3*(i%3-1)); else tr.userData.sway.rotation.set(0.2,0,0.15); } });
  W.bins.forEach((b,i)=>{ if(Math.abs(b.position.x)<60){ b.position.x+=Math.sin(i*7)*2.5; b.position.z+=Math.cos(i*5)*1.5; b.rotation.set(Math.PI/2,i,0); b.position.y=0.4; } });
  W.car.position.set(-10.5,0.25,4.6); W.car.rotation.set(0.08,Math.PI+0.5,0.16); W.bike.visible=false; W.flyTree.visible=false; }
// Sturm: Tornado, Wind-Blätter, Bäume, Mülltonnen
function storm(S,t,tp,{ str=1, wind=null, bend=[12,5] }={}){ const W=S.world; W.tornado.g.visible=!!tp; W.flyTree.visible=true;
  if(tp) W.tornado.set(tp[0],tp[1],t,{ bend });
  W.trees.forEach((tr,i)=>{ const u=tr.userData; const d=tp?Math.hypot(tr.position.x-tp[0],tr.position.z-tp[1]):999; const k=str*(0.35+1.6/(1+Math.pow(d/45,2)));
    u.sway.rotation.set(0.05*k*Math.sin(t*2.3+i)+0.04*k, 0, 0.06*k*Math.sin(t*1.7+i*1.3)+0.05*k); });
  if(tp) W.bins.forEach((b,i)=>{ const d=Math.hypot(b.userData.base.x-tp[0],b.userData.base.z-tp[1]); if(d<30){ const k=sm((30-d)/18); const a=t*2.5+i;
      b.position.set(b.userData.base.x+Math.cos(a)*k*3, b.userData.base.y+k*k*8+Math.sin(t*3+i)*k, b.userData.base.z+Math.sin(a)*k*3); b.rotation.set(t*3*k+i,t*2*k,t*4*k); } });
  if(wind) W.fx.wind(wind.c,t,{ size:wind.size||[34,5,26], dir:wind.dir||[1,0,0.35], str:wind.str??str, speed:wind.speed||11 }); }
// Tornado-Pfade je Abschnitt
const TOR_A=(t)=>[L(80,48,cl(t/16)),L(-270,-150,cl(t/16))];

// ---------- Figuren-Hilfen ----------
const H=()=>window.S.C.hero;
function hand(ch,side='R'){ const v=new THREE.Vector3(); ch.primary[side+'hand'].getWorldPosition(v); return v; }
function headPos(ch){ const v=new THREE.Vector3(); ch.primary.head.getWorldPosition(v); return v; }
function holdPhone(S,ch,{ up=0 }={}){ const ph=S.phone; ph.visible=true; const h=hand(ch,'R'), hd=headPos(ch); ch.primary.Rhand.updateMatrixWorld(true);
  const fwd=new THREE.Vector3(0,0,1).applyQuaternion(ch.holder.quaternion);
  ph.position.copy(h).addScaledVector(fwd,0.07); ph.position.y+=0.05; const eye=hd.clone().add(new THREE.Vector3(0,0.06+up,0)).addScaledVector(fwd,0.1); ph.lookAt(eye); }
function spinBike(b,dist,ph){ const u=b.userData; u.back.rotation.z=-dist/u.R; u.front.rotation.z=-dist/u.R; u.crank.rotation.z=-ph; }
function rideBike(S,x,y,z,ry,dist,ph,{ tilt=0, pitch=0, hectic=1, fly=0 }={}){ const b=S.world.bike; b.visible=true; b.position.set(x,y,z); b.rotation.set(0,ry-Math.PI/2,0); b.rotateX(tilt); b.rotateZ(pitch); spinBike(b,dist,ph);
  const ch=H(); put(ch,bikePose(ph,hectic,fly),0,0,0,ry,{ seatY:0 }); // erst Pose, dann an den Sattel hängen
  b.updateMatrixWorld(true); const seat=b.localToWorld(b.userData.saddle.clone()); const v=new THREE.Vector3(); ch.primary.lowerBody.getWorldPosition(v);
  ch.holder.position.add(seat.sub(v)).add(new THREE.Vector3(0,0.06,0)); ch.holder.rotation.set(0,ry,0); ch.holder.rotateX(-tilt*0); ch.holder.rotateZ(0); ch.holder.updateMatrixWorld(true);
  // Lage des Rads auf die Figur übertragen (Kippen im Flug)
  if(tilt||pitch){ const q=b.quaternion.clone().multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(0,Math.PI/2,0))); const piv=b.localToWorld(b.userData.saddle.clone());
    ch.holder.quaternion.copy(q); ch.holder.updateMatrixWorld(true); const v2=new THREE.Vector3(); ch.primary.lowerBody.getWorldPosition(v2); ch.holder.position.add(piv.sub(v2).add(new THREE.Vector3(0,0.06,0))); ch.holder.updateMatrixWorld(true); }
  return b; }
function carPos(S){ return S.world.car.position; }
function inCar(S,ch,pose,lx,lz,{ seat=0.7 }={}){ const car=S.world.car; car.updateMatrixWorld(true); const p=car.localToWorld(new THREE.Vector3(lx,0,lz));
  put(ch,pose,p.x,0,p.z,car.rotation.y+Math.PI/2,{ seatY:car.position.y+seat }); const b=car.userData.body;
  if(b.position.y||b.rotation.z){ ch.holder.position.y+=b.position.y; } }
function neighbors(S,{ pose=P.drive, wpose=P.sit }={}){ inCar(S,S.C.man,pose,0.05,-0.38); inCar(S,S.C.woman,wpose,0.05,0.38); }
const carL=(S,lx,ly,lz)=>{ const c=S.world.car; c.updateMatrixWorld(true); const v=c.localToWorld(new THREE.Vector3(lx,ly,lz)); return [v.x,v.y,v.z]; };

// Treppe: Höhe der Füße über der Kellertreppe bei z
const C=CELLAR; const y0=0.3;
const stairY=(z)=>{ const k=cl((z-C.sz0)/(C.sz1-C.sz0)); return L(y0,C.y,k); };

// ======================================================================
export function filmFrame(S,time){ T=time; const t=time; const W=S.world; const fx=W.fx; const hero=H();
  // ---------------- EINSTIEG: Gefahr zuerst, Schwung zur Hauptfigur ----------------
  if(t<S_(2)){ reset(S,t,{ mood:1 }); const tp=[55,-190]; const tK=w(0,'kommt');
    storm(S,t,tp,{ wind:{ c:[2,0.2,0], dir:[0.5,0,1] } });
    put(hero,P.lookUp,...HS,Math.PI-0.15);
    if(t<tK){ W.lights.focus(10,2,-20,40); const k=eo(seg(t,0,tK));
      shot(S,[L(9,8,k),L(1.6,2.0,k),L(4.4,3.8,k)],[tp[0]-6,L(46,50,k),tp[1]],L(52,48,k),{ shake:0.015 }); return; }
    if(t<S_(1)){ const k=eio(seg(t,tK,S_(1)));
      const a=[8,2.0,3.8], b=[2.1,1.65,3.0]; const p=L3(a,b,k); p[1]+=Math.sin(k*Math.PI)*1.2;
      const g=L3([tp[0]-6,52,tp[1]],[0.6,1.62,5.6],eio(seg(t,tK,S_(1)-0.1)));
      W.lights.focus(L(8,1,k),1,L(-20,4,k),L(40,14,k)); shot(S,p,g,L(42,40,k),{ shake:0.02, roll:-12*Math.sin(k*Math.PI) }); return; }
    // "Wie überlebst du?" – Orbit um die Hauptfigur
    W.lights.focus(1,1,5,12); const k=eio(seg(t,S_(1),S_(2))); const a=L(-0.55,0.45,k), r=L(2.5,2.2,k);
    shot(S,[0.6+Math.sin(a)*r,L(1.55,1.75,k),5.6-Math.cos(a)*r],[0.6,1.6,5.6],L(42,38,k),{ shake:0.006 }); return; }

  // ---------------- SZENE 1: draußen, Himmel wird dunkel, Tornado, Handy ----------------
  if(t<S_(5)){ const md=t<S_(3)?L(0.15,1,sm(seg(t,S_(2),E_(2)))):1; reset(S,t,{ mood:md }); const tp=TOR_A(t-S_(2)); const ws=L(0.3,1,md);
    storm(S,t,tp,{ str:ws, wind:{ c:[0,0.2,3], dir:[0.6,0,1], str:ws } });
    const tAls=w(2,'als'), tDir=w(3,'direkt'), tAber=w(4,'aber');
    if(t<tAls){ put(hero,P.stand,...HS,Math.PI-0.2); W.lights.focus(0,1,4,16); const k=eo(seg(t,S_(2),tAls));
      shot(S,[L(-6,-4.6,k),L(1.0,1.25,k),L(0.8,1.6,k)],[0.4,1.15,5.4],38,{ shake:0.004 }); return; }
    if(t<S_(3)){ put(hero,P.lookUp,...HS,Math.PI-0.2); W.lights.focus(0,1,4,16); const k=eo(seg(t,tAls,S_(3)));
      shot(S,[0.9,L(1.1,0.8,k),8.6],[L(0.5,0.0,k),L(3.0,9.0,k),-10],L(52,58,k),{ shake:0.004 }); return; }
    if(t<tDir){ put(hero,P.lookUp,...HS,Math.PI-0.15); W.lights.focus(0,1,4,16); const k=eio(seg(t,S_(3),tDir));
      // Kamera fährt von der Hauptfigur zum Tornado
      shot(S,L3([1.6,1.72,6.4],[0.9,2.3,2.0],k),L3([0.55,1.65,5.6],[tp[0],30,tp[1]],k),L(40,34,k),{ shake:0.005 }); return; }
    if(t<S_(4)){ put(hero,P.lookUp,...HS,Math.PI-0.15); W.lights.focus(0,1,-5,30); const k=eo(seg(t,tDir,S_(4)));
      shot(S,[0.8,L(3.2,3.8,k),L(3.0,2.4,k)],[tp[0]*0.9,L(40,38,k),tp[1]],L(34,30,k),{ shake:0.008 }); return; }
    // Handy (umgedreht, Rücken zum Tornado)
    const ry=0.1;
    if(t<tAber){ put(hero,P.phone,...HS,ry); holdPhone(S,hero); W.lights.focus(0.6,1,5.6,6); const ph=S.phone.position; const k=eo(seg(t,S_(4),tAber));
      shot(S,[ph.x-0.12,ph.y+L(0.32,0.26,k),ph.z-L(0.36,0.3,k)],[ph.x,ph.y-0.01,ph.z],L(40,34,k),{ shake:0.003 }); return; }
    { const k=eio(seg(t,tAber,tAber+0.75)); put(hero,lerpPose(P.phone,P.phoneUp,eo(seg(t,tAber+0.5,S_(5)))),...HS,ry); holdPhone(S,hero); W.lights.focus(0.6,1,4,14);
      const ph=S.phone.position.toArray(); const hd=headPos(hero).toArray();
      shot(S,[L(1.25,1.45,k),L(1.15,1.62,k),L(6.6,6.85,k)],L3(ph,hd,k),L(36,40,k),{ shake:0.004 }); return; } }

  // ---------------- OPTION 1: Fahrrad ----------------
  if(t<S_(9)){ reset(S,t,{ mood:1 }); W.car.visible=false; const tUnd=w(5,'und'), tIn=w(7,'luft'), t1=S_(5);
    const tRide=tUnd+0.25; const V=7.5;
    const dist=(tt)=>{ const d=tt-tRide; return d<=0?0: d<1.2? 0.5*(V/1.2)*d*d : V*0.6+V*(d-1.2); };
    const bx=(tt)=>1.6-dist(tt), bz=4.55;
    const tLift=w(7,'hebt'); const torX=(tt)=>bx(Math.min(tt,tLift))+L(48,17,sm(seg(tt,S_(6),tLift+0.2)))- (tt>tLift? 5*(tt-tLift):0);
    const tp=[torX(t), L(-24,-6,sm(seg(t,t1,tLift)))];
    storm(S,t,tp,{ wind:{ c:[bx(t)-4,0.2,2], dir:[-1,0,0.15], speed:14 } });
    const tMount=L(t1,tUnd,0.5);
    if(t>=tMount && t<tUnd){ // schwingt sich aufs Rad (nah, seitlich)
      const k=seg(t,tMount,tUnd); const ph=0.6+eo(k)*0.8; rideBike(S,1.6,0.14,bz,-Math.PI/2,0,ph,{ hectic:0.3 });
      W.bike.rotation.z+=0.12*(1-eo(k)); W.lights.focus(1.6,1,4.5,6);
      shot(S,[L(0.2,-0.2,k),1.25,L(2.0,2.2,k)],[1.4,1.15,4.55],42,{ shake:0.006 }); return; }
    if(t<tUnd){ // entdeckt sein Fahrrad, greift danach
      const k=eo(seg(t,t1,tMount)); const hx=L(0.6,2.15,eo(seg(t,t1,t1+0.6))), hz=L(5.6,6.0,eo(seg(t,t1,t1+0.6)));
      put(hero, t<t1+0.6? cycle('run',(t-t1)*12) : P.pushDoor, hx,0.14,hz, L(Math.PI,1.7,eo(seg(t,t1,t1+0.4))));
      W.lights.focus(2,1,6,6); shot(S,[L(1.2,1.6,k),L(1.3,1.1,k),L(8.9,8.5,k)],[2.3,0.85,6.2],L(46,40,k),{ shake:0.008 }); return; }
    if(t<S_(6)){ // springt auf, fährt los – Kamera verfolgt ihn seitlich (Tornado im Hintergrund)
      const x=bx(t); const ph=(t-tUnd)*9+dist(t)*1.4; rideBike(S,x,0.14,bz,-Math.PI/2,dist(t),ph);
      if(t<tRide){ const k=seg(t,tUnd,tRide); W.bike.position.y+=0; }
      W.lights.focus(x,1,4,12); shot(S,[x-0.8,1.15,0.0],[x-0.2,1.05,4.6],40,{ shake:0.01 }); return; }
    if(t<tLift){ // der Tornado ist schneller: von vorne, Tornado holt auf, Mülltonnen fliegen
      const x=bx(t); const ph=(t-tUnd)*11+dist(t)*1.6; rideBike(S,x,0.14,bz,-Math.PI/2,dist(t),ph); const k=eo(seg(t,S_(6),tLift));
      W.lights.focus(x+6,2,2,24); shot(S,[x-L(6.5,5.0,k),0.9,3.5],[x+12,L(4.5,6,k),4.3],46,{ shake:0.02 }); return; }
    if(t<tIn){ // hebt ab
      const xl=bx(tLift); const u=t-tLift; const x=xl-u*3.5; const y=0.14+ei(seg(t,tLift,tIn+0.6))*7+u*u*0.4; const ph=(t-tUnd)*13;
      rideBike(S,x,y,bz-u*1.2,-Math.PI/2,dist(tLift)+u*25,ph,{ tilt:0.25*Math.sin(u*3), pitch:-0.25*sm(u/0.8) });
      W.lights.focus(x,1+y*0.5,3,14); shot(S,[x-1.5,1.3,L(0.4,-0.6,sm(u))],[x,0.9+y*0.8,bz],46,{ shake:0.03 }); return; }
    if(t<S_(8)){ const xl=bx(tLift); const u=t-tLift; const x=xl-u*3.5; const y=0.14+ei(seg(t,tLift,tIn+0.6))*7+u*u*0.4; const ph=(t-tUnd)*14;
      rideBike(S,x,y,bz-u*1.2,-Math.PI/2,dist(tLift)+u*25,ph,{ tilt:0.3*Math.sin(u*3), pitch:-0.3 });
      W.lights.focus(x,y,3,14); const k=eo(seg(t,tIn,S_(8)));
      const rz=bz-u*1.2; shot(S,[x+2.6,Math.max(0.6,y-1.8),rz+4.2],[x,y+0.5,rz],L(50,44,k),{ shake:0.02 }); return; }
    { // fliegt davon und strampelt weiter – Kamera zieht zurück
      const u=t-S_(8); const c=[tp[0],0,tp[1]]; const a=u*1.0+2.4; const r=24+u*2; const y=10+u*6;
      const x=c[0]+Math.cos(a)*r, z=c[2]+Math.sin(a)*r; const ry=Math.atan2(-Math.sin(a),Math.cos(a))+Math.PI; const ph=t*14;
      rideBike(S,x,y,z,ry,t*25,ph,{ tilt:0.5*Math.sin(u*2), pitch:0.3*Math.sin(u*1.3), fly:1 });
      const k=eo(seg(t,S_(8),E_(8)+0.3)); const back=L(5,30,k); const ox=Math.cos(a), oz=Math.sin(a);
      W.lights.focus(c[0],y*0.5,c[2],40); shot(S,[x+ox*back,y+L(1.0,5,k),z+oz*back],[L(x,x*0.8+c[0]*0.2,k),y+0.5,L(z,z*0.8+c[2]*0.2,k)],L(42,48,k),{ shake:0.015 }); return; } }

  // ---------------- OPTION 2: Nachbarn im Auto ----------------
  if(t<S_(13)){ reset(S,t,{ mood:1 }); const tMit=w(10,'mitzunehmen'), tDoch=w(11,'doch'), tGes=w(11,'geschleudert',true), tKr=w(12,'kracht');
    const tGo=w(11,'fährt')-0.1; const xHit=-41.0; const D=SPOT.car[0]-xHit;
    const tp=[L(-25,-52,sm(seg(t,S_(9),tKr))),L(-60,-26,sm(seg(t,S_(9),tKr)))];
    storm(S,t,tp,{ wind:{ c:[carPos(S).x-6,0.2,1], dir:[-0.4,0,1], speed:12 } });
    // Fahrt: beschleunigt, Aufprall bei tKr
    const drive=(tt)=>{ if(tt<tGo) return 0; const k=cl((tt-tGo)/(tKr-tGo)); return D*(0.55*k*k+0.45*k); };
    const crashed=t>=tKr; const dd=crashed? D : drive(t);
    W.car.position.x=SPOT.car[0]-dd; W.car.userData.wheels.forEach(wh=>wh.rotation.z=-dd/0.33);
    // Baum: wird aus dem Vorgarten gerissen und auf die Straße geschleudert
    const tb0=tDoch+0.2, tb1=Math.min(tGes+0.25,tKr-0.35); const kb=sm(seg(t,tb0,tb1));
    const tr=W.flyTree; tr.position.set(SPOT.tree[0]+L(0,5,kb), 0.1+Math.sin(kb*Math.PI)*6, L(SPOT.tree[1],-4.6,kb)); tr.rotation.set(L(0,Math.PI/2,ei(kb)),0.4*(1-kb),L(0,0.25,kb));
    // Aufprall
    const kc=t-tKr; if(crashed){ const b=W.car.userData.body; b.rotation.z=-0.12*Math.exp(-kc*3)*Math.sin(kc*14)-0.04; b.position.y=0.25*Math.max(0,Math.sin(Math.min(1,kc/0.35)*Math.PI))*Math.exp(-kc*2);
      tr.rotation.x=Math.PI/2+0.03*Math.sin(kc*30)*Math.exp(-kc*4); }
    const pass=t>=tMit+0.55; // Hauptfigur sitzt hinten
    if(t<S_(10)){ // Nachbarn sitzen schon im Auto – Hook auf das Auto
      neighbors(S,{ pose:P.drive, wpose:P.sitTurn }); W.lights.focus(-9,1,2,8); const k=eo(seg(t,S_(9),S_(10)));
      shot(S,carL(S,L(3.6,2.4,k),L(1.25,1.2,k),L(-3.2,-2.2,k)),carL(S,0.0,1.1,-0.3),L(44,40,k),{ shake:0.006 }); return; }
    if(t<tMit){ // läuft zum Fenster und bittet
      neighbors(S,{ pose:P.sitTurn, wpose:P.sitTurn }); const k=seg(t,S_(10),S_(10)+0.7); const hx=L(-7.4,-8.75,eo(k)), hz=L(4.4,3.2,eo(k));
      put(hero, k<1? cycle('run',(t-S_(10))*12) : lerpPose(P.beg,P.beg2,0.5+0.5*Math.sin((t-S_(10))*6)), hx,0.02,hz, Math.PI+(k<1?0.6:0));
      W.lights.focus(-9,1,2,8); shot(S,[-10.6,1.55,5.6],[L(hx,-9.0,0.5),1.25,2.6],40,{ shake:0.004 }); return; }
    if(t<S_(11)){ // Tür auf, er springt hinein
      const k=seg(t,tMit,tMit+0.5); W.car.userData.rdoor.rotation.y=-L(0,1.0,eo(seg(t,tMit-0.1,tMit+0.25)))*(1-sm(seg(t,tMit+0.75,S_(11))));
      neighbors(S,{ pose:P.sitTurn, wpose:P.sitTurn });
      if(!pass){ const p=carL(S,-0.6,0,-1.6); const q=carL(S,-0.9,0,-0.3); put(hero,P.leap,L(p[0],q[0],ei(k)),0.02+Math.sin(k*Math.PI)*0.25,L(p[2],q[2],ei(k)),Math.PI); }
      else inCar(S,hero,P.sitShock,-1.0,-0.35);
      W.lights.focus(-9,1,2,8); shot(S,[-6.6,1.5,6.4],carL(S,-0.5,0.9,0.4),40,{ shake:0.006 }); return; }
    neighbors(S,{ pose:P.drive, wpose:t<tDoch?P.sit:P.sitShock }); inCar(S,hero,t<tDoch?P.sit:P.sitShock,-1.0,-0.35);
    if(t<tDoch){ // fährt los
      const k=eo(seg(t,S_(11),tDoch)); const cx=W.car.position.x; W.lights.focus(cx-3,1,2,12);
      shot(S,[cx-L(7.5,6.5,k),0.55,L(-1.6,-1.2,k)],[cx,0.9,1.6],40,{ shake:0.008 }); return; }
    if(t<tGes+0.05){ // Baum wird auf die Straße geschleudert (weit, vom Straßenrand)
      W.lights.focus(-44,2,-4,20); const k=eo(seg(t,tDoch,tGes));
      const tpz=W.flyTree.position; shot(S,[L(-55,-54,k),1.5,L(4.2,4.8,k)],[tpz.x+1.5,tpz.y+L(3.5,2.2,k),tpz.z+1.5],50,{ shake:0.02 }); return; }
    if(t<tKr){ // Blick durch die Windschutzscheibe
      W.lights.focus(W.car.position.x-6,1,1,12); shot(S,carL(S,-0.8,1.42,-0.1),carL(S,6,0.95,0.1),56,{ shake:0.012 }); return; }
    { // Es kracht: Aufprall von außen, Stern, Blätter, Wackeln
      const cx=W.car.position.x; fx.leafBurst([cx-2.6,1.2,1.6],kc,{ power:0.9, dir:[-0.2,0.4,0.2] }); fx.star([cx-2.4,1.1,1.75],[cx+2,1.4,6],kc,{ size:1.4 });
      W.lights.focus(cx-2,1,2,10); const j=jolt(t,tKr,0.7)*0.12;
      if(kc<0.55) shot(S,[cx+2.5,1.3,-5.5],[cx-2.3,0.9,1.2],44,{ shake:0.02+j }); else shot(S,carL(S,-0.8,1.42,-0.1),carL(S,4,1.0,0.0),66,{ shake:0.08, roll:8*Math.sin(t*20)*Math.exp(-(kc-0.55)*2) });
      return; } }

  // ---------------- OPTION 3: Keller ----------------
  { const tKel=w(13,'keller'), tVer=w(13,'versteckst'), tKra=w(14,'kracht'), tStill=w(15,'still'), tUnd=w(16,'und'), tWeg=w(16,'weg');
    const ruin=t>=S_(15)&&t>=S_(16); const inside=t>=tKel && t<S_(16);
    reset(S,t,{ mood: t<S_(16)?1:0.25, ruin: t>=S_(16), inside });
    const CX=(C.sx0+C.sx1)/2;
    if(t<tKel){ // rennt zur Haustür (Kamera folgt von hinten)
      const tp=[30,-60]; storm(S,t,tp,{ wind:{ c:[0,0.2,5], dir:[0.5,0,1], speed:12 } });
      const k=seg(t,S_(13),tKel); const p=L3([0.6,0.14,5.6],[1.6,0.32,9.9],eo(k)); put(hero,cycle('run',(t-S_(13))*12),p[0],p[1],p[2],face(1,3.7));
      W.hero.doorLeaf.rotation.y=-1.7*eo(seg(t,tKel-0.6,tKel-0.2)); W.lights.focus(1,1,7,8);
      shot(S,[L(-0.6,0.9,k),L(1.7,1.75,k),L(2.4,6.0,k)],[p[0],1.25,p[2]+1],44,{ shake:0.012 }); return; }
    if(t<tVer){ // die Kellertreppe hinunter, Kamera folgt von hinten
      W.hero.hallLamp.intensity=1.6; W.hero.stairL.intensity=1.2; W.hero.doorLeaf.rotation.y=-1.7; W.hero.bulb.intensity=1.0; W.hero.bulbM.emissiveIntensity=3;
      const k=seg(t,tKel,tVer); const z=L(9.9,C.sz1+0.15,k); const x=CX; put(hero,stairPose((t-tKel)*11),x,stairY(z)-0.02,z,0);
      W.lights.focus(1.6,-1,12,8); shot(S,[CX-0.1,stairY(z-1.5)+1.9,z-1.7],[x,stairY(z)+1.0,z+0.8],52,{ shake:0.01 }); return; }
    const corner=[3.15,C.y,16.55];
    if(t<S_(14)){ // Kellertür zu, kauert sich zwischen Betonwand und Regal
      W.hero.bulb.intensity=1.1; W.hero.bulbM.emissiveIntensity=3; const k=seg(t,tVer,S_(14));
      W.hero.door.rotation.y=L(-1.6,0,eo(seg(t,tVer,tVer+0.45)));
      if(t<tVer+0.45) put(hero,P.pushDoor,CX,C.y,C.doorZ+0.55,Math.PI);
      else { const kk=seg(t,tVer+0.45,S_(14)); put(hero,lerpPose(cycle('run',(t-tVer)*10),P.cower,eo(kk)),L(CX,corner[0],eo(kk)),C.y,L(C.doorZ+0.6,corner[2],eo(kk)),L(Math.PI*0.2,Math.PI,eo(kk))); }
      W.lights.focus(1,-1,15,7); shot(S,[-1.4,C.y+1.6,14.7],[L(CX,2.6,eo(k)),C.y+0.9,L(14.6,16.2,eo(k))],50,{ shake:0.006 }); return; }
    if(t<S_(15)){ // Sturm über dem Keller: Staub, Gegenstände rutschen, Licht flackert
      const u=t-S_(14); const fl=(Math.sin(t*37)+Math.sin(t*23.7)>0.4)?0.25:1; W.hero.bulb.intensity=1.1*fl; W.hero.bulbM.emissiveIntensity=3*fl;
      put(hero,P.cowerEars,...corner,Math.PI); fx.specks(C.x0+0.3,C.x1-0.3,C.z0+0.3,C.z1-0.3,y0-0.35,C.y,t,1);
      W.hero.shelves.forEach((s,si)=>s.items.forEach((it,i)=>{ const ph=(i*0.37+si*0.21)%1; const st=0.2+ph*1.3; const kk=sm(seg(u,st,st+0.5)); const fall=(i%4===0);
        it.position.x=it.userData.base.p.x+Math.sin(u*25+i)*0.01+kk*0.18*(i%2?1:-1); if(fall){ it.position.z=it.userData.base.p.z-kk*0.45; it.position.y=it.userData.base.p.y-ei(seg(u,st+0.3,st+0.7))*(it.userData.shelfY); it.rotation.z=kk*1.4; } }));
      
      W.lights.focus(1,-1,15,7); const j=0.03+0.04*Math.abs(Math.sin(t*9));
      if(t<tKra){ const k=eo(seg(t,S_(14),tKra)); shot(S,[L(-2.6,-2.2,k),C.y+L(2.05,1.95,k),14.0],[1.5,C.y+L(1.6,1.1,k),16.4],56,{ shake:j }); }
      else { const k=eo(seg(t,tKra,S_(15))); shot(S,[L(2.0,2.2,k),C.y+1.0,L(15.2,15.45,k)],[3.15,C.y+0.95,16.55],L(48,40,k),{ shake:j*0.8 }); }
      return; }
    if(t<S_(16)){ // Zwei Stunden später: still. Hände runter, Tür vorsichtig auf
      W.hero.bulb.intensity=0.9; W.hero.bulbM.emissiveIntensity=2.6;
      W.hero.shelves.forEach((s,si)=>s.items.forEach((it,i)=>{ const fall=(i%4===0); it.position.x=it.userData.base.p.x+0.18*(i%2?1:-1); if(fall){ it.position.z=it.userData.base.p.z-0.45; it.position.y=it.userData.base.p.y-it.userData.shelfY; it.rotation.z=1.4; } }));
      if(t<tStill){ const k=seg(t,S_(15),tStill); put(hero,lerpPose(P.cowerEars,P.cower,sm(seg(k,0.35,0.9))),...corner,Math.PI);
        W.lights.focus(1,-1,15,7); shot(S,[0.2,C.y+1.8,14.4],[2.9,C.y+0.8,16.4],46,{ shake:0.002 }); return; }
      const k=seg(t,tStill,S_(16)); W.hero.door.rotation.y=-1.3*eo(seg(t,tStill+0.2,S_(16)));
      put(hero,P.peek,CX,C.y,C.doorZ+0.5,Math.PI); W.lights.focus(1.6,-1,14,6);
      shot(S,[CX+0.9,C.y+1.5,C.doorZ+2.0],[CX-0.1,C.y+1.2,C.doorZ+0.2],46,{ shake:0.003 }); return; }
    // ---- Haus ist weggefegt ----
    W.hero.bulb.intensity=0.8; W.hero.stairL.intensity=0.8; W.hero.door.rotation.y=-1.3;
    if(t<tUnd){ // geht nach oben – Kamera folgt, oben offener Himmel
      const k=seg(t,S_(16),tUnd); const z=L(C.sz1-0.35,C.sz0+0.3,k); put(hero,stairPose((t-S_(16))*9,false),CX,stairY(z)-0.02,z,Math.PI);
      W.lights.focus(1.6,-1,12,8); shot(S,[CX+0.05,C.y+0.95,13.85],[CX,stairY(z)+L(1.4,3.2,k),z-L(0.6,2.5,k)],60,{ shake:0.006 }); return; }
    const out=[1.4,0.3,8.6];
    if(t<tWeg){ // tritt ins Freie: Kran hoch, das Haus fehlt
      const k=seg(t,tUnd,tWeg); const z=L(C.sz0+0.3,out[2]+1.2,eo(k)); put(hero,k<0.8?cycle('walk',(t-tUnd)*8):P.stand,CX,Math.max(0.3,stairY(z)),z,Math.PI); W.lights.focus(1,1,10,18);
      shot(S,[L(-1.2,-4.5,eo(k)),L(1.2,6.5,eo(k)),L(7.0,4.5,eo(k))],[1.4,L(1.2,1.0,k),11.5],L(44,48,k),{ shake:0.004 }); return; }
    if(t<S_(18)){ // langsame Kreisfahrt: verwüstete Nachbarschaft
      put(hero,t<S_(17)?P.stand:P.confused,out[0],out[1],out[2]+0.6,Math.PI+0.2); W.lights.focus(1,1,9,22);
      const k=seg(t,tWeg,S_(18)); const a=L(-1.0,1.0,k); const r=L(8.5,7,k);
      shot(S,[out[0]+Math.sin(a)*r,L(3.4,2.4,k),out[2]+0.6-Math.cos(a)*r],[out[0],1.25,out[2]+0.6+2],44,{ shake:0.003 }); return; }
    // Schlussbild: aufs Handy, dann auf den leeren Platz, Kamera fährt an sein verwirrtes Gesicht
    { const k=seg(t,S_(18),E_(18)+0.6); const lookPh=t<S_(18)+(E_(18)-S_(18))*0.45; const hp=[out[0],out[1],out[2]+0.6];
      put(hero,lookPh?P.phone:P.confusedPhone,...hp,Math.PI+0.2); holdPhone(S,hero); W.lights.focus(1,1,9,12);
      const hd=headPos(hero).toArray(); shot(S,[hp[0]+L(-0.3,-0.05,eo(k)),L(1.7,1.65,k),hp[2]-L(3.2,0.9,eo(k))],[hd[0],hd[1]-L(0.25,0.02,k),hd[2]],L(40,34,k),{ shake:0.002 }); return; } }
}
