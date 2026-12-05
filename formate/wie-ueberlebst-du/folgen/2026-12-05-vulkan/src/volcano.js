import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

// Vulkan hinter der Stadt (-z-Seite), Eruptionssäule, Lava-Bomben, rollende Aschewolke, Ascheregen, Asche-Überzug.
// Alles ist eine Funktion von Zeit-Parametern (deterministisch).
const rnd=(s=>()=>{ s=(s*16807)%2147483647; return s/2147483647; });
export const VOLC = { x:60, z:-330, h:150, r:210 };   // Gipfel bei (x, h, z)
const crater=()=>new THREE.Vector3(VOLC.x,VOLC.h-6,VOLC.z);

function colorize(geo,fn){ const g=geo.index?geo.toNonIndexed():geo; const p=g.attributes.position; const a=new Float32Array(p.count*3); const c=new THREE.Color();
  for(let t=0;t<p.count;t+=3){ const x=(p.getX(t)+p.getX(t+1)+p.getX(t+2))/3, y=(p.getY(t)+p.getY(t+1)+p.getY(t+2))/3, z=(p.getZ(t)+p.getZ(t+1)+p.getZ(t+2))/3; fn(c,x,y,z,t);
    for(let k=0;k<3;k++){ a[(t+k)*3]=c.r; a[(t+k)*3+1]=c.g; a[(t+k)*3+2]=c.b; } }
  g.setAttribute('color',new THREE.BufferAttribute(a,3)); if(g.attributes.uv) g.deleteAttribute('uv'); g.computeVertexNormals(); return g; }
function jitter(geo,amt,seed){ const R=rnd(seed); const p=geo.attributes.position; const map=new Map();
  for(let i=0;i<p.count;i++){ const k=`${p.getX(i).toFixed(2)},${p.getY(i).toFixed(2)},${p.getZ(i).toFixed(2)}`; if(!map.has(k)) map.set(k,[(R()-0.5)*amt,(R()-0.5)*amt*0.6,(R()-0.5)*amt]); const d=map.get(k); p.setXYZ(i,p.getX(i)+d[0],p.getY(i)+d[1],p.getZ(i)+d[2]); }
  return geo; }

// ---------------- Vulkankegel ----------------
function buildCone(g){
  const H=VOLC.h, Rb=VOLC.r, Rt=26; const pts=[];
  for(let i=0;i<=18;i++){ const k=i/18; const r=Rt+(Rb-Rt)*Math.pow(1-k,1.9); pts.push(new THREE.Vector2(r,k*H)); }
  pts.push(new THREE.Vector2(Rt-4,H+1)); pts.push(new THREE.Vector2(Rt-10,H-14)); pts.push(new THREE.Vector2(0.1,H-16));
  let geo=new THREE.LatheGeometry(pts.reverse(),44).toNonIndexed(); jitter(geo,7,77);
  const R=rnd(5); const lava=new THREE.Color(0xff5a14);
  geo=colorize(geo,(c,x,y,z)=>{ const k=y/H; const a=Math.atan2(z,x);
    // Felsfarben: unten bewachsen (olivgrün-braun), oben dunkles Gestein, Gipfel fast schwarz
    const base=k<0.3? new THREE.Color(0x4f5a35).lerp(new THREE.Color(0x5b4c3a),k/0.3) : new THREE.Color(0x5b4c3a).lerp(new THREE.Color(0x2a2522),Math.min(1,(k-0.3)/0.6));
    c.copy(base).multiplyScalar(0.85+R()*0.25);
    // Rinnen (Furchen) entlang der Flanke
    if(Math.sin(a*11+k*3)>0.82) c.multiplyScalar(0.7); });
  const m=new THREE.MeshStandardMaterial({ vertexColors:true, flatShading:true, roughness:1, envMapIntensity:0.15, fog:false });
  const cone=new THREE.Mesh(geo,m); cone.position.set(VOLC.x,-4,VOLC.z); cone.receiveShadow=false; g.add(cone);
  // Lavaströme: emissive Bänder auf der Flanke (zur Stadt hin, -> +z), wachsen mit uLava
  const lavaMat=new THREE.MeshBasicMaterial({ color:0xff6a1a, fog:false, transparent:true, opacity:1 });
  const streams=[]; for(let s=0;s<7;s++){ const a=Math.PI/2+(s-3)*0.24+(R()-0.5)*0.1; const pts2=[];
    for(let i=0;i<=24;i++){ const k=i/24; const y=H-2-k*H*0.85; const kk=y/H; const r=Rt+(Rb-Rt)*Math.pow(1-kk,1.9)+1.5; const aa=a+Math.sin(k*7+s*1.7)*0.07+k*0.12*(s%2?1:-1); pts2.push(new THREE.Vector3(Math.cos(aa)*r,y,Math.sin(aa)*r)); }
    const curve=new THREE.CatmullRomCurve3(pts2); const tg=new THREE.TubeGeometry(curve,40,1.0+R()*0.8,5,false);
    const me=new THREE.Mesh(tg,lavaMat); me.position.copy(cone.position); g.add(me); me.geometry.setDrawRange(0,0); me.userData.n=tg.index.count; streams.push(me); }
  // Glühen im Krater
  const glow=new THREE.Mesh(new THREE.CircleGeometry(Rt-6,20),new THREE.MeshBasicMaterial({ color:0xff7a2a, fog:false })); glow.rotation.x=-Math.PI/2; glow.position.set(VOLC.x,VOLC.h-8,VOLC.z); g.add(glow);
  return { cone, streams, glow }; }

// ---------------- Puff-Wolken (geteilte Geometrie, InstancedMesh) ----------------
function puffGeo(seed){ const g=new THREE.IcosahedronGeometry(1,1).toNonIndexed(); jitter(g,0.28,seed); g.computeVertexNormals(); return g; }
function puffMat(col,emis=0x000000){ return new THREE.MeshStandardMaterial({ color:col, flatShading:true, roughness:1, envMapIntensity:0.25, emissive:emis, vertexColors:false }); }

// Eruptionssäule: Puffs steigen aus dem Krater, oben pilzartig ausgebreitet. age = Sekunden seit Ausbruch.
function buildColumn(g){
  const N=300; const R=rnd(91); const im=new THREE.InstancedMesh(puffGeo(3),puffMat(0x5f5853),N); im.frustumCulled=false; im.castShadow=false; im.material.fog=false;
  const glowN=40; const ig=new THREE.InstancedMesh(puffGeo(4),new THREE.MeshBasicMaterial({ color:0xff6a20, fog:false }),glowN); ig.frustumCulled=false;
  const P=[]; for(let i=0;i<N;i++) P.push({ ph:R(), a:R()*6.283, r:R(), s:0.6+R()*0.8, sp:0.8+R()*0.4, c:0.75+R()*0.35 });
  const G=[]; for(let i=0;i<glowN;i++) G.push({ ph:R(), a:R()*6.283, r:R(), s:0.5+R()*0.7 });
  g.add(im); g.add(ig);
  const m4=new THREE.Matrix4(), q=new THREE.Quaternion(), e=new THREE.Euler(), sc=new THREE.Vector3(), p=new THREE.Vector3(), col=new THREE.Color();
  const C=crater();
  const set=(age,t)=>{ const on=age>0; im.visible=ig.visible=on; if(!on) return;
    const top=Math.min(520,60+age*95);           // Höhe der Säule wächst schnell
    for(let i=0;i<N;i++){ const u=P[i]; let f=(u.ph+t*0.035*u.sp)%1; const y=f*top; if(y>age*110+20){ sc.setScalar(0.001); }
      const k=y/520; const spread=k>0.72? (k-0.72)/0.28 : 0;      // Pilzkappe
      const rad=14+y*0.16+spread*spread*260*u.r; const a=u.a+t*0.08;
      p.set(C.x+Math.cos(a)*rad*u.r, C.y+y-spread*30, C.z+Math.sin(a)*rad*u.r*0.8);
      const s=(9+y*0.08+spread*38)*u.s*Math.min(1,age*1.5); e.set(t*0.1*u.sp+u.a, u.a, 0); q.setFromEuler(e);
      if(y>age*110+20) sc.setScalar(0.001); else sc.set(s,s*0.85,s); m4.compose(p,q,sc); im.setMatrixAt(i,m4);
      col.setRGB(1,1,1).multiplyScalar(u.c*(0.8+0.6*k)); if(y<70) col.lerp(new THREE.Color(1.6,0.6,0.25),(1-y/70)*0.6); im.setColorAt(i,col); }
    im.instanceMatrix.needsUpdate=true; if(im.instanceColor) im.instanceColor.needsUpdate=true;
    for(let i=0;i<glowN;i++){ const u=G[i]; const f=(u.ph+t*0.5)%1; const y=f*60; const s=(9+f*10)*u.s*(1-f*0.6)*Math.min(1,age*2);
      p.set(C.x+Math.cos(u.a)*u.r*14, C.y+y, C.z+Math.sin(u.a)*u.r*12); q.identity(); sc.setScalar(s); m4.compose(p,q,sc); ig.setMatrixAt(i,m4); }
    ig.instanceMatrix.needsUpdate=true; };
  return { im, ig, set }; }

// Lava-Bomben: glühende Brocken auf Parabelbahnen
function buildBombs(g){ const N=40; const R=rnd(17); const im=new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1,0),new THREE.MeshBasicMaterial({ color:0xffa040, fog:false }),N); im.frustumCulled=false; g.add(im);
  const B=[]; for(let i=0;i<N;i++) B.push({ ph:R(), a:R()*6.283, v:40+R()*55, up:70+R()*60, s:2+R()*3 });
  const m4=new THREE.Matrix4(), q=new THREE.Quaternion(), sc=new THREE.Vector3(), p=new THREE.Vector3(); const C=crater();
  const set=(age,t)=>{ im.visible=age>0.15; if(!im.visible) return;
    for(let i=0;i<N;i++){ const u=B[i]; const T=3.2; const f=((u.ph*T+t)%T); const x=Math.cos(u.a)*u.v*f*0.5, z=Math.sin(u.a)*u.v*f*0.5, y=u.up*f-9.81*2.2*f*f;
      p.set(C.x+x,C.y+Math.max(-60,y),C.z+z); q.identity(); sc.setScalar(y<-50?0.001:u.s); m4.compose(p,q,sc); im.setMatrixAt(i,m4); }
    im.instanceMatrix.needsUpdate=true; };
  return { set }; }

// Rollende Aschewolke: breite Wand aus Puffs, Front bei z=front, rollt (Puffs drehen sich), oben aufquellend.
function buildAshWall(g){
  const N=420; const R=rnd(333); const mat=puffMat(0x9a9189); const im=new THREE.InstancedMesh(puffGeo(9),mat,N); im.frustumCulled=false; im.castShadow=false; g.add(im);
  const P=[]; for(let i=0;i<N;i++){ const row=i<260?0:1; P.push({ x:-190+R()*300, d:row? 20+R()*120 : R()*18, y:R(), s:0.6+R()*0.7, a:R()*6.28, sp:0.5+R()*0.8, c:0.7+R()*0.45 }); }
  const m4=new THREE.Matrix4(), q=new THREE.Quaternion(), e=new THREE.Euler(), sc=new THREE.Vector3(), p=new THREE.Vector3(), col=new THREE.Color();
  const set=(front,t,{ height=90 }={})=>{ im.visible=front>-900; if(!im.visible) return;
    for(let i=0;i<N;i++){ const u=P[i]; const z=front-u.d; const roll=t*0.6*u.sp+u.a;
      const yy=u.y*height*(0.35+0.65*Math.min(1,u.d/30)); const bulge=Math.sin(u.x*0.05+t*0.4)*4;
      const s=(10+u.y*16)*u.s;
      p.set(u.x+Math.sin(t*0.3+u.a)*2, yy+u.s*8, z-s*0.85+bulge+Math.cos(roll)*2); e.set(roll,u.a,roll*0.5); q.setFromEuler(e); sc.set(s,s*0.8,s); m4.compose(p,q,sc); im.setMatrixAt(i,m4);
      col.setRGB(1,0.97,0.93).multiplyScalar(u.c*(0.55+0.45*u.y)); im.setColorAt(i,col); }
    im.instanceMatrix.needsUpdate=true; if(im.instanceColor) im.instanceColor.needsUpdate=true; };
  return { set, im }; }

// Ascheregen: Flocken in einer Box um ein Zentrum, fallen und treiben (deterministisch)
function buildAshfall(scene){ const N=2600; const R=rnd(4242); const geo=new THREE.PlaneGeometry(1,1);
  const mat=new THREE.MeshBasicMaterial({ color:0x8d8781, side:THREE.DoubleSide, transparent:true, opacity:0.9, depthWrite:false });
  const im=new THREE.InstancedMesh(geo,mat,N); im.frustumCulled=false; scene.add(im);
  const F=[]; for(let i=0;i<N;i++) F.push({ x:R(), y:R(), z:R(), s:0.025+R()*0.05, sp:0.6+R()*0.8, w:R()*6.28 });
  const m4=new THREE.Matrix4(), q=new THREE.Quaternion(), e=new THREE.Euler(), sc=new THREE.Vector3(), p=new THREE.Vector3();
  const set=(c,t,{ dens=1, size=[30,14,30], drift=[1.2,0,0.6], scale=1 }={})=>{ im.visible=dens>0; if(!dens) return; const n=Math.floor(N*Math.min(1,dens));
    for(let i=0;i<N;i++){ const u=F[i]; if(i>=n){ sc.setScalar(0.0001); m4.compose(p,q,sc); im.setMatrixAt(i,m4); continue; }
      const fy=((u.y - t*0.09*u.sp)%1+1)%1; const fx=((u.x + t*drift[0]*0.02*u.sp/size[0]*20)%1+1)%1, fz=((u.z + t*drift[2]*0.02*u.sp/size[2]*20)%1+1)%1;
      p.set(c[0]+(fx-0.5)*size[0]+Math.sin(t*1.3+u.w)*0.15, c[1]+fy*size[1], c[2]+(fz-0.5)*size[2]);
      e.set(t*2*u.sp+u.w,u.w,t*1.5); q.setFromEuler(e); sc.setScalar(u.s*scale); m4.compose(p,q,sc); im.setMatrixAt(i,m4); }
    im.instanceMatrix.needsUpdate=true; };
  return { set, im }; }

// Rauch aus der Motorhaube (Option 2)
function buildSmoke(scene){ const N=26; const R=rnd(55); const im=new THREE.InstancedMesh(puffGeo(12),new THREE.MeshStandardMaterial({ color:0xa49e97, flatShading:true, roughness:1, transparent:true, opacity:0.55, depthWrite:false }),N); im.frustumCulled=false; scene.add(im);
  const P=[]; for(let i=0;i<N;i++) P.push({ ph:R(), a:R()*6.28, s:0.6+R()*0.6 });
  const m4=new THREE.Matrix4(), q=new THREE.Quaternion(), sc=new THREE.Vector3(), p=new THREE.Vector3();
  const set=(c,t,str)=>{ im.visible=str>0; if(!im.visible) return; for(let i=0;i<N;i++){ const u=P[i]; const f=(u.ph+t*0.45)%1;
      p.set(c[0]+Math.cos(u.a)*0.25+f*0.6, c[1]+f*2.6, c[2]+Math.sin(u.a)*0.3); const s=(0.12+f*0.45)*u.s*str*(1-f*0.3); q.identity(); sc.setScalar(s); m4.compose(p,q,sc); im.setMatrixAt(i,m4); }
    im.instanceMatrix.needsUpdate=true; };
  return { set }; }

// Asche-Überzug für alle Weltmaterialien: nach oben zeigende Flächen werden aschgrau, Rest entsättigt.
export const ASH={ value:0 };
export function ashify(root,skip=new Set()){
  root.traverse(o=>{ if(!o.isMesh||skip.has(o)) return; const ms=Array.isArray(o.material)?o.material:[o.material];
    for(const m of ms){ if(!m||!m.isMeshStandardMaterial||m.userData.ashed) continue; m.userData.ashed=true; const prev=m.onBeforeCompile; const prevKey=m.customProgramCacheKey;
      m.onBeforeCompile=(sh,r)=>{ if(prev) prev.call(m,sh,r); sh.uniforms.uAsh=ASH;
        sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nuniform float uAsh;')
          .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
            { vec3 wn=normalize((vec4(normal,0.)*viewMatrix).xyz); float up=smoothstep(0.25,0.85,wn.y); float lum=dot(diffuseColor.rgb,vec3(.3,.59,.11));
              vec3 grey=vec3(lum)*vec3(1.0,0.97,0.93); diffuseColor.rgb=mix(diffuseColor.rgb,grey,uAsh*0.75);
              diffuseColor.rgb=mix(diffuseColor.rgb,vec3(0.36,0.345,0.33),uAsh*up*0.92); }`); };
      m.customProgramCacheKey=()=>(prevKey?prevKey.call(m):'')+'|ash'; m.needsUpdate=true; } }); }

export function buildVolcano(scene){
  const g=new THREE.Group(); scene.add(g);
  const cone=buildCone(g); const column=buildColumn(g); const bombs=buildBombs(g); const wall=buildAshWall(scene); const ashfall=buildAshfall(scene); const smoke=buildSmoke(scene);
  // Lichter: rotes Glühen vom Vulkan (wirkt auf die Stadt), Blitz/Explosion
  const glowL=new THREE.PointLight(0xff5a20,0,1400,1.2); glowL.position.set(VOLC.x,VOLC.h+40,VOLC.z+60); scene.add(glowL);
  // Ruhiger Dampf vor dem Ausbruch (ein paar Puffs)
  const steamN=14; const R=rnd(8); const steam=new THREE.InstancedMesh(puffGeo(21),new THREE.MeshStandardMaterial({ color:0xb8b2aa, flatShading:true, roughness:1, fog:false, transparent:true, opacity:0.75 }),steamN); steam.frustumCulled=false; g.add(steam);
  const SP=[]; for(let i=0;i<steamN;i++) SP.push({ ph:R(), a:R()*6.28, s:0.7+R()*0.5 });
  const m4=new THREE.Matrix4(), q=new THREE.Quaternion(), sc=new THREE.Vector3(), p=new THREE.Vector3(); const C=crater();
  // age: Sekunden seit Ausbruch (<0 = noch ruhig); lava 0..1; t = Zeit für Bewegung
  const set=(age,t,{ lava=null }={})=>{
    column.set(age,t+age); bombs.set(age,t);
    steam.visible=age<0.6; if(steam.visible){ for(let i=0;i<steamN;i++){ const u=SP[i]; const f=(u.ph+t*0.04)%1; p.set(C.x+Math.cos(u.a)*8+f*30,C.y+f*70,C.z+Math.sin(u.a)*8); const s=(8+f*14)*u.s; q.identity(); sc.setScalar(s); m4.compose(p,q,sc); steam.setMatrixAt(i,m4); } steam.instanceMatrix.needsUpdate=true; }
    const lv=lava??Math.max(0,Math.min(1,(age-0.3)/12)); cone.streams.forEach((s,i)=>{ const k=Math.max(0,Math.min(1,lv*1.25-i*0.05))*[1,0.55,0.8,0.4,0.95,0.6,0.7][i%7]; s.geometry.setDrawRange(0,Math.floor(s.userData.n*k/3)*3); });
    cone.glow.material.color.setHex(age>0?0xffa040:0xb04a20);
    glowL.intensity=age>0? 2.5+0.6*Math.sin(t*7)*Math.sin(t*3.1) : 0.3; };
  return { g, set, wall, ashfall, smoke, glowL, cone }; }
