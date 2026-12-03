import * as THREE from 'three';
import { LIGHT } from './art.js';

// Deterministischer Schneefall als Funktion der Zeit: Flocken als Bildschirm-Striche (Bewegungsunschärfe),
// in einer Box um die Kamera umlaufend. Dazu Schnee-Schleier vor der Kamera und Bodenverwehungen.
const rnd=(s=>()=>{ s=(s*16807)%2147483647; return s/2147483647; });

function flakeLayer(N,seed,{ low=false }={}){
  const g=new THREE.InstancedBufferGeometry(); const q=new THREE.PlaneGeometry(1,1); q.translate(0.5,0,0);
  g.index=q.index; g.setAttribute('position',q.attributes.position); g.setAttribute('uv',q.attributes.uv);
  const R=rnd(seed); const a=new Float32Array(N*4); for(let i=0;i<N*4;i++) a[i]=R(); g.setAttribute('aSeed',new THREE.InstancedBufferAttribute(a,4)); g.instanceCount=N;
  const m=new THREE.ShaderMaterial({ transparent:true, depthWrite:false, fog:false,
    uniforms:{ uTime:{value:0}, uCam:{value:new THREE.Vector3()}, uBox:{value:new THREE.Vector3(36,18,36)}, uWind:{value:new THREE.Vector3(6,0,2)}, uFall:{value:1.2},
      uDensity:{value:0.3}, uSize:{value:0.015}, uStreak:{value:0.035}, uOpacity:{value:0.9}, uAspect:{value:9/16}, uTurb:{value:0.6},
      uHideMin:{value:new THREE.Vector3(1e5,1e5,1e5)}, uHideMax:{value:new THREE.Vector3(1e5,1e5,1e5)}, uLow:{value:low?1:0}, uColor:{value:new THREE.Color(0xf4f8ff)} },
    vertexShader:`attribute vec4 aSeed; uniform float uTime,uFall,uDensity,uSize,uStreak,uAspect,uTurb,uLow; uniform vec3 uCam,uBox,uWind,uHideMin,uHideMax; varying vec2 vUv; varying float vA;
      void main(){ vUv=uv; vA=0.;
        if(aSeed.w>uDensity){ gl_Position=vec4(2.,2.,2.,1.); return; }
        float sp=0.7+0.6*fract(aSeed.w*17.3);
        vec3 vel=uWind*(0.8+0.4*aSeed.x)+vec3(0.,-uFall*sp,0.);
        if(uLow>0.5){ vel=uWind*(1.3+0.6*aSeed.x)+vec3(0.,0.15*sin(aSeed.y*30.),0.); }
        vec3 p=aSeed.xyz*uBox+vel*uTime;
        p+=uTurb*vec3(sin(uTime*1.3+aSeed.y*40.),0.4*sin(uTime*1.7+aSeed.z*30.),cos(uTime*1.1+aSeed.x*50.));
        p=mod(p-uCam+uBox*0.5,uBox)+uCam-uBox*0.5;
        if(uLow>0.5){ p.y=0.05+fract(aSeed.y*7.1)*0.55+0.12*sin(uTime*2.+aSeed.x*20.); }
        vec3 p2=p-vel*uStreak; vec3 pm=(p+p2)*0.5; vec3 e=vec3(0.35);
        if(all(greaterThan(p,uHideMin-e))&&all(lessThan(p,uHideMax+e))||all(greaterThan(p2,uHideMin-e))&&all(lessThan(p2,uHideMax+e))||all(greaterThan(pm,uHideMin-e))&&all(lessThan(pm,uHideMax+e))){ gl_Position=vec4(2.,2.,2.,1.); return; }
        vec4 c1=projectionMatrix*viewMatrix*vec4(p,1.), c2=projectionMatrix*viewMatrix*vec4(p2,1.);
        if(c1.w<0.15||c2.w<0.15){ gl_Position=vec4(2.,2.,2.,1.); return; }
        vec2 s1=c1.xy/c1.w, s2=c2.xy/c2.w; vec2 d=(s2-s1)*vec2(1./uAspect,1.); float len=length(d);
        vec2 dir=len>1e-5?d/len:vec2(0.,1.); vec2 nrm=vec2(-dir.y,dir.x);
        float w=uSize*projectionMatrix[1][1]/c1.w*(0.6+0.8*fract(aSeed.z*9.7));
        vec2 s=mix(s1,s2,position.x)*vec2(1./uAspect,1.)+nrm*position.y*w*2.+dir*(position.x-0.5)*w*1.2;
        s*=vec2(uAspect,1.); float z=mix(c1.z/c1.w,c2.z/c2.w,position.x);
        gl_Position=vec4(s,z,1.);
        float dist=c1.w; vA=smoothstep(0.25,0.9,dist)*(1.-smoothstep(uBox.x*0.42,uBox.x*0.5,dist));
        vA*=clamp(0.03/(len+w*1.2)+0.35,0.35,1.); }`,
    fragmentShader:`uniform float uOpacity; uniform vec3 uColor; varying vec2 vUv; varying float vA;
      void main(){ float a=(1.-pow(abs(vUv.y-0.5)*2.,1.5))*(1.-pow(abs(vUv.x-0.5)*2.,4.)); a*=vA*uOpacity; if(a<0.01) discard; gl_FragColor=vec4(uColor,a); }` });
  const mesh=new THREE.Mesh(g,m); mesh.frustumCulled=false; mesh.renderOrder=5; return mesh; }

// Schnee-Schleier: Rauschflächen vor der Kamera, ziehen mit dem Wind durchs Bild
function curtain(dist,seed){ const m=new THREE.ShaderMaterial({ transparent:true, depthWrite:false, fog:false,
    uniforms:{ uTime:{value:0}, uAmt:{value:0}, uSeed:{value:seed}, uDir:{value:new THREE.Vector2(1,0.1)}, uColor:{value:new THREE.Color(0xe8eef6)} },
    vertexShader:`varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
    fragmentShader:`uniform float uTime,uAmt,uSeed; uniform vec2 uDir; uniform vec3 uColor; varying vec2 vUv;
      float h2(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7))+uSeed)*43758.5453); }
      float n2(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y); }
      float fbm(vec2 p){ float s=0.,a=.5; for(int i=0;i<5;i++){ s+=a*n2(p); p=p*2.02+vec2(1.7,9.2); a*=.5; } return s; }
      void main(){ vec2 p=vUv*vec2(2.2,3.6); p-=uDir*uTime*(0.55+uSeed*0.08); p.y+=sin(p.x*1.3+uTime*0.7)*0.2;
        float n=fbm(p*vec2(1.,0.55)); float a=smoothstep(0.42,0.85,n)*uAmt; a*=smoothstep(0.,0.15,vUv.y)*smoothstep(1.,0.8,vUv.y)*smoothstep(0.,0.1,vUv.x)*smoothstep(1.,0.9,vUv.x);
        gl_FragColor=vec4(uColor,a); }` });
  const p=new THREE.Mesh(new THREE.PlaneGeometry(1,1),m); p.userData.dist=dist; p.renderOrder=6; p.frustumCulled=false; return p; }

export function buildSnowFX(scene){
  const fall=flakeLayer(14000,11), near=flakeLayer(1200,12), low=flakeLayer(5000,13,{ low:true });
  near.material.uniforms.uBox.value.set(8,6,8); near.material.uniforms.uSize.value=0.011;
  low.material.uniforms.uBox.value.set(30,1,30); low.material.uniforms.uSize.value=0.03;
  [fall,near,low].forEach(m=>scene.add(m));
  const curtains=[curtain(2.5,1.3),curtain(5,3.1),curtain(10,5.7),curtain(18,8.9)];
  // Schneebrocken beim Freischaufeln
  const NC=90; const cg=new THREE.IcosahedronGeometry(0.035,0); const chunks=new THREE.InstancedMesh(cg,new THREE.MeshStandardMaterial({ color:0xf4f8fc, roughness:0.9, flatShading:true, envMapIntensity:LIGHT.env }),NC);
  chunks.castShadow=true; chunks.frustumCulled=false; chunks.visible=false; scene.add(chunks); const R=rnd(77); const CH=[]; for(let i=0;i<NC;i++) CH.push({ v:[(R()-0.2)*2.2,1.2+R()*2.2,(R()-0.5)*2.6], s:0.5+R()*1.4, r:R()*6 });
  // Atemwolke (kalte Luft)
  const breath=new THREE.Mesh(new THREE.SphereGeometry(0.1,10,8),new THREE.MeshBasicMaterial({ color:0xffffff, transparent:true, opacity:0, depthWrite:false })); breath.renderOrder=7; scene.add(breath);
  const _m=new THREE.Matrix4(), _q=new THREE.Quaternion(), _e=new THREE.Euler(), _p=new THREE.Vector3(), _s=new THREE.Vector3();
  let camAttached=false;
  const api={ fall, near, low, curtains, chunks, breath,
    // k: Sturmstärke 0..1, wind: Richtung (Welt) ; inside: Hütte (Schleier aus, nur draußen Schnee)
    update(S,t,k,{ inside=false, hide=null, dir=[1,0,0.3], flakes=1 }={}){ const cam=S.camera; if(!camAttached){ S.scene.add(cam); curtains.forEach(c=>cam.add(c)); camAttached=true; }
      const W=new THREE.Vector3(...dir).normalize(); const spd=THREE.MathUtils.lerp(0.8,14,Math.pow(k,1.3));
      for(const L of [fall,near,low]){ const u=L.material.uniforms; u.uTime.value=t; u.uCam.value.copy(cam.position); u.uAspect.value=cam.aspect;
        u.uWind.value.copy(W).multiplyScalar(L===low?spd*1.2:spd); u.uFall.value=THREE.MathUtils.lerp(0.9,2.2,k); u.uTurb.value=THREE.MathUtils.lerp(0.35,1.2,k);
        u.uStreak.value=THREE.MathUtils.lerp(0.02,0.045,k)*(L===near?0.3:1);
        if(hide){ u.uHideMin.value.set(...hide[0]); u.uHideMax.value.set(...hide[1]); } else { u.uHideMin.value.set(1e5,1e5,1e5); u.uHideMax.value.set(1e5,1e5,1e5); } }
      fall.material.uniforms.uDensity.value=THREE.MathUtils.lerp(0.12,1.0,k)*flakes;
      near.material.uniforms.uDensity.value=THREE.MathUtils.lerp(0.05,0.8,k)*flakes*(inside?0:1);
      low.material.uniforms.uDensity.value=THREE.MathUtils.smoothstep(k,0.25,0.9)*flakes;
      const fov=cam.fov*Math.PI/180;
      curtains.forEach((c,i)=>{ const d=c.userData.dist; const h=2*Math.tan(fov/2)*d*1.15; c.position.set(0,0,-d); c.scale.set(h*cam.aspect*1.2,h,1); c.quaternion.identity();
        const u=c.material.uniforms; u.uTime.value=t; u.uAmt.value=inside?0:THREE.MathUtils.smoothstep(k,0.35,1.0)*[0.32,0.45,0.55,0.6][i];
        // Windrichtung in Bildschirmkoordinaten
        const sd=W.clone().transformDirection(cam.matrixWorldInverse); u.uDir.value.set(sd.x||0.01,-sd.y*0.3+0.05).normalize(); c.visible=u.uAmt.value>0.005; }); },
    // Schneebrocken fliegen aus o heraus (dt: Zeit seit Schaufelbewegung), dir: Wurfrichtung (x,z)
    chunk(o,dt,dir=[-1,0],{ n=30, off=0 }={}){ if(dt<0||dt>1.6) return false; chunks.visible=true;
      for(let i=0;i<n;i++){ const c=CH[(i+off)%NC]; const vx=dir[0]*1.6+c.v[0]*0.6, vz=dir[1]*1.6+c.v[2]*0.6;
        _p.set(o[0]+vx*dt, Math.max(0.02,o[1]+c.v[1]*dt-4.9*dt*dt), o[2]+vz*dt); _e.set(c.r+dt*5,c.r*2,dt*3); _q.setFromEuler(_e); _s.setScalar(c.s*(1-Math.max(0,dt-1.2)/0.4));
        _m.compose(_p,_q,_s); chunks.setMatrixAt(i+off,_m); } chunks.instanceMatrix.needsUpdate=true; return true; },
    clearChunks(){ for(let i=0;i<NC;i++){ _m.compose(_p.set(0,-99,0),_q.identity(),_s.setScalar(0)); chunks.setMatrixAt(i,_m); } chunks.instanceMatrix.needsUpdate=true; chunks.visible=false; },
    // Atemwolke vor dem Mund (period: Sekunden)
    breathe(pos,fwd,t,period=1.6,amt=0.35){ const ph=(t%period)/period; const k=ph<0.55?ph/0.55:0; breath.visible=k>0&&amt>0;
      breath.position.set(pos.x+fwd.x*(0.12+k*0.25),pos.y-0.02+k*0.05,pos.z+fwd.z*(0.12+k*0.25)); breath.scale.setScalar(0.6+k*2.2); breath.material.opacity=amt*Math.sin(k*Math.PI)*0.6; },
  };
  api.clearChunks(); return api; }

// Additiver Lichtkegel (Taschenlampe / Stirnlampe / Lichtkeil am Fenster)
export function beamCone(len,r0,r1,color=0xfff1d0,str=0.3){ const g=new THREE.CylinderGeometry(r0,r1,len,24,1,true); g.translate(0,-len/2,0); g.rotateX(-Math.PI/2);
  const m=new THREE.ShaderMaterial({ transparent:true, depthWrite:false, blending:THREE.AdditiveBlending, side:THREE.DoubleSide, fog:false,
    uniforms:{ uColor:{value:new THREE.Color(color)}, uStr:{value:str}, uLen:{value:len} },
    vertexShader:`varying float vZ; varying vec3 vN; varying vec3 vV; void main(){ vZ=-position.z; vec4 wp=modelViewMatrix*vec4(position,1.); vN=normalize(normalMatrix*normal); vV=normalize(-wp.xyz); gl_Position=projectionMatrix*wp; }`,
    fragmentShader:`uniform vec3 uColor; uniform float uStr,uLen; varying float vZ; varying vec3 vN; varying vec3 vV;
      void main(){ float f=1.-clamp(vZ/uLen,0.,1.); float e=pow(abs(dot(vN,vV)),1.6); gl_FragColor=vec4(uColor*uStr*f*f*e,1.); }` });
  const b=new THREE.Mesh(g,m); b.renderOrder=8; b.frustumCulled=false; return b; }
