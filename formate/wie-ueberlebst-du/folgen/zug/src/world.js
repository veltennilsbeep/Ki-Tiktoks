import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { PAL, LIGHT, TR, FOG } from './art.js';
import { tbox, texMat, worldUV } from './tex.js';
import { buildFX } from './fx.js';

// ---------------- Koordinaten (Meter) ----------------
// Gleis entlang x, Zug fährt Richtung +x. Der umgestürzte Baum liegt bei x=0 quer über dem Gleis.
// +z = Sonnenseite (links in Fahrtrichtung). Wagen-Lokalraum: x entlang Wagen (+x = vorne), y=0 Wagenboden, z quer.
// Wagen 0 = vorne mit Führerstand, Wagen 1 = Mitte (Hauptfigur), Wagen 2 = hinten (roter Notfallknopf).
export const CAR = { L: TR.CL, half: TR.CL/2, zi: TR.innerZ, zo: TR.W/2, H: TR.H,
  pillars: [-5.65,-3.77,-1.88,0,1.88,3.77,5.65], doorX: 6.3, doorW: 1.3, sill: 0.82, top: 1.96,
  rows: [ [-4.65, 1], [-2.9, -1], [-0.87, 1], [0.87, -1], [2.9, 1], [4.65, -1] ],   // [Kissenmitte x, Blickrichtung]
  cabX: 6.0, noseX: 9.3 };
export const LAND={ x:-325, z:4.9 };   // Landestelle im Gebüsch (Option 2)
export const HERO_SEAT = { car:1, row:2, side:1 };   // Wagen 1, Reihe x=-0.87 (Blick nach vorne), Fensterplatz Sonnenseite

const rnd=(s=>()=>{ s=(s*16807)%2147483647; return s/2147483647; });
const FONT='"DejaVu Sans","Arial",sans-serif';
function canvasTex(w,h,draw){ const c=document.createElement('canvas'); c.width=w; c.height=h; const x=c.getContext('2d'); draw(x,w,h);
  const t=new THREE.CanvasTexture(c); t.colorSpace=THREE.SRGBColorSpace; t.anisotropy=8; t.userData.canvas=c; return t; }
const shadowAll=o=>{ o.traverse(m=>{ if(m.isMesh){ m.castShadow=true; m.receiveShadow=true; } }); return o; };
function mesh(geo,mat,x=0,y=0,z=0){ const m=new THREE.Mesh(geo,mat); m.position.set(x,y,z); m.castShadow=m.receiveShadow=true; return m; }
function stdMat(color,o={}){ return new THREE.MeshStandardMaterial({ color, roughness:0.6, metalness:0, envMapIntensity:LIGHT.env, ...o }); }
const glassMat=()=>new THREE.MeshStandardMaterial({ color:0x9fb8c4, roughness:0.04, metalness:0.1, transparent:true, opacity:0.13, depthWrite:false, side:THREE.DoubleSide, envMapIntensity:1.2 });

// ---------- LED-Anzeige (Laufschrift, orange) ----------
export function makeDisplay(w=1.25,h=0.17){
  const state={ text:'Nächster Halt: Waldheim', scroll:0, warn:false, blink:1 };
  const tex=canvasTex(768,128,()=>{});
  const redraw=()=>{ const c=tex.userData.canvas, x=c.getContext('2d'), W=c.width, H=c.height;
    x.fillStyle='#040506'; x.fillRect(0,0,W,H);
    x.fillStyle=state.warn?'rgba(255,40,30,0.06)':'rgba(255,150,40,0.05)'; for(let i=0;i<W;i+=6) for(let j=0;j<H;j+=6) x.fillRect(i,j,4,4);
    const col=state.warn?`rgba(255,60,40,${state.blink})`:'rgba(255,170,50,1)';
    x.fillStyle=col; x.font=`bold 56px ${FONT}`; x.textBaseline='middle'; x.shadowColor=col; x.shadowBlur=14;
    const tw=x.measureText(state.text).width; const off = tw>W-40 ? -((state.scroll*140)%(tw+120)) : (W-tw)/2;
    x.fillText(state.text, 20+ (tw>W-40?off:off-20), H/2+4); if(tw>W-40) x.fillText(state.text, 20+off+tw+120, H/2+4);
    x.shadowBlur=0; tex.needsUpdate=true; };
  redraw();
  const g=new THREE.Group();
  const scr=new THREE.Mesh(new THREE.PlaneGeometry(w,h), new THREE.MeshStandardMaterial({ color:0x000000, emissive:0xffffff, emissiveMap:tex, emissiveIntensity:2.2, roughness:0.3 }));
  g.add(scr); const box=tbox('dark',w+0.06,h+0.06,0.06,0,0,-0.035); g.add(box);
  g.userData.set=(o)=>{ let ch=false; for(const k in o) if(state[k]!==o[k]){ state[k]=o[k]; ch=true; } if(ch) redraw(); };
  return g; }

// ---------- Sitzgruppe: Doppelsitz (Blick +x im lokalen Raum) ----------
function makeSeat(accent=false){
  const g=new THREE.Group(); const W=0.9;
  g.add(tbox('seatShell',0.42,0.3,W-0.08,0.02,0.15,0));                       // Sockel
  g.add(tbox(accent?'seatRed':'seat',0.47,0.12,W,0.02,0.4,0));                  // Sitzkissen
  const back=new THREE.Group(); back.position.set(-0.23,0.44,0); back.rotation.z=0.13; g.add(back);
  back.add(tbox('seatShell',0.06,0.78,W,-0.05,0.39,0));                        // Rückschale
  back.add(tbox(accent?'seatRed':'seat',0.09,0.66,W-0.06,0.025,0.36,0));      // Rückenpolster
  back.add(tbox('seatRed',0.1,0.16,W-0.06,0.03,0.78,0));                        // Kopfteil (Akzent)
  const grip=mesh(new THREE.TorusGeometry(0.05,0.012,6,10,Math.PI), texMat('steel'), -0.06,0.82,-W/2+0.08); grip.rotation.y=Math.PI/2; back.add(grip);
  return g; }

// ---------- Schiebetür (Seiteneingang): zwei Flügel, öffnen entlang x ----------
function makeSideDoor(side){
  const g=new THREE.Group(); const leaves=[];
  for(const s of [-1,1]){ const L=new THREE.Group();
    L.add(tbox('paintRed',0.64,0.6,0.04,0,0.3-0.6,0));                            // unten außen (unter Boden-Niveau bis Schwelle)
    L.add(tbox('paintGrey',0.64,2.0,0.035,0,1.0,0));
    const gl=new THREE.Mesh(new THREE.PlaneGeometry(0.46,1.1),glassMat()); gl.position.set(0,1.25,side*0.022); L.add(gl);
    const gl2=gl.clone(); gl2.position.z=-side*0.022; L.add(gl2);
    // Fensterrahmen (dunkel) außen
    for(const [w,h,x,y] of [[0.5,0.04,0,1.82],[0.5,0.04,0,0.68],[0.04,1.18,-0.25,1.25],[0.04,1.18,0.25,1.25]]) L.add(tbox('dark',w,h,0.05,x,y,0));
    L.userData.s=s; L.position.x=s*0.325; g.add(L); leaves.push(L); }
  // Lichtband/Taster
  const btn=mesh(new THREE.CylinderGeometry(0.035,0.035,0.02,14), stdMat(0x2bc451,{emissive:0x2bc451,emissiveIntensity:0.6})); btn.rotation.x=Math.PI/2; btn.position.set(0.36,1.1,side*0.03); g.add(btn);
  g.userData.open=(k)=>{ for(const L of leaves) L.position.x=L.userData.s*(0.325+0.62*k); };
  return { g, leaves }; }

// ---------- Verbindungstür (Glas, schiebt nach +z) ----------
function makeGangDoor(){
  const g=new THREE.Group(); const leaf=new THREE.Group(); g.add(leaf);
  for(const [w,h,y,z] of [[0.06,1.98,0.99,-0.42],[0.06,1.98,0.99,0.42],[0.9,0.08,1.94,0],[0.9,0.12,0.06,0]]) leaf.add(tbox('steel',0.05,h,w===0.9?0.9:0.06,0,y,z));
  const gl=new THREE.Mesh(new THREE.PlaneGeometry(0.8,1.8),glassMat()); gl.rotation.y=Math.PI/2; gl.position.y=1.0; leaf.add(gl);
  // Türgriff-Leiste + Symbol
  leaf.add(tbox('dark',0.03,0.28,0.05,0.03,1.05,0.34));
  g.userData.open=(k)=>{ leaf.position.z=0.86*k; };
  return g; }

// ---------- Bedienfeld im Führerstand ----------
function makeConsole(){
  const g=new THREE.Group(); const buttons=[]; const lamps=[]; const screens=[];
  // Pult unter der Frontscheibe (x 8.55..9.25), Oberfläche schräg
  g.add(tbox('desk',0.95,0.8,2.62,8.95,0.4,0));
  const top=new THREE.Group(); top.position.set(8.92,0.96,0); top.rotation.z=0.42; g.add(top);
  top.add(tbox('deskTop',0.7,0.05,2.5,0,0,0));
  // Bildschirme (Canvas)
  const mkScreen=(w,h,x,z,kind)=>{ const st={ kind, t:0, warn:false };
    const tex=canvasTex(256,160,()=>{});
    const draw=()=>{ const c=tex.userData.canvas, X=c.getContext('2d'); X.fillStyle='#071018'; X.fillRect(0,0,256,160);
      if(st.kind==='speed'){ X.strokeStyle='#2a3a48'; X.lineWidth=10; X.beginPath(); X.arc(128,96,58,Math.PI*0.8,Math.PI*2.2); X.stroke();
        const v=st.v??0.75; X.strokeStyle=st.warn?'#ff3b20':'#39d0ff'; X.beginPath(); X.arc(128,96,58,Math.PI*0.8,Math.PI*(0.8+1.4*v)); X.stroke();
        X.fillStyle='#e8f6ff'; X.font=`bold 44px ${FONT}`; X.textAlign='center'; X.fillText(String(Math.round(v*160)),128,108); X.font=`20px ${FONT}`; X.fillText('km/h',128,138); }
      else if(st.kind==='map'){ X.strokeStyle='#38c172'; X.lineWidth=6; X.beginPath(); X.moveTo(10,120); X.bezierCurveTo(80,110,150,40,246,50); X.stroke();
        X.fillStyle=st.warn?(st.blink>0.5?'#ff3b20':'#7a1d12'):'#ffcc33'; X.beginPath(); X.arc(200,52,12,0,7); X.fill(); X.fillStyle='#fff'; X.beginPath(); X.arc(60,112,9,0,7); X.fill(); }
      else { X.fillStyle=st.warn?(st.blink>0.5?'#ff3b20':'#3a0d08'):'#16324a'; X.fillRect(8,8,240,144); X.fillStyle='#fff'; X.font=`bold 40px ${FONT}`; X.textAlign='center'; X.fillText(st.warn?'!!!':'OK',128,95); }
      tex.needsUpdate=true; };
    draw();
    const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h), new THREE.MeshStandardMaterial({ color:0, emissive:0xffffff, emissiveMap:tex, emissiveIntensity:1.6 }));
    m.rotation.x=-Math.PI/2; m.rotation.z=-Math.PI/2; m.position.set(x,0.03,z); top.add(m);
    const bez=tbox('dark',h+0.03,0.02,w+0.03,x,0.02,z); top.add(bez);
    screens.push({ set:(o)=>{ let ch=false; for(const k in o) if(st[k]!==o[k]){ st[k]=o[k]; ch=true; } if(ch) draw(); } }); };
  mkScreen(0.34,0.22,0.05,-0.75,'speed'); mkScreen(0.34,0.22,0.05,0.75,'map'); mkScreen(0.26,0.18,0.05,0.0,'status');
  // Knopfreihen (bunt) auf dem Pult
  const cols=[PAL.btnRed,PAL.btnGreen,PAL.btnYellow,PAL.btnBlue,PAL.btnWhite,PAL.btnOrange];
  const R=rnd(77);
  for(let row=0; row<3; row++) for(let i=0;i<14;i++){ const z=-1.12+i*0.16+(row%2)*0.08; if(Math.abs(z)<0.2||Math.abs(Math.abs(z)-0.75)<0.22) continue;
    const c=cols[Math.floor(R()*cols.length)]; const r=0.022+R()*0.012;
    const b=new THREE.Group(); b.position.set(-0.22+row*0.11,0.025,z); top.add(b);
    b.add(mesh(new THREE.CylinderGeometry(r*1.35,r*1.45,0.014,16), texMat('steel'),0,0,0));
    const cap=mesh(new THREE.CylinderGeometry(r,r,0.022,16), stdMat(c,{ roughness:0.3, emissive:c, emissiveIntensity:0.0 }),0,0.016,0); b.add(cap);
    buttons.push({ g:b, cap, c }); }
  // Kippschalter
  for(let i=0;i<8;i++){ const z=-0.42+i*0.12; const sw=new THREE.Group(); sw.position.set(0.22,0.03,z); top.add(sw);
    sw.add(tbox('steel',0.05,0.02,0.04,0,0,0)); const lev=mesh(new THREE.CylinderGeometry(0.007,0.009,0.07,6), texMat('steel'),0,0.035,0); lev.rotation.z=(i%2?0.4:-0.4); sw.add(lev); }
  // Fahrhebel
  const lever=new THREE.Group(); lever.position.set(0.0,0.03,-0.42); top.add(lever);
  lever.add(mesh(new THREE.BoxGeometry(0.12,0.03,0.06), texMat('dark'),0,0,0));
  const stick=mesh(new THREE.CylinderGeometry(0.012,0.012,0.16,8), texMat('steel'),0,0.08,0); stick.rotation.z=0.5; lever.add(stick);
  lever.add(mesh(new THREE.SphereGeometry(0.03,10,8), stdMat(0x111111,{roughness:0.3}),-0.04,0.15,0));
  // Warnleuchten über dem Pult (an der Decke vor der Scheibe)
  for(const z of [-0.9,0.9]){ const l=mesh(new THREE.SphereGeometry(0.06,14,10,0,Math.PI*2,0,Math.PI/2), stdMat(PAL.warn,{ emissive:PAL.warn, emissiveIntensity:0, roughness:0.2, transparent:true, opacity:0.9 }), 8.55,2.05,z);
    l.rotation.x=Math.PI; g.add(l); g.add(tbox('dark',0.16,0.04,0.16,8.55,2.08,z)); lamps.push(l); }
  // Seitenkonsole neben dem Fahrersitz (z>0) – "Neben dem Sitz ... ein Bedienfeld voller Knöpfe"
  const side=new THREE.Group(); side.position.set(8.0,0,0.42); g.add(side);
  side.add(tbox('desk',0.55,0.72,0.34,0,0.36,0));
  const st=new THREE.Group(); st.position.set(0,0.74,0); st.rotation.x=-0.25; side.add(st); st.add(tbox('deskTop',0.52,0.04,0.32,0,0,0));
  const big=[]; for(let i=0;i<4;i++) for(let j=0;j<3;j++){ const c=cols[(i*3+j*2)%cols.length]; const b=new THREE.Group(); b.position.set(-0.18+i*0.12,0.02,-0.1+j*0.1); st.add(b);
    b.add(mesh(new THREE.CylinderGeometry(0.032,0.034,0.012,16), texMat('steel')));
    const cap=mesh(new THREE.CylinderGeometry(0.025,0.025,0.026,16), stdMat(c,{ roughness:0.3, emissive:c, emissiveIntensity:0.0 }),0,0.018,0); b.add(cap); buttons.push({ g:b, cap, c, side:true }); big.push({g:b,cap,c}); }
  shadowAll(g);
  return { g, buttons, lamps, screens, big, lever }; }

// ---------- Roter Notfallknopf (Filmrequisite) ----------
function makeRedButton(){
  const g=new THREE.Group();
  // gelbe Schutzplatte mit Warnsymbol
  const tex=canvasTex(256,320,(x,W,H)=>{ x.fillStyle='#f2c200'; x.fillRect(0,0,W,H);
    for(let i=-H;i<W+H;i+=40){ x.fillStyle='#111'; x.beginPath(); x.moveTo(i,0); x.lineTo(i+18,0); x.lineTo(i+18-H*0.25,H*0.25); x.lineTo(i-H*0.25,H*0.25); x.fill(); }
    x.fillStyle='#f2c200'; x.fillRect(14,14,W-28,62);
    // Warndreieck unten
    x.fillStyle='#f2c200'; x.fillRect(0,H*0.72,W,H*0.28);
    const cx=W/2, cy=H*0.86; x.fillStyle='#111'; x.beginPath(); x.moveTo(cx,cy-40); x.lineTo(cx-46,cy+36); x.lineTo(cx+46,cy+36); x.closePath(); x.fill();
    x.fillStyle='#f2c200'; x.beginPath(); x.moveTo(cx,cy-22); x.lineTo(cx-30,cy+26); x.lineTo(cx+30,cy+26); x.closePath(); x.fill();
    x.fillStyle='#111'; x.font=`bold 44px ${FONT}`; x.textAlign='center'; x.fillText('!',cx,cy+22);
    x.fillStyle='#111'; x.font=`bold 30px ${FONT}`; x.fillText('NOTFALL',W/2,58); });
  const plate=new THREE.Mesh(new THREE.BoxGeometry(0.03,0.4,0.32), [stdMat(0xf2c200,{map:tex}),stdMat(0xf2c200),stdMat(0xf2c200),stdMat(0xf2c200),stdMat(0xf2c200),stdMat(0xf2c200)]);
  plate.castShadow=plate.receiveShadow=true; g.add(plate);
  const ring=mesh(new THREE.CylinderGeometry(0.075,0.085,0.05,24), texMat('steel'),0.03,0.04,0); ring.rotation.z=Math.PI/2; g.add(ring);
  const cap=mesh(new THREE.SphereGeometry(0.068,20,12,0,Math.PI*2,0,Math.PI/2), stdMat(PAL.emergency,{ roughness:0.25, emissive:PAL.emergency, emissiveIntensity:0.15 }),0.05,0.04,0); cap.rotation.z=-Math.PI/2; g.add(cap);
  // Warnlampe darüber
  const lamp=mesh(new THREE.SphereGeometry(0.045,14,10,0,Math.PI*2,0,Math.PI/2), stdMat(PAL.warn,{ emissive:PAL.warn, emissiveIntensity:0, roughness:0.2 }),0.02,0.29,0); lamp.rotation.z=-Math.PI/2; g.add(lamp);
  g.add(tbox('dark',0.04,0.07,0.07,0.0,0.29,0));
  g.userData={ cap, lamp, press:(k)=>{ cap.position.x=0.05-0.035*k; }, lit:(k)=>{ lamp.material.emissiveIntensity=4*k; cap.material.emissiveIntensity=0.15+1.2*k; } };
  return g; }

// ---------- Ein Wagen ----------
function buildCar(idx){
  const g=new THREE.Group(); g.name='car'+idx; const inner=new THREE.Group(); g.add(inner);
  const front=idx===0, rear=idx===2; const H=CAR.H, zi=CAR.zi, zo=CAR.zo, h=CAR.half;
  const xMax = front ? CAR.noseX-0.1 : h, xMin = rear ? -(CAR.noseX-0.1) : -h;
  const refs={ sideDoors:[], gangDoors:{}, displays:[], lights:[], seats:[], wheels:[], cab:null, redButton:null };
  // --- Boden, Decke ---
  inner.add(tbox('floor',xMax-xMin,0.06,zi*2,(xMax+xMin)/2,-0.03,0));
  inner.add(tbox('ceiling',xMax-xMin,0.05,zi*2,(xMax+xMin)/2,H+0.025,0));
  // Lichtbänder (warm, leuchtend)
  const ledM=new THREE.MeshStandardMaterial({ color:0x222222, emissive:PAL.ledStrip, emissiveIntensity:0.7 }); refs.ledMat=ledM;
  for(const z of [-0.38,0.38]){ const s=new THREE.Mesh(new THREE.BoxGeometry((front?CAR.cabX:h)-(rear?-CAR.cabX:-h)-0.6,0.02,0.07),ledM); s.position.set(((front?CAR.cabX:h)+(rear?-CAR.cabX:-h))/2,H-0.005,z); inner.add(s); }
  // --- Seitenwände mit Fenstern (innen + außen) ---
  const doorsX = [ -CAR.doorX, ...(front?[]:[CAR.doorX]) ];
  if(rear){ doorsX.length=0; doorsX.push(CAR.doorX); }
  if(!front&&!rear){ doorsX.length=0; doorsX.push(-CAR.doorX, CAR.doorX); }
  const openings=[]; // [x0,x1,kind]
  const P=CAR.pillars, pw=0.22;
  for(let i=0;i<P.length-1;i++) openings.push([P[i]+pw/2,P[i+1]-pw/2,'win']);
  for(const dx of doorsX) openings.push([dx-CAR.doorW/2,dx+CAR.doorW/2,'door']);
  // kleine Fenster an den Enden (außerhalb der Türen)
  if(!front) openings.push([7.12,8.25,'win']); else openings.push([6.25,8.1,'win']);
  if(!rear) openings.push([-8.25,-7.12,'win']); else openings.push([-8.1,-6.25,'win']);
  openings.sort((a,b)=>a[0]-b[0]);
  const xEndF=front?8.5:h, xEndR=rear?-8.5:-h;
  for(const s of [-1,1]){
    // Innen-/Außenhaut als Streifen: unten (bis Brüstung), oben (über Fenster), dazwischen Pfeiler
    let x=xEndR; const segs=[];
    for(const [a,b,kind] of openings){ if(a>x+0.001) segs.push([x,a,'solid']); segs.push([a,b,kind]); x=b; }
    if(x<xEndF) segs.push([x,xEndF,'solid']);
    for(const [a,b,kind] of segs){ const w=b-a, cx=(a+b)/2;
      if(kind==='door') continue;
      const yTop = kind==='win'?CAR.top:CAR.sill;
      // innen
      if(kind==='solid'){ inner.add(tbox('wallIn',w,H-0.02,0.03,cx,H/2,s*(zi+0.015))); }
      else { inner.add(tbox('wallInLow',w,CAR.sill,0.03,cx,CAR.sill/2,s*(zi+0.015))); inner.add(tbox('wallIn',w,H-CAR.top,0.03,cx,(H+CAR.top)/2,s*(zi+0.015)));
        // Fensterglas + Rahmen innen
        const gl=new THREE.Mesh(new THREE.PlaneGeometry(w,CAR.top-CAR.sill),glassMat()); gl.position.set(cx,(CAR.top+CAR.sill)/2,s*(zo-0.03)); g.add(gl);
        inner.add(tbox('dark',w,0.05,0.12,cx,CAR.sill+0.02,s*(zi-0.02)));        // Fensterbank
      }
      // außen: unten rot, Fensterband dunkel/weiß, oben weiß
      g.add(tbox('paintRed',w,0.6+CAR.sill,0.04,cx,(CAR.sill-0.6)/2,s*zo));
      if(kind==='solid') g.add(tbox('paintWhite',w,CAR.top-CAR.sill,0.04,cx,(CAR.top+CAR.sill)/2,s*zo));
      else { g.add(tbox('dark',w,0.06,0.06,cx,CAR.sill+0.03,s*zo)); g.add(tbox('dark',w,0.06,0.06,cx,CAR.top-0.03,s*zo)); }
      g.add(tbox('paintWhite',w,H+0.12-CAR.top,0.04,cx,(H+0.12+CAR.top)/2,s*zo));
    }
    // Pfeiler zwischen Fenstern (außen dunkel, innen hell)
    for(const px of P){ if(doorsX.some(d=>Math.abs(px-d)<CAR.doorW/2+0.05)) continue; g.add(tbox('dark',pw,CAR.top-CAR.sill,0.045,px,(CAR.top+CAR.sill)/2,s*zo)); inner.add(tbox('wallIn',pw,CAR.top-CAR.sill,0.06,px,(CAR.top+CAR.sill)/2,s*(zi+0.0))); }
    // Türen: Rahmen + Flügel
    for(const dx of doorsX){ const d=makeSideDoor(s); d.g.position.set(dx,0,s*(zo-0.01)); g.add(d.g); refs.sideDoors.push({ g:d.g, x:dx, side:s, open:d.g.userData.open });
      g.add(tbox('paintWhite',CAR.doorW+0.1,H+0.12-2.0,0.05,dx,(H+0.12+2.0)/2,s*zo));
      inner.add(tbox('steel',0.05,2.0,0.05,dx-CAR.doorW/2-0.03,1.0,s*(zi-0.03)));
      inner.add(tbox('steel',0.05,2.0,0.05,dx+CAR.doorW/2+0.03,1.0,s*(zi-0.03))); }
  }
  // --- Stirnwände mit Übergangstür ---
  const endWall=(x,dir,withDoor)=>{ const t=0.04;
    if(withDoor){ inner.add(tbox('wallIn',t,H,zi-0.45,x,H/2,(zi+0.45)/2)); inner.add(tbox('wallIn',t,H,zi-0.45,x,H/2,-(zi+0.45)/2)); inner.add(tbox('wallIn',t,H-2.0,0.9,x,(H+2.0)/2,0));
      const d=makeGangDoor(); d.position.set(x-dir*0.04,0,0); inner.add(d); refs.gangDoors[dir>0?'front':'rear']=d;
      if(Math.abs(Math.abs(x)-h)<0.01){
      // Faltenbalg-Übergang außen
      const bel=new THREE.Group(); bel.position.set(x+dir*0.45,0,0); for(let i=0;i<5;i++){ const k=i/4; bel.add(tbox('dark',0.08,2.3,0.06,-dir*0.4+dir*0.8*k,1.05,0.62)); bel.add(tbox('dark',0.08,2.3,0.06,-dir*0.4+dir*0.8*k,1.05,-0.62)); bel.add(tbox('dark',0.08,0.06,1.3,-dir*0.4+dir*0.8*k,2.2,0)); }
      bel.add(tbox('floor',0.9,0.05,1.2,0,-0.02,0)); g.add(bel); refs[dir>0?'bellowF':'bellowR']=bel;
      // Außen-Stirnfläche
      const fx=x+dir*0.03; g.add(tbox('paintGrey',0.04,H+0.72,zo-0.5,fx,(H+0.12-0.6)/2,(zo+0.5)/2)); g.add(tbox('paintGrey',0.04,H+0.72,zo-0.5,fx,(H+0.12-0.6)/2,-(zo+0.5)/2));
      g.add(tbox('paintGrey',0.04,H+0.12-2.02,1.0,fx,(H+0.12+2.02)/2,0)); g.add(tbox('paintGrey',0.04,0.58,1.0,fx,-0.31,0)); } }
    else inner.add(tbox('wallIn',t,H,zi*2,x,H/2,0)); };
  endWall( front?CAR.cabX:h, 1, true);
  endWall( rear?-CAR.cabX:-h, -1, true);
  if(front){ /* Trennwand Führerstand: Tür steht offen */ refs.cabDoor=refs.gangDoors.front; }
  if(rear){ refs.rearCabDoor=refs.gangDoors.rear; }
  // --- Dach außen ---
  g.add(tbox('roof',(xMax-xMin)-0.3,0.12,zo*2-0.1,(xMax+xMin)/2,H+0.18,0));
  for(const s of [-1,1]){ const r=tbox('roof',(xMax-xMin)-0.3,0.08,0.34,(xMax+xMin)/2,H+0.17,s*(zo-0.12)); r.rotation.x=s*0.5; g.add(r); }
  g.add(tbox('roof',2.4,0.32,1.6,-3.2,H+0.38,0)); g.add(tbox('roof',2.4,0.32,1.6,3.2,H+0.38,0));       // Klimageräte
  if(idx===1){ // Stromabnehmer
    const pm=texMat('dark'); const pg=new THREE.Group(); pg.position.set(0,H+0.3,0); g.add(pg);
    pg.add(tbox('dark',1.2,0.08,1.0,0,0,0)); const a1=mesh(new THREE.CylinderGeometry(0.03,0.03,1.3,6),pm,-0.3,0.45,0); a1.rotation.z=0.9; pg.add(a1); const a2=mesh(new THREE.CylinderGeometry(0.025,0.025,1.2,6),pm,0.2,1.0,0); a2.rotation.z=-0.9; pg.add(a2);
    pg.add(tbox('steel',0.12,0.05,1.6,0.45,1.45,0)); }
  // --- Fahrgestell ---
  g.add(tbox('under',(xMax-xMin)-1.2,0.55,zo*2-0.5,(xMax+xMin)/2,-0.33,0));
  const bogieXs=[(xMax-0.2)-2.4, (xMin+0.2)+2.4];
  for(const bx of bogieXs){ const b=new THREE.Group(); b.position.set(bx,-TR.floor+TR.railY,0); g.add(b);
    b.add(tbox('under',2.6,0.3,1.9,0,0.45,0)); for(const ax of [-1.05,1.05]) for(const s of [-1,1]){ const w=new THREE.Group(); w.position.set(ax,0.42,s*TR.gauge/2); b.add(w);
      const wh=mesh(new THREE.CylinderGeometry(0.42,0.42,0.14,16), texMat('dark'),0,0,0); wh.rotation.x=Math.PI/2; w.add(wh);
      const hub=mesh(new THREE.CylinderGeometry(0.16,0.16,0.18,10), texMat('steel'),0,0,0); hub.rotation.x=Math.PI/2; w.add(hub);
      w.add(tbox('steel',0.06,0.6,0.16,0,0,0)); refs.wheels.push(w); } }
  // Kupplungen (Mittelpufferkupplung)
  if(!front){ const c=new THREE.Group(); c.position.set(xEndF,-0.25,0); g.add(c); c.add(tbox('under',0.5,0.22,0.3,0.25,0,0)); refs.couplerF=c; }
  if(!rear){ const c=new THREE.Group(); c.position.set(xEndR,-0.25,0); g.add(c); c.add(tbox('under',0.5,0.22,0.3,-0.25,0,0)); refs.couplerR=c; }
  // --- Sitze, Haltestangen, Gepäckablagen ---
  const R=rnd(31+idx);
  CAR.rows.forEach(([x,dir],ri)=>{ for(const s of [-1,1]){ const seat=makeSeat(false); seat.position.set(x,0,s*(zi-0.47)); seat.rotation.y=dir>0?0:Math.PI; inner.add(seat); refs.seats.push({ x, dir, side:s, ri }); }
    const bx=x-dir*0.32; for(const s of [-1,1]){ const p=mesh(new THREE.CylinderGeometry(0.02,0.02,H,8), texMat('steel'), bx, H/2, s*0.47); inner.add(p); } });
  for(const s of [-1,1]){ const hr=mesh(new THREE.CylinderGeometry(0.018,0.018,11.4,8), texMat('steel'),0,1.98,s*0.5); hr.rotation.z=Math.PI/2; inner.add(hr);
    inner.add(tbox('steel',11.3,0.03,0.36,0,1.93,s*(zi-0.2)));
    for(let x=-5.5;x<=5.6;x+=1.85) inner.add(tbox('steel',0.03,0.25,0.03,x,2.06,s*(zi-0.05)));
    const lip=mesh(new THREE.CylinderGeometry(0.015,0.015,11.3,6), texMat('steel'),0,1.95,s*(zi-0.38)); lip.rotation.z=Math.PI/2; inner.add(lip); }
  // Haltestangen in den Einstiegsbereichen
  for(const dx of doorsX) for(const s of [-1,1]){ inner.add(mesh(new THREE.CylinderGeometry(0.022,0.022,H,8), stdMat(PAL.poleYellow,{roughness:0.35}), dx, H/2, s*0.55)); }
  // Lautsprecher + Anzeigen
  for(let x=-5;x<=5;x+=3.33){ const sp=mesh(new THREE.CylinderGeometry(0.09,0.09,0.02,16), texMat('dark'),x,H-0.01,0); inner.add(sp); }
  for(const [x,dir] of [[ (front?CAR.cabX:h)-0.06, -1 ], [ (rear?-CAR.cabX:-h)+0.06, 1 ]]){ const d=makeDisplay(); d.position.set(x,2.1,0); d.rotation.y=dir>0?Math.PI/2:-Math.PI/2; inner.add(d); refs.displays.push(d); }
  // --- Führerstand (Wagen 0 vorne) ---
  if(front){ const cab=makeConsole(); inner.add(cab.g); refs.cab=cab;
    inner.add(tbox('floor',CAR.noseX-CAR.cabX,0.06,zi*2,(CAR.noseX+CAR.cabX)/2,-0.03,0));
    // Fahrersitz (leer)
    const ds=new THREE.Group(); ds.position.set(8.05,0,-0.45); inner.add(ds);
    ds.add(mesh(new THREE.CylinderGeometry(0.05,0.07,0.42,8), texMat('steel'),0,0.21,0)); ds.add(tbox('cabSeat',0.5,0.1,0.5,0,0.47,0)); const bk=tbox('cabSeat',0.1,0.7,0.48,-0.24,0.86,0); bk.rotation.z=0.12; ds.add(bk);
    ds.add(tbox('cabSeat',0.08,0.22,0.3,-0.27,1.33,0));
    // Front: Nase + schräge Frontscheibe
    const shape=new THREE.Shape(); shape.moveTo(9.42,-0.6); shape.lineTo(9.55,-0.6); shape.lineTo(9.7,0.1); shape.lineTo(9.55,0.86); shape.lineTo(9.42,0.86); shape.closePath(); g.add(tbox('under',0.95,0.62,zo*2-0.1,8.95,-0.3,0));
    const nose=new THREE.Mesh(worldUV(new THREE.ExtrudeGeometry(shape,{depth:zo*2,bevelEnabled:true,bevelThickness:0.05,bevelSize:0.05,bevelSegments:1}).translate(0,0,-zo),2.0), texMat('paintRed')); nose.castShadow=nose.receiveShadow=true; g.add(nose);
    const wsAng=Math.atan2(9.55-8.85,CAR.top+0.28-0.86); // Neigung der Scheibe
    const ws=new THREE.Mesh(new THREE.PlaneGeometry(2.7,1.45),glassMat()); ws.rotation.y=Math.PI/2; ws.rotation.x=0; const wsG=new THREE.Group(); wsG.add(ws); wsG.position.set(9.2,1.55,0); wsG.rotation.z=wsAng; g.add(wsG);
    for(const s of [-1,1]){ const fr=tbox('dark',0.08,1.5,0.1,9.2,1.55,s*1.38); fr.rotation.z=wsAng; g.add(fr); }
    const tr=tbox('dark',0.12,0.1,2.8,9.5,0.9,0); g.add(tr); const tp=tbox('paintWhite',1.0,0.14,zo*2,8.9,H+0.06,0); tp.rotation.z=-0.15; g.add(tp);
    // Seitenwände der Nase (über Brüstung offen -> Seitenfenster)
    for(const s of [-1,1]){ inner.add(tbox('wallInLow',0.9,0.95,0.03,8.95,0.47,s*(zi+0.015))); g.add(tbox('paintRed',0.9,1.46,0.04,8.95,0.13,s*zo)); const sw=tbox('dark',0.1,1.2,0.04,9.35,1.5,s*(zo-0.05)); sw.rotation.z=wsAng; g.add(sw); g.add(tbox('paintWhite',0.5,0.3,0.04,8.75,2.2,s*zo)); }
    // Scheinwerfer
    refs.headlights=[]; for(const z of [-1.0,1.0]){ const hl=mesh(new THREE.CircleGeometry(0.12,16), new THREE.MeshStandardMaterial({ color:0, emissive:PAL.headlight, emissiveIntensity:3 }), 9.63,0.45,z); hl.rotation.y=Math.PI/2; g.add(hl); refs.headlights.push(hl); }
    inner.add(tbox('wallIn',CAR.noseX-CAR.cabX,0.05,zi*2,(CAR.noseX+CAR.cabX)/2-0.2,H+0.02,0));
  }
  if(rear){ const shape=new THREE.Shape(); shape.moveTo(-8.5,-0.6); shape.lineTo(-9.55,-0.6); shape.lineTo(-9.7,0.1); shape.lineTo(-9.55,0.86); shape.lineTo(-8.5,0.86); shape.closePath();
    const nose=new THREE.Mesh(worldUV(new THREE.ExtrudeGeometry(shape,{depth:zo*2,bevelEnabled:true,bevelThickness:0.05,bevelSize:0.05,bevelSegments:1}).translate(0,0,-zo),2.0), texMat('paintRed')); nose.castShadow=nose.receiveShadow=true; g.add(nose);
    const wsAng=-Math.atan2(9.55-8.85,CAR.top+0.28-0.86); const ws=new THREE.Mesh(new THREE.PlaneGeometry(2.7,1.45),glassMat()); ws.rotation.y=Math.PI/2; const wsG=new THREE.Group(); wsG.add(ws); wsG.position.set(-9.2,1.55,0); wsG.rotation.z=wsAng; g.add(wsG);
    g.add(tbox('dark',0.5,1.45,2.7,-9.0,1.5,0));   // Rückwand Führerstand hinten (dunkel hinter Scheibe)
    for(const s of [-1,1]){ g.add(tbox('paintRed',0.9,1.46,0.04,-8.95,0.13,s*zo)); g.add(tbox('paintWhite',0.5,1.4,0.04,-8.75,1.6,s*zo)); }
    const tp=tbox('paintWhite',1.0,0.14,zo*2,-8.9,H+0.06,0); tp.rotation.z=0.15; g.add(tp);
    for(const z of [-1.0,1.0]){ const tl=mesh(new THREE.CircleGeometry(0.1,16), new THREE.MeshStandardMaterial({ color:0, emissive:0xff2a1a, emissiveIntensity:2.5 }), -9.63,0.45,z); tl.rotation.y=-Math.PI/2; g.add(tl); }
    // roter Notfallknopf an der vorderen Stirnwand des hintersten Wagens, rechts neben der Verbindungstür (von innen gesehen)
    const rb=makeRedButton(); rb.position.set(h-0.06,1.25,-0.78); rb.rotation.y=Math.PI; inner.add(rb); refs.redButton=rb;
  }
  // Innenlicht-Hilfe: warmes Licht als Punktlichter (werden pro Einstellung nur im aktiven Wagen eingeschaltet)
  shadowAll(g);
  // Glas wirft keine Schatten
  g.traverse(o=>{ if(o.isMesh&&o.material&&o.material.transparent){ o.castShadow=false; } if(o.isMesh&&o.material&&o.material.emissiveMap){ o.castShadow=false; } });
  refs.g=g; refs.inner=inner; refs.idx=idx; return refs; }

// ---------- Zug ----------
export function buildTrain(scene){
  const group=new THREE.Group(); scene.add(group); const cars=[];
  for(let i=0;i<3;i++){ const c=buildCar(i); group.add(c.g); cars.push(c); }
  // Innenlicht: nur 4 gemeinsame Punktlichter, die in den gerade gezeigten Wagen gehängt werden (spart Shader-Kosten)
  const shared=[-4,0,4,7.6].map(x=>{ const l=new THREE.PointLight(LIGHT.innerColor,0,7,1.6); l.position.set(x,1.65,0); return l; });
  cars.forEach(c=>c.lights=shared); cars[1].inner.add(...shared);
  const lightsTo=(i)=>{ for(const l of shared) if(l.parent!==cars[i].inner) cars[i].inner.add(l); };
  // Kupplungs-Lösen: Teile, die cartoonartig wegfliegen (Bolzen, Funken)
  const bolts=[]; const bm=texMat('steel');
  for(let i=0;i<6;i++){ const b=mesh(new THREE.CylinderGeometry(0.03,0.03,0.12,8),bm); b.visible=false; group.add(b); bolts.push(b); }
  // Positionen setzen: frontX = Spitze des Zugs (Nase Wagen 0)
  const setPos=(frontX, rearGap=0)=>{ for(let i=0;i<3;i++){ const cx=frontX-CAR.noseX-i*(TR.CL+TR.gap)-(i===2?rearGap:0); cars[i].g.position.set(cx,TR.floor,0); } };
  setPos(-200);
  return { group, cars, setPos, bolts, lightsTo, shared };
}
// Mittelpunkt (Welt-x) von Wagen i bei gegebener Zugspitze
export const carX=(frontX,i,rearGap=0)=>frontX-CAR.noseX-i*(TR.CL+TR.gap)-(i===2?rearGap:0);

// ---------- Gleis ----------
const X0=-760, X1=120;
function buildTrack(scene){
  const g=new THREE.Group(); scene.add(g);
  // Schotterbett (Trapez) – in 30-m-Stücken (lange Dreiecke erzeugen Tiefenfehler)
  const sh=new THREE.Shape(); sh.moveTo(-3.3,0); sh.lineTo(-1.9,0.45); sh.lineTo(1.9,0.45); sh.lineTo(3.3,0); sh.lineTo(-3.3,0);
  for(let a=X0;a<X1;a+=30){ const bg=new THREE.ExtrudeGeometry(sh,{depth:30,bevelEnabled:false}); bg.rotateY(Math.PI/2); bg.translate(a,0,0);
    const bed=new THREE.Mesh(worldUV(bg,texMat('ballast').userData.tile),texMat('ballast')); bed.receiveShadow=true; g.add(bed); }
  // Schwellen (instanziert, in Abschnitten für Frustum-Culling)
  const sGeo=worldUV(new THREE.BoxGeometry(0.25,0.14,2.6),1.0); const sMat=texMat('sleeper'); const CH=60;
  for(let a=X0;a<X1;a+=CH){ const n=Math.floor(CH/0.62); const im=new THREE.InstancedMesh(sGeo,sMat,n); const m=new THREE.Matrix4();
    for(let i=0;i<n;i++){ m.makeTranslation(a+i*0.62,0.52,0); im.setMatrixAt(i,m); } im.receiveShadow=true; im.castShadow=true; im.computeBoundingSphere(); g.add(im); }
  // Schienen (Stücke à 20 m)
  const topM=stdMat(PAL.railTop,{metalness:0.9,roughness:0.25});
  for(let a=X0;a<X1;a+=20) for(const s of [-1,1]){ const r=tbox('rail',20,0.16,0.07,a+10,TR.railY-0.08,s*TR.gauge/2); r.name='rail'; g.add(r);
    const top=new THREE.Mesh(new THREE.BoxGeometry(20,0.012,0.06), topM); top.position.set(a+10,TR.railY+0.002,s*TR.gauge/2); top.name='railtop'; g.add(top); }
  // Oberleitungsmasten (Tiefe/Rhythmus beim Vorbeifahren)
  const mastGeo=mergeGeometries([ worldUV(new THREE.BoxGeometry(0.22,7.2,0.22).translate(0,3.6,0),1), worldUV(new THREE.BoxGeometry(0.12,0.12,3.2).translate(0,6.6,-1.5),1) ]);
  const mm=texMat('paintGrey'); const nM=Math.floor((X1-X0)/45); const mi=new THREE.InstancedMesh(mastGeo,mm,nM); const m=new THREE.Matrix4();
  for(let i=0;i<nM;i++){ m.makeTranslation(X0+i*45+12,0,3.4); mi.setMatrixAt(i,m); } mi.castShadow=true; mi.computeBoundingSphere(); g.add(mi);
  const wm=stdMat(0x222222); for(let a=X0;a<X1;a+=45){ const wire=new THREE.Mesh(new THREE.CylinderGeometry(0.012,0.012,45,4), wm); wire.rotation.z=Math.PI/2; wire.position.set(a+22.5,6.5,0); wire.name='wire'; g.add(wire); }
  return g; }

// ---------- Gelände ----------
function buildTerrain(scene){
  const W=X1-X0+200, D=360, SX=150, SZ=60;
  const geo=new THREE.PlaneGeometry(W,D,SX,SZ).toNonIndexed(); geo.rotateX(-Math.PI/2); geo.translate((X0+X1)/2,0,0);
  const p=geo.attributes.position; const cols=new Float32Array(p.count*3); const R=rnd(5);
  const hgt=(x,z)=>{ const az=Math.abs(z); if(az<4.5) return -0.02; const k=Math.min(1,(az-4.5)/30); return k*k*(2.5+1.8*Math.sin(x*0.021+z*0.05)+1.2*Math.sin(x*0.063-z*0.11)) + 0.25*Math.sin(x*0.4+z*0.7); };
  for(let i=0;i<p.count;i++) p.setY(i,hgt(p.getX(i),p.getZ(i)));
  const c=new THREE.Color(), tmp=new THREE.Color();
  for(let t=0;t<p.count;t+=3){ const cx=(p.getX(t)+p.getX(t+1)+p.getX(t+2))/3, cz=(p.getZ(t)+p.getZ(t+1)+p.getZ(t+2))/3; const az=Math.abs(cz);
    const n=Math.sin(cx*0.09+cz*0.13)+Math.sin(cx*0.031-cz*0.07);
    if(az<5.2) c.setHex(PAL.earth); else if(n>0.8) c.setHex(PAL.moss); else if(n<-0.9) c.setHex(PAL.earth); else c.setHex(PAL.grass[Math.floor((n+2)*1.2)%4]);
    tmp.copy(c).multiplyScalar(0.94+R()*0.1);
    for(let k=0;k<3;k++){ cols[(t+k)*3]=tmp.r; cols[(t+k)*3+1]=tmp.g; cols[(t+k)*3+2]=tmp.b; } }
  geo.setAttribute('color',new THREE.BufferAttribute(cols,3)); geo.computeVertexNormals();
  const mat=texMat('ground',{ vertexColors:true, flatShading:true }).clone(); mat.vertexColors=true; mat.flatShading=true;
  // Textur-Helligkeit neutralisieren -> Farbe kommt aus den Zonen, Textur liefert Struktur
  mat.onBeforeCompile=sh=>{ sh.fragmentShader=sh.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\n diffuseColor.rgb = diffuseColor.rgb/ max(dot(diffuseColor.rgb,vec3(.333)),0.05)*0.42*(0.55+0.9*dot(diffuseColor.rgb,vec3(.333))); '); };
  mat.customProgramCacheKey=()=>'terrain';
  const m=new THREE.Mesh(worldUV(geo,3.0),mat); m.receiveShadow=true; scene.add(m);
  return { mesh:m, hgt }; }

// ---------- Vegetation (stilisiert, facettiert) ----------
function colGeo(geo,hex,shade=1){ const g=geo.index?geo.toNonIndexed():geo; const c=new THREE.Color(hex).multiplyScalar(shade); const a=new Float32Array(g.attributes.position.count*3);
  for(let i=0;i<a.length;i+=3){ a[i]=c.r; a[i+1]=c.g; a[i+2]=c.b; } g.setAttribute('color',new THREE.BufferAttribute(a,3)); g.deleteAttribute('uv'); return g; }
function jitter(geo,amt,seed){ const R=rnd(seed); const p=geo.attributes.position; const map=new Map();
  for(let i=0;i<p.count;i++){ const k=`${p.getX(i).toFixed(3)},${p.getY(i).toFixed(3)},${p.getZ(i).toFixed(3)}`; if(!map.has(k)) map.set(k,[(R()-0.5)*amt,(R()-0.5)*amt,(R()-0.5)*amt]); const d=map.get(k); p.setXYZ(i,p.getX(i)+d[0],p.getY(i)+d[1],p.getZ(i)+d[2]); }
  geo.computeVertexNormals(); return geo; }
function crownGeo(seed,kind){ const R=rnd(seed); const parts=[];
  if(kind==='conifer'){ const H=7+R()*4; for(let i=0;i<4;i++){ const r=(2.0-i*0.42)*(0.9+R()*0.2); const c=new THREE.ConeGeometry(r,2.6,7,1).toNonIndexed(); c.translate(0,2.2+i*1.5+1.3,0); parts.push(colGeo(jitter(c,0.25,seed+i),[PAL.conifer,PAL.coniferB][i%2],0.95+R()*0.1)); } return mergeGeometries(parts); }
  const n=3+Math.floor(R()*2); for(let i=0;i<n;i++){ const r=1.5+R()*1.2; const s=new THREE.IcosahedronGeometry(r,1).toNonIndexed(); s.scale(1,0.85,1); s.translate((R()-0.5)*2.4,4.4+R()*2.2+(i===0?1.2:0),(R()-0.5)*2.4);
    parts.push(colGeo(jitter(s,0.35,seed+i*7),[PAL.leafA,PAL.leafB,PAL.leafC,PAL.leafAutumn][Math.floor(R()*(R()<0.15?4:3))],0.92+R()*0.16)); }
  return mergeGeometries(parts); }
function trunkGeo(seed,kind){ const R=rnd(seed); const h=kind==='conifer'?4.5:5.5; const t=new THREE.CylinderGeometry(0.13+R()*0.06,0.26+R()*0.08,h,7,2); t.translate(0,h/2,0);
  const g=jitter(t.toNonIndexed(),0.05,seed); return worldUV(g,1.2); }
function scatter(scene, defs, items, chunk=80){
  // defs: [{geo, mat}] ; items: [variant, x, y, z, rotY, scale]
  const out=[]; const m=new THREE.Matrix4(), q=new THREE.Quaternion(), s=new THREE.Vector3(), p=new THREE.Vector3(), e=new THREE.Euler();
  const byChunk={}; for(const it of items){ const k=it[0]+'_'+Math.floor(it[1]/chunk); (byChunk[k]=byChunk[k]||[]).push(it); }
  for(const k in byChunk){ const list=byChunk[k]; const d=defs[list[0][0]];
    for(const part of d.parts){ const im=new THREE.InstancedMesh(part.geo,part.mat,list.length);
      list.forEach((it,i)=>{ e.set(0,it[4],0); q.setFromEuler(e); s.setScalar(it[5]); p.set(it[1],it[2],it[3]); m.compose(p,q,s); im.setMatrixAt(i,m); });
      im.castShadow=part.cast!==false; im.receiveShadow=true; im.computeBoundingSphere(); scene.add(im); out.push(im); } }
  return out; }
function buildForest(scene, terrain){
  const leafMat=new THREE.MeshStandardMaterial({ vertexColors:true, flatShading:true, roughness:0.9, envMapIntensity:LIGHT.env });
  // Blattstruktur: feines Rauschen über Poly-Haven-Bodentextur (Laub) als Detail
  const bark=texMat('bark',{ color:0x9a8a78 });
  const defs=[]; const variants=[];
  for(let v=0;v<5;v++){ const kind=v<3?'leaf':'conifer'; defs.push({ parts:[ { geo:trunkGeo(100+v,kind), mat:bark }, { geo:crownGeo(200+v*13,kind), mat:leafMat } ] }); variants.push(kind); }
  const R=rnd(9); const items=[];
  const free=(x,z)=>{ if(Math.abs(z)<9.5) return false;
    if(x>-6&&x<8&&z<-4&&z>-15) return false;          // Baumkrone des umgestürzten Baums
    if(x>2&&x<14&&z>4&&z<12) return false;            // Wurzelstock
    return true; };
  for(let x=X0+5;x<X1;x+=2.2){ for(const s of [-1,1]){ let z=s*(9.6+R()*3);
      while(Math.abs(z)<140){ const xx=x+(R()-0.5)*2.0; if(free(xx,z)) items.push([R()<0.6?Math.floor(R()*3):3+Math.floor(R()*2), xx, terrain.hgt(xx,z)-0.1, z, R()*6.28, 0.75+R()*0.55]);
        z+=s*(Math.abs(z)<30?3.2+R()*3:6+R()*7); } } }
  const trees=scatter(scene,defs,items,60);
  // Büsche (Gebüsch) entlang der Strecke
  const bushDefs=[]; for(let v=0;v<3;v++){ const R2=rnd(400+v); const parts=[]; for(let i=0;i<4;i++){ const s=new THREE.IcosahedronGeometry(0.55+R2()*0.4,1).toNonIndexed(); s.scale(1,0.75,1); s.translate((R2()-0.5)*1.1,0.35+R2()*0.25,(R2()-0.5)*1.1); parts.push(colGeo(jitter(s,0.15,v*9+i),[PAL.leafBush,PAL.leafA,PAL.leafC][i%3],0.9+R2()*0.15)); }
    bushDefs.push({ parts:[ { geo:mergeGeometries(parts), mat:leafMat } ] }); }
  const bItems=[]; for(let x=X0+3;x<X1;x+=1.6){ for(const s of [-1,1]){ if(R()<0.55){ const z=s*(3.7+R()*4.5); if(free(x,z)||Math.abs(z)<9.5) bItems.push([Math.floor(R()*3),x+(R()-0.5),terrain.hgt(x,z),z,R()*6.28,0.7+R()*0.6]); } } }
  const bushes=scatter(scene,bushDefs,bItems.filter(b=>!(b[1]>LAND.x-9&&b[1]<LAND.x+9&&b[3]>2)),60);
  // dichtes Gebüsch an der Landestelle (Option 2) – Sonnenseite +z, einzeln (kann wackeln)
  const landing=new THREE.Group(); scene.add(landing); const lb=[];
  for(let i=0;i<7;i++){ const m=new THREE.Mesh(bushDefs[i%3].parts[0].geo,leafMat); const x=LAND.x-3.5+i*1.15+R()*0.4, z=LAND.z-0.6+R()*1.6; m.position.set(x,terrain.hgt(x,z),z); m.scale.setScalar(1.1+R()*0.45); m.rotation.y=R()*6.28; m.castShadow=m.receiveShadow=true; landing.add(m); lb.push(m); m.userData.base=m.position.clone(); }
  // Grasbüschel (Klingen)
  const blade=(seed)=>{ const R3=rnd(seed); const pos=[]; const shade=[]; for(let i=0;i<9;i++){ const a=R3()*6.28, r=R3()*0.18, h=0.25+R3()*0.35, w=0.035; const x=Math.cos(a)*r, z=Math.sin(a)*r; const lx=Math.cos(a+1.6)*w, lz=Math.sin(a+1.6)*w; const tx=x+Math.cos(a)*h*0.3, tz=z+Math.sin(a)*h*0.3;
      pos.push(x-lx,0,z-lz, x+lx,0,z+lz, tx,h,tz); } const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3)); g.computeVertexNormals(); return colGeo(g,PAL.grass[seed%4],1); };
  const gMat=new THREE.MeshStandardMaterial({ vertexColors:true, flatShading:true, side:THREE.DoubleSide, roughness:0.95, envMapIntensity:LIGHT.env });
  const gDefs=[0,1,2,3].map(i=>({ parts:[{ geo:blade(500+i), mat:gMat, cast:false }] })); const gItems=[];
  for(let x=X0+2;x<X1;x+=0.55){ for(const s of [-1,1]) for(let k=0;k<2;k++){ const z=s*(3.4+R()*7); gItems.push([Math.floor(R()*4),x+(R()-0.5)*0.5,terrain.hgt(x,z)-0.02,z,R()*6.28,0.8+R()*0.8]); } }
  const grass=scatter(scene,gDefs,gItems,60);
  return { trees, bushes, grass, landing:lb }; }

// ---------- Der umgestürzte Baum ----------
function buildFallenTree(scene){
  const g=new THREE.Group(); g.position.set(0,0,0); scene.add(g);
  const bark=texMat('bark',{ color:0xead8c0 });
  // Stamm: liegt quer (entlang z), Wurzelseite +z, Krone -z, liegt auf den Schienen
  const L=18, r0=0.95, r1=0.38; const tg=new THREE.CylinderGeometry(r1,r0,L,9,6,false).toNonIndexed(); tg.rotateX(Math.PI/2); // y->z: Spitze bei -z
  const trunk=new THREE.Mesh(worldUV(jitter(tg,0.06,3),1.2),bark); trunk.position.set(0.3,TR.railY+0.62,-2.0); trunk.rotation.y=0.12; trunk.rotation.x=-0.03; trunk.castShadow=trunk.receiveShadow=true; g.add(trunk);
  // Wurzelteller (aufgestellt) + Erdbrocken
  const rp=new THREE.Mesh(worldUV(jitter(new THREE.CylinderGeometry(1.7,1.9,0.5,10,1).toNonIndexed(),0.35,8),1.0), texMat('ground',{ color:0x7a6248 })); rp.rotation.x=Math.PI/2; rp.position.set(1.3,1.4,6.4); rp.rotation.y=0.12; rp.castShadow=rp.receiveShadow=true; g.add(rp);
  const rootM=bark; for(let i=0;i<9;i++){ const a=i/9*Math.PI*2; const rt=new THREE.Mesh(new THREE.CylinderGeometry(0.04,0.11,1.5,5),rootM); rt.position.set(1.3+Math.cos(a)*1.4,1.4+Math.sin(a)*1.3,6.75); rt.rotation.set(Math.PI/2+Math.sin(a)*0.4,0,Math.cos(a)*0.4); rt.castShadow=true; g.add(rt); }
  // Stumpf mit Bruchkante bei der Wurzel
  const stump=new THREE.Mesh(worldUV(new THREE.CylinderGeometry(0.58,0.7,0.9,9).toNonIndexed(),1.2),bark); stump.position.set(1.7,0.45,9.2); stump.castShadow=true; g.add(stump);
  const spl=new THREE.MeshStandardMaterial({ color:0xd9b98a, flatShading:true, roughness:0.9 });
  for(let i=0;i<7;i++){ const sp=new THREE.Mesh(new THREE.ConeGeometry(0.1,0.5+Math.random()*0,4),spl); const a=i/7*6.28; sp.position.set(1.7+Math.cos(a)*0.4,1.05,9.2+Math.sin(a)*0.4); sp.rotation.set(Math.sin(a)*0.3,a,Math.cos(a)*0.3); g.add(sp); }
  // Äste + Laubmassen auf der Kronen-Seite
  const leafMat=new THREE.MeshStandardMaterial({ vertexColors:true, flatShading:true, roughness:0.9, envMapIntensity:LIGHT.env });
  const R=rnd(21); const crowns=[];
  for(let i=0;i<18;i++){ const z=-0.6-i*0.55-R()*0.3; const a=(i%2?1:-1)*(0.15+R()*0.8);
    const bl=1.8+R()*2.2; const br=new THREE.Mesh(worldUV(new THREE.CylinderGeometry(0.05,0.13,bl,6).toNonIndexed(),1.0),bark);
    const bx=0.3+0.12*(-2.0-z)*0.12, by=TR.railY+0.8; br.position.set(bx+Math.sin(a)*bl*0.5,by+Math.cos(a)*bl*0.5,z); br.rotation.set(0.25*(R()-0.5),0,-a); br.castShadow=true; g.add(br);
    const cg=new THREE.IcosahedronGeometry(1.1+R()*0.9,1).toNonIndexed(); cg.scale(1.15,0.85,1.15); colGeo(jitter(cg,0.25,30+i),[PAL.leafA,PAL.leafB,PAL.leafC][i%3],0.95+R()*0.1);
    const c=new THREE.Mesh(cg,leafMat); c.position.set(bx+Math.sin(a)*bl*1.05,by+Math.cos(a)*bl*1.0,z+(R()-0.5)*0.6); c.castShadow=c.receiveShadow=true; g.add(c); crowns.push(c); }
  // lose Blätterhaufen/Zweige auf dem Gleis
  for(let i=0;i<6;i++){ const cg=new THREE.IcosahedronGeometry(0.35+R()*0.25,0).toNonIndexed(); cg.scale(1.3,0.5,1.3); colGeo(cg,[PAL.leafA,PAL.leafB,PAL.leafC][i%3],1);
    const c=new THREE.Mesh(cg,leafMat); c.position.set(-0.8+R()*2,TR.railY+0.05,-1.8+R()*3.2); c.castShadow=true; g.add(c); }
  // Laub/Zweige auf den Schienen vor dem Baum
  return { g, trunk, crowns }; }

// ---------- Himmel ----------
function buildSky(scene){
  const mat=new THREE.ShaderMaterial({ side:THREE.BackSide, depthWrite:false, fog:false,
    uniforms:{ top:{value:new THREE.Color(PAL.skyTop)}, hor:{value:new THREE.Color(PAL.skyHor)}, sun:{value:new THREE.Vector3(...LIGHT.sunDir).normalize()} },
    vertexShader:`varying vec3 vD; void main(){ vD=normalize(position); vec4 p=modelViewMatrix*vec4(position,1.); gl_Position=projectionMatrix*p; gl_Position.z=gl_Position.w; }`,
    fragmentShader:`uniform vec3 top,hor,sun; varying vec3 vD; void main(){ float h=clamp(vD.y,0.,1.); vec3 c=mix(hor,top,pow(h,0.55));
      float s=max(dot(vD,sun),0.); c+=vec3(1.,0.72,0.42)*(pow(s,8.)*0.35+pow(s,64.)*0.7+pow(s,900.)*3.);
      // weiche Wolkenbänder
      float cl=sin(vD.x*9.+vD.z*4.)*sin(vD.z*7.-vD.x*3.)*0.5+0.5; c=mix(c,vec3(1.,0.92,0.84),smoothstep(0.62,0.95,cl)*smoothstep(0.08,0.25,h)*(1.-smoothstep(0.4,0.7,h))*0.35);
      if(vD.y<0.) c=hor*0.9; gl_FragColor=vec4(c,1.); }` });
  const sky=new THREE.Mesh(new THREE.SphereGeometry(900,32,16),mat); sky.renderOrder=-1; sky.frustumCulled=false; scene.add(sky); return sky; }

// ---------- Licht ----------
function buildLights(scene){
  const sun=new THREE.DirectionalLight(LIGHT.sunColor,LIGHT.sun); sun.castShadow=true; sun.shadow.mapSize.set(2048,2048);
  sun.shadow.bias=-0.0004; sun.shadow.normalBias=0.03; sun.shadow.radius=4; scene.add(sun); scene.add(sun.target);
  const hemi=new THREE.HemisphereLight(LIGHT.hemiSky,LIGHT.hemiGround,LIGHT.hemi); scene.add(hemi);
  const fill=new THREE.DirectionalLight(LIGHT.fillColor,LIGHT.fill); fill.position.set(-30,20,-40); scene.add(fill);
  const rim=new THREE.DirectionalLight(LIGHT.rimColor,LIGHT.rim); rim.position.set(-20,30,-10); scene.add(rim);
  // Shadow-Kamera eng um den Fokuspunkt der Einstellung
  const focus=(x,y,z,r=14)=>{ const d=new THREE.Vector3(...LIGHT.sunDir).normalize(); sun.position.set(x+d.x*60,y+d.y*60,z+d.z*60); sun.target.position.set(x,y,z); sun.target.updateMatrixWorld();
    const c=sun.shadow.camera; c.left=-r; c.right=r; c.top=r; c.bottom=-r; c.near=1; c.far=140; c.updateProjectionMatrix(); };
  focus(0,1,0);
  return { sun, hemi, fill, rim, focus }; }

// ---------- Lichtkeile durch die Fenster (fake-volumetrisch) ----------
function buildBeams(train){
  const mat=new THREE.ShaderMaterial({ transparent:true, depthWrite:false, blending:THREE.AdditiveBlending, side:THREE.DoubleSide, fog:false,
    uniforms:{ uS:{value:LIGHT.beams}, uCol:{value:new THREE.Color(0xffc489)} },
    vertexShader:`varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
    fragmentShader:`uniform float uS; uniform vec3 uCol; varying vec2 vUv; void main(){ float a=smoothstep(0.,0.25,vUv.x)*smoothstep(1.,0.75,vUv.x)*(1.-vUv.y)*smoothstep(0.,0.12,vUv.y); gl_FragColor=vec4(uCol*a*uS,1.); }` });
  const d=new THREE.Vector3(...LIGHT.sunDir).normalize(); const beams=[];
  for(const c of train.cars){ const P=CAR.pillars; for(let i=0;i<P.length-1;i++){ const x0=P[i]+0.11, x1=P[i+1]-0.11, w=x1-x0;
      const len=2.6; const geo=new THREE.PlaneGeometry(w,len,1,1); geo.translate(0,-len/2,0);
      const m=new THREE.Mesh(geo,mat); m.position.set((x0+x1)/2,(CAR.top+CAR.sill)/2,CAR.zi);
      // Ebene entlang der Lichtrichtung ausrichten (von Fenster ins Wageninnere)
      { const X=new THREE.Vector3(1,0,0), Y=d.clone(); Y.x=0; Y.normalize(); const Z=new THREE.Vector3().crossVectors(X,Y); m.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(X,Y,Z)); }
      m.renderOrder=5; c.inner.add(m); beams.push(m); } }
  return { beams, mat }; }

export async function buildWorld(scene){
  scene.fog=new THREE.Fog(FOG.color,FOG.near,FOG.far);
  const sky=buildSky(scene); const lights=buildLights(scene);
  const terrain=buildTerrain(scene); buildTrack(scene); const forest=buildForest(scene,terrain);
  const tree=buildFallenTree(scene); const train=buildTrain(scene); const beams=buildBeams(train);
  const fx=buildFX(scene);
  return { sky, lights, terrain, forest, tree, train, beams, fx };
}
