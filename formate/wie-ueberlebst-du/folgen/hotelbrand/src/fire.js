import * as THREE from 'three';
import { PAL, LIGHT } from './art.js';

// Deterministische Feuer-, Rauch-, Funken- und Wasser-Effekte (alles Funktion der Zeit t).
const rnd=(s=>()=>{ s=(s*16807)%2147483647; return s/2147483647; });
const _m=new THREE.Matrix4(), _q=new THREE.Quaternion(), _e=new THREE.Euler(), _p=new THREE.Vector3(), _s=new THREE.Vector3();

// ---------------- Flammen: facettierte Zungen (Low-Poly-Kegel), im Shader flackernd ----------------
const flameGeo=(()=>{ const g=new THREE.ConeGeometry(0.5,1,6,4,false).toNonIndexed(); g.translate(0,0.5,0);
  // leicht verdrehte Facetten -> lebendiger
  const p=g.attributes.position; for(let i=0;i<p.count;i++){ const y=p.getY(i); const a=y*1.3; const x=p.getX(i), z=p.getZ(i); p.setXYZ(i, x*Math.cos(a)-z*Math.sin(a), y, x*Math.sin(a)+z*Math.cos(a)); }
  g.computeVertexNormals(); return g; })();
function flameMat(){ return new THREE.ShaderMaterial({
  uniforms:{ uTime:{value:0}, uGrow:{value:1}, uI:{value:3.2}, uCore:{value:new THREE.Color(PAL.fireCore)}, uMid:{value:new THREE.Color(PAL.fireMid)}, uOut:{value:new THREE.Color(PAL.fireOut)}, uWind:{value:new THREE.Vector3(0,0,0)} },
  vertexShader:`attribute vec4 aR; uniform float uTime,uGrow; uniform vec3 uWind; varying float vH; varying float vL; varying vec3 vW;
    void main(){ vec3 p=position; float h=clamp(p.y,0.,1.); float ph=aR.x*6.2831; float thr=aR.y;
      float g=smoothstep(thr,thr+0.22,uGrow);
      float fl=1.+0.28*sin(uTime*10.5+ph)+0.17*sin(uTime*17.1+ph*2.3)+0.1*sin(uTime*29.+ph*5.1);
      p.y*=fl*g; p.xz*=g*(1.-0.15*h);
      float lick=h*h; p.x+=(sin(uTime*6.3+ph*3.+h*4.)*0.22+uWind.x)*lick; p.z+=(cos(uTime*5.1+ph*2.+h*3.)*0.18+uWind.z)*lick; p.y+=uWind.y*lick;
      vH=h; vL=aR.z;
      vec4 w=modelMatrix*instanceMatrix*vec4(p,1.); vW=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }`,
  fragmentShader:`uniform float uI,uTime; uniform vec3 uCore,uMid,uOut; varying float vH; varying float vL; varying vec3 vW;
    void main(){ vec3 n=normalize(cross(dFdx(vW),dFdy(vW))); float sh=0.72+0.28*abs(n.y)+0.15*abs(n.x);
      float h=vH+(1.-vL)*0.25;
      vec3 c=mix(uCore,uMid,smoothstep(0.02,0.42,h)); c=mix(c,uOut,smoothstep(0.42,0.95,h));
      float k=uI*(1.25-0.6*h)*(0.85+0.3*vL);
      gl_FragColor=vec4(c*k*sh,1.); }` }); }

// Ein Feuerherd: viele schmale Zungen (außen orange-rot, innen gelb), weicher additiver Glow-Mantel, glühendes Glutbett.
// origin: Ausbreitung vom Ursprung (Schwelle aR.y nach Abstand) -> uGrow 0..1.2 lässt das Feuer wandern.
const glowMat=()=>new THREE.ShaderMaterial({ transparent:true, depthWrite:false, blending:THREE.AdditiveBlending,
  uniforms:{ uTime:{value:0}, uGrow:{value:1}, uI:{value:1}, uWind:{value:new THREE.Vector3()} },
  vertexShader:`attribute vec4 aR; uniform float uTime,uGrow; uniform vec3 uWind; varying float vH;
    void main(){ vec3 p=position; float h=clamp(p.y,0.,1.); float ph=aR.x*6.2831; float g=smoothstep(aR.y,aR.y+0.22,uGrow);
      p.y*=(1.+0.2*sin(uTime*7.+ph))*g; p.xz*=g; p.x+=(sin(uTime*4.+ph)*0.15+uWind.x)*h*h; p.z+=uWind.z*h*h; vH=h;
      gl_Position=projectionMatrix*viewMatrix*modelMatrix*instanceMatrix*vec4(p,1.); }`,
  fragmentShader:`uniform float uI; varying float vH; void main(){ vec3 c=mix(vec3(1.,0.55,0.15),vec3(0.9,0.18,0.04),vH); gl_FragColor=vec4(c*uI*0.35*(1.-vH),1.); }` });
const bedMat=()=>new THREE.ShaderMaterial({ transparent:true, depthWrite:false, blending:THREE.AdditiveBlending,
  uniforms:{ uTime:{value:0}, uGrow:{value:1}, uI:{value:1} },
  vertexShader:`varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
  fragmentShader:`uniform float uTime,uGrow,uI; varying vec2 vUv; float h2(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
    void main(){ vec2 c=vUv-0.5; float r=length(c*vec2(1.,1.)); float e=1.-smoothstep(0.18,0.5,r); vec2 q=floor(vUv*vec2(26.,10.)); float n=h2(q+floor(uTime*6.)); 
      gl_FragColor=vec4(vec3(1.,0.42,0.1)*e*(0.6+0.8*n)*uI*min(uGrow,1.)*1.6,1.); }` });
export function makeFire(scene,{ center=[0,0,0], size=[1,1], count=24, h=[0.6,1.5], seed=1, origin=null, light=true, lightI=6, lightDist=9, castShadow=false, width=1, bed=true }={}){
  const R=rnd(seed); const m=new THREE.InstancedMesh(flameGeo, flameMat(), count); m.frustumCulled=false;
  const nG=Math.ceil(count/3); const gm=new THREE.InstancedMesh(flameGeo,glowMat(),nG); gm.frustumCulled=false; gm.renderOrder=3;
  const aR=new Float32Array(count*4), aG=new Float32Array(nG*4); const ox=origin?origin[0]:center[0], oz=origin?origin[1]:center[2];
  let maxd=0.001; const pts=[];
  for(let i=0;i<count;i++){ const x=center[0]+(R()-0.5)*size[0], z=center[2]+(R()-0.5)*size[1]; pts.push([x,z]); maxd=Math.max(maxd,Math.hypot(x-ox,z-oz)); }
  for(let i=0;i<count;i++){ const [x,z]=pts[i]; const inner=R()<0.4; const hh=(h[0]+R()*(h[1]-h[0]))*(inner?0.6:1); const r=(0.16+R()*0.2)*(inner?0.75:1)*width*Math.min(1.5,0.55+hh*0.45);
    _p.set(x,center[1]+(inner?0.01:0),z); _q.setFromEuler(_e.set(0,R()*6.28,0)); _s.set(r,hh,r); _m.compose(_p,_q,_s); m.setMatrixAt(i,_m);
    const th=origin? Math.hypot(x-ox,z-oz)/maxd*0.95 : R()*0.3; aR[i*4]=R(); aR[i*4+1]=th; aR[i*4+2]=inner?1:0; aR[i*4+3]=1;
    if(i%3===0){ const k=i/3; _s.set(r*2.6,hh*1.25,r*2.6); _m.compose(_p,_q,_s); gm.setMatrixAt(k,_m); aG[k*4]=R(); aG[k*4+1]=th; } }
  m.geometry=flameGeo.clone(); m.geometry.setAttribute('aR',new THREE.InstancedBufferAttribute(aR,4));
  gm.geometry=flameGeo.clone(); gm.geometry.setAttribute('aR',new THREE.InstancedBufferAttribute(aG,4));
  scene.add(m); scene.add(gm);
  let bd=null; if(bed){ bd=new THREE.Mesh(new THREE.PlaneGeometry(size[0]+0.8,size[1]+0.6),bedMat()); bd.rotation.x=-Math.PI/2; bd.position.set(center[0],center[1]+0.012,center[2]); bd.renderOrder=1; scene.add(bd); }
  let pl=null; if(light){ pl=new THREE.PointLight(LIGHT.fire,0,lightDist,1.6); pl.position.set(center[0],center[1]+0.9,center[2]); pl.castShadow=castShadow; if(castShadow){ pl.shadow.mapSize.set(512,512); pl.shadow.bias=-0.002; pl.shadow.radius=3; } scene.add(pl); }
  const api={ mesh:m, glow:gm, bed:bd, light:pl, lightI,
    set(t,grow=1,{ wind=[0,0,0], vis=true, I=1 }={}){ const on=vis&&grow>0.001; m.visible=on; gm.visible=on; if(bd) bd.visible=on && !api.noBed;
      for(const mm of [m,gm]){ const u=mm.material.uniforms; u.uTime.value=t; u.uGrow.value=grow; u.uWind.value.set(...wind); u.uI.value=(mm===m?2.3:0.75)*I; }
      if(bd){ const u=bd.material.uniforms; u.uTime.value=t; u.uGrow.value=grow; u.uI.value=I; }
      if(pl){ const f=0.78+0.14*Math.sin(t*13.7+seed)+0.08*Math.sin(t*23.1+seed*2); pl.intensity=on? lightI*Math.min(1,grow)*f*I : 0; } },
    off(){ m.visible=false; gm.visible=false; if(bd) bd.visible=false; if(pl) pl.intensity=0; } };
  api.off(); return api; }

// ---------------- Rauch: facettierte Wolken-Puffs (Instanced), Bewegung als Funktion der Zeit ----------------
const puffGeo=(()=>{ const g=new THREE.IcosahedronGeometry(1,1).toNonIndexed(); const R=rnd(77); const p=g.attributes.position; const map=new Map();
  for(let i=0;i<p.count;i++){ const k=`${p.getX(i).toFixed(3)},${p.getY(i).toFixed(3)},${p.getZ(i).toFixed(3)}`; if(!map.has(k)) map.set(k,0.85+R()*0.3); const s=map.get(k); p.setXYZ(i,p.getX(i)*s,p.getY(i)*s,p.getZ(i)*s); }
  g.computeVertexNormals(); return g; })();
// mode 'layer': Rauchschicht unter der Decke (rollt entlang dir); 'rise': steigt von Quelle auf; 'plume': große Außenfahne
export function makeSmoke(scene,{ box=[[-1,1],[0,2],[-1,1]], count=40, seed=2, color=PAL.smoke, opacity=0.62, size=[0.4,0.9], mode='layer', dir=[1,0,0], speed=0.25, flat=0.6, emissive=0x000000 }={}){
  const R=rnd(seed); const mat=new THREE.MeshStandardMaterial({ color, roughness:1, flatShading:true, transparent:true, opacity, depthWrite:false, envMapIntensity:0.15, emissive, emissiveIntensity:1 });
  const m=new THREE.InstancedMesh(puffGeo,mat,count); m.frustumCulled=false; m.renderOrder=2; scene.add(m);
  const P=[]; for(let i=0;i<count;i++) P.push({ a:R(), b:R(), c:R(), ph:R(), s:size[0]+R()*(size[1]-size[0]), sp:0.6+R()*0.8, rot:R()*6 });
  const api={ mesh:m, mat, box,
    set(t,dens=1,{ vis=true, box:bx=null, opacity:op=null }={}){ const b=bx||api.box; m.visible=vis&&dens>0.001; if(!m.visible) return; if(op!==null) mat.opacity=op;
      const n=Math.round(count*Math.min(1,dens));
      for(let i=0;i<count;i++){ const q=P[i]; if(i>=n){ _m.makeScale(0,0,0); m.setMatrixAt(i,_m); continue; }
        let x,y,z,sc,sy;
        if(mode==='layer'){ const L=b[0][1]-b[0][0]; const f=(q.a+t*speed*q.sp*dir[0]/Math.max(1,L))%1; x=b[0][0]+((f+1)%1)*L; z=b[2][0]+q.c*(b[2][1]-b[2][0]);
          y=b[1][0]+q.b*(b[1][1]-b[1][0])+Math.sin(t*0.8+q.ph*6)*0.06; sc=q.s*(0.9+0.15*Math.sin(t*0.6+q.ph*9)); sy=flat;
          const edge=Math.min(1,Math.min(f,1-f)*8); sc*=0.4+0.6*edge; }
        else if(mode==='rise'){ const age=(q.a+t*speed*q.sp)%1; x=b[0][0]+q.b*(b[0][1]-b[0][0])+Math.sin(age*5+q.ph*6)*0.15+dir[0]*age*1.5; z=b[2][0]+q.c*(b[2][1]-b[2][0])+dir[2]*age*1.5;
          y=b[1][0]+age*(b[1][1]-b[1][0]); sc=q.s*(0.35+age*1.1)*Math.min(1,age*6)*(1-Math.pow(age,6)); sy=0.85; }
        else { // plume
          const age=(q.a+t*speed*q.sp)%1; x=b[0][0]+q.b*(b[0][1]-b[0][0])+dir[0]*age*age*12+Math.sin(age*4+q.ph*6)*0.8; z=b[2][0]+q.c*(b[2][1]-b[2][0])+dir[2]*age*6;
          y=b[1][0]+age*(b[1][1]-b[1][0]); sc=q.s*(0.4+age*2.2)*Math.min(1,age*5); sy=0.9; }
        _p.set(x,y,z); _q.setFromEuler(_e.set(0,q.rot+t*0.1*(q.ph-0.5),0)); _s.set(sc,sc*sy,sc); _m.compose(_p,_q,_s); m.setMatrixAt(i,_m); }
      m.instanceMatrix.needsUpdate=true; },
    off(){ m.visible=false; } };
  api.off(); return api; }

// ---------------- Funken / Glut ----------------
export function makeEmbers(scene,{ count=60, seed=5 }={}){ const R=rnd(seed);
  const m=new THREE.InstancedMesh(new THREE.OctahedronGeometry(0.018,0),new THREE.MeshBasicMaterial({ color:new THREE.Color(PAL.ember).multiplyScalar(4) }),count); m.frustumCulled=false; scene.add(m);
  const P=[]; for(let i=0;i<count;i++) P.push({ a:R(), b:R(), c:R(), sp:0.5+R(), ph:R()*6 });
  return { mesh:m, set(t,box,{ vis=true, rise=1.8 }={}){ m.visible=vis; if(!vis) return;
      for(let i=0;i<count;i++){ const q=P[i]; const age=(q.a+t*0.45*q.sp)%1;
        _p.set(box[0][0]+q.b*(box[0][1]-box[0][0])+Math.sin(t*3+q.ph)*0.2*age, box[1][0]+age*rise, box[2][0]+q.c*(box[2][1]-box[2][0])+Math.cos(t*2.6+q.ph)*0.2*age);
        _s.setScalar(age<0.85?1:(1-age)/0.15); _q.identity(); _m.compose(_p,_q,_s); m.setMatrixAt(i,_m); } m.instanceMatrix.needsUpdate=true; },
    off(){ m.visible=false; } }; }

// ---------------- Wasserstrahl + Tropfen ----------------
export function makeWater(scene){ const g=new THREE.Group(); scene.add(g);
  const mat=new THREE.ShaderMaterial({ transparent:true, depthWrite:false, uniforms:{ uT:{value:0}, uC:{value:new THREE.Color(PAL.water)} },
    vertexShader:`varying vec2 vUv; varying vec3 vN; void main(){ vUv=uv; vN=normalMatrix*normal; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
    fragmentShader:`uniform float uT; uniform vec3 uC; varying vec2 vUv; varying vec3 vN; void main(){ float s=0.55+0.45*sin(vUv.y*60.+uT*40.); float rim=1.-abs(normalize(vN).z);
      gl_FragColor=vec4(uC*(0.9+0.9*s+rim*0.8),0.55+0.3*rim); }` });
  const stream=new THREE.Mesh(new THREE.CylinderGeometry(0.012,0.016,1,8,1,true),mat); g.add(stream);
  const dm=new THREE.MeshStandardMaterial({ color:PAL.water, roughness:0.1, transparent:true, opacity:0.75, envMapIntensity:0.8 });
  const N=26; const drops=new THREE.InstancedMesh(new THREE.SphereGeometry(0.012,6,4),dm,N); drops.frustumCulled=false; scene.add(drops);
  const R=rnd(11); const D=[]; for(let i=0;i<N;i++) D.push({ a:R(), x:(R()-0.5), z:(R()-0.5), sp:0.8+R()*0.6 });
  return { g, stream, drops,
    setStream(t,from,to,vis=true){ stream.visible=vis; if(!vis) return; const a=new THREE.Vector3(...from), b=new THREE.Vector3(...to); const l=a.distanceTo(b);
      stream.position.copy(a).add(b).multiplyScalar(0.5); stream.scale.set(1,l,1); stream.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),b.clone().sub(a).normalize()); mat.uniforms.uT.value=t; },
    // Tropfen fallen von einer Linie/Fläche (box: [[x0,x1],[y],[z0,z1]]) bis yEnd
    setDrops(t,box,yEnd,dens=1){ const n=Math.round(N*dens); drops.visible=n>0;
      for(let i=0;i<N;i++){ const q=D[i]; if(i>=n){ _m.makeScale(0,0,0); drops.setMatrixAt(i,_m); continue; } const age=(q.a+t*1.6*q.sp)%1; const fall=age*age;
        _p.set(box[0][0]+(q.x+0.5)*(box[0][1]-box[0][0]), box[1]-(box[1]-yEnd)*fall, box[2][0]+(q.z+0.5)*(box[2][1]-box[2][0])); _s.set(1,1+age*2.5,1); _q.identity(); _m.compose(_p,_q,_s); drops.setMatrixAt(i,_m); }
      drops.instanceMatrix.needsUpdate=true; },
    off(){ stream.visible=false; drops.visible=false; } }; }
