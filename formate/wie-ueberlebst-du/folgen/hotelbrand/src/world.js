import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { PAL, LIGHT, FOG, B, ROOM, HALL, PIPE, FLOOR_H } from './art.js';
const WZ=PIPE.wall;
import { tbox, texMat, worldUV } from './tex.js';
import { makeFire, makeSmoke, makeEmbers, makeWater } from './fire.js';

// ---------------- Koordinaten (Meter) ----------------
// +x = rechts (von der Fassade aus gesehen, Blick auf das Gebäude von der Straße: links), +y = oben, +z = Richtung Straße.
// Boden 12. Stock = y 0. Zimmer der Hauptfigur: x -2.2..2.2, z -5..0, Balkon z 0..1.45. Flur z -6.9..-5 entlang x.
// Aus dem Zimmer in den Flur geschaut (Blick -z): rechts = +x (dort brennt es), links = -x (Fahrstuhl bei x=-6.9).
const rnd=(s=>()=>{ s=(s*16807)%2147483647; return s/2147483647; });
// deterministisches Rauschen je Position -> gleiche Ecken bekommen gleiche Verschiebung (keine Risse zwischen Facetten)
const hpos=(x,y,z,s=1)=>{ const v=Math.sin(Math.round(x*1000)*12.9898+Math.round(y*1000)*78.233+Math.round(z*1000)*37.719+s*4.1)*43758.5453; return v-Math.floor(v); };
const FONT='"DejaVu Sans","Arial",sans-serif';
export function canvasTex(w,h,draw){ const c=document.createElement('canvas'); c.width=w; c.height=h; const x=c.getContext('2d'); draw(x,w,h);
  const t=new THREE.CanvasTexture(c); t.colorSpace=THREE.SRGBColorSpace; t.anisotropy=8; return t; }
const shadowAll=o=>{ o.traverse(m=>{ if(m.isMesh){ m.castShadow=true; m.receiveShadow=true; } }); return o; };
function mesh(geo,mat,x=0,y=0,z=0){ const m=new THREE.Mesh(geo,mat); m.position.set(x,y,z); m.castShadow=m.receiveShadow=true; return m; }
function stdMat(color,o={}){ return new THREE.MeshStandardMaterial({ color, roughness:0.7, metalness:0, envMapIntensity:LIGHT.env, ...o }); }
const tb=(key,w,h,d,x,y,z,extra)=>tbox(key,w,h,d,x,y,z,extra);
// Box mit Textur als Kind einer Gruppe, Position über Gruppe (Geometrie bei 0)
function tb0(key,w,h,d,extra){ return tbox(key,w,h,d,0,0,0,extra); }
// Wand mit rechteckigen Öffnungen. axis 'x': Wandebene z=at, Ausdehnung in x von a0..a1. axis 'z': Ebene x=at, Ausdehnung in z.
function wall(g,key,axis,at,a0,a1,y0,y1,t,holes=[],extra){ const cuts=[a0,a1]; holes.forEach(h=>cuts.push(h.a,h.b)); cuts.sort((p,q)=>p-q);
  const add=(s0,s1,b0,b1)=>{ if(s1-s0<0.005||b1-b0<0.005) return; const c=(s0+s1)/2, cy=(b0+b1)/2;
    g.add(axis==='x'? tb(key,s1-s0,b1-b0,t,c,cy,at,extra) : tb(key,t,b1-b0,s1-s0,at,cy,c,extra)); };
  for(let i=0;i<cuts.length-1;i++){ const s0=cuts[i], s1=cuts[i+1]; const mid=(s0+s1)/2; const h=holes.find(o=>mid>o.a&&mid<o.b);
    if(!h) add(s0,s1,y0,y1); else { add(s0,s1,y0,h.y0); add(s0,s1,h.y1,y1); } } }

// ======================= Himmel (Nacht, Mond, Sterne, Stadtschein) =======================
function buildSky(scene){
  const mat=new THREE.ShaderMaterial({ side:THREE.BackSide, depthWrite:false, fog:false,
    uniforms:{ top:{value:new THREE.Color(PAL.skyTop)}, mid:{value:new THREE.Color(PAL.skyMid)}, hor:{value:new THREE.Color(PAL.skyHor)}, glow:{value:new THREE.Color(PAL.cityGlow)},
      moon:{value:new THREE.Vector3(...LIGHT.sunDir).normalize()}, uT:{value:0} },
    vertexShader:`varying vec3 vD; void main(){ vD=normalize(position); vec4 p=modelViewMatrix*vec4(position,1.); gl_Position=projectionMatrix*p; gl_Position.z=gl_Position.w; }`,
    fragmentShader:`uniform vec3 top,mid,hor,glow,moon; uniform float uT; varying vec3 vD;
      float h2(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
      float n2(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y); }
      float fbm(vec2 p){ float s=0.,a=.5; for(int i=0;i<5;i++){ s+=a*n2(p); p*=2.03; a*=.5; } return s; }
      void main(){ float h=clamp(vD.y,-0.2,1.);
        vec3 col=mix(hor,mid,smoothstep(0.0,0.22,h)); col=mix(col,top,smoothstep(0.2,0.75,h));
        col+=glow*0.55*(1.-smoothstep(-0.02,0.16,h));
        // Sterne
        vec2 sp=vD.xz/(vD.y+0.25)*90.; float st=step(0.9975,h2(floor(sp))); col+=vec3(0.9,0.95,1.)*st*smoothstep(0.12,0.4,h)*0.9;
        // dünne Wolkenschleier, vom Mond beleuchtet
        vec2 cp=vD.xz/(vD.y+0.1)*1.2+vec2(uT*0.01,0.); float c=fbm(cp); float md=max(dot(vD,moon),0.);
        col=mix(col,mix(mid*1.3,vec3(0.45,0.5,0.62),pow(md,6.)),smoothstep(0.55,0.8,c)*0.5*smoothstep(0.05,0.3,h));
        // Mond + Hof
        col+=vec3(0.75,0.82,1.)*pow(md,900.)*6.+vec3(0.35,0.42,0.6)*pow(md,40.)*0.35;
        if(vD.y<-0.05) col=hor*0.5; gl_FragColor=vec4(col,1.); }` });
  const sky=new THREE.Mesh(new THREE.SphereGeometry(900,40,20),mat); sky.renderOrder=-1; sky.frustumCulled=false; scene.add(sky); return sky; }

// ======================= Licht =======================
function buildLights(scene){
  const sun=new THREE.DirectionalLight(LIGHT.sunColor,LIGHT.sun); sun.castShadow=true; sun.shadow.mapSize.set(2048,2048);
  sun.shadow.bias=-0.0004; sun.shadow.normalBias=0.03; sun.shadow.radius=4; scene.add(sun); scene.add(sun.target);
  const hemi=new THREE.HemisphereLight(LIGHT.hemiSky,LIGHT.hemiGround,LIGHT.hemi); scene.add(hemi);
  const fill=new THREE.DirectionalLight(LIGHT.fillColor,LIGHT.fill); fill.position.set(30,20,40); scene.add(fill);
  const rim=new THREE.DirectionalLight(LIGHT.rimColor,LIGHT.rim); rim.position.set(-20,30,-30); scene.add(rim);
  const focus=(x,y,z,r=14)=>{ const d=new THREE.Vector3(...LIGHT.sunDir).normalize(); sun.position.set(x+d.x*60,y+d.y*60,z+d.z*60); sun.target.position.set(x,y,z); sun.target.updateMatrixWorld();
    const c=sun.shadow.camera; c.left=-r; c.right=r; c.top=r; c.bottom=-r; c.near=1; c.far=160; c.updateProjectionMatrix(); };
  focus(0,0,0); return { sun, hemi, fill, rim, focus }; }

// ======================= Fenstertextur (Stadt/Fassade) =======================
function windowTex(cols,rows,seed,{ lit=0.35, warm=true }={}){ const R=rnd(seed);
  return canvasTex(cols*16,rows*24,(x,w,h)=>{ x.fillStyle='#000'; x.fillRect(0,0,w,h);
    for(let r=0;r<rows;r++) for(let c=0;c<cols;c++){ const on=R()<lit; const k=0.4+R()*0.6;
      x.fillStyle= on? (warm? `rgba(255,${190+Math.floor(R()*40)},${110+Math.floor(R()*60)},${k})` : `rgba(170,200,255,${k})`) : 'rgba(30,45,60,0.5)';
      x.fillRect(c*16+3,r*24+4,10,15); } }); }

// ======================= Hotel: Fassade aller Etagen =======================
function buildHotel(scene){
  const g=new THREE.Group(); scene.add(g); const R=rnd(31);
  const top=(B.floors-B.heroFloor)*FLOOR_H; // Dachkante (y)
  const yBot=B.ground;
  const nMod=Math.round((B.x1-B.x0)/B.mod); const modX=i=>B.x0+B.mod*(i+0.5);
  // Fassade (z=0): Pfeiler zwischen den Modulen + Brüstungen/Stürze; Glasflächen dahinter
  const facade=[], slabs=[], balc=[], rails=[], railGlass=[], glassLit=[], glassDark=[], curtains=[];
  const fm=texMat('facade'), sm=texMat('slab'), bm=texMat('balcony');
  const push=(arr,geo)=>arr.push(geo);
  const box=(w,h,d,x,y,z,tile)=>worldUV(new THREE.BoxGeometry(w,h,d).translate(x,y,z),tile);
  for(let f=0; f<B.floors; f++){ const y0=(f-B.heroFloor)*FLOOR_H; const isG=f===0;
    // Deckenplatte als Band
    push(slabs,box(B.x1-B.x0+0.2,0.42,0.3,0,y0-0.21,0.12,sm.userData.tile));
    for(let i=0;i<nMod;i++){ const cx=modX(i); const hero=(f===B.heroFloor&&i===3);
      // Pfeiler links
      push(facade,box(0.5,FLOOR_H-0.42,0.36,cx-B.mod/2+0.25,y0+(FLOOR_H-0.42)/2,0,fm.userData.tile));
      if(isG) continue;
      if(hero){ /* Zimmer 1207 baut seine Fassadenwand selbst */ }
      else {
      // Sturz über der Balkontür
      push(facade,box(B.mod-0.5,FLOOR_H-0.42-2.38,0.3,cx,y0+2.38+(FLOOR_H-0.42-2.38)/2,-0.02,fm.userData.tile));
      // Brüstung/Wand neben der Tür (links und rechts der 3m-Öffnung)
      for(const s of [-1,1]) push(facade,box((B.mod-0.5-3.0)/2,2.38,0.3,cx+s*(1.5+(B.mod-0.5-3.0)/4),y0+1.19,-0.02,fm.userData.tile)); }
      const burning=(f===B.heroFloor&&i>=5);
      if(!hero&&!burning){ const lit=R(); const geo=new THREE.PlaneGeometry(3.0,2.38).translate(cx,y0+1.19,-0.08);
        // Vorhänge halb zu bei manchen Fenstern
        if(R()<0.55){ const cw=0.6+R()*0.7; for(const s of [-1,1]) push(curtains,new THREE.BoxGeometry(cw,2.3,0.04).translate(cx+s*(1.5-cw/2),y0+1.16,-0.05)); }
        if(lit<0.28) push(glassLit,geo); else push(glassDark,geo); }
      // Balkon (Platte + Geländer)
      push(balc,box(3.8,0.18,B.balD,cx,y0-0.09,B.balD/2+0.05,bm.userData.tile));
      push(rails,box(3.8,0.05,0.06,cx,y0+1.02,B.balD+0.02,1)); // Handlauf
      for(const s of [-1,1]) push(rails,box(0.05,1.02,0.05,cx+s*1.87,y0+0.51,B.balD+0.02,1));
      for(const s of [-1,1]) push(rails,box(0.05,1.02,0.05,cx+s*1.87,y0+0.51,0.2,1));
      for(const s of [-1,1]) push(rails,box(0.05,0.05,B.balD-0.2,cx+s*1.87,y0+1.02,B.balD/2+0.1,1));
      push(railGlass,new THREE.BoxGeometry(3.68,0.88,0.02).translate(cx,y0+0.52,B.balD+0.02));
      for(const s of [-1,1]) push(railGlass,new THREE.BoxGeometry(0.02,0.88,B.balD-0.25).translate(cx+s*1.87,y0+0.52,B.balD/2+0.1)); } }
  for(let f=0; f<B.floors; f++){ const y0=(f-B.heroFloor)*FLOOR_H; push(facade,box(0.5,FLOOR_H-0.42,0.36,B.x1-0.25,y0+(FLOOR_H-0.42)/2,0,fm.userData.tile)); }
  // Erdgeschoss: Lobby mit hell erleuchteter Glasfront, Vordach
  const gy=yBot;
  const lobbyGlass=new THREE.Mesh(new THREE.PlaneGeometry(B.x1-B.x0-1,FLOOR_H-0.5),stdMat(0x000000,{ emissive:0xffd9a8, emissiveIntensity:1.4 })); lobbyGlass.position.set(0,gy+1.4,-0.2); g.add(lobbyGlass);
  g.add(tb('facadeDark',12,0.3,3.0,0,gy+3.0,1.4));
  // Dachaufbau + Leuchtschrift
  g.add(tb('facade',B.x1-B.x0+0.2,1.0,12.4,0,top+0.5,-5.9)); g.add(tb('facadeDark',10,2.6,4,-4,top+2.3,-6));
  const sign=canvasTex(1024,256,(x,w,h)=>{ x.fillStyle='#000'; x.fillRect(0,0,w,h); x.fillStyle='#fff'; x.font='bold 190px '+FONT; x.textAlign='center'; x.fillText('HOTEL',w/2,200); });
  const sg=new THREE.Mesh(new THREE.PlaneGeometry(9,2.2),new THREE.MeshBasicMaterial({ map:sign, color:new THREE.Color(0xffd9a0).multiplyScalar(2.2), transparent:true, blending:THREE.AdditiveBlending, depthWrite:false, toneMapped:true }));
  sg.position.set(4,top+2.2,0.25); g.add(sg);
  // Seitenwände und Rückwand mit Fenstergitter (Emissive-Textur)
  const H=top-yBot; const sideT=windowTex(4,B.floors,9,{ lit:0.25 }); sideT.repeat.set(1,1);
  for(const s of [-1,1]){ const m=new THREE.Mesh(new THREE.BoxGeometry(0.4,H,12.2),[texMat('facade'),texMat('facade'),texMat('facade'),texMat('facade'),texMat('facade'),texMat('facade')]);
    m.geometry=worldUV(m.geometry,2.4); m.position.set(s*(B.x1+0.1),yBot+H/2,-6.0); m.castShadow=m.receiveShadow=true; g.add(m); }
  g.add(tb('facade',B.x1-B.x0+0.6,H,0.4,0,yBot+H/2,B.back-0.2));
  const merge=(arr,mat,shadow=true)=>{ if(!arr.length) return null; const mm=new THREE.Mesh(mergeGeometries(arr),mat); mm.castShadow=shadow; mm.receiveShadow=true; g.add(mm); return mm; };
  merge(facade,fm); merge(slabs,sm); merge(balc,bm);
  merge(rails,stdMat(PAL.rail,{ roughness:0.45, metalness:0.6 }));
  const rg=merge(railGlass,new THREE.MeshStandardMaterial({ color:PAL.railGlass, roughness:0.08, metalness:0.1, transparent:true, opacity:0.28, envMapIntensity:0.9, depthWrite:false }),false);
  merge(glassLit,new THREE.MeshStandardMaterial({ color:0x111111, emissive:PAL.winLit, emissiveIntensity:0.9, roughness:0.2 }),false);
  merge(glassDark,new THREE.MeshStandardMaterial({ color:PAL.winDark, roughness:0.08, metalness:0.3, envMapIntensity:1.0 }),false);
  merge(curtains,stdMat(0xc8b89c,{ roughness:0.95 }));
  // Fenster der brennenden Zimmer rechts (x 7..16) im 12. Stock: orange flackernd, eines zerborsten
  // Zimmer x≈9.2 (Modul 5) ausgebrannt-offen: dunkle Innenschale, dort lodern die Flammen; Modul 6 glüht hinter dem Glas
  { const cx=modX(5); const ch=new THREE.Group(); g.add(ch); const dm=stdMat(0x1a1513,{ roughness:1 });
    ch.add(mesh(new THREE.BoxGeometry(4.3,0.05,4.8),dm,cx,0.0,-2.5)); ch.add(mesh(new THREE.BoxGeometry(4.3,0.05,4.8),dm,cx,2.7,-2.5)); ch.add(mesh(new THREE.BoxGeometry(4.3,2.7,0.05),dm,cx,1.35,-4.9));
    for(const s of [-1,1]) ch.add(mesh(new THREE.BoxGeometry(0.05,2.7,4.8),dm,cx+s*2.15,1.35,-2.5)); }
  const fireWin=[]; for(const i of [6]){ const m=new THREE.Mesh(new THREE.PlaneGeometry(3.0,2.38),new THREE.MeshBasicMaterial({ color:new THREE.Color(PAL.fireMid).multiplyScalar(2.5) })); m.position.set(modX(i),1.19,-0.07); g.add(m); fireWin.push(m); }
  return { g, top, fireWin, modX, railGlass:rg }; }

// ======================= Zimmer 1207 (Hauptfigur) =======================
function buildRoom(scene,models){
  const g=new THREE.Group(); scene.add(g); const { x0,x1,z0,z1,h }=ROOM; const bt=ROOM.bath;
  // Boden, Decke
  g.add(tb('floorWood',x1-x0,0.1,z1-z0,0,-0.05,(z0+z1)/2));
  g.add(tb('ceiling',x1-x0+0.4,0.12,z1-z0+0.3,0,h+0.06,(z0+z1)/2));
  // Wände: links (x0), rechts (x1), Flurwand (z0) mit Tür, Fassade (z1) mit 3m-Balkonöffnung
  wall(g,'wallRoom','z',x0-0.1,z0,z1,0,h,0.2);
  wall(g,'wallRoom','z',x1+0.1,z0,z1,0,h,0.2);
  wall(g,'wallRoom','x',z0-0.1,x0-0.2,x1+0.2,0,h,0.2,[{ a:ROOM.doorX-ROOM.doorW/2, b:ROOM.doorX+ROOM.doorW/2, y0:0, y1:2.12 }]);
  wall(g,'facade','x',z1-0.02,x0-0.05,x1+0.05,0,FLOOR_H-0.42,0.28,[{ a:-1.5, b:1.5, y0:0, y1:2.38 }]);
  wall(g,'wallRoom','x',z1-0.17,x0,x1,0,h,0.02,[{ a:-1.5, b:1.5, y0:0, y1:2.38 }]);
  // Holzpaneel hinter dem Bett (linke Wand)
  g.add(tb('panel',0.04,1.25,2.6,x0+0.02,0.62+0.45,-2.2));
  // Sockelleisten
  const skirt=texMat('woodDark'); for(const [w,d,x,z] of [[0.02,z1-z0,x0+0.01,(z0+z1)/2],[0.02,2.75,x1-0.01,-1.375],[x1-x0,0.02,0,z0+0.01]]) g.add(tb('woodDark',w,0.08,d,x,0.04,z));
  // Bad: Wände (x=bt.x0) mit Tür, (z=bt.z1)
  wall(g,'wallRoom','z',bt.x0,bt.z0,bt.z1+0.06,0,h,0.12,[{ a:bt.doorZ-0.42, b:bt.doorZ+0.42, y0:0, y1:2.05 }]);
  wall(g,'wallRoom','x',bt.z1,bt.x0-0.06,x1,0,h,0.12);
  // Badezimmer innen: Fliesen auf Wänden (dünne Verkleidung), Boden
  g.add(tb('tileFloor',bt.x1-bt.x0-0.06,0.02,bt.z1-bt.z0-0.06,(bt.x0+bt.x1)/2+0.03,0.01,(bt.z0+bt.z1)/2));
  g.add(tb('tileWall',0.02,2.2,bt.z1-bt.z0,bt.x1-0.01,1.1,(bt.z0+bt.z1)/2));
  g.add(tb('tileWall',bt.x1-bt.x0,2.2,0.02,(bt.x0+bt.x1)/2,1.1,bt.z0+0.01));
  g.add(tb('tileWall',bt.x1-bt.x0-0.06,2.2,0.02,(bt.x0+bt.x1)/2+0.03,1.1,bt.z1-0.07));
  wall(g,'tileWall','z',bt.x0+0.07,bt.z0,bt.z1-0.06,0,2.2,0.02,[{ a:bt.doorZ-0.42, b:bt.doorZ+0.42, y0:0, y1:2.05 }]);

  // ---------- Zimmertür (dreht nach innen, Scharnier links bei x = doorX - W/2) ----------
  const dW=ROOM.doorW, hx=ROOM.doorX-dW/2;
  const door=new THREE.Group(); door.position.set(hx,0,z0+0.0); g.add(door);
  const leaf=tb('door',dW-0.02,2.08,0.05,dW/2,1.05,0); door.add(leaf);
  const hm=stdMat(PAL.handle,{ roughness:0.3, metalness:0.9 });
  for(const s of [-1,1]){ door.add(mesh(new THREE.BoxGeometry(0.13,0.025,0.025),hm,dW-0.16,1.02,s*0.055)); door.add(mesh(new THREE.CylinderGeometry(0.03,0.03,0.02,12).rotateX(Math.PI/2),hm,dW-0.1,1.02,s*0.032)); }
  // Spion + Fluchtplan-Schild innen
  door.add(mesh(new THREE.CylinderGeometry(0.012,0.012,0.06,8).rotateX(Math.PI/2),hm,dW/2,1.55,0));
  const plan=canvasTex(256,360,(x,w,h)=>{ x.fillStyle='#f4f1e8'; x.fillRect(0,0,w,h); x.fillStyle='#1d7a46'; x.fillRect(0,0,w,46); x.fillStyle='#fff'; x.font='bold 26px '+FONT; x.fillText('FLUCHTWEG',30,33);
    x.strokeStyle='#333'; x.lineWidth=3; x.strokeRect(20,70,216,240); x.beginPath(); x.moveTo(20,190); x.lineTo(236,190); x.stroke(); x.fillStyle='#1d7a46'; x.beginPath(); x.moveTo(60,180); x.lineTo(40,190); x.lineTo(60,200); x.fill(); x.fillStyle='#c00'; x.beginPath(); x.arc(128,170,8,0,7); x.fill(); });
  const pm=new THREE.Mesh(new THREE.PlaneGeometry(0.24,0.34),stdMat(0xffffff,{ map:plan, roughness:0.6 })); pm.position.set(dW/2,1.35,0.028); door.add(pm);
  shadowAll(door);
  // Türrahmen (Zimmerseite + Flurseite)
  const fr=stdMat(PAL.doorFrame,{ roughness:0.6 });
  for(const zz of [z0+0.005,z0-0.205]){ g.add(mesh(new THREE.BoxGeometry(0.07,2.16,0.03),fr,hx-0.035,1.08,zz)); g.add(mesh(new THREE.BoxGeometry(0.07,2.16,0.03),fr,hx+dW+0.035,1.08,zz)); g.add(mesh(new THREE.BoxGeometry(dW+0.14,0.07,0.03),fr,ROOM.doorX,2.155,zz)); }
  // Lichtspalt unter der Tür (Flurseite, flackert orange)
  const gap=new THREE.Mesh(new THREE.PlaneGeometry(dW,0.03),new THREE.MeshBasicMaterial({ color:new THREE.Color(PAL.fireMid).multiplyScalar(3) })); gap.position.set(ROOM.doorX,0.012,z0-0.14); g.add(gap);
  // Badtür (dreht ins Bad, Scharnier bei z = doorZ-0.42)
  const bdoor=new THREE.Group(); bdoor.position.set(bt.x0,0,bt.doorZ-0.42); g.add(bdoor);
  bdoor.add(tb('door',0.04,2.02,0.82,0,1.02,0.41)); bdoor.add(mesh(new THREE.BoxGeometry(0.06,0.025,0.12),hm,-0.03,1.0,0.72)); shadowAll(bdoor); bdoor.rotation.y=1.35;

  // ---------- Bett (Kopfteil an der linken Wand, Liegerichtung +x) ----------
  const bed=new THREE.Group(); bed.position.set(x0,0,-2.2); g.add(bed);
  bed.add(tb('woodDark',2.1,0.32,1.7,1.05,0.16,0)); // Gestell
  bed.add(tb('woodDark',0.08,1.15,1.8,0.04,0.58,0)); // Kopfteil
  bed.add(tb('fabric',0.06,0.7,1.7,0.1,0.75,0,{ color:0x8a7a6a })); // gepolstert
  const mattress=tb('linen',2.0,0.22,1.62,1.06,0.43,0,{ color:0xe9e6de }); bed.add(mattress);
  const sheet=tb('linen',2.02,0.03,1.66,1.06,0.555,0,{ color:PAL.sheet }); bed.add(sheet);
  const duvet=new THREE.Group(); bed.add(duvet);
  { const dg=new THREE.BoxGeometry(1.55,0.2,1.72,6,1,6).toNonIndexed(); const p=dg.attributes.position; const R=rnd(5);
    for(let i=0;i<p.count;i++){ const y=p.getY(i); if(y>0) p.setY(i,y+0.03*Math.sin(p.getX(i)*5+p.getZ(i)*3)+0.02*hpos(p.getX(i),y,p.getZ(i),5)); if(Math.abs(p.getZ(i))>0.85) p.setY(i,p.getY(i)-0.12); }
    dg.computeVertexNormals(); const d=new THREE.Mesh(worldUV(dg,0.5),texMat('linen',{ color:PAL.duvet, flatShading:true })); d.position.set(1.42,0.64,0); d.castShadow=d.receiveShadow=true; duvet.add(d);
    duvet.add(tb('fabric',0.45,0.04,1.76,1.85,0.72,0,{ color:PAL.throwRed })); }
  const pillows=[]; for(const s of [-0.6,0.6]){ const pg=new THREE.SphereGeometry(1,10,6); pg.scale(0.2,0.08,0.34); const p=new THREE.Mesh(pg,texMat('linen',{ color:PAL.pillow, flatShading:true })); p.position.set(0.17,0.7,s*0.42); p.rotation.z=1.0; p.castShadow=p.receiveShadow=true; bed.add(p); pillows.push(p); }
  // Nachttische + Lampen (warm, gedimmt)
  const nights=[]; for(const zz of [-3.35,-1.05]){ const n=models.side_table_01.clone(); n.position.set(x0+0.32,0,zz); n.rotation.y=Math.PI/2; n.scale.setScalar(0.85); g.add(n); nights.push(n);
    const lamp=new THREE.Group(); lamp.position.set(x0+0.32,0.47,zz); g.add(lamp);
    lamp.add(mesh(new THREE.CylinderGeometry(0.06,0.08,0.03,10),stdMat(0x2a2a2a,{ metalness:0.6, roughness:0.4 }),0,0.015,0));
    lamp.add(mesh(new THREE.CylinderGeometry(0.012,0.012,0.3,6),stdMat(0x2a2a2a,{ metalness:0.6, roughness:0.4 }),0,0.17,0));
    const shade=new THREE.Mesh(new THREE.CylinderGeometry(0.1,0.14,0.18,10,1,true),new THREE.MeshStandardMaterial({ color:0xf1e2c4, emissive:0xffc888, emissiveIntensity:0.9, side:THREE.DoubleSide, roughness:0.9 })); shade.position.y=0.36; lamp.add(shade); }
  const lampL=new THREE.PointLight(LIGHT.lamp,2.2,6,1.8); lampL.position.set(x0+0.35,0.95,-1.05); g.add(lampL);
  // Wecker auf dem Nachttisch (rote Ziffern)
  const clk=canvasTex(128,64,(x,w,h)=>{ x.fillStyle='#111'; x.fillRect(0,0,w,h); x.fillStyle='#ff2a1a'; x.font='bold 40px '+FONT; x.fillText('3:12',14,46); });
  const alarm=new THREE.Mesh(new THREE.BoxGeometry(0.14,0.07,0.07),[stdMat(0x1b1b1b),stdMat(0x1b1b1b),stdMat(0x1b1b1b),stdMat(0x1b1b1b),stdMat(0x111111,{ emissive:0xffffff, emissiveMap:clk, emissiveIntensity:1.2 }),stdMat(0x1b1b1b)]);
  alarm.position.set(x0+0.28,0.505,-3.25); alarm.rotation.y=Math.PI/2; g.add(alarm);
  // Teppich unter dem Bett
  g.add(tb('rug',2.4,0.012,2.6,-0.85,0.006,-2.2));
  // Sessel am Fenster (rechts), Beistelltisch, Pflanze, Wanduhr, Sideboard + TV an der Badwand
  const chair=models.modern_arm_chair_01.clone(); chair.position.set(-0.85,0,-0.72); chair.rotation.y=3.06; g.add(chair);
  const ct=models.coffee_table_round_01.clone(); ct.scale.setScalar(0.42); ct.position.set(1.75,0,-1.35); g.add(ct);
  const plant=models.potted_plant_02.clone(); plant.position.set(1.85,0,-0.3); plant.scale.setScalar(1.25); g.add(plant);
  g.add(tb('woodDark',1.4,0.5,0.42,1.35,0.25,bt.z1+0.27));
  const tv=new THREE.Mesh(new THREE.BoxGeometry(1.1,0.64,0.04),stdMat(0x0d0f12,{ roughness:0.15, metalness:0.3, envMapIntensity:0.8 })); tv.position.set(1.35,1.35,bt.z1+0.09); tv.castShadow=true; g.add(tv);
  // Wanduhr (eigenes Ziffernblatt, Zeiger drehbar)
  const clock=new THREE.Group(); clock.position.set(x1-0.03,1.95,-1.55); clock.rotation.y=-Math.PI/2; g.add(clock); const CR=0.27;
  const face=canvasTex(512,512,(x,w,h)=>{ x.fillStyle='#f3efe6'; x.beginPath(); x.arc(256,256,256,0,7); x.fill(); x.fillStyle='#1d1d1d'; x.textAlign='center'; x.font='bold 64px '+FONT;
    for(let i=1;i<=12;i++){ const a=i/12*Math.PI*2; x.fillText(String(i),256+Math.sin(a)*188,256-Math.cos(a)*188+22); }
    for(let i=0;i<60;i++){ const a=i/60*Math.PI*2; const r0=i%5?228:216; x.lineWidth=i%5?3:7; x.beginPath(); x.moveTo(256+Math.sin(a)*r0,256-Math.cos(a)*r0); x.lineTo(256+Math.sin(a)*244,256-Math.cos(a)*244); x.strokeStyle='#1d1d1d'; x.stroke(); } });
  clock.add(mesh(new THREE.CircleGeometry(CR,48),stdMat(0xffffff,{ map:face, roughness:0.5 }),0,0,0.012));
  clock.add(mesh(new THREE.TorusGeometry(CR+0.012,0.022,8,40),stdMat(0x2a2b2e,{ roughness:0.35, metalness:0.7 }),0,0,0.015));
  clock.add(mesh(new THREE.CylinderGeometry(CR+0.01,CR+0.01,0.02,40).rotateX(Math.PI/2),stdMat(0x2a2b2e,{ roughness:0.4, metalness:0.6 }),0,0,0));
  const handM=stdMat(0x151515,{ roughness:0.4 }); const hands={};
  const hand=(len,wd,z,m=handM)=>{ const h=new THREE.Group(); h.position.z=z; const b=mesh(new THREE.BoxGeometry(wd,len,0.006),m,0,len/2-0.03,0); h.add(b); clock.add(h); return h; };
  hands.hour=hand(CR*0.55,0.022,0.03); hands.min=hand(CR*0.82,0.014,0.036); hands.sec=hand(CR*0.88,0.005,0.042,stdMat(0xc0281e,{ roughness:0.4 }));
  clock.add(mesh(new THREE.CylinderGeometry(0.014,0.014,0.02,12).rotateX(Math.PI/2),stdMat(0xc0281e),0,0,0.045));
  const glassC=new THREE.Mesh(new THREE.CircleGeometry(CR,48),new THREE.MeshStandardMaterial({ color:0xffffff, roughness:0.05, transparent:true, opacity:0.08, envMapIntensity:1.2, depthWrite:false })); glassC.position.z=0.05; clock.add(glassC);
  // Bild über dem Bett
  const art=canvasTex(512,320,(x,w,h)=>{ const gr=x.createLinearGradient(0,0,0,h); gr.addColorStop(0,'#c9824f'); gr.addColorStop(0.55,'#e8c38e'); gr.addColorStop(0.56,'#3d5a6a'); gr.addColorStop(1,'#203440'); x.fillStyle=gr; x.fillRect(0,0,w,h);
    x.fillStyle='#f6e0b0'; x.beginPath(); x.arc(330,150,40,0,7); x.fill(); x.fillStyle='#24323a'; x.beginPath(); x.moveTo(0,190); x.lineTo(120,120); x.lineTo(230,180); x.lineTo(360,110); x.lineTo(512,175); x.lineTo(512,320); x.lineTo(0,320); x.fill(); });
  const pic=new THREE.Mesh(new THREE.BoxGeometry(0.03,0.62,1.0),[stdMat(0x1a1a1a),stdMat(0x1a1a1a,{ map:art }),stdMat(0x1a1a1a),stdMat(0x1a1a1a),stdMat(0x1a1a1a),stdMat(0x1a1a1a)]);
  pic.position.set(x0+0.03,1.85,-2.2); pic.castShadow=true; g.add(pic);
  // Vorhänge an der Balkontür
  const cm=texMat('fabric',{ color:PAL.curtain }); for(const s of [-1,1]){ const cg=new THREE.BoxGeometry(0.5,2.5,0.06,8,1,1).toNonIndexed(); const p=cg.attributes.position; for(let i=0;i<p.count;i++) p.setZ(i,p.getZ(i)+Math.sin(p.getX(i)*28)*0.05); cg.computeVertexNormals();
    const c=new THREE.Mesh(worldUV(cg,0.5),cm); c.position.set(s*1.8,1.3,-0.22); c.castShadow=c.receiveShadow=true; g.add(c); }
  g.add(mesh(new THREE.BoxGeometry(4.3,0.04,0.04),stdMat(0x333333,{ metalness:0.7, roughness:0.4 }),0,2.6,-0.22));
  // Balkontür: zwei Glasflügel (rechter offen in Option 2)
  const gm=new THREE.MeshStandardMaterial({ color:0x9fb6c4, roughness:0.05, metalness:0.1, transparent:true, opacity:0.16, envMapIntensity:1.2, depthWrite:false });
  const frM=stdMat(0x2f3338,{ roughness:0.4, metalness:0.6 });
  const leaves=[]; for(const s of [-1,1]){ const L=new THREE.Group(); L.position.set(s*0.75,0,-0.03); g.add(L);
    L.add(mesh(new THREE.BoxGeometry(1.5,2.36,0.02),gm,0,1.19,0)); L.children[0].castShadow=false;
    for(const [w,hh,x,y] of [[1.5,0.05,0,0.03],[1.5,0.05,0,2.35],[0.05,2.36,-0.73,1.19],[0.05,2.36,0.73,1.19]]) L.add(mesh(new THREE.BoxGeometry(w,hh,0.05),frM,x,y,0)); leaves.push(L); }
  // Deckenleuchten (Spots, aus) + Rauchmelder in der Zimmermitte
  for(const [x,z] of [[-0.6,-1.2],[-0.6,-3.2],[1.0,-1.2]]) g.add(mesh(new THREE.CylinderGeometry(0.06,0.06,0.01,12),stdMat(0xdddddd,{ emissive:0xfff0d8, emissiveIntensity:0.05 }),x,h-0.005,z));
  const det=new THREE.Group(); det.position.set(-0.3,h,-2.0); g.add(det);
  det.add(mesh(new THREE.CylinderGeometry(0.075,0.08,0.035,20),stdMat(0xf2f1ec,{ roughness:0.5 }),0,-0.018,0));
  det.add(mesh(new THREE.CylinderGeometry(0.05,0.06,0.012,20),stdMat(0xe2e1dc,{ roughness:0.5 }),0,-0.04,0));
  for(let i=0;i<10;i++){ const a=i/10*Math.PI*2; det.add(mesh(new THREE.BoxGeometry(0.004,0.02,0.02),stdMat(0x9a9a96),Math.cos(a)*0.067,-0.02,Math.sin(a)*0.067)); }
  const led=new THREE.Mesh(new THREE.SphereGeometry(0.008,8,6),new THREE.MeshBasicMaterial({ color:0xff1a10 })); led.position.set(0.035,-0.047,0.02); det.add(led);
  const ledL=new THREE.PointLight(0xff2010,0,1.2,2); ledL.position.set(0.035,-0.08,0.02); det.add(ledL);
  // Bad-Einrichtung: Waschtisch an der Wand z=bt.z1 (Blick +z), Spiegel, WC, Dusche, Handtücher
  const vX=1.45, vZ=bt.z1-0.33;
  g.add(tb('woodDark',1.0,0.12,0.5,vX,0.82,vZ+0.02));
  g.add(tb('wood',0.96,0.5,0.46,vX,0.52,vZ+0.04));
  const basin=new THREE.Mesh(new THREE.CylinderGeometry(0.22,0.17,0.14,16,1,false),texMat('porcelain')); basin.position.set(vX,0.95,vZ); basin.castShadow=basin.receiveShadow=true; g.add(basin);
  const bowl=new THREE.Mesh(new THREE.CylinderGeometry(0.19,0.14,0.02,16),stdMat(0xc9d4da,{ roughness:0.1 })); bowl.position.set(vX,1.02,vZ); g.add(bowl);
  const tap=new THREE.Group(); tap.position.set(vX,0.88,vZ+0.24); g.add(tap); const chrome=texMat('chrome');
  tap.add(mesh(new THREE.CylinderGeometry(0.022,0.026,0.26,10),chrome,0,0.13+0.08,0)); const spout=mesh(new THREE.CylinderGeometry(0.016,0.016,0.16,8).rotateX(Math.PI/2),chrome,0,0.33,-0.07); tap.add(spout);
  tap.add(mesh(new THREE.BoxGeometry(0.03,0.02,0.1),chrome,0,0.35,0.03));
  const mirror=new THREE.Mesh(new THREE.PlaneGeometry(0.95,0.85),new THREE.MeshStandardMaterial({ color:PAL.mirror, roughness:0.02, metalness:1, envMapIntensity:1.0 })); mirror.position.set(vX,1.62,bt.z1-0.085); mirror.rotation.y=Math.PI; g.add(mirror);
  const bathL=new THREE.PointLight(0xffe2c0,1.4,4.5,1.8); bathL.position.set(1.3,2.3,-3.9); g.add(bathL);
  g.add(mesh(new THREE.BoxGeometry(0.95,0.04,0.06),stdMat(0x000000,{ emissive:0xfff0d8, emissiveIntensity:2.0 }),vX,2.08,bt.z1-0.1));
  // WC
  const wc=new THREE.Group(); wc.position.set(2.0,0,-4.35); g.add(wc); const pc=texMat('porcelain');
  wc.add(mesh(new THREE.CylinderGeometry(0.17,0.14,0.4,12),pc,0,0.2,0)); wc.add(mesh(new THREE.BoxGeometry(0.16,0.45,0.42),pc,0.12,0.62,0)); wc.add(mesh(new THREE.CylinderGeometry(0.19,0.19,0.03,12),pc,0,0.42,0)); shadowAll(wc);
  // Dusche (Glas) in der Ecke
  const sg=new THREE.Mesh(new THREE.BoxGeometry(0.02,2.0,0.9),gm); sg.position.set(1.25,1.0,-4.55); g.add(sg);
  g.add(tb('tileFloor',0.8,0.04,0.85,0.85,0.02,-4.55,{ color:0xbcc4c8 }));
  g.add(mesh(new THREE.CylinderGeometry(0.1,0.1,0.02,14),chrome,0.85,2.05,-4.75));
  // Handtuchhalter + Handtücher an der rechten Badwand
  g.add(mesh(new THREE.CylinderGeometry(0.012,0.012,0.6,8).rotateX(Math.PI/2),chrome,bt.x1-0.07,1.3,-3.65));
  const towels=[]; for(const zz of [-3.82,-3.48]){ const t=tb('linen',0.06,0.62,0.3,bt.x1-0.09,1.0,zz,{ color:PAL.towel }); g.add(t); towels.push(t); }
  // Nasse Bettwäsche (Bündel in den Händen, Rolle am Türspalt)
  const wetM=texMat('linen',{ color:PAL.sheet, flatShading:true, roughness:0.85 });
  const bundleGeo=new THREE.IcosahedronGeometry(0.13,1).toNonIndexed(); { const p=bundleGeo.attributes.position; const R=rnd(3); for(let i=0;i<p.count;i++){ const x=p.getX(i),y=p.getY(i),z=p.getZ(i); p.setXYZ(i,x*(1.3+hpos(x,y,z,1)*0.2),y*(0.75+hpos(x,y,z,2)*0.2),z*(1.0+hpos(x,y,z,3)*0.2)); } bundleGeo.computeVertexNormals(); }
  const bundle=new THREE.Mesh(worldUV(bundleGeo,0.4),wetM); bundle.castShadow=true; bundle.visible=false; scene.add(bundle);
  // Hängende Stoffbahn unter dem Bündel (tropft)
  const drape=new THREE.Mesh(new THREE.BoxGeometry(0.26,0.3,0.035,4,6,1).translate(0,-0.15,0),wetM); drape.castShadow=true; drape.visible=false; scene.add(drape);
  const roll=new THREE.Mesh((()=>{ const r=new THREE.CylinderGeometry(0.085,0.085,dW+0.1,10,6).toNonIndexed(); const p=r.attributes.position; const R=rnd(8); for(let i=0;i<p.count;i++){ const k=0.85+0.25*Math.sin(p.getY(i)*14+hpos(0,p.getY(i),0,8)*6); p.setX(i,p.getX(i)*k); p.setZ(i,p.getZ(i)*k); } r.rotateZ(Math.PI/2); r.computeVertexNormals(); return worldUV(r,0.4); })(),wetM);
  roll.position.set(ROOM.doorX,0.07,z0+0.1); roll.castShadow=true; roll.visible=false; g.add(roll);
  return { g, door, gap, bdoor, bed, duvet, sheet, pillows, chair, clock, hands, det, led, ledL, lampL, bathL, leaves, tap, basin, bundle, drape, roll, wetM, towels, vX, vZ, mattress }; }

// ======================= Flur (12. Stock) =======================
function buildHall(scene){
  const g=new THREE.Group(); scene.add(g); const { z0,z1,x0,x1,h,liftX }=HALL; const zc=(z0+z1)/2; const R=rnd(17);
  g.add(tb('carpetHall',x1-x0,0.1,z1-z0,0,-0.05,zc));
  // Teppich-Bordüre
  for(const zz of [z0+0.14,z1-0.14]) g.add(tb('carpetHall',x1-x0,0.004,0.08,0,0.002,zz,{ color:0xd8b06a }));
  g.add(tb('ceiling',x1-x0,0.12,z1-z0+0.2,0,h+0.06,zc));
  // Wände: Nordwand (z0, gegenüber) mit Türen + Fahrstuhl, Südwand (z1, Zimmerseite) ist die Zimmerwand -> eigene Flurseite mit Türen
  const doorsN=[], doorsS=[]; const mods=[-13.8,-9.2,-4.6,0,4.6,9.2,13.8];
  mods.forEach(cx=>{ if(Math.abs(cx-liftX)>1.5) doorsN.push(cx+0.3); if(Math.abs(cx)>0.1) doorsS.push(cx-0.55); });
  const holesN=doorsN.map(x=>({ a:x-0.46, b:x+0.46, y0:0, y1:2.12 })); holesN.push({ a:liftX-0.62, b:liftX+0.62, y0:0, y1:2.15 });
  wall(g,'wallHall','x',z0-0.1,x0,x1,0,h,0.2,holesN);
  const holesS=doorsS.map(x=>({ a:x-0.46, b:x+0.46, y0:0, y1:2.12 })); holesS.push({ a:ROOM.doorX-ROOM.doorW/2, b:ROOM.doorX+ROOM.doorW/2, y0:0, y1:2.12 });
  // Südwand Flurseite: Verkleidung (die eigentliche Zimmerwand gehört zum Zimmer) – nur außerhalb des Zimmers 1207
  wall(g,'wallHall','x',z1+0.1,x0,ROOM.x0-0.2,0,h,0.2,holesS.filter(o=>o.b<ROOM.x0)); wall(g,'wallHall','x',z1+0.1,ROOM.x1+0.2,x1,0,h,0.2,holesS.filter(o=>o.a>ROOM.x1));
  wall(g,'wallHall','x',z1-0.005,ROOM.x0-0.2,ROOM.x1+0.2,0,h,0.01,[{ a:ROOM.doorX-ROOM.doorW/2, b:ROOM.doorX+ROOM.doorW/2, y0:0, y1:2.12 }]);
  // Stirnwände mit Fenster
  for(const s of [-1,1]){ wall(g,'wallHall','z',s*(x1+0.1),z0,z1,0,h,0.2,[{ a:zc-0.5, b:zc+0.5, y0:0.9, y1:2.2 }]);
    const w=new THREE.Mesh(new THREE.PlaneGeometry(1,1.3),stdMat(0x0b1420,{ roughness:0.05, metalness:0.4, envMapIntensity:1 })); w.position.set(s*(x1+0.02),1.55,zc); w.rotation.y=-s*Math.PI/2; g.add(w); }
  // Holz-Lambris + Handlauf
  for(const [zz,s] of [[z0+0.005,1],[z1-0.005,-1]]){ const L=new THREE.Group(); g.add(L);
    const holes=(s>0?holesN:[...holesS,{ a:ROOM.doorX-ROOM.doorW/2, b:ROOM.doorX+ROOM.doorW/2 }]).map(o=>({ ...o, y0:0, y1:2 }));
    wall(L,'panel','x',zz,x0,x1,0,0.92,0.012,holes); wall(L,'woodDark','x',zz+s*0.012,x0,x1,0.9,0.95,0.03,holes); }
  // Türen (alle geschlossen) mit Zimmernummern
  const doorObj=(x,zz,face,num)=>{ const d=new THREE.Group(); d.position.set(x,0,zz); d.rotation.y=face; g.add(d);
    d.add(tb0('door',0.9,2.08,0.05)); d.children[0].position.set(0,1.05,0);
    d.add(mesh(new THREE.BoxGeometry(0.13,0.025,0.03),stdMat(PAL.handle,{ roughness:0.3, metalness:0.9 }),0.3,1.02,0.04));
    d.add(mesh(new THREE.BoxGeometry(0.07,0.12,0.02),stdMat(0x222222,{ roughness:0.4 }),0.3,1.2,0.035));
    const nt=canvasTex(128,64,(c,w,h)=>{ c.fillStyle='#c9b27a'; c.fillRect(0,0,w,h); c.fillStyle='#2a2116'; c.font='bold 40px '+FONT; c.textAlign='center'; c.fillText(num,w/2,46); });
    const n=new THREE.Mesh(new THREE.PlaneGeometry(0.2,0.1),stdMat(0xffffff,{ map:nt, roughness:0.35, metalness:0.5 })); n.position.set(0,1.62,0.03); d.add(n);
    const fr=stdMat(PAL.doorFrame,{ roughness:0.6 }); d.add(mesh(new THREE.BoxGeometry(0.07,2.16,0.04),fr,-0.49,1.08,0.01)); d.add(mesh(new THREE.BoxGeometry(0.07,2.16,0.04),fr,0.49,1.08,0.01)); d.add(mesh(new THREE.BoxGeometry(1.05,0.07,0.04),fr,0,2.15,0.01));
    shadowAll(d); return d; };
  doorsN.forEach((x,i)=>doorObj(x,z0+0.075,0,'12'+String(20+i).padStart(2,'0')));
  doorsS.forEach((x,i)=>doorObj(x,z1-0.075,Math.PI,'12'+String(1+i+(x>0?1:0)).padStart(2,'0')));
  // Nummernschild 1207 auf der Flurseite der Zimmertür + Rahmen
  { const nt=canvasTex(128,64,(c,w,h)=>{ c.fillStyle='#c9b27a'; c.fillRect(0,0,w,h); c.fillStyle='#2a2116'; c.font='bold 40px '+FONT; c.textAlign='center'; c.fillText('1207',w/2,46); });
    const n=new THREE.Mesh(new THREE.PlaneGeometry(0.2,0.1),stdMat(0xffffff,{ map:nt, roughness:0.35, metalness:0.5 })); n.position.set(ROOM.doorX+0.75,1.62,z1-0.02); n.rotation.y=Math.PI; g.add(n); }
  // ---------- Fahrstuhl (Nordwand, Türen sehen nach +z) ----------
  const lift=new THREE.Group(); lift.position.set(liftX,0,z0); g.add(lift);
  const st=texMat('liftSteel'); lift.add(tb('liftSteel',1.5,2.45,0.06,0,1.225,0.03)); // Rahmenplatte (mit Loch -> durch Teile ersetzt)
  lift.children[0].visible=false;
  for(const [w,hh,x,y] of [[0.14,2.3,-0.62,1.15],[0.14,2.3,0.62,1.15],[1.38,0.18,0,2.24]]) lift.add(tb('liftSteel',w,hh,0.08,x,y,0.04));
  const shaft=new THREE.Group(); lift.add(shaft); // Kabine (dunkel, dort brennt es)
  shaft.add(tb('metalDark',1.2,2.2,0.05,0,1.1,-1.4)); shaft.add(tb('metalDark',0.05,2.2,1.4,-0.6,1.1,-0.7)); shaft.add(tb('metalDark',0.05,2.2,1.4,0.6,1.1,-0.7)); shaft.add(tb('metalDark',1.2,0.05,1.4,0,0.0,-0.7)); shaft.add(tb('metalDark',1.2,0.05,1.4,0,2.2,-0.7));
  const ldoors=[]; for(const s of [-1,1]){ const d=tb0('liftSteel',0.55,2.12,0.04); const dg=new THREE.Group(); dg.add(d); d.position.set(0,1.06,0); dg.position.set(s*0.275,0,0.02); lift.add(dg); ldoors.push(dg); }
  // Anzeige "12" + Pfeile, Rufknopf
  const ind=canvasTex(256,96,(c,w,h)=>{ c.fillStyle='#0a0a0a'; c.fillRect(0,0,w,h); c.fillStyle='#ff6a2a'; c.font='bold 64px '+FONT; c.textAlign='center'; c.fillText('▲ 12 ▼',w/2,70); });
  const im=new THREE.Mesh(new THREE.PlaneGeometry(0.5,0.18),stdMat(0x000000,{ emissive:0xffffff, emissiveMap:ind, emissiveIntensity:1.4 })); im.position.set(0,2.5,0.03); lift.add(im);
  lift.add(tb('liftSteel',0.12,0.26,0.03,0.9,1.15,0.02)); lift.add(mesh(new THREE.CylinderGeometry(0.025,0.025,0.02,12).rotateX(Math.PI/2),stdMat(0x000000,{ emissive:0xffb050, emissiveIntensity:2 }),liftX>0?0:0.9,1.2,0.04));
  const ls=canvasTex(256,64,(c,w,h)=>{ c.fillStyle='#2a2e33'; c.fillRect(0,0,w,h); c.fillStyle='#e8e8e8'; c.font='bold 34px '+FONT; c.textAlign='center'; c.fillText('AUFZUG',w/2,45); });
  const lsm=new THREE.Mesh(new THREE.PlaneGeometry(0.6,0.15),stdMat(0xffffff,{ map:ls })); lsm.position.set(-1.25,2.0,0.02); lift.add(lsm);
  shadowAll(lift);
  // Notausgang-Schilder (grün leuchtend) über den Stirnwänden
  const ex=canvasTex(256,96,(c,w,h)=>{ c.fillStyle='#14a85a'; c.fillRect(0,0,w,h); c.fillStyle='#fff'; c.font='bold 30px '+FONT; c.textAlign='center'; c.fillText('NOTAUSGANG',w/2+20,58); c.fillRect(18,26,30,44); });
  for(const s of [-1,1]){ const e=new THREE.Mesh(new THREE.BoxGeometry(0.42,0.16,0.04),[stdMat(0x111),stdMat(0x111),stdMat(0x111),stdMat(0x111),stdMat(0x000000,{ emissive:0xffffff, emissiveMap:ex, emissiveIntensity:1.6 }),stdMat(0x111)]); e.position.set(s*(x1-0.2),2.45,zc); e.rotation.y=-s*Math.PI/2; g.add(e); }
  // Deckenleuchten (Emissive-Scheiben) + Wandleuchten
  const ceilLamps=[]; for(let x=x0+1.5;x<x1;x+=3.0){ const m=new THREE.Mesh(new THREE.CylinderGeometry(0.16,0.16,0.02,16),new THREE.MeshStandardMaterial({ color:0x222222, emissive:0xffe2b8, emissiveIntensity:1.6 })); m.position.set(x,h-0.01,zc); g.add(m); ceilLamps.push(m); }
  const sconce=[]; for(const x of [-12,-3.0,3.6,12]){ const s=new THREE.Group(); s.position.set(x,1.7,z0+0.02); g.add(s);
    s.add(mesh(new THREE.BoxGeometry(0.12,0.2,0.05),stdMat(0x3a2a1a,{ metalness:0.5, roughness:0.5 }),0,0,0.025));
    s.add(mesh(new THREE.CylinderGeometry(0.07,0.1,0.18,10,1,true),new THREE.MeshStandardMaterial({ color:0xf1e2c4, emissive:0xffc888, emissiveIntensity:1.2, side:THREE.DoubleSide }),0,0.08,0.1)); sconce.push(s); }
  // Bilder an der Wand
  const pics=[['#2c4b5e','#d9a35a'],['#6b3a2a','#e6cf9a'],['#3e5a3a','#d8c49a']];
  for(const [x,i] of [[-4.6+2.2,0],[2.4,1],[-11.4,2],[11.2,0]]){ const [a,b]=pics[i]; const t=canvasTex(256,192,(c,w,h)=>{ c.fillStyle=a; c.fillRect(0,0,w,h); c.fillStyle=b; c.beginPath(); c.arc(w*0.6,h*0.45,h*0.28,0,7); c.fill(); c.fillStyle='rgba(0,0,0,0.35)'; c.fillRect(0,h*0.7,w,h*0.3); });
    const p=new THREE.Mesh(new THREE.BoxGeometry(0.8,0.6,0.03),[stdMat(0x1a1410),stdMat(0x1a1410),stdMat(0x1a1410),stdMat(0x1a1410),stdMat(0xffffff,{ map:t }),stdMat(0x1a1410)]); p.position.set(x,1.65,z0+0.02); p.castShadow=true; g.add(p); }
  // Feuerlöscher-Kasten + kleine Konsole mit Pflanze
  g.add(tb('metal',0.4,0.6,0.15,4.6+1.4,1.0,z0+0.08,{ color:0xb0201c }));
  const hallL=[]; for(const x of [-6.0,-1.2,4.2]){ const l=new THREE.PointLight(LIGHT.hall,1.6,7,1.6); l.position.set(x,2.45,zc); g.add(l); hallL.push(l); }
  return { g, lift, ldoors, shaft, ceilLamps, hallL, sconce }; }

// ======================= Fallrohr mit Halterungen (rechts neben dem Balkon) =======================
function buildPipe(scene){ const g=new THREE.Group(); scene.add(g); const pm=texMat('metal'), bm=stdMat(PAL.bracket,{ roughness:0.5, metalness:0.7 }), scm=stdMat(PAL.screw,{ roughness:0.3, metalness:0.9 });
  const top=(B.floors-B.heroFloor)*FLOOR_H+0.3;
  // oberer fester Teil, abreißendes Stück (y 1.2 .. -6.0), unterer fester Teil
  const yA=1.2, yB=-6.0;
  const pipeGeo=(y0,y1)=>{ const c=new THREE.CylinderGeometry(PIPE.r,PIPE.r,y1-y0,10,1); c.translate(0,(y0+y1)/2,0); return worldUV(c,0.6); };
  const upper=new THREE.Mesh(pipeGeo(yA,top),pm); upper.position.set(PIPE.x,0,PIPE.z); g.add(upper);
  const lower=new THREE.Mesh(pipeGeo(B.ground,yB-0.02),pm); lower.position.set(PIPE.x,0,PIPE.z); g.add(lower);
  // Rinne oben am Dach
  g.add(tb('metal',1.2,0.14,0.18,PIPE.x-0.4,top,PIPE.z));
  const seg=new THREE.Group(); seg.position.set(PIPE.x,yB,PIPE.z); g.add(seg); // Pivot unten
  const sm=new THREE.Mesh(pipeGeo(0,yA-yB),pm); seg.add(sm);
  // Muffen
  for(let y=yB+0.8;y<yA;y+=2.4) seg.add(mesh(new THREE.CylinderGeometry(PIPE.r+0.012,PIPE.r+0.012,0.08,10),pm,0,y-yB,0));
  // Halterungen: Schelle (am Rohr) + Wandplatte (an der Wand) + 2 Schrauben; alle 1.6m
  const brackets=[]; const all=[];
  for(let y=B.ground+1.0;y<top;y+=1.6){ const onSeg=y<yA&&y>yB; const band=mesh(new THREE.TorusGeometry(PIPE.r+0.012,0.012,6,14).rotateX(Math.PI/2),bm,0,0,0);
    const AL=PIPE.z-WZ-PIPE.r; const arm=mesh(new THREE.BoxGeometry(0.03,0.03,AL),bm,0,0,-(PIPE.r+AL/2));
    const plate=mesh(new THREE.BoxGeometry(0.12,0.16,0.012),bm,PIPE.x,y,WZ+0.006);
    const screws=[]; for(const s of [-1,1]){ const sc=new THREE.Group(); sc.position.set(PIPE.x,y+s*0.05,WZ+0.012); const head=mesh(new THREE.CylinderGeometry(0.014,0.014,0.008,10).rotateX(Math.PI/2),scm,0,0,0.004); const slot=mesh(new THREE.BoxGeometry(0.022,0.003,0.002),stdMat(0x222222),0,0,0.009); const shaft=mesh(new THREE.CylinderGeometry(0.005,0.004,0.06,6).rotateX(Math.PI/2),scm,0,0,-0.03); sc.add(head,slot,shaft); g.add(sc); screws.push(sc); }
    g.add(plate);
    if(onSeg){ const bg=new THREE.Group(); bg.position.set(0,y-yB,0); bg.add(band,arm); seg.add(bg); }
    else { const bg=new THREE.Group(); bg.position.set(PIPE.x,y,PIPE.z); bg.add(band,arm); g.add(bg); }
    const rec={ y, onSeg, plate, screws, base:screws.map(s=>s.position.clone()) }; all.push(rec); if(onSeg) brackets.push(rec); }
  shadowAll(g);
  return { g, seg, upper, lower, brackets, all, yA, yB }; }

// ======================= Straße & Stadt (unten, y = B.ground) =======================
function buildStreet(scene){ const g=new THREE.Group(); scene.add(g); const y=B.ground; const R=rnd(41);
  g.add(tb('walk',140,0.12,9,0,y-0.06,4.5)); // Vorplatz/Gehweg vor dem Hotel
  g.add(tb('curb',140,0.2,0.25,0,y-0.02,9.1));
  for(let a=-70;a<70;a+=35) g.add(tb('asphalt',35,0.1,12,a+17.5,y-0.13,15.2));
  const lm=stdMat(0xe9e4d6,{ roughness:0.8 }); for(let x=-68;x<70;x+=5) g.add(mesh(new THREE.BoxGeometry(2.5,0.012,0.14),lm,x,y-0.075,15.2));
  g.add(tb('curb',140,0.2,0.25,0,y-0.02,21.3)); g.add(tb('walk',140,0.12,5,0,y-0.06,23.9));
  // Gegenüber: Gebäude mit beleuchteten Fenstern
  const R2=rnd(57); for(let x=-70;x<70;){ const w=10+R2()*12, hh=14+R2()*38, d=14; const t=windowTex(Math.round(w/2.2),Math.round(hh/3.2),Math.floor(R2()*999),{ lit:0.3 });
    const mat=new THREE.MeshStandardMaterial({ color:PAL.buildingMid, roughness:0.9, emissive:0xffffff, emissiveMap:t, emissiveIntensity:0.9, envMapIntensity:0.2 });
    const bm=new THREE.Mesh(new THREE.BoxGeometry(w,hh,d),[mat,mat,mat,mat,mat,mat]); bm.position.set(x+w/2,y+hh/2,62+d/2+R2()*3); bm.receiveShadow=true; g.add(bm); x+=w+0.6; }
  // Ferne Skyline (beide Richtungen) für die Totale
  for(let i=0;i<60;i++){ const a=R()*Math.PI*2; const r=90+R()*120; const w=12+R()*20, hh=20+R()*80; const t=windowTex(Math.round(w/3),Math.round(hh/4),i+200,{ lit:0.22 });
    const mat=new THREE.MeshStandardMaterial({ color:PAL.buildingFar, roughness:1, emissive:0xffffff, emissiveMap:t, emissiveIntensity:0.7, fog:true });
    const bm=new THREE.Mesh(new THREE.BoxGeometry(w,hh,w),mat); bm.position.set(Math.cos(a)*r,y+hh/2,Math.sin(a)*r-6); bm.rotation.y=R()*3; if(Math.abs(bm.position.x)<30&&bm.position.z<0) continue; g.add(bm); }
  // Park zwischen Straße und Häuserzeile
  { const lw=tb('lawn',140,0.1,34,0,y-0.1,43.5); lw.castShadow=false; g.add(lw); g.add(tb('walk',140,0.12,3,0,y-0.06,61)); }
  // Bäume entlang des Gehwegs, Laternen, parkende Autos
  const crown=(seed)=>{ const RR=rnd(seed); const parts=[]; for(let k=0;k<3;k++){ const s=new THREE.IcosahedronGeometry(1.2+RR()*0.5,1).toNonIndexed(); s.translate((RR()-0.5)*1.2,2.6+RR()*1.0,(RR()-0.5)*1.2); parts.push(s); } const m=mergeGeometries(parts); m.computeVertexNormals(); return m; };
  const leafM=stdMat(PAL.leafA,{ flatShading:true, roughness:0.9 });
  const parkT=[]; { const RP=rnd(71); for(let i=0;i<46;i++) parkT.push([(RP()-0.5)*120, 30+RP()*28, 0.8+RP()*0.7]); }
  for(const [px,pz,sc] of parkT){ const t=new THREE.Group(); t.position.set(px,y,pz); t.scale.setScalar(sc); g.add(t);
    t.add(mesh(worldUV(new THREE.CylinderGeometry(0.12,0.2,3.2,7).translate(0,1.6,0),1.2),texMat('bark'))); const c=mesh(crown(Math.floor(px*7+pz)),leafM); c.position.y=1.2; t.add(c); }
  for(let x=-30;x<=30;x+=10){ if(Math.abs(x)<4) continue; const t=new THREE.Group(); t.position.set(x,y,7.5); g.add(t);
    t.add(mesh(worldUV(new THREE.CylinderGeometry(0.12,0.2,3.2,7).translate(0,1.6,0),1.2),texMat('bark'))); const c=mesh(crown(Math.abs(x)+3),leafM); c.position.y=1.2; t.add(c); }
  const lampHead=new THREE.MeshStandardMaterial({ color:0x111111, emissive:0xffd59a, emissiveIntensity:3 });
  for(let x=-35;x<=35;x+=14){ const l=new THREE.Group(); l.position.set(x+5,y,8.7); g.add(l); l.add(mesh(new THREE.CylinderGeometry(0.06,0.09,5.4,8),stdMat(0x40464c,{ metalness:0.6, roughness:0.5 }),0,2.7,0)); l.add(mesh(new THREE.BoxGeometry(0.5,0.12,0.25),lampHead,0,5.4,0.2)); }
  const streetL=new THREE.PointLight(0xffc888,30,26,1.6); streetL.position.set(5,y+5.2,8.9); g.add(streetL);
  const carM=(c)=>texMat('paint',{ color:c });
  const car=(x,z,ry,c)=>{ const k=new THREE.Group(); k.position.set(x,y,z); k.rotation.y=ry; g.add(k);
    k.add(tb('paint',4.2,0.7,1.8,0,0.55,0,{ color:c })); k.add(tb('paint',2.4,0.55,1.6,-0.2,1.15,0,{ color:c }));
    k.add(mesh(new THREE.BoxGeometry(2.3,0.5,1.62),stdMat(0x0d1318,{ roughness:0.05, metalness:0.5, envMapIntensity:1 }),-0.2,1.14,0));
    for(const [dx,dz] of [[1.35,0.82],[-1.35,0.82],[1.35,-0.82],[-1.35,-0.82]]) k.add(mesh(new THREE.CylinderGeometry(0.34,0.34,0.24,12).rotateX(Math.PI/2),stdMat(0x111111),dx,0.34,dz));
    for(const s of [-1,1]) k.add(mesh(new THREE.BoxGeometry(0.04,0.1,0.3),new THREE.MeshBasicMaterial({ color:new THREE.Color(0xff2a1a).multiplyScalar(1.6) }),-2.11,0.72,s*0.62)); shadowAll(k); };
  [[-18,12.2,0],[-11,12.2,0],[9,12.2,0],[22,18.2,Math.PI],[-4,18.2,Math.PI],[14,18.2,Math.PI]].forEach(([x,z,r],i)=>car(x,z,r,PAL.car[i%PAL.car.length]));
  return { g, streetL }; }

// ======================= Modelle laden =======================
async function loadModels(){ const L=new GLTFLoader(); const out={};
  for(const n of ['side_table_01','modern_arm_chair_01','coffee_table_round_01','potted_plant_02','potted_plant_04','wall_clock']){
    const gl=await L.loadAsync(`/assets/models/${n}/${n}_1k.gltf`); const o=gl.scene; o.traverse(m=>{ if(m.isMesh){ m.castShadow=m.receiveShadow=true; if(m.material){ m.material.envMapIntensity=LIGHT.env; } } }); out[n]=o; }
  return out; }

export async function buildWorld(scene){
  scene.fog=new THREE.Fog(FOG.color,FOG.near,FOG.far);
  const sky=buildSky(scene); const lights=buildLights(scene); const models=await loadModels();
  const hotel=buildHotel(scene); const room=buildRoom(scene,models); const hall=buildHall(scene); const pipe=buildPipe(scene); const street=buildStreet(scene);
  // ---------- Feuer, Rauch, Funken ----------
  const zc=(HALL.z0+HALL.z1)/2;
  const fires={
    // rechts im Flur (Ursprung weit rechts, breitet sich nach links aus)
    hallR: makeFire(scene,{ center:[7.5,0.0,zc], size:[10,1.5], count:190, h:[0.6,2.3], seed:3, origin:[12.5,zc], lightI:22, lightDist:12, castShadow:false }),
    hallR2: makeFire(scene,{ center:[2.6,0.0,zc], size:[2.2,1.3], count:50, h:[0.5,1.7], seed:4, origin:[3.8,zc], lightI:10, lightDist:7 }),
    // Fahrstuhl (schlägt aus der Kabine)
    lift: makeFire(scene,{ center:[HALL.liftX,0.0,HALL.z0-0.6], size:[1.0,1.1], count:60, h:[1.0,2.4], seed:5, lightI:14, lightDist:8 }),
    // Mitte (Feuer rückt von rechts an die Zimmertür heran)
    hallM: makeFire(scene,{ center:[-2.6,0.0,zc], size:[2.6,1.4], count:60, h:[0.5,1.9], seed:9, origin:[-1.3,zc], lightI:10, lightDist:7 }),
    // links hinter dem Fahrstuhl (kommt von allen Seiten)
    hallL: makeFire(scene,{ center:[-12,0.0,zc], size:[7,1.5], count:140, h:[0.6,2.2], seed:6, origin:[-15.5,zc], lightI:16, lightDist:10 }),
    // Außen: brennende Zimmer rechts im 12. Stock
    win: makeFire(scene,{ center:[hotel.modX(5),0.0,-0.9], size:[3.4,1.6], count:70, h:[0.8,2.6], seed:7, lightI:40, lightDist:22 }),
  };
  const smoke={
    hall: makeSmoke(scene,{ box:[[HALL.x0,HALL.x1],[1.75,2.55],[HALL.z0+0.2,HALL.z1-0.2]], count:140, seed:12, size:[0.35,0.75], mode:'layer', dir:[-1,0,0], speed:0.6, opacity:0.55, flat:0.55, emissive:0x1a0d06 }),
    rise: makeSmoke(scene,{ box:[[3.0,12],[0.6,2.5],[HALL.z0+0.2,HALL.z1-0.2]], count:40, seed:13, size:[0.25,0.5], mode:'rise', dir:[-0.3,0,0], speed:0.35, opacity:0.5, emissive:0x2a1206 }),
    door: makeSmoke(scene,{ box:[[ROOM.doorX-0.7,ROOM.doorX+0.7],[0.05,1.6],[HALL.z1-0.6,HALL.z1-0.05]], count:26, seed:19, size:[0.12,0.3], mode:'rise', dir:[0,0,-0.3], speed:0.35, opacity:0.6, emissive:0x2a1206 }),
    under: makeSmoke(scene,{ box:[[ROOM.doorX-0.4,ROOM.doorX+0.4],[0.03,1.2],[ROOM.z0+0.05,ROOM.z0+0.5]], count:18, seed:14, size:[0.06,0.16], mode:'rise', dir:[0,0,0.5], speed:0.3, opacity:0.45 }),
    room: makeSmoke(scene,{ box:[[ROOM.x0,ROOM.x1],[2.2,2.62],[ROOM.z0,ROOM.z1-0.6]], count:30, seed:15, size:[0.3,0.6], mode:'layer', dir:[1,0,0], speed:0.15, opacity:0.32, flat:0.5 }),
    plume: makeSmoke(scene,{ box:[[hotel.modX(5)-1.6,hotel.modX(5)+1.6],[1.6,30],[0.0,0.8]], count:110, seed:16, size:[1.0,2.1], mode:'plume', dir:[0.35,0,0.12], speed:0.11, opacity:0.82, emissive:0x1a0a04 }),
    pass: makeSmoke(scene,{ box:[[-4,5],[-2,3.2],[1.8,4.5]], count:34, seed:21, size:[0.6,1.2], mode:'plume', dir:[0.3,0,0.05], speed:0.1, opacity:0.7, emissive:0x2a1408 }),
    lift: makeSmoke(scene,{ box:[[HALL.liftX-0.6,HALL.liftX+0.6],[1.0,2.6],[HALL.z0-0.3,HALL.z0+0.8]], count:22, seed:18, size:[0.25,0.55], mode:'rise', dir:[0,0,0.8], speed:0.45, opacity:0.55, emissive:0x2a1206 }),
  };
  const embers=makeEmbers(scene,{ count:70 }); const water=makeWater(scene);
  const outGlow=new THREE.PointLight(LIGHT.fire,0,14,1.5); outGlow.position.set(3.2,-0.6,3.0); scene.add(outGlow);
  return { sky, lights, models, hotel, room, hall, pipe, street, fires, smoke, embers, water, outGlow }; }
