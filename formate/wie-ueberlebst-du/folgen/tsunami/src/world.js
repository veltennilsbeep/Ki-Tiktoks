import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { PAL, LIGHT, FOG, GEO } from './art.js';
import { tbox, texMat, worldUV } from './tex.js';
import { buildFX } from './fx.js';

// ---------------- Koordinaten (Meter) ----------------
// Strand entlang x. -z = Meer, +z = Land. Uferlinie bei z=-4 (Wasserstand 0).
const rnd=(s=>()=>{ s=(s*16807)%2147483647; return s/2147483647; });
const FONT='"Poppins","DejaVu Sans","Arial",sans-serif';
export function canvasTex(w,h,draw){ const c=document.createElement('canvas'); c.width=w; c.height=h; const x=c.getContext('2d'); draw(x,w,h);
  const t=new THREE.CanvasTexture(c); t.colorSpace=THREE.SRGBColorSpace; t.anisotropy=8; return t; }
const shadowAll=o=>{ o.traverse(m=>{ if(m.isMesh){ m.castShadow=true; m.receiveShadow=true; } }); return o; };
function mesh(geo,mat,x=0,y=0,z=0){ const m=new THREE.Mesh(geo,mat); m.position.set(x,y,z); m.castShadow=m.receiveShadow=true; return m; }
function stdMat(color,o={}){ return new THREE.MeshStandardMaterial({ color, roughness:0.75, metalness:0, envMapIntensity:LIGHT.env, flatShading:true, ...o }); }
const tb=(key,w,h,d,x,y,z,extra)=>tbox(key,w,h,d,x,y,z,extra);
function colGeo(geo,hex,shade=1){ const g=geo.index?geo.toNonIndexed():geo; const c=new THREE.Color(hex).multiplyScalar(shade); const a=new Float32Array(g.attributes.position.count*3);
  for(let i=0;i<a.length;i+=3){ a[i]=c.r; a[i+1]=c.g; a[i+2]=c.b; } g.setAttribute('color',new THREE.BufferAttribute(a,3)); if(g.attributes.uv) g.deleteAttribute('uv'); return g; }
function jitter(geo,amt,seed){ const R=rnd(seed); const p=geo.attributes.position; const map=new Map();
  for(let i=0;i<p.count;i++){ const k=`${p.getX(i).toFixed(3)},${p.getY(i).toFixed(3)},${p.getZ(i).toFixed(3)}`; if(!map.has(k)) map.set(k,[(R()-0.5)*amt,(R()-0.5)*amt,(R()-0.5)*amt]); const d=map.get(k); p.setXYZ(i,p.getX(i)+d[0],p.getY(i)+d[1],p.getZ(i)+d[2]); }
  geo.computeVertexNormals(); return geo; }
export const vcMat=(o={})=>new THREE.MeshStandardMaterial({ vertexColors:true, flatShading:true, roughness:0.85, envMapIntensity:LIGHT.env, ...o });
const sm=(a,b,x)=>{ const t=Math.max(0,Math.min(1,(x-a)/(b-a))); return t*t*(3-2*t); };
const cl=x=>Math.max(0,Math.min(1,x));

// ======================= Gelände-Höhen =======================
// Strand/Meeresboden (nur z-abhängig + leichtes Rauschen), Hügel dahinter.
export function beachY(z){ return z>GEO.shore ? 0.035*(z-GEO.shore) : -0.05*(GEO.shore-z)*(1+0.004*(GEO.shore-z)); }
const nz2=(x,z)=>0.05*Math.sin(x*0.37+z*0.21)+0.035*Math.sin(x*0.11-z*0.43)+0.02*Math.sin(x*1.3+z*0.9);
const HSX=GEO.stairX, HSW=GEO.stairW;
// Treppen-Linie (Oberkante der Stufen) von Promenade (z=21,y=1.4) zum Hügel (z=37,y=10)
export const STAIR={ z0:GEO.promZ1, z1:GEO.hillZ, y0:GEO.promY, y1:GEO.hillY, n:46, bz0:10.3, bz1:GEO.beachEnd, bn:5 };
function stairTop(z){ // Stufenhöhe (diskret) im oberen Lauf
  const k=cl((z-STAIR.z0)/(STAIR.z1-STAIR.z0)); const i=Math.min(STAIR.n-1,Math.floor(k*STAIR.n)); return STAIR.y0+(STAIR.y1-STAIR.y0)*(i+1)/STAIR.n; }
function stairLine(z){ return STAIR.y0+(STAIR.y1-STAIR.y0)*cl((z-STAIR.z0)/(STAIR.z1-STAIR.z0)); }
export function hillY(x,z){ const k=sm(GEO.promZ1+0.6,GEO.hillZ+1,z); let y=GEO.promY-0.3+(GEO.hillY+0.3-GEO.promY)*Math.pow(k,0.9)+ (z>GEO.hillZ? 0.6*Math.sin(x*0.07)*sm(GEO.hillZ,GEO.hillZ+20,z)+0.03*(z-GEO.hillZ) : 0) + nz2(x,z)*2*k;
  // Rand-Landzungen weiter weg: Hügel geht weiter
  const d=Math.abs(x-HSX); if(d<HSW/2+1.2 && z<GEO.hillZ+0.5) y=Math.min(y, stairLine(z)-0.35);
  return y; }
// Boden für Figuren (inkl. Treppen, Promenade)
export function groundY(x,z){
  const onStair=Math.abs(x-HSX)<HSW/2;
  if(onStair && z>=STAIR.bz0 && z<GEO.beachEnd){ const k=cl((z-STAIR.bz0)/(STAIR.bz1-STAIR.bz0)); const i=Math.min(STAIR.bn-1,Math.floor(k*STAIR.bn)); const yb=beachY(STAIR.bz0); return yb+(GEO.promY-yb)*(i+1)/STAIR.bn; }
  if(z<GEO.beachEnd) return beachY(z)+nz2(x,z);
  if(z<GEO.promZ1) return GEO.promY;
  if(onStair && z<STAIR.z1) return stairTop(z);
  if(z<GEO.hillZ+0.5 && Math.abs(x-HSX)<HSW/2+3 && z>STAIR.z1-0.5) return GEO.hillY;
  if(z>=GEO.hillZ-0.5 && z<GEO.hillZ+4.5 && Math.abs(x-HSX)<9) return GEO.hillY+0.05; // Aussichtsplattform
  return hillY(x,z); }

// ======================= Himmel (goldene Stunde, Sonne über dem Meer) =======================
function buildSky(scene){
  const mat=new THREE.ShaderMaterial({ side:THREE.BackSide, depthWrite:false, fog:false,
    uniforms:{ top:{value:new THREE.Color(PAL.skyTop)}, mid:{value:new THREE.Color(PAL.skyMid)}, hor:{value:new THREE.Color(PAL.skyHor)},
      sunC:{value:new THREE.Color(PAL.sun)}, cl:{value:new THREE.Color(PAL.cloud)}, clS:{value:new THREE.Color(PAL.cloudShade)},
      sun:{value:new THREE.Vector3(...LIGHT.sunDir).normalize()}, uT:{value:0}, uDark:{value:0} },
    vertexShader:`varying vec3 vD; void main(){ vD=normalize(position); vec4 p=modelViewMatrix*vec4(position,1.); gl_Position=projectionMatrix*p; gl_Position.z=gl_Position.w; }`,
    fragmentShader:`uniform vec3 top,mid,hor,sunC,cl,clS,sun; uniform float uT,uDark; varying vec3 vD;
      float h2(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
      float n2(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y); }
      float fbm(vec2 p){ float s=0.,a=.5; for(int i=0;i<5;i++){ s+=a*n2(p); p*=2.03; a*=.5; } return s; }
      void main(){ float h=clamp(vD.y,0.,1.); float sd=max(dot(vD,sun),0.);
        vec3 col=mix(hor,mid,smoothstep(0.0,0.22,h)); col=mix(col,top,smoothstep(0.18,0.7,h));
        col+=sunC*pow(sd,8.)*0.3+sunC*pow(sd,64.)*0.45; col+=vec3(1.,.95,.85)*smoothstep(0.9975,0.9990,sd)*2.5;
        // Wolken: weiche Cumulus-Bänke tief am Horizont, sonnenseitig leuchtend
        vec2 cp=vD.xz/(vD.y+0.12)*1.1+vec2(uT*0.01,0.); float c=fbm(cp*0.9); float m=smoothstep(0.55,0.75,c)*smoothstep(0.02,0.08,h)*(1.-smoothstep(0.25,0.45,h));
        vec3 cc=mix(clS,cl,0.4+0.6*pow(sd,2.)); cc+=sunC*pow(sd,6.)*0.6*smoothstep(0.55,0.62,c);
        col=mix(col,cc,m*0.85);
        col=mix(col,col*vec3(0.55,0.62,0.7),uDark);
        if(vD.y<0.) col=hor*0.9; gl_FragColor=vec4(col,1.); }` });
  const sky=new THREE.Mesh(new THREE.SphereGeometry(900,40,20),mat); sky.renderOrder=-1; sky.frustumCulled=false; scene.add(sky); return sky; }

// ======================= Licht =======================
function buildLights(scene){
  const sun=new THREE.DirectionalLight(LIGHT.sunColor,LIGHT.sun); sun.castShadow=true; sun.shadow.mapSize.set(2048,2048);
  sun.shadow.bias=-0.0004; sun.shadow.normalBias=0.03; sun.shadow.radius=4; scene.add(sun); scene.add(sun.target);
  const hemi=new THREE.HemisphereLight(LIGHT.hemiSky,LIGHT.hemiGround,LIGHT.hemi); scene.add(hemi);
  const fill=new THREE.DirectionalLight(LIGHT.fillColor,LIGHT.fill); fill.position.set(30,25,40); scene.add(fill);
  const rim=new THREE.DirectionalLight(LIGHT.rimColor,LIGHT.rim); rim.position.set(...LIGHT.rimDir.map(v=>v*40)); scene.add(rim);
  const focus=(x,y,z,r=14)=>{ const d=new THREE.Vector3(...LIGHT.sunDir).normalize(); sun.position.set(x+d.x*90,y+d.y*90,z+d.z*90); sun.target.position.set(x,y,z); sun.target.updateMatrixWorld();
    const c=sun.shadow.camera; c.left=-r; c.right=r; c.top=r; c.bottom=-r; c.near=1; c.far=220; c.updateProjectionMatrix(); };
  focus(0,1,0); return { sun, hemi, fill, rim, focus }; }

// ======================= Strand + Meeresboden =======================
function buildBeach(scene){
  const g=new THREE.Group(); scene.add(g); const R=rnd(11);
  // x-Raster dicht in der Mitte; z-Raster dicht am Ufer
  const xs=[]; for(let x=-110;x<=110;x+=2) xs.push(x); for(let k=1;k<=8;k++){ xs.unshift(-110-k*k*6); xs.push(110+k*k*6); }
  const zs=[]; for(let z=-90;z<=GEO.beachEnd+0.01;z+=1.5) zs.push(Math.min(z,GEO.beachEnd)); if(zs[zs.length-1]<GEO.beachEnd) zs.push(GEO.beachEnd); for(let k=1;k<=10;k++) zs.unshift(-90-k*k*5);
  // Loch für Option 2: Zellen um GEO.hole frei lassen (Grube wird separat gebaut)
  const [hx,hz]=GEO.hole; const hb={ x0:0,x1:0,z0:0,z1:0 };
  { const xi0=xs.findIndex(v=>v>hx-1.7)-1, xi1=xs.findIndex(v=>v>=hx+1.7), zi0=zs.findIndex(v=>v>hz-1.1)-1, zi1=zs.findIndex(v=>v>=hz+1.1); hb.x0=xs[xi0]; hb.x1=xs[xi1]; hb.z0=zs[zi0]; hb.z1=zs[zi1]; }
  const pos=[], col=[]; const c=new THREE.Color(), c2=new THREE.Color();
  const Y=(x,z)=>beachY(z)+nz2(x,z)*(z>-8?1:2.5);
  const zone=(x,z)=>{ // Farbzone am Schwerpunkt
    const n=Math.sin(x*0.21+z*0.17)+Math.sin(x*0.07-z*0.33);
    if(z>GEO.shore+3.2) return PAL.sand[Math.floor((n+2)*1.3)%4];
    if(z>GEO.shore-0.5) return PAL.sandWet;
    return (n>0.6? PAL.seabedWet : PAL.seabed); };
  for(let i=0;i<xs.length-1;i++) for(let j=0;j<zs.length-1;j++){
    const x0=xs[i],x1=xs[i+1],z0=zs[j],z1=zs[j+1];
    if(x0>=hb.x0&&x1<=hb.x1&&z0>=hb.z0&&z1<=hb.z1) continue;
    const q=[[x0,z0],[x1,z0],[x1,z1],[x0,z1]];
    for(const tri of [[0,2,1],[0,3,2]]){ const cx=(q[tri[0]][0]+q[tri[1]][0]+q[tri[2]][0])/3, cz=(q[tri[0]][1]+q[tri[1]][1]+q[tri[2]][1])/3;
      c.setHex(zone(cx,cz)).multiplyScalar(0.97+R()*0.05); if(cz>GEO.shore+2.2&&cz<GEO.shore+4.5) c.lerp(c2.setHex(PAL.sandWet),cl((GEO.shore+4.5-cz)/2.3)*0.6);
      for(const k of tri){ const [x,z]=q[k]; pos.push(x,Y(x,z),z); col.push(c.r,c.g,c.b); } } }
  const geo=new THREE.BufferGeometry(); geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3)); geo.setAttribute('color',new THREE.Float32BufferAttribute(col,3)); geo.computeVertexNormals();
  const mat=texMat('sand').clone(); mat.vertexColors=true; mat.flatShading=true; mat.color.set(0xffffff);
  mat.onBeforeCompile=sh=>{ sh.fragmentShader=sh.fragmentShader.replace('#include <map_fragment>','vec4 sampledDiffuseColor = texture2D( map, vMapUv ); float lumT=dot(sampledDiffuseColor.rgb,vec3(.333)); diffuseColor.rgb *= (0.55+1.05*lumT);'); };
  mat.customProgramCacheKey=()=>'beachsand';
  const m=new THREE.Mesh(worldUV(geo,3.0),mat); m.receiveShadow=true; g.add(m);
  // Grube (Option 2): Gitter über der ausgesparten Fläche, Tiefe über setHole(d)
  const PX=28, PZ=20; const pg=new THREE.PlaneGeometry(hb.x1-hb.x0,hb.z1-hb.z0,PX,PZ); pg.rotateX(-Math.PI/2); pg.translate((hb.x0+hb.x1)/2,0,(hb.z0+hb.z1)/2);
  const pp=pg.attributes.position; const base=new Float32Array(pp.count), shape=new Float32Array(pp.count);
  for(let i=0;i<pp.count;i++){ const x=pp.getX(i), z=pp.getZ(i); base[i]=Y(x,z);
    const dx=Math.max(0,Math.abs(x-hx)-0.75)/0.32, dz=Math.max(0,Math.abs(z-hz)-0.18)/0.32; const r=Math.hypot(dx,dz); shape[i]= r<1 ? 1-r*r*(3-2*r) : 0;
    // Erdwall um die Grube
    const rr=Math.hypot(Math.max(0,Math.abs(x-hx)-1.1),Math.max(0,Math.abs(z-hz)-0.5)); if(shape[i]===0) shape[i]=-0.18*Math.max(0,1-Math.abs(rr-0.15)/0.35);
    pp.setY(i,base[i]); }
  const pcol=new Float32Array(pp.count*3); for(let i=0;i<pp.count;i++){ c.setHex(PAL.sand[0]); pcol[i*3]=c.r; pcol[i*3+1]=c.g; pcol[i*3+2]=c.b; }
  pg.setAttribute('color',new THREE.BufferAttribute(pcol,3));
  const pit=new THREE.Mesh(worldUV(pg,3.0),mat); pit.receiveShadow=true; pit.castShadow=true; g.add(pit);
  const pitUV=pit.geometry; // worldUV gibt Kopie (nicht indiziert)
  const setHole=(d)=>{ const p=pitUV.attributes.position, cc=pitUV.attributes.color; // nicht-indizierte Kopie: Höhe je Vertex neu
    for(let i=0;i<p.count;i++){ const x=p.getX(i), z=p.getZ(i);
      const ex=(x-hx)/1.15, ez=(z-hz)/0.62; const r=Math.pow(Math.pow(Math.abs(ex),3)+Math.pow(Math.abs(ez),3),1/3); let s= r<1 ? Math.min(1,(1-r)*2.2) : 0; s=s*s*(3-2*s);
      const rr=Math.hypot(Math.max(0,Math.abs(x-hx)-1.1),Math.max(0,Math.abs(z-hz)-0.5)); if(s===0) s=-0.22*Math.max(0,1-Math.abs(rr-0.15)/0.35);
      p.setY(i,Y(x,z)-d*s); const wet=cl(s*1.4)*cl(d/0.4); c.setHex(PAL.sand[0]).lerp(c2.setHex(PAL.sandDark),wet*0.8); cc.setXYZ(i,c.r,c.g,c.b); }
    p.needsUpdate=true; cc.needsUpdate=true; pitUV.computeBoundingSphere(); };
  setHole(0);
  return { g, setHole, Y }; }

// ======================= Meer (CPU-animiert, facettiert) =======================
function buildSea(scene){
  const xs=[]; for(let x=-120;x<=120;x+=2) xs.push(x); for(let k=1;k<=9;k++){ xs.unshift(-120-k*k*6); xs.push(120+k*k*6); }
  const zs=[]; for(let z=-110;z<=34;z+=1.4) zs.push(z); for(let k=1;k<=12;k++) zs.unshift(-110-k*k*4);
  const NX=xs.length, NZ=zs.length; const pos=new Float32Array(NX*NZ*3), col=new Float32Array(NX*NZ*3);
  for(let j=0;j<NZ;j++) for(let i=0;i<NX;i++){ const k=(j*NX+i)*3; pos[k]=xs[i]; pos[k+1]=0; pos[k+2]=zs[j]; }
  const idx=[]; for(let j=0;j<NZ-1;j++) for(let i=0;i<NX-1;i++){ const a=j*NX+i, b=a+1, c=a+NX, d=c+1; idx.push(a,c,b, b,c,d); }
  const geo=new THREE.BufferGeometry(); geo.setAttribute('position',new THREE.BufferAttribute(pos,3)); geo.setAttribute('color',new THREE.BufferAttribute(col,3)); geo.setIndex(idx);
  const mat=new THREE.MeshStandardMaterial({ vertexColors:true, flatShading:true, roughness:0.22, metalness:0.0, envMapIntensity:0.55, side:THREE.DoubleSide });
  mat.onBeforeCompile=sh=>{ sh.fragmentShader=sh.fragmentShader.replace('#include <dithering_fragment>','#include <dithering_fragment>\n if(!gl_FrontFacing){ gl_FragColor.rgb=mix(vec3(0.25,0.75,0.78),gl_FragColor.rgb,0.25)*1.15; }'); };
  const m=new THREE.Mesh(geo,mat); m.receiveShadow=true; m.castShadow=false; m.frustumCulled=false; scene.add(m);
  const deep=new THREE.Color(PAL.seaDeep), mid=new THREE.Color(PAL.sea), sh=new THREE.Color(PAL.seaShallow), foam=new THREE.Color(PAL.foam), c=new THREE.Color();
  const st={ wl:0, zf:-999, toe:8, hb:3.2, t:0, rough:1, flood:0 };
  // Wasserhöhe (Funktion für Figuren/Requisiten)
  const H=(x,z)=>{ let w=st.wl; if(st.zf>-998){ const k=sm(st.zf+st.toe,st.zf+st.toe-6,z); w=w+(st.hb-w)*k; }
    const r=st.rough*(z<GEO.shore+2?1:0.6); const t=st.t;
    return w+r*(0.10*Math.sin(x*0.31+t*1.3+z*0.07)+0.08*Math.sin(z*0.27-t*1.7+x*0.05)+0.04*Math.sin(x*0.9-z*0.8+t*2.3))*(1+st.flood*1.5); };
  const update=()=>{ for(let j=0;j<NZ;j++){ const z=zs[j]; const gz=beachY(z);
      for(let i=0;i<NX;i++){ const x=xs[i]; const k=(j*NX+i)*3; let y=H(x,z); pos[k+1]=y;
        const depth=y-(z<GEO.beachEnd?gz:groundY(x,z));
        if(depth<-0.3){ pos[k+1]=y-0.4; } // unter Land: leicht absenken (unsichtbar)
        c.copy(sh).lerp(mid,cl(depth/2.5)).lerp(deep,cl((depth-3)/12));
        const inHole=st.hole&&Math.abs(x-st.hole[0])<1.6&&Math.abs(z-st.hole[1])<1.1;
        const f=(inHole?0:1)*cl(1-depth/0.12)*(0.55+0.45*Math.sin(x*0.9+st.t*2.2+z*1.7))+cl(1-Math.abs(depth-0.35)/0.08)*0.5*cl(Math.sin(x*0.35-st.t*1.4)*1.5)+ (st.flood>0? cl(1-Math.abs(z-st.zf-st.toe+2)/5)*st.flood:0);
        c.lerp(foam,cl(f)); col[k]=c.r; col[k+1]=c.g; col[k+2]=c.b; } }
    geo.attributes.position.needsUpdate=true; geo.attributes.color.needsUpdate=true; };
  return { m, st, H, update }; }

// ======================= Die Welle =======================
// Profil (dz nach vorn/Land, dy hoch) einer brechenden Riesenwelle; Fußpunkt bei dz≈8
const PROF=[[-70,0.20],[-45,0.28],[-26,0.45],[-14,0.68],[-6,0.88],[0,1.0],[6,0.97],[11,0.84],[13.5,0.68],[13,0.55],[10.5,0.5],[7.5,0.52],[5,0.42],[3.4,0.28],[3,0.14],[4,0.06],[7,0.015],[10,0]];
function catmull(P,n){ const out=[]; for(let i=0;i<P.length-1;i++){ const p0=P[Math.max(0,i-1)],p1=P[i],p2=P[i+1],p3=P[Math.min(P.length-1,i+2)];
    for(let k=0;k<n;k++){ const t=k/n, t2=t*t, t3=t2*t; out.push([0,1].map(d=>0.5*((2*p1[d])+(-p0[d]+p2[d])*t+(2*p0[d]-5*p1[d]+4*p2[d]-p3[d])*t2+(-p0[d]+3*p1[d]-3*p2[d]+p3[d])*t3))); } }
  out.push(P[P.length-1]); return out; }
function buildWave(scene,sea){
  const prof=catmull(PROF,5); const NS=prof.length; const len=[0]; for(let i=1;i<NS;i++) len.push(len[i-1]+Math.hypot(prof[i][0]-prof[i-1][0],(prof[i][1]-prof[i-1][1])*16));
  const S=prof.map((p,i)=>len[i]/len[NS-1]);
  const xs=[]; for(let x=-170;x<=170;x+=2.5) xs.push(x); const NX=xs.length;
  const pos=new Float32Array(NX*NS*3), col=new Float32Array(NX*NS*3); const idx=[];
  for(let i=0;i<NX-1;i++) for(let j=0;j<NS-1;j++){ const a=i*NS+j, b=a+1, c=a+NS, d=c+1; idx.push(a,b,c, b,d,c); }
  const geo=new THREE.BufferGeometry(); geo.setAttribute('position',new THREE.BufferAttribute(pos,3)); geo.setAttribute('color',new THREE.BufferAttribute(col,3)); geo.setIndex(idx);
  const mat=new THREE.MeshStandardMaterial({ vertexColors:true, flatShading:true, roughness:0.5, envMapIntensity:0.22, side:THREE.DoubleSide, emissive:0xffffff, emissiveIntensity:1 });
  // „Durchscheinen“: Emission = Vertex-Anteil (über color-Alpha-Trick: zweites Attribut)
  const em=new Float32Array(NX*NS*3); geo.setAttribute('emi',new THREE.BufferAttribute(em,3));
  mat.onBeforeCompile=sh=>{ sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nattribute vec3 emi; varying vec3 vEmi;').replace('#include <begin_vertex>','#include <begin_vertex>\nvEmi=emi;');
    sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vEmi;').replace('#include <emissivemap_fragment>','totalEmissiveRadiance=vEmi;'); };
  const m=new THREE.Mesh(geo,mat); m.castShadow=true; m.receiveShadow=false; m.frustumCulled=false; scene.add(m);
  const deep=new THREE.Color(PAL.waveDeep), mid=new THREE.Color(0x167f8e), lit=new THREE.Color(PAL.waveLit), foam=new THREE.Color(PAL.foam), c=new THREE.Color(), e=new THREE.Color(0x3fd0c8);
  const st={ zf:-200, amp:1, H:15.5, t:0, x0:-170, x1:170, curl:1 };
  const lipPts=[]; // Kamm-/Lippen-Positionen (für Gischt)
  const update=()=>{ const t=st.t; lipPts.length=0;
    for(let i=0;i<NX;i++){ const x=xs[i]; const edge=sm(st.x0,st.x0+45,x)*(1-sm(st.x1-45,st.x1,x));
      const hv=st.H*st.amp*(0.86+0.1*Math.sin(x*0.031+1.3)+0.05*Math.sin(x*0.093+t*0.6))*edge;
      const wob=1.6*Math.sin(x*0.045+t*0.5)+0.7*Math.sin(x*0.13-t*0.9);
      for(let j=0;j<NS;j++){ const k=(i*NS+j)*3; const [dz,dy]=prof[j]; const s=S[j];
        const curlK=j>NS*0.36? st.curl:1; // Lippe kann einrollen
        const zz=st.zf+wob+dz*(0.55+0.45*st.amp)*(dz>0?curlK:1);
        const base=Math.max(sea.st.wl, beachY(Math.min(zz,GEO.beachEnd-0.5)));
        const yy=base+dy*hv+0.25*Math.sin(x*0.5+t*2+j)*(s>0.3&&s<0.75?1:0.3);
        pos[k]=x+0.6*Math.sin(j*1.7+x*0.2+t); pos[k+1]=yy; pos[k+2]=zz;
        // Rauheit: facettierte Unebenheiten (deterministisch, langsam wandernd)
        const hsh=Math.sin(i*12.9898+j*78.233)*43758.5453; const rn=hsh-Math.floor(hsh); const rn2=(hsh*1.37)-Math.floor(hsh*1.37);
        pos[k+2]+= (rn-0.5)*0.9*(s>0.2?1:0.4)+0.35*Math.sin(t*1.7+i*0.7+j); pos[k+1]+= (rn2-0.5)*0.3*(s<0.95?1:0.2);
        // Farbe nach Profil-Abschnitt u (Kontrollpunkt-Index): 0-5 Rücken, 5-8 Kamm, 8-12 Lippe/Rolle (dünn, durchscheinend), 12-14.5 Gesicht, >14.5 Fuß
        const u=j/5; const top=u>7.5&&u<13 ? Math.sin(Math.PI*cl((u-7.5)/5.5)) : 0; const faceLow=u>=12&&u<15 ? 1:0;
        c.copy(deep).lerp(mid,cl(dy*1.3)*0.7).lerp(lit,top*0.8);
        if(faceLow) c.copy(deep).lerp(mid,cl(dy*2.5)*0.6);
        let f=0; if(u>4.6&&u<8.2) f=cl(1-Math.abs(u-6.6)/1.8)*(0.75+0.25*Math.sin(x*0.8+t*4+j));       // Kamm/Lippe weiß
        if(u>14.3) f=cl((u-14.3)/0.8)*(0.85+0.15*Math.sin(x*1.1+t*5));                                 // Fuß
        if(u>8&&u<14) f=Math.max(f, cl(Math.sin(x*0.37+Math.sin(x*0.11)*3)*3-2.3)*0.7);                 // Schaumstreifen
        if(u<4.6) f=Math.max(f, 0.3*cl(Math.sin(x*0.6+dz*0.3+t)*2-1.1));
        c.lerp(foam,cl(f)); col[k]=c.r*(0.92+rn*0.12); col[k+1]=c.g*(0.92+rn*0.12); col[k+2]=c.b*(0.92+rn*0.12);
        const ee=top*0.35*(1-f); em[k]=e.r*ee; em[k+1]=e.g*ee; em[k+2]=e.b*ee;
        if(j===35 && edge>0.5) lipPts.push([pos[k],yy,zz]); } }
    geo.attributes.position.needsUpdate=true; geo.attributes.color.needsUpdate=true; geo.attributes.emi.needsUpdate=true; };
  return { m, st, update, lipPts, prof, S }; }

// ======================= Promenade, Ufermauer, Treppen, Hügel =======================
function railing(len,{ h=1.0, post=1.6, col=PAL.rail }={}){ const g=new THREE.Group(); const m=stdMat(col,{ roughness:0.45, metalness:0.3, flatShading:false });
  const n=Math.max(1,Math.round(len/post)); for(let i=0;i<=n;i++){ const p=mesh(new THREE.CylinderGeometry(0.035,0.035,h,6),m,-len/2+len*i/n,h/2,0); g.add(p); }
  for(const y of [h, h*0.55]){ const r=mesh(new THREE.CylinderGeometry(0.03,0.03,len,6),m,0,y,0); r.rotation.z=Math.PI/2; g.add(r); } return g; }
function lamp(){ const g=new THREE.Group(); const m=texMat('metalDark',{ color:0x3c4248 });
  g.add(mesh(new THREE.CylinderGeometry(0.06,0.1,4.2,8),m,0,2.1,0)); const arm=mesh(new THREE.CylinderGeometry(0.035,0.035,0.8,6),m,0.3,4.1,0); arm.rotation.z=Math.PI/2.4; g.add(arm);
  g.add(mesh(new THREE.CylinderGeometry(0.12,0.22,0.22,8),m,0.62,4.18,0)); const bulb=mesh(new THREE.SphereGeometry(0.1,8,6),new THREE.MeshStandardMaterial({ color:0xfff0d0, emissive:0xffd9a0, emissiveIntensity:0.6 }),0.62,4.05,0); g.add(bulb); return g; }
function bench(){ const g=new THREE.Group(); for(const x of [-0.8,0.8]){ g.add(tb('metalDark',0.08,0.45,0.5,x,0.22,0)); g.add(tb('metalDark',0.08,0.5,0.06,x,0.7,0.24)); }
  for(let i=0;i<4;i++) g.add(tb('wood',1.9,0.05,0.11,0,0.46,-0.18+i*0.13)); for(let i=0;i<3;i++) g.add(tb('wood',1.9,0.1,0.04,0,0.62+i*0.13,0.27)); shadowAll(g); return g; }
function bin(){ const g=new THREE.Group(); g.add(mesh(new THREE.CylinderGeometry(0.28,0.24,0.85,10),texMat('paint',{ color:0x2e6a4a }),0,0.43,0)); g.add(mesh(new THREE.CylinderGeometry(0.3,0.3,0.06,10),texMat('metalDark'),0,0.88,0)); return g; }
export function palm(seed,h=6){ const R=rnd(seed); const g=new THREE.Group(); const sway=new THREE.Group(); g.add(sway);
  const segs=9; const parts=[]; let p=new THREE.Vector3(); const bend=new THREE.Vector3((R()-0.5)*0.6,1,(R()-0.5)*0.6).normalize(); const lean=0.25+R()*0.2;
  for(let i=0;i<segs;i++){ const t=i/segs; const r=0.2-0.07*t; const c=new THREE.CylinderGeometry(r*0.92,r,h/segs*1.02,7); const dir=new THREE.Vector3(bend.x*lean*t*2,1,bend.z*lean*t*2).normalize();
    const q=new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),dir); c.applyQuaternion(q); const mid=p.clone().addScaledVector(dir,h/segs/2); c.translate(mid.x,mid.y,mid.z); parts.push(c); p.addScaledVector(dir,h/segs); }
  const trunk=mesh(worldUV(mergeGeometries(parts.map(x=>x.toNonIndexed())),0.8),texMat('wood',{ color:PAL.palmTrunk, flatShading:true })); sway.add(trunk);
  const top=p.clone(); const fr=[];
  for(let k=0;k<9;k++){ const a=k/9*Math.PI*2+R()*0.4; const L=2.4+R()*0.8; const droop=0.5+R()*0.4; const pts=[];
    const N=6; for(let i=0;i<=N;i++){ const t=i/N; pts.push(new THREE.Vector3(Math.cos(a)*L*t, 0.5*t-droop*t*t*1.6, Math.sin(a)*L*t)); }
    const pos=[]; for(let i=0;i<N;i++){ const a0=pts[i], a1=pts[i+1]; const w0=0.42*Math.sin(Math.PI*(i/N)*0.9+0.15), w1=0.42*Math.sin(Math.PI*((i+1)/N)*0.9+0.15);
      const side=new THREE.Vector3(-Math.sin(a),0,Math.cos(a)); for(const s of [-1,1]){ const b0=a0.clone().addScaledVector(side,s*w0).add(new THREE.Vector3(0,-0.12,0)), b1=a1.clone().addScaledVector(side,s*w1).add(new THREE.Vector3(0,-0.12,0));
        pos.push(...a0.toArray(),...b0.toArray(),...a1.toArray(), ...b0.toArray(),...b1.toArray(),...a1.toArray()); } }
    const gg=new THREE.BufferGeometry(); gg.setAttribute('position',new THREE.Float32BufferAttribute(pos,3)); gg.translate(top.x,top.y,top.z); gg.computeVertexNormals(); fr.push(colGeo(gg,PAL.palmLeaf[k%3],0.9+R()*0.2)); }
  const leaves=mesh(mergeGeometries(fr),vcMat({ side:THREE.DoubleSide })); sway.add(leaves);
  for(let k=0;k<4;k++) sway.add(mesh(new THREE.SphereGeometry(0.13,6,5),stdMat(0x6a4a2a),top.x+Math.cos(k*1.6)*0.18,top.y-0.15,top.z+Math.sin(k*1.6)*0.18));
  g.userData.sway=sway; return g; }

function buildCoast(scene){ const g=new THREE.Group(); scene.add(g); const { promY, beachEnd, promZ1 } = GEO; const R=rnd(21);
  const X0=-120, X1=120;
  // Ufermauer (Stein) + Promenade
  for(let a=X0;a<X1;a+=20){ g.add(tb('wall',20,promY+0.9,0.5,a+10,(promY-0.9)/2,beachEnd+0.25)); g.add(tb('pave',20,0.3,promZ1-beachEnd-0.5,a+10,promY-0.15,(beachEnd+0.5+promZ1)/2)); }
  g.add(tb('wall',X1-X0,0.14,0.62,0,promY+0.07,beachEnd+0.25,{ color:0xf0e8da }));   // Mauerkrone
  // Geländer an der Mauerkrone (Lücke an der Treppe)
  for(const [a,b] of [[X0,GEO.stairX-GEO.stairW/2-0.1],[GEO.stairX+GEO.stairW/2+0.1,X1]]){ const r=railing(b-a); r.position.set((a+b)/2,promY+0.14,beachEnd+0.25); g.add(r); }
  // Strandtreppe (Strand -> Promenade)
  const yb=beachY(STAIR.bz0);
  for(let i=0;i<STAIR.bn;i++){ const z0=STAIR.bz0+(STAIR.bz1-STAIR.bz0)*i/STAIR.bn; const y=yb+(promY-yb)*(i+1)/STAIR.bn; g.add(tb('stairs',GEO.stairW,y+0.6,beachEnd-z0+0.3,GEO.stairX,(y-0.6)/2,(z0+beachEnd+0.3)/2)); }
  for(const s of [-1,1]) g.add(tb('wall',0.3,promY+0.4,beachEnd-STAIR.bz0+0.3,GEO.stairX+s*(GEO.stairW/2+0.15),(promY+0.4)/2-0.25,(STAIR.bz0+beachEnd+0.3)/2));
  // Hügeltreppe (Promenade -> Hügel): Stufen + Seitenmauern
  const steps=[]; for(let i=0;i<STAIR.n;i++){ const z0=STAIR.z0+(STAIR.z1-STAIR.z0)*i/STAIR.n, z1=STAIR.z0+(STAIR.z1-STAIR.z0)*(i+1)/STAIR.n; const y=STAIR.y0+(STAIR.y1-STAIR.y0)*(i+1)/STAIR.n;
    const s=new THREE.BoxGeometry(GEO.stairW,1.2,z1-z0+0.02).translate(GEO.stairX,y-0.6,(z0+z1)/2); steps.push(s.toNonIndexed()); }
  const sm2=mesh(worldUV(mergeGeometries(steps),1.5),texMat('stairs')); g.add(sm2);
  for(const s of [-1,1]){ const wallG=[]; const N=STAIR.n; for(let i=0;i<N;i+=2){ const z0=STAIR.z0+(STAIR.z1-STAIR.z0)*i/N, z1=STAIR.z0+(STAIR.z1-STAIR.z0)*Math.min(N,i+2)/N; const y=stairLine(z1);
      const top=Math.max(y+0.5, hillY(GEO.stairX+s*(GEO.stairW/2+1.6),(z0+z1)/2)+0.2);
      wallG.push(new THREE.BoxGeometry(0.4,top-y+1.6,z1-z0+0.02).translate(GEO.stairX+s*(GEO.stairW/2+0.2),(top+y-1.6)/2,(z0+z1)/2).toNonIndexed()); }
    g.add(mesh(worldUV(mergeGeometries(wallG),2.0),texMat('wall')));
    // Handlauf
    const L=Math.hypot(STAIR.z1-STAIR.z0,STAIR.y1-STAIR.y0); const hr=mesh(new THREE.CylinderGeometry(0.035,0.035,L,6),stdMat(PAL.rail,{ metalness:0.3, roughness:0.4, flatShading:false }));
    hr.position.set(GEO.stairX+s*(GEO.stairW/2-0.1),(STAIR.y0+STAIR.y1)/2+0.95,(STAIR.z0+STAIR.z1)/2); hr.rotation.x=Math.PI/2-Math.atan2(STAIR.y1-STAIR.y0,STAIR.z1-STAIR.z0); g.add(hr);
    for(let i=0;i<=8;i++){ const z=STAIR.z0+(STAIR.z1-STAIR.z0)*i/8; g.add(mesh(new THREE.CylinderGeometry(0.03,0.03,0.95,6),hr.material,GEO.stairX+s*(GEO.stairW/2-0.1),stairLine(z)+0.47,z)); } }
  // Aussichtsplattform oben
  g.add(tb('pave',18,0.4,5.2,GEO.stairX,GEO.hillY-0.15,GEO.hillZ+2.0));
  { const r=railing(18,{ h:1.05, post:1.5, col:PAL.wood }); r.position.set(GEO.stairX,GEO.hillY+0.05,GEO.hillZ-0.55); r.traverse(o=>{ if(o.isMesh) o.material=texMat('wood'); });
    // Lücke für die Treppe: Teile ersetzen
    g.add(r); r.children.forEach(ch=>{ if(Math.abs(ch.position.x)<GEO.stairW/2+0.1 && ch.geometry.parameters.height<2) ch.visible=false; });
    const rails=r.children.filter(ch=>ch.geometry.parameters.height>2); rails.forEach(ch=>ch.visible=false);
    for(const s of [-1,1]){ const sub=railing(7.3,{ h:1.05, post:1.5 }); sub.traverse(o=>{ if(o.isMesh) o.material=texMat('wood'); }); sub.position.set(GEO.stairX+s*(GEO.stairW/2+3.75),GEO.hillY+0.05,GEO.hillZ-0.55); g.add(sub); } }
  { const b=bench(); b.position.set(GEO.stairX-5,GEO.hillY+0.05,GEO.hillZ+3.6); b.rotation.y=Math.PI; g.add(b); }
  // Promenade: Laternen, Bänke, Palmen in Kübeln, Mülleimer
  const palms=[];
  for(let x=-60;x<=60;x+=12){ if(Math.abs(x-GEO.stairX)<3) continue; const l=lamp(); l.position.set(x,promY,beachEnd+0.9); l.rotation.y=Math.PI/2; g.add(l); }
  for(const x of [-30,-18,6,22,34,-46]){ const b=bench(); b.position.set(x,promY,beachEnd+1.4); b.rotation.y=Math.PI; g.add(b); }
  for(const x of [-24,-13,18,28,40,-36,-52,52]){ const p=palm(Math.round(x*7+100),5.5+((x*13)%3+3)%3*0.6); p.position.set(x,promY,promZ1-1.6); g.add(p); palms.push(p);
    g.add(tb('stucco',1.2,0.5,1.2,x,promY+0.25,promZ1-1.6,{ color:0xd8cfc0 })); }
  for(const x of [-2,15,30]){ const b=bin(); b.position.set(x,promY,beachEnd+1.0); g.add(b); }
  // Hügel: facettiert, Gras + Felszonen
  const pos=[], col=[]; const c=new THREE.Color();
  const xs=[]; for(let x=-120;x<=120;x+=2.5) xs.push(x); for(let k=1;k<=6;k++){ xs.unshift(-120-k*k*8); xs.push(120+k*k*8); }
  const zs=[]; for(let z=promZ1-0.6;z<=GEO.hillZ+30;z+=1.6) zs.push(z); for(let k=1;k<=8;k++) zs.push(GEO.hillZ+30+k*k*6);
  for(let i=0;i<xs.length-1;i++) for(let j=0;j<zs.length-1;j++){ const q=[[xs[i],zs[j]],[xs[i+1],zs[j]],[xs[i+1],zs[j+1]],[xs[i],zs[j+1]]];
    for(const tri of [[0,2,1],[0,3,2]]){ const P=tri.map(k=>[q[k][0],hillY(q[k][0],q[k][1]),q[k][1]]); const cx=(P[0][0]+P[1][0]+P[2][0])/3, cz=(P[0][2]+P[1][2]+P[2][2])/3;
      const v1=new THREE.Vector3(P[1][0]-P[0][0],P[1][1]-P[0][1],P[1][2]-P[0][2]), v2=new THREE.Vector3(P[2][0]-P[0][0],P[2][1]-P[0][1],P[2][2]-P[0][2]); const ny=Math.abs(v1.cross(v2).normalize().y);
      const n=Math.sin(cx*0.19+cz*0.23)+Math.sin(cx*0.05-cz*0.31);
      if(ny<0.72) c.setHex(PAL.rock).multiplyScalar(0.85+R()*0.15); else c.setHex(PAL.grassHill[Math.floor((n+2)*1.3)%4]).multiplyScalar(0.92+R()*0.12);
      if(Math.abs(cx-GEO.stairX)<GEO.stairW/2+1.4 && cz<GEO.hillZ+0.5) c.setHex(PAL.rock).multiplyScalar(0.8);
      for(const p of P){ pos.push(...p); col.push(c.r,c.g,c.b); } } }
  const hg=new THREE.BufferGeometry(); hg.setAttribute('position',new THREE.Float32BufferAttribute(pos,3)); hg.setAttribute('color',new THREE.Float32BufferAttribute(col,3)); hg.computeVertexNormals();
  const hm=texMat('grass').clone(); hm.vertexColors=true; hm.flatShading=true; hm.color.set(0xffffff);
  hm.onBeforeCompile=sh=>{ sh.fragmentShader=sh.fragmentShader.replace('#include <map_fragment>','vec4 sampledDiffuseColor = texture2D( map, vMapUv ); float lumT=dot(sampledDiffuseColor.rgb,vec3(.333)); diffuseColor.rgb *= (0.6+1.0*lumT);'); };
  hm.customProgramCacheKey=()=>'hillgrass'; const hill=new THREE.Mesh(worldUV(hg,3.0),hm); hill.receiveShadow=true; hill.castShadow=true; g.add(hill);
  // Felsbrocken am Hang, Büsche, Palmen oben, Häuschen weiter hinten
  const rocks=[]; for(let i=0;i<60;i++){ const x=-90+R()*180, z=promZ1+1+R()*14; if(Math.abs(x-GEO.stairX)<4) continue; const s=0.5+R()*1.4;
    const ge=jitter(new THREE.IcosahedronGeometry(s,0).toNonIndexed(),s*0.35,i+3); ge.scale(1,0.7,1); ge.translate(x,hillY(x,z)+s*0.2,z); rocks.push(worldUV(ge,2)); }
  g.add(mesh(mergeGeometries(rocks),texMat('rock',{ flatShading:true })));
  const bush=[]; for(let i=0;i<110;i++){ const x=-110+R()*220, z=promZ1+4+R()*40; if(Math.abs(x-GEO.stairX)<4.5&&z<GEO.hillZ+6) continue; if(Math.abs(x-GEO.stairX)<10&&z>GEO.hillZ-1&&z<GEO.hillZ+5) continue; const s=0.5+R()*0.8;
    const ge=jitter(new THREE.IcosahedronGeometry(s,1).toNonIndexed(),s*0.3,i+50); ge.scale(1,0.75,1); ge.translate(x,hillY(x,z)+s*0.45,z); bush.push(colGeo(ge,[0x4f7a35,0x5d8a3c,0x46702f][i%3],0.9+R()*0.2)); }
  g.add(mesh(mergeGeometries(bush),vcMat()));
  for(const [x,z,s] of [[-4,GEO.hillZ+5,7],[25,GEO.hillZ+4,6.5],[3,GEO.hillZ+12,7.5],[-22,GEO.hillZ+8,6],[38,GEO.hillZ+10,7],[-40,GEO.hillZ+6,6.8],[18,GEO.hillZ+14,6]]){ const p=palm(Math.round(x*11+z),s); p.position.set(x,hillY(x,z),z); g.add(p); palms.push(p); }
  // Häuser auf dem Hügel (Silhouette)
  const hcols=[0xf3eee4,0xf0d9b8,0xe8c8c0,0xd8e4e8,0xf5e6c8];
  for(let i=0;i<16;i++){ const x=-110+i*14+R()*6; if(Math.abs(x-GEO.stairX)<12) continue; const z=GEO.hillZ+18+R()*22; const y=hillY(x,z); const w=6+R()*4, d=6+R()*3, h=4+R()*4;
    g.add(tb('stucco',w,h+2,d,x,y+h/2-1,z,{ color:hcols[i%5] })); const roof=mesh(new THREE.ConeGeometry(Math.max(w,d)*0.75,2.2,4),stdMat([0xb8543a,0x9a4a35,0x6b6f78][i%3]),x,y+h+1.1,z); roof.rotation.y=Math.PI/4; roof.scale.set(w/Math.max(w,d),1,d/Math.max(w,d)); g.add(roof);
    for(let k=0;k<2;k++) g.add(mesh(new THREE.BoxGeometry(0.9,1.1,0.05),stdMat(PAL.glass,{ roughness:0.1, metalness:0.2 }),x-w/4+k*w/2,y+h*0.6,z-d/2-0.03)); }
  // Landzungen links/rechts (Felsen, rahmen die Bucht)
  for(const s of [-1,1]){ const parts=[]; for(let i=0;i<26;i++){ const z=-6-i*4.2, x=s*(78+i*1.2+R()*6); const r=6+R()*7-i*0.12; const ge=jitter(new THREE.IcosahedronGeometry(Math.max(3,r),1).toNonIndexed(),r*0.3,i*7+(s>0?3:9)); ge.scale(1.2,0.9+(26-i)*0.04,1); ge.translate(x,beachY(z)+r*0.3,z); parts.push(worldUV(ge,4)); }
    g.add(mesh(mergeGeometries(parts),texMat('rock',{ flatShading:true }))); }
  return { g, palms }; }

// ======================= Strandcafé =======================
function buildCafe(scene){ const { x, z, w, d, h } = GEO.cafe; const y=GEO.promY; const g=new THREE.Group(); scene.add(g);
  // Rückwand/Seiten, Front mit großen Fenstern + Tür (Front zeigt -z)
  g.add(tb('stucco',w,h,0.25,x,y+h/2,z+d/2-0.12), tb('stucco',0.25,h,d,x-w/2+0.12,y+h/2,z), tb('stucco',0.25,h,d,x+w/2-0.12,y+h/2,z));
  const fz=z-d/2+0.12; g.add(tb('stucco',w,0.9,0.25,x,y+0.45,fz), tb('stucco',w,0.6,0.25,x,y+h-0.3,fz));
  for(const px of [-w/2+0.2,-1.2,0.2,w/2-0.2]) g.add(tb('planks',0.3,h-1.5,0.3,x+px,y+0.9+(h-1.5)/2,fz,{ color:0xffffff }));
  const gl=new THREE.MeshStandardMaterial({ color:0x18303c, emissive:PAL.glassLit, emissiveIntensity:0.08, roughness:0.08, metalness:0.6, envMapIntensity:1.2 });
  for(const [a,b] of [[-w/2+0.35,-1.35],[0.35,w/2-0.35]]){ const p=mesh(new THREE.PlaneGeometry(b-a,h-1.5),gl,x+(a+b)/2,y+0.9+(h-1.5)/2,fz-0.02); p.rotation.y=Math.PI; g.add(p); }
  const door=tb('planks',1.3,2.3,0.08,0,1.15,0,{ color:0xffffff }); door.position.set(x-0.55,y,fz); g.add(door);
  g.add(tb('stucco',w+0.4,0.25,d+0.4,x,y+h+0.12,z,{ color:0xe8e0d0 }));   // Dach
  // Markise rot/weiß gestreift
  const aw=canvasTex(512,64,(c,W,H)=>{ for(let i=0;i<16;i++){ c.fillStyle=i%2?'#f5efe2':'#d8402f'; c.fillRect(i*W/16,0,W/16,H); } });
  const am=new THREE.MeshStandardMaterial({ map:aw, roughness:0.85, side:THREE.DoubleSide, envMapIntensity:LIGHT.env });
  const awn=mesh(new THREE.PlaneGeometry(w+0.4,2.0),am,x,y+h-0.55,fz-0.9); awn.rotation.x=-Math.PI/2+0.45; g.add(awn);
  const vg=canvasTex(512,40,(c,W,H)=>{ for(let i=0;i<16;i++){ c.fillStyle=i%2?'#f5efe2':'#d8402f'; c.beginPath(); c.moveTo(i*W/16,0); c.lineTo((i+1)*W/16,0); c.lineTo((i+1)*W/16,H*0.5); c.quadraticCurveTo((i+0.5)*W/16,H,i*W/16,H*0.5); c.fill(); } });
  const val=mesh(new THREE.PlaneGeometry(w+0.4,0.32),new THREE.MeshStandardMaterial({ map:vg, transparent:true, alphaTest:0.5, side:THREE.DoubleSide, roughness:0.85 }),x,y+h-1.12,fz-1.72); val.rotation.y=Math.PI; g.add(val);
  // Schild
  const sign=canvasTex(1024,200,(c,W,H)=>{ c.fillStyle='#1e5a7a'; c.fillRect(0,0,W,H); c.strokeStyle='#f5efe2'; c.lineWidth=10; c.strokeRect(14,14,W-28,H-28);
    c.fillStyle='#f5efe2'; c.font='bold 118px "DejaVu Sans",sans-serif'; c.textAlign='center'; c.textBaseline='middle'; c.fillText('STRANDCAFÉ',W/2,H/2+6); });
  const sg=mesh(new THREE.PlaneGeometry(4.6,0.9),new THREE.MeshStandardMaterial({ map:sign, roughness:0.6 }),x,y+h+0.75,fz-0.05); sg.rotation.y=Math.PI; g.add(sg); g.add(tb('planks',4.8,1.0,0.1,x,y+h+0.75,fz+0.03,{ color:0xffffff }));
  // Eis-Aufsteller
  const ice=canvasTex(256,384,(c,W,H)=>{ c.fillStyle='#fff6e6'; c.fillRect(0,0,W,H); c.fillStyle='#d8402f'; c.font='bold 54px "DejaVu Sans",sans-serif'; c.textAlign='center'; c.fillText('EIS',W/2,70);
    c.fillStyle='#e0a860'; c.beginPath(); c.moveTo(W/2-46,200); c.lineTo(W/2+46,200); c.lineTo(W/2,340); c.fill(); for(const [cx,cy,col] of [[W/2-28,180,'#ff8fb8'],[W/2+28,180,'#8fd0ff'],[W/2,140,'#fff1a0']]){ c.fillStyle=col; c.beginPath(); c.arc(cx,cy,42,0,7); c.fill(); } });
  const board=new THREE.Group(); for(const s of [-1,1]){ const p=mesh(new THREE.PlaneGeometry(0.6,0.9),new THREE.MeshStandardMaterial({ map:ice, roughness:0.7, side:THREE.DoubleSide }),0,0.5,s*0.12); p.rotation.x=s*0.25; p.rotation.y=s>0?0:Math.PI; board.add(p); }
  board.position.set(x+w/2+0.6,y,fz-1.2); board.rotation.y=Math.PI+0.3; g.add(board);
  // Tische mit Stühlen und kleinen Schirmen
  const tables=[];
  for(const [tx,tz] of [[-2.6,-2.6],[0.2,-3.0],[2.8,-2.5]]){ const t=new THREE.Group(); t.add(mesh(new THREE.CylinderGeometry(0.45,0.45,0.05,14),texMat('wood'),0,0.75,0)); t.add(mesh(new THREE.CylinderGeometry(0.04,0.04,0.75,6),texMat('metalDark'),0,0.37,0));
    t.add(mesh(new THREE.CylinderGeometry(0.25,0.3,0.04,10),texMat('metalDark'),0,0.02,0));
    for(const a of [0,Math.PI]){ const ch=new THREE.Group(); ch.add(tb('wood',0.42,0.04,0.42,0,0.45,0)); ch.add(tb('wood',0.42,0.4,0.04,0,0.68,0.2)); for(const [lx,lz] of [[-0.18,-0.18],[0.18,-0.18],[-0.18,0.18],[0.18,0.18]]) ch.add(tb('metalDark',0.03,0.45,0.03,lx,0.22,lz));
      ch.position.set(Math.sin(a)*0.7,0,Math.cos(a)*0.7); ch.rotation.y=a; t.add(ch); }
    t.position.set(x+tx,y,z+tz-d/2); shadowAll(t); g.add(t); tables.push(t); }
  shadowAll(g); return { g, tables }; }

// ======================= Strand-Requisiten =======================
export function makeUmbrella(cols,seed=1){ const g=new THREE.Group(); const R=rnd(seed);
  g.add(mesh(new THREE.CylinderGeometry(0.025,0.025,2.4,6),stdMat(0xe8e4dc,{ flatShading:false, roughness:0.5 }),0,1.2,0));
  const N=8, r=1.25, hgt=0.42; const pos=[], col=[]; const c=new THREE.Color();
  for(let i=0;i<N;i++){ const a0=i/N*Math.PI*2, a1=(i+1)/N*Math.PI*2; c.setHex(cols[i%2]); const tip=[0,2.35+hgt,0], p0=[Math.cos(a0)*r,2.35,Math.sin(a0)*r], p1=[Math.cos(a1)*r,2.35,Math.sin(a1)*r];
    const mid=[(p0[0]+p1[0])/2*0.92,2.35+hgt*0.05,(p0[2]+p1[2])/2*0.92]; pos.push(...tip,...p1,...p0); for(let k=0;k<3;k++) col.push(c.r,c.g,c.b); pos.push(...p0,...p1,...mid); for(let k=0;k<3;k++) col.push(c.r*0.9,c.g*0.9,c.b*0.9); }
  const geo=new THREE.BufferGeometry(); geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3)); geo.setAttribute('color',new THREE.Float32BufferAttribute(col,3)); geo.computeVertexNormals();
  const cm=texMat('fabric').clone(); cm.vertexColors=true; cm.color.set(0xffffff); cm.side=THREE.DoubleSide; cm.flatShading=true;
  g.add(mesh(worldUV(geo,0.6),cm)); g.add(mesh(new THREE.SphereGeometry(0.05,6,4),stdMat(0xe8e4dc),0,2.35+hgt+0.03,0)); return g; }
export function makeLounger(){ const g=new THREE.Group(); const fr=stdMat(PAL.lounger,{ roughness:0.5 });
  for(const s of [-1,1]){ g.add(mesh(new THREE.BoxGeometry(0.05,0.05,1.9),fr,s*0.3,0.3,0)); for(const zz of [-0.85,0.85]) g.add(mesh(new THREE.BoxGeometry(0.05,0.3,0.05),fr,s*0.3,0.15,zz)); }
  const seat=tb('fabric',0.58,0.04,1.3,0,0.33,0.3,{ color:PAL.loungerFab }); g.add(seat);
  const back=tb('fabric',0.58,0.04,0.8,0,0,0,{ color:PAL.loungerFab }); back.geometry.translate(0,0,-0.4); back.position.set(0,0.33,-0.35); back.rotation.x=-0.75; g.add(back);
  shadowAll(g); return g; }
function towel(col,seed){ const R=rnd(seed); const t=canvasTex(128,256,(c,W,H)=>{ c.fillStyle='#'+new THREE.Color(col).getHexString(); c.fillRect(0,0,W,H); c.fillStyle='rgba(255,255,255,0.85)'; for(let i=0;i<4;i++) c.fillRect(0,H*0.15+i*H*0.22,W,H*0.06); });
  const m=mesh(new THREE.BoxGeometry(0.9,0.02,1.8),new THREE.MeshStandardMaterial({ map:t, roughness:0.95 })); m.castShadow=false; return m; }
export function makeUnicorn(){ const g=new THREE.Group(); const wm=stdMat(PAL.unicorn,{ roughness:0.35, flatShading:true, envMapIntensity:0.6 });
  const ring=mesh(new THREE.TorusGeometry(0.42,0.17,8,16),wm); ring.rotation.x=Math.PI/2; g.add(ring);
  // Hals + Kopf vorne (Blickrichtung -z lokal)
  const neck=mesh(new THREE.CylinderGeometry(0.09,0.13,0.6,8),wm,0,0.35,-0.5); neck.rotation.x=-0.35; g.add(neck);
  const head=mesh(new THREE.SphereGeometry(0.14,10,8),wm,0,0.66,-0.62); head.scale.set(0.9,0.9,1.25); g.add(head);
  const snout=mesh(new THREE.SphereGeometry(0.09,8,6),wm,0,0.6,-0.79); snout.scale.set(0.9,0.8,1.1); g.add(snout);
  const horn=mesh(new THREE.ConeGeometry(0.035,0.24,8),stdMat(PAL.unicornHorn,{ roughness:0.3, metalness:0.3 }),0,0.84,-0.62); horn.rotation.x=-0.25; g.add(horn);
  for(const s of [-1,1]){ g.add(mesh(new THREE.ConeGeometry(0.04,0.1,5),wm,s*0.07,0.79,-0.55)); const eye=mesh(new THREE.SphereGeometry(0.022,6,4),stdMat(0x111111),s*0.1,0.69,-0.71); g.add(eye); }
  PAL.mane.forEach((cc,i)=>{ const mm=mesh(new THREE.SphereGeometry(0.06,6,5),stdMat(cc,{ roughness:0.5 }),0,0.74-i*0.1,-0.5+i*0.06); mm.scale.set(0.7,1,1.3); g.add(mm); });
  // Schweif hinten
  PAL.mane.forEach((cc,i)=>{ const mm=mesh(new THREE.SphereGeometry(0.06,6,5),stdMat(cc,{ roughness:0.5 }),(i-1.5)*0.05,0.12+i*0.02,0.62+i*0.03); mm.scale.set(0.6,0.8,1.6); g.add(mm); });
  return g; }
export function makeShovel(){ const g=new THREE.Group(); // Spaten: Holzstiel + Metallblatt, liegt entlang z
  g.add(mesh(new THREE.CylinderGeometry(0.02,0.022,1.05,7),texMat('wood'),0,0.52,0));
  const grip=mesh(new THREE.BoxGeometry(0.16,0.04,0.04),texMat('wood'),0,1.06,0); g.add(grip);
  const bl=mesh(new THREE.BoxGeometry(0.2,0.28,0.02),texMat('paint',{ color:0x8a9096 }),0,-0.1,0); g.add(bl); const tip=mesh(new THREE.ConeGeometry(0.1,0.08,4),bl.material,0,-0.27,0); tip.rotation.y=Math.PI/4; tip.rotation.z=Math.PI; tip.scale.set(1,1,0.15); g.add(tip);
  shadowAll(g); return g; }
export function makePlank(){ const g=new THREE.Group(); // zwei Hälften (für das Durchbrechen), Bruch in der Mitte
  const L=2.6, W=1.4, T=0.07; const halves=[];
  for(const s of [-1,1]){ const h=new THREE.Group(); const b=tb('woodOld',L/2,T,W,s*L/4,0,0); h.add(b);
    for(let k=0;k<3;k++) h.add(tb('woodOld',0.03,T+0.004,W*0.98,s*(0.2+k*0.38),0.002,0,{ color:0x6a5a46 }));
    // gezackte Bruchkante
    for(let k=0;k<5;k++){ const sp=tb('woodOld',0.12,T,W/5,s*(0.03),0,-W/2+W/10+k*W/5); sp.rotation.y=(k%2?0.3:-0.3); h.add(sp); }
    g.add(h); halves.push(h); }
  g.userData.halves=halves; shadowAll(g); return g; }
function ball(){ const t=canvasTex(256,128,(c,W,H)=>{ const cols=['#e0483a','#f5efe2','#2f7fa8','#f5efe2','#f2b53a','#f5efe2']; cols.forEach((cc,i)=>{ c.fillStyle=cc; c.fillRect(i*W/6,0,W/6,H); }); });
  return mesh(new THREE.SphereGeometry(0.2,12,8),new THREE.MeshStandardMaterial({ map:t, roughness:0.4 })); }
function sandcastle(){ const g=new THREE.Group(); const m=texMat('sand',{ color:0xe6cd9e, flatShading:true });
  g.add(mesh(new THREE.CylinderGeometry(0.4,0.48,0.3,8),m,0,0.15,0)); g.add(mesh(new THREE.CylinderGeometry(0.22,0.26,0.3,8),m,0,0.45,0));
  for(const [x,z] of [[-0.35,-0.3],[0.35,-0.3],[0,0.4]]){ g.add(mesh(new THREE.CylinderGeometry(0.11,0.13,0.4,6),m,x,0.2,z)); g.add(mesh(new THREE.ConeGeometry(0.12,0.16,6),m,x,0.48,z)); }
  g.add(mesh(new THREE.CylinderGeometry(0.008,0.008,0.4,4),stdMat(0x5a4632),0,0.8,0)); const fl=mesh(new THREE.PlaneGeometry(0.16,0.1),stdMat(0xe0483a,{ side:THREE.DoubleSide }),0.08,0.94,0); g.add(fl); return g; }
function cooler(){ const g=new THREE.Group(); g.add(tb('plastic',0.55,0.36,0.36,0,0.18,0,{ color:0x2f7fa8 })); g.add(tb('plastic',0.57,0.07,0.38,0,0.39,0,{ color:0xf3f1ea })); return g; }
function lifeguard(){ const g=new THREE.Group(); for(const [x,z] of [[-0.6,-0.6],[0.6,-0.6],[-0.6,0.6],[0.6,0.6]]){ const l=tb('wood',0.1,2.2,0.1,x,1.1,z,{ color:0xf3f1ea }); g.add(l); }
  g.add(tb('wood',1.4,0.08,1.4,0,2.2,0,{ color:0xf3f1ea })); g.add(tb('wood',1.4,0.6,0.06,0,2.5,0.7,{ color:0xd8402f })); for(let i=0;i<5;i++) g.add(tb('wood',0.9,0.05,0.12,0,0.35+i*0.4,-0.75-i*0.05,{ color:0xf3f1ea }));
  const roof=mesh(new THREE.ConeGeometry(1.1,0.5,4),stdMat(0xd8402f),0,3.3,0); roof.rotation.y=Math.PI/4; g.add(roof); for(const [x,z] of [[-0.6,-0.6],[0.6,-0.6],[-0.6,0.6],[0.6,0.6]]) g.add(tb('wood',0.05,1.0,0.05,x,2.7,z,{ color:0xf3f1ea }));
  shadowAll(g); return g; }
// Sirene: Mast, Lautsprecher-Trichter, Blinklicht
function buildSiren(scene){ const g=new THREE.Group(); const [x,z]=GEO.siren; g.position.set(x,GEO.promY,z); scene.add(g);
  const pm=texMat('metal',{ color:0xb9bec4 }); g.add(mesh(new THREE.CylinderGeometry(0.09,0.13,6,8),pm,0,3,0));
  g.add(mesh(new THREE.BoxGeometry(0.5,0.4,0.3),texMat('paint',{ color:0xe9e4d6 }),0,1.4,-0.15));
  const box=mesh(new THREE.CylinderGeometry(0.3,0.3,0.35,10),texMat('paint',{ color:PAL.sirenBody }),0,6.1,0); g.add(box);
  for(const a of [0,Math.PI/2,Math.PI,-Math.PI/2]){ const h=mesh(new THREE.CylinderGeometry(0.08,0.32,0.6,10,1,true),texMat('paint',{ color:0xe9e4d6, side:THREE.DoubleSide }),Math.sin(a)*0.55,5.6,Math.cos(a)*0.55); h.rotation.x=Math.PI/2; h.rotation.z=-a; h.rotation.order='YXZ'; h.rotation.set(Math.PI/2,a,0); g.add(h); }
  const lm=new THREE.MeshStandardMaterial({ color:0x550000, emissive:0xff2010, emissiveIntensity:0.2, roughness:0.3, transparent:true, opacity:0.95 });
  const dome=mesh(new THREE.SphereGeometry(0.22,12,8,0,Math.PI*2,0,Math.PI/2),lm,0,6.28,0); g.add(dome); g.add(mesh(new THREE.CylinderGeometry(0.24,0.24,0.06,12),pm,0,6.27,0));
  // rotierender Lichtkegel (Reflektor)
  const beamM=new THREE.MeshBasicMaterial({ color:0xff3020, transparent:true, opacity:0, depthWrite:false, blending:THREE.AdditiveBlending, side:THREE.DoubleSide, fog:false });
  const beam=mesh(new THREE.ConeGeometry(0.9,5,12,1,true),beamM,0,6.38,0); beam.geometry.translate(0,-2.5,0); beam.geometry.rotateX(Math.PI/2); beam.castShadow=false; beam.receiveShadow=false; const piv=new THREE.Group(); piv.position.set(0,6.38,0); beam.position.set(0,0,0); piv.add(beam); g.add(piv);
  const light=new THREE.PointLight(0xff2a10,0,18,1.6); light.position.set(0,6.4,0); g.add(light);
  const set=(t,on)=>{ const k=on? (0.5+0.5*Math.sin(t*12))>0.4?1:0.15 : 0; lm.emissiveIntensity=0.2+k*6; light.intensity=k*25; beamM.opacity=0; piv.rotation.y=t*7; };
  set(0,false); return { g, set }; }

// ======================= Meeresboden-Deko (beim Zurückweichen sichtbar) =======================
function buildSeabed(scene){ const g=new THREE.Group(); scene.add(g); const R=rnd(77);
  const rocks=[], weed=[], shells=[];
  for(let i=0;i<120;i++){ const x=-70+R()*140, z=-8-R()*55; const s=0.2+R()*0.9; const ge=jitter(new THREE.IcosahedronGeometry(s,0).toNonIndexed(),s*0.4,i); ge.scale(1,0.6,1); ge.translate(x,beachY(z)+s*0.15,z); rocks.push(worldUV(ge,2)); }
  for(let i=0;i<160;i++){ const x=-70+R()*140, z=-6-R()*55; const y=beachY(z); for(let k=0;k<3;k++){ const a=R()*6.28; const l=0.3+R()*0.5; const ge=new THREE.ConeGeometry(0.05,l,3); ge.rotateZ(Math.cos(a)*1.2); ge.rotateX(Math.sin(a)*1.2); ge.translate(x+Math.cos(a)*0.1,y+0.05,z+Math.sin(a)*0.1); weed.push(colGeo(ge,k%2?PAL.weed:PAL.weedDark,0.9+R()*0.2)); } }
  for(let i=0;i<90;i++){ const x=-50+R()*100, z=-3-R()*45; const ge=new THREE.SphereGeometry(0.06+R()*0.05,6,3,0,Math.PI*2,0,Math.PI/2); ge.scale(1,0.5,1.2); ge.rotateY(R()*6); ge.translate(x,beachY(z)+0.01,z); shells.push(colGeo(ge,[PAL.shell,0xf2c9b0,0xe8dcc0][i%3])); }
  // Seesterne
  const stars=[]; for(let i=0;i<24;i++){ const x=-30+R()*60, z=-8-R()*35; const sh=new THREE.Shape(); for(let k=0;k<10;k++){ const a=k/10*Math.PI*2, r=k%2?0.06:0.17; k?sh.lineTo(Math.cos(a)*r,Math.sin(a)*r):sh.moveTo(Math.cos(a)*r,Math.sin(a)*r); }
    const ge=new THREE.ExtrudeGeometry(sh,{ depth:0.03, bevelEnabled:false }); ge.rotateX(-Math.PI/2); ge.rotateY(R()*6); ge.translate(x,beachY(z)+0.02,z); stars.push(colGeo(ge,[PAL.starfish,0xd8402f,0xf2b53a][i%3])); }
  g.add(mesh(mergeGeometries(rocks),texMat('rock',{ flatShading:true, color:0x8a8478 })), mesh(mergeGeometries(weed),vcMat({ side:THREE.DoubleSide })), mesh(mergeGeometries(shells),vcMat()), mesh(mergeGeometries(stars),vcMat()));
  // zappelnder Fisch (Humor)
  const fish=new THREE.Group(); const fm=stdMat(PAL.fish,{ roughness:0.35, envMapIntensity:0.7 }); const body=mesh(new THREE.SphereGeometry(0.2,10,6),fm); body.scale.set(0.5,1,1.6); fish.add(body);
  const tail=mesh(new THREE.ConeGeometry(0.14,0.2,4),fm,0,0,0.38); tail.rotation.x=Math.PI/2; tail.scale.set(0.3,1,1); fish.add(tail); for(const s of [-1,1]) fish.add(mesh(new THREE.SphereGeometry(0.03,6,4),stdMat(0x111111),s*0.09,0.05,-0.18));
  fish.userData.tail=tail; g.add(fish); return { g, fish }; }

// ======================= Aufbau =======================
export async function buildWorld(scene){
  scene.fog=new THREE.Fog(FOG.color,FOG.near,FOG.far);
  const sky=buildSky(scene), lights=buildLights(scene);
  const beach=buildBeach(scene), sea=buildSea(scene), wave=buildWave(scene,sea);
  const coast=buildCoast(scene), cafe=buildCafe(scene), siren=buildSiren(scene), seabed=buildSeabed(scene);
  const R=rnd(5); const floaters=[];
  const reg=(o,kind)=>{ o.userData.base={ p:o.position.clone(), r:o.rotation.clone() }; o.userData.kind=kind; o.userData.seed=R(); floaters.push(o); return o; };
  // Schirme, Liegen, Handtücher (Kamera-Freiräume um die Heldenposition)
  const [hx,hz]=GEO.hero; const free=(x,z,r)=>Math.hypot(x-hx,z-hz)<r || Math.abs(x-GEO.stairX)<3;
  const ums=[]; let n=0;
  for(let i=0;i<70&&n<22;i++){ const x=-46+R()*92, z=1.5+R()*9; if(free(x,z,4.2)) continue; if(ums.some(u=>Math.hypot(u.position.x-x,u.position.z-z)<4.2)) continue;
    const u=makeUmbrella(PAL.umbrella[n%4],n); u.position.set(x,beachY(z)-0.25,z); u.rotation.set((R()-0.5)*0.12,R()*6,(R()-0.5)*0.12); scene.add(u); ums.push(u); reg(u,'umbrella');
    if(R()<0.75){ const l=makeLounger(); l.position.set(x+1.0,beachY(z+0.4),z+0.4); l.rotation.y=Math.PI+(R()-0.5)*0.4; scene.add(l); reg(l,'lounger'); }
    if(R()<0.6){ const t=towel(PAL.towel[n%5],n); t.position.set(x-1.0,beachY(z)+0.02,z+0.3); t.rotation.y=(R()-0.5)*0.5; scene.add(t); reg(t,'towel'); }
    n++; }
  const props={};
  props.unicorn=makeUnicorn(); props.unicorn.scale.setScalar(0.72); props.unicorn.position.set(GEO.unicorn[0],beachY(GEO.unicorn[1])+0.17,GEO.unicorn[1]); props.unicorn.rotation.y=0.6; scene.add(props.unicorn); shadowAll(props.unicorn);
  props.shovel=makeShovel(); props.shovel.position.set(GEO.shovel[0],beachY(GEO.shovel[1])+0.03,GEO.shovel[1]); props.shovel.rotation.set(Math.PI/2,0,0.5); scene.add(props.shovel);
  props.plank=makePlank(); props.plank.position.set(GEO.plank[0],beachY(GEO.plank[1])+0.04,GEO.plank[1]); props.plank.rotation.y=0.25; scene.add(props.plank);
  props.ball=ball(); props.ball.position.set(-3.5,beachY(6)+0.2,6); scene.add(props.ball); reg(props.ball,'ball');
  const sc=sandcastle(); sc.position.set(4.2,beachY(4.5),4.5); scene.add(sc); shadowAll(sc);
  const co=cooler(); co.position.set(-6,beachY(5),5); scene.add(co); shadowAll(co); reg(co,'cooler');
  const lg=lifeguard(); lg.position.set(22,beachY(5),5); lg.rotation.y=Math.PI; scene.add(lg);
  for(const t of cafe.tables) reg(t,'table');
  for(const o of Object.values(props)) shadowAll(o);
  const fx=buildFX(scene);
  // Möwen (Mikro-Bewegung am Himmel): flache V-Flügel, kreisen über dem Strand
  const gm=stdMat(0xf4f2ee,{ roughness:0.7, side:THREE.DoubleSide }); const gulls=[];
  for(let i=0;i<9;i++){ const g=new THREE.Group(); const body=mesh(new THREE.SphereGeometry(0.12,6,4),gm); body.scale.set(0.6,0.6,1.8); g.add(body);
    const wings=[]; for(const s of [-1,1]){ const wg=new THREE.Group(); const pl=mesh(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(0,0,-0.12),new THREE.Vector3(s*0.75,0,0.05),new THREE.Vector3(0,0,0.15)]),gm); pl.geometry.computeVertexNormals(); wg.add(pl);
      const tip=mesh(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(s*0.7,0,-0.02),new THREE.Vector3(s*1.25,0,0.1),new THREE.Vector3(s*0.7,0,0.1)]),stdMat(0x2a2a2a,{ side:THREE.DoubleSide })); wg.add(tip); g.add(wg); wings.push(wg); }
    g.userData={ wings, r:8+R()*14, c:[-20+R()*40,9+R()*8,-6+R()*14], ph:R()*6.28, sp:0.25+R()*0.2, fl:R()*6 }; g.scale.setScalar(0.9+R()*0.4); scene.add(g); gulls.push(g); }
  const birds=(t)=>{ for(const g of gulls){ const u=g.userData; const a=u.ph+t*u.sp; g.position.set(u.c[0]+Math.cos(a)*u.r,u.c[1]+Math.sin(t*0.7+u.ph)*0.8,u.c[2]+Math.sin(a)*u.r*0.6);
      g.rotation.set(0,-a,0.25); const f=Math.sin(t*7+u.fl)*0.5; u.wings[0].rotation.z=f; u.wings[1].rotation.z=-f; } };
  const W={ sky, lights, beach, sea, wave, coast, cafe, siren, seabed, props, floaters, fx, umbrellas:ums, birds };
  return W; }
