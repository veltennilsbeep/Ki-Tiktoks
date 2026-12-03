import * as THREE from 'three';
import { cycle, lerpPose } from './chars.js';
import { P, cam, setup, W as CW, put, putWorld, seatPos, placePax } from './stage.js';
import { CAR, LAND, carX } from './world.js';
import { TR, LIGHT } from './art.js';

// Der ganze Film als Funktion der Zeit. Alle Schnitte/Aktionen hängen an der echten (geschnittenen) Sprachaufnahme.
let TL=null, SS=[], WD=[];
export function setTimeline(tl){ TL=tl; SS=tl.sentences.map(s=>s.s); WD=tl.words; }
const S_=i=>SS[i];
function w(i,prefix,end=false){ const s=TL.sentences[i]; for(const x of WD){ if(x.s>=s.s-1e-3 && x.e<=s.e+1e-3 && x.w.startsWith(prefix)) return end?x.e:x.s; } throw new Error('Wort fehlt: '+i+' '+prefix); }

const cl=x=>Math.max(0,Math.min(1,x)), sm=t=>{t=cl(t);return t*t*(3-2*t);}, eo=t=>{t=cl(t);return 1-Math.pow(1-t,3);}, ei=t=>{t=cl(t);return t*t*t;}, eio=t=>{t=cl(t);return t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;};
const seg=(t,a,b)=>cl((t-a)/(b-a)); const L=(a,b,k)=>a+(b-a)*k; const L3=(a,b,k)=>a.map((v,i)=>v+(b[i]-v)*k);
const V=14;                       // Fahrgeschwindigkeit (m/s)
const NOSE_HIT=-0.75;             // Zugspitze beim Aufprall (Stamm bei x≈0.3)

// ---------- Kamera mit dezentem, deterministischem Wackeln ----------
let T=0;
function shot(S,pos,tgt,fov,{shake=0.004,roll=0}={}){
  const n=(f,p)=>Math.sin(T*f+p)*0.6+Math.sin(T*f*2.37+p*1.7)*0.4;
  const p=pos.map((v,i)=>v+n(3.1+i*0.7,i)*shake), g=tgt.map((v,i)=>v+n(4.1+i*0.5,3+i)*shake*1.3);
  cam(S,p,g,fov,roll+n(5.3,9)*shake*50); }
const jolt=(t,a,dur=0.6)=>{ const k=(t-a)/dur; return k<0||k>1?0:Math.exp(-k*4)*(1-k); };

// ---------- Zug-Hilfen ----------
function train(S,F,{ rearGap=0, car=1, inside=true }={}){ setup(S,{ front:F, rearGap, car, inside }); roll(S,F,F-rearGap); }
function roll(S,F,F2){ S.world.train.cars.forEach((c,i)=>{ const d=(i===2?F2:F); for(const wh of c.wheels) wh.rotation.z=-d/0.42; }); }
const C=(S,i,x,y,z)=>CW(S,i,x,y,z);
function warnDisplays(S,t){ for(const c of S.world.train.cars) for(const d of c.displays) d.userData.set({ text:'ACHTUNG!  Baum auf den Schienen!', warn:true, blink:Math.sin(t*12)>-0.3?1:0.25, scroll:Math.floor(t*30)/30 }); }
function scrollDisplays(S,t){ for(const c of S.world.train.cars) for(const d of c.displays) d.userData.set({ scroll:Math.floor(t*30)/30 }); }
function focusCar(S,i,x=0,r=10){ S.world.lights.focus(...C(S,i,x,1,0),r); }
const heroSeat=()=>seatPos(2,1,0);
const faceTo=(dx,dz)=>Math.atan2(dx,dz)-Math.PI/2;   // ry für Blick in Richtung (dx,dz)
function run(S,car,x,z,ry,ph,extra){ return put(S,S.hero,cycle('run',ph,extra),car,x,z,ry); }
// Führerstand
function cabBlink(S,t,on=1){ const cab=S.world.train.cars[0].cab; const R=(i)=>Math.sin(t*7.3+i*2.1)+Math.sin(t*3.1+i*5.7)>0.6;
  cab.buttons.forEach((b,i)=>{ b.cap.material.emissiveIntensity = on && R(i) ? 1.4 : 0.05; }); }
function cabAlarm(S,t){ const cab=S.world.train.cars[0].cab; const on=Math.sin(t*Math.PI*2*3)>0;
  cab.lamps.forEach(l=>l.material.emissiveIntensity=on?6:0.3); cab.screens.forEach(s=>s.set({ warn:true, blink:on?1:0 })); cabBlink(S,t,1);
  S.world.train.cars[0].headlights.forEach(h=>h.material.emissiveIntensity=on?7:1.5); }
// Aufprall der vorderen Wagen (Option 3, außen): überzeichnet, ohne Verletzte
function crash(S,dt){ if(dt<0) return; const c0=S.world.train.cars[0].g, c1=S.world.train.cars[1].g; const k=eo(dt/0.45), b=Math.sin(Math.min(1,dt/0.6)*Math.PI)*Math.exp(-dt*1.5);
  c0.position.x+=0.85*k; c0.position.y+=0.5*b; c0.rotation.z=0.15*k+0.08*b; c0.rotation.y=-0.1*k;
  c1.position.x+=0.5*k; c1.position.z+=0.9*k; c1.position.y+=0.25*b; c1.rotation.y=0.18*k; c1.rotation.z=0.04*k;
  const tr=S.world.tree; tr.trunk.rotation.x=-0.03+0.06*Math.sin(dt*30)*Math.exp(-dt*4); tr.crowns.forEach((c,i)=>{ const s=1+0.12*Math.sin(dt*18+i)*Math.exp(-dt*3); c.scale.set(s,1/s,s); }); }
function treeReset(S){ const tr=S.world.tree; tr.trunk.rotation.x=-0.03; tr.crowns.forEach(c=>c.scale.set(1,1,1)); S.world.fx.reset();
  for(const c of S.world.train.cars){ c.g.rotation.set(0,0,0); } S.world.forest.landing.forEach(m=>{ m.position.copy(m.userData.base); m.rotation.x=0; m.rotation.z=0; }); }

// ---------- Der Film ----------
export function filmFrame(S,time){ T=time; const t=time; const fx=S.world.fx; const H=S.C.hero;
  treeReset(S); H.holder.scale.set(1,1,1);
  const tAch=w(2,'Achtung'), Tk=w(9,'kracht')+0.05;
  const F1=tt=>NOSE_HIT-V*(Tk-tt);

  // ===== EINSTIEG: Zug rast auf den Baum zu (Gefahr zuerst), Schwung zur Hauptfigur =====
  if(t<S_(2)){ const FA=tt=>-128+26*tt; const F=FA(t);
    const tR=w(0,'rast');
    if(t<tR){ train(S,F,{inside:false}); placePax(S,0); { const sp=heroSeat(); put(S,H,P.sitWindow,1,sp.x,sp.z,sp.ry); }
      S.world.lights.focus(-12,1.5,0,26); const k=sm(seg(t,0,tR));
      shot(S,[L(6.0,5.2,k),2.55,-1.4],[-60,L(1.6,1.4,k),0.4],30,{shake:0.008}); return; }
    if(t<S_(1)){ train(S,F,{inside:true}); placePax(S,0); const sp=heroSeat(); put(S,H,P.sitWindow,1,sp.x,sp.z,sp.ry);
      const k=eio(seg(t,tR,S_(1))); const end=C(S,1,-0.2,1.76,2.2), endT=C(S,1,-0.85,1.34,1.1);
      const p=L3([4.4,2.9,1.4],end,k); p[1]+=Math.sin(k*Math.PI)*1.6;
      const g=L3([-60,2.0,0.4],endT,eo(seg(t,tR+0.35,S_(1))));
      S.world.lights.focus(L(-20,end[0],k),1.5,0,L(28,10,k)); shot(S,p,g,L(30,40,k),{shake:0.012,roll:-8*Math.sin(k*Math.PI)}); return; }
    // "Wie überlebst du?" – innen, kleine Kreisfahrt um ihn
    train(S,F,{inside:true}); placePax(S,0); const sp=heroSeat(); put(S,H,P.sitWindow,1,sp.x,sp.z,sp.ry); focusCar(S,1,-1,8);
    const k=eio(seg(t,S_(1),S_(2))); const a=L(-0.35,0.65,k); const c=[-0.85,1.32,1.0];
    shot(S,C(S,1,c[0]+Math.cos(a)*0.85,L(1.55,1.48,k),c[2]-Math.sin(a)*0.85+0.25),C(S,1,-0.85,1.33,1.12),L(46,40,k),{shake:0.003}); return; }

  // ===== SZENE 1/2: Zugfahrt, Durchsage, Baum auf den Schienen =====
  if(t<S_(4)){ const F=F1(t); train(S,F); const sp=heroSeat(); const alarm=t>=tAch;
    if(alarm) warnDisplays(S,t); else scrollDisplays(S,t);
    const mood=alarm?sm(seg(t,tAch+0.3,tAch+1.0)):0; placePax(S,mood,t);
    const tAls=w(2,'als'), tLiegt=w(2,'liegt'), tDer2=w(3,'der');
    if(t<tAls){ put(S,H,P.sitWindow,1,sp.x,sp.z,sp.ry); focusCar(S,1,-3,10); const k=eo(seg(t,S_(2),tAls));
      shot(S,C(S,1,L(7.0,0.55,k),L(1.62,1.5,k),L(-0.05,0.3,k)),C(S,1,L(-1.0,-0.85,k),L(1.25,1.32,k),L(0.7,1.08,k)),L(50,42,k),{shake:0.003}); return; }
    if(t<tAch){ put(S,H,P.sitWindow,1,sp.x,sp.z,sp.ry); focusCar(S,1,6,8); const k=eo(seg(t,tAls,tAch));
      shot(S,C(S,1,L(5.5,6.2,k),L(1.68,1.8,k),L(-0.4,-0.25,k)),C(S,1,8.44,2.06,0),L(38,33,k),{shake:0.002}); return; }
    if(t<tLiegt){ const k=eio(seg(t,tAch,tLiegt)); put(S,H,lerpPose(P.sitWindow,P.sitScared,sm(seg(t,tAch+0.2,tAch+0.6))),1,sp.x,sp.z,sp.ry);
      S.world.lights.focus(...C(S,1,0,1,0),L(10,30,k));
      // Schwenk vom Gesicht zum Fenster, hinaus und nach vorne auf den Baum (Teleobjektiv)
      const p=L3(C(S,1,0.25,1.5,0.5),C(S,1,-0.45,1.62,2.05),eio(seg(t,tAch,tLiegt-0.15)));
      const g=L3(C(S,1,-0.85,1.33,1.12),[0,1.3,0.5],eio(seg(t,tAch+0.1,tLiegt-0.1)));
      shot(S,p,g,L(44,15,eio(seg(t,tAch+0.25,tLiegt))),{shake:0.003}); return; }
    if(t<S_(3)){ put(S,H,P.sitScared,1,sp.x,sp.z,sp.ry); const k=eio(seg(t,tLiegt,S_(3)));
      const p=L3(C(S,1,-0.45,1.62,2.05),[-11,1.9,2.6],k); const g=L3([0,1.3,0.5],[0,1.4,-1.0],k);
      S.world.lights.focus(L(p[0],-4,k),1.5,0,L(30,14,k)); shot(S,p,g,L(15,42,k),{shake:0.006,roll:4*Math.sin(k*Math.PI)}); return; }
    if(t<tDer2){ put(S,H,P.sitScared,1,sp.x,sp.z,sp.ry); focusCar(S,1,-1,8); const k=eo(seg(t,S_(3),tDer2));
      shot(S,C(S,1,L(0.15,-0.25,k),L(1.78,1.68,k),L(2.3,2.0,k)),C(S,1,-0.85,1.34,1.1),L(40,34,k),{shake:0.004}); return; }
    // "der Baum kommt immer näher" – über die Nase nach vorne
    H.holder.visible=false; const k=eio(seg(t,tDer2,S_(4))); S.world.lights.focus(...C(S,0,8,1,0),14);
    shot(S,C(S,0,L(7.6,8.4,k),2.95,0.55),[0,2.0,-1.5],L(11,7,k),{shake:0.003}); return; }

  // ===== OPTION 1: Nach vorne zum Lokführer =====
  if(t<S_(10)){ const crashed=t>=Tk; const F=crashed?NOSE_HIT:F1(t); train(S,F,{car:t<S_(5)?1:0});
    warnDisplays(S,t); placePax(S,1,t); const sp=heroSeat();
    const tRe=w(4,'rennst'), tNi=w(5,'niemand'), tEin=w(6,'ein'), tDr=w(7,'drückst'), tIrg=w(7,'irgendeinen'), tBl=w(8,'blinkt'), tBr=w(8,'bremst'), tRz=w(8,'rechtzeitig');
    const cab=S.world.train.cars[0].cab; const BTN=cab.big[6];
    const pressed=t>=tDr+0.15;
    if(pressed){ cabAlarm(S,t); BTN.cap.position.y=0.006; BTN.cap.material.emissiveIntensity=2.5; } else cabBlink(S,t,1);
    if(t<tRe){ const k=sm(seg(t,S_(4),tRe)); const pose=lerpPose(P.sitScared,P.stand,k); delete pose.sit;
      if(k<0.35) put(S,H,P.sitScared,1,sp.x,sp.z,sp.ry); else put(S,H,lerpPose(P.stand,cycle('run',0),sm(seg(t,tRe-0.35,tRe))),1,L(sp.x,-0.3,k),L(sp.z,0.15,k),L(0,-0.3,k));
      focusCar(S,1,0,8); shot(S,C(S,1,2.6,1.45,-0.45),C(S,1,-0.6,1.25,0.6),46,{shake:0.006}); return; }
    if(t<S_(5)){ const k=seg(t,tRe,S_(5)); const x=L(-0.3,8.9,ei(k)*0.35+k*0.65);
      S.world.train.cars[1].gangDoors.front.userData.open(sm(seg(x,5.6,7.4))); S.world.train.cars[0].gangDoors.rear.userData.open(sm(seg(x,6.5,8.2)));
      run(S,1,x,0.05,0,x*2.4); focusCar(S,1,4,10); shot(S,C(S,1,x-2.5,1.7,0.12),C(S,1,x+3,1.25,0.0),48,{shake:0.012}); return; }
    // Wagen 0: an der Führerstandstür – leer
    S.world.train.cars[0].gangDoors.front.userData.open(sm(seg(t,S_(5),S_(5)+0.5)));
    if(t<tNi){ const k=eo(seg(t,S_(5),S_(5)+0.8)); const x=L(3.6,5.5,k); if(k<1) run(S,0,x,0.0,0,x*2.4); else put(S,H,P.look,0,x,0,0);
      focusCar(S,0,6,8); shot(S,C(S,0,x-1.3,1.75,-0.4),C(S,0,8.05,0.95,-0.45),44,{shake:0.008}); return; }
    if(t<S_(6)){ put(S,H,lerpPose(P.look,P.shock,sm(seg(t,tNi,tNi+0.3))),0,5.5,0,0); focusCar(S,0,6,8); const k=eo(seg(t,tNi,S_(6)));
      shot(S,C(S,0,L(7.7,7.3,k),1.55,0.1),C(S,0,5.5,1.52,0),L(42,33,k),{shake:0.004+0.02*jolt(t,tNi,0.5)}); return; }
    if(t<tEin){ const k=sm(seg(t,S_(6),S_(6)+0.9)); put(S,H,lerpPose(P.shock,P.look,k),0,L(5.5,7.5,k),L(0,0.12,k),faceTo(0.6,0.5)*k); focusCar(S,0,7,8);
      shot(S,C(S,0,8.7,1.25,0.95),C(S,0,L(6.4,7.5,k),1.5,0.1),40,{shake:0.004}); return; }
    if(t<S_(7)){ put(S,H,P.look,0,7.5,0.12,faceTo(0.6,0.5)); focusCar(S,0,7,8); const k=eio(seg(t,tEin,S_(7)));
      shot(S,C(S,0,L(7.55,8.15,k),L(1.42,1.3,k),L(0.05,-0.05,k)),C(S,0,L(7.95,8.85,k),L(0.8,1.0,k),L(0.45,0.1,k)),36,{shake:0.003}); return; }
    // hektisch einen zufälligen Knopf drücken
    const press=(tt)=>{ const p=JSON.parse(JSON.stringify(P.press)); const j=Math.sin(tt*22); p.aim.RlowerArm=[0.05+0.15*j,-0.45,1]; p.aim.RupperArm=[-0.05,-0.35+0.05*j,1]; return p; };
    if(t<tIrg){ put(S,H,press(t),0,7.55,0.15,faceTo(0.45,0.55)); focusCar(S,0,7,8);
      shot(S,C(S,0,8.75,1.5,-0.65),C(S,0,7.6,1.3,0.3),40,{shake:0.006}); return; }
    if(t<S_(8)){ put(S,H,P.press,0,7.55,0.15,faceTo(0.45,0.55)); focusCar(S,0,7,6); const k=eo(seg(t,tIrg,S_(8)));
      shot(S,C(S,0,L(7.72,7.85,k),L(1.22,1.1,k),0.22),C(S,0,8.06,0.78,0.32),L(36,30,k),{shake:0.003+0.01*jolt(t,tDr+0.15,0.4)}); return; }
    if(t<tBl){ // außen: Zug hupt, rast heran
      H.holder.visible=false; const x0=F1(S_(8))+34; S.world.lights.focus(x0-12,1.5,0,22);
      shot(S,[x0,1.0,-2.25],[F-6,2.0,0.2],34,{shake:0.01}); return; }
    if(t<tBr){ put(S,H,P.shock,0,7.4,0.1,faceTo(1,-0.1)); focusCar(S,0,7,8);
      shot(S,C(S,0,8.95,1.75,-0.95),C(S,0,7.45,1.45,0.15),44,{shake:0.008}); return; }
    if(t<tRz-0.1){ put(S,H,P.shock,0,7.4,0.1,0); focusCar(S,0,9,14);
      shot(S,C(S,0,7.05,1.85,0.55),[0,1.2,-0.6],L(46,52,seg(t,tBr,tRz)),{shake:0.012}); return; }
    if(t<S_(9)){ put(S,H,P.shock,0,7.4,0.1,0); focusCar(S,0,7,8); const k=eo(seg(t,tRz-0.1,S_(9)));
      shot(S,C(S,0,L(8.6,8.35,k),1.55,0.12),C(S,0,7.4,1.52,0.1),L(40,30,k),{shake:0.01+0.01*k}); return; }
    // "Es kracht" – Blick durch die Frontscheibe, überzeichneter Aufprall
    put(S,H,P.shock,0,7.4,0.1,0); H.holder.visible=false; focusCar(S,0,9,14);
    const dt=t-Tk; const j=Math.max(jolt(t,Tk,0.7),0); const pos=C(S,0,7.3,1.85,0.1), tgt=[0,1.3,-0.4];
    if(dt>0){ fx.leafBurst([F+1.2,2.0,0],dt,{ power:1.1, dir:[-1.4,0.3,0] }); fx.star(C(S,0,10.6,1.6,-0.2),pos,dt,{size:0.55,dur:0.25}); fx.dust([F+1.5,1.2,0],dt,{size:0.7,n:8}); }
    shot(S,pos,tgt,L(52,60,cl(dt*3)),{shake:0.006+0.09*j,roll:dt>0?6*j:0}); return; }

  // ===== OPTION 2: Tür auf und raus =====
  const tj=w(10,'springst')+0.25, tl=tj+0.8;
  const Fj=LAND.x-7+20.9; const F2=tt=>Fj+V*(tt-tj);
  if(t<S_(14)){ const F=F2(t); train(S,F); warnDisplays(S,t); placePax(S,1,t);
    const tOe=w(10,'öffnest'), tFa=w(10,'fahrenden'), tBr=w(11,'brichst'), tFh=w(12,'fährt');
    const door=S.world.train.cars[1].sideDoors.find(d=>d.x>0&&d.side>0);
    if(t<tOe){ const k=seg(t,S_(10),tOe); const x=L(-0.3,5.7,sm(k)); run(S,1,x,L(0.1,0.65,k),0,x*2.5); focusCar(S,1,4,9);
      shot(S,C(S,1,7.15,1.6,-0.65),C(S,1,x,1.3,0.3),46,{shake:0.008}); return; }
    if(t<tj-0.25){ // zieht an der Tür – sie geht nur einen Spalt auf, er quetscht sich durch
      const k=seg(t,tOe,tj-0.25); const op= k<0.35? 0.03*Math.sin(k*40) : L(0.05,0.12,sm(seg(k,0.35,0.55)));
      door.open(Math.max(0,op)); const squeeze=sm(seg(k,0.6,1));
      put(S,H,squeeze>0?lerpPose(P.pull,P.squeeze,squeeze):P.pull,1,6.3,L(0.85,1.3,squeeze),-Math.PI/2+0.0); H.holder.scale.set(L(1,0.42,squeeze),1,1);
      focusCar(S,1,6,7); shot(S,C(S,1,4.75,1.55,0.45),C(S,1,6.3,1.25,1.25),44,{shake:0.008}); return; }
    if(t<tFa){ door.open(0.12); const k=seg(t,tj-0.25,tFa); focusCar(S,1,6,9);
      if(t<tj){ put(S,H,P.squeeze,1,6.3,L(1.3,1.62,seg(t,tj-0.25,tj)),-Math.PI/2); H.holder.scale.set(L(0.42,0.7,seg(t,tj-0.25,tj)),1,1); }
      else { jump(S,t); }
      shot(S,C(S,1,4.0,1.65,3.5),C(S,1,6.3,1.2,1.6),44,{shake:0.012}); return; }
    if(t<S_(11)){ door.open(0.12); jump(S,t); S.world.lights.focus(LAND.x,1,3,16);
      shot(S,[LAND.x+9,1.7,8.2],[LAND.x-3,1.3,2.8],46,{shake:0.006}); bushHit(S,t-tl); return; }
    // gelandet im Gebüsch
    const dl=t-tl; bushHit(S,dl); fx.leafBurst([LAND.x+0.6,1.0,LAND.z],dl,{power:0.45,count:70});
    if(t<tBr){ const k=sm(seg(t,S_(11),tBr)); S.world.lights.focus(LAND.x,1,4,10);
      if(k<0.55) putWorld(H,P.sprawl,LAND.x+0.6,0.42,LAND.z-0.7,-Math.PI/2,{}); else putWorld(H,P.groundLeg,LAND.x+1.3,0,3.6,Math.PI,{gy:0.13});
      shot(S,[LAND.x+3.6,1.05,1.9],[LAND.x+0.6,0.7,LAND.z],42,{shake:0.008}); return; }
    if(t<S_(12)){ const leg=JSON.parse(JSON.stringify(P.groundLeg)); leg.ground=true; leg.rot.head[1]+=8*Math.sin(t*5); putWorld(H,leg,LAND.x+1.3,0,3.6,Math.PI,{gy:0.13});
      S.world.lights.focus(LAND.x,1,3,12); const k=eo(seg(t,tBr,S_(12)));
      shot(S,[LAND.x+L(3.2,2.7,k),L(1.0,0.9,k),1.9],[LAND.x+1.2,0.55,3.6],L(40,34,k),{shake:0.004}); return; }
    if(t<tFh){ const k=seg(t,S_(12),tFh); const up=Math.sin(Math.min(1,k*1.25)*Math.PI);   // versucht aufzustehen, sackt zurück
      const pose=lerpPose(P.groundLeg,P.groundTry,sm(up)); pose.ground=true; putWorld(H,pose,LAND.x+1.3,0,3.6,Math.PI,{gy:0.13+0.32*up});
      S.world.lights.focus(LAND.x,1,3,12); shot(S,[LAND.x+1.6,1.0,1.75],[LAND.x+1.3,0.7,3.6],42,{shake:0.004}); return; }
    if(t<S_(13)){ putWorld(H,P.groundLeg,LAND.x+1.3,0,3.6,Math.PI,{gy:0.13}); S.world.lights.focus(LAND.x+10,1,2,20);
      shot(S,[LAND.x-2.6,0.85,3.25],[LAND.x+40,1.4,0.4],32,{shake:0.003}); return; }
    putWorld(H,P.groundLeg,LAND.x+1.3,0,3.6,Math.PI,{gy:0.13}); const k=eio(seg(t,S_(13),S_(14)));
    S.world.lights.focus(LAND.x+4,1,2,L(10,22,k)); shot(S,[LAND.x+L(3.2,15,k),L(1.4,6.5,k),L(2.8,0.8,k)],[LAND.x+1.3,0.6,3.5],L(40,46,k),{shake:0.003}); return; }

  // ===== OPTION 3: In den hintersten Waggon =====
  const T3c=w(17,'krachen'), Td=w(16,'löst')+0.1, Tstop=w(18,'Stehen')+0.15, STOP=-39.5;
  const F3=tt=>NOSE_HIT+V*(Math.min(tt,T3c)-T3c);
  const front=F3(t); const r0=F3(Td)-36.6; const tWa0=w(14,'Waggon');                    // Vorderende hinterer Wagen beim Lösen
  const rearFront= t<Td ? front-36.6 : hermite(r0,STOP,V*(Tstop-Td),seg(t,Td,Tstop));
  const rearGap=(front-36.6)-rearFront; const dtC=t-T3c;
  train(S,front,{ rearGap, car:t<tWa0?1:2 }); if(dtC>0) crash(S,dtC); roll(S,front,front-rearGap);
  warnDisplays(S,t); placePax(S,1,t); S.world.train.bolts.forEach(b=>b.visible=false);
  const tIn=w(14,'in'), tWa=w(14,'Waggon'), tEi=w(15,'einen'), tIhn=w(16,'ihn'), tUnd=w(16,'und'), tKo=w(18,'kommt');
  const RB=S.world.train.cars[2].redButton.userData; const pressedB=t>=tIhn+0.05;
  if(pressedB){ const on=Math.sin(t*Math.PI*2*3)>0; RB.press(t<tIhn+0.35?1:0.3); RB.lit(on?1:0.15);
    for(const l of S.world.train.shared){ l.color.setHex(on?0xff3020:LIGHT.innerColor); } }
  else for(const l of S.world.train.shared) l.color.setHex(LIGHT.innerColor);
  if(t<tIn){ const sp=heroSeat(); const k=seg(t,S_(14),tIn);
    if(k<0.3) put(S,H,P.sitScared,1,sp.x,sp.z,sp.ry); else { const kk=seg(k,0.3,1); const x=L(sp.x,-2.6,kk); run(S,1,x,L(sp.z,0.05,sm(kk)),Math.PI,x*2.5); }
    focusCar(S,1,-2,9); const kc=eo(seg(t,S_(14)+0.3*(tIn-S_(14)),tIn)); shot(S,C(S,1,L(0.55,0.2,kc),L(1.5,1.65,kc),L(0.45,0.0,kc)),L3(C(S,1,-0.85,1.3,1.0),C(S,1,-4,1.25,0.0),kc),46,{shake:0.008}); return; }
  if(t<tWa){ const k=seg(t,tIn,tWa); const x=L(-2.6,-8.9,k);
    S.world.train.cars[1].gangDoors.rear.userData.open(sm(seg(-x,5.8,7.4))); S.world.train.cars[2].gangDoors.front.userData.open(sm(seg(-x,6.6,8.3)));
    run(S,1,x,0.05,Math.PI,-x*2.5); focusCar(S,1,-6,10); shot(S,C(S,1,x+2.6,1.7,-0.1),C(S,1,x-3,1.2,0),48,{shake:0.012}); return; }
  if(t<S_(15)){ H.holder.visible=false; S.world.lights.focus(...C(S,2,6,1,4),40); const k=eo(seg(t,tWa,S_(15)));
    shot(S,C(S,2,L(-1.5,0.5,k),1.6,1.62),[0,1.8,-1.0],L(14,9,k),{shake:0.005}); return; }
  S.world.train.cars[2].gangDoors.front.userData.open(1-sm(seg(t,S_(15),S_(15)+0.6)));
  if(t<tEi){ const k=sm(seg(t,S_(15),S_(15)+0.7)); const x=L(8.2,7.0,eo(seg(t,S_(15),S_(15)+0.5)));
    const ry=L(Math.PI,faceTo(1.4,-0.75),sm(seg(t,S_(15)+0.4,tEi)));
    if(k<1) run(S,2,x,0.0,Math.PI,x*2.5); else put(S,H,P.look,2,x,0,ry);
    focusCar(S,2,6,8); shot(S,C(S,2,4.4,1.6,0.35),C(S,2,7.6,1.35,-0.3),44,{shake:0.004}); return; }
  if(t<S_(16)){ put(S,H,P.look,2,7.0,0,faceTo(1.4,-0.75)); focusCar(S,2,7,6); const k=eo(seg(t,tEi,S_(16)));
    shot(S,C(S,2,L(7.75,7.95,k),1.36,L(-0.6,-0.66,k)),C(S,2,8.44,1.27,-0.78),L(38,30,k),{shake:0.002}); return; }
  // zögert kurz, drückt
  const ryB=faceTo(0.6,-0.35);
  if(t<tUnd){ const pose = t<tIhn ? lerpPose(P.look,P.hesitate,sm(seg(t,S_(16),S_(16)+0.35))) : lerpPose(P.hesitate,P.pressHi,sm(seg(t,tIhn-0.12,tIhn+0.05)));
    put(S,H,pose,2,7.75,-0.38,ryB); focusCar(S,2,7,6); shot(S,C(S,2,6.55,1.78,0.4),C(S,2,8.4,1.28,-0.72),44,{shake:0.003+0.01*jolt(t,tIhn,0.3)}); return; }
  if(t<Td-0.1){ put(S,H,P.scared,2,7.6,-0.3,ryB); focusCar(S,2,7,6); const k=eo(seg(t,tUnd,Td));
    shot(S,C(S,2,L(8.3,8.15,k),1.6,0.4),C(S,2,7.6,1.55,-0.3),L(40,32,k),{shake:0.006}); return; }
  if(t<S_(17)){ // die Kupplung löst sich – cartoonartig
    put(S,H,P.scared,2,7.6,-0.3,ryB); const dd=t-Td; const gapX=C(S,2,8.5+0.45+ (rearGap>0?rearGap/2:0),0,0)[0];
    if(dd>0){ fx.sparks([gapX,0.95,0.3],dd,{dur:0.5}); fx.dust([gapX,0.6,0.9],dd,{size:0.17,n:5,color:0x9d978b}); fx.star([gapX,1.25,1.9],C(S,2,11.2,1.5,4.8),dd,{size:0.7,dur:0.28});
      S.world.train.bolts.forEach((b,i)=>{ b.visible=dd<1.6; const a=i*1.05; b.position.set(gapX+Math.cos(a)*1.8*dd, 0.95+3.2*dd-4.9*dd*dd+0.1*i, 0.3+Math.sin(a)*1.2*dd+0.6*dd); b.rotation.set(dd*9+i,dd*7,0); }); }
    S.world.lights.focus(gapX,1,0,12); const k=eio(seg(t,Td+0.5,S_(17)));
    shot(S,L3(C(S,2,11.2,1.5,4.8),C(S,2,6.0,3.4,8.3),k),L3([gapX,0.9,0.3],[gapX+10,1.4,0],k),L(48,50,k),{shake:0.004+0.04*jolt(t,Td,0.5)}); return; }
  if(t<S_(18)){ H.holder.visible=false; S.world.lights.focus(-6,1.5,0,22);
    if(dtC>0){ fx.leafBurst([0.4,2.4,-0.8],dtC,{power:1.2,dir:[0.2,0.4,0.6]}); fx.dust([-1.5,0.9,0.8],dtC,{size:0.75}); fx.star([-0.6,2.4,1.9],[9,6.5,5.5],dtC,{size:2.0,dur:0.32}); }
    shot(S,[9,6.5,5.5],[-10,1.2,0.3],46,{shake:0.004+0.06*jolt(t,T3c,0.8)}); return; }
  if(dtC>0){ fx.leafBurst([0.4,2.4,-0.8],dtC,{power:1.2,dir:[0.2,0.4,0.6]}); fx.dust([-1.5,0.9,0.8],dtC,{size:0.75}); }
  const stopJolt=jolt(t,Tstop,0.9); S.world.train.cars[2].g.rotation.z=-0.025*stopJolt*Math.sin((t-Tstop)*14);
  if(t<tKo){ H.holder.visible=false; S.world.lights.focus(rearFront-6,1.5,0,18);
    shot(S,[-36.9,1.35,0.35],[rearFront-8,1.8,0.0],40,{shake:0.004}); return; }
  if(t<S_(19)){ H.holder.visible=false; S.world.lights.focus(-18,1.5,0,26); const k=sm(seg(t,tKo,S_(19)));
    shot(S,[L(-51,-49,k),5.0,7.4],[-30,1.2,0.5],54,{shake:0.003}); return; }
  // ===== SZENE 10: steigt aus, verwirrt; "Was hättest du getan?" =====
  const door=S.world.train.cars[2].sideDoors.find(d=>d.x>0&&d.side>0); door.open(sm(seg(t,S_(19)-0.2,S_(19)+0.4)));
  const dX=C(S,2,6.3,0,0)[0]; const hop=seg(t,S_(19)+0.45,S_(19)+0.95);
  const hx=dX, hz=L(1.25,2.45,sm(hop)), hy=L(TR.floor,0.29,sm(hop))+0.35*Math.sin(hop*Math.PI);
  const look=JSON.parse(JSON.stringify(P.confused)); look.rot.head[1]=22+25*Math.sin(t*2.2);
  putWorld(H, hop<1? lerpPose(P.stand,P.confused,hop) : look, hx, hy, hz, 0.3);
  S.world.lights.focus(dX,1.5,2,10);
  if(t<S_(20)){ const k=eo(seg(t,S_(19),S_(20))); shot(S,[dX+L(-3.6,-3.0,k),L(1.9,1.7,k),L(6.4,5.6,k)],[dX,L(1.9,1.4,k),L(1.5,hz,k)],42,{shake:0.003}); return; }
  const k=eio(seg(t,S_(20),S_(20)+2.0)); const a=L(-0.5,0.55,k), r=L(1.05,1.25,k); const hc=[dX,hy+1.6,hz];
  const shrug=JSON.parse(JSON.stringify(lerpPose(look,P.shrug,sm(seg(t,S_(20)+0.6,S_(20)+1.2))))); putWorld(H,shrug,hx,hy,hz,0.3);
  shot(S,[hc[0]+Math.sin(a)*r,hc[1]+L(-0.05,0.25,k),hc[2]+Math.cos(a)*r],[hc[0],hc[1]-0.02,hc[2]],L(36,42,k),{shake:0.002});
}
// Hermite: Start v0 (m/s), Ende Stillstand
function hermite(p0,p1,v0T,u){ const u2=u*u, u3=u2*u; return (2*u3-3*u2+1)*p0+(u3-2*u2+u)*v0T+(-2*u3+3*u2)*p1; }

// Sprung aus der Tür ins Gebüsch (Option 2)
function jump(S,t){ const H=S.C.hero; const tj=w(10,'springst')+0.25, tl=tj+0.8; const k=cl((t-tj)/(tl-tj));
  const x0=LAND.x-7, y0=TR.floor+0.1, z0=1.62; const x=L(x0,LAND.x+0.3,1-Math.pow(1-k,1.6)), z=L(z0,LAND.z,k), y=L(y0,0.6,k)+1.3*Math.sin(k*Math.PI);
  const pose=lerpPose(P.leap,P.sprawl,sm(seg(k,0.65,1))); delete pose.lie;
  putWorld(H,pose,x,y,z,-Math.PI/2+0.3*k); H.root.rotation.x=-0.6*sm(seg(k,0.5,1)); H.holder.updateMatrixWorld(true); }
// Büsche wackeln nach dem Aufprall
function bushHit(S,dt){ if(dt<0) return; S.world.forest.landing.forEach((m,i)=>{ const d=Math.abs(m.userData.base.x-(LAND.x+0.3)); const a=0.18*Math.exp(-dt*3)*Math.exp(-d*0.35);
  m.rotation.z=a*Math.sin(dt*22+i); m.rotation.x=a*0.6*Math.cos(dt*19+i); m.position.y=m.userData.base.y-0.12*Math.exp(-dt*5)*Math.exp(-d*0.5); }); }
