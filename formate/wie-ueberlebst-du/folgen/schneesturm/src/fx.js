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
  const api={
    reset(){ wl.visible=false; specks.visible=false; leaves.visible=false; sparks.visible=false; star.visible=false; puffs.forEach(p=>p.m.visible=false); flashLight.intensity=0; },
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
