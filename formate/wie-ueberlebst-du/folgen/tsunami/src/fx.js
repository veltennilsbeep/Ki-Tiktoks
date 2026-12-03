import * as THREE from 'three';
import { PAL, LIGHT } from './art.js';

// Deterministische Effekte (Funktion der Zeit seit Auslösung): Blätter-Explosion, Staubwolken, Funken, Sterne
const rnd=(s=>()=>{ s=(s*16807)%2147483647; return s/2147483647; });
const _m=new THREE.Matrix4(), _q=new THREE.Quaternion(), _e=new THREE.Euler(), _p=new THREE.Vector3(), _s=new THREE.Vector3();

export function buildFX(scene){
  // Blätter (flache Tetraeder in Laubfarben)
  const NL=160; const lg=new THREE.TetrahedronGeometry(0.11,0); lg.scale(1,0.35,1);
  const leaves=new THREE.InstancedMesh(lg,new THREE.MeshStandardMaterial({ flatShading:true, roughness:0.85, envMapIntensity:LIGHT.env }),NL);
  const cols=[PAL.leafA,PAL.leafB,PAL.leafC,PAL.leafAutumn,0x7aa040]; const R=rnd(3); const c=new THREE.Color();
  const L=[]; for(let i=0;i<NL;i++){ c.setHex(cols[i%cols.length]).multiplyScalar(0.9+R()*0.2); leaves.setColorAt(i,c);
    L.push({ v:[(R()-0.5)*2, 0.35+R()*1.1, (R()-0.5)*2], sp:2+R()*9, rx:R()*6, ry:R()*6, w:(R()-0.5)*14, s:0.6+R()*0.9, drag:0.6+R()*0.8 }); }
  leaves.frustumCulled=false; leaves.castShadow=true; leaves.visible=false; scene.add(leaves);
  // Staubwolken (Cartoon-Puffs)
  const NP=14; const puffM=new THREE.MeshStandardMaterial({ color:0xc9b79c, roughness:1, transparent:true, opacity:0.8, flatShading:true, depthWrite:false });
  const puffs=[]; for(let i=0;i<NP;i++){ const m=new THREE.Mesh(new THREE.IcosahedronGeometry(1,1),puffM.clone()); m.visible=false; scene.add(m);
    puffs.push({ m, d:[(R()-0.5)*2,0.2+R()*0.8,(R()-0.5)*2], r:0.6+R()*0.9, sp:1+R()*2.5 }); }
  // Funken
  const NS=60; const sg=new THREE.BoxGeometry(0.03,0.03,0.12);
  const sparks=new THREE.InstancedMesh(sg,new THREE.MeshStandardMaterial({ color:0x000000, emissive:0xffb43a, emissiveIntensity:4 }),NS); sparks.frustumCulled=false; sparks.visible=false; scene.add(sparks);
  const SP=[]; for(let i=0;i<NS;i++) SP.push({ v:[(R()-0.5)*3,1+R()*3,(R()-0.5)*3], life:0.25+R()*0.45 });
  // Cartoon-Stern (Aufprall-Blitz)
  const starShape=new THREE.Shape(); for(let i=0;i<16;i++){ const a=i/16*Math.PI*2, r=i%2?0.45:1.0; const x=Math.cos(a)*r, y=Math.sin(a)*r; i?starShape.lineTo(x,y):starShape.moveTo(x,y); }
  const star=new THREE.Mesh(new THREE.ShapeGeometry(starShape),new THREE.MeshBasicMaterial({ color:0xfff3b0, transparent:true, opacity:0.9, depthWrite:false, fog:false })); star.visible=false; scene.add(star);
  const flashLight=new THREE.PointLight(0xffd59a,0,25,1.5); scene.add(flashLight);

  // Wind-Blätter: Strom durch einen Bereich um c (deterministisch, Funktion der Zeit)
  const NW=150; const wl=new THREE.InstancedMesh(lg,leaves.material,NW); wl.frustumCulled=false; wl.castShadow=false; scene.add(wl); wl.visible=false;
  const WL=[]; for(let i=0;i<NW;i++){ c.setHex(cols[i%cols.length]).multiplyScalar(0.85+R()*0.25); wl.setColorAt(i,c); WL.push({ x:R(), y:R(), z:R(), sp:0.7+R()*0.6, ph:R()*6.28, rx:R()*6, w:(R()-0.5)*12, s:0.5+R()*0.8 }); }
  // Staub-/Putzkrümel, die von der Decke rieseln (Keller)
  const NK=90; const kg=new THREE.BoxGeometry(0.018,0.018,0.018); const km=new THREE.MeshStandardMaterial({ color:0xd8d0c0, roughness:1 });
  const specks=new THREE.InstancedMesh(kg,km,NK); specks.frustumCulled=false; specks.visible=false; scene.add(specks);
  const SK=[]; for(let i=0;i<NK;i++) SK.push({ x:R(), z:R(), ph:R(), sp:0.8+R()*0.8, s:0.6+R()*1.4 });

  // ---------- Wasser-Effekte ----------
  const foamM=new THREE.MeshStandardMaterial({ color:0xf4fbfb, roughness:0.6, flatShading:true, envMapIntensity:0.6, emissive:0x9fd8dc, emissiveIntensity:0.25, transparent:true, opacity:0.88 });
  const NB=520; const blob=new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1,0),foamM,NB); blob.frustumCulled=false; blob.castShadow=false; blob.visible=false; scene.add(blob);
  const BL=[]; for(let i=0;i<NB;i++) BL.push({ a:R(), b:R(), c:R(), d:R(), e:R() }); let nb=0;
  const hideRest=()=>{ for(let i=nb;i<NB;i++){ _m.makeScale(0,0,0); blob.setMatrixAt(i,_m); } blob.instanceMatrix.needsUpdate=true; };
  const putBlob=(x,y,z,s,rx)=>{ if(nb>=NB||s<=0.001) return; _e.set(rx,rx*1.3,0); _q.setFromEuler(_e); _p.set(x,y,z); _s.set(s*0.55,s*0.45,s*0.55); _m.compose(_p,_q,_s); blob.setMatrixAt(nb++,_m); };
  // Blasen (Unterwasser)
  const bubM=new THREE.MeshStandardMaterial({ color:0xdff8ff, roughness:0.1, transparent:true, opacity:0.55, emissive:0x6ad0e0, emissiveIntensity:0.35, depthWrite:false });
  const NU=140; const bub=new THREE.InstancedMesh(new THREE.SphereGeometry(1,8,6),bubM,NU); bub.frustumCulled=false; bub.visible=false; scene.add(bub);
  const BU=[]; for(let i=0;i<NU;i++) BU.push({ x:R()-0.5, z:R()-0.5, ph:R(), sp:0.6+R()*0.8, s:0.02+R()*0.05, w:R()*6 });
  // Sand-Krümel (Graben)
  const sandM=new THREE.MeshStandardMaterial({ color:0xd9bf8e, roughness:1, flatShading:true });
  const NSD=120; const sand=new THREE.InstancedMesh(new THREE.TetrahedronGeometry(1,0),sandM,NSD); sand.frustumCulled=false; sand.visible=false; scene.add(sand);
  const SD=[]; for(let i=0;i<NSD;i++) SD.push({ v:[(R()-0.5)*1.2,1.2+R()*1.6,0.4+R()*1.2], ph:R(), s:0.02+R()*0.04 });
  // Tropfen (nass)
  const dropM=new THREE.MeshStandardMaterial({ color:0xcfefff, roughness:0.05, metalness:0.1, transparent:true, opacity:0.8, emissive:0x7ab8c8, emissiveIntensity:0.3 });
  const ND=50; const drops=new THREE.InstancedMesh(new THREE.SphereGeometry(1,6,4),dropM,ND); drops.frustumCulled=false; drops.visible=false; scene.add(drops);
  const DR=[]; for(let i=0;i<ND;i++) DR.push({ x:(R()-0.5)*0.5, y:R(), z:(R()-0.5)*0.3, ph:R(), sp:0.6+R()*0.6 });
  const api={

    // Gischt von der Wellenlippe: pts = Kammpunkte, t = Zeit
    lipSpray(pts,t,{ dir=[0,0.6,1], size=1, near=null, maxd=90, count=260 }={}){ if(!pts.length) return; blob.visible=true;
      for(let i=0;i<count;i++){ const b=BL[i%NB]; const p=pts[Math.floor(b.a*pts.length)]; if(near&&Math.hypot(p[0]-near[0],p[2]-near[2])>maxd) continue;
        const life=1.1+b.b*0.9; const age=((t*0.9+b.c*life)%life); const v=[(b.d-0.5)*3, 2+b.e*4*dir[1]*2, (2+b.b*5)*dir[2]];
        putBlob(p[0]+v[0]*age, p[1]+v[1]*age-4.9*age*age+0.5, p[2]+v[2]*age, size*(0.18+b.e*0.35)*(1-age/life*0.6), b.a*20+t*3); } },
    // Schaumkante am Fuß der Welle bzw. an der Flutfront (Linie entlang x bei z, Höhe y)
    foamLine(x0,x1,z,yfn,t,{ size=1, n=140 }={}){ blob.visible=true; for(let i=0;i<n;i++){ const b=BL[(i*7+3)%NB]; const x=x0+(x1-x0)*b.a; const bob=Math.sin(t*4+b.b*9)*0.25;
        putBlob(x,yfn(x)+0.1+bob*size*0.5, z+(b.c-0.5)*3*size, size*(0.22+b.d*0.4), b.e*10+t); } },
    // großer Aufprall-Spritzer: o = Mittelpunkt, dt = Zeit seit Aufprall
    splash(o,dt,{ size=1, n=160, up=1, spread=1, dir=[0,0,0] }={}){ if(dt<0||dt>3.5) return; blob.visible=true;
      for(let i=0;i<n;i++){ const b=BL[(i*13+5)%NB]; const a=b.a*6.283; const sp=(3+b.b*9)*size; const vy=(4+b.c*10)*up*size;
        const x=o[0]+(Math.cos(a)*sp*spread+dir[0]*sp)*Math.min(dt,1.2)*0.8, z=o[2]+(Math.sin(a)*sp*spread*0.6+dir[2]*sp)*Math.min(dt,1.2)*0.8, y=o[1]+vy*dt-4.9*dt*dt;
        if(y<o[1]-2) continue; putBlob(x,y,z, size*(0.15+b.d*0.4)*Math.max(0.15,1-dt/3.5), b.e*10+dt*4); } },
    flushBlobs(){ hideRest(); nb=0; },
    bubbles(c,t,{ r=0.6, h=3, str=1 }={}){ bub.visible=true; const n=Math.round(NU*Math.min(1,str));
      for(let i=0;i<NU;i++){ const u=BU[i]; if(i>=n){ _m.makeScale(0,0,0); bub.setMatrixAt(i,_m); continue; } const f=(u.ph+t*u.sp*0.5)%1;
        _p.set(c[0]+u.x*r*2+Math.sin(t*3+u.w)*0.05, c[1]+f*h, c[2]+u.z*r*2); _q.identity(); _s.setScalar(u.s*(0.6+f)); _m.compose(_p,_q,_s); bub.setMatrixAt(i,_m); }
      bub.instanceMatrix.needsUpdate=true; },
    sandFly(o,t,dirY,{ str=1 }={}){ if(str<=0) return; sand.visible=true; const c=Math.cos(dirY), s=Math.sin(dirY);
      for(let i=0;i<NSD;i++){ const d=SD[i]; const age=((t*1.6+d.ph)%1)*0.7; const vx=d.v[0], vz=d.v[2]; const x=o[0]+(vx*c+vz*s)*age, z=o[2]+(-vx*s+vz*c)*age, y=o[1]+d.v[1]*age-4.9*age*age;
        _p.set(x,y,z); _e.set(i,i*2,0); _q.setFromEuler(_e); _s.setScalar(d.s*(i<NSD*str?1:0)); _m.compose(_p,_q,_s); sand.setMatrixAt(i,_m); } sand.instanceMatrix.needsUpdate=true; },
    drips(c,t,{ h=1.6, str=1 }={}){ if(str<=0) return; drops.visible=true;
      for(let i=0;i<ND;i++){ const d=DR[i]; const f=(d.ph+t*d.sp)%1; _p.set(c[0]+d.x, c[1]+h*(0.3+d.y*0.7)-f*f*1.6, c[2]+d.z); _q.identity(); _s.set(0.012,0.022,0.012).multiplyScalar(i<ND*str?1:0); _m.compose(_p,_q,_s); drops.setMatrixAt(i,_m); }
      drops.instanceMatrix.needsUpdate=true; },
    reset(){ nb=0; blob.visible=false; bub.visible=false; sand.visible=false; drops.visible=false; wl.visible=false; specks.visible=false; leaves.visible=false; sparks.visible=false; star.visible=false; puffs.forEach(p=>p.m.visible=false); flashLight.intensity=0; },
    // Blätter fliegen aus o heraus (dt = Zeit seit Aufprall), dir = Grundrichtung
    leafBurst(o,dt,{ power=1, dir=[0,0,0], spread=1, count=NL }={}){ if(dt<0||dt>3.5) return; leaves.visible=true;
      for(let i=0;i<NL;i++){ const l=L[i]; if(i>=count){ _s.setScalar(0); _m.compose(_p.set(0,-99,0),_q,_s); leaves.setMatrixAt(i,_m); continue; }
        const sp=l.sp*power; const k=Math.min(dt,1/l.drag)*l.drag; const tt=dt;
        const vx=(l.v[0]*spread+dir[0])*sp, vy=(l.v[1]+dir[1])*sp, vz=(l.v[2]*spread+dir[2])*sp;
        const fall=Math.max(0,dt-0.4);
        _p.set(o[0]+vx*(1-Math.exp(-tt*1.6))/1.6, o[1]+vy*(1-Math.exp(-tt*1.6))/1.6 - 0.6*fall*fall - 0.4*fall, o[2]+vz*(1-Math.exp(-tt*1.6))/1.6);
        if(_p.y<0.05) _p.y=0.05;
        _e.set(l.rx+tt*l.w, l.ry+tt*l.w*0.7, 0); _q.setFromEuler(_e); _s.setScalar(l.s*(dt<0.08?dt/0.08:1)); _m.compose(_p,_q,_s); leaves.setMatrixAt(i,_m); }
      leaves.instanceMatrix.needsUpdate=true; },
    dust(o,dt,{ size=1, n=NP, color=0xc9b79c }={}){ if(dt<0||dt>4) return;
      for(let i=0;i<n&&i<NP;i++){ const p=puffs[i]; p.m.visible=true; const k=1-Math.exp(-dt*2.2);
        p.m.position.set(o[0]+p.d[0]*p.sp*k*size, o[1]+p.d[1]*p.sp*k*size*0.8+0.2, o[2]+p.d[2]*p.sp*k*size);
        p.m.scale.setScalar(p.r*size*(0.4+1.2*k)); p.m.material.opacity=0.85*Math.max(0,1-dt/3.5); p.m.material.color.setHex(color); } },
    sparks(o,dt,{ dur=0.8 }={}){ if(dt<0||dt>dur+0.8) return; sparks.visible=true;
      for(let i=0;i<NS;i++){ const s=SP[i]; const age=(dt+i*0.013)%s.life; const on=dt<dur;
        _p.set(o[0]+s.v[0]*age, o[1]+s.v[1]*age-4.9*age*age, o[2]+s.v[2]*age); _q.setFromUnitVectors(new THREE.Vector3(0,0,1),new THREE.Vector3(s.v[0],s.v[1]-9.8*age,s.v[2]).normalize());
        _s.setScalar(on?1:0); _m.compose(_p,_q,_s); sparks.setMatrixAt(i,_m); } sparks.instanceMatrix.needsUpdate=true; },
    star(pos,camPos,dt,{ size=1.2, dur=0.35 }={}){ if(dt<0||dt>dur){ return; } star.visible=true; star.position.set(...pos); star.lookAt(...camPos);
      const k=dt/dur; star.scale.setScalar(size*(0.4+1.2*Math.sin(Math.min(1,k*1.4)*Math.PI*0.5))); star.rotation.z+=0; star.material.opacity=0.95*(1-k*k);
      flashLight.position.set(...pos); flashLight.intensity=30*(1-k); },
    // c = Mittelpunkt, size = [sx,sy,sz], dir = Windrichtung (normiert, xz), str = 0..1
    wind(cpos,t,{ size=[30,6,30], dir=[1,0,0.3], str=1, speed=9, count=NW }={}){ if(str<=0) return; wl.visible=true; const n=Math.round(count*Math.min(1,str*1.2));
      for(let i=0;i<NW;i++){ const l=WL[i]; if(i>=n){ _m.makeScale(0,0,0); wl.setMatrixAt(i,_m); continue; }
        const tr=(l.x+t*speed*l.sp/size[0])%1; const dl=Math.hypot(dir[0],dir[2])||1, dx=dir[0]/dl, dz=dir[2]/dl; const x=cpos[0]+(tr-0.5)*size[0]*dx+(l.z-0.5)*size[2]*(-dz);
        const z=cpos[2]+(tr-0.5)*size[0]*dz+(l.z-0.5)*size[2]*dx;
        const y=cpos[1]+l.y*size[1]+Math.sin(t*3*l.sp+l.ph)*0.6*str;
        _p.set(x,Math.max(0.05,y),z); _e.set(l.rx+t*l.w,t*l.w*0.6,0); _q.setFromEuler(_e); _s.setScalar(l.s); _m.compose(_p,_q,_s); wl.setMatrixAt(i,_m); }
      wl.instanceMatrix.needsUpdate=true; },
    specks(x0,x1,z0,z1,yTop,yBot,t,str=1){ if(str<=0) return; specks.visible=true; const n=Math.round(NK*Math.min(1,str));
      for(let i=0;i<NK;i++){ const k=SK[i]; if(i>=n){ _m.makeScale(0,0,0); specks.setMatrixAt(i,_m); continue; }
        const f=(k.ph+t*k.sp*0.9)%1; _p.set(x0+(x1-x0)*k.x, yTop-(yTop-yBot)*f*f, z0+(z1-z0)*k.z); _q.identity(); _s.setScalar(k.s); _m.compose(_p,_q,_s); specks.setMatrixAt(i,_m); }
      specks.instanceMatrix.needsUpdate=true; },
  };
  return api;
}
