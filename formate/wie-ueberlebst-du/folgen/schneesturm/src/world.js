import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { PAL, LIGHT, FOG, CAB } from './art.js';
import { tbox, texMat, worldUV } from './tex.js';
import { buildSnowFX } from './snowfx.js';
import { buildBear } from './bear.js';

// ---------------- Koordinaten (Meter) ----------------
// Wanderweg entlang +x (Mitte z=0). Die Gruppe läuft in +x-Richtung, die tiefe Sonne steht vorne (+x, leicht +z).
// Bär kommt aus dem Wald auf der +z-Seite. Hütte südlich des Wegs (z<0) in einer Lichtung, Tür in der Westwand.
export const SPOT = { lost:[-12,0], bear:[-4.5,10.5], prints:[-9.5,0], door:[CAB.x0-0.75,CAB.doorZ] };
export const rnd=(s=>()=>{ s=(s*16807)%2147483647; return s/2147483647; });
export function canvasTex(w,h,draw){ const c=document.createElement('canvas'); c.width=w; c.height=h; const x=c.getContext('2d'); draw(x,w,h);
  const t=new THREE.CanvasTexture(c); t.colorSpace=THREE.SRGBColorSpace; t.anisotropy=8; t.userData.canvas=c; return t; }
const shadowAll=o=>{ o.traverse(m=>{ if(m.isMesh){ m.castShadow=true; m.receiveShadow=true; } }); return o; };
function mesh(geo,mat,x=0,y=0,z=0){ const m=new THREE.Mesh(geo,mat); m.position.set(x,y,z); m.castShadow=m.receiveShadow=true; return m; }
function stdMat(color,o={}){ return new THREE.MeshStandardMaterial({ color, roughness:0.8, metalness:0, envMapIntensity:LIGHT.env, ...o }); }
function colGeo(geo,hex,shade=1){ const g=geo.index?geo.toNonIndexed():geo; const c=new THREE.Color(hex).multiplyScalar(shade); const a=new Float32Array(g.attributes.position.count*3);
  for(let i=0;i<a.length;i+=3){ a[i]=c.r; a[i+1]=c.g; a[i+2]=c.b; } g.setAttribute('color',new THREE.BufferAttribute(a,3)); if(g.attributes.uv) g.deleteAttribute('uv'); return g; }
export function jitter(geo,amt,seed){ const R=rnd(seed); const p=geo.attributes.position; const map=new Map();
  for(let i=0;i<p.count;i++){ const k=`${p.getX(i).toFixed(3)},${p.getY(i).toFixed(3)},${p.getZ(i).toFixed(3)}`; if(!map.has(k)) map.set(k,[(R()-0.5)*amt,(R()-0.5)*amt,(R()-0.5)*amt]); const d=map.get(k); p.setXYZ(i,p.getX(i)+d[0],p.getY(i)+d[1],p.getZ(i)+d[2]); }
  geo.computeVertexNormals(); return geo; }
// Schnee auf nach oben zeigende Flächen (Vertex-Farben)
function snowCap(geo,seed,amt=0.62){ const g=geo.index?geo.toNonIndexed():geo; g.computeVertexNormals(); const R=rnd(seed); const p=g.attributes.position, n=g.attributes.normal, c=g.attributes.color; const sc=new THREE.Color(PAL.firSnow), tmp=new THREE.Color();
  for(let t=0;t<p.count;t+=3){ const ny=(n.getY(t)+n.getY(t+1)+n.getY(t+2))/3; const k=ny>amt? Math.min(1,(ny-amt)/0.2)*(0.75+R()*0.25):0; if(k<=0) continue;
    for(let j=0;j<3;j++){ tmp.setRGB(c.getX(t+j),c.getY(t+j),c.getZ(t+j)).lerp(sc,k); c.setXYZ(t+j,tmp.r,tmp.g,tmp.b); } } return g; }

// ======================= Höhe des Geländes =======================
export function gh(x,z){ let h=0.18*Math.sin(x*0.13+z*0.07)+0.14*Math.sin(x*0.05-z*0.17)+0.08*Math.sin(x*0.31+z*0.23);
  // Wanderweg (leicht eingesunken), Lichtung um die Hütte eben
  const trail=Math.exp(-Math.pow(z/1.6,2))*(x<14?1:Math.exp(-Math.pow((x-14)/4,2)));
  h-=0.16*trail; const dc=Math.hypot(x-(CAB.x0+CAB.x1)/2,z-(CAB.z0+CAB.z1)/2); const flat=Math.exp(-Math.pow(dc/7,2)); h=h*(1-flat)+0.02*flat;
  const far=Math.max(0,Math.hypot(x+10,z)-60)/40; h+=far*far*6; return h; }

// ======================= Himmel =======================
function buildSky(scene){
  const mat=new THREE.ShaderMaterial({ side:THREE.BackSide, depthWrite:false, fog:false,
    uniforms:{ top:{value:new THREE.Color(PAL.skyTop)}, hor:{value:new THREE.Color(PAL.skyHor)}, sTop:{value:new THREE.Color(PAL.skyStormTop)}, sHor:{value:new THREE.Color(PAL.skyStormHor)},
      sun:{value:new THREE.Vector3(...LIGHT.sunDir).normalize()}, uT:{value:0}, uStorm:{value:0} },
    vertexShader:`varying vec3 vD; void main(){ vD=normalize(position); vec4 p=modelViewMatrix*vec4(position,1.); gl_Position=projectionMatrix*p; gl_Position.z=gl_Position.w; }`,
    fragmentShader:`uniform vec3 top,hor,sTop,sHor,sun; uniform float uT,uStorm; varying vec3 vD;
      float h2(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
      float n2(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y); }
      float fbm(vec2 p){ float s=0.,a=.5; for(int i=0;i<5;i++){ s+=a*n2(p); p*=2.03; a*=.5; } return s; }
      void main(){ float h=clamp(vD.y,0.,1.); float s=max(dot(vD,sun),0.);
        vec3 c=mix(hor,top,pow(h,0.55)); vec2 cp=vD.xz/(vD.y+0.1)*1.2+vec2(uT*0.02,uT*0.01); float cl=fbm(cp);
        c=mix(c,mix(vec3(1.,0.86,0.74),vec3(0.62,0.66,0.74),h),smoothstep(0.45,0.8,cl)*0.55);
        c+=vec3(1.,0.7,0.4)*pow(s,24.)*0.9+vec3(1.,0.8,0.55)*pow(s,4.)*0.25;
        vec3 st=mix(sHor,sTop,pow(h,0.8))*(0.92+0.1*fbm(cp*1.7+uT*0.3));
        c=mix(c,st,uStorm); if(vD.y<0.) c=mix(hor,sHor,uStorm)*0.9; gl_FragColor=vec4(c,1.); }` });
  const sky=new THREE.Mesh(new THREE.SphereGeometry(900,40,20),mat); sky.renderOrder=-1; sky.frustumCulled=false; scene.add(sky); return sky; }

// ======================= Licht =======================
function buildLights(scene){
  const sun=new THREE.DirectionalLight(LIGHT.sunColor,LIGHT.sun); sun.castShadow=true; sun.shadow.mapSize.set(2048,2048);
  sun.shadow.bias=-0.0005; sun.shadow.normalBias=0.035; sun.shadow.radius=4; scene.add(sun); scene.add(sun.target);
  const hemi=new THREE.HemisphereLight(LIGHT.hemiSky,LIGHT.hemiGround,LIGHT.hemi); scene.add(hemi);
  const fill=new THREE.DirectionalLight(LIGHT.fillColor,LIGHT.fill); fill.position.set(-30,20,-40); scene.add(fill);
  const rim=new THREE.DirectionalLight(LIGHT.rimColor,LIGHT.rim); rim.position.set(30,25,-20); scene.add(rim);
  const sunC=new THREE.Color(LIGHT.sunColor), sunS=new THREE.Color(0xc8d6ea), hs=new THREE.Color(LIGHT.hemiSky), hss=new THREE.Color(LIGHT.stormHemiSky);
  const focus=(x,y,z,r=14)=>{ const d=new THREE.Vector3(...LIGHT.sunDir).normalize(); sun.position.set(x+d.x*80,y+d.y*80,z+d.z*80); sun.target.position.set(x,y,z); sun.target.updateMatrixWorld();
    const c=sun.shadow.camera; c.left=-r; c.right=r; c.top=r; c.bottom=-r; c.near=1; c.far=200; c.updateProjectionMatrix(); };
  // Sturm 0 (ruhig, Sonne) .. 1 (Schneesturm, diffus)
  const storm=(k,inside=false)=>{ sun.intensity=THREE.MathUtils.lerp(LIGHT.sun,LIGHT.stormSun,Math.min(1,k*1.3))*(inside?0.25:1); sun.color.copy(sunC).lerp(sunS,k);
    hemi.intensity=THREE.MathUtils.lerp(LIGHT.hemi,LIGHT.stormHemi,k)*(inside?0.12:1); hemi.color.copy(hs).lerp(hss,k);
    fill.intensity=LIGHT.fill*(1-0.5*k)*(inside?0.1:1); rim.intensity=LIGHT.rim*(1-0.6*k)*(inside?0.15:1); };
  focus(0,1,0); return { sun, hemi, fill, rim, focus, storm }; }

// ======================= Boden =======================
function buildGround(scene){
  const S=260, SEG=130; const geo=new THREE.PlaneGeometry(S,S,SEG,SEG).toNonIndexed(); geo.rotateX(-Math.PI/2); geo.translate(-10,0,0);
  const p=geo.attributes.position; for(let i=0;i<p.count;i++) p.setY(i,gh(p.getX(i),p.getZ(i)));
  const cols=new Float32Array(p.count*3); const R=rnd(7); const c=new THREE.Color();
  for(let t=0;t<p.count;t+=3){ const cx=(p.getX(t)+p.getX(t+1)+p.getX(t+2))/3, cz=(p.getZ(t)+p.getZ(t+1)+p.getZ(t+2))/3;
    const trail=Math.exp(-Math.pow(cz/1.3,2))*(cx<14?1:0); const n=0.5+0.5*Math.sin(cx*0.23+cz*0.31)*Math.sin(cx*0.11-cz*0.07);
    c.setHex(PAL.snow).lerp(new THREE.Color(PAL.snowShade),n*0.35).lerp(new THREE.Color(PAL.track),trail*0.45).multiplyScalar(0.97+R()*0.05);
    for(let k=0;k<3;k++){ cols[(t+k)*3]=c.r; cols[(t+k)*3+1]=c.g; cols[(t+k)*3+2]=c.b; } }
  geo.setAttribute('color',new THREE.BufferAttribute(cols,3)); geo.computeVertexNormals();
  const mat=texMat('snow').clone(); mat.vertexColors=true; mat.flatShading=true; mat.roughness=0.85;
  mat.onBeforeCompile=sh=>{ sh.fragmentShader=sh.fragmentShader.replace('#include <map_fragment>','vec4 sampledDiffuseColor = texture2D( map, vMapUv ); float lumT=dot(sampledDiffuseColor.rgb,vec3(.333)); diffuseColor.rgb *= (0.55+0.55*lumT);'); };
  mat.customProgramCacheKey=()=>'snowground';
  const m=new THREE.Mesh(worldUV(geo,3.0),mat); m.receiveShadow=true; scene.add(m); return m; }

// ======================= Tannen =======================
function firGeo(seed,h){ const R=rnd(seed); const parts=[]; const tiers=4+Math.floor(R()*3); const base=h*0.14, top=h; const r0=h*(0.27+R()*0.06);
  for(let i=0;i<tiers;i++){ const k=i/tiers; const y0=base+(top-base)*k*0.86; const r=r0*(1-k*0.78); const th=(top-base)/tiers*1.7*(1-k*0.25);
    const cone=new THREE.ConeGeometry(r,th,7+(i<2?1:0),2).toNonIndexed(); cone.rotateY(R()*6); cone.translate((R()-0.5)*0.1,y0+th/2,(R()-0.5)*0.1);
    const g=colGeo(jitter(cone,r*0.16,seed*31+i),PAL.fir[(seed+i)%4],0.85+R()*0.25); parts.push(snowCap(g,seed*7+i,0.42)); }
  return mergeGeometries(parts); }
function trunkGeo(seed,h){ const R=rnd(seed); const t=new THREE.CylinderGeometry(0.06*h/8+0.05,0.12*h/8+0.1,h*0.4,7,1); t.translate(0,h*0.2,0); return worldUV(jitter(t.toNonIndexed(),0.02,seed),1.0); }
export const windU={ uTime:{value:0}, uWind:{value:0} };
function windMat(base){ base.onBeforeCompile=sh=>{ sh.uniforms.uTime=windU.uTime; sh.uniforms.uWind=windU.uWind;
    sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nuniform float uTime,uWind;').replace('#include <begin_vertex>',`#include <begin_vertex>
      { float ph=0.;
        #ifdef USE_INSTANCING
        ph=instanceMatrix[3][0]*0.37+instanceMatrix[3][2]*0.23;
        #endif
        float hh=max(position.y,0.)/8.; float b=hh*hh*(0.12+0.5*uWind)*(0.55+0.45*sin(uTime*(1.1+uWind*1.6)+ph)) + hh*hh*uWind*0.4;
        transformed.x+=b*0.9; transformed.z+=b*0.35+hh*hh*0.08*uWind*sin(uTime*2.3+ph*1.7); }`); };
  base.customProgramCacheKey=()=>'wind'+base.type; return base; }
function buildForest(scene,blocked){
  const R=rnd(4242); const VAR=6; const H=[6,8,10,12,14,9]; const fol=[], tr=[];
  for(let v=0;v<VAR;v++){ fol.push(firGeo(100+v*17,H[v])); tr.push(trunkGeo(200+v,H[v])); }
  const fm=windMat(new THREE.MeshStandardMaterial({ vertexColors:true, flatShading:true, roughness:0.9, envMapIntensity:LIGHT.env }));
  const tm=texMat('bark');
  const list=[]; // [x,z,ry,s,v]
  for(let k=0;k<30000&&list.length<1400;k++){ const x=-75+R()*125, z=-55+R()*110; const v=Math.floor(R()*VAR); const near=Math.abs(z)<14&&x>-32&&x<16; const s=near?0.65+R()*0.35:0.75+R()*0.55; const rad=H[v]*0.32*s;
    if(blocked(x,z,rad)) continue;
    let ok=true; for(let j=Math.max(0,list.length-80);j<list.length;j++){ const q=list[j]; if(Math.hypot(q[0]-x,q[1]-z)<2.0+rad*0.5){ ok=false; break; } } if(!ok) continue;
    list.push([x,z,R()*6.28,s,v]); }
  // gezielt gesetzte Bäume (Bildrahmung Bär, Hüttenrand)
  for(const q of [[-8.9,10.6,1,0.7,3],[-0.4,12.6,2,0.75,4],[-4.6,14.2,3,0.9,2],[-9.2,13.0,4,0.8,1],[1.6,13.8,5,0.8,3],[14.5,-3.5,1,0.9,4],[13.8,-11,2,1.0,3],[3.5,-13,3,0.9,1],[-9.5,-8.2,0,0.85,1]]) list.push(q);
  const m4=new THREE.Matrix4(), q=new THREE.Quaternion(), sc=new THREE.Vector3(), p=new THREE.Vector3(); const meshes=[];
  for(let v=0;v<VAR;v++){ const L=list.filter(a=>a[4]===v); const f=new THREE.InstancedMesh(fol[v],fm,L.length), t=new THREE.InstancedMesh(tr[v],tm,L.length);
    L.forEach((a,i)=>{ p.set(a[0],gh(a[0],a[1])-0.15,a[1]); q.setFromAxisAngle(new THREE.Vector3(0,1,0),a[2]); sc.setScalar(a[3]); m4.compose(p,q,sc); f.setMatrixAt(i,m4); t.setMatrixAt(i,m4); });
    f.castShadow=f.receiveShadow=true; t.castShadow=t.receiveShadow=true; scene.add(f); scene.add(t); meshes.push(f,t); }
  // Ferne Waldsilhouetten + Hügel (kein leerer Horizont)
  const Rh=rnd(808); const fp=[];
  for(let i=0;i<520;i++){ const a=Rh()*Math.PI*2, r=80+Rh()*90; const x=Math.cos(a)*r-10, z=Math.sin(a)*r; const h=10+Rh()*10;
    const c=new THREE.ConeGeometry(h*0.28,h,6,1).toNonIndexed(); c.translate(x,gh(x,z)+h/2-0.5,z); fp.push(snowCap(colGeo(jitter(c,0.6,i),PAL.firDark,0.85+Rh()*0.3),i,0.5)); }
  const far=new THREE.Mesh(mergeGeometries(fp),new THREE.MeshStandardMaterial({ vertexColors:true, flatShading:true, roughness:1, envMapIntensity:0.2 })); scene.add(far);
  return { list, meshes }; }

// ======================= Kleinkram am Boden =======================
function rockGeo(seed,s){ const R=rnd(seed); const g=new THREE.DodecahedronGeometry(s,0).toNonIndexed(); g.scale(1+R()*0.5,0.55+R()*0.3,1+R()*0.4); return jitter(g,s*0.2,seed); }
async function loadModel(id,res='1k'){ const g=await new GLTFLoader().loadAsync(`/assets/models/${id}/${id}_${res}.gltf`); const o=g.scene;
  o.traverse(m=>{ if(m.isMesh){ m.castShadow=m.receiveShadow=true; const ms=Array.isArray(m.material)?m.material:[m.material]; ms.forEach(x=>{ x.envMapIntensity=LIGHT.env; }); } }); return o; }

// ======================= Hütte =======================
function buildCabin(scene,M){
  const g=new THREE.Group(); scene.add(g); const { x0,x1,z0,z1,wallH,ridge,doorZ,doorW,doorH,winZ } = CAB; const T=0.14, FY=0.18; // Wandstärke, Fußbodenhöhe
  const cx=(x0+x1)/2, cz=(z0+z1)/2, W=x1-x0, D=z1-z0;
  const out=(w,h,d,x,y,z)=>{ const m=tbox('siding',w,h,d,x,y,z); g.add(m); return m; };
  const inn=(w,h,d,x,y,z)=>{ const m=tbox('wallIn',w,h,d,x,y,z); g.add(m); return m; };
  // Sockel aus Balken
  g.add(tbox('woodDark',W+0.3,0.22,D+0.3,cx,0.06,cz,{ color:0x9a8070 }));
  // Fußboden
  g.add(tbox('floor',W-0.02,0.06,D-0.02,cx,FY,cz));
  // Westwand mit Tür und Fenster (x=x0)
  const wl=(za,zb,ya,yb)=>{ out(T,yb-ya,zb-za,x0,(ya+yb)/2,(za+zb)/2); inn(0.02,yb-ya,zb-za,x0+T/2+0.011,(ya+yb)/2,(za+zb)/2); };
  const dz0=doorZ-doorW/2, dz1=doorZ+doorW/2, wz0=winZ-0.45, wz1=winZ+0.45, wy0=1.0, wy1=1.75;
  wl(z0,wz0,0,wallH); wl(wz0,wz1,0,wy0); wl(wz0,wz1,wy1,wallH); wl(wz1,dz0,0,wallH); wl(dz0,dz1,FY+doorH,wallH); wl(dz1,z1,0,wallH);
  // Ostwand (x=x1), Süd (z=z0) mit Fenster, Nord (z=z1) mit kleinem Fenster
  out(T,wallH,D+T,x1,wallH/2,cz); inn(0.02,wallH,D,x1-T/2-0.011,wallH/2,cz);
  const sx0=cx-0.4, sx1=cx+0.4;
  out(sx0-x0,wallH,T,(x0+sx0)/2,wallH/2,z0); out(x1-sx1,wallH,T,(sx1+x1)/2,wallH/2,z0); out(0.8,1.05,T,cx,0.525,z0); out(0.8,wallH-1.7,T,cx,(1.7+wallH)/2,z0);
  inn(W,wallH,0.02,cx,wallH/2,z0+T/2+0.011);
  out(W+T,wallH,T,cx,wallH/2,z1); inn(W,wallH,0.02,cx,wallH/2,z1-T/2-0.011);
  // Giebel (Dachfirst entlang x)
  const gable=(z,s)=>{ const sh=new THREE.Shape(); sh.moveTo(-W/2-T/2,0); sh.lineTo(W/2+T/2,0); sh.lineTo(0,ridge); sh.lineTo(-W/2-T/2,0); // First entlang z? -> wir legen den First entlang z (Giebel an West/Ost)
  };
  // Dach: First entlang z über cx; Giebeldreiecke an Nord/Süd? -> einfacher: First entlang z, Giebel an z0/z1
  const gab=(z)=>{ const sh=new THREE.Shape(); sh.moveTo(-W/2-T/2,0); sh.lineTo(W/2+T/2,0); sh.lineTo(0,ridge); sh.closePath();
    const geo=new THREE.ExtrudeGeometry(sh,{ depth:T, bevelEnabled:false }); geo.translate(0,0,-T/2); geo.translate(cx,wallH,z); const m=new THREE.Mesh(worldUV(geo,texMat('siding').userData.tile),texMat('siding')); m.castShadow=m.receiveShadow=true; g.add(m); };
  gab(z0); gab(z1);
  const ov=0.45, hw=W/2+ov, slope=Math.atan2(ridge,W/2), len=Math.hypot(hw,ridge*hw/(W/2))+0.05, rD=D+0.9;
  for(const s of [-1,1]){ const rg=new THREE.Group(); rg.position.set(cx,wallH+ridge+0.05,cz); rg.rotation.z=-s*slope; g.add(rg);
    const slab=tbox('roof',len,0.1,rD,0,0,0); slab.position.set(s*len/2,0,0); rg.add(slab);
    const sn=tbox('snow',len+0.08,0.24,rD+0.08,0,0,0,{ color:0xf4f8fc }); sn.position.set(s*len/2,0.17,0); rg.add(sn);
    // Schneekante (Überhang)
    const lip=tbox('snow',0.3,0.2,rD+0.1,0,0,0); lip.position.set(s*(len-0.02),0.06,0); lip.rotation.z=-s*0.25; rg.add(lip); }
  // Unterseite Dach innen (Decke schräg) – Dachbretter sind von innen sichtbar
  // Ofenrohr + Rauch
  g.add(tbox('metal',0.16,1.0,0.16,x1-0.9,wallH+ridge*0.5+0.4,z0+0.9,{ color:0x3a3c40 }));
  // Tür (Angel bei dz0, öffnet nach innen = +x)
  const door=new THREE.Group(); door.position.set(x0+0.02,FY,dz0); g.add(door);
  const leaf=tbox('door',0.06,doorH-0.02,doorW-0.02,0,(doorH)/2,doorW/2); door.add(leaf);
  for(const yy of [0.35,doorH-0.35]) door.add(tbox('woodDark',0.08,0.12,doorW-0.1,0,yy,doorW/2,{ color:0x7a6050 }));
  const handle=new THREE.Group(); handle.position.set(0,1.0,doorW-0.12); door.add(handle);
  for(const s of [-1,1]){ const h=tbox('metal',0.03,0.03,0.14,0,0,0,{ color:0x2a2a2a }); h.position.set(s*0.06,0,-0.05); handle.add(h); }
  // Türrahmen
  g.add(tbox('woodDark',0.2,0.1,doorW+0.2,x0,FY+doorH+0.05,doorZ,{ color:0x6a5040 }));
  for(const z of [dz0-0.05,dz1+0.05]) g.add(tbox('woodDark',0.2,doorH,0.1,x0,FY+doorH/2,z,{ color:0x6a5040 }));
  // Lichtspalt unter der Tür (innen sichtbar): 12 Segmente, einzeln abdunkelbar (Schatten des Bären)
  const gap=[]; for(let i=0;i<12;i++){ const m=new THREE.Mesh(new THREE.PlaneGeometry(0.004,1),new THREE.MeshBasicMaterial({ color:0xcfe0ff, fog:false }));
    m.scale.set(1,0.035,doorW/12); m.geometry=new THREE.BoxGeometry(0.01,1,1); m.material.color.setRGB(1.6,1.75,2.0); m.position.set(x0+0.08,FY+0.018,dz0+(i+0.5)*doorW/12); g.add(m); gap.push(m); }
  // Lichtschein auf dem Boden vor dem Türspalt (zeigt den Schatten des Bären)
  const spillT=canvasTex(64,64,(x,w,h)=>{ const gr=x.createLinearGradient(0,0,w,0); gr.addColorStop(0,'rgba(190,215,255,0.9)'); gr.addColorStop(1,'rgba(190,215,255,0)'); x.fillStyle=gr; x.fillRect(0,0,w,h); });
  const spill=[]; for(let i=0;i<12;i++){ const m=new THREE.Mesh(new THREE.PlaneGeometry(0.55,doorW/12+0.002),new THREE.MeshBasicMaterial({ map:spillT, transparent:true, depthWrite:false, blending:THREE.AdditiveBlending, fog:false, opacity:0.55 }));
    m.scale.x=1.5; m.rotation.x=-Math.PI/2; m.position.set(x0+0.08+0.41,FY+0.032,dz0+(i+0.5)*doorW/12); m.renderOrder=3; g.add(m); spill.push(m); }
  const gapL=new THREE.PointLight(0xa8c4ff,0,2.2,2); gapL.position.set(x0+0.25,FY+0.05,doorZ); g.add(gapL);
  // Fenster (West + Süd + Nord klein): Rahmen, Kreuz, Glas (außen warm leuchtend, innen kalt hell)
  const wins=[]; const winMat=(c,op)=>new THREE.MeshBasicMaterial({ color:c, transparent:true, opacity:op, fog:true, side:THREE.FrontSide, depthWrite:false });
  const mkWin=(pos,ry,w,h)=>{ const wg=new THREE.Group(); wg.position.set(...pos); wg.rotation.y=ry; g.add(wg);
    for(const [ww,hh,xx,yy] of [[w+0.16,0.08,0,h/2+0.04],[w+0.16,0.1,0,-h/2-0.05],[0.08,h,-w/2-0.04,0],[0.08,h,w/2+0.04,0],[0.05,h,0,0],[w,0.05,0,0]]) wg.add(tbox('woodDark',ww,hh,0.18,xx,yy,0,{ color:0x5a4434 }));
    const sill=tbox('snow',w+0.2,0.08,0.22,0,-h/2-0.06,0.12); wg.add(sill);
    const outG=new THREE.Mesh(new THREE.PlaneGeometry(w,h),winMat(PAL.windowLit,0.0)); outG.position.z=0.02; wg.add(outG);
    const inG=new THREE.Mesh(new THREE.PlaneGeometry(w,h),winMat(0xdbe7f5,0.85)); inG.position.z=-0.02; inG.rotation.y=Math.PI; wg.add(inG);
    wins.push({ g:wg, outG, inG }); return wg; };
  mkWin([x0-0.02,(wy0+wy1)/2,winZ],-Math.PI/2,0.9,wy1-wy0);
  mkWin([cx,1.38,z0-0.02],Math.PI,0.8,0.65);
  mkWin([x1-1.2,1.45,z1+0.02],0,0.6,0.5);
  // Schneewehe vor der Tür (wird beim Freiräumen kleiner)
  const dr=new THREE.Mesh(worldUV(jitter(new THREE.SphereGeometry(1,16,8,-Math.PI/2,Math.PI,0,Math.PI/2).toNonIndexed(),0.04,77),1.5),texMat('snow',{ color:0xf8fbfe })); dr.material=dr.material.clone(); dr.material.side=THREE.DoubleSide;
  dr.scale.set(0.75,1.25,0.95); dr.position.set(x0-0.08,0,doorZ+0.05); dr.castShadow=dr.receiveShadow=true; g.add(dr);
  const drift2=dr.clone(); drift2.scale.set(0.6,0.55,1.4); drift2.position.set(x0-0.08,0,z0+0.9); g.add(drift2);
  const drift3=dr.clone(); drift3.rotation.y=Math.PI; drift3.scale.set(0.6,0.5,1.4); drift3.position.set(x1+0.08,0,cz+0.4); g.add(drift3);
  // Inneneinrichtung
  const inside=new THREE.Group(); g.add(inside);
  // Landkarte an der Ostwand über dem Tisch
  const mapTex=canvasTex(768,560,(x,w,h)=>{ x.fillStyle='#d9c79a'; x.fillRect(0,0,w,h); const R=rnd(5);
    for(let i=0;i<4000;i++){ x.fillStyle=`rgba(${120+R()*60},${90+R()*40},40,${R()*0.08})`; x.fillRect(R()*w,R()*h,2+R()*6,2+R()*6); }
    x.strokeStyle='rgba(120,90,50,0.55)'; x.lineWidth=2; for(let r=1;r<9;r++){ x.beginPath(); for(let a=0;a<=64;a++){ const t=a/64*Math.PI*2; const rr=r*26+10*Math.sin(t*3+r); const px=520+Math.cos(t)*rr*1.3, py=170+Math.sin(t)*rr; a?x.lineTo(px,py):x.moveTo(px,py);} x.stroke(); }
    x.fillStyle='rgba(60,110,70,0.35)'; for(let i=0;i<260;i++){ const px=R()*w, py=R()*h; x.beginPath(); x.moveTo(px,py-9); x.lineTo(px-6,py+5); x.lineTo(px+6,py+5); x.fill(); }
    x.strokeStyle='#7a4a2a'; x.setLineDash([10,7]); x.lineWidth=4; x.beginPath(); x.moveTo(20,420); x.bezierCurveTo(200,380,260,300,380,330); x.bezierCurveTo(460,350,520,330,600,300); x.stroke(); x.setLineDash([]);
    x.fillStyle='#4a3020'; x.fillRect(430,345,26,20); x.beginPath(); x.moveTo(424,347); x.lineTo(443,330); x.lineTo(462,347); x.fill();
    x.strokeStyle='#c81e1e'; x.lineWidth=7; x.beginPath(); x.ellipse(443,350,58,46,-0.2,0,Math.PI*2); x.stroke();
    x.fillStyle='#3a2a1a'; x.font='bold 30px "DejaVu Serif",serif'; x.fillText('WILDKAMM',40,60); x.font='20px "DejaVu Serif",serif'; x.fillText('Forstkarte 1:25 000',44,90);
    x.strokeStyle='rgba(80,60,30,0.6)'; x.lineWidth=10; x.strokeRect(5,5,w-10,h-10);
    const gr=x.createRadialGradient(w/2,h/2,100,w/2,h/2,w*0.7); gr.addColorStop(0,'rgba(0,0,0,0)'); gr.addColorStop(1,'rgba(90,60,20,0.45)'); x.fillStyle=gr; x.fillRect(0,0,w,h); });
  const map=new THREE.Mesh(new THREE.PlaneGeometry(1.15,0.84),new THREE.MeshStandardMaterial({ map:mapTex, roughness:0.9, envMapIntensity:0.2 }));
  map.position.set(x1-T/2-0.03,1.62,CAB.doorZ-0.25); map.rotation.y=-Math.PI/2; map.rotation.z=0.02; map.receiveShadow=true; inside.add(map);
  for(const [dz,dy] of [[-0.52,0.38],[0.52,0.38],[-0.52,-0.38],[0.52,-0.38]]){ const pin=mesh(new THREE.SphereGeometry(0.014,6,4),stdMat(0xb02020,{roughness:0.4})); pin.position.set(x1-T/2-0.035,1.62+dy,CAB.doorZ-0.25+dz); inside.add(pin); }
  // Lichter innen
  const lamp=new THREE.PointLight(LIGHT.lampColor,0,7,2); inside.add(lamp);
  const lampSpot=new THREE.SpotLight(LIGHT.lampColor,0,14,1.25,0.6,1.1); lampSpot.castShadow=true; lampSpot.shadow.mapSize.set(1024,1024); lampSpot.shadow.bias=-0.001; lampSpot.shadow.radius=3; inside.add(lampSpot); inside.add(lampSpot.target);
  const winL=new THREE.PointLight(LIGHT.windowColor,0,6,1.5); winL.position.set(x0+0.6,1.4,winZ); inside.add(winL);
  const winN=new THREE.PointLight(LIGHT.windowColor,0,4.5,1.6); winN.position.set(x1-1.2,1.5,z1-0.5); inside.add(winN);
  return { g, door, leaf, handle, gap, gapL, spill, winN, wins, drift:dr, inside, map, lamp, lampSpot, winL, FY }; }

// ======================= Fußspuren / Tatzen (Decals) =======================
function buildPrints(scene){
  const shoe=new THREE.Shape(); shoe.absellipse(0,0,0.065,0.15,0,Math.PI*2); const sg=new THREE.ShapeGeometry(shoe,8); sg.rotateX(-Math.PI/2);
  const pm=new THREE.MeshStandardMaterial({ color:0x6f8098, roughness:1, transparent:true, opacity:0.8, depthWrite:false, polygonOffset:true, polygonOffsetFactor:-2, envMapIntensity:0.2 });
  // Tatze: Ballen + 5 Zehen + Krallenstriche
  const parts=[]; const pad=new THREE.Shape(); pad.absellipse(0,0,0.11,0.085,0,Math.PI*2); parts.push(new THREE.ShapeGeometry(pad,10).translate(0,-0.04,0));
  for(let i=0;i<5;i++){ const a=-0.9+i*0.45; const toe=new THREE.Shape(); toe.absellipse(0,0,0.032,0.038,0,Math.PI*2); parts.push(new THREE.ShapeGeometry(toe,6).translate(Math.sin(a)*0.13,Math.cos(a)*0.11+0.03,0));
    const cl=new THREE.PlaneGeometry(0.012,0.06); cl.translate(Math.sin(a)*0.16,Math.cos(a)*0.15+0.05,0); parts.push(cl); }
  const pg=mergeGeometries(parts); pg.rotateX(-Math.PI/2);
  const shoes=new THREE.InstancedMesh(sg,pm,260), paws=new THREE.InstancedMesh(pg,pm.clone(),80), paws2=new THREE.InstancedMesh(pg,pm.clone(),40); paws.material.opacity=0.9; paws.material.color.set(0x56657c);
  shoes.receiveShadow=paws.receiveShadow=true; shoes.frustumCulled=paws.frustumCulled=paws2.frustumCulled=false; scene.add(shoes); scene.add(paws); scene.add(paws2); paws2.material.opacity=0.9; paws2.material.color.set(0x56657c);
  // Datensätze: Fußspuren der Gruppe entlang des Wegs (vor der Hauptfigur), Tatzen kreuzen den Weg von +z
  const S=[], P=[]; const R=rnd(31);
  for(let x=-14;x<6;x+=0.36){ for(const side of [-1,1]){ if(R()<0.15) continue; S.push([x+(R()-0.5)*0.08+(side>0?0.18:0),side*0.12+(R()-0.5)*0.25,(R()-0.5)*0.15]); } }
  for(let i=0;i<34;i++){ const k=i/33; const x=L(-4.0,-14.5,k)+(i%2)*0.25, z=L(11,-7,k)+(i%2?0.35:-0.35); P.push([x,z,Math.atan2(-10.5,-18)+(R()-0.5)*0.2,1.35+R()*0.2]); }
  // Spur, die von der Hüttentür zurück in den Wald führt (Ende)
  { const m4=new THREE.Matrix4(), q=new THREE.Quaternion(), sc=new THREE.Vector3(), p=new THREE.Vector3(); const R2=rnd(57); const a=[CAB.x0-1.0,CAB.doorZ+0.3], b=[CAB.x0-8.5,CAB.doorZ+9.5]; const ang=Math.atan2(b[0]-a[0],b[1]-a[1]);
    for(let i=0;i<40;i++){ const k=i/39; const x=L(a[0],b[0],k)+(i%2?0.3:-0.3)*Math.cos(ang), z=L(a[1],b[1],k)-(i%2?0.3:-0.3)*Math.sin(ang); p.set(x,gh(x,z)+0.014,z); q.setFromAxisAngle(new THREE.Vector3(0,1,0),ang+(R2()-0.5)*0.2); sc.setScalar(1.3+R2()*0.2); m4.compose(p,q,sc); paws2.setMatrixAt(i,m4); }
    paws2.visible=false; }
  const m4=new THREE.Matrix4(), q=new THREE.Quaternion(), sc=new THREE.Vector3(), p=new THREE.Vector3();
  function set(erase=99, pawVis=0, pawErase=-99){ // erase: alles mit x < erase bleibt, darüber ist verweht (Front wandert)
    S.forEach((s,i)=>{ const v=s[0]<erase-0.6?1:s[0]>erase?0:(erase-s[0])/0.6; p.set(s[0],gh(s[0],s[1])+0.012,s[1]); q.setFromAxisAngle(new THREE.Vector3(0,1,0),Math.PI/2+s[2]); sc.set(v,1,v); m4.compose(p,q,sc); shoes.setMatrixAt(i,m4); });
    P.forEach((s,i)=>{ const v=pawVis*(s[0]>pawErase?1:0); p.set(s[0],gh(s[0],s[1])+0.014,s[1]); q.setFromAxisAngle(new THREE.Vector3(0,1,0),s[2]); sc.setScalar(v*s[3]); m4.compose(p,q,sc); paws.setMatrixAt(i,m4); });
    shoes.instanceMatrix.needsUpdate=true; paws.instanceMatrix.needsUpdate=true; }
  set(); return { shoes, paws, paws2, set, S, P }; }
const L=(a,b,k)=>a+(b-a)*k;

// ======================= Aufbau =======================
export async function buildWorld(scene){
  scene.fog=new THREE.Fog(PAL.fogCalm,FOG.calm[0],FOG.calm[1]);
  const sky=buildSky(scene); const lights=buildLights(scene); const ground=buildGround(scene);
  const ccx=(CAB.x0+CAB.x1)/2, ccz=(CAB.z0+CAB.z1)/2;
  // Freiräume: Weg (+ Kamerakorridor auf der Südseite), Lichtung, Weg zur Hütte, Sichtachse zum Bär, Einstiegsflug
  const blocked=(x,z,r=0)=>{ if(x<17&&Math.abs(z)-r<3.2) return true; if(x>-30&&x<-6&&z<0&&-z-r<7.5) return true; if(x>-30&&x<-6&&z>0&&z-r<4.2) return true;
    if(Math.hypot(x-ccx,z-ccz)-r<7.8) return true; if(x>0&&x<9&&z<1&&z>-9&&r>0) return true;
    if(Math.hypot(x-SPOT.bear[0],z-SPOT.bear[1])-r<2.4) return true; if(x>-12&&x<-2&&z>1&&z<10.5) return true; return false; };
  const forest=buildForest(scene,(x,z,r)=>blocked(x,z,r));
  const cabin=buildCabin(scene);
  // Steine, Baumstümpfe, Totholz, kleine Tannen am Wegrand
  const R=rnd(99); const props=new THREE.Group(); scene.add(props);
  const rm=texMat('rock'); const snowTop=texMat('snow',{ color:0xf2f6fa });
  for(let i=0;i<90;i++){ const x=-45+R()*60, z=(R()<0.5?-1:1)*(3+R()*14); if(blocked(x,z,0.5)) continue; const s=0.25+R()*0.6;
    const r=mesh(worldUV(rockGeo(i+5,s),2),rm,x,gh(x,z)-s*0.25,z); r.rotation.y=R()*6; props.add(r);
    const cap=mesh(worldUV(jitter(new THREE.SphereGeometry(s*1.05,7,4,0,Math.PI*2,0,Math.PI/2.4).toNonIndexed(),s*0.08,i),1.5),snowTop,x,gh(x,z)+s*0.12,z); cap.scale.set(1.15,0.5,1.1); cap.rotation.y=r.rotation.y; props.add(cap); }
  const smallFir=[]; for(let v=0;v<3;v++) smallFir.push(firGeo(900+v,1.2+v*0.6));
  const fm=new THREE.MeshStandardMaterial({ vertexColors:true, flatShading:true, roughness:0.9, envMapIntensity:LIGHT.env });
  for(let i=0;i<160;i++){ const x=-48+R()*62, z=(R()<0.5?-1:1)*(3.2+R()*9); if(Math.hypot(x-ccx,z-ccz)<6.5) continue; if(Math.hypot(x-SPOT.bear[0],z-SPOT.bear[1])<2.5) continue;
    if(Math.abs(z)<5.5&&x>-30&&x<0) continue; const m=mesh(smallFir[i%3],fm,x,gh(x,z)-0.05,z); m.rotation.y=R()*6; m.scale.setScalar(0.7+R()*0.6); props.add(m); }
  // Schneehügelchen (Grasbüschel-Ersatz): kleine weiße Buckel überall
  { const g=jitter(new THREE.SphereGeometry(0.5,7,4,0,Math.PI*2,0,Math.PI/2).toNonIndexed(),0.08,3); const N=900; const im=new THREE.InstancedMesh(worldUV(g,1.5),texMat('snow',{ color:0xf3f7fb }),N);
    const m4=new THREE.Matrix4(), q=new THREE.Quaternion(), sc=new THREE.Vector3(), p=new THREE.Vector3(); let n=0;
    for(let k=0;k<N*3&&n<N;k++){ const x=-60+R()*80, z=-30+R()*60; if(Math.abs(z)<2.2&&x<14) continue; if(Math.hypot(x-ccx,z-ccz)<4) continue;
      p.set(x,gh(x,z)-0.08,z); q.setFromAxisAngle(new THREE.Vector3(0,1,0),R()*6); sc.set(0.6+R()*1.6,0.25+R()*0.35,0.6+R()*1.2); m4.compose(p,q,sc); im.setMatrixAt(n++,m4); }
    im.count=n; im.receiveShadow=true; im.castShadow=true; scene.add(im); }
  // Poly-Haven-Modelle
  const [chair,table,radio,oil,stove,axe,stump,log,bucket,shelf,lantern]=await Promise.all(['Rockingchair_01','WoodenTable_01','vintage_radio_transceiver','vintage_oil_lamp','barrel_stove','wooden_axe','tree_stump_02','dead_tree_trunk_02','wooden_bucket_02','wooden_bookshelf_worn','wooden_lantern_01'].map(id=>loadModel(id)));
  const M={ chair,table,radio,oil,stove,axe,stump,log,bucket,shelf,lantern };
  return { sky, lights, ground, forest, cabin, props, M, prints:buildPrints(scene), fx:buildSnowFX(scene), bear:buildBear(scene) };
}
