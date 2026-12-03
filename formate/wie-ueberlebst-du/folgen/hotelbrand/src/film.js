import * as THREE from 'three';
import { P, cam, put, face, lerpPose, cycle, climbPose, fallPose, OVER } from './stage.js';
import { ROOM, HALL, PIPE, B, LIGHT, FOG, GRADE } from './art.js';

// Der ganze Film als Funktion der Zeit. Alle Schnitte/Aktionen hängen an den Wort-Zeitstempeln der echten Sprachaufnahme.
let TL=null, SS=[], SE=[], WD=[], LIST=null;
export function setTimeline(tl){ TL=tl; SS=tl.sentences.map(s=>s.s); SE=tl.sentences.map(s=>s.e); WD=tl.words; LIST=null; }
const S_=i=>SS[i], E_=i=>SE[i];
const norm=s=>s.toLowerCase().replace(/[^a-zäöüß0-9]/g,'');
function w(i,prefix,end=false){ const s=TL.sentences[i]; const p=norm(prefix);
  for(const x of WD){ if(x.s>=s.s-1e-3 && x.e<=s.e+1e-3 && norm(x.w).startsWith(p)) return end?x.e:x.s; } return s.s; }
const cl=x=>Math.max(0,Math.min(1,x)), sm=t=>{t=cl(t);return t*t*(3-2*t);}, eo=t=>{t=cl(t);return 1-Math.pow(1-t,3);}, ei=t=>{t=cl(t);return t*t*t;}, eio=t=>{t=cl(t);return t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;};
const seg=(t,a,b)=>cl((t-a)/(b-a)); const L=(a,b,k)=>a+(b-a)*k; const L3=(a,b,k)=>a.map((v,i)=>v+(b[i]-v)*k);
const ZC=(HALL.z0+HALL.z1)/2;
// "Schnelle, aber weiche" Fahrt: kurzer Anlauf, zügig, weich abbremsen
const swift=(k)=>{ k=cl(k); const a=0.18, b=0.3; if(k<a) return 0.5*k*k/a/(1-a/2-b/2); if(k>1-b){ const q=1-k; return 1-0.5*q*q/b/(1-a/2-b/2); } return (k-a/2)/(1-a/2-b/2); };

// ---------- Kamera ----------
let T=0;
function shot(S,pos,tgt,fov,{shake=0.004,roll=0}={}){
  const n=(f,p)=>Math.sin(T*f+p)*0.6+Math.sin(T*f*2.37+p*1.7)*0.4;
  const p=pos.map((v,i)=>v+n(3.1+i*0.7,i)*shake), g=tgt.map((v,i)=>v+n(4.1+i*0.5,3+i)*shake*1.3);
  cam(S,p,g,fov,roll+n(5.3,9)*shake*40); }
const _cA=new Map();
function curve(pts){ const k=JSON.stringify(pts); if(!_cA.has(k)) _cA.set(k,new THREE.CatmullRomCurve3(pts.map(p=>new THREE.Vector3(...p)),false,'centripetal')); return _cA.get(k); }
function fly(S,u,pts,tgts,fov,o={}){ const p=curve(pts).getPoint(cl(u)).toArray(), g=curve(tgts).getPoint(cl(u)).toArray(); shot(S,p,g,typeof fov==='function'?fov(u):fov,o); return p; }
const jolt=(t,a,dur=0.6)=>{ const k=(t-a)/dur; return k<0||k>1?0:Math.exp(-k*4)*(1-k); };

// ---------- Figuren-Hilfen ----------
const H=()=>window.S.C.hero;
const v3=()=>new THREE.Vector3();
function bonePos(ch,b){ const v=v3(); ch.primary[b].getWorldPosition(v); return v; }
const headPos=ch=>bonePos(ch,'head');
function midHands(ch){ return bonePos(ch,'Lhand').add(bonePos(ch,'Rhand')).multiplyScalar(0.5); }
function holdPhoneEar(S,ch){ const ph=S.phone; ph.visible=true; const h=bonePos(ch,'Rhand'), hd=headPos(ch);
  ph.position.copy(h).lerp(hd,0.25); ph.position.y+=0.02; ph.lookAt(hd.clone().add(new THREE.Vector3(0,0.03,0))); ph.rotateX(-Math.PI/2*0.2); ph.rotateY(Math.PI/2); }

// ---------- Grundzustand ----------
export function reset(S,t){ const W=S.world;
  eyes(S.C.hero,true); for(const c of Object.values(S.C)){ c.holder.visible=false; if(c.lamp){ c.lamp.intensity=0; c.lampLens.visible=false; } } S.phone.visible=false;
  Object.values(W.fires).forEach(f=>f.off()); Object.values(W.smoke).forEach(s=>s.off()); W.embers.off(); W.water.off();
  W.sky.material.uniforms.uT.value=t;
  const R=W.room; R.door.rotation.y=0; R.door.visible=true; R.gap.visible=true; R.gap.material.color.setRGB(3,1.15,0.3).multiplyScalar(0.75+0.25*Math.sin(t*17)+0.1*Math.sin(t*41));
  R.duvet.visible=true; R.sheet.visible=true; R.bundle.visible=false; R.drape.visible=false; R.roll.visible=false; R.roll.scale.set(1,1,1);
  R.leaves.forEach(l=>{ if(l.userData.x0===undefined) l.userData.x0=l.position.x; l.position.x=l.userData.x0; });
  const on=Math.sin(t*Math.PI*2*2.2)>0; R.led.material.color.setRGB(on?3.2:0.3,on?0.15:0.02,0.02); R.ledL.intensity=on?0.8:0;
  R.lampL.intensity=2.2; R.bathL.intensity=1.4; R.bdoor.rotation.y=1.57;
  const Hh=W.hall; Hh.ldoors.forEach((d,i)=>d.position.x=(i?1:-1)*0.275); Hh.hallL.forEach((l,i)=>l.intensity=1.6*(0.85+0.15*Math.sin(t*9+i*2))); Hh.ceilLamps.forEach(m=>m.material.emissiveIntensity=1.6);
  const Pp=W.pipe; Pp.seg.rotation.set(0,0,0); Pp.seg.position.set(PIPE.x,Pp.yB,PIPE.z); Pp.seg.visible=true; Pp.all.forEach(b=>b.screws.forEach((s,k)=>{ s.position.copy(b.base[k]); s.rotation.set(0,0,0); s.visible=true; }));
  W.hotel.fireWin.forEach(m=>m.material.color.setRGB(2.4,0.9,0.25).multiplyScalar(0.8+0.2*Math.sin(t*11)));
  W.street.streetL.intensity=30; W.outGlow.intensity=0;
  setClock(S,3,12,0); W.lights.sun.intensity=LIGHT.sun; W.lights.hemi.intensity=LIGHT.hemi;
  S.scene.fog.color.setHex(FOG.color); S.scene.fog.near=FOG.near; S.scene.fog.far=FOG.far; S.scene.environmentIntensity=0.5; S.exposure=null; S.fade=0; }
export function setClock(S,h,m,s){ const hd=S.world.room.hands; const a=(x)=>-x*Math.PI*2; if(hd.min) hd.min.rotation.z=a(m/60); if(hd.hour) hd.hour.rotation.z=a((h%12+m/60)/12); if(hd.sec) hd.sec.rotation.z=a(s/60); }
// Flur brennt. r = rechts (Ursprung x≈12), r2 = nahe rechts, m = Mitte (bei der Zimmertür), lift, left
function hallFire(S,t,{ r=1, r2=0, m=0, lift=0, left=0, smoke=1, liftWind=[0,0,0.9], I=1 }={}){ const F=S.world.fires;
  F.hallR.set(t,r,{ I }); F.hallR2.set(t,r2,{ I }); F.hallM.set(t,m,{ I }); F.lift.set(t,lift,{ wind:liftWind, I }); F.hallL.set(t,left,{ I });
  S.world.smoke.hall.set(t,smoke); S.world.smoke.rise.set(t,smoke*Math.min(1,r)); if(lift>0) S.world.smoke.lift.set(t,Math.min(1,lift));
  S.world.embers.set(t,[[-14,12],[0.2,1.2],[HALL.z0+0.3,HALL.z1-0.3]],{ rise:2.2 }); S.scene.fog.color.setHex(0x2a1c14); S.scene.fog.near=1.5; S.scene.fog.far=24; }
function outside(S,t){ S.world.fires.win.set(t,1.25,{ wind:[0.25,0.6,0.5] }); S.world.smoke.plume.set(t,1); const L_=S.world.lights; L_.sun.intensity=LIGHT.sun*0.8; L_.hemi.intensity=LIGHT.hemi*0.7; }
// Zimmer nachts, Rauch dringt unter der Tür durch
function roomNight(S,t,{ under=1, layer=0.5 }={}){ S.world.smoke.under.set(t,under); S.world.smoke.room.set(t,layer); S.world.fires.hallR.set(t,0.8,{ I:0.8 }); S.world.smoke.hall.set(t,1); }
function hideDoorNear(S,p){ const d=S.world.room.door; if(Math.abs(p[0]-ROOM.doorX)<0.7 && p[2]>ROOM.z0-0.5 && p[2]<ROOM.z0+0.95) d.visible=false; }

// ---------- Hauptfigur: Posen-Helfer ----------
const BED={ x:-1.28, z:-2.2, y:0.5 };
function eyes(ch,open){ for(const m of Object.values(ch.meshes)){ (Array.isArray(m.material)?m.material:[m.material]).forEach(x=>{ if(/Iris|Pupille/.test(x.name)) x.visible=open;
    if(/Augenweiss/.test(x.name)){ if(!x.userData.c0) x.userData.c0=x.color.clone(); if(open) x.color.copy(x.userData.c0); else x.color.setRGB(0.62,0.4,0.3); } }); } }
function inBed(S,k){ // k 0 = liegt, 1 = sitzt aufrecht
  const ch=H(); eyes(ch,k>0.05); const p=lerpPose(P.bedLie,P.bedSit,k); p.lieAngle=-(Math.PI/2)*(1-k); p.lieW=1;
  put(ch,p,BED.x,BED.y+(0.05)*k,BED.z,Math.PI/2); return ch; }
function standDoor(S,pose,dx=0,dz=0){ return put(H(),pose,-0.22+dx,0,-4.42+dz,Math.PI); }

// ============================== Schnittliste ==============================
function build(){
  const t1=w(1,'Wie'), t2=S_(2), tWachst=w(2,'wachst'), tAuf=w(2,'auf'), t3=S_(3), tFlur=w(3,'Flur')-0.18, tUnd3=w(3,'und')-0.04;
  const t4=S_(4), tDu4=w(4,'Du'), tOeff=w(4,'öffnest'), t5=S_(5), t6=S_(6), tDoch=w(6,'doch'), t7=S_(7), t8=S_(8);
  const t9=S_(9), tDu9=w(9,'Du'), tAm=w(9,'am'), t10=S_(10), t11=S_(11), t12=S_(12), tKracht=w(12,'kracht'), tUnd12=w(12,'und'), tStuerzt=w(12,'stürzt');
  const t13=S_(13), tDu13=w(13,'Du'), tUnd13=w(13,'und'), tDamit=w(13,'damit'), t14=S_(14), tUnd14=w(14,'und'), t15=S_(15), tKommt=w(15,'kommt'), tUnd15=w(15,'und'), t16=S_(16), END=E_(16)+0.7;
  const K={ t1,t2,tWachst,tAuf,t3,tFlur,tUnd3,t4,tDu4,tOeff,t5,t6,tDoch,t7,t8,t9,tDu9,tAm,t10,t11,t12,tKracht,tUnd12,tStuerzt,t13,tDu13,tUnd13,tDamit,t14,tUnd14,t15,tKommt,tUnd15,t16,END };
  const L_=[];
  const add=(a,b,fn,name)=>L_.push({ a,b,fn,name });

  // ---------------- PROLOG ----------------
  // E1: Flammen im Flur -> Kamera schießt nach links zur Tür 1207, hindurch, quer durchs Zimmer zum Bett
  add(0,t1,(S,t,k)=>{ inBed(S,0); roomNight(S,t,{ under:1, layer:0.4 }); hallFire(S,t,{ r:0.8, I:0.8 }); S.world.lights.focus(0,1,-3,8);
    const u=swift(k);
    const p=fly(S,u,[[2.1,1.0,ZC+0.5],[0.3,1.25,ZC+0.35],[-0.55,1.35,-4.7],[-0.35,1.4,-3.6],[-0.15,1.35,-2.8]],
                   [[9,1.2,ZC-0.1],[-0.6,1.25,-4.4],[-0.75,1.0,-3.0],[-1.5,0.8,-2.4],[-1.8,0.75,-2.25]],u=>L(58,50,u),{ shake:0.006, roll:Math.sin(u*Math.PI)*-9 });
    hideDoorNear(S,p); },'E1');
  // E2: "Wie überlebst du?" – Kreisfahrt um den Schlafenden
  add(t1,t2,(S,t,k)=>{ const ch=inBed(S,0); roomNight(S,t); S.world.lights.focus(-1,1,-2.2,5); const hp=headPos(ch); const a=L(-1.0,0.75,sm(k)), r=1.05;
    shot(S,[hp.x+Math.cos(a)*r,L(1.55,1.4,k),hp.z+Math.sin(a)*r],[hp.x+0.25,hp.y-0.05,hp.z],44,{ shake:0.003 }); },'E2');
  // 0a: Aufwachen (Fußende, leichtes Heranfahren, Ruck beim Aufsetzen)
  add(t2,tAuf-0.25,(S,t,k)=>{ const s=eo(seg(t,tWachst+0.05,tWachst+0.5)); inBed(S,s); roomNight(S,t); S.world.lights.focus(-1,1,-2.2,5);
    const j=jolt(t,tWachst+0.12,0.5); shot(S,[0.55-0.2*k,1.2,-2.0],[-1.4,0.85+0.3*s,-2.2],44,{ shake:0.003+0.02*j }); },'wake');
  // 0b: Gesicht nah – Blick zur Tür
  add(tAuf-0.25,t3,(S,t,k)=>{ const ch=inBed(S,1); ch.primary.head.rotation.y+=0; roomNight(S,t,{ under:1, layer:0.6 }); S.world.lights.focus(-1,1,-2.2,5);
    const hp=headPos(ch); shot(S,[hp.x+0.85,hp.y+0.05,hp.z+0.55-0.1*k],[hp.x,hp.y-0.02,hp.z],36,{ shake:0.004 }); },'face');
  // 0c: Rauchmelder piept (Untersicht, Push-in)
  add(t3,tFlur,(S,t,k)=>{ inBed(S,1); roomNight(S,t,{ under:1, layer:0.25 }); S.world.room.ledL.intensity*=0.4; S.world.lights.focus(-0.3,1,-2.2,5);
    const d=[-0.3,2.62,-2.0]; shot(S,[L(0.55,0.3,eo(k)),L(1.4,1.62,eo(k)),L(-0.95,-1.3,eo(k))],d,40,{ shake:0.005 }); },'detector');
  // 0d: Kamera fliegt aus dem Zimmer in den verrauchten Flur, Blick nach rechts zum Feuer
  add(tFlur,tUnd3,(S,t,k)=>{ inBed(S,1); roomNight(S,t,{ under:1, layer:0.6 }); hallFire(S,t,{ r:0.8, I:0.85 }); S.world.lights.focus(1,1,ZC,9);
    const u=swift(k); const p=fly(S,u,[[-0.3,1.5,-3.7],[-0.55,1.45,-4.75],[-0.5,1.4,ZC+0.15],[-0.2,1.35,ZC+0.05]],[[-0.55,1.3,-5.6],[-0.6,1.2,-7.5],[3,1.1,ZC],[6,1.0,ZC]],u=>L(52,56,u),{ shake:0.006, roll:Math.sin(u*Math.PI)*7 });
    hideDoorNear(S,p); },'toHall');
  // 0e: Balkon -> Kamera fliegt rückwärts, ganzes Hotel
  add(tUnd3,t4,(S,t,k)=>{ inBed(S,1); roomNight(S,t,{ under:1, layer:0.8 }); outside(S,t); S.world.lights.focus(0,-12,0,40);
    const u=eio(k); fly(S,u,[[0.5,1.45,1.05],[1.6,2.4,6],[8,0.5,24],[22,-4,56]],[[-0.4,1.05,-2.0],[0,0.5,-1],[0,-6,-3],[0,-14,-5]],u=>L(48,50,u),{ shake:0.002 }); },'pullback');

  // ---------------- OPTION 1 ----------------
  // Hook: Kamera schießt durchs Zimmer zur Tür, Held steht davor
  add(t4,tDu4,(S,t,k)=>{ standDoor(S,P.stand); roomNight(S,t,{ under:1, layer:0.6 }); S.world.lights.focus(-0.3,1,-4,6);
    const u=swift(k); fly(S,u,[[-1.2,1.75,-0.7],[-0.5,1.7,-2.3],[0.08,1.62,-3.3]],[[-0.4,1.1,-4.6],[-0.35,1.2,-4.8],[-0.45,1.25,-5.1]],u=>L(56,48,u),{ shake:0.005, roll:6*Math.sin(u*Math.PI) }); },'o1hook');
  // Tür geht auf (nach innen), Flur mit Rauch und Feuerschein
  add(tDu4,t5,(S,t,k)=>{ const o=eo(seg(t,tOeff,tOeff+0.7)); const ch=standDoor(S,lerpPose(P.pushDoor,P.pullDoor,sm(seg(t,tOeff-0.2,tOeff+0.2))),0,0.12*o);
    S.world.room.door.rotation.y=-1.45*o; roomNight(S,t,{ under:1-o, layer:0.6+0.4*o }); hallFire(S,t,{ r:1.15, r2:0.75 }); S.world.lights.focus(-0.5,1,-5,7);
    shot(S,[L(0.32,0.25,k),1.88,L(-3.05,-3.25,k)],[-0.75,1.05,-5.9],50,{ shake:0.004+0.01*jolt(t,tOeff+0.1) }); },'o1open');
  // "Rechts lodern Flammen im Flur": hinter ihm in der Tür, Schwenk nach rechts + Push-in auf die Flammen
  add(t5,t6,(S,t,k)=>{ const ch=put(H(),{ ...P.scared, rot:{ ...P.scared.rot, head:[-8,-60*sm(seg(k,0.1,0.45)),0] } },-0.6,0,-5.95,Math.PI);
    S.world.room.door.rotation.y=-1.45; hallFire(S,t,{ r:1.0, r2:L(0.35,0.8,k), I:0.75 }); S.world.lights.focus(1,1,ZC,9);
    const pan=sm(seg(k,0.05,0.5)); const push=eo(seg(k,0.35,1));
    const pan2=sm(seg(k,0.3,0.75)); shot(S,[L(-1.0,-0.85,push),1.66,L(-5.3,-5.45,push)],[L(-0.5,3.5,pan2),L(1.2,1.0,pan2),L(-7.5,ZC-0.1,pan2)],L(64,56,push),{ shake:0.005 }); },'o1right');
  // Er rennt nach links zum Fahrstuhl (seitliche Verfolgung)
  const xRun=(t)=>L(-0.55,HALL.liftX+0.2,eio(seg(t,t6+0.1,tDoch+0.05)));
  add(t6,tDoch,(S,t,k)=>{ const x=xRun(t); const run=seg(t,t6+0.05,t6+0.25);
    put(H(),run>0?cycle('run',t*13):P.stand,x,0,ZC+0.15,-Math.PI/2); S.world.room.door.rotation.y=-1.45; hallFire(S,t,{ r:1.1, r2:1.0, I:0.85 }); S.world.lights.focus(x,1,ZC,8);
    shot(S,[x-1.45,1.25,HALL.z1-0.22],[x+0.2,1.05,ZC-0.2],62,{ shake:0.01 }); },'o1run');
  // Fahrstuhltüren gehen auf – Flammen schlagen heraus, er weicht zurück
  add(tDoch,t7,(S,t,k)=>{ const o=eo(seg(t,tDoch+0.05,tDoch+0.5)); const burst=seg(t,tDoch+0.2,tDoch+0.6);
    S.world.hall.ldoors.forEach((d,i)=>d.position.x=(i?1:-1)*(0.275+0.5*o));
    const back=eo(seg(t,tDoch+0.3,tDoch+0.8)); put(H(),lerpPose(P.stand,P.recoil,back),HALL.liftX+0.15,0,L(ZC-0.15,ZC+0.45,back),Math.PI);
    hallFire(S,t,{ r:1.1, r2:1.0, lift:L(0,1.3,burst), liftWind:[0,0.2,L(2.2,0.9,burst)], I:0.65 }); S.world.lights.focus(HALL.liftX,1,ZC,8);
    const j=jolt(t,tDoch+0.25,0.7); shot(S,[HALL.liftX+1.75,0.55,ZC+0.6],[HALL.liftX-0.1,1.35,HALL.z0],56,{ shake:0.005+0.03*j, roll:-4 }); },'o1lift');
  // "Du schaust dich um": er dreht sich um, hinter ihm rückt das Feuer heran
  add(t7,t8,(S,t,k)=>{ const turn=sm(seg(k,0.1,0.6)); const ch=put(H(),{ ...P.scared, rot:{ ...P.scared.rot, head:[-8,L(30,-20,turn),0] } },HALL.liftX+0.15,0,ZC+0.45,L(Math.PI,Math.PI/2,turn));
    S.world.hall.ldoors.forEach((d,i)=>d.position.x=(i?1:-1)*0.775); hallFire(S,t,{ r:1.1, r2:1.1, m:L(0.3,0.9,k), lift:1.3, left:0.3, I:0.8 }); S.world.lights.focus(-4,1,ZC,9);
    const hp=headPos(ch); shot(S,[hp.x+1.1,hp.y+0.05,hp.z+0.25],[hp.x-0.2+2.5*sm(seg(k,0.55,1)),hp.y-0.1,hp.z-0.05],L(40,50,sm(seg(k,0.5,1))),{ shake:0.006 }); },'o1look');
  // "Das Feuer kommt von allen Seiten": schnelle Kreisfahrt, Panik
  add(t8,t9,(S,t,k)=>{ const hy=Math.sin(t*9)*45; const ch=put(H(),{ ...P.scared, rot:{ ...P.scared.rot, head:[-10,hy,0], Chest:[0,hy*0.25,0] } },HALL.liftX+0.3,0,ZC+0.25,Math.PI*0.75);
    S.world.hall.ldoors.forEach((d,i)=>d.position.x=(i?1:-1)*0.775); hallFire(S,t,{ r:1.1, r2:1.2, m:L(0.9,1.2,k), lift:1.3, left:L(0.5,1.15,k), I:0.8 }); S.world.lights.focus(-5,1,ZC,10);
    const a=L(Math.PI*0.98,Math.PI*2.02,eio(k)); const c=[HALL.liftX+0.3,1.15,ZC+0.25]; const near=Math.abs(Math.sin(a)); shot(S,[c[0]+Math.cos(a)*1.75,1.35+0.15*near,c[2]+Math.sin(a)*0.75],[c[0],c[1]+0.1,c[2]],L(56,72,near),{ shake:0.008 }); },'o1orbit');

  // ---------------- OPTION 2 ----------------
  // Hook: Kamera schnellt von unten zur Fassade hoch, er steigt rechts übers Geländer
  const footY=(t)=> t<tAm? 0 : L(-0.45,-1.75,sm(seg(t,tAm,t11)));
  function overRail(S,t){ const ov=sm(seg(t,tDu9-0.1,tAm));
    if(ov<0.5) return put(H(),lerpPose(P.stand,OVER,ov*2),L(1.35,1.62,ov),0,1.05,Math.PI/2);
    const q=(ov-0.5)*2; return put(H(),lerpPose(OVER,climbPose(0),q),L(1.62,PIPE.x,q),L(0,-0.45,q),L(1.05,PIPE.z+0.3,q),L(Math.PI/2,Math.PI,q)); }
  add(t9,tDu9,(S,t,k)=>{ outside(S,t); S.world.lights.focus(2,0,1,6); overRail(S,t);
    const u=swift(k); fly(S,u,[[10,-10,14],[6.8,-3,8],[4.6,0.4,4.6]],[[2,-1,0],[2.1,0.2,0.6],[1.7,0.9,0.9]],u=>L(58,46,u),{ shake:0.004, roll:-9*(1-u) }); },'o2hook');
  add(tDu9,tAm,(S,t,k)=>{ outside(S,t); S.world.lights.focus(2,0,1,5); overRail(S,t);
    shot(S,[L(3.9,3.6,k),L(1.35,1.15,k),L(2.9,2.7,k)],[L(1.6,2.1,k),L(0.95,0.7,k),0.9],46,{ shake:0.003 }); },'o2over');
  // Am Rohr: Blick steil nach unten in die Tiefe
  add(tAm,t10,(S,t,k)=>{ outside(S,t); const y=footY(t); put(H(),climbPose(t*4.2),PIPE.x,y,PIPE.z+0.3,Math.PI); S.world.lights.focus(2.6,-2,1,8);
    shot(S,[L(2.95,2.85,k),L(2.3,2.15,k),L(1.75,1.85,k)],[L(2.35,2.3,k),L(-5,-8,eio(k)),L(0.55,0.75,k)],62,{ shake:0.004 }); },'o2deep');
  // "Erst sieht es gut aus": Seitlich, ruhig
  add(t10,t11,(S,t,k)=>{ outside(S,t); const y=footY(t); const ch=put(H(),climbPose(t*4.2),PIPE.x,y,PIPE.z+0.3,Math.PI); S.world.lights.focus(2.6,-1,1,6);
    shot(S,[L(4.4,4.1,k),L(-0.5,-0.8,k),L(2.4,2.2,k)],[PIPE.x,y+1.0,0.55],42,{ shake:0.003 }); },'o2good');
  // "Dann lösen sich die lockeren Schrauben": Makro auf die Halterung über ihm
  const bY=1.0; const brk=()=>window.S.world.pipe.all.find(b=>Math.abs(b.y-bY)<0.05);
  const screwOut=(t)=>sm(seg(t,t11+0.5,t12-0.15));
  function screws(S,t){ const b=brk(); const o=screwOut(t); b.screws.forEach((s,i)=>{ const oo=cl(o*1.15-i*0.15); s.position.copy(b.base[i]); s.position.z+=0.045*oo; s.rotation.z=-oo*14;
      const fall=t-(t12+0.25+i*0.1); if(fall>0){ s.position.y-=4.9*fall*fall; s.position.z+=0.6*fall; s.rotation.x=fall*9; } }); }
  add(t11,t12-0.75,(S,t,k)=>{ outside(S,t); const y=footY(t); put(H(),climbPose(t*4.2,{ fear:0.3 }),PIPE.x,y,PIPE.z+0.3,Math.PI); screws(S,t);
    const wob=Math.sin(t*38)*0.012*sm(seg(t,t11+1.2,t12)); S.world.pipe.seg.rotation.x=wob; S.world.lights.focus(2.6,1,0.4,3);
    shot(S,[PIPE.x+L(0.4,0.33,k),L(1.08,1.04,k),L(0.66,0.58,k)],[PIPE.x,1.0,0.2],30,{ shake:0.0015 }); },'o2screw');
  // Er schaut erschrocken nach oben
  add(t12-0.75,t12,(S,t,k)=>{ outside(S,t); const y=footY(t); const cp=climbPose(0.4,{ fear:1 }); cp.rot.head=[-28,50,0]; const ch=put(H(),cp,PIPE.x,y,PIPE.z+0.3,Math.PI); screws(S,t);
    S.world.pipe.seg.rotation.x=Math.sin(t*38)*0.015; S.world.lights.focus(2.6,0,0.6,4); const hp=headPos(ch);
    shot(S,[hp.x-0.75,hp.y-0.32,hp.z+0.32],[hp.x,hp.y+0.12,hp.z-0.05],40,{ shake:0.006 }); },'o2scared');
  // Rohr kracht von der Wand: kippt nach außen, dann Sturz
  const tilt=(t)=>0.75*ei(seg(t,tKracht-0.05,tUnd12+0.1))+0.5*sm(seg(t,tUnd12+0.1,tStuerzt+0.8));
  const drop=(t)=>{ const d=t-(tStuerzt-0.2); return d>0?4.9*d*d:0; };
  function pipeFall(S,t){ const Pp=S.world.pipe; Pp.seg.rotation.x=tilt(t)+Math.sin(t*30)*0.01*(t<tKracht+0.4?1:0); Pp.seg.position.y=Pp.yB-drop(t); Pp.seg.updateMatrixWorld(true);
    screws(S,t); // Held hängt am Segment
    const y=footY(t12-0.01); const local=new THREE.Vector3(0,y-Pp.yB,0.3); const wp=local.applyMatrix4(Pp.seg.matrixWorld);
    const falling=t>tStuerzt-0.15; const pose=falling? fallPose(t) : climbPose(0.4,{ fear:1 });
    const ch=put(H(),pose,0,0,0,Math.PI); ch.holder.position.copy(wp); ch.holder.quaternion.copy(Pp.seg.quaternion).multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,1,0),Math.PI));
    ch.holder.updateMatrixWorld(true); return ch; }
  add(t12,tUnd12,(S,t,k)=>{ outside(S,t); pipeFall(S,t); S.world.lights.focus(2.6,-2,0.6,7); const j=jolt(t,tKracht+0.05,0.8);
    shot(S,[L(7.6,7.3,k),-1.1,L(2.2,2.6,k)],[PIPE.x,L(-1.4,-1.0,k),0.9],48,{ shake:0.004+0.035*j }); },'o2crack');
  add(tUnd12,t13,(S,t,k)=>{ outside(S,t); const ch=pipeFall(S,t); S.world.lights.focus(2.6,-6,1,10);
    shot(S,[PIPE.x+0.7,1.9,2.35],[PIPE.x+L(0.1,0.25,k),L(-6,-12,k),L(1.3,1.8,k)],58,{ shake:0.01 }); },'o2fall');

  // ---------------- OPTION 3 ----------------
  const bathStand=[S=>S.world.room.vX, S=>S.world.room.vZ-0.52];
  // Hook: Kamera rauscht durch die Badtür, er hält das Bündel unters Wasser
  function atSink(S,t,{ wet=0 }={}){ const R=S.world.room; const ch=put(H(),P.sink,R.vX,0,R.vZ-0.55,0); R.sheet.visible=false;
    const mh=midHands(ch); R.bundle.visible=true; R.bundle.position.set(mh.x,mh.y+0.05,mh.z+0.08); R.bundle.rotation.set(0.2,Math.sin(t*2)*0.3,0.1); R.bundle.scale.setScalar(1.25);
    R.drape.visible=false; R.drape.position.set(mh.x,mh.y,mh.z+0.08); R.drape.rotation.set(0.15,0,Math.sin(t*3)*0.06);
    R.wetM.color.setHex(0xf4f1ea).lerp(new THREE.Color(0xc4cbcd),wet);
    const sp=[R.vX,1.195,R.vZ+0.1]; S.world.water.setStream(t,sp,[mh.x,mh.y+0.2,mh.z+0.06]);
    S.world.water.setDrops(t,[[mh.x-0.16,mh.x+0.16],mh.y-0.06,[mh.z+0.0,mh.z+0.16]],0.97,0.3+0.7*wet); return ch; }
  add(t13,tDu13,(S,t,k)=>{ roomNight(S,t,{ under:1, layer:0.7 }); atSink(S,t,{ wet:0.2 }); S.world.lights.focus(1.2,1,-3.4,4);
    const u=swift(k); fly(S,u,[[-1.0,1.75,-1.5],[-0.6,1.68,-2.6],[-0.4,1.62,-3.42]],[[0.6,1.2,-3.3],[1.2,1.1,-3.2],[1.43,1.02,-3.1]],u=>L(56,44,u),{ shake:0.004, roll:7*Math.sin(u*Math.PI) }); },'o3hook');
  add(tDu13,tUnd13,(S,t,k)=>{ roomNight(S,t,{ under:1, layer:0.7 }); atSink(S,t,{ wet:L(0.3,1,k) }); S.world.lights.focus(1.2,1,-3.4,4);
    shot(S,[L(-0.4,0.0,eo(k)),L(1.6,1.42,eo(k)),L(-3.42,-3.4,eo(k))],[1.43,L(1.0,0.96,k),-3.1],L(44,34,eo(k)),{ shake:0.002 }); },'o3wet');
  // Er stopft die nasse Rolle in den Türspalt (Kamera am Boden)
  add(tUnd13,tDamit,(S,t,k)=>{ const R=S.world.room; roomNight(S,t,{ under:L(0.6,0,sm(seg(k,0.2,0.8))), layer:0.6 }); R.sheet.visible=false;
    const ch=put(H(),P.stuff,ROOM.doorX+0.05,0,ROOM.z0+0.62,Math.PI); R.roll.visible=true; const f=L(0.25,1,sm(seg(k,0.05,0.85))); R.roll.scale.set(f,1,1); R.roll.position.x=ROOM.doorX-ROOM.doorW/2*(1-f)*0.9-0.05*(1-f);
    R.wetM.color.setHex(0xc4cbcd); S.world.lights.focus(-0.5,1,-4.4,4); R.gap.visible=k<0.6;
    shot(S,[L(-1.9,-1.8,k),L(0.62,0.5,k),L(-3.75,-3.9,k)],[ROOM.doorX-0.15,0.35,ROOM.z0+0.35],60,{ shake:0.003 }); },'o3stuff');
  // Flurseite: Feuer und Rauch drücken gegen die Tür
  const tFeuer13=w(13,'Feuer');
  add(tDamit,tFeuer13,(S,t,k)=>{ const R=S.world.room; R.roll.visible=true; R.gap.visible=false; hallFire(S,t,{ r:1.1, r2:1.0, m:0, I:0.75 }); S.world.smoke.door.set(t,1); S.world.lights.focus(0,1,ZC,7);
    shot(S,[L(-3.4,-3.0,eo(k)),L(1.25,1.1,k),ZC-0.4],[L(0.2,-0.2,k),0.9,ZC+0.45],52,{ shake:0.005 }); },'o3hallA');
  add(tFeuer13,t14,(S,t,k)=>{ const R=S.world.room; R.roll.visible=true; R.gap.visible=false; R.sheet.visible=false; roomNight(S,t,{ under:0, layer:0.5 }); R.wetM.color.setHex(0xc4cbcd);
    put(H(),P.stuff,ROOM.doorX+0.05,0,ROOM.z0+0.62,Math.PI); S.world.lights.focus(-0.5,1,-4.4,4);
    shot(S,[L(0.05,-0.05,eo(k)),L(0.32,0.22,k),L(-4.25,-4.45,eo(k))],[ROOM.doorX-0.1,0.08,ROOM.z0+0.1],L(48,40,k),{ shake:0.002 }); },'o3seal');
  // Anruf bei der Feuerwehr
  add(t14,tUnd14,(S,t,k)=>{ const R=S.world.room; R.roll.visible=true; R.sheet.visible=false; R.gap.visible=false; roomNight(S,t,{ under:0, layer:0.6 });
    const ch=put(H(),P.phoneEar,0.25,0,-2.55,0.35); holdPhoneEar(S,ch); S.world.lights.focus(0,1,-2.4,5); const hp=headPos(ch);
    shot(S,[hp.x+0.45,hp.y-0.08,hp.z+L(1.3,1.1,k)],[hp.x,hp.y-0.15,hp.z],40,{ shake:0.003 }); },'o3call');
  // Er wartet im Sessel, mit Abstand zur Tür; Feuerschein draußen
  const chairSit=(S)=>put(H(),{ ...P.sit, rot:{ head:[6,0,0] } },-0.85,0,-0.76,3.06,{ seatY:0.43 });
  add(tUnd14,t15,(S,t,k)=>{ const R=S.world.room; R.roll.visible=true; R.sheet.visible=false; R.gap.visible=false; roomNight(S,t,{ under:0, layer:0.6 }); outside(S,t); chairSit(S);
    S.world.lights.focus(-0.5,1,-2,6); S.world.smoke.pass.set(t,1); S.world.outGlow.intensity=10*(0.7+0.3*Math.sin(t*9)+0.15*Math.sin(t*23)); shot(S,[L(-0.25,-0.32,k),1.28,L(-2.8,-2.65,k)],[-0.8,0.98,-0.6],L(50,46,k),{ shake:0.002 }); },'o3wait');
  // 30 Minuten später: Wanduhr, Zeiger rasen
  add(t15,tKommt,(S,t,k)=>{ const R=S.world.room; R.roll.visible=true; R.sheet.visible=false; roomNight(S,t,{ under:0, layer:0.5 }); chairSit(S);
    const m=12+30*eio(k); setClock(S,3,m,(m*60)%60); S.world.lights.focus(1.5,1.5,-1.5,4);
    shot(S,[L(0.75,0.95,k),1.95,L(-1.5,-1.55,k)],[2.17,1.95,-1.55],L(38,33,k),{ shake:0.0015 }); },'o3clock');
  // Feuerwehr stürmt herein (Sicht der Hauptfigur aus dem Sessel)
  const ffIn=(S,t)=>{ const R=S.world.room; const o=eo(seg(t,tKommt+0.1,tKommt+0.45)); R.door.rotation.y=-1.65*o; R.roll.visible=true; R.roll.position.z=ROOM.z0+0.1+0.4*o; R.sheet.visible=false;
    const F=S.C; const a=seg(t,tKommt+0.3,tUnd15+0.1);
    const p1=[L(ROOM.doorX,-0.45,eo(a)),L(ZC,-1.9,eo(a))], p2=[L(ROOM.doorX-0.2,0.1,eo(seg(t,tKommt+0.55,tUnd15+0.2))),L(ZC-0.6,-3.6,eo(seg(t,tKommt+0.55,tUnd15+0.2)))];
    const wk=(ph,mv)=>mv>0.02&&mv<0.98?cycle('walk',ph):P.ffLead;
    put(F.ff1,a<1?wk(t*8,a):P.ffReach,p1[0],0,p1[1],face(-0.85-p1[0],-0.76-p1[1])); put(F.ff2,wk(t*8+1,seg(t,tKommt+0.55,tUnd15+0.2)),p2[0],0,p2[1],face(-0.85-p2[0],-0.9-p2[1]));
    for(const c of [F.ff1,F.ff2]){ c.lamp.intensity=26; c.lampLens.visible=true; } };
  add(tKommt,tUnd15,(S,t,k)=>{ roomNight(S,t,{ under:0.6*jolt(t,tKommt+0.2,1.2), layer:0.8 }); hallFire(S,t,{ r:0, smoke:0.7 }); S.world.fires.hallR.off(); S.world.embers.off();
    S.world.hall.hallL.forEach(l=>l.intensity=0.4); ffIn(S,t); chairSit(S); H().holder.visible=false; S.world.lights.focus(-0.2,1,-3,6);
    const j=jolt(t,tKommt+0.15,0.7); shot(S,[-0.85,1.2,-0.82],[L(-0.4,0.0,k),L(1.25,1.15,k),L(-4.8,-2.8,eo(k))],56,{ shake:0.003+0.03*j }); },'o3enter');
  // Rettung: Sie führen ihn hinaus, Kamera fährt im Flur zurück
  function rescue(S,t,k,x){ hallFire(S,t,{ r:0, smoke:0.12 }); S.world.fires.hallR.off(); S.world.embers.off(); S.world.smoke.rise.off();
    S.world.hall.hallL.forEach(l=>l.intensity=0.9); S.world.hall.ceilLamps.forEach(m=>m.material.emissiveIntensity=0.5); S.world.room.door.rotation.y=-1.65; S.scene.fog.color.setHex(0x1d1c1f); S.scene.fog.near=2; S.scene.fog.far=30; const ph=t*6.5; const look=sm(seg(t,S_(16)+0.1,S_(16)+0.5));
    put(H(),cycle('walk',ph,{ rot:{ middleBody:[10,0,0], head:[18-24*look,-26*look,0] }, aim:{ LupperArm:[0.18,-1,0.0], RupperArm:[-0.18,-1,0.0], LlowerArm:[0.08,-1,0.15], RlowerArm:[-0.08,-1,0.15] } }),x,0,ZC-0.15,-Math.PI/2);
    put(S.C.ff1,cycle('walk',ph+0.4,{ aim:{ RupperArm:[-0.6,-0.55,0.35], RlowerArm:[-0.9,0.05,0.15] } }),x+0.12,0,ZC+0.48,-Math.PI/2);
    put(S.C.ff2,cycle('walk',ph+2.2),x+1.25,0,ZC-0.05,-Math.PI/2);
    for(const c of [S.C.ff1,S.C.ff2]){ c.lamp.intensity=14; c.lampLens.visible=true; }
    S.world.lights.focus(x,1,ZC,7); }
  const xr=(t)=>L(-0.9,-3.2,seg(t,tUnd15,END));
  add(tUnd15,t16,(S,t,k)=>{ const x=xr(t); rescue(S,t,k,x); shot(S,[x-L(1.7,2.2,eo(k)),1.3,ZC+0.45],[x+0.3,1.2,ZC],52,{ shake:0.003 }); },'rescueA');
  add(t16,END,(S,t,k)=>{ const x=xr(t); rescue(S,t,k,x); shot(S,[x-L(1.4,2.6,eo(k)),L(1.35,1.5,k),ZC+0.25],[x+0.15,1.35,ZC+0.05],L(40,50,eo(k)),{ shake:0.003 }); },'rescueB');
  return { L:L_, K };
}
let K=null;
export function filmFrame(S,t){ if(!LIST){ const b=build(); LIST=b.L; K=b.K; } T=t; reset(S,t);
  const sh=LIST.find(s=>t>=s.a&&t<s.b)||LIST[LIST.length-1]; const k=cl((t-sh.a)/(sh.b-sh.a)); sh.fn(S,t,k); }
export function cuts(){ if(!LIST){ const b=build(); LIST=b.L; K=b.K; } return { shots:LIST.map(s=>[s.name,+s.a.toFixed(2),+s.b.toFixed(2)]), K }; }

// Einzelbilder zum Testen
export const SHOTS={};
SHOTS.bedtop=(S,t)=>{ reset(S,t); inBed(S,0); S.world.lights.focus(-1,1,-2.2,5); cam(S,[-0.5,2.55,-1.3],[-1.3,0.5,-2.2],60); };
SHOTS.bedtop2=(S,t)=>{ reset(S,t); S.world.room.duvet.visible=false; inBed(S,0); S.world.lights.focus(-1,1,-2.2,5); cam(S,[-0.5,2.55,-1.3],[-1.3,0.5,-2.2],60); };
SHOTS.stuff=(S,t)=>{ reset(S,t); const R=S.world.room; put(H(),P.stuff,ROOM.doorX+0.05,0,ROOM.z0+0.62,Math.PI); R.roll.visible=true; S.world.lights.focus(-0.5,1,-4.4,4); cam(S,[0.2,1.1,-3.2],[-0.5,0.4,-4.6],55); };
SHOTS.rescue=(S,t)=>{ reset(S,t); cam(S,[0,1,0],[1,1,0],50); };
SHOTS.stuffSide=(S,t)=>{ reset(S,t); put(H(),P.stuff,-3,0,ZC,0); S.world.lights.focus(-3,1,ZC,4); cam(S,[-0.8,0.8,ZC],[-3,0.6,ZC],45); };
SHOTS.kneelSide=(S,t)=>{ reset(S,t); put(H(),P.kneelTest,-3,0,ZC,0); S.world.lights.focus(-3,1,ZC,4); cam(S,[-0.8,0.8,ZC],[-3,0.6,ZC],45); };
SHOTS.topRoom=(S,t)=>{ filmFrame(S,42.0); S.world.room.g.children.forEach(c=>{}); cam(S,[-0.2,2.6,-1.0],[-0.4,0,-1.6],70); };
