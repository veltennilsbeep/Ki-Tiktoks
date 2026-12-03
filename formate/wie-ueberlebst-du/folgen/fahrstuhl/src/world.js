import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { Reflector } from 'three/addons/objects/Reflector.js';
import { PAL, LIGHT } from './art.js';
import { tbox, texMat, worldUV } from './tex.js';

// ---------------- Maße (Meter) ----------------
// Kabine innen: x -0.8..0.8, z -0.7..0.7, y 0..2.3. Blick zur Tür = +z. Von innen gesehen ist rechts = -x.
// Tür in der Vorderwand (z=+0.7), Öffnung x -0.3..0.6, Höhe 2.05. Bedienfeld rechts neben der Tür (x≈-0.55).
// Anzeige über der Tür. Spiegel an der Rückwand (z=-0.7). Handlauf an Rück- und Seitenwänden.
// Flur (Rettung) liegt 0.55 m höher als der Kabinenboden: Kabine steckt zwischen zwei Etagen.
export const CAB = { x0:-0.8, x1:0.8, z0:-0.7, z1:0.7, H:2.3, doorX0:-0.3, doorX1:0.6, doorH:2.05, t:0.05 };
export const HALL = { y:0.55, z0:0.98, z1:9.5, x0:-5, x1:5, H:3.3 };

const gl=new GLTFLoader();
async function model(id,res='1k'){ const g=await gl.loadAsync(`/assets/models/${id}/${id}_${res}.gltf`);
  g.scene.traverse(o=>{ if(o.isMesh){ o.castShadow=o.receiveShadow=true; (Array.isArray(o.material)?o.material:[o.material]).forEach(m=>m.envMapIntensity=LIGHT.env); } }); return g.scene; }

// ---------- Text-/Symboltexturen (Canvas) ----------
function canvasTex(w,h,draw){ const c=document.createElement('canvas'); c.width=w; c.height=h; const x=c.getContext('2d'); draw(x,w,h);
  const t=new THREE.CanvasTexture(c); t.colorSpace=THREE.SRGBColorSpace; t.anisotropy=8; t.userData.canvas=c; t.userData.draw=draw; return t; }
const FONT='"DejaVu Sans","Arial",sans-serif';
function bell(x,cx,cy,s,col){ x.fillStyle=col; x.beginPath();
  x.moveTo(cx-0.42*s,cy+0.28*s); x.quadraticCurveTo(cx-0.3*s,cy+0.16*s,cx-0.3*s,cy-0.05*s);
  x.quadraticCurveTo(cx-0.3*s,cy-0.42*s,cx,cy-0.44*s); x.quadraticCurveTo(cx+0.3*s,cy-0.42*s,cx+0.3*s,cy-0.05*s);
  x.quadraticCurveTo(cx+0.3*s,cy+0.16*s,cx+0.42*s,cy+0.28*s); x.closePath(); x.fill();
  x.beginPath(); x.arc(cx,cy+0.36*s,0.1*s,0,Math.PI*2); x.fill(); x.beginPath(); x.arc(cx,cy-0.5*s,0.06*s,0,Math.PI*2); x.fill(); }
function arrow(x,cx,cy,s,dir,col){ x.fillStyle=col; x.beginPath(); const d=dir==='up'?-1:1;
  x.moveTo(cx,cy+d*0.5*s); x.lineTo(cx-0.42*s,cy-d*0.02*s); x.lineTo(cx-0.15*s,cy-d*0.02*s); x.lineTo(cx-0.15*s,cy-d*0.5*s);
  x.lineTo(cx+0.15*s,cy-d*0.5*s); x.lineTo(cx+0.15*s,cy-d*0.02*s); x.lineTo(cx+0.42*s,cy-d*0.02*s); x.closePath(); x.fill(); }

// Digitale Stockwerkanzeige: rote LED-Zahl + Pfeil
export function makeDisplay(){
  const state={ text:'12', next:null, frac:0, dir:'up', arrowOn:true, on:1 };
  const tex=canvasTex(512,224,()=>{});
  const redraw=()=>{ const c=tex.userData.canvas, x=c.getContext('2d'); const W=c.width,H=c.height;
    x.fillStyle='#050607'; x.fillRect(0,0,W,H);
    // feines LED-Raster
    x.fillStyle='rgba(255,60,40,0.05)'; for(let i=0;i<W;i+=8) for(let j=0;j<H;j+=8) x.fillRect(i,j,5,5);
    const col=`rgba(255,${70},${45},${state.on})`;
    if(state.dir && state.arrowOn) arrow(x,110,H/2,150,state.dir,col);
    x.fillStyle=col; x.font=`bold 170px ${FONT}`; x.textAlign='center'; x.textBaseline='middle';
    x.shadowColor='rgba(255,60,30,0.9)'; x.shadowBlur=18;
    if(state.next!=null && state.frac>0){ x.save(); x.beginPath(); x.rect(200,0,W-200,H); x.clip();
      x.fillText(state.text,330,H/2+8-state.frac*H*0.95); x.fillText(state.next,330,H/2+8+(1-state.frac)*H*0.95); x.restore(); }
    else x.fillText(state.text,330,H/2+8);
    x.shadowBlur=0;
    tex.needsUpdate=true; };
  redraw();
  const mat=new THREE.MeshStandardMaterial({ color:0x000000, emissive:0xffffff, emissiveMap:tex, emissiveIntensity:2.4, roughness:0.3, metalness:0 });
  const g=new THREE.Group();
  const scr=new THREE.Mesh(new THREE.PlaneGeometry(0.34,0.149),mat); g.add(scr);
  const bezel=tbox('steelDark',0.39,0.19,0.02,0,0,-0.012); g.add(bezel);
  g.userData.set=(o)=>{ let ch=false; for(const k in o) if(state[k]!==o[k]){ state[k]=o[k]; ch=true; } if(ch) redraw(); };
  return g; }

// Etagenknopf: Stahlring + Fläche mit Zahl, Leuchtring bei Druck
function makeButton(label, opts={}){
  const g=new THREE.Group(); const r=opts.r||0.022;
  const ring=new THREE.Mesh(new THREE.CylinderGeometry(r*1.32,r*1.4,0.008,28), texMat('steel',{color:PAL.btnRing, roughness:0.35}));
  ring.rotation.x=Math.PI/2; ring.castShadow=true; g.add(ring);
  const tex=canvasTex(128,128,(x,W,H)=>{ x.fillStyle=opts.bg||'#1d2025'; x.fillRect(0,0,W,H);
    if(opts.bell) bell(x,W/2,H/2+4,70,'#fff4d8');
    else { x.fillStyle='#f4f4f0'; x.font=`bold ${label.length>1?64:76}px ${FONT}`; x.textAlign='center'; x.textBaseline='middle'; x.fillText(label,W/2,H/2+4); } });
  tex.center.set(0.5,0.5); tex.rotation=opts.rot??-Math.PI/2;
  const face=new THREE.MeshStandardMaterial({ map:tex, roughness:0.35, metalness:0.1, emissive:opts.glow||PAL.btnGlow, emissiveIntensity:0, envMapIntensity:LIGHT.env });
  const cap=new THREE.Mesh(new THREE.CylinderGeometry(r,r,0.012,28), [new THREE.MeshStandardMaterial({color:opts.bg?0x8a1010:0x16181b, roughness:0.4}), face, face]);
  cap.rotation.x=Math.PI/2; cap.rotation.y=Math.PI; cap.position.z=0.006; g.add(cap);
  // Leuchtring (additiv)
  const halo=new THREE.Mesh(new THREE.RingGeometry(r*1.02,r*1.3,32), new THREE.MeshBasicMaterial({ color:opts.glow||PAL.btnGlow, transparent:true, opacity:0, blending:THREE.AdditiveBlending, depthWrite:false, toneMapped:false }));
  halo.position.z=0.0055; halo.rotation.y=Math.PI; g.add(halo);
  g.userData.lit=(v)=>{ face.emissiveIntensity=0.55*v; halo.material.opacity=0.95*v; };
  g.userData.press=(v)=>{ cap.position.z=0.006-0.004*v; };
  return g; }

function labelPlate(text,w,h,opt={}){ const tex=canvasTex(512,Math.round(512*h/w),(x,W,H)=>{ x.fillStyle=opt.bg||'#c9ced3'; x.fillRect(0,0,W,H);
    x.fillStyle=opt.fg||'#b3141a'; x.font=`bold ${Math.round(H*0.62)}px ${FONT}`; x.textAlign='center'; x.textBaseline='middle'; x.fillText(text,W/2,H/2+3); });
  const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h), new THREE.MeshStandardMaterial({ map:tex, roughness:0.4, metalness:0.2, envMapIntensity:LIGHT.env })); return m; }

// ---------------- Kabine ----------------
export async function buildCabin(scene){
  const C=CAB, t=C.t, cab=new THREE.Group(); cab.name='cabin'; scene.add(cab);
  const add=o=>{ cab.add(o); return o; };
  const W=C.x1-C.x0, D=C.z1-C.z0;
  // Boden, Decke
  const fm=texMat('floor'); const fl=new THREE.Mesh(worldUV(new THREE.BoxGeometry(W+2*t,0.06,D+2*t).translate(0,-0.03,0),fm.userData.tile),fm); fl.receiveShadow=true; add(fl);
  add(tbox('ceiling',W+2*t,0.05,D+2*t,0,C.H+0.025,0));
  // Wandpaneele (gebürsteter Stahl) mit dunklen Fugen
  const panelWall=(axis, pos, from, to, y0, y1, nrm)=>{ // vertikale Paneele, Fugen alle ~0.42 m
    const len=to-from, n=Math.max(1,Math.round(len/0.42)), pw=len/n;
    for(let i=0;i<n;i++){ const c=from+pw*(i+0.5);
      const b= axis==='z' ? tbox('steel',t,y1-y0,pw-0.006,pos,(y0+y1)/2,c) : tbox('steel',pw-0.006,y1-y0,t,c,(y0+y1)/2,pos); add(b); }
    const s= axis==='z' ? tbox('steelDark',t*0.6,y1-y0,len,pos-nrm*0.004,(y0+y1)/2,(from+to)/2) : tbox('steelDark',len,y1-y0,t*0.6,(from+to)/2,(y0+y1)/2,pos-nrm*0.004); add(s); };
  panelWall('z', C.x0-t/2, C.z0, C.z1, 0, C.H, -1);  // rechte Wand (-x)
  panelWall('z', C.x1+t/2, C.z0, C.z1, 0, C.H,  1);  // linke Wand (+x)
  panelWall('x', C.z0-t/2, C.x0, C.x1, 0, C.H, -1);  // Rückwand
  // Vorderwand: Pfosten neben der Tür + Sturz
  add(tbox('steel', C.doorX0-C.x0, C.H, t, (C.x0+C.doorX0)/2, C.H/2, C.z1+t/2));
  add(tbox('steel', C.x1-C.doorX1, C.H, t, (C.x1+C.doorX1)/2, C.H/2, C.z1+t/2));
  add(tbox('steel', C.doorX1-C.doorX0, C.H-C.doorH, t, (C.doorX0+C.doorX1)/2, (C.H+C.doorH)/2, C.z1+t/2));
  // Türrahmen (dunkel) + Bodenschwelle
  for(const x of [C.doorX0, C.doorX1]) add(tbox('steelDark',0.035,C.doorH,0.06,x,C.doorH/2,C.z1-0.005));
  add(tbox('steelDark',C.doorX1-C.doorX0+0.07,0.035,0.06,(C.doorX0+C.doorX1)/2,C.doorH+0.0175,C.z1-0.005));
  add(tbox('steelDark',C.doorX1-C.doorX0,0.012,0.12,(C.doorX0+C.doorX1)/2,0.006,C.z1+0.01,{roughness:0.4}));
  // Schiebetüren (zwei Flügel)
  const dw=(C.doorX1-C.doorX0)/2, doors=[];
  for(const s of [-1,1]){ const leaf=tbox('steelDoor',dw+0.01,C.doorH-0.01,0.03,0,(C.doorH)/2,0); const g=new THREE.Group(); g.add(leaf);
    const seam=tbox('steelDark',0.006,C.doorH-0.02,0.032,-s*(dw/2),(C.doorH)/2,0); g.add(seam);
    g.position.set((C.doorX0+C.doorX1)/2+s*dw/2, 0, C.z1+0.045); add(g); doors.push({g,s,x0:g.position.x}); }
  // Sockelleiste
  for(const [w,d,x,z] of [[W,0.012,0,C.z0+0.006],[0.012,D,C.x0+0.006,0],[0.012,D,C.x1-0.006,0]]) add(tbox('steelDark',w,0.09,d,x,0.045,z));
  // Spiegel an der Rückwand (echte Spiegelung)
  const mirror=new Reflector(new THREE.PlaneGeometry(W-0.24,1.12),{ textureWidth:512, textureHeight:420, color:0x9aa2aa, clipBias:0.003 });
  mirror.position.set(0,1.56,C.z0+0.006); add(mirror);
  for(const [w,h,x,y] of [[W-0.2,0.025,0,1.0],[W-0.2,0.025,0,2.125],[0.025,1.15,-(W-0.22)/2,1.56],[0.025,1.15,(W-0.22)/2,1.56]]) add(tbox('steelDark',w,h,0.02,x,y,C.z0+0.012));
  // Handlauf (Rückwand + Seiten) mit Haltern
  const railM=texMat('steel',{color:PAL.rail,roughness:0.3});
  const tube=(len,x,z,rotY)=>{ const m=new THREE.Mesh(new THREE.CylinderGeometry(0.019,0.019,len,14),railM); m.rotation.z=Math.PI/2; const g=new THREE.Group(); g.add(m); g.position.set(x,0.92,z); g.rotation.y=rotY; m.castShadow=true; add(g); };
  tube(W-0.3,0,C.z0+0.075,0); tube(D-0.45,C.x0+0.075,-0.1,Math.PI/2); tube(D-0.45,C.x1-0.075,-0.1,Math.PI/2);
  for(const [x,z] of [[-0.55,C.z0+0.04],[0.55,C.z0+0.04]]) add(tbox('steel',0.03,0.03,0.07,x,0.92,z,{color:PAL.rail}));
  for(const z of [-0.45,0.25]){ add(tbox('steel',0.07,0.03,0.03,C.x0+0.04,0.92,z,{color:PAL.rail})); add(tbox('steel',0.07,0.03,0.03,C.x1-0.04,0.92,z,{color:PAL.rail})); }
  // LED-Leisten an der Decke
  const ledMat=new THREE.MeshStandardMaterial({ color:0x000000, emissive:PAL.ledWarm, emissiveIntensity:3.2, toneMapped:true });
  const leds=[]; for(const x of [-0.45,0,0.45]){ const m=new THREE.Mesh(new THREE.BoxGeometry(0.035,0.01,D-0.25),ledMat); m.position.set(x,C.H-0.006,-0.02); add(m); leds.push(m);
    add(tbox('steelDark',0.06,0.012,D-0.22,x,C.H-0.002,-0.02)); }
  // Bedienfeld rechts neben der Tür
  const panel=new THREE.Group(); panel.position.set(-0.55,1.22,C.z1-0.004); panel.rotation.y=Math.PI; add(panel);
  const plate=tbox('panel',0.2,0.66,0.012,0,0,0.004); panel.add(plate);
  const rows=[['11','12'],['9','10'],['7','8'],['5','6'],['3','4'],['1','2'],['E',null]];
  const buttons={};
  rows.forEach((r,i)=>r.forEach((lab,j)=>{ if(!lab) return; const b=makeButton(lab); b.position.set((j-0.5)*0.075,0.25-i*0.062,0.012); panel.add(b); buttons[lab]=b; }));
  // Notruf: Schild + roter Knopf mit Glocke + Gegensprechanlage darunter
  const lp=labelPlate('NOTRUF',0.12,0.026,{bg:'#e7e9eb'}); lp.position.set(0.0,-0.155,0.0115); panel.add(lp);
  const nb=makeButton('',{r:0.026,bell:true,bg:'#c4161c',glow:0xff5a3a}); nb.position.set(0,-0.205,0.012); panel.add(nb); buttons.NOTRUF=nb;
  const grille=canvasTex(256,128,(x,W,H)=>{ x.fillStyle='#2a2e33'; x.fillRect(0,0,W,H); x.fillStyle='#08090a';
    for(let i=0;i<14;i++) for(let j=0;j<6;j++){ x.beginPath(); x.arc(14+i*17.5,16+j*19,5.2,0,Math.PI*2); x.fill(); } });
  const gr=new THREE.Mesh(new THREE.PlaneGeometry(0.13,0.065),new THREE.MeshStandardMaterial({map:grille,roughness:0.5,metalness:0.4,envMapIntensity:LIGHT.env})); gr.position.set(0,-0.278,0.0115); panel.add(gr);
  const mic=new THREE.Mesh(new THREE.SphereGeometry(0.006,10,8),new THREE.MeshStandardMaterial({color:0x40ff70,emissive:0x40ff70,emissiveIntensity:0}));
  mic.position.set(0.055,-0.205,0.013); panel.add(mic);
  // Anzeige über der Tür
  const display=makeDisplay(); display.position.set((C.doorX0+C.doorX1)/2, 2.18, C.z1-0.006); display.rotation.y=Math.PI; add(display);
  // kleiner Hersteller-/Lastschild-Akzent neben dem Bedienfeld
  const cap=labelPlate('8 PERSONEN · 630 kg',0.16,0.02,{bg:'#d9dde0',fg:'#3a3f45'}); cap.position.set(-0.55,1.64,C.z1-0.006); cap.rotation.y=Math.PI; add(cap);
  // Außenhaut der Kabine (für Schachtansicht): Dach mit Antrieb/Rollen
  const roof=new THREE.Group(); add(roof);
  const so=0.035, sh=(w,h,d,x,y,z)=>roof.add(tbox('steelDark',w,h,d,x,y,z));
  sh(0.02,C.H+0.05,D+2*t+0.04,C.x0-t-so,C.H/2,0); sh(0.02,C.H+0.05,D+2*t+0.04,C.x1+t+so,C.H/2,0); sh(W+2*t+0.08,C.H+0.05,0.02,0,C.H/2,C.z0-t-so);
  sh(C.doorX0-C.x0+t,C.H,0.02,(C.x0-t+C.doorX0)/2,C.H/2,C.z1+t+so+0.03); sh(C.x1+t-C.doorX1,C.H,0.02,(C.x1+t+C.doorX1)/2,C.H/2,C.z1+t+so+0.03);
  sh(W+2*t+0.08,0.08,D+2*t+0.08,0,-0.07,0);
  roof.add(tbox('steelDark',W+0.12,0.08,D+0.12,0,C.H+0.09,0));
  roof.add(tbox('steelDark',0.5,0.22,0.35,0.15,C.H+0.24,0.05));
  roof.add(tbox('steelDark',W+0.24,0.12,0.12,0,C.H+0.19,-0.05));
  for(const s of [-1,1]){ roof.add(tbox('steelDark',0.12,C.H+0.25,0.12,s*(W/2+0.12),C.H/2,-0.05));
    for(const y of [0.08, C.H+0.12]){ roof.add(tbox('steelDark',0.16,0.18,0.2,s*(W/2+0.2),y,-0.05)); roof.add(tbox('steel',0.04,0.16,0.08,s*(W/2+0.27),y,-0.05,{color:0xb08a50})); } }
  // Funkenflug an den Fangbremsen (Partikel, deterministisch pro Zeit gesetzt)
  const N=260, sp=new Float32Array(N*3); const sg=new THREE.BufferGeometry(); sg.setAttribute('position',new THREE.BufferAttribute(sp,3));
  const sparks=new THREE.Points(sg,new THREE.PointsMaterial({ color:0xffb050, size:0.035, transparent:true, opacity:1, depthWrite:false, blending:THREE.AdditiveBlending, toneMapped:false }));
  sparks.frustumCulled=false; sparks.visible=false; add(sparks);
  const sparkLight=new THREE.PointLight(0xff9a3a,0,2.5,2); sparkLight.position.set(W/2+0.3,0.2,0); add(sparkLight);
  return { cab, doors, leds, ledMat, buttons, display, mirror, panel, mic, sparks, sparkLight }; }

// ---------------- Kabinenlicht ----------------
export function buildCabinLights(scene, cab){
  const L=LIGHT;
  const key=new THREE.SpotLight(L.keyColor, L.cabin.normal.key, 6, Math.PI/3.2, 0.85, 1.6);
  key.position.set(0.25,2.26,0.25); key.target.position.set(-0.1,0,-0.15); key.castShadow=true;
  key.shadow.mapSize.set(2048,2048); key.shadow.bias=-0.0004; key.shadow.normalBias=0.02; key.shadow.radius=4; key.shadow.camera.near=0.1; key.shadow.camera.far=4;
  cab.add(key); cab.add(key.target);
  const k2=new THREE.PointLight(L.keyColor, 1.2, 3.5, 2); k2.position.set(-0.4,2.15,-0.35); cab.add(k2);
  const hemi=new THREE.HemisphereLight(0xdfe6f2, 0x4a4038, L.cabin.normal.fill); scene.add(hemi);
  const rim=new THREE.PointLight(L.rimColor, L.cabin.normal.rim, 3.0, 2); rim.position.set(0.6,2.15,-0.62); cab.add(rim);
  const rim2=new THREE.PointLight(L.rimColor, 0, 2.6, 2); rim2.position.set(-0.65,1.9,0.6); cab.add(rim2);
  const front=new THREE.PointLight(0xffe7c8, 0.0, 1.6, 2); front.position.set(0.1,1.6,0.3); cab.add(front);
  // rotes Streulicht der Anzeige (Akzent auf Gesicht/Händen, v. a. beim Zwischenfall)
  const disp=new THREE.PointLight(0xff3a22, 0.5, 1.6, 2); disp.position.set(0.15,2.0,0.15); cab.add(disp);
  // sichtbare Lichtkegel unter den LED-Leisten (fake volumetrisch) + Staub
  const coneMat=new THREE.ShaderMaterial({ transparent:true, depthWrite:false, blending:THREE.AdditiveBlending, side:THREE.DoubleSide,
    uniforms:{ uS:{value:0.1}, uC:{value:new THREE.Color(0xffd6a0)} },
    vertexShader:'varying vec2 vU; varying vec3 vN; varying vec3 vV; void main(){ vU=uv; vec4 mv=modelViewMatrix*vec4(position,1.); vV=normalize(-mv.xyz); vN=normalize(normalMatrix*normal); gl_Position=projectionMatrix*mv; }',
    fragmentShader:'uniform float uS; uniform vec3 uC; varying vec2 vU; varying vec3 vN; varying vec3 vV; void main(){ float e=pow(abs(dot(vN,vV)),1.5); float a=pow(vU.y,1.6)*e; gl_FragColor=vec4(uC*a*uS,1.); }' });
  for(const x of [-0.45,0,0.45]){ const g=new THREE.CylinderGeometry(0.03,0.42,2.1,24,1,true); g.translate(0,-1.05,0); const m=new THREE.Mesh(g,coneMat); m.scale.z=2.6; m.position.set(x,2.29,-0.02); m.frustumCulled=false; cab.add(m); }
  const dustG=new THREE.BufferGeometry(); const dp=[]; let sd=7; const rnd=()=>{ sd=(sd*16807)%2147483647; return sd/2147483647; };
  for(let i=0;i<220;i++) dp.push(-0.75+1.5*rnd(), 0.3+1.95*rnd(), -0.65+1.3*rnd());
  dustG.setAttribute('position',new THREE.Float32BufferAttribute(dp,3));
  const dust=new THREE.Points(dustG,new THREE.PointsMaterial({ color:0xffe3c0, size:0.006, transparent:true, opacity:0.35, depthWrite:false, blending:THREE.AdditiveBlending })); cab.add(dust);
  return { key, k2, hemi, rim, rim2, front, disp, coneMat, dust }; }

// ---------------- Flur (Etage, an der die Kabine stecken bleibt) ----------------
// Schmaler Flur entlang x vor der Aufzugstür (z 0.98..3.6). Gegenüber (z=3.6) eine Fensterreihe mit tiefer Abendsonne,
// die auf die Aufzugswand und die Figuren fällt.
export async function buildHall(scene){
  const H=HALL, g=new THREE.Group(); g.name='hall'; scene.add(g); const add=o=>{ g.add(o); return o; };
  const y=H.y, C=CAB, zw=0.78, wt=0.2, zf=3.6, X0=-6, X1=6, HH=3.0;
  const fm=texMat('hallFloor',{roughness:0.45});
  add(new THREE.Mesh(worldUV(new THREE.BoxGeometry(X1-X0,0.1,zf-zw).translate(0,y-0.05,(zw+zf)/2),fm.userData.tile),fm)).receiveShadow=true;
  add(tbox('hallCeil',X1-X0,0.1,zf-zw+0.4,0,y+HH+0.05,(zw+zf)/2));
  // Aufzugswand mit Türöffnung, darunter Betonkante (Kabine steht tiefer)
  add(tbox('hallWall', C.doorX0-0.35-X0, HH+1.2, wt, (X0+C.doorX0-0.35)/2, y+HH/2-0.6+0.6, zw+wt/2));
  add(tbox('hallWall', X1-C.doorX1-0.35, HH+1.2, wt, (X1+C.doorX1+0.35)/2, y+HH/2-0.6+0.6, zw+wt/2));
  add(tbox('hallWall', C.doorX1-C.doorX0+0.7, HH-C.doorH, wt, (C.doorX0+C.doorX1)/2, y+C.doorH+(HH-C.doorH)/2, zw+wt/2));
  for(const x of [C.doorX0-0.175, C.doorX1+0.175]) add(tbox('hallWall',0.35,C.doorH,wt,x,y+C.doorH/2,zw+wt/2));
  add(tbox('shaft', C.doorX1-C.doorX0+0.7, 1.4, wt, (C.doorX0+C.doorX1)/2, y-0.7, zw+wt/2));
  // Stahl-Portal um die Tür
  for(const x of [C.doorX0-0.05, C.doorX1+0.05]) add(tbox('steel',0.1,C.doorH+0.1,0.04,x,y+(C.doorH+0.1)/2,zw+wt+0.02));
  add(tbox('steel',C.doorX1-C.doorX0+0.2,0.1,0.04,(C.doorX0+C.doorX1)/2,y+C.doorH+0.05,zw+wt+0.02));
  add(tbox('steelDark',C.doorX1-C.doorX0,0.015,0.14,(C.doorX0+C.doorX1)/2,y+0.007,zw+0.12));
  const dw=(C.doorX1-C.doorX0)/2, doors=[];
  for(const s of [-1,1]){ const leaf=tbox('steelDoor',dw+0.01,C.doorH,0.03,0,y+C.doorH/2,0); const gg=new THREE.Group(); gg.add(leaf);
    gg.position.set((C.doorX0+C.doorX1)/2+s*dw/2,0,zw+0.06); add(gg); doors.push({g:gg,s,x0:gg.position.x}); }
  // zweiter Aufzug daneben (geschlossen)
  const x2=-2.0; for(const x of [x2-0.5,x2+0.5]) add(tbox('steel',0.1,C.doorH+0.1,0.04,x,y+(C.doorH+0.1)/2,zw+wt+0.02));
  add(tbox('steel',1.1,0.1,0.04,x2,y+C.doorH+0.05,zw+wt+0.02)); add(tbox('steelDoor',0.9,C.doorH,0.03,x2,y+C.doorH/2,zw+wt+0.01));
  add(tbox('steelDark',0.006,C.doorH,0.035,x2,y+C.doorH/2,zw+wt+0.012));
  // Etagenschild "4", Ruftaster
  const plate=(txt,w,h,fg,bg,px)=>{ const c=document.createElement('canvas'); c.width=512; c.height=Math.round(512*h/w); const x=c.getContext('2d'); x.fillStyle=bg; x.fillRect(0,0,c.width,c.height);
    x.fillStyle=fg; x.font=`bold ${px}px ${FONT}`; x.textAlign='center'; x.textBaseline='middle'; x.fillText(txt,c.width/2,c.height/2+4);
    const t=new THREE.CanvasTexture(c); t.colorSpace=THREE.SRGBColorSpace; return new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshStandardMaterial({map:t,roughness:0.5,envMapIntensity:LIGHT.env})); };
  const s4=plate('4',0.3,0.3,'#f2f2ee','#2b2f35',380); s4.position.set(1.25,y+1.9,zw+wt+0.006); add(s4);
  const s5=plate('AUFZUG',0.6,0.12,'#2b2f35','#e9e6df',70); s5.position.set(-0.85,y+2.45,zw+wt+0.006); add(s5);
  for(const x of [-0.82, x2+0.75]){ add(tbox('steel',0.09,0.17,0.015,x,y+1.12,zw+wt+0.008)); const b=new THREE.Mesh(new THREE.CylinderGeometry(0.018,0.018,0.01,16),new THREE.MeshStandardMaterial({color:0x1d2025,roughness:0.4})); b.rotation.x=Math.PI/2; b.position.set(x,y+1.12,zw+wt+0.018); add(b); }
  // Seitenwände
  add(tbox('hallWall',wt,HH,zf-zw,X0-wt/2,y+HH/2,(zw+zf)/2)); add(tbox('hallWall',wt,HH,zf-zw,X1+wt/2,y+HH/2,(zw+zf)/2));
  // Fensterwand gegenüber (z=zf)
  const wins=[[-4.6,-3.0],[-2.0,-0.4],[0.6,2.2],[3.2,4.8]], panes=[]; let x=X0; const yb=y+0.85, yt=y+HH-0.35;
  for(const [a,b] of wins){ add(tbox('hallWall',a-x,HH,wt,(x+a)/2,y+HH/2,zf+wt/2)); add(tbox('hallWall',b-a,yb-y,wt,(a+b)/2,(y+yb)/2,zf+wt/2)); add(tbox('hallWall',b-a,y+HH-yt,wt,(a+b)/2,(yt+y+HH)/2,zf+wt/2));
    add(tbox('steelDark',b-a,0.05,0.28,(a+b)/2,yb+0.02,zf+0.02)); add(tbox('steelDark',0.05,yt-yb,0.08,(a+b)/2,(yb+yt)/2,zf+0.1));
    panes.push([a,b,yb,yt]); x=b; }
  add(tbox('hallWall',X1-x,HH,wt,(x+X1)/2,y+HH/2,zf+wt/2));
  // Sockelleisten
  add(tbox('wood',X1-X0,0.1,0.02,0,y+0.05,zw+wt+0.01)); add(tbox('wood',X1-X0,0.1,0.02,0,y+0.05,zf-0.01));
  // Draußen: Abendhimmel + Silhouetten gegenüberliegender Gebäude
  const sky=new THREE.Mesh(new THREE.PlaneGeometry(60,30),new THREE.MeshBasicMaterial({color:0xf6c48a,fog:false})); sky.position.set(0,y+5,zf+30); sky.rotation.y=Math.PI; add(sky);
  for(const [bx,bw,bh,bz] of [[-12,6,7,26],[-3,5,4,32],[6,7,8,28],[15,6,5,34]]){ const m=new THREE.Mesh(new THREE.BoxGeometry(bw,bh,4),new THREE.MeshStandardMaterial({color:0x8a7f78,roughness:1})); m.position.set(bx,y-6+bh/2,zf+bz); add(m); }
  // Requisiten
  try{ const fl=await model('mounted_fluorescent_lights'); fl.updateMatrixWorld(true); const bb=new THREE.Box3().setFromObject(fl);
    for(const xx of [-3.2,0.15,3.4]){ const o=fl.clone(true); o.position.set(xx,y+HH-bb.max.y,(zw+zf)/2+0.1); o.rotation.y=Math.PI/2; add(o); } }catch(e){ console.log('[log] model fl '+e); }
  try{ const pl=await model('potted_plant_02'); for(const [px,ps] of [[1.75,1.15],[-3.0,1.0],[4.6,1.1]]){ const o=pl.clone(true); o.position.set(px,y,zw+wt+0.3); o.scale.setScalar(ps); add(o); } }catch(e){ console.log('[log] model plant '+e); }
  add(tbox('wood',1.3,0.05,0.4,3.2,y+0.46,zf-0.28)); for(const xx of [2.7,3.7]) add(tbox('steelDark',0.05,0.44,0.36,xx,y+0.22,zf-0.28));
  // Feuerlöscher
  const ext=new THREE.Mesh(new THREE.CylinderGeometry(0.075,0.075,0.5,14),new THREE.MeshStandardMaterial({color:0xc4161c,roughness:0.35,envMapIntensity:LIGHT.env})); ext.position.set(-1.25,y+0.55,zw+wt+0.1); ext.castShadow=true; add(ext);
  const ext2=new THREE.Mesh(new THREE.CylinderGeometry(0.03,0.04,0.08,10),new THREE.MeshStandardMaterial({color:0x222222,roughness:0.5})); ext2.position.set(-1.25,y+0.84,zw+wt+0.1); add(ext2);
  // Licht: tiefe warme Sonne durch die Fenster gegenüber, fällt auf Aufzugswand und Figuren
  const L=LIGHT.hall;
  const sun=new THREE.DirectionalLight(L.sunColor,L.sun); sun.position.set(-7,y+4.2,zf+12); sun.target.position.set(0.3,y+0.6,1.4);
  sun.castShadow=true; sun.shadow.mapSize.set(4096,4096); sun.shadow.bias=-0.0005; sun.shadow.normalBias=0.03; sun.shadow.radius=4;
  Object.assign(sun.shadow.camera,{left:-6,right:6,top:5,bottom:-5,near:2,far:30}); g.add(sun); g.add(sun.target);
  const hemi=new THREE.HemisphereLight(L.hemiSky,L.hemiGround,L.hemi); g.add(hemi);
  const rim=new THREE.PointLight(0xa8c6ff,1.4,7,2); rim.position.set(1.5,y+2.6,1.2); g.add(rim);
  for(const xx of [-3.2,0.15,3.4]){ const p=new THREE.PointLight(0xffe2c0,L.ceil,5,2); p.position.set(xx,y+HH-0.35,2.3); g.add(p); }
  const beamMat=new THREE.ShaderMaterial({ transparent:true, depthWrite:false, blending:THREE.AdditiveBlending, uniforms:{uS:{value:L.beams},uC:{value:new THREE.Color(0xffb878)}},
    vertexShader:'varying vec2 vU; void main(){ vU=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader:'uniform float uS; uniform vec3 uC; varying vec2 vU; void main(){ float a=smoothstep(0.,.18,vU.x)*smoothstep(1.,.82,vU.x)*smoothstep(1.,0.,vU.y)*smoothstep(0.,.06,vU.y); gl_FragColor=vec4(uC*a*uS,1.); }' });
  const dir=new THREE.Vector3().subVectors(sun.target.position,sun.position).normalize();
  for(const [a,b,lo,hi] of panes){ const len=3.4; const geo=new THREE.BufferGeometry(); const P=[[a,hi],[b,hi],[b,lo],[a,lo]].map(([px,py])=>new THREE.Vector3(px,py,zf));
    const F=P.map(p=>p.clone().addScaledVector(dir,len)); const pos=[],uv=[];
    const quad=(A,B,Cc,D,u0,u1)=>{ pos.push(...A.toArray(),...B.toArray(),...Cc.toArray(),...A.toArray(),...Cc.toArray(),...D.toArray()); uv.push(u0,0,u1,0,u1,1,u0,0,u1,1,u0,1); };
    // ein durchgehendes Band aus der Fensterfläche heraus (Mitte der Öffnung)
    for(let k=0;k<4;k++){ const k2=(k+1)%4; quad(P[k],P[k2],F[k2],F[k],0,1); }
    geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3)); geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    const m=new THREE.Mesh(geo,beamMat); m.frustumCulled=false; add(m); }
  return { g, doors, sun, hemi }; }

// ---------------- Schacht (nur für die Einstiegs-Einstellung) ----------------
export function buildShaft(scene){
  const g=new THREE.Group(); g.name='shaft'; scene.add(g); const add=o=>{ g.add(o); return o; };
  const x0=-1.75,x1=1.75,z0=-1.45,z1=1.4, y0=-40, y1=40;
  add(tbox('shaft',0.2,y1-y0,z1-z0,x0-0.1,(y0+y1)/2,(z0+z1)/2)); add(tbox('shaft',0.2,y1-y0,z1-z0,x1+0.1,(y0+y1)/2,(z0+z1)/2));
  add(tbox('shaft',x1-x0+0.4,y1-y0,0.2,0,(y0+y1)/2,z0-0.1));
  // Vorderwand mit Schachttüren je Etage (3.4 m)
  for(let y=-34;y<36;y+=3.4){ add(tbox('shaft',x1-x0,1.35,0.2,0,y+2.05+0.675,z1+0.1)); add(tbox('shaft',-0.3-x0,2.05,0.2,(x0-0.3)/2,y+1.025,z1+0.1));
    add(tbox('shaft',x1-0.6,2.05,0.2,(x1+0.6)/2,y+1.025,z1+0.1)); add(tbox('steelDoor',0.9,2.05,0.04,0.15,y+1.025,z1+0.02));
    add(tbox('steelDark',x1-x0,0.08,0.06,0,y+2.1,z1-0.01));
    const fl=Math.round(y/3.4)+4; if(fl>=0&&fl<=12){ const c=document.createElement('canvas'); c.width=128; c.height=128; const x=c.getContext('2d'); x.fillStyle='#c9c4ba'; x.fillRect(0,0,128,128);
      x.fillStyle='#1c1c1c'; x.font=`bold 96px ${FONT}`; x.textAlign='center'; x.textBaseline='middle'; x.fillText(fl===0?'E':String(fl),64,70);
      const t=new THREE.CanvasTexture(c); t.colorSpace=THREE.SRGBColorSpace; const m=new THREE.Mesh(new THREE.PlaneGeometry(0.32,0.32),new THREE.MeshStandardMaterial({map:t,roughness:0.9}));
      m.position.set(x0+0.45,y+2.45,z1-0.005); m.rotation.y=Math.PI; add(m); } }
  // Führungsschienen + Seile
  for(const s of [-1,1]){ add(tbox('steelDark',0.06,y1-y0,0.12,s*1.02,(y0+y1)/2,-0.05)); add(tbox('steelDark',0.12,y1-y0,0.02,s*1.06,(y0+y1)/2,-0.05)); }
  const ropeM=new THREE.MeshStandardMaterial({color:0x2e3135,roughness:0.5,metalness:0.6,envMapIntensity:LIGHT.env});
  const ropes=[]; for(const x of [0.05,0.12,0.19,0.26]){ const r=new THREE.Mesh(new THREE.CylinderGeometry(0.008,0.008,1,6),ropeM); r.position.set(x,0,0.05); add(r); ropes.push(r); }
  const lamps=[]; for(let y=-34;y<36;y+=3.4){ for(const lx of [x0+0.03,x1-0.03]){ const l=new THREE.Mesh(new THREE.BoxGeometry(0.04,0.5,0.06),new THREE.MeshBasicMaterial({color:0xffe2b0,toneMapped:false})); l.position.set(lx,y+1.6,-0.7); add(l); lamps.push(l); } }
  const pl=new THREE.PointLight(0xffc68a,18,16,1.4); g.add(pl);
  const cool=new THREE.PointLight(0x9ab8ff,10,16,1.4); g.add(cool);
  return { g, ropes, pl, cool }; }
