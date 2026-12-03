import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { PAL, LIGHT, FOG, ST, HOUSE } from './art.js';
import { tbox, texMat, worldUV } from './tex.js';
import { buildFX } from './fx.js';

// ---------------- Koordinaten (Meter) ----------------
// Straße entlang x (Mitte z=0). +z-Seite: Haus der Hauptfigur bei x=0 (Front zur Straße bei z=9.5).
// -z-Seite: gegenüberliegende Häuser; der Tornado kommt von -z über diese Häuser auf die Hauptfigur zu.
// Auto der Nachbarn parkt bei x=-9 auf der +z-Fahrbahnseite, Fahrtrichtung -x.
export const SPOT = { hero:[0.6,5.6], bike:[2.7,6.4], car:[-9,1.75], tree:[-46,-9] };
const rnd=(s=>()=>{ s=(s*16807)%2147483647; return s/2147483647; });
const FONT='"DejaVu Sans","Arial",sans-serif';
export function canvasTex(w,h,draw){ const c=document.createElement('canvas'); c.width=w; c.height=h; const x=c.getContext('2d'); draw(x,w,h);
  const t=new THREE.CanvasTexture(c); t.colorSpace=THREE.SRGBColorSpace; t.anisotropy=8; t.userData.canvas=c; return t; }
const shadowAll=o=>{ o.traverse(m=>{ if(m.isMesh){ m.castShadow=true; m.receiveShadow=true; } }); return o; };
function mesh(geo,mat,x=0,y=0,z=0){ const m=new THREE.Mesh(geo,mat); m.position.set(x,y,z); m.castShadow=m.receiveShadow=true; return m; }
function stdMat(color,o={}){ return new THREE.MeshStandardMaterial({ color, roughness:0.7, metalness:0, envMapIntensity:LIGHT.env, ...o }); }
function tb(key,w,h,d,x,y,z,extra){ return tbox(key,w,h,d,x,y,z,extra); }
function colGeo(geo,hex,shade=1){ const g=geo.index?geo.toNonIndexed():geo; const c=new THREE.Color(hex).multiplyScalar(shade); const a=new Float32Array(g.attributes.position.count*3);
  for(let i=0;i<a.length;i+=3){ a[i]=c.r; a[i+1]=c.g; a[i+2]=c.b; } g.setAttribute('color',new THREE.BufferAttribute(a,3)); if(g.attributes.uv) g.deleteAttribute('uv'); return g; }
function jitter(geo,amt,seed){ const R=rnd(seed); const p=geo.attributes.position; const map=new Map();
  for(let i=0;i<p.count;i++){ const k=`${p.getX(i).toFixed(3)},${p.getY(i).toFixed(3)},${p.getZ(i).toFixed(3)}`; if(!map.has(k)) map.set(k,[(R()-0.5)*amt,(R()-0.5)*amt,(R()-0.5)*amt]); const d=map.get(k); p.setXYZ(i,p.getX(i)+d[0],p.getY(i)+d[1],p.getZ(i)+d[2]); }
  geo.computeVertexNormals(); return geo; }
export const leafMat=()=>new THREE.MeshStandardMaterial({ vertexColors:true, flatShading:true, roughness:0.9, envMapIntensity:LIGHT.env });

// ======================= Himmel (Gewitter, warmer Horizontstreifen) =======================
function buildSky(scene){
  const mat=new THREE.ShaderMaterial({ side:THREE.BackSide, depthWrite:false, fog:false,
    uniforms:{ top:{value:new THREE.Color(PAL.skyTop)}, mid:{value:new THREE.Color(PAL.skyMid)}, hor:{value:new THREE.Color(PAL.skyHor)},
      sun:{value:new THREE.Vector3(...LIGHT.sunDir).normalize()}, uT:{value:0}, uDark:{value:1} },
    vertexShader:`varying vec3 vD; void main(){ vD=normalize(position); vec4 p=modelViewMatrix*vec4(position,1.); gl_Position=projectionMatrix*p; gl_Position.z=gl_Position.w; }`,
    fragmentShader:`uniform vec3 top,mid,hor,sun; uniform float uT,uDark; varying vec3 vD;
      float h2(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
      float n2(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y); }
      float fbm(vec2 p){ float s=0.,a=.5; for(int i=0;i<5;i++){ s+=a*n2(p); p*=2.03; a*=.5; } return s; }
      void main(){ float h=clamp(vD.y,0.,1.); float s=max(dot(normalize(vec3(vD.x,0.,vD.z)),normalize(vec3(sun.x,0.,sun.z))),0.);
        // Wolkendecke: Projektion auf Ebene, langsam ziehend
        vec2 cp=vD.xz/(vD.y+0.08)*1.4+vec2(uT*0.05,uT*0.02); float c=fbm(cp); float c2=fbm(cp*2.3+3.1);
        vec3 deck=mix(top*0.75,mid,smoothstep(0.35,0.75,c)); deck=mix(deck,top*0.55,smoothstep(0.55,0.8,c2)*0.6);
        // heller Streifen unter der Wolkenkante am Horizont (Sonnenseite stärker)
        float band=1.-smoothstep(0.015,0.16+0.08*s,h); vec3 horC=mix(mid*1.1,hor,0.35+0.65*pow(s,2.));
        vec3 col=mix(deck,horC,band);
        // Wolkenkante vom Licht angestrahlt
        col+=vec3(1.,0.62,0.32)*pow(s,6.)*smoothstep(0.02,0.1,h)*(1.-smoothstep(0.1,0.24,h))*0.35*c;
        col+=vec3(1.,0.75,0.45)*pow(s,40.)*band*0.9;
        // Verdunkeln (Himmel wird dunkel): Wolkendecke dunkler, Horizontstreifen schmaler
        col=mix(mix(col,vec3(0.62,0.7,0.76)*mix(1.,0.85,h),0.55*(1.-band)),col,uDark);
        if(vD.y<0.) col=mix(mid,hor,0.25)*0.7; gl_FragColor=vec4(col,1.); }` });
  const sky=new THREE.Mesh(new THREE.SphereGeometry(900,40,20),mat); sky.renderOrder=-1; sky.frustumCulled=false; scene.add(sky); return sky; }

// ======================= Licht =======================
function buildLights(scene){
  const sun=new THREE.DirectionalLight(LIGHT.sunColor,LIGHT.sun); sun.castShadow=true; sun.shadow.mapSize.set(2048,2048);
  sun.shadow.bias=-0.0004; sun.shadow.normalBias=0.03; sun.shadow.radius=4; scene.add(sun); scene.add(sun.target);
  const hemi=new THREE.HemisphereLight(LIGHT.hemiSky,LIGHT.hemiGround,LIGHT.hemi); scene.add(hemi);
  const fill=new THREE.DirectionalLight(LIGHT.fillColor,LIGHT.fill); fill.position.set(-30,20,40); scene.add(fill);
  const rim=new THREE.DirectionalLight(LIGHT.rimColor,LIGHT.rim); rim.position.set(-20,30,30); scene.add(rim);
  const focus=(x,y,z,r=14)=>{ const d=new THREE.Vector3(...LIGHT.sunDir).normalize(); sun.position.set(x+d.x*70,y+d.y*70,z+d.z*70); sun.target.position.set(x,y,z); sun.target.updateMatrixWorld();
    const c=sun.shadow.camera; c.left=-r; c.right=r; c.top=r; c.bottom=-r; c.near=1; c.far=180; c.updateProjectionMatrix(); };
  // Stimmung 0 (noch hell) .. 1 (Sturm, dunkel)
  const mood=(k)=>{ sun.intensity=LIGHT.sun*(1.25-0.35*k); hemi.intensity=LIGHT.hemi*(1.3-0.4*k); fill.intensity=LIGHT.fill*(1.2-0.3*k); };
  focus(0,1,0); return { sun, hemi, fill, rim, focus, mood }; }

// ======================= Straße, Gehweg, Rasen =======================
function buildGround(scene){
  const g=new THREE.Group(); scene.add(g); const { X0, X1, roadW, walkW, curbH } = ST; const L=X1-X0, xm=(X0+X1)/2;
  // Fahrbahn in Stücken (lange Dreiecke vermeiden)
  for(let a=X0;a<X1;a+=40){ const r=tb('asphalt',40,0.1,roadW,a+20,-0.05,0); r.castShadow=false; g.add(r); }
  // Randlinien
  const lm=stdMat(PAL.line,{roughness:0.8}); for(const s of [-1,1]){ const l=mesh(new THREE.BoxGeometry(L,0.012,0.12),lm,xm,0.004,s*(roadW/2-0.35)); l.castShadow=false; g.add(l); }
  // Bordstein + Gehweg beidseitig
  for(const s of [-1,1]){ for(let a=X0;a<X1;a+=40){
      const c=tb('curb',40,curbH+0.06,0.22,a+20,(curbH-0.06)/2,s*(roadW/2+0.11)); g.add(c);
      const w=tb('walk',40,0.1,walkW,a+20,curbH-0.05,s*(roadW/2+0.22+walkW/2)); w.castShadow=false; g.add(w); } }
  // Rasenflächen (facettiert, Zonenfarben, Textur liefert Struktur)
  const D=140, z0=roadW/2+0.22+walkW; const geo=new THREE.PlaneGeometry(L,D,Math.floor(L/2.5),Math.floor(D/2.5)).toNonIndexed(); geo.rotateX(-Math.PI/2);
  const p=geo.attributes.position; const cols=new Float32Array(p.count*3); const R=rnd(7);
  const hgt=(x,z)=>{ const az=Math.abs(z); const far=Math.max(0,az-40)/60; return 0.12+0.04*Math.sin(x*0.7+z*1.3)+far*far*(3+2*Math.sin(x*0.05)); };
  const sides=[]; for(const s of [-1,1]){ const gg=geo.clone(); const pp=gg.attributes.position; for(let i=0;i<pp.count;i++){ const x=pp.getX(i)+xm, z=s*(z0+D/2+pp.getZ(i)*s*-1); pp.setXYZ(i,x,0,z); pp.setY(i,hgt(x,z)); }
    const cc=new Float32Array(pp.count*3); const c=new THREE.Color();
    for(let t=0;t<pp.count;t+=3){ const cx=(pp.getX(t)+pp.getX(t+1)+pp.getX(t+2))/3, cz=(pp.getZ(t)+pp.getZ(t+1)+pp.getZ(t+2))/3; const n=Math.sin(cx*0.21+cz*0.17)+Math.sin(cx*0.07-cz*0.23);
      c.setHex(PAL.lawn[Math.floor((n+2)*1.3)%4]).multiplyScalar(0.94+R()*0.1); for(let k=0;k<3;k++){ cc[(t+k)*3]=c.r; cc[(t+k)*3+1]=c.g; cc[(t+k)*3+2]=c.b; } }
    // Loch unter dem Haus der Hauptfigur (Kellertreppe muss offen bleiben)
    for(let t=0;t<pp.count;t+=3){ const cx=(pp.getX(t)+pp.getX(t+1)+pp.getX(t+2))/3, cz=(pp.getZ(t)+pp.getZ(t+1)+pp.getZ(t+2))/3;
      if(Math.abs(cx-HOUSE.x)<HOUSE.w/2-0.6 && Math.abs(cz-HOUSE.z)<HOUSE.d/2-0.6) for(let k=0;k<3;k++) pp.setXYZ(t+k,cx,-5,cz); }
    gg.setAttribute('color',new THREE.BufferAttribute(cc,3)); gg.computeVertexNormals();
    const mat=texMat('lawn').clone(); mat.vertexColors=true; mat.flatShading=true; mat.color.set(0xffffff); mat.side=THREE.DoubleSide;
    mat.onBeforeCompile=sh=>{ sh.fragmentShader=sh.fragmentShader.replace('#include <map_fragment>','vec4 sampledDiffuseColor = texture2D( map, vMapUv ); float lumT=dot(sampledDiffuseColor.rgb,vec3(.333)); diffuseColor.rgb *= (0.6+1.1*lumT);'); };
    mat.customProgramCacheKey=()=>'lawn';
    const m=new THREE.Mesh(worldUV(gg,3.0),mat); m.receiveShadow=true; g.add(m); sides.push(m); }
  return { g, hgt }; }

// ======================= Häuser =======================
function gableGeo(w,d,rise,over=0.45){ // Satteldach: First entlang x
  const hw=d/2+over, sh=new THREE.Shape(); sh.moveTo(-hw,0); sh.lineTo(0,rise); sh.lineTo(hw,0); sh.lineTo(-hw,0);
  return sh; }
function roofPlanes(w,d,rise,mat,over=0.45){ const g=new THREE.Group(); const hd=d/2, hw=hd+over; const drop=rise*over/hd; const len=Math.hypot(hw,rise+drop)+0.06; const ang=Math.atan2(rise,hd);
  for(const s of [-1,1]){ const p=new THREE.Mesh(worldUV(new THREE.BoxGeometry(w+2*over,0.16,len),mat.userData.tile),mat);
    p.position.set(0,(rise-drop)/2+0.1,s*hw/2); p.rotation.x=s*ang; p.castShadow=p.receiveShadow=true; g.add(p); }
  return g; }
function windowMesh(w,h,lit=false){ const g=new THREE.Group(); const fr=texMat('wood',{ color:PAL.trim, flatShading:true });
  const gl=new THREE.MeshStandardMaterial({ color:lit?0x332211:PAL.glass, emissive:lit?PAL.glassLit:0x000000, emissiveIntensity:lit?0.9:0, roughness:0.08, metalness:0.2, envMapIntensity:0.9 });
  const pane=new THREE.Mesh(new THREE.PlaneGeometry(w,h),gl); pane.position.z=0.02; g.add(pane);
  const t=0.07; g.add(tb('wood',w+0.1,t,0.07,0,h/2,0.04,{ color:PAL.trim }),tb('wood',w+0.1,t,0.07,0,-h/2,0.04,{ color:PAL.trim }),tb('wood',t,h,0.07,-w/2,0,0.04,{ color:PAL.trim }),tb('wood',t,h,0.07,w/2,0,0.04,{ color:PAL.trim }),tb('wood',0.05,h,0.06,0,0,0.04,{ color:PAL.trim }));
  g.add(tb('facade',w+0.24,0.06,0.16,0,-h/2-0.06,0.08,{ color:0xe8e4dc })); // Fensterbank
  return g; }
// generisches Haus: Front zeigt nach -z (lokal), Mitte bei (0,0,0) Boden
function makeHouse(o){ const { w=9, d=8, wallH=3.0, rise=2.6, wall=PAL.wallA, roof=PAL.roofA, brick=false, door=PAL.door, seed=1, doorX=1.6, lit=0.3, garage=false } = o; const R=rnd(seed);
  const g=new THREE.Group(); const body=new THREE.Group(); g.add(body);
  const wm=brick? 'brick':'plaster'; const ex={ color:brick?0xffffff:wall };
  // Sockel
  for(const [pw,pd,px,pz] of [[w+0.12,0.3,0,-d/2+0.09],[w+0.12,0.3,0,d/2-0.09],[0.3,d,-w/2+0.09,0],[0.3,d,w/2-0.09,0]]) body.add(tb('facade',pw,0.32,pd,px,0.16,pz,{ color:PAL.plinth }));
  if(!o.hollow) body.add(tb('plaster',w-0.4,0.3,d-0.4,0,0.15,0,{ color:0xb8b0a4 }));
  // Wände (Front mit Türöffnung)
  const dw=1.1, dh=2.15, y0=0.3;
  const fl=(doorX-dw/2)-(-w/2), fr=w/2-(doorX+dw/2);
  body.add(tb(wm,fl,wallH,0.24,-w/2+fl/2,y0+wallH/2,-d/2+0.12,ex), tb(wm,fr,wallH,0.24,w/2-fr/2,y0+wallH/2,-d/2+0.12,ex), tb(wm,dw,wallH-dh,0.24,doorX,y0+dh+(wallH-dh)/2,-d/2+0.12,ex));
  body.add(tb(wm,w,wallH,0.24,0,y0+wallH/2,d/2-0.12,ex), tb(wm,0.24,wallH,d-0.48,-w/2+0.12,y0+wallH/2,0,ex), tb(wm,0.24,wallH,d-0.48,w/2-0.12,y0+wallH/2,0,ex));
  // Giebeldreiecke
  const gs=gableGeo(w,d,rise,0); const gg=new THREE.ExtrudeGeometry(gs,{depth:0.24,bevelEnabled:false}); gg.translate(0,0,-0.12); gg.rotateY(Math.PI/2);
  for(const s of [-1,1]){ const m=new THREE.Mesh(worldUV(gg.clone(),2.2),texMat(wm,ex)); m.position.set(s*(w/2-0.12),y0+wallH,0); m.castShadow=m.receiveShadow=true; body.add(m); }
  // Decke/Dachboden-Boden (verhindert Durchblick)
  body.add(tb('plaster',w-0.3,0.12,d-0.3,0,y0+wallH-0.06,0,{ color:0xd8d2c8 }));
  // Dach
  const rf=roofPlanes(w,d,rise,texMat('roof',{ color:roof })); rf.position.y=y0+wallH; rf.userData.y0=rf.position.y; g.add(rf);
  const ridge=tb('roof',w+0.9,0.18,0.3,0,0,0,{ color:new THREE.Color(roof).multiplyScalar(0.8) }); rf.add(ridge); ridge.position.set(0,rise+0.1,0);
  // Schornstein
  const ch=tb('brick',0.6,1.6,0.6,0,0,0,{}); rf.add(ch); ch.position.set(-w*0.25,rise*0.75,d*0.12);
  // Fenster vorne (2 unten), Seiten
  const wins=[]; const wx=[-w/2+1.4, doorX-2.1>-w/2+2.6? doorX-2.0 : null, w/2-1.2].filter(v=>v!==null&&Math.abs(v-doorX)>1.2);
  for(const x of wx){ const wi=windowMesh(1.2,1.3,R()<lit); wi.position.set(x,y0+1.65,-d/2-0.005); wi.rotation.y=Math.PI; body.add(wi); wins.push(wi); }
  for(const s of [-1,1]) for(const z of [-d*0.22,d*0.22]){ const wi=windowMesh(1.0,1.2,R()<lit*0.6); wi.position.set(s*(w/2+0.005),y0+1.65,z); wi.rotation.y=s*Math.PI/2; body.add(wi); }
  for(const x of [-w*0.28,w*0.28]){ const wi=windowMesh(1.2,1.3,R()<lit*0.5); wi.position.set(x,y0+1.65,d/2+0.005); body.add(wi); }
  // Giebelfenster
  for(const s of [-1,1]){ const wi=windowMesh(0.7,0.8,false); wi.position.set(s*(w/2+0.005),y0+wallH+0.9,0); wi.rotation.y=s*Math.PI/2; body.add(wi); }
  // Haustür + Rahmen + Vordach + Stufe
  const dg=new THREE.Group(); dg.position.set(doorX-dw/2+0.04,y0,-d/2+0.2); body.add(dg);
  const leaf=tb('woodDark',dw-0.08,dh-0.04,0.06,(dw-0.08)/2,dh/2,0,{ color:door }); dg.add(leaf);
  const knob=mesh(new THREE.SphereGeometry(0.035,8,6),stdMat(PAL.chrome,{metalness:0.9,roughness:0.3}),dw-0.2,1.0,-0.05); dg.add(knob);
  body.add(tb('wood',dw+0.2,0.1,0.1,doorX,y0+dh+0.05,-d/2-0.02,{ color:PAL.trim }),tb('wood',0.1,dh,0.1,doorX-dw/2-0.05,y0+dh/2,-d/2-0.02,{ color:PAL.trim }),tb('wood',0.1,dh,0.1,doorX+dw/2+0.05,y0+dh/2,-d/2-0.02,{ color:PAL.trim }));
  body.add(tb('facade',1.8,0.18,0.9,doorX,0.09,-d/2-0.45,{ color:0xbab4aa }));
  const can=tb('roof',1.7,0.1,1.0,0,0,0,{ color:roof }); can.position.set(doorX,y0+dh+0.45,-d/2-0.5); can.rotation.x=0.18; body.add(can);
  // Dachrinne
  { const drop=rise*0.45/(d/2); for(const s of [-1,1]){ const gt=mesh(new THREE.CylinderGeometry(0.06,0.06,w+0.9,8),texMat('metal',{ color:0x9aa0a6 }),0,y0+wallH-drop+0.0,s*(d/2+0.43)); gt.rotation.z=Math.PI/2; body.add(gt); } }
  // Außenlampe neben der Tür
  const lamp=mesh(new THREE.BoxGeometry(0.14,0.22,0.12),new THREE.MeshStandardMaterial({ color:0x111111, emissive:0xffcf8a, emissiveIntensity:1.4 }),doorX+dw/2+0.35,y0+1.9,-d/2-0.07); body.add(lamp);
  shadowAll(g); return { g, body, roof:rf, doorLeaf:dg, wins }; }

// ======================= Haus der Hauptfigur (mit Flur, Kellertreppe, Keller) =======================
// Welt: Haus-Mitte (HOUSE.x, HOUSE.z), Front bei z=HOUSE.z-d/2 (=9.5), Tür bei x=doorX.
export const CELLAR = { y:-2.5, x0:-4.2, x1:4.2, z0:9.95, z1:17.05, sx0:1.0, sx1:2.25, sz0:10.15, sz1:13.9, doorZ:14.15 };
function buildHeroHouse(scene){
  const H=HOUSE; const hs=makeHouse({ hollow:true, w:H.w, d:H.d, wallH:H.wallH, rise:H.ridge, wall:0xeee6d6, roof:PAL.roofA, door:PAL.doorHero, seed:11, doorX:H.doorX, lit:0.6 });
  hs.g.position.set(H.x,0,H.z); scene.add(hs.g);
  const C=CELLAR, y0=0.3, wx=(x)=>x-H.x, wz=(z)=>z-H.z;
  // --- Erdgeschoss-Boden mit Treppenöffnung (Decke des Kellers) ---
  const fl=new THREE.Group(); hs.body.add(fl);
  const slab=(x0,x1,z0,z1)=>{ const m=tb('wood',x1-x0,0.3,z1-z0,wx((x0+x1)/2),y0-0.15,wz((z0+z1)/2),{ color:0xc9a27a }); fl.add(m);
    const und=tb('concrete',x1-x0,0.02,z1-z0,wx((x0+x1)/2),y0-0.31,wz((z0+z1)/2),{ color:0xa8a29a }); fl.add(und); };
  slab(-H.w/2+0.2,C.sx0,9.6,17.4); slab(C.sx1,H.w/2-0.2,9.6,17.4); slab(C.sx0,C.sx1,C.sz1,17.4); slab(C.sx0,C.sx1,9.6,C.sz0);
  // Flur: Innenwände links/rechts des Treppenlochs bis Kopfhöhe, Decke, Garderobe, Lampe
  const inn=new THREE.Group(); hs.body.add(inn);
  inn.add(tb('plaster',0.12,H.wallH,4.6,wx(C.sx0-0.35),y0+H.wallH/2,wz(12.1),{ color:0xe8dfcf }));
  inn.add(tb('plaster',0.12,H.wallH,4.6,wx(C.sx1+0.5),y0+H.wallH/2,wz(12.1),{ color:0xe8dfcf }));
  inn.add(tb('plaster',C.sx1-C.sx0+1.0,H.wallH,0.12,wx((C.sx0+C.sx1)/2+0.07),y0+H.wallH/2,wz(14.45),{ color:0xe8dfcf }));
  inn.add(tb('wood',0.9,0.06,0.25,wx(C.sx1+0.4),y0+1.75,wz(10.6),{ color:0x8a5a34 }));
  for(let i=0;i<3;i++) inn.add(mesh(new THREE.CylinderGeometry(0.15,0.12,0.9,7),stdMat([0x7a2f2f,0x2f4f7a,0x6a6a3a][i]),wx(C.sx1+0.3)+i*0.0,y0+1.25,wz(10.4+i*0.3)));
  const hallLamp=new THREE.PointLight(0xffd3a0,0,7,1.6); hallLamp.position.set(wx(1.6),y0+2.6,wz(11.6)); hs.body.add(hallLamp);
  inn.add(mesh(new THREE.SphereGeometry(0.16,10,8),new THREE.MeshStandardMaterial({ color:0x111, emissive:0xffe0b0, emissiveIntensity:2 }),wx(1.6),y0+2.75,wz(11.6)));
  // Geländer am Treppenloch
  const rail=texMat('woodDark',{ color:0x6b4a2c }); inn.add(tb('woodDark',0.06,0.06,C.sz1-C.sz0,wx(C.sx1+0.03),y0+0.95,wz((C.sz0+C.sz1)/2),{ color:0x6b4a2c }));
  for(let z=C.sz0+0.2;z<C.sz1;z+=0.45) inn.add(tb('woodDark',0.04,0.95,0.04,wx(C.sx1+0.03),y0+0.47,wz(z),{ color:0x6b4a2c }));
  shadowAll(inn);
  // --- Keller (bleibt erhalten) – Weltkoordinaten ---
  const cel=new THREE.Group(); scene.add(cel);
  const Y=C.y, Hc=y0-0.3-Y; // Raumhöhe bis Decke
  cel.add(tb('cellarFloor',C.x1-C.x0,0.2,C.z1-C.z0,(C.x0+C.x1)/2,Y-0.1,(C.z0+C.z1)/2));
  const cw=(w,h,d,x,y,z)=>cel.add(tb('concrete',w,h,d,x,y,z));
  cw(C.x1-C.x0+0.5,Hc,0.25,(C.x0+C.x1)/2,Y+Hc/2,C.z0-0.12); cw(C.x1-C.x0+0.5,Hc,0.25,(C.x0+C.x1)/2,Y+Hc/2,C.z1+0.12);
  cw(0.25,Hc,C.z1-C.z0,C.x0-0.12,Y+Hc/2,(C.z0+C.z1)/2); cw(0.25,Hc,C.z1-C.z0,C.x1+0.12,Y+Hc/2,(C.z0+C.z1)/2);
  // Treppenhaus-Wände (trennen Treppe vom Raum) + Wand mit Kellertür am Fuß der Treppe
  cw(0.2,Hc,C.doorZ-C.z0,C.sx0-0.1,Y+Hc/2,(C.z0+C.doorZ)/2); cw(0.2,Hc,C.doorZ-C.z0,C.sx1+0.1,Y+Hc/2,(C.z0+C.doorZ)/2);
  const dW=C.sx1-C.sx0, dH=2.0;
  cw(dW+0.4,Hc-dH,0.2,(C.sx0+C.sx1)/2,Y+dH+(Hc-dH)/2,C.doorZ);
  // Treppe (13 Stufen) von EG-Boden (y0, z=sz0) runter auf Kellerboden (Y, z=sz1)
  const N=13, rise=(y0-Y)/N, run=(C.sz1-C.sz0)/N; const steps=[];
  for(let i=0;i<N;i++){ const top=y0-rise*(i+1); const s=tb('concrete',dW,top-Y,run+0.02,(C.sx0+C.sx1)/2,Y+(top-Y)/2,C.sz0+run*(i+0.5),{ color:0xa7a198 }); cel.add(s);
    const tread=tb('wood',dW,0.04,run+0.03,(C.sx0+C.sx1)/2,top+0.02,C.sz0+run*(i+0.5),{ color:0x9a7650 }); cel.add(tread); steps.push(top); }
  // Kellertür (Metall, schwingt in den Raum: Scharnier bei sx1)
  const door=new THREE.Group(); door.position.set(C.sx1-0.02,Y,C.doorZ+0.11); cel.add(door);
  const dl=tb('metal',dW-0.04,dH-0.03,0.05,-(dW-0.04)/2,dH/2,0,{ color:0x6f7a74 }); door.add(dl);
  door.add(mesh(new THREE.BoxGeometry(0.14,0.03,0.05),stdMat(0x2a2a2a,{metalness:0.8,roughness:0.3}),-(dW-0.16),1.0,0.05));
  for(const yy of [0.5,1.5]) door.add(tb('metal',dW-0.1,0.04,0.02,-(dW-0.04)/2,yy,0.035,{ color:0x59625d }));
  // Regale (Holz/Metall) mit Zeug
  const shelves=[]; const R=rnd(77);
  const shelf=(x,z,rotY,len=2.2)=>{ const s=new THREE.Group(); s.position.set(x,Y,z); s.rotation.y=rotY; cel.add(s);
    for(const px of [-len/2,len/2]) for(const pz of [-0.2,0.2]) s.add(tb('metal',0.05,2.0,0.05,px,1.0,pz,{ color:PAL.shelfMetal }));
    const items=[];
    for(const yy of [0.25,0.8,1.35,1.9]){ s.add(tb('wood',len+0.05,0.04,0.48,0,yy,0,{ color:PAL.shelfWood }));
      for(let k=0;k<5;k++){ const typ=R(); let it; const ix=-len/2+0.25+k*(len-0.4)/4+(R()-0.5)*0.1;
        if(typ<0.4){ const bw=0.3+R()*0.15; it=tb('wood',bw,0.22+R()*0.12,0.34,ix,0,0,{ color:new THREE.Color(PAL.box).multiplyScalar(0.85+R()*0.3) }); it.position.y=yy+0.02+it.geometry.parameters?.height/2||yy+0.14; }
        else if(typ<0.75){ it=new THREE.Group(); for(let j=0;j<3;j++){ const jar=mesh(new THREE.CylinderGeometry(0.05,0.05,0.14,8),new THREE.MeshStandardMaterial({ color:[PAL.jar,0xa8323a,0x6f8a32][j], roughness:0.2, metalness:0.1, envMapIntensity:0.6 }),(j-1)*0.11,0.07,(R()-0.5)*0.1); it.add(jar);
            jar.add(mesh(new THREE.CylinderGeometry(0.052,0.052,0.025,8),stdMat(0xc9c2a0,{metalness:0.6}),0,0.08,0)); } it.position.set(ix,yy+0.02,0); }
        else { it=mesh(new THREE.CylinderGeometry(0.11,0.11,0.24,10),stdMat([0xd8d0b0,0x3a6a9a,0xc94f2f][Math.floor(R()*3)],{roughness:0.5,metalness:0.3}),ix,yy+0.14,0); }
        it.userData.base={ p:it.position.clone(), r:it.rotation.clone() }; it.userData.shelfY=yy; s.add(it); items.push(it); } }
    shadowAll(s); shelves.push({ g:s, items }); return s; };
  shelf(C.x1-0.35,15.7,Math.PI/2,2.4); shelf(-0.6,C.z1-0.35,0,2.6); shelf(C.x0+0.35,12.6,Math.PI/2,2.6);
  // Kram auf dem Boden: Getränkekisten, Fahrradreifen, Waschmaschine
  cel.add(tb('plastic',0.42,0.32,0.32,3.4,Y+0.16,13.6,{ color:0x2f6a3a }),tb('plastic',0.42,0.32,0.32,3.35,Y+0.48,13.62,{ color:0x8a2f2a }));
  const wm=new THREE.Group(); wm.position.set(-3.5,Y,16.4); cel.add(wm); wm.add(tb('plastic',0.6,0.85,0.6,0,0.425,0,{ color:0xeeeeea }));
  const port=mesh(new THREE.CylinderGeometry(0.2,0.2,0.04,16),new THREE.MeshStandardMaterial({ color:0x2a3a44, roughness:0.1, metalness:0.4 }),0,0.45,-0.31); port.rotation.x=Math.PI/2; wm.add(port);
  // Glühbirne an der Decke (flackert)
  const bulbM=new THREE.MeshStandardMaterial({ color:0x111, emissive:PAL.bulb, emissiveIntensity:3 });
  const bulb=mesh(new THREE.SphereGeometry(0.07,10,8),bulbM,0.6,Y+Hc-0.32,15.2); cel.add(bulb);
  cel.add(mesh(new THREE.CylinderGeometry(0.008,0.008,0.25,4),stdMat(0x111),0.6,Y+Hc-0.15,15.2));
  const bulbL=new THREE.PointLight(LIGHT.cellarColor,0,11,1.5); bulbL.position.set(0.6,Y+Hc-0.45,15.2); bulbL.castShadow=true; bulbL.shadow.mapSize.set(512,512); bulbL.shadow.bias=-0.002; cel.add(bulbL);
  const stairL=new THREE.PointLight(0xffd3a0,0,6,1.6); stairL.position.set(1.6,Y+1.7,12.4); cel.add(stairL);
  shadowAll(cel); bulb.castShadow=false;
  // Ruine: Bodenplatte, Mauerstümpfe, Treppenloch offen (nur sichtbar im Zustand "weggefegt")
  const ruin=new THREE.Group(); scene.add(ruin); ruin.visible=false;
  const rs=(x0,x1,z0,z1)=>ruin.add(tb('concrete',x1-x0,0.3,z1-z0,(x0+x1)/2,y0-0.15,(z0+z1)/2,{ color:0x9c968c }));
  rs(H.x-H.w/2,C.sx0,H.z-H.d/2,H.z+H.d/2); rs(C.sx1,H.x+H.w/2,H.z-H.d/2,H.z+H.d/2); rs(C.sx0,C.sx1,C.sz1,H.z+H.d/2); rs(C.sx0,C.sx1,H.z-H.d/2,C.sz0);
  const Rr=rnd(31); const stub=(x,z,w,d)=>{ for(let i=0;i<Math.ceil(Math.max(w,d)/0.5);i++){ const hh=0.15+Rr()*0.6; const along=w>d; const piece=tb('plaster',along?0.52:0.24,hh,along?0.24:0.52,0,0,0,{ color:0xeee6d6 }); piece.position.set(along?x-w/2+0.25+i*0.5:x,y0+hh/2,along?z:z-d/2+0.25+i*0.5); piece.rotation.y=(Rr()-0.5)*0.05; ruin.add(piece); } };
  stub(H.x,H.z+H.d/2-0.12,H.w,0.24); stub(H.x-H.w/2+0.12,H.z,0.24,H.d); stub(H.x+H.w/2-0.12,H.z,0.24,H.d); stub(H.x-2.4,H.z-H.d/2+0.12,3.6,0.24); stub(H.x+3.4,H.z-H.d/2+0.12,2.0,0.24);
  // Sockel bleibt
  ruin.add(tb('facade',H.w+0.12,0.32,0.2,H.x,0.16,H.z-H.d/2,{ color:PAL.plinth }));
  shadowAll(ruin);
  return { ...hs, cellar:cel, door, shelves, bulb:bulbL, bulbM, stairL, hallLamp, ruin, steps, inner:inn, floor:fl }; }

// ======================= Bäume, Hecken, Zäune, Kleinkram =======================
function crownGeo(seed){ const R=rnd(seed); const parts=[]; const n=3+Math.floor(R()*2);
  for(let i=0;i<n;i++){ const r=1.3+R()*1.0; const s=new THREE.IcosahedronGeometry(r,1).toNonIndexed(); s.scale(1,0.85,1); s.translate((R()-0.5)*2.0,0.6+R()*1.6+(i===0?0.8:0),(R()-0.5)*2.0);
    parts.push(colGeo(jitter(s,0.3,seed+i*7),[PAL.leafA,PAL.leafB,PAL.leafC,PAL.leafAutumn][Math.floor(R()*(R()<0.15?4:3))],0.92+R()*0.16)); }
  return mergeGeometries(parts); }
function trunkGeo(seed,h=4.2){ const R=rnd(seed); const t=new THREE.CylinderGeometry(0.12+R()*0.05,0.22+R()*0.06,h,7,2); t.translate(0,h/2,0); return worldUV(jitter(t.toNonIndexed(),0.04,seed),1.2); }
export function makeTree(seed,scale=1){ const g=new THREE.Group(); const sway=new THREE.Group(); g.add(sway);
  const h=3.6+(seed%5)*0.25; const trunk=new THREE.Mesh(trunkGeo(seed,h),texMat('bark',{ color:0x9a8a78 })); sway.add(trunk);
  const crown=new THREE.Mesh(crownGeo(seed*3+1),leafMatShared); crown.position.y=h-0.4; sway.add(crown);
  // Äste
  const R=rnd(seed+5); for(let i=0;i<3;i++){ const b=new THREE.Mesh(new THREE.CylinderGeometry(0.04,0.08,1.3,5),trunk.material); b.position.set(0,h*0.65,0); b.rotation.set((R()-0.5)*1.4,R()*6,0.6+R()*0.4); b.translateY(0.55); sway.add(b); }
  g.scale.setScalar(scale); shadowAll(g); g.userData={ sway, crown, trunk, seed }; return g; }
let leafMatShared=null;
function hedge(len,h=1.0,seed=1){ const R=rnd(seed); const parts=[]; for(let x=-len/2;x<len/2;x+=0.7){ const s=new THREE.IcosahedronGeometry(0.55+R()*0.15,1).toNonIndexed(); s.scale(1,h/1.1,0.8); s.translate(x+0.35,h/2,0); parts.push(colGeo(jitter(s,0.12,seed+x*10),[PAL.hedge,PAL.leafB,PAL.leafBush][Math.floor(R()*3)],0.9+R()*0.15)); }
  const m=new THREE.Mesh(mergeGeometries(parts),leafMatShared); m.castShadow=m.receiveShadow=true; return m; }
function fence(len,col=PAL.fenceWood){ const g=new THREE.Group(); const n=Math.floor(len/0.16);
  const pick=worldUV(new THREE.BoxGeometry(0.1,0.85,0.03),1.2); const parts=[];
  for(let i=0;i<n;i++){ const p=pick.clone(); p.translate(-len/2+i*0.16+0.05,0.45,0); parts.push(p); }
  const pk=new THREE.Mesh(mergeGeometries(parts),texMat('wood',{ color:col })); g.add(pk);
  for(const y of [0.25,0.7]) g.add(tb('wood',len,0.07,0.04,0,y,0.035,{ color:col }));
  for(let x=-len/2;x<=len/2+0.01;x+=2) g.add(tb('wood',0.1,1.0,0.1,x,0.5,0.03,{ color:new THREE.Color(col).multiplyScalar(0.8) }));
  shadowAll(g); return g; }
export function makeBin(col=PAL.bin){ const g=new THREE.Group(); const b=tb('plastic',0.58,0.95,0.68,0,0.5,0,{ color:col }); g.add(b);
  const lid=tb('plastic',0.62,0.06,0.74,0,1.0,0.02,{ color:new THREE.Color(col).multiplyScalar(0.8) }); g.add(lid);
  for(const s of [-1,1]){ const w=mesh(new THREE.CylinderGeometry(0.1,0.1,0.06,10),stdMat(PAL.tire),s*0.25,0.1,0.32); w.rotation.z=Math.PI/2; g.add(w); }
  g.add(tb('plastic',0.5,0.04,0.06,0,0.92,0.38,{ color:new THREE.Color(col).multiplyScalar(0.7) }));
  shadowAll(g); g.userData.lid=lid; return g; }
function mailbox(){ const g=new THREE.Group(); g.add(tb('metal',0.07,1.1,0.07,0,0.55,0,{ color:0x4a4f55 })); g.add(tb('paint',0.36,0.42,0.22,0,1.25,0,{ color:PAL.mailbox })); shadowAll(g); return g; }
function streetLamp(){ const g=new THREE.Group(); g.add(mesh(new THREE.CylinderGeometry(0.06,0.09,5.2,8),texMat('metal',{ color:0x50565c }),0,2.6,0));
  const arm=tb('metal',0.08,0.08,1.2,0,5.15,-0.55,{ color:0x50565c }); g.add(arm);
  g.add(mesh(new THREE.BoxGeometry(0.32,0.12,0.5),stdMat(0x3a3f44,{metalness:0.6}),0,5.1,-1.1));
  g.add(mesh(new THREE.BoxGeometry(0.26,0.03,0.42),new THREE.MeshStandardMaterial({ color:0x222, emissive:0xffd9a0, emissiveIntensity:1.2 }),0,5.03,-1.1)); shadowAll(g); return g; }
function gardenBits(R){ const g=new THREE.Group(); // Blumenbeet-Steine, Gartenzwerg-freie Deko: Terrakotta-Topf, Bank
  const pot=mesh(new THREE.CylinderGeometry(0.28,0.2,0.4,8),texMat('brick',{ color:0xd08a5a }),0,0.2,0); g.add(pot);
  const pl=new THREE.Mesh(colGeo(jitter(new THREE.IcosahedronGeometry(0.35,1).toNonIndexed(),0.1,3),PAL.leafC),leafMatShared); pl.position.y=0.55; g.add(pl);
  shadowAll(g); return g; }

// ======================= Fahrrad =======================
export function makeBike(){ const g=new THREE.Group(); const fm=texMat('paint',{ color:PAL.bikeFrame }); const dm=texMat('metalDark',{ color:PAL.bikeDark });
  const tube=(a,b,r=0.022,m=fm)=>{ const A=new THREE.Vector3(...a), B=new THREE.Vector3(...b); const L=A.distanceTo(B); const c=new THREE.Mesh(new THREE.CylinderGeometry(r,r,L,8),m);
    c.position.copy(A).add(B).multiplyScalar(0.5); c.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),B.clone().sub(A).normalize()); g.add(c); return c; };
  const R=0.34; const wheel=()=>{ const w=new THREE.Group(); const t=new THREE.Mesh(new THREE.TorusGeometry(R,0.035,8,28),texMat('rubber')); w.add(t);
    const rim=new THREE.Mesh(new THREE.TorusGeometry(R-0.035,0.012,6,28),stdMat(PAL.rim,{metalness:0.9,roughness:0.3})); w.add(rim);
    for(let i=0;i<12;i++){ const s=new THREE.Mesh(new THREE.CylinderGeometry(0.004,0.004,R*2-0.07,3),stdMat(0xcfd3d8,{metalness:0.9})); s.rotation.z=i/12*Math.PI; w.add(s); }
    { const hub=mesh(new THREE.CylinderGeometry(0.03,0.03,0.1,8),dm); hub.rotation.x=Math.PI/2; w.add(hub); } return w; };
  // Lokal: Fahrtrichtung +x, Räder in x/y-Ebene
  const wb=1.02; const back=wheel(); back.position.set(-wb/2,R+0.035,0); g.add(back); const front=wheel(); front.position.set(wb/2,R+0.035,0); g.add(front);
  const bb=[-0.05,0.33,0], seatT=[-0.2,0.86,0], head=[0.36,0.9,0];
  tube(bb,seatT,0.024); tube(seatT,head,0.022); tube(bb,head,0.026); tube(bb,[-wb/2,R+0.035,0.05],0.016); tube(bb,[-wb/2,R+0.035,-0.05],0.016);
  tube(seatT,[-wb/2,R+0.035,0.05],0.014); tube(seatT,[-wb/2,R+0.035,-0.05],0.014);
  tube(head,[wb/2,R+0.035,0.05],0.018,dm); tube(head,[wb/2,R+0.035,-0.05],0.018,dm);
  tube(head,[0.3,1.08,0],0.02,dm); const bar=tube([0.3,1.08,-0.3],[0.3,1.08,0.3],0.018,dm);
  for(const s of [-1,1]){ const gr=mesh(new THREE.CylinderGeometry(0.024,0.024,0.12,8),texMat('rubber'),0.3,1.08,s*0.3); gr.rotation.x=Math.PI/2; g.add(gr); }
  tube(seatT,[-0.24,0.96,0],0.014,dm); const saddle=mesh(new THREE.BoxGeometry(0.26,0.06,0.15),texMat('seat',{ color:0x1a1a1c }),-0.22,0.99,0); g.add(saddle);
  // Kurbel + Pedale (drehen)
  const crank=new THREE.Group(); crank.position.set(...bb); g.add(crank); { const ring=mesh(new THREE.CylinderGeometry(0.09,0.09,0.02,16),stdMat(0x9aa0a6,{metalness:0.9,roughness:0.3}),0,0,0.05); ring.rotation.x=Math.PI/2; crank.add(ring); }
  const pedals=[]; for(const s of [-1,1]){ const arm=new THREE.Mesh(new THREE.BoxGeometry(0.03,0.17,0.02),dm); arm.position.set(0,-s*0.085,s*0.08); crank.add(arm);
    const p=mesh(new THREE.BoxGeometry(0.09,0.02,0.1),dm,0,-s*0.17,s*0.13); crank.add(p); pedals.push(p); }
  // Schutzblech + Gepäckträger
  const fender=new THREE.Mesh(new THREE.TorusGeometry(R+0.06,0.02,4,16,Math.PI*0.7),fm); fender.position.copy(back.position); fender.rotation.z=Math.PI*0.25; g.add(fender);
  g.add(tb('metal',0.4,0.02,0.14,-0.42,0.78,0,{ color:0x2a2c30 })); tube([-0.62,0.78,0],[-wb/2,R+0.035,0],0.01,dm);
  // Klingel + Lampe
  g.add(mesh(new THREE.SphereGeometry(0.03,8,6),stdMat(0xcfd3d8,{metalness:0.9,roughness:0.2}),0.3,1.12,0.2));
  { const lamp=mesh(new THREE.CylinderGeometry(0.035,0.03,0.06,10),new THREE.MeshStandardMaterial({ color:0x222, emissive:0xfff1c8, emissiveIntensity:0.8 }),0.42,0.92,0); lamp.rotation.z=Math.PI/2; g.add(lamp); }
  shadowAll(g); g.userData={ back, front, crank, pedals, R, saddle:new THREE.Vector3(-0.22,1.02,0), bar:new THREE.Vector3(0.3,1.08,0) }; return g; }

// ======================= Auto der Nachbarn =======================
export function makeCar(col=PAL.car){ const g=new THREE.Group(); const body=new THREE.Group(); g.add(body);
  const paint=texMat('paint',{ color:col }); const dark=texMat('metalDark'); const chrome=texMat('metal');
  // Seitenprofil (lokal: vorne = +x), extrudiert über die Breite
  const W=1.78, prof=[[-2.15,0.35],[-2.2,0.62],[-2.12,0.95],[-1.55,1.02],[-1.25,1.45],[0.25,1.47],[0.95,1.02],[1.95,0.92],[2.18,0.75],[2.2,0.4],[1.7,0.3],[1.35,0.3],[1.25,0.55],[0.95,0.62],[0.75,0.55],[0.6,0.3],[-0.85,0.3],[-1.0,0.55],[-1.3,0.62],[-1.6,0.55],[-1.7,0.3]];
  const sh=new THREE.Shape(); prof.forEach(([x,y],i)=>i?sh.lineTo(x,y):sh.moveTo(x,y));
  // Karosserie unten (bis Gürtellinie) und Dach separat -> Fenster als Lücken
  const lower=new THREE.Shape(); const lp=[[-2.15,0.35],[-2.2,0.62],[-2.12,0.98],[-1.5,1.02],[0.95,1.02],[1.95,0.92],[2.18,0.75],[2.2,0.4],[1.7,0.3],[1.35,0.3],[1.25,0.55],[0.95,0.62],[0.75,0.55],[0.6,0.3],[-0.85,0.3],[-1.0,0.55],[-1.3,0.62],[-1.6,0.55],[-1.7,0.3]];
  lp.forEach(([x,y],i)=>i?lower.lineTo(x,y):lower.moveTo(x,y));
  const lg=new THREE.ExtrudeGeometry(lower,{ depth:W, bevelEnabled:true, bevelThickness:0.04, bevelSize:0.04, bevelSegments:1 }); lg.translate(0,0,-W/2);
  const lowerM=new THREE.Mesh(worldUV(lg,2.0),paint); body.add(lowerM);
  // Dach + Säulen
  const roof=tb('paint',1.42,0.06,W-0.12,-0.5,1.46,0,{ color:col }); body.add(roof);
  const pillar=(x0,y0,x1,y1,z)=>{ const A=new THREE.Vector3(x0,y0,z), B=new THREE.Vector3(x1,y1,z); const L=A.distanceTo(B); const m=new THREE.Mesh(new THREE.BoxGeometry(0.08,L,0.08),paint); m.position.copy(A).add(B).multiplyScalar(0.5); m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),B.sub(A).normalize()); body.add(m); };
  for(const s of [-1,1]){ const z=s*(W/2-0.08); pillar(0.95,1.02,0.22,1.46,z); pillar(-1.55,1.02,-1.22,1.46,z); pillar(-0.35,1.02,-0.38,1.46,z); }
  // Scheiben (leicht getönt, durchsichtig)
  const gm=new THREE.MeshStandardMaterial({ color:0x9ab8c6, roughness:0.05, metalness:0.1, transparent:true, opacity:0.3, depthWrite:false, side:THREE.DoubleSide, envMapIntensity:1.3 });
  const ws=new THREE.Mesh(new THREE.PlaneGeometry(W-0.2,0.86),gm); ws.position.set(0.6,1.24,0); ws.rotation.set(0,Math.PI/2,0); ws.rotateX(-0.95); body.add(ws);
  const rw=new THREE.Mesh(new THREE.PlaneGeometry(W-0.2,0.5),gm); rw.position.set(-1.38,1.24,0); rw.rotation.set(0,Math.PI/2,0); rw.rotateX(0.7); body.add(rw);
  const sideWins=[]; for(const s of [-1,1]){ for(const [a,b] of [[0.9,-0.33],[-0.4,-1.5]]){ const sw=new THREE.Mesh(new THREE.PlaneGeometry(a-b,0.4),gm); sw.position.set((a+b)/2,1.24,s*(W/2-0.06)); body.add(sw); sideWins.push(sw); } }
  // Innenraum: Armaturenbrett, Lenkrad, Sitze, Türverkleidung, Himmel
  const intr=new THREE.Group(); body.add(intr);
  const fab=texMat('seat',{ color:0x6c6862 }), fabD=texMat('seat',{ color:0x4a4744 }), plast=texMat('plastic',{ color:0x2a2c30 }), liner=texMat('plastic',{ color:0xbab4a8 });
  const rb=(w_,h_,d_,r,m,x,y,z)=>{ const o=new THREE.Mesh(new RoundedBoxGeometry(w_,h_,d_,2,r),m); o.position.set(x,y,z); intr.add(o); return o; };
  rb(0.42,0.26,W-0.24,0.06,plast,1.0,0.92,0);             // Armaturenbrett
  rb(0.5,0.08,W-0.3,0.03,plast,0.88,1.06,0);
  const cl=mesh(new THREE.PlaneGeometry(0.28,0.1),new THREE.MeshStandardMaterial({ color:0x111, emissive:0x8fd0ff, emissiveIntensity:0.6 }),0.77,1.0,-0.38); cl.rotation.y=-Math.PI/2; cl.rotation.x=0; intr.add(cl);
  rb(0.7,0.25,0.22,0.04,plast,0.45,0.62,0);              // Mittelkonsole
  const wheel=new THREE.Mesh(new THREE.TorusGeometry(0.17,0.022,8,20),plast); wheel.position.set(0.66,1.02,-0.38); wheel.rotation.set(0,Math.PI/2,0); wheel.rotateX(0.5); intr.add(wheel);
  const stc=mesh(new THREE.CylinderGeometry(0.03,0.04,0.3,8),plast,0.78,0.98,-0.38); stc.rotation.z=1.0; intr.add(stc);
  intr.add(tb('carpet',3.0,0.04,W-0.2,-0.4,0.5,0,{ color:0x34332f }));
  for(const s of [-1,1]){ rb(3.2,0.45,0.05,0.02,liner,-0.35,0.78,s*(W/2-0.1)); rb(3.0,0.05,0.12,0.02,plast,-0.35,1.0,s*(W/2-0.14)); }
  rb(1.45,0.03,W-0.2,0.01,liner,-0.5,1.42,0);            // Dachhimmel
  const seatAt=(x,z,wid=0.5)=>{ const s=new THREE.Group(); s.position.set(x,0.5,z);
    const c=new THREE.Mesh(new RoundedBoxGeometry(0.52,0.14,wid,2,0.05),fab); c.position.set(0,0.17,0); s.add(c);
    const bk=new THREE.Mesh(new RoundedBoxGeometry(0.13,0.6,wid,2,0.05),fab); bk.position.set(-0.27,0.52,0); bk.rotation.z=0.16; s.add(bk);
    const hr=new THREE.Mesh(new RoundedBoxGeometry(0.11,0.17,Math.min(wid,0.28),2,0.04),fabD); hr.position.set(-0.36,0.93,0); s.add(hr);
    intr.add(s); return s; };
  const seats={ driver:seatAt(0.05,-0.38), pass:seatAt(0.05,0.38), back:seatAt(-1.05,0,1.4) };
  // Räder
  const wheels=[]; for(const [x,z] of [[1.42,0.82],[1.42,-0.82],[-1.38,0.82],[-1.38,-0.82]]){ const w=new THREE.Group(); w.position.set(x,0.33,z); g.add(w);
    const t=new THREE.Mesh(new THREE.CylinderGeometry(0.33,0.33,0.24,18),texMat('rubber')); t.rotation.x=Math.PI/2; w.add(t);
    const r=mesh(new THREE.CylinderGeometry(0.2,0.2,0.25,10),texMat('metal',{ color:PAL.rim })); r.rotation.x=Math.PI/2; w.add(r); wheels.push(w); }
  // Lichter, Stoßfänger, Kennzeichen, Spiegel, Türgriffe
  for(const s of [-1,1]){ body.add(mesh(new THREE.BoxGeometry(0.06,0.12,0.36),new THREE.MeshStandardMaterial({ color:0x222, emissive:PAL.head, emissiveIntensity:1.6 }),2.2,0.72,s*0.6));
    body.add(mesh(new THREE.BoxGeometry(0.06,0.14,0.32),new THREE.MeshStandardMaterial({ color:0x300, emissive:PAL.tail, emissiveIntensity:1.0 }),-2.21,0.8,s*0.6));
    body.add(tb('paint',0.14,0.09,0.16,0.88,1.06,s*(W/2+0.1),{ color:col })); body.add(mesh(new THREE.BoxGeometry(0.1,0.03,0.03),chrome,-0.1,0.9,s*(W/2+0.03))); body.add(mesh(new THREE.BoxGeometry(0.1,0.03,0.03),chrome,-1.2,0.9,s*(W/2+0.03))); }
  body.add(tb('metalDark',0.12,0.2,W+0.06,2.2,0.42,0), tb('metalDark',0.12,0.2,W+0.06,-2.2,0.42,0));
  const plate=canvasTex(256,56,(x,w,h)=>{ x.fillStyle='#f4f4f0'; x.fillRect(0,0,w,h); x.fillStyle='#1e3fa0'; x.fillRect(0,0,26,h); x.fillStyle='#111'; x.font='bold 40px '+FONT; x.fillText('WÜ-DU 2026',36,44); });
  for(const [x,ry] of [[2.27,Math.PI/2],[-2.27,-Math.PI/2]]){ const p=new THREE.Mesh(new THREE.PlaneGeometry(0.52,0.11),new THREE.MeshStandardMaterial({ map:plate, roughness:0.5 })); p.position.set(x,0.5,0); p.rotation.y=ry; body.add(p); }
  // hintere Tür (Bordsteinseite +z) – Scharnier vorne
  const rdoor=new THREE.Group(); rdoor.position.set(-0.36,0,-(W/2+0.01)); body.add(rdoor);
  const rdl=tb('paint',1.1,0.62,0.06,-0.55,0.68,0,{ color:col }); rdoor.add(rdl);
  shadowAll(g); [ws,rw,...sideWins].forEach(m=>{ m.castShadow=false; }); g.scale.setScalar(1.15);
  g.userData={ body, wheels, seats, rdoor, W, interior:intr }; return g; }

// ======================= Tornado =======================
function buildTornado(scene){
  const g=new THREE.Group(); scene.add(g); const H=120;
  // Trichter: mehrere Schalen (Lathe), Spiralstreifen über Vertexfarben, Biegung + Rotation im Vertex-Shader
  const prof=(rb,rt,n=26)=>{ const pts=[]; for(let i=0;i<=n;i++){ const k=i/n; const y=k*H; const r=rb+ (rt-rb)*Math.pow(k,1.6) + 0.8*Math.sin(k*9.0)*(1-k) + (k<0.06?(0.06-k)*60:0); pts.push(new THREE.Vector2(r,y)); } return pts; };
  const layers=[]; const uni={ uT:{value:0}, uBend:{value:new THREE.Vector2(10,4)}, uSpin:{value:1} };
  const mk=(rb,rt,col,col2,op,spin,seed)=>{ const geo=new THREE.LatheGeometry(prof(rb,rt),22).toNonIndexed(); const p=geo.attributes.position; const cc=new Float32Array(p.count*3); const c=new THREE.Color(), c2=new THREE.Color(col2); const R=rnd(seed);
    for(let t=0;t<p.count;t+=3){ const x=(p.getX(t)+p.getX(t+1)+p.getX(t+2))/3, y=(p.getY(t)+p.getY(t+1)+p.getY(t+2))/3, z=(p.getZ(t)+p.getZ(t+1)+p.getZ(t+2))/3;
      const a=Math.atan2(z,x); const band=Math.sin(a*3+y*0.09+seed); c.setHex(col).lerp(c2,band>0.2?0.75:0).multiplyScalar(0.92+R()*0.14);
      for(let k=0;k<3;k++){ cc[(t+k)*3]=c.r; cc[(t+k)*3+1]=c.g; cc[(t+k)*3+2]=c.b; } }
    geo.setAttribute('color',new THREE.BufferAttribute(cc,3)); jitter(geo,0.9,seed);
    const m=new THREE.MeshStandardMaterial({ fog:false, vertexColors:true, flatShading:true, roughness:1, transparent:op<1, opacity:op, depthWrite:op>=1, side:op<1?THREE.DoubleSide:THREE.FrontSide, envMapIntensity:0.15 });
    m.onBeforeCompile=sh=>{ Object.assign(sh.uniforms,uni); sh.uniforms.uSpd={value:spin};
      sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nuniform float uT,uSpd; uniform vec2 uBend;')
        .replace('#include <begin_vertex>',`#include <begin_vertex>
          float k=transformed.y/${H.toFixed(1)}; float a=uT*uSpd*(1.6-k*0.8); float ca=cos(a), sa=sin(a);
          transformed.xz=mat2(ca,-sa,sa,ca)*transformed.xz;
          float wob=sin(uT*1.3+k*5.0)*2.2*k+sin(uT*0.7+k*2.0)*1.5;
          transformed.x+=uBend.x*k*k+wob; transformed.z+=uBend.y*k*k+cos(uT*1.1+k*4.0)*1.6*k;`); };
    m.customProgramCacheKey=()=>'funnel'+seed; const me=new THREE.Mesh(geo,m); me.frustumCulled=false; me.castShadow=op>=1; me.receiveShadow=false; g.add(me); layers.push(me); return me; };
  mk(4.0,42,PAL.funnelDark,PAL.funnel,1,1.4,1);
  mk(5.8,50,PAL.funnel,0x5e605a,0.55,1.0,2);
  mk(8.0,58,0x5a5c56,PAL.dust,0.3,0.7,3);
  // Wolkendecke (Wall Cloud) oben: flacher, facettierter Wulst
  const wc=[]; const R=rnd(41); for(let i=0;i<22;i++){ const a=i/22*Math.PI*2, r=40+R()*55; const s=new THREE.IcosahedronGeometry(18+R()*16,1).toNonIndexed(); s.scale(1.6,0.45,1.6); s.translate(Math.cos(a)*r,H+4+R()*8,Math.sin(a)*r); wc.push(colGeo(jitter(s,3,i),[PAL.cloud,0x2f393b,0x4a5452][i%3],0.9+R()*0.2)); }
  const cloud=new THREE.Mesh(mergeGeometries(wc),new THREE.MeshStandardMaterial({ vertexColors:true, flatShading:true, roughness:1, envMapIntensity:0.2, fog:false })); cloud.frustumCulled=false; g.add(cloud);
  // Staubring am Boden
  const dust=[]; const dm=new THREE.MeshStandardMaterial({ fog:false, color:0x9a8c78, flatShading:true, roughness:1, transparent:true, opacity:0.32, depthWrite:false });
  for(let i=0;i<30;i++){ const m=new THREE.Mesh(new THREE.IcosahedronGeometry(1,1),dm); m.userData={ a:i/30*Math.PI*2+R(), r:5+R()*8, y:R()*6, s:1.6+R()*2.4, w:0.8+R()*0.9 }; g.add(m); dust.push(m); }
  // Trümmer, die um den Trichter kreisen (Bretter, Äste, Blätter, Dachziegel)
  const deb=[]; const dmats=[new THREE.MeshStandardMaterial({ color:0xb08a5c, roughness:0.8, flatShading:true }),texMat('roof',{ color:PAL.roofA }),texMat('woodDark',{ color:0x6a4e35 }),leafMatShared];
  for(let i=0;i<70;i++){ const typ=i%4; let geo;
    if(typ===0) geo=new THREE.BoxGeometry(1.6,0.04,0.2); else if(typ===1) geo=new THREE.BoxGeometry(0.7,0.08,0.5); else if(typ===2) geo=new THREE.CylinderGeometry(0.04,0.08,2.0,7); else geo=colGeo(jitter(new THREE.IcosahedronGeometry(0.8,0).toNonIndexed(),0.2,i),[PAL.leafA,PAL.leafB,PAL.leafC][i%3]);
    const m=new THREE.Mesh(typ<3?worldUV(geo.index?geo.toNonIndexed():geo,1):geo,dmats[typ]); m.castShadow=true; m.userData={ a:R()*6.28, r:7+R()*22, y:2+R()*70, sp:0.8+R()*1.2, rs:[R()*4,R()*4,R()*4], s:0.7+R()*1.0 }; g.add(m); deb.push(m); }
  const set=(x,z,t,{ bend=[10,4] }={})=>{ g.position.set(x,0,z); uni.uT.value=t; uni.uBend.value.set(...bend);
    cloud.rotation.y=t*0.05;
    dust.forEach(m=>{ const u=m.userData; const a=u.a+t*u.w*1.6; const pulse=1+0.25*Math.sin(t*2+u.a*3); m.position.set(Math.cos(a)*u.r,u.y+1.5*Math.sin(t+u.a),Math.sin(a)*u.r); m.scale.setScalar(u.s*pulse); });
    deb.forEach(m=>{ const u=m.userData; const a=u.a+t*u.sp*(1.5-u.y/120); const k=u.y/H; const yy=(u.y+t*4*u.sp)%80+2; const kk=yy/H; const rr=u.r*(1+kk*1.5);
      m.position.set(Math.cos(a)*rr+bend[0]*kk*kk,yy,Math.sin(a)*rr+bend[1]*kk*kk); m.rotation.set(t*u.rs[0],t*u.rs[1],t*u.rs[2]); m.scale.setScalar(u.s); }); };
  set(0,-200,0); return { g, set, layers, cloud, H }; }

// ======================= Welt aufbauen =======================
export async function buildWorld(scene){
  scene.fog=new THREE.Fog(FOG.color,FOG.near,FOG.far); leafMatShared=leafMat();
  const sky=buildSky(scene); const lights=buildLights(scene); const ground=buildGround(scene);
  const hero=buildHeroHouse(scene);
  const R=rnd(13);
  // Nachbarhäuser: +z-Seite und -z-Seite, Grundstücke à 17 m
  const houses=[]; const walls=[PAL.wallA,PAL.wallB,PAL.wallC,PAL.wallD], roofs=[PAL.roofA,PAL.roofB,PAL.roofC];
  for(const s of [1,-1]) for(let x=-153;x<80;x+=17){ if(s===1&&Math.abs(x-HOUSE.x)<5) continue; const xx=s===1?x:x+8.5;
    const brick=R()<0.3; const h=makeHouse({ w:8+R()*2, d:7.5+R()*1.5, wallH:2.9+R()*0.4, rise:2.2+R()*0.9, wall:walls[Math.floor(R()*4)], roof:roofs[Math.floor(R()*3)], brick, door:[PAL.door,0x5a2a2a,0x3a4f3a][Math.floor(R()*3)], seed:100+houses.length, doorX:(R()-0.5)*3, lit:0.35 });
    h.g.position.set(xx,0,s*(HOUSE.z+R()*1.5)); if(s===-1) h.g.rotation.y=Math.PI; scene.add(h.g); h.side=s; h.x=xx; houses.push(h); }
  // Hintergrund: zweite Häuserreihe hinter den Gärten (Tiefe)
  for(const s of [1,-1]) for(let x=-150;x<80;x+=15){ const h=makeHouse({ w:8+R()*2, d:7.5, wallH:2.9+R()*0.4, rise:2.4+R()*0.8, wall:walls[Math.floor(R()*4)], roof:roofs[Math.floor(R()*3)], brick:R()<0.3, seed:300+x, doorX:0, lit:0.4 });
    h.g.position.set(x+(s>0?4:0)+R()*3,0,s*(36+R()*4)); h.g.rotation.y=s>0?0:Math.PI; scene.add(h.g); }
  for(const s of [1,-1]) for(let x=-150;x<80;x+=9){ if(R()<0.5) continue; const t=makeTree(Math.floor(R()*1000)+7,1.1+R()*0.4); t.position.set(x+R()*4,0.1,s*(26+R()*5)); scene.add(t); }
  // Vorgärten: Zäune, Hecken, Bäume, Briefkästen, Mülltonnen, Laternen
  const trees=[]; const props=new THREE.Group(); scene.add(props); const bins=[];
  const zf=ST.roadW/2+0.22+ST.walkW+0.15;
  for(const s of [1,-1]) for(let x=-160;x<85;x+=17){ const xx=s===1?x:x+8.5; const near=Math.abs(xx)<30;
    // Zaun mit Lücke für Einfahrt/Weg
    if(!(s===1&&Math.abs(xx-HOUSE.x)<8.6)){ const f=fence(6.5,R()<0.5?PAL.fenceWood:0xc9c2b4); f.position.set(xx-4.6,0.08,s*zf); props.add(f); const f2=fence(5.5); f2.position.set(xx+5.2,0.08,s*zf); props.add(f2); }
    else { const f=fence(5.2); f.position.set(-5.7,0.08,zf); props.add(f); const h=hedge(4.6,0.9,7); h.position.set(5.6,0.1,zf+0.2); props.add(h); }
    if(R()<0.7||near){ const t=makeTree(Math.floor(R()*1000)+3,0.95+R()*0.35); t.position.set(xx+(R()<0.5?-5:5.5)+(R()-0.5),ground.hgt(xx,s*(zf+3)),s*(zf+2.6+R()*1.5)); t.rotation.y=R()*6; scene.add(t); trees.push(t); }
    if(R()<0.6){ const h=hedge(5+R()*3,0.8+R()*0.5,Math.floor(R()*99)); h.position.set(xx+(R()-0.5)*4,0.1,s*(zf+0.6)); props.add(h); }
    const mb=mailbox(); mb.position.set(xx-1.0,0.12,s*(zf-0.35)); props.add(mb);
    for(let k=0;k<(near?2:1);k++){ const b=makeBin(k?PAL.binBlue:PAL.bin); b.position.set(xx+1.8+k*0.75,0.14,s*(zf-0.5)); b.rotation.y=s===1?Math.PI:0; props.add(b); bins.push(b); b.userData.base=b.position.clone(); }
    if(Math.round((x+160)/17)%2===0){ const l=streetLamp(); l.position.set(xx+2.8,0.14,s*(ST.roadW/2+0.6)); l.rotation.y=s===1?0:Math.PI; props.add(l); } }
  // Einfahrt + Weg zur Haustür der Hauptfigur
  props.add(tb('walk',1.3,0.08,HOUSE.z-HOUSE.d/2-zf,HOUSE.doorX,0.1,(zf+HOUSE.z-HOUSE.d/2)/2,{ color:0xd8d0c4 }));
  props.add(tb('walk',3.0,0.08,6.0,-3.0,0.1,zf+3.0,{ color:0xc8c0b4 }));
  const pots=gardenBits(R); pots.position.set(HOUSE.doorX+1.2,0.1,HOUSE.z-HOUSE.d/2-1.1); props.add(pots);
  // Grasbüschel in allen Vorgärten (InstancedMesh, Klingen aus Dreiecken)
  { const Rg=rnd(555); const parts=[]; for(let v=0;v<4;v++){ const blades=[]; for(let i=0;i<7;i++){ const a=Rg()*6.28, r=Rg()*0.09, h=0.1+Rg()*0.12, wd=0.03, lx=(Rg()-0.5)*0.12;
        const bx=Math.cos(a)*r, bz=Math.sin(a)*r, ca=Math.cos(a+1.57)*wd, sa=Math.sin(a+1.57)*wd;
        blades.push(bx-ca,0,bz-sa, bx+ca,0,bz+sa, bx+lx,h,bz+lx*0.5); }
      const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(blades,3)); g.computeVertexNormals(); parts.push(g); }
    const tuft=mergeGeometries(parts.map((p,i)=>{ const q=p.clone(); q.translate((i%2)*0.08,0,(i>>1)*0.08); return q; }));
    const cc=new Float32Array(tuft.attributes.position.count*3); for(let i=0;i<tuft.attributes.position.count;i++){ const y=tuft.attributes.position.getY(i); const c=new THREE.Color(PAL.grass[i%4]).multiplyScalar(y>0.01?1.05:0.55); cc[i*3]=c.r; cc[i*3+1]=c.g; cc[i*3+2]=c.b; }
    tuft.setAttribute('color',new THREE.BufferAttribute(cc,3));
    const gmat=new THREE.MeshStandardMaterial({ vertexColors:true, side:THREE.DoubleSide, roughness:0.9, envMapIntensity:LIGHT.env });
    const N=14000; const im=new THREE.InstancedMesh(tuft,gmat,N); im.receiveShadow=true; im.castShadow=false; const m4=new THREE.Matrix4(), q=new THREE.Quaternion(), sc=new THREE.Vector3(), p=new THREE.Vector3(); let n=0;
    const blocked=(x,z)=>{ for(const h of houses){ if(Math.abs(x-h.g.position.x)<5.6&&Math.abs(z-h.g.position.z)<5.2) return true; } if(Math.abs(x-HOUSE.x)<5.2&&Math.abs(z-HOUSE.z)<4.8) return true;
      if(z>0&&Math.abs(x-HOUSE.doorX)<0.9&&z<HOUSE.z) return true; if(z>0&&x>-4.6&&x<-1.4&&z<zf+6.2) return true; return false; };
    for(let k=0;k<N*3&&n<N;k++){ const s=Rg()<0.5?1:-1; const x=-110+Rg()*170; const z=s*(zf+0.25+Rg()*(Rg()<0.7?16:34)); if(blocked(x,z)) continue;
      p.set(x,ground.hgt(x,z)-0.01,z); q.setFromAxisAngle(new THREE.Vector3(0,1,0),Rg()*6.28); sc.setScalar(0.8+Rg()*0.9); m4.compose(p,q,sc); im.setMatrixAt(n++,m4); }
    im.count=n; scene.add(im); }
  // Ferne: Hügel und Waldsilhouetten rund um die Siedlung (kein leerer Horizont)
  { const Rh=rnd(808); const hp=[], tp=[];
    for(let i=0;i<70;i++){ const a=i/70*Math.PI*2, r=150+Rh()*90; const h=new THREE.IcosahedronGeometry(1,1).toNonIndexed(); h.scale(40+Rh()*40,8+Rh()*14,30+Rh()*25); h.rotateY(-a); h.translate(Math.cos(a)*r-40,-2,Math.sin(a)*r); hp.push(colGeo(jitter(h,4,i),[0x52683a,0x4a5f35,0x5d7040][i%3],0.9+Rh()*0.15)); }
    for(let i=0;i<260;i++){ const a=Rh()*Math.PI*2, r=70+Rh()*80; const x=Math.cos(a)*r-40, z=Math.sin(a)*r; if(Math.abs(z)<44) continue; const t=new THREE.IcosahedronGeometry(3+Rh()*3,0).toNonIndexed(); t.scale(1,1.3,1); t.translate(x,3+Rh()*2,z); tp.push(colGeo(jitter(t,1,i+99),[PAL.leafA,PAL.leafB,0x3d5a2e][i%3],0.85+Rh()*0.2)); }
    const hm=new THREE.Mesh(mergeGeometries(hp),new THREE.MeshStandardMaterial({ vertexColors:true, flatShading:true, roughness:1, envMapIntensity:0.2 })); hm.receiveShadow=true; scene.add(hm);
    const tm=new THREE.Mesh(mergeGeometries(tp),new THREE.MeshStandardMaterial({ vertexColors:true, flatShading:true, roughness:1, envMapIntensity:0.2 })); scene.add(tm); }
  // Fahrrad (lehnt am Zaun neben dem Weg) – wird im Film bewegt
  const bike=makeBike(); scene.add(bike);
  // Auto der Nachbarn + ein paar weitere geparkte Autos
  const car=makeCar(PAL.car); scene.add(car);
  for(const [x,z,ry,c] of [[22,-1.75,0,0x8a2c2c],[-30,-1.75,0,0xd0d0cc],[38,1.75,Math.PI,0x2f3a46],[-75,1.75,Math.PI,0x6a6a2a]]){ const c2=makeCar(c); c2.position.set(x,0.02,z); c2.rotation.y=ry; scene.add(c2); }
  // Baum, der auf die Straße geschleudert wird (Option 2)
  const flyTree=makeTree(4242,1.25); scene.add(flyTree);
  const fx=buildFX(scene);
  const tornado=buildTornado(scene);
  // Trümmerfeld (Zustand nach dem Tornado, Option 3)
  const debris=buildDebris(scene,R);
  return { sky, lights, ground, hero, houses, trees, props, bins, bike, car, flyTree, fx, tornado, debris };
}

// ======================= Trümmer =======================
function buildDebris(scene,R0){ const g=new THREE.Group(); scene.add(g); g.visible=false; const R=rnd(99);
  const wood=[0xd8c4a4,0xb08a5c,0x8a6a48];
  // Bretter + Balken rund ums Grundstück
  for(let i=0;i<70;i++){ const L=0.8+R()*2.6; const b=tb('wood',L,0.06+R()*0.08,0.14+R()*0.18,0,0,0,{ color:wood[i%3] }); const a=R()*6.28, r=2+R()*13;
    b.position.set(HOUSE.x+Math.cos(a)*r*1.1,0.12+R()*0.25,HOUSE.z+Math.sin(a)*r*0.8-1); if(b.position.z<4.8) b.position.z=4.8+R()*2; b.rotation.set((R()-0.5)*0.6,R()*6,(R()-0.5)*0.5); g.add(b); }
  // Dachziegel-Platten
  for(let i=0;i<26;i++){ const p=tb('roof',0.7+R()*0.9,0.08,0.5+R()*0.6,0,0,0,{ color:PAL.roofA }); const a=R()*6.28, r=1+R()*11; p.position.set(HOUSE.x+Math.cos(a)*r,0.15+R()*0.2,HOUSE.z+Math.sin(a)*r); p.rotation.set((R()-0.5)*0.8,R()*6,(R()-0.5)*0.8); g.add(p); }
  // Mauerbrocken
  for(let i=0;i<30;i++){ const s=0.2+R()*0.4; const m=new THREE.Mesh(worldUV(jitter(new THREE.IcosahedronGeometry(s,0).toNonIndexed(),s*0.3,i),1.5),texMat('plaster',{ color:0xe8dfd0, flatShading:true })); const a=R()*6.28, r=R()*9; m.position.set(HOUSE.x+Math.cos(a)*r,s*0.5+0.3,HOUSE.z+Math.sin(a)*r); if(m.position.x>0.6&&m.position.x<2.7&&m.position.z>9.6&&m.position.z<14.5) m.position.x+=3; g.add(m); }
  // Möbelstücke (cartoonig verstreut): Sofa, Stuhl, Tisch, Kühlschrank, Lampe, Badewanne
  const sofa=new THREE.Group(); sofa.add(tb('seat',2.0,0.45,0.9,0,0.35,0,{ color:0x7a3a3a }),tb('seat',2.0,0.6,0.25,0,0.75,-0.35,{ color:0x7a3a3a }),tb('seat',0.25,0.4,0.9,-0.95,0.65,0,{ color:0x6a3030 }),tb('seat',0.25,0.4,0.9,0.95,0.65,0,{ color:0x6a3030 }));
  sofa.position.set(-4.5,0.12,7.6); sofa.rotation.set(0.15,0.7,0.1); g.add(sofa);
  const chair=new THREE.Group(); chair.add(tb('wood',0.45,0.05,0.45,0,0.45,0),tb('wood',0.45,0.5,0.05,0,0.7,-0.2)); for(const [x,z] of [[-0.2,-0.2],[0.2,-0.2],[-0.2,0.2],[0.2,0.2]]) chair.add(tb('wood',0.04,0.45,0.04,x,0.22,z));
  chair.position.set(4.6,0.3,8.2); chair.rotation.set(1.4,0.3,0); g.add(chair);
  const table=new THREE.Group(); table.add(tb('wood',1.4,0.06,0.8,0,0.75,0,{ color:0x9a7048 })); for(const [x,z] of [[-0.6,-0.3],[0.6,-0.3],[-0.6,0.3],[0.6,0.3]]) table.add(tb('wood',0.06,0.72,0.06,x,0.36,z,{ color:0x8a6040 }));
  table.position.set(6.5,1.2,15.5); table.rotation.set(Math.PI,0.4,0); g.add(table);
  const fridge=tb('plastic',0.7,1.7,0.7,0,0,0,{ color:0xecece6 }); fridge.position.set(-6.2,0.45,12.5); fridge.rotation.set(Math.PI/2,0,0.3); g.add(fridge);
  const tub=new THREE.Mesh(new THREE.CapsuleGeometry(0.45,1.0,4,10),stdMat(0xf2f2ee,{roughness:0.3})); tub.scale.set(1,0.6,1.6); tub.rotation.x=Math.PI/2; tub.position.set(7.5,0.35,11); g.add(tub);
  const lamp=new THREE.Group(); lamp.add(mesh(new THREE.CylinderGeometry(0.02,0.02,1.5,6),stdMat(0x333)),mesh(new THREE.ConeGeometry(0.3,0.35,10,1,true),stdMat(0xe8d8b0,{side:THREE.DoubleSide}),0,0.8,0)); lamp.position.set(-2.6,0.25,6.6); lamp.rotation.z=1.45; g.add(lamp);
  // Bild-Rahmen + Kissen
  { const fr=tb('wood',0.6,0.45,0.04,0,0,0,{ color:0x6a4a2a }); fr.position.set(2.8,0.16,7.2); fr.rotation.x=-1.4; g.add(fr); }
  g.children.forEach(o=>{ if(o.position.x>0.4&&o.position.x<2.9&&o.position.z>9.4&&o.position.z<14.6) o.position.x+=3.4; });
  shadowAll(g); return g; }
