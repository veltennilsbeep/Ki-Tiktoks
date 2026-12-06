// ================= PRAXIS: set, cast, timeline =================
// sun from the right through the waiting-room windows
sun.position.set(9.0,5.2,-2.5); sun.target.position.set(0,0.4,0.2);
Object.assign(sun.shadow.camera,{left:-12,right:12,top:12,bottom:-12,near:0.5,far:45}); sun.shadow.camera.updateProjectionMatrix();
sun.intensity = 9.5;

const PC = {wall:'#ebe5d8', wainscot:'#b9d1c3', floor:'#cdbfa6', ceil:'#f2efe8', door:'#d9d2c4', frame:'#8b8579', chair:'#3d6fb6', metal:'#9c9fa6', wood:'#b98a5a', counter:'#f3f1ec', concrete:'#a9a59c', step:'#bdb8ad', rail:'#5b6270'};
const set = new THREE.Group(); scene.add(set);
const H_ROOM = 2.6;
function box(w,h,d,col,x,y,z,opt){ const m = mesh(new THREE.BoxGeometry(w,h,d), col, opt); m.position.set(x,y,z); set.add(m); return m; }
function rb(w,h,d,r,col,x,y,z,opt){ const m = mesh(rbox(w,h,d,r), col, opt); m.position.set(x,y,z); set.add(m); return m; }
// wall along x (constant z) from x0..x1 with optional holes [[a,b,top]] (top = hole height from floor)
function wallX(z, x0, x1, holes=[], col=PC.wall, wain=true, y0=0, h=H_ROOM){
  const segs=[]; let cur=x0; holes.sort((a,b)=>a[0]-b[0]);
  for (const [a,b,top,bottom=0] of holes){ if (a>cur) segs.push([cur,a]);
    box(b-a, h-top, 0.1, col, (a+b)/2, y0+top+(h-top)/2, z); if (bottom>0) box(b-a, bottom, 0.1, col, (a+b)/2, y0+bottom/2, z); cur=b; }
  if (cur<x1) segs.push([cur,x1]);
  for (const [a,b] of segs){ box(b-a, h, 0.1, col, (a+b)/2, y0+h/2, z); if (wain) box(b-a, 0.9, 0.12, PC.wainscot, (a+b)/2, y0+0.45, z); }
}
function wallZ(x, z0, z1, holes=[], col=PC.wall, wain=true, y0=0, h=H_ROOM){
  const segs=[]; let cur=z0; holes.sort((a,b)=>a[0]-b[0]);
  for (const [a,b,top,bottom=0] of holes){ if (a>cur) segs.push([cur,a]);
    box(0.1, h-top, b-a, col, x, y0+top+(h-top)/2, (a+b)/2); if (bottom>0) box(0.1, bottom, b-a, col, x, y0+bottom/2, (a+b)/2); cur=b; }
  if (cur<z1) segs.push([cur,z1]);
  for (const [a,b] of segs){ box(0.1, h, b-a, col, x, y0+h/2, (a+b)/2); if (wain) box(0.12, 0.9, b-a, PC.wainscot, x, y0+0.45, (a+b)/2); }
}
function canvasTex(w,h,draw){ const c=document.createElement('canvas'); c.width=w; c.height=h; const x=c.getContext('2d'); draw(x,w,h); const t=new THREE.CanvasTexture(c); t.colorSpace=THREE.SRGBColorSpace; t.anisotropy=8; return t; }
function sign(w,h,tex,x,y,z,ry=0){ const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h), new THREE.MeshStandardMaterial({map:tex, roughness:0.9})); m.position.set(x,y,z); m.rotation.y=ry; m.receiveShadow=true; set.add(m); return m; }
function door(w,h,col,x,z,ry,open=0, hingeLeft=true){ // pivoted door leaf
  const piv = new THREE.Group(); piv.position.set(x,0,z); piv.rotation.y = ry; set.add(piv);
  const leaf = new THREE.Group(); piv.add(leaf);
  const l = mesh(rbox(w,h,0.05,0.015), col); l.position.set(hingeLeft? w/2 : -w/2, h/2, 0); leaf.add(l);
  const hd = mesh(cap(0.012,0.1), PC.metal); hd.rotation.z=Math.PI/2; hd.position.set(hingeLeft? w-0.12 : -w+0.12, 1.0, 0.05); leaf.add(hd);
  const hd2 = hd.clone(); hd2.position.z=-0.05; leaf.add(hd2);
  leaf.rotation.y = open; return {piv, leaf};
}

// ---- floor + ceilings
box(9.6,0.05,24, PC.floor, 1.75,-0.025,-3.5); box(6.5,0.05,3.0, PC.floor, -6.2,-0.025,1.5);
box(6.2,0.05,6.2, PC.ceil, 0,H_ROOM+0.025,0);           // waiting room
box(1.4,0.05,8.4, PC.ceil, 1.2,H_ROOM+0.025,-7.1);       // corridor
box(3.4,0.05,2.6, PC.ceil, -0.95,H_ROOM+0.025,-7.6);     // room 3
// ---- waiting room walls: x -3..3, z -3..3
wallX(3, -3, 3);                                          // back wall
wallZ(3, -3, 3, [[-1.6,-0.1,2.1,0.95],[0.7,2.3,2.1,0.95]]); // right wall with 2 windows
wallZ(-3, -3, 3, [[-2.25,-1.35,2.15],[1.0,2.0,2.2]]);     // left wall: emergency door, entrance door
wallX(-3, -3, 3, [[0.6,1.8,2.2]]);                        // front wall: corridor opening
// window frames + sills
for (const [a,b] of [[-1.6,-0.1],[0.7,2.3]]){
  box(0.14,0.06,b-a+0.1, PC.frame, 2.97,0.95,(a+b)/2); box(0.08,0.06,b-a, PC.frame, 3.0,2.1,(a+b)/2);
  box(0.08,1.15,0.05, PC.frame, 3.0,1.52,(a+b)/2); box(0.22,0.04,b-a+0.12, '#f4f2ee', 2.9,0.94,(a+b)/2);
}
// ---- corridor x 0.6..1.8, z -3..-11
wallZ(0.6, -11, -3, [[-7.95,-7.05,2.15],[-5.3,-4.4,2.15]]);    // left: room 3 (z -7.95..-7.05), room 2
wallZ(1.8, -11, -3, [[-4.9,-4.0,2.15],[-8.6,-7.7,2.15]]);      // right: room 1, room 4
wallX(-11, 0.6, 1.8, [[0.75,1.65,2.15]]);                      // end: WC
// doors
door(0.9,2.15,PC.door, 1.8,-4.0, Math.PI/2, 0, true);   // room 1 (closed)
door(0.9,2.15,PC.door, 0.6,-5.3, -Math.PI/2, 0, true);  // room 2
door(0.9,2.15,PC.door, 1.8,-7.7, Math.PI/2, 0, true);   // room 4
door(0.9,2.15,PC.door, 0.75,-11, 0, 0, true);           // WC
const d3 = door(0.9,2.15,PC.door, 0.6,-7.95, -Math.PI/2, -0.95, true); // room 3, ajar (swings into the room)
// door number signs
const numTex = n=>canvasTex(256,256,(x,w,h)=>{ x.fillStyle='#2f5d8a'; x.beginPath(); x.roundRect(8,8,240,240,30); x.fill(); x.fillStyle='#fff'; x.font='900 150px Inter Display'; x.textAlign='center'; x.textBaseline='middle'; x.fillText(n,128,140); });
sign(0.22,0.22,numTex('1'), 1.74,1.9,-3.75,-Math.PI/2);
sign(0.22,0.22,numTex('2'), 0.66,1.9,-4.15, Math.PI/2);
sign(0.22,0.22,numTex('3'), 0.66,1.9,-6.8, Math.PI/2);
sign(0.22,0.22,numTex('4'), 1.74,1.9,-7.45,-Math.PI/2);
sign(0.3,0.22,numTex('WC'), 1.2,2.3,-10.94, 0);
// ---- room 3: x -2.5..0.6, z -8.9..-6.3
wallX(-6.3, -2.5, 0.6, [], PC.wall); wallX(-8.9, -2.5, 0.6, [], PC.wall); wallZ(-2.5, -8.9, -6.3, [], PC.wall);
{ // exam table, lamp, cart, cabinet
  rb(0.7,0.12,1.9,0.05,'#8fb7c9', -1.6,0.78,-7.6); box(0.6,0.7,1.6,'#e8e8e6',-1.6,0.36,-7.6);
  box(0.62,0.02,1.4,'#f7f7f5',-1.6,0.85,-7.75);
  const lp = mesh(new THREE.CylinderGeometry(0.02,0.02,1.7,10), PC.metal); lp.position.set(-2.2,0.85,-6.7); set.add(lp);
  const sh = mesh(new THREE.ConeGeometry(0.18,0.2,20,1,true), '#dfe3e6'); sh.position.set(-2.0,1.72,-6.85); sh.rotation.z=-0.9; set.add(sh);
  rb(0.5,0.05,0.4,0.01,PC.metal,-0.3,0.85,-8.4); box(0.04,0.8,0.04,PC.metal,-0.5,0.43,-8.25); box(0.04,0.8,0.04,PC.metal,-0.1,0.43,-8.55);
  for (let i=0;i<4;i++){ const ins=mesh(cap(0.008,0.12),'#cfd4d8'); ins.rotation.z=Math.PI/2; ins.position.set(-0.4+i*0.06,0.885,-8.4); set.add(ins); }
  rb(1.0,1.9,0.45,0.02,'#f0eeea', -2.2,0.95,-8.6);
}
const lamp3 = new THREE.PointLight('#dfeaff', 2.2, 5, 2); lamp3.position.set(-1.2,2.4,-7.6); scene.add(lamp3);

// ---- reception counter (along x = -1.9, z -2.8..-0.6), staff side towards -x
{
  rb(0.55,1.1,2.3,0.03,PC.counter, -1.85,0.55,-1.7); rb(0.75,0.05,2.45,0.02,PC.wood, -1.9,1.12,-1.7);
  box(0.6,0.05,2.2,'#e9e6df', -2.25,0.75,-1.7);
  // monitor + keyboard + desk phone
  rb(0.05,0.32,0.5,0.01,'#25262b', -2.15,1.36,-2.2); box(0.05,0.2,0.03,'#25262b',-2.15,1.18,-2.2);
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.46,0.28), new THREE.MeshBasicMaterial({color:'#8fc1e6'})); scr.position.set(-2.12,1.36,-2.2); scr.rotation.y=Math.PI/2; set.add(scr);
  rb(0.18,0.05,0.24,0.02,'#2d2e33', -1.7,1.17,-1.05);                               // phone base
  const rec = mesh(cap(0.03,0.16),'#2d2e33'); rec.rotation.x=Math.PI/2; rec.position.set(-1.7,1.22,-1.05); set.add(rec);
  window.__receiver = rec;
  for (let i=0;i<5;i++) box(0.21,0.004,0.3,'#fbfbf8',-1.6,1.15+i*0.004,-2.5+i*0.01);
  rb(0.08,0.1,0.08,0.02,'#d9573b',-1.65,1.2,-2.0);                                 // pen cup
}
// emergency exit door + green sign; entrance glass door
const dEx = door(0.9,2.15,'#d8d3c6', -3.0,-1.35, Math.PI/2, 0, true);
const exTex = canvasTex(512,256,(x,w,h)=>{ x.fillStyle='#1f9e4f'; x.fillRect(0,0,w,h); x.fillStyle='#fff'; x.fillRect(16,16,w-32,h-32); x.fillStyle='#1f9e4f'; x.fillRect(26,26,w-52,h-52);
  x.fillStyle='#fff'; x.font='900 70px Inter Display'; x.fillText('NOTAUSGANG',140,150); x.beginPath(); x.arc(80,80,18,0,7); x.fill(); x.fillRect(66,100,22,70); x.fillRect(40,120,70,14); });
sign(0.6,0.3,exTex, -2.94,2.35,-1.8, Math.PI/2);
const entr = door(1.0,2.2,'#7a8890', -3.0,2.0, Math.PI/2, 0, true);
{ const glass = new THREE.Mesh(new THREE.PlaneGeometry(0.7,1.4), new THREE.MeshStandardMaterial({color:'#bcd9e6', roughness:0.3, transparent:true, opacity:0.45})); glass.position.set(0.5,1.25,0.03); entr.leaf.add(glass);
  const key = mesh(cap(0.008,0.04),'#d6b24a'); key.position.set(0.86,0.93,0.07); key.rotation.x=Math.PI/2; entr.leaf.add(key); window.__key = key; }
const entrSign = canvasTex(512,128,(x,w,h)=>{ x.fillStyle='#2f5d8a'; x.fillRect(0,0,w,h); x.fillStyle='#fff'; x.font='800 64px Inter'; x.textAlign='center'; x.fillText('EINGANG',w/2,88); });
sign(0.6,0.15,entrSign, -2.94,2.4,1.5, Math.PI/2);
// poster: "Ihre Ärztin: Dr. Hartmann" (a woman)
const posterTex = canvasTex(600,840,(x,w,h)=>{
  x.fillStyle='#f7f3ea'; x.fillRect(0,0,w,h); x.fillStyle='#2f5d8a'; x.fillRect(0,0,w,150);
  x.fillStyle='#fff'; x.font='800 54px Inter'; x.textAlign='center'; x.fillText('Ihre Ärztin:',w/2,95);
  x.fillStyle='#cfe0ea'; x.beginPath(); x.roundRect(90,190,420,460,30); x.fill();
  // simple portrait: woman, grey bob, glasses, white coat
  x.fillStyle='#f4f4f2'; x.beginPath(); x.ellipse(300,640,160,120,0,Math.PI,0); x.fill(); x.strokeStyle='#1a1a1e'; x.lineWidth=8; x.stroke();
  x.fillStyle='#b9b9b6'; x.beginPath(); x.ellipse(300,400,120,140,0,0,7); x.fill(); x.stroke();
  x.fillStyle='#f2c9a5'; x.beginPath(); x.ellipse(300,425,92,108,0,0,7); x.fill(); x.stroke();
  x.fillStyle='#b9b9b6'; x.beginPath(); x.ellipse(300,335,100,45,0,Math.PI,0); x.fill();
  x.lineWidth=7; x.beginPath(); x.arc(262,420,24,0,7); x.stroke(); x.beginPath(); x.arc(338,420,24,0,7); x.stroke(); x.beginPath(); x.moveTo(286,420); x.lineTo(314,420); x.stroke();
  x.fillStyle='#1a1a1e'; x.beginPath(); x.arc(262,422,7,0,7); x.fill(); x.beginPath(); x.arc(338,422,7,0,7); x.fill();
  x.beginPath(); x.arc(300,470,26,0.2,Math.PI-0.2); x.stroke();
  x.fillStyle='#1d1d24'; x.font='900 64px Inter Display'; x.fillText('Dr. Hartmann',w/2,735);
  x.font='600 32px Inter'; x.fillStyle='#555'; x.fillText('Allgemeinmedizin',w/2,790);
});
sign(0.6,0.84,posterTex, -0.4,1.6,-2.94, 0);
{ const fr = mesh(rbox(0.66,0.9,0.02,0.005),'#2a2a30'); fr.position.set(-0.4,1.6,-2.955); set.add(fr); }
// opening hours + small signs
sign(0.5,0.3,canvasTex(400,240,(x,w,h)=>{ x.fillStyle='#fff'; x.fillRect(0,0,w,h); x.fillStyle='#2f5d8a'; x.font='800 34px Inter'; x.fillText('Sprechzeiten',20,50); x.font='500 26px Inter'; x.fillStyle='#333'; ['Mo–Fr  8–12 Uhr','Mo, Di, Do  14–18 Uhr','Bitte Platz nehmen!'].forEach((s,i)=>x.fillText(s,20,100+i*45)); }), 2.94,1.6,-2.2,-Math.PI/2);
// ceiling lights
for (const [x,z] of [[-1.5,-1.5],[1.5,-1.5],[-1.5,1.5],[1.5,1.5],[1.2,-5],[1.2,-8.5]]){
  rb(0.6,0.04,0.6,0.01,'#ffffff', x,H_ROOM-0.02,z,{emissive:'#fff8ea', emissiveIntensity:0.8});
}
for (const [x,z,i] of [[0,0,1.1],[1.2,-5,1.2],[1.2,-9,1.0],[-1.8,-1.6,0.7]]){ const pl = new THREE.PointLight('#ffe9cc', i, 6, 2); pl.position.set(x,H_ROOM-0.6,z); scene.add(pl); }
// chairs (back wall row facing -z) + left wall row facing +x
function chair(x,z,ry){ const g=new THREE.Group(); g.position.set(x,0,z); g.rotation.y=ry; set.add(g);
  const s=mesh(rbox(0.5,0.06,0.46,0.03),PC.chair); s.position.set(0,0.45,0); g.add(s);
  const b=mesh(rbox(0.5,0.5,0.05,0.03),PC.chair); b.position.set(0,0.75,0.23); b.rotation.x=-0.12; g.add(b);
  for (const [a,c] of [[-0.22,-0.2],[0.22,-0.2],[-0.22,0.2],[0.22,0.2]]){ const l=mesh(new THREE.CylinderGeometry(0.014,0.014,0.45,8),PC.metal); l.position.set(a,0.22,c); g.add(l); }
  return g; }
const CH = [-1.8,-1.15,-0.5,0.3,1.0,1.65,2.3]; CH.forEach(x=>chair(x,2.6,0));
[0.0,0.6,-0.6].forEach(z=>chair(-2.65,z+0.3,-Math.PI/2));
// plant, magazine rack, toy corner, water dispenser
{ const pot=mesh(new THREE.CylinderGeometry(0.2,0.16,0.4,20),'#c96a3d'); pot.position.set(2.6,0.2,-2.6); set.add(pot);
  for (let i=0;i<9;i++){ const lf=mesh(new THREE.SphereGeometry(0.22,16,12),'#4f8a3c'); lf.scale.set(0.5,1.3,0.25); lf.position.set(2.6+(rnd()-.5)*0.25,0.75+rnd()*0.45,-2.6+(rnd()-.5)*0.25); lf.rotation.set(rnd(),rnd()*3,rnd()-.5); set.add(lf); }
  rb(0.5,1.1,0.25,0.02,'#c9b18e', 2.85,0.55,1.1).rotation.y=Math.PI/2;
  for (let i=0;i<4;i++){ const mg=mesh(new THREE.BoxGeometry(0.02,0.28,0.2),['#d9573b','#3d6fb6','#f2c02e','#5fb37a'][i]); mg.position.set(2.72,0.75+((i%2)*0.3),0.95+i*0.1); set.add(mg); }
  box(1.2,0.03,1.2,'#7fb6d9', 2.2,0.015,-1.0);
  for (let i=0;i<7;i++){ const c=['#d9573b','#f2c02e','#5fb37a','#3d6fb6'][i%4]; rb(0.14,0.14,0.14,0.03,c, 1.9+rnd()*0.6,0.07+(i>4?0.14:0),-1.3+rnd()*0.6).rotation.y=rnd()*3; }
  rb(0.35,1.2,0.35,0.04,'#e9eef2', -2.7,0.6,-2.65); const jug=mesh(new THREE.CylinderGeometry(0.14,0.14,0.4,20),'#9fd3ef',{transparent:true,opacity:0.8}); jug.position.set(-2.7,1.4,-2.65); set.add(jug);
}
// ---- stairwell beyond the emergency door: landing x -4.4..-3, stairs down toward -x
{
  const y0=0; box(1.4,0.05,3.0,PC.concrete,-3.7,-0.02,-1.6);
  const N=12, run=0.25, rise=0.17;
  for (let i=0;i<N;i++){ const x=-4.4-run*i-run/2; const hh2=2.12-rise*(i+1); box(run,hh2,1.3, PC.step, x, -rise*(i+1)-hh2/2, -2.35); }
  box(5.1,0.05,3.0,PC.concrete,-6.95,-rise*N-0.02,-1.6);
  wallX(-3.1, -9, -3.05, [], '#cfd3d6', false, -2.1, 4.8); wallX(-0.1, -9, -3.05, [], '#cfd3d6', false, -2.1, 4.8);
  wallZ(-9.5, -3.1, -0.1, [], '#cfd3d6', false, -2.1, 4.8);
  box(6.5,0.05,3.1,'#dcdfe1',-6.25,2.6,-1.6);
  // inner wall between stair flight and upper landing side
  box(4.2,4.75,0.08,'#cfd3d6',-6.5,0.27,-1.66); box(0.9,2.55,0.08,'#cfd3d6',-9.05,1.4,-1.66);
  for (let i=0;i<N;i++){ const x=-4.4-run*i-run/2; box(run+0.002,0.03,1.3,'#7d8288',x,-rise*(i+1)+0.004,-2.35); box(run,0.012,1.3,'#3a3d42',x+run/2-0.02,-rise*(i+1)+0.02,-2.35); }
  box(5.1,0.12,0.02,'#9aa0a6',-6.95,-1.3,-1.705);
  for (let i=0;i<=N;i+=4){ if(i<2) continue; const x=-4.4-run*i; const p=mesh(new THREE.CylinderGeometry(0.012,0.012,0.08,8),PC.rail); p.rotation.x=Math.PI/2; p.position.set(x,-rise*i+0.92,-1.68); set.add(p); }
  const rl = limb([-4.9,0.58,-1.75],[-4.4-run*N,-rise*N+0.92,-1.75],0.025,PC.rail); set.add(rl);
  // wall details: sloped colour band, floor sign, extinguisher
  { const bd=box(3.63,0.16,0.02,'#5f9e86',-5.9,0.0,-3.04); bd.rotation.z=0.597; box(1.4,0.16,0.02,'#5f9e86',-3.7,1.0,-3.04);
    const bd2=box(3.63,0.05,0.021,'#2f5f4e',-5.9,-0.12,-3.038); bd2.rotation.z=0.597;
    const tx=canvasTex(512,512,(x,w,h)=>{ x.fillStyle='#f4f1ea'; x.fillRect(0,0,w,h); x.fillStyle='#2f5f4e'; x.fillRect(0,0,w,120);
      x.fillStyle='#fff'; x.font='bold 84px sans-serif'; x.textAlign='center'; x.fillText('1. OG',w/2,92);
      x.fillStyle='#22252b'; x.font='bold 46px sans-serif'; x.fillText('Praxis',w/2,230); x.fillText('Dr. Hartmann',w/2,290); x.font='bold 120px sans-serif'; x.fillText('\u2192',w/2,450); });
    const sg=new THREE.Mesh(new THREE.PlaneGeometry(0.42,0.42), new THREE.MeshStandardMaterial({map:tx,roughness:0.9})); sg.position.set(-6.3,0.75,-3.035); set.add(sg);
    const ex=mesh(cap(0.07,0.32),'#c8322b'); ex.position.set(-3.35,0.95,-2.93); set.add(ex); box(0.05,0.08,0.05,'#22252b',-3.35,1.24,-2.93);
    const ep=box(0.5,0.02,0.02,'#22252b',-3.35,0.72,-2.96); }
  const sl = new THREE.PointLight('#cfe0ff', 2.0, 7, 2); sl.position.set(-5.5,2.2,-1.6); scene.add(sl);
  rb(0.5,0.05,0.5,0.01,'#ffffff',-5.5,2.56,-1.6,{emissive:'#eef4ff',emissiveIntensity:0.8});
}
const stairY = x => x>-4.4 ? 0 : Math.max(-0.17*12, (x+4.4)/0.25*0.17);

// ---- outside (seen through windows): street, trees, houses
const outside = new THREE.Group(); scene.add(outside);
outside.add(at(mesh(new THREE.PlaneGeometry(200,200).rotateX(-Math.PI/2), '#8fa06a'), 103.15,-0.3,0));
outside.add(at(mesh(new THREE.BoxGeometry(6,0.02,200), '#6a6b70'), 10,-0.28,0));
scene.background = new THREE.Color('#d8e6ee');
const treeCols = ['#d9572b','#e8842f','#c0392b','#e9b23a','#5e8c3d','#7aa34a'];
for (let i=0;i<26;i++){ const t=new THREE.Group(); t.add(at(mesh(new THREE.CylinderGeometry(0.12,0.18,2.2,8),'#5a3e2b'),0,0.8,0));
  const col=treeCols[Math.floor(rnd()*treeCols.length)]; for (let k=0;k<4;k++) t.add(at(mesh(new THREE.IcosahedronGeometry(0.9+rnd()*0.7,2),col),(rnd()-.5)*1.2,2.5+rnd()*1.2,(rnd()-.5)*1.2));
  t.position.set(6+rnd()*14,-0.3,-14+rnd()*28); t.traverse(o=>o.castShadow=false); outside.add(t); }
for (let i=0;i<5;i++){ const hc=['#e8d9c0','#d7b8a0','#c9d6dc','#efe3c8','#d9c3b0'][i]; const hs=mesh(new THREE.BoxGeometry(5,5+rnd()*3,6),hc); hs.position.set(17,2,-12+i*6.5); hs.castShadow=false; outside.add(hs);
  const rf=mesh(new THREE.ConeGeometry(4.3,2.5,4),'#a5523a'); rf.rotation.y=Math.PI/4; rf.position.set(17,6.3,-12+i*6.5); rf.castShadow=false; outside.add(rf); }

// ---- light shafts through the right windows (subtle)
{
  const d = sun.target.position.clone().sub(sun.position).normalize();
  for (const [a,b] of [[-1.6,-0.1],[0.7,2.3]]){
    const x=2.95, y0=0.97, y1=2.08; const base=[[x,y0,a],[x,y1,a],[x,y1,b],[x,y0,b]]; const L=4.0; const pos=[], al=[];
    base.forEach(v=>{pos.push(...v); al.push(0);}); base.forEach(v=>{pos.push(v[0]+d.x*L,v[1]+d.y*L,v[2]+d.z*L); al.push(1);});
    const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3)); g.setAttribute('along',new THREE.Float32BufferAttribute(al,1));
    g.setIndex([0,1,5,0,5,4, 1,2,6,1,6,5, 2,3,7,2,7,6, 3,0,4,3,4,7]);
    const m=new THREE.Mesh(g,shaftMat); m.layers.set(1); m.renderOrder=10; scene.add(m);
  }
}
camera.layers.enable(1);

// ================= extra character parts =================
function addGlasses(p){ const M=toon('#2a2a30'); for (const s of [-1,1]){ const r=new THREE.Mesh(new THREE.TorusGeometry(0.036,0.006,8,24),M); r.position.set(s*0.048,0.02,0.135); p.head.add(r); }
  const br=new THREE.Mesh(cap(0.004,0.025),M); br.rotation.z=Math.PI/2; br.position.set(0,0.025,0.138); p.head.add(br);
  for (const s of [-1,1]){ const arm=new THREE.Mesh(cap(0.004,0.11),M); arm.rotation.x=Math.PI/2; arm.position.set(s*0.085,0.025,0.08); p.head.add(arm);} }
function addCoat(p, col='#f6f6f3'){ const pts=[]; for (let i=0;i<=10;i++){ const t=i/10; pts.push(new THREE.Vector2(0.17+0.08*t*t, 1.0-0.68*t)); }
  const c = mesh(new THREE.LatheGeometry(pts,28), col, {side:THREE.DoubleSide}); c.scale.set(1.05,1,0.78); p.g.add(c);
  for (const s of [-1,1]){ const lap=mesh(rbox(0.06,0.24,0.02,0.008),'#e8e8e4'); lap.position.set(s*0.06,0.88,0.135); lap.rotation.z=s*0.3; p.g.add(lap); }
  const pk=mesh(rbox(0.09,0.07,0.01,0.004),'#ececea'); pk.position.set(0.09,0.9,0.135); p.g.add(pk); }
function hairExtra(p, style, col){ const M=toon(col); const add=(g,x,y,z,sx=1,sy=1,sz=1)=>{const h=new THREE.Mesh(g,M); h.castShadow=true; h.position.set(x,y,z); h.scale.set(sx,sy,sz); p.head.add(h); return h;};
  if (style==='pigtails'){ add(new THREE.SphereGeometry(0.139,32,16,0,Math.PI*2,0,Math.PI*0.55),0,0.015,-0.01).rotation.x=-0.3;
    for (const s of [-1,1]){ add(sph(0.045),s*0.15,0.0,-0.04); const pt=add(cap(0.045,0.16),s*0.17,-0.13,-0.05); pt.rotation.z=s*0.15; } }
  if (style==='bob'){ add(new THREE.SphereGeometry(0.142,32,16,0,Math.PI*2,0,Math.PI*0.5),0,0.012,-0.02).rotation.x=-0.42;
    const sd=add(new THREE.CylinderGeometry(0.15,0.16,0.15,28,1,true,Math.PI*0.32,Math.PI*1.36),0,-0.045,-0.01); sd.material=toon(col,{side:THREE.DoubleSide}); }
  if (style==='long'){ add(new THREE.SphereGeometry(0.142,32,16,0,Math.PI*2,0,Math.PI*0.6),0,0.01,-0.012).rotation.x=-0.25;
    const bk=add(rbox(0.26,0.34,0.08,0.04),0,-0.14,-0.1); }
}
function setHands(p, col){ p.arms.forEach(a=>a.lo.traverse(o=>{ if (o.isMesh && o.parent!==a.lo && o.material===toon(SKIN.light)) o.material=toon(col); })); }

// ================= cast =================
const recep = person({seated:false, adult:true, hairStyle:'bun', hairCol:'#5a3a24', skin:SKIN.light, shirt:'#5fb3ad', pants:'#5fb3ad', shoes:'#f2f2f2', shortSleeves:true, face:{mouth:'closed', brows:'neutral'}});
recep.g.scale.setScalar(1.05); scene.add(recep.g);
{ const bd=mesh(rbox(0.07,0.03,0.005,0.003),'#ffffff'); bd.position.set(0.08,0.9,0.115); recep.g.add(bd); }
const fake = person({seated:false, adult:true, hairStyle:'short', hairCol:'#2a2522', skin:SKIN.light, shirt:'#dfe6ea', jacket:'#f6f6f3', pants:'#55575e', shoes:'#2a2420', face:{mouth:'closed', brows:'angry', look:[0.3,-0.2]}});
addCoat(fake); fake.g.scale.setScalar(1.16); scene.add(fake.g);
fake.arms.forEach(a=>a.lo.children.forEach(c=>{ if (c.isGroup) c.traverse(o=>{ if(o.isMesh) o.material=toon('#8ccbe9'); }); }));
{ const tag=mesh(rbox(0.08,0.03,0.005,0.003),'#ffffff'); tag.position.set(0.1,0.92,0.14); fake.g.add(tag); }
const lea = person({seated:true, hairStyle:'buzz', hairCol:'#6b3f22', skin:SKIN.mid, shirt:'#f2c02e', pants:'#3d5a8a', face:{mouth:'closed', brows:'neutral'}});
hairExtra(lea,'pigtails','#6b3f22'); scene.add(lea.g);
const mom = person({seated:true, hairStyle:'buzz', hairCol:'#1d1512', skin:SKIN.dark, shirt:'#8c2f45', pants:'#2b2b33', face:{mouth:'closed', brows:'neutral', look:[0,-0.6]}});
hairExtra(mom,'long','#1d1512'); scene.add(mom.g);
const old = person({seated:true, adult:true, hairStyle:'short', hairCol:'#cfcfca', skin:SKIN.light, shirt:'#e4dccb', jacket:'#7a5a3e', pants:'#4a4a50', shoes:'#2a2420', face:{mouth:'closed', brows:'neutral', look:[0,-0.5]}});
scene.add(old.g);
const doc = person({seated:false, adult:true, hairStyle:'buzz', hairCol:'#56493f', skin:SKIN.light, shirt:'#cfe3f0', jacket:'#f6f6f3', pants:'#3b4a63', shoes:'#2a2420', face:{mouth:'closed', brows:'worried'}});
hairExtra(doc,'bob','#56493f'); addGlasses(doc); addCoat(doc); doc.g.scale.setScalar(1.08); scene.add(doc.g); window.__doc=doc;
// baby in mom's arms
{ const bb=new THREE.Group(); const body=mesh(cap(0.07,0.12),'#f3e1a8'); body.rotation.z=Math.PI/2; bb.add(body); const hd=mesh(sph(0.075),SKIN.dark); hd.position.set(0.14,0.02,0); bb.add(hd);
  bb.position.set(0,0.72,0.2); mom.g.add(bb); }
// seat the extras: chairs at back wall face -z (person must rotate PI)
function seatAt(p, x, z, ry){ p.g.position.set(x,-0.07,z); p.g.rotation.y=ry; for (const a of p.arms){ a.up.rotation.x=-0.45; a.lo.rotation.x=-0.9; } }
seatAt(lea, 1.65, 2.58, Math.PI);
seatAt(mom, -1.15, 2.58, Math.PI); mom.arms.forEach(a=>{a.up.rotation.set(-0.7,0,0); a.lo.rotation.set(-1.3,0,0);});
seatAt(old, -2.63, 0.3, Math.PI/2); old.arms.forEach(a=>{a.up.rotation.set(-0.35,0,0); a.lo.rotation.set(-1.1,0,0);});
// magazine in old man's hands
{ const mg=mesh(new THREE.BoxGeometry(0.25,0.3,0.01),'#d9573b'); mg.position.set(0,0.78,0.3); mg.rotation.x=-0.6; old.g.add(mg); }

// ================= player body (legs while seated) =================
const myLegs = new THREE.Group(); scene.add(myLegs);
for (const dx of [-0.1,0.1]){ myLegs.add(limb([dx,0.5,0.15],[dx,0.52,-0.3],0.075,'#3d5a8a')); myLegs.add(limb([dx,0.5,-0.3],[dx,0.1,-0.36],0.065,'#3d5a8a'));
  const sh=mesh(rbox(0.12,0.09,0.24,0.04),'#f2f2f2'); sh.position.set(dx,0.05,-0.44); myLegs.add(sh); }
myLegs.position.set(0.3,0,2.45);
