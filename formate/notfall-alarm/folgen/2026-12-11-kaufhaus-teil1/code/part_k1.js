// ================= TIMELINE (Das Kaufhaus, Teil 1: Schmuckabteilung 2. OG -> Spielzeugabteilung -> Personaltreppe/Lager) =================
let fp; const UPD = []; const T2 = window.T2; const DUR = T2.DUR;
const LN = {}; for (const l of T2.lines) LN[l[5]] = [l[1], l[2]]; const EV = T2.events;
const ease = x=> x<0?0:x>1?1:x*x*(3-2*x);
const easeOutBack = x=>{ x=Math.min(Math.max(x,0),1); const c1=1.70158,c3=c1+1; return 1+c3*Math.pow(x-1,3)+c1*Math.pow(x-1,2); };
const clamp01 = x=> Math.min(Math.max(x,0),1);
const hh = (t,k)=> Math.sin(t*1.7+k)*0.6+Math.sin(t*3.1+k*2.3)*0.3+Math.sin(t*7.3+k*0.7)*0.1;
const lerp=(a,b,u)=>a+(b-a)*u;
function win(t,a,b,r=0.35){ return Math.min(ease((t-a)/r), 1-ease((t-(b-r))/r)); }
const LINES = T2.lines;
const R = Math.PI;
const RULES = [
  [EV.R1, 'REGEL 1', 'Fahr <u>NICHT</u> die Rolltreppe runter. Unten wartet der Weihnachtsmann auf dich.', '19:58', EV.read_r1[1]],
  [EV.R2, 'REGEL 2', 'Er kommt hoch. Lauf in die <u>Spielzeugabteilung.</u> Jetzt!', '19:59', EV.read_r2[1]],
  [EV.R3, 'REGEL 3', 'Hinter der Puppenwand ist eine <u>Personaltür.</u> Treppe runter ins Lager.', '20:01', EV.read_r3[1]],
  [EV.R4, 'REGEL 4', 'Gib ihr <u>NICHTS.</u> SIE hat die Kette in deine Tüte gesteckt.', '20:03', EV.read_r4[1]],
];
const plain = h=>h.replace(/<[^>]+>/g,'');
function phoneTex(rule){ return canvasTex(360,760,(x,w,h)=>{
  const gr = x.createLinearGradient(0,0,0,760); gr.addColorStop(0,'#1d2b52'); gr.addColorStop(0.55,'#46407a'); gr.addColorStop(1,'#a8506a'); x.fillStyle=gr; x.fillRect(0,0,w,h);
  const tm = rule ? rule[3] : '19:58';
  x.fillStyle='#fff'; x.font='600 20px Inter'; x.fillText(tm,24,36); x.fillText('▮▮▮ 34%',250,36);
  x.font='800 112px Inter Display'; x.textAlign='center'; x.fillText(tm,180,190); x.font='600 26px Inter'; x.fillText('Freitag, 11. Dezember',180,232);
  x.textAlign='left';
  if (rule){
  x.fillStyle='rgba(255,255,255,0.93)'; x.beginPath(); x.roundRect(18,290,324,190,22); x.fill();
  x.fillStyle='#ff7a1a'; x.beginPath(); x.arc(46,322,15,0,7); x.fill(); x.fillStyle='#fff'; x.font='800 18px Inter'; x.fillText('!',43,328);
  x.fillStyle='#555'; x.font='700 17px Inter'; x.fillText('UNBEKANNTE NUMMER · jetzt',70,328);
  x.fillStyle='#1b1b22'; x.font='900 30px Inter Display'; x.fillText(rule[1],34,372);
  x.font='600 20px Inter'; x.fillStyle='#333'; const words=plain(rule[2]).split(' '); let line='', y=404;
  for (const wd of words){ if (x.measureText(line+wd).width>290){ x.fillText(line,34,y); y+=26; line=''; } line+=wd+' '; } x.fillText(line,34,y); }
  x.fillStyle='rgba(255,255,255,.55)'; x.beginPath(); x.arc(180,660,34,0,7); x.fill(); x.fillStyle='#fff'; x.beginPath(); x.roundRect(120,735,120,8,4); x.fill(); }); }
const PHONE_TEX = [phoneTex(null), ...RULES.map(r=>phoneTex(r))];

// ---------- helpers ----------
function walkPose(p, ph, amt){ p.legs.forEach((L,i)=>{ const s=Math.sin(ph+i*Math.PI); L.th.rotation.x=s*0.45*amt; L.kn.rotation.x=Math.max(0,-s)*0.6*amt; });
  p.arms.forEach((A,i)=>{ A.up.rotation.set(-Math.sin(ph+i*Math.PI)*0.3*amt,0,(i?1:-1)*0.08); A.lo.rotation.set(-0.25*amt,0,0); }); return Math.abs(Math.sin(ph))*0.025*amt; }
function angLerp(a,b,u){ let d=((b-a+Math.PI)%(2*Math.PI)+2*Math.PI)%(2*Math.PI)-Math.PI; return a+d*u; }
function mouthFor(p, name){ UPD.push(t=>{ let talking=false; for (const [who,a,b] of LINES){ if (who===name && t>a && t<b-0.1) talking=true; }
  p.face.setMouth(talking ? (Math.floor(t*11)%3===0?'closed':(Math.floor(t*11)%2?'talk':'open')) : 'closed'); }); }
function blinks(p, period=3.7, off=0){ UPD.push(t=>{ const ph=((t+off)%period)/0.14; p.face.blink(ph<1?Math.sin(ph*Math.PI):0); }); }
function mono(K){ const KT=K.map(k=>k[0]); const KM=[];
  for (let j=0;j<K[0].length;j++){ const n=K.length, d=[], m=new Array(n).fill(0);
    for (let i=0;i<n-1;i++) d.push((K[i+1][j]-K[i][j])/(K[i+1][0]-K[i][0]));
    for (let i=1;i<n-1;i++){ if (d[i-1]*d[i]<=0) m[i]=0; else { const h0=KT[i]-KT[i-1], h1=KT[i+1]-KT[i]; const w1=2*h1+h0, w2=h1+2*h0; m[i]=(w1+w2)/(w1/d[i-1]+w2/d[i]); } }
    KM.push(m); }
  return t=>{ let i=0; while(i<K.length-2 && t>K[i+1][0]) i++; const A=K[i],B=K[i+1]; const h=B[0]-A[0]; const u=clamp01((t-A[0])/h);
    const h00=2*u*u*u-3*u*u+1, h10=u*u*u-2*u*u+u, h01=-2*u*u*u+3*u*u, h11=u*u*u-u*u;
    return A.map((v,j)=> j===0? t : h00*v + h10*h*KM[j][i] + h01*B[j] + h11*h*KM[j][i+1]); }; }

// ================= KAUFHAUS LINDNER (world) =================
scene.background = new THREE.Color('#0a1022');
const world = new THREE.Group(); scene.add(world);
const F1 = 4.5, F2 = 9.0, TOP = 13.5;           // floor levels, roof
const LF = F2 - 2.4;                            // Lager (mezzanine behind the toy department)
const X0=-16, X1=16, Z0=-14, Z1=16;
const KC = {floor:'#e3dccd', slab:'#f2eee6', fascia:'#f6f3ec', wall:'#ebe4d6', rail:'#c3c8cf', dark:'#2a2a30', wood:'#7a4e33', gold:'#d1a44a', concrete:'#9a9890', grey:'#b9b7b1'};
function B(w,h,d,col,x,y,z,opt,par=world){ const m=mesh(new THREE.BoxGeometry(w,h,d),col,opt); m.position.set(x,y,z); par.add(m); return m; }
function RBX(w,h,d,r,col,x,y,z,opt,par=world){ const m=mesh(rbox(w,h,d,r),col,opt); m.position.set(x,y,z); par.add(m); return m; }
function SG(w,h,tex,x,y,z,ry=0,par=world,emis=0){ const mt=new THREE.MeshStandardMaterial({map:tex,roughness:0.9}); if (emis){ mt.emissive=new THREE.Color('#ffffff'); mt.emissiveMap=tex; mt.emissiveIntensity=emis; }
  const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),mt); m.position.set(x,y,z); m.rotation.y=ry; m.receiveShadow=true; par.add(m); return m; }
const GLS = new THREE.MeshStandardMaterial({color:'#bfe0ea', transparent:true, opacity:0.18, roughness:0.05, metalness:0.1, depthWrite:false});
function glass(w,h,d,x,y,z,par=world){ const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),GLS); m.position.set(x,y,z); m.layers.set(1); par.add(m); return m; }
const EM = (c,i=1.6)=> toon(c,{emissive:c, emissiveIntensity:i});
function txt(w,h,draw){ return canvasTex(w,h,draw); }
function label(text, {w=1024,h=256,bg='#1b1b22',fg='#ffffff',font='900 150px "Inter Display"',sub=null,subFont='700 60px Inter',accent=null}={}){
  return txt(w,h,(x)=>{ x.fillStyle=bg; x.fillRect(0,0,w,h); if (accent){ x.fillStyle=accent; x.fillRect(0,h-22,w,22); }
    x.fillStyle=fg; x.textAlign='center'; x.textBaseline='middle'; x.font=font; x.fillText(text,w/2,sub?h*0.4:h/2);
    if (sub){ x.font=subFont; x.fillText(sub,w/2,h*0.78); } }); }

// ---------- floors with atrium voids ----------
const floorTex = txt(512,512,(x)=>{ x.fillStyle='#e6dfd0'; x.fillRect(0,0,512,512); for (let i=0;i<4;i++) for (let j=0;j<4;j++){ x.fillStyle=(i+j)%2?'#ddd4c2':'#ebe5d8'; x.fillRect(i*128,j*128,128,128); }
  x.strokeStyle='rgba(120,110,95,.35)'; x.lineWidth=3; for (let i=0;i<=4;i++){ x.beginPath(); x.moveTo(i*128,0); x.lineTo(i*128,512); x.stroke(); x.beginPath(); x.moveTo(0,i*128); x.lineTo(512,i*128); x.stroke(); } });
floorTex.wrapS=floorTex.wrapT=THREE.RepeatWrapping;
function slab(y, vx0,vx1,vz0,vz1, th=0.5){
  const parts = vx0===null ? [[X0,X1,Z0,Z1]] : [[X0,X1,Z0,vz0],[X0,X1,vz1,Z1],[X0,vx0,vz0,vz1],[vx1,X1,vz0,vz1]];
  for (const [a,b,c,d] of parts){ if (b-a<=0||d-c<=0) continue;
    const m = B(b-a, th, d-c, KC.slab, (a+b)/2, y-th/2, (c+d)/2);
    const t = floorTex.clone(); t.needsUpdate=true; t.repeat.set((b-a)/2.4,(d-c)/2.4);
    const top = new THREE.Mesh(new THREE.PlaneGeometry(b-a,d-c), new THREE.MeshStandardMaterial({map:t, roughness:0.55, metalness:0.0, envMapIntensity:0.4}));
    top.rotation.x=-R/2; top.position.set((a+b)/2, y+0.003, (c+d)/2); top.receiveShadow=true; world.add(top); }
}
slab(0, null); slab(F1, -5,5,-3,7); slab(F2, -5,5,-7,7);
// roof: closed outside the atrium, glass dome over it (night sky)
for (const [a,b,c,d] of [[X0,X1,Z0,-7],[X0,X1,7,Z1],[X0,-5,-7,7],[5,X1,-7,7]]) B(b-a,0.6,d-c,KC.slab,(a+b)/2,TOP+0.3,(c+d)/2);
for (let x=-5;x<=5.01;x+=1.25) B(0.12,0.25,14,'#d8dde2',x,TOP+0.1,0);
for (let z=-7;z<=7.01;z+=1.4) B(10,0.25,0.12,'#d8dde2',0,TOP+0.1,z);
{ const sky = new THREE.Mesh(new THREE.PlaneGeometry(40,40), new THREE.MeshBasicMaterial({color:'#0e1834'})); sky.rotation.x=R/2; sky.position.set(0,TOP+2.5,0); world.add(sky);
  const sp=[]; for (let i=0;i<160;i++) sp.push((rnd()-0.5)*30, TOP+2.4, (rnd()-0.5)*30);
  const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(sp,3)); const pts=new THREE.Points(g,new THREE.PointsMaterial({color:'#dfe8ff',size:2.2,sizeAttenuation:false})); pts.layers.set(1); world.add(pts); }
// outer walls (all storeys)
B(0.4,TOP+0.6,Z1-Z0,KC.wall,X0-0.2,TOP/2,(Z0+Z1)/2); B(0.4,TOP+0.6,Z1-Z0,KC.wall,X1+0.2,TOP/2,(Z0+Z1)/2);
B(X1-X0,TOP+0.6,0.4,KC.wall,0,TOP/2,Z0-0.2); B(12.0-X0,TOP+0.6,0.4,KC.wall,(X0+12.0)/2,TOP/2,Z1+0.2); B(X1-13.0,TOP+0.6,0.4,KC.wall,(X1+13.0)/2,TOP/2,Z1+0.2); B(1.0,F2,0.4,KC.wall,12.5,F2/2,Z1+0.2); B(1.0,TOP+0.3-F2-2.2,0.4,KC.wall,12.5,F2+2.2+(TOP+0.3-F2-2.2)/2,Z1+0.2);
// ceilings: light panels under each slab
const ceilLamp = EM('#fff3d8',1.2);
for (const y of [F1-0.52, F2-0.52, TOP-0.02]) for (let x=-14;x<=14;x+=4) for (let z=-12;z<=14;z+=4){
  const inVoid = (y<F2 ? (x>-5.5&&x<5.5&&z>-3.5&&z<7.5) : (x>-5.5&&x<5.5&&z>-7.5&&z<7.5)); if (inVoid) continue;
  if (y>F2 && x>4 && z>7) continue;
  const l=new THREE.Mesh(new THREE.BoxGeometry(1.2,0.04,0.3), ceilLamp); l.position.set(x,y,z); world.add(l); }

// ---------- gallery edges: fascia, glass balustrade, handrail, Christmas lights ----------
const bulbs = [];
function edge(y, x0,z0,x1,z1){ const L=Math.hypot(x1-x0,z1-z0), cx=(x0+x1)/2, cz=(z0+z1)/2, alongX = Math.abs(x1-x0)>Math.abs(z1-z0);
  const f = B(alongX?L:0.25, 0.7, alongX?0.25:L, KC.fascia, cx, y-0.35, cz);
  glass(alongX?L:0.03, 1.0, alongX?0.03:L, cx, y+0.52, cz);
  RBX(alongX?L:0.08, 0.06, alongX?0.08:L, 0.025, '#8d939b', cx, y+1.05, cz);
  for (let s=0.2; s<L; s+=1.6) B(0.05,1.0,0.05,'#8d939b', x0+(x1-x0)*s/L, y+0.5, z0+(z1-z0)*s/L);
  // garland + bulbs hanging on the fascia
  const n = Math.floor(L/0.32); for (let i=0;i<n;i++){ const u=(i+0.5)/n; const sag = -0.08*Math.abs(Math.sin(u*L/1.6*R));
    bulbs.push([x0+(x1-x0)*u + (alongX?0:(x0<0?-0.14:0.14)), y-0.2+sag, z0+(z1-z0)*u + (alongX?(z0<0?-0.14:0.14):0), i%4]); }
  const gar = mesh(new THREE.CylinderGeometry(0.07,0.07,L,8), '#2f6b3a'); gar.rotation.set(alongX?0:R/2, 0, alongX?R/2:0); gar.position.set(cx + (alongX?0:(x0<0?-0.14:0.14)), y-0.12, cz + (alongX?(z0<0?-0.14:0.14):0)); world.add(gar);
}
for (const [y,vz0,vz1] of [[F1,-3,7],[F2,-7,7]]){ edge(y,-5,vz0,5,vz0); edge(y,-5,vz1,5,vz1); edge(y,-5,vz0,-5,vz1); edge(y,5,vz0,5,vz1); }
{ const cols=['#ffcf6b','#ff4a3d','#6be0ff','#9dff7a']; const g=new THREE.SphereGeometry(0.045,8,6);
  cols.forEach((c,ci)=>{ const list=bulbs.filter(b=>b[3]===ci); const im=new THREE.InstancedMesh(g,new THREE.MeshBasicMaterial({color:c}),list.length);
    const M=new THREE.Matrix4(); list.forEach((b,i)=>{ M.makeTranslation(b[0],b[1],b[2]); im.setMatrixAt(i,M); }); world.add(im); }); }

// ---------- escalators ----------
function escalator(x0,y0,x1,y1,z,w=1.15){ const g=new THREE.Group(); world.add(g);
  const L=Math.hypot(x1-x0,y1-y0), ang=Math.atan2(y1-y0,x1-x0), cx=(x0+x1)/2, cy=(y0+y1)/2;
  const stepTex = txt(64,512,(x)=>{ x.fillStyle='#5d6168'; x.fillRect(0,0,64,512); x.fillStyle='#3c3f45'; for (let i=0;i<512;i+=16) x.fillRect(0,i,64,5); x.fillStyle='#e8c440'; x.fillRect(0,0,6,512); x.fillRect(58,0,6,512); });
  stepTex.wrapT=THREE.RepeatWrapping; stepTex.repeat.set(1,L/0.4*0.25);
  const body = B(L, 0.9, w+0.3, '#9aa0a8', cx, cy-0.5, z, {}, g); body.rotation.z=ang;
  const tread = new THREE.Mesh(new THREE.PlaneGeometry(L, w), new THREE.MeshStandardMaterial({map:stepTex, roughness:0.6, metalness:0.3}));
  tread.geometry.rotateX(-R/2); tread.material.map.rotation=R/2; tread.position.set(cx, cy-0.04, z); tread.rotation.z=ang; tread.receiveShadow=true; g.add(tread);
  for (const s of [-1,1]){ const side=B(L, 0.95, 0.06, '#d9dde2', cx, cy+0.45, z+s*(w/2+0.08), {}, g); side.rotation.z=ang; side.material = GLS; side.layers.set(1);
    const skirt=B(L, 0.22, 0.08, '#4b4f56', cx, cy+0.06, z+s*(w/2+0.06), {}, g); skirt.rotation.z=ang;
    const hr=RBX(L+0.6, 0.07, 0.1, 0.03, '#141418', cx, cy+0.98, z+s*(w/2+0.08), {}, g); hr.rotation.z=ang; }
  for (const [x,y,sg] of [[x0,y0,-1],[x1,y1,1]]){ B(1.3,0.03,w+0.3,'#8e949c',x+sg*0.65,y+0.015,z,{},g); }
  return g; }
escalator(-2.8,F1,5.0,F2,-5.4);     // 1.OG -> 2.OG (the Santa one)
escalator(-2.8,0,5.0,F1,5.4);       // EG -> 1.OG
escalator(5.0,0,-2.8,F1,-1.6);      // EG -> 1.OG, other direction (under the first gallery)

// ---------- the giant Christmas tree in the atrium ----------
const TREE=[0.2,2.6];
{ const g=new THREE.Group(); g.position.set(TREE[0],0,TREE[1]); world.add(g);
  g.add(at(mesh(new THREE.CylinderGeometry(0.35,0.5,1.6,12),'#5a3b24'),0,0.8,0));
  const tiers=[[3.4,3.2,1.2],[3.0,3.0,3.0],[2.5,2.8,4.9],[2.0,2.6,6.7],[1.5,2.4,8.4],[1.0,2.1,10.0],[0.55,1.7,11.4]];
  for (const [r,h,y] of tiers){ const c=mesh(new THREE.ConeGeometry(r,h,14,1),'#285e34'); c.position.y=y+h/2; g.add(c); }
  const star=mesh(new THREE.OctahedronGeometry(0.45,0),EM('#ffd35a',2.2)); star.position.y=13.05; star.scale.set(1,1.3,0.35); g.add(star);
  const orn=['#c8202a','#d1a44a','#e8e8f0','#2c5bb8']; const lg=new THREE.SphereGeometry(0.05,8,6); const lights=[];
  for (let i=0;i<70;i++){ const y=1.5+rnd()*10.5; const rr=3.3*(1-(y-1.2)/11.6)+0.15; const a=rnd()*R*2; const s=mesh(sph(0.13+rnd()*0.06),orn[i%4],{roughness:0.25,metalness:0.4}); s.position.set(Math.cos(a)*rr*0.92,y,Math.sin(a)*rr*0.92); g.add(s); }
  for (let i=0;i<420;i++){ const u=i/420; const y=1.4+u*11.2; const rr=3.35*(1-(y-1.2)/11.6)+0.1; const a=u*R*2*13; lights.push([Math.cos(a)*rr,y,Math.sin(a)*rr]); }
  const im=new THREE.InstancedMesh(lg,new THREE.MeshBasicMaterial({color:'#ffe2a0'}),lights.length); const M=new THREE.Matrix4(); lights.forEach((p,i)=>{ M.makeTranslation(...p); im.setMatrixAt(i,M); }); g.add(im);
  const gc=['#c8202a','#2c5bb8','#d1a44a','#2f8f5a','#f2f2f2']; for (let i=0;i<16;i++){ const a=i/16*R*2+rnd()*0.3, rr=3.2+rnd()*0.9; const s=0.35+rnd()*0.35;
    const b=RBX(s,s*0.8,s,0.03,gc[i%5],Math.cos(a)*rr,s*0.4,Math.sin(a)*rr,{},g); b.rotation.y=rnd()*3; RBX(s+0.02,0.06,0.08,0.02,'#f6e7b0',b.position.x,s*0.8+0.01,b.position.z,{},g).rotation.y=b.rotation.y; }
  const tl=new THREE.PointLight('#ffcf8a',6,16,1.6); tl.position.set(0,6,0); g.add(tl); }

// ---------- shop fronts (all floors, outer walls) ----------
const SHOPS = ['MODE','PARFÜMERIE','SCHUHE','UHREN','TASCHEN','SPORT','BÜCHER','HAUSHALT','KOSMETIK','DESSOUS','HERREN','DAMEN','KINDER','ELEKTRO','CAFÉ','SCHREIBWAREN'];
const SCOL = ['#7a2638','#2f4a6e','#3d6b4f','#6b4a2e','#4a3d6e','#8a5a20','#2e5e66','#6e2e5c'];
let shopN=0; const GRILLS=[];
function shop(x,y,z,ry,w, grill=false){ const g=new THREE.Group(); g.position.set(x,y,z); g.rotation.y=ry; world.add(g); const n=shopN++; const col=SCOL[n%SCOL.length];
  B(w,3.9,0.3,col,0,1.95,0,{},g);
  const win=B(w-0.5,2.5,0.1,EM(['#ffe9c4','#fff5e4','#ffdcb8'][n%3],0.9),0,1.45,0.12,{},g);
  SG(w-0.6,0.55,label(SHOPS[n%SHOPS.length],{bg:'#f7f2e8',fg:col,font:'900 120px "Inter Display"'}),0,3.25,0.17,0,g,0.35);
  for (let i=0;i<3;i++){ const m=RBX(0.35,0.9+rnd()*0.4,0.3,0.05,['#e04a4a','#3b7dd8','#f2c14e','#5fb37b','#c46fd8'][(n+i)%5],-w/2+0.9+i*(w-1.8)/2,0.65,0.35,{},g); }
  if (grill){ const gt=txt(256,256,(x)=>{ x.clearRect(0,0,256,256); x.fillStyle='rgba(150,155,162,0.95)'; for (let i=0;i<256;i+=16){ x.fillRect(0,i,256,9);} x.fillStyle='rgba(90,95,100,1)'; for (let i=0;i<256;i+=16) x.fillRect(0,i+9,256,2); });
    gt.wrapT=THREE.RepeatWrapping; gt.repeat.set(1,4); const gm=new THREE.Mesh(new THREE.PlaneGeometry(w-0.2,2.9),new THREE.MeshStandardMaterial({map:gt,transparent:true,alphaTest:0.3,roughness:0.5,metalness:0.6,side:THREE.DoubleSide}));
    const hold=new THREE.Group(); hold.position.set(0,3.0,0.3); g.add(hold); gm.position.y=-1.45; hold.add(gm); hold.scale.y=0.02; GRILLS.push(hold); B(w,0.3,0.4,'#6c7077',0,3.05,0.3,{},g); }
  return g; }
for (const y of [0,F1,F2]){
  for (let z=-11; z<=13; z+=4.8) if (!(y===F2 && z>4)) shop(X0+0.16,y,z,R/2,4.4);
  for (let x=-12; x<=12; x+=4.8){ if (y===F2 && x>4) continue; shop(x,y,Z0+0.16,0,4.4); }
  for (let x=-12; x<=3; x+=4.8) shop(x,y,Z1-0.16,R,4.4, y===F2);
  if (y<F2) for (let z=-11; z<=13; z+=4.8) shop(X1-0.16,y,z,-R/2,4.4);
}
// 2.OG east, between jewellery and toys: Uhren wall + Kasse
shop(X1-0.16,F2,2.2,-R/2,4.4); shop(X1-0.16,F2,-1.6,-R/2,3.0);
// big LINDNER logo on the west fascia of the 2.OG (behind the tree in the hook)
{ const t=label('KAUFHAUS LINDNER',{w:2048,h:256,bg:'#7a1424',fg:'#ffe9b0',font:'900 170px "Inter Display"'}); SG(7.6,0.95,t,-5.2,F2-0.36,0,R/2,world,0.6); }
{ const t=label('KAUFHAUS LINDNER',{w:2048,h:256,bg:'#7a1424',fg:'#ffe9b0',font:'900 170px "Inter Display"'}); SG(7.6,0.95,t,0,F2-0.36,7.2,0,world,0.6); }
// hanging banner in the atrium
{ const t=txt(512,1024,(x)=>{ x.fillStyle='#b3172c'; x.fillRect(0,0,512,1024); x.fillStyle='#ffe9b0'; x.textAlign='center'; x.font='900 92px "Inter Display"'; x.fillText('FROHE',256,300); x.fillText('WEIH-',256,420); x.fillText('NACHTEN',256,540);
    x.font='700 54px Inter'; x.fillText('Lindner wünscht',256,720); x.fillText('schöne Feiertage',256,790); x.fillStyle='#ffe9b0'; for (let i=0;i<7;i++){ x.beginPath(); x.arc(60+i*65,920,14,0,7); x.fill(); } });
  for (const [x,z] of [[-3.8,-5.6],[3.6,6.0]]){ const b=SG(1.6,3.2,t,x,TOP-2.4,z,R/2); b.material.side=THREE.DoubleSide; B(0.03,1.0,0.03,'#888',x,TOP-0.3,z); } }

// ---------- 2.OG east: jewellery department (Ort 1) ----------
const JW = new THREE.Group(); world.add(JW);
// carpet zone
{ const c=new THREE.Mesh(new THREE.PlaneGeometry(10.5,6.8),toon('#5b1e2c',{roughness:1})); c.rotation.x=-R/2; c.position.set(10.9,F2+0.006,-3.9); c.receiveShadow=true; world.add(c); }
function vitrine(x,z,w,d,ry=0){ const g=new THREE.Group(); g.position.set(x,F2,z); g.rotation.y=ry; world.add(g);
  B(w,0.78,d,'#3a2219',0,0.39,0,{},g); B(w+0.04,0.04,d+0.04,KC.gold,0,0.8,0,{},g);
  const inner=B(w-0.1,0.02,d-0.1,EM('#2a1630',0.15),0,0.83,0,{},g);
  glass(w,0.3,d,0,0.97,0,g); B(w+0.04,0.03,d+0.04,'#d8c58a',0,1.13,0,{},g);
  for (let i=0;i<Math.floor(w/0.22);i++){ const r=mesh(new THREE.TorusGeometry(0.045,0.012,8,20),toon(i%3?KC.gold:'#e8eef2',{roughness:0.2,metalness:0.8})); r.rotation.x=R/2-0.4; r.position.set(-w/2+0.16+i*0.22,0.875,(i%2?0.08:-0.08)); g.add(r);
    if (i%2===0){ const st=mesh(new THREE.CylinderGeometry(0.035,0.045,0.06,10),'#efe7da'); st.position.set(-w/2+0.16+i*0.22,0.87,-0.12); g.add(st); } }
  const L=new THREE.Mesh(new THREE.BoxGeometry(w-0.1,0.01,0.05),EM('#fff7e0',2)); L.position.set(0,1.11,0); g.add(L);
  return g; }
vitrine(8.6,-3.05,3.2,0.75);        // the counter Roth serves at
vitrine(11.9,-3.05,2.6,0.75);       // the one Frau Yilmaz is wiping
vitrine(14.5,-5.0,0.75,3.0);
vitrine(10.4,-6.4,3.0,0.7);
// back wall of the department: mirrored panels, watches
B(10.5,3.6,0.2,'#4a1b26',10.9,F2+1.8,-7.4); for (let i=0;i<6;i++){ B(1.3,2.2,0.05,EM('#c9b07a',0.25),6.6+i*1.75,F2+1.6,-7.27); for (let j=0;j<4;j++){ const w=mesh(new THREE.CylinderGeometry(0.09,0.09,0.03,18),toon('#f4f1ea',{roughness:0.3})); w.rotation.x=R/2; w.position.set(6.3+i*1.75+(j%2)*0.55,F2+1.2+Math.floor(j/2)*0.7,-7.2); world.add(w);} }
// department sign over the counter
{ const t=txt(2048,384,(x)=>{ x.fillStyle='#1b1b22'; x.fillRect(0,0,2048,384); x.strokeStyle='#d1a44a'; x.lineWidth=14; x.strokeRect(20,20,2008,344);
    x.fillStyle='#ffe9b0'; x.textAlign='center'; x.font='900 120px "Inter Display"'; x.fillText('KAUFHAUS LINDNER',1024,150); x.fillStyle='#d1a44a'; x.font='800 104px "Inter Display"'; x.fillText('SCHMUCK & UHREN',1024,290); });
  SG(4.4,0.82,t,8.7,F2+3.05,-4.75,0,world,0.5); B(0.03,0.9,0.03,'#777',7.0,F2+3.9,-4.75); B(0.03,0.9,0.03,'#777',10.4,F2+3.9,-4.75); }
// Kundenbon on the counter (clue: Ben + phone number)
const bon = SG(0.16,0.24,txt(256,384,(x)=>{ x.fillStyle='#fbf8f0'; x.fillRect(0,0,256,384); x.fillStyle='#222'; x.font='800 26px "Liberation Mono"'; x.textAlign='center'; x.fillText('LINDNER',128,46);
  x.font='600 19px "Liberation Mono"'; x.textAlign='left'; ['KUNDENBON','----------------','Name:  Ben','Tel: 0151 2384','     977 31','Artikel: Uhr','Geschenk: ja','----------------','Vk: B. Roth'].forEach((l,i)=>x.fillText(l,22,92+i*30)); }), 7.95,F2+1.145,-2.88);
bon.rotation.set(-R/2,0,0.25);
// cleaning trolley of Frau Yilmaz next to the second vitrine
function putzwagen(x,y,z,ry){ const g=new THREE.Group(); g.position.set(x,y,z); g.rotation.y=ry; world.add(g);
  B(0.9,0.06,0.5,'#2c7f86',0,0.18,0,{},g); B(0.06,0.95,0.5,'#2c7f86',-0.42,0.6,0,{},g); B(0.9,0.05,0.05,'#2c7f86',0,1.05,0.22,{},g);
  g.add(at(mesh(new THREE.CylinderGeometry(0.2,0.17,0.32,18),'#2fb3a3'),0.15,0.37,0)); g.add(at(mesh(new THREE.CylinderGeometry(0.16,0.14,0.28,18),'#e8c440'),-0.2,0.35,0));
  const mop=mesh(new THREE.CylinderGeometry(0.015,0.015,1.4,8),'#c9ccd2'); mop.position.set(0.3,0.9,0.1); mop.rotation.z=0.15; g.add(mop);
  for (const s of [-1,1]) for (const q of [-1,1]) g.add(at(mesh(new THREE.CylinderGeometry(0.05,0.05,0.04,12),'#222'),s*0.38,0.05,q*0.2));
  B(0.25,0.35,0.2,'#f2f2f2',-0.15,0.85,0,{},g); return g; }
putzwagen(13.6,F2,-2.4,0.3);

// ---------- 2.OG north-east: toy department (Ort 2) ----------
{ const c=new THREE.Mesh(new THREE.PlaneGeometry(10.8,8.4),toon('#2f5f9a',{roughness:1})); c.rotation.x=-R/2; c.position.set(10.6,F2+0.006,11.8); c.receiveShadow=true; world.add(c); }
{ const t=label('SPIELWAREN',{w:1536,h:256,bg:'#f2c230',fg:'#1b1b22',font:'900 170px "Inter Display"',accent:'#e0452f'}); SG(3.6,0.6,t,7.4,F2+3.1,7.6,R,world,0.4); SG(3.6,0.6,t,7.4,F2+3.1,7.62,0,world,0.4); }
{ const t=label('SPIELWAREN  →',{w:1536,h:256,bg:'#1b1b22',fg:'#ffd23a',font:'900 150px "Inter Display"'}); SG(2.4,0.4,t,6.6,F2+2.75,3.6,R,world,0.5); B(0.02,0.8,0.02,'#777',6.0,F2+3.3,3.6); B(0.02,0.8,0.02,'#777',7.2,F2+3.3,3.6); }
const TOYC = ['#e0452f','#3b7dd8','#f2c230','#4fae6a','#c45ad8','#ff8a3a','#2ab3c9'];
function toyBox(x,y,z,w,h,d,col,par=world){ const b=RBX(w,h,d,0.01,col,x,y+h/2,z,{},par); const f=B(w*0.7,h*0.45,0.005,EM('#ffffff',0.08),x,y+h*0.55,z+d/2+0.004,{},par); return b; }
// shelf: runs along x at z, items on side s (+1 = +z), bottom open (gap) so feet show underneath
function shelf(x0,x1,z,s,h=1.9,fill=null,lift=0){ h+=lift; const g=new THREE.Group(); world.add(g); const w=x1-x0, cx=(x0+x1)/2;
  B(w,h-0.28-lift,0.06,'#e9e4da',cx,F2+0.28+lift+(h-0.28-lift)/2,z,{},g);
  for (const x of [x0,x1]) B(0.06,h,0.55,'#c9c3b8',x,F2+h/2,z+s*0.25,{},g);
  for (let x=x0+0.02;x<x1;x+=1.2) for (const q of [0,0.5]) B(0.04,0.28+lift,0.04,'#8d939b',x+q*0.1,F2+(0.28+lift)/2,z+s*(0.05+q*0.4),{},g);
  const levels=[0.3,0.72,1.14,1.56].map(y=>y+lift); for (const y of levels) B(w,0.035,0.5,'#f4f0e8',cx,F2+y,z+s*0.27,{},g);
  for (const y of levels) for (let x=x0+0.18;x<x1-0.12;){ const bw=0.22+rnd()*0.22, bh=0.2+rnd()*0.17; const sp=fill?fill(x,y-lift):null;
    if (sp) { sp(x,y,bw,bh); } else { const b=toyBox(x+bw/2,F2+y+0.02,z+s*0.27,bw,bh,0.3,TOYC[Math.floor(rnd()*TOYC.length)],g); b.rotation.y=s>0?0:R; }
    x+=bw+0.04; }
  B(w,0.12,0.02,'#e0452f',cx,F2+h-0.06,z+s*0.53,{},g);
  return g; }
// Polizei-Set boxes (clue for Teil 2: the "police ID" comes from here)
const polTex = txt(256,256,(x)=>{ x.fillStyle='#1f4fa8'; x.fillRect(0,0,256,256); x.fillStyle='#fff'; x.fillRect(0,170,256,86); x.fillStyle='#1f4fa8'; x.font='900 40px "Inter Display"'; x.textAlign='center'; x.fillText('POLIZEI-SET',128,222);
  x.fillStyle='#ffd23a'; x.beginPath(); x.moveTo(128,30); for (let i=1;i<10;i++){ const a=i/10*R*2-R/2, r=i%2?34:70; x.lineTo(128+Math.cos(a)*r,100+Math.sin(a)*r); } x.closePath(); x.fill(); x.fillStyle='#fff'; x.font='700 18px Inter'; x.fillText('Ausweis · Marke · Handschellen',128,160); });
const polMat = new THREE.MeshStandardMaterial({map:polTex, roughness:0.8});
function polBox(x,y,z,s,torn=false){ const b=B(0.3,0.3,0.12,'#1f4fa8',x,y+0.15,z,{}); const f=new THREE.Mesh(new THREE.PlaneGeometry(0.3,0.3),polMat); f.position.set(x,y+0.15,z+s*0.062); f.rotation.y=s>0?0:R; world.add(f);
  if (torn){ const fl=B(0.3,0.02,0.12,'#1f4fa8',x+0.02,y+0.31,z+s*0.08); fl.rotation.x=s*0.9; B(0.12,0.08,0.02,'#d8d2c4',x-0.05,y+0.24,z+s*0.065); } }
const SHELF_A_Z = 10.4;
shelf(6.6,11.8,SHELF_A_Z,1,1.9,(x,y)=> (y>0.6&&y<1.2&&x>7.9&&x<10.2) ? (xx,yy,bw)=>{ polBox(xx+0.16,F2+yy+0.02,SHELF_A_Z+0.3,1, Math.abs(xx-9.0)<0.25); } : null, 0.3);
{ const t=label('POLIZEI-SET  ·  ab 6 Jahren',{w:1024,h:128,bg:'#ffd23a',fg:'#1b1b22',font:'900 64px "Inter Display"'}); SG(1.4,0.18,t,9.05,F2+1.63,SHELF_A_Z+0.55,0,world,0.25); }
shelf(6.6,11.8,13.1,-1);
shelf(6.6,11.8,SHELF_A_Z-0.06,-1,1.9);       // back side of shelf A towards the outer aisle
// plush mountain near the entrance
function teddy(x,y,z,s,col){ const g=new THREE.Group(); g.position.set(x,y,z); g.scale.setScalar(s); g.rotation.y=rnd()*6; world.add(g);
  g.add(at(mesh(sph(0.22),col),0,0.22,0)); g.add(at(mesh(sph(0.15),col),0,0.52,0.02)); for (const q of [-1,1]){ g.add(at(mesh(sph(0.06),col),q*0.11,0.64,0)); g.add(at(mesh(sph(0.07),col),q*0.2,0.25,0.08)); }
  g.add(at(mesh(sph(0.05),'#f2e2c8'),0,0.49,0.14)); for (const q of [-1,1]) g.add(at(mesh(sph(0.018),'#111'),q*0.05,0.56,0.13)); return g; }
for (let i=0;i<26;i++){ const a=rnd()*6.28, r=rnd()*1.0; teddy(13.6+Math.cos(a)*r, F2+Math.max(0,0.7-r*0.7)*rnd()+0.0, 14.0+Math.sin(a)*r*0.6, 0.8+rnd()*0.6, ['#a8774f','#d9b48a','#f2f2f2','#c96b8f','#7a5a3a'][i%5]); }
// model railway table
{ B(3.0,0.8,2.2,'#3b5e2e',13.9,F2+0.4,9.6); const tr=mesh(new THREE.TorusGeometry(0.85,0.03,6,40),'#6b6b70'); tr.rotation.x=R/2; tr.scale.set(1.3,1,1); tr.position.set(13.9,F2+0.82,9.6); world.add(tr);
  for (let i=0;i<4;i++){ const a=i*0.38; RBX(0.2,0.14,0.11,0.02,['#c8202a','#1f4fa8','#2f8f5a','#e8c440'][i],13.9+Math.cos(a)*1.1,F2+0.9,9.6+Math.sin(a)*0.85); }
  for (let i=0;i<5;i++) world.add(at(mesh(new THREE.ConeGeometry(0.1,0.3,8),'#2f6b3a'),12.8+rnd()*2.2,F2+0.95,8.8+rnd()*1.6)); }
// knight castle
{ const g=new THREE.Group(); g.position.set(15.0,F2,12.4); world.add(g); B(1.6,0.6,1.4,'#8a8a90',0,0.3,0,{},g);
  for (const [x,z] of [[-0.7,-0.6],[0.7,-0.6],[-0.7,0.6],[0.7,0.6]]){ g.add(at(mesh(new THREE.CylinderGeometry(0.16,0.16,1.0,12),'#9a9aa0'),x,0.5,z)); g.add(at(mesh(new THREE.ConeGeometry(0.2,0.3,12),'#b3302f'),x,1.15,z)); }
  for (let i=0;i<6;i++) B(0.12,0.12,0.1,'#8a8a90',-0.6+i*0.24,0.66,-0.7,{},g); }
// doll wall on the north wall with the staff door
const DOOR_X0 = 12.0, DOOR_X1 = 13.0;
{ const dollTex = txt(128,256,(x)=>{ x.fillStyle='#ff9fcf'; x.fillRect(0,0,128,256); x.fillStyle='#fff'; x.fillRect(14,24,100,190); x.fillStyle='#f2c9a5'; x.beginPath(); x.arc(64,80,26,0,7); x.fill();
    x.fillStyle='#e8c440'; x.fillRect(38,50,52,18); x.fillStyle='#c45ad8'; x.fillRect(40,110,48,90); x.fillStyle='#c8207a'; x.font='900 22px Inter'; x.textAlign='center'; x.fillText('LILLY',64,238); });
  const dm=new THREE.MeshStandardMaterial({map:dollTex,roughness:0.8});
  for (const [a,b] of [[5.6,DOOR_X0-0.1],[DOOR_X1+0.1,15.8]]){ B(b-a,2.6,0.4,'#f4e1ec',(a+b)/2,F2+1.3,Z1-0.2);
    for (let y=0.35;y<2.4;y+=0.52){ B(b-a,0.03,0.42,'#ffffff',(a+b)/2,F2+y,Z1-0.42); for (let x=a+0.15;x<b-0.15;x+=0.3){ const d=new THREE.Mesh(new THREE.BoxGeometry(0.24,0.42,0.12),[toon('#ff9fcf'),toon('#ff9fcf'),toon('#ff9fcf'),toon('#ff9fcf'),dm,dm]); d.position.set(x+0.12,F2+y+0.23,Z1-0.55); d.castShadow=true; world.add(d); } } }
  SG(2.8,0.45,label('PUPPENWELT',{w:1024,h:160,bg:'#c8207a',fg:'#fff',font:'900 110px "Inter Display"'}),8.6,F2+2.9,Z1-0.42,R,world,0.4); }
// staff door
const sdoor = new THREE.Group(); sdoor.position.set(DOOR_X0,F2,Z1-0.38); world.add(sdoor);
{ const leaf=B(DOOR_X1-DOOR_X0,2.15,0.05,'#d6d2c8',(DOOR_X1-DOOR_X0)/2,1.075,0,{},sdoor); const sgn=SG(0.6,0.28,label('NUR FÜR PERSONAL',{w:512,h:240,bg:'#fff',fg:'#c8202a',font:'900 58px "Inter Display"'}),0.5,1.6,-0.03,R,sdoor);
  B(0.1,0.03,0.06,'#888',0.85,1.0,-0.05,{},sdoor); B(DOOR_X1-DOOR_X0+0.12,0.08,0.42,'#9a958c',(DOOR_X0+DOOR_X1)/2,F2+2.2,Z1-0.2); }
B(DOOR_X1-DOOR_X0+0.4,TOP-F2-2.6,0.42,'#f4e1ec',(DOOR_X0+DOOR_X1)/2,F2+2.6+(TOP-F2-2.6)/2,Z1-0.2);
// exit signs (green, stay on when the power goes out)
const exitTex = label('⇦  NOTAUSGANG',{w:512,h:160,bg:'#1aa64a',fg:'#ffffff',font:'900 64px "Inter Display"'});
for (const [x,y,z,ry] of [[12.5,F2+2.45,Z1-0.43,R],[5.6,F2+3.0,-0.5,-R/2],[-6.5,F2+3.0,14.5,R],[15.7,F2+2.8,9.0,-R/2]]) SG(0.7,0.22,exitTex,x,y,z,ry,world,1.4);

// ---------- staff stairwell + Lager (Ort 3) ----------
const SX0=11.4, SX1=13.6, SZ0=Z1+0.0, SZ1=Z1+5.2;
// stairwell box
B(0.2,4.2,SZ1-SZ0,'#cfcbc3',SX0-0.1,LF+2.1+0.6,(SZ0+SZ1)/2); B(0.2,4.2,SZ1-SZ0,'#cfcbc3',SX1+0.1,LF+2.1+0.6,(SZ0+SZ1)/2);
B(SX1-SX0,0.2,SZ1-SZ0,'#e8e6e1',(SX0+SX1)/2,F2+3.0,(SZ0+SZ1)/2);
B(SX1-SX0,0.3,1.2,'#a9a79f',(SX0+SX1)/2,F2-0.15,SZ0+0.6);                    // top landing
const NST=14, STEP_R=(F2-LF)/NST, STEP_T=0.24; const ST0=SZ0+1.2;
for (let i=0;i<NST;i++){ const y=F2-(i+1)*STEP_R; B(SX1-SX0,STEP_R,STEP_T,'#a9a79f',(SX0+SX1)/2,y+STEP_R/2,ST0+i*STEP_T+STEP_T/2); B(SX1-SX0,0.012,0.04,'#e8c440',(SX0+SX1)/2,y+STEP_R+0.006,ST0+i*STEP_T+0.02); }
const STEND = ST0+NST*STEP_T;            // = bottom of the stairs
for (const x of [SX0+0.06,SX1-0.06]){ const hr=mesh(cap(0.025,Math.hypot(F2-LF,NST*STEP_T)),'#3f7f4f'); hr.position.set(x,(F2+LF)/2+0.95,ST0+NST*STEP_T/2); hr.rotation.x=Math.atan2(NST*STEP_T,-(F2-LF))+0.0; hr.rotation.x=R/2+Math.atan2(F2-LF,NST*STEP_T); world.add(hr); }
{ const L=new THREE.PointLight('#e8f2ff',3.5,8,1.8); L.position.set((SX0+SX1)/2,F2+2.6,SZ0+1.5); world.add(L); B(0.6,0.05,0.2,EM('#eef6ff',1.5),(SX0+SX1)/2,F2+2.88,SZ0+1.5); }
SG(0.5,0.3,label('LAGER ↓',{w:512,h:300,bg:'#fff',fg:'#1b1b22',font:'900 120px "Inter Display"'}),SX1-0.02,F2+1.6,SZ0+1.0,-R/2);
// Lager room
const LZ0=STEND, LZ1=LZ0+7.0, LX0=7.6, LX1=17.0;
{ const fl=B(LX1-LX0,0.2,LZ1-LZ0+0.2,'#6f6d68',(LX0+LX1)/2,LF-0.1,(LZ0+LZ1)/2); B(LX1-LX0,0.2,LZ1-LZ0,'#d9d6cf',(LX0+LX1)/2,LF+3.2,(LZ0+LZ1)/2);
  B(0.2,3.3,LZ1-LZ0,'#bdb9b0',LX0,LF+1.6,(LZ0+LZ1)/2); B(0.2,3.3,LZ1-LZ0,'#bdb9b0',LX1,LF+1.6,(LZ0+LZ1)/2); B(LX1-LX0,3.3,0.2,'#bdb9b0',(LX0+LX1)/2,LF+1.6,LZ1);
  B(SX0-LX0,3.3,0.2,'#bdb9b0',(LX0+SX0)/2,LF+1.6,LZ0); B(LX1-SX1,3.3,0.2,'#bdb9b0',(SX1+LX1)/2,LF+1.6,LZ0); B(SX1-SX0,0.9,0.2,'#bdb9b0',(SX0+SX1)/2,LF+2.85,LZ0);
  SG(0.6,0.25,label('LAGER 2',{w:512,h:200,bg:'#e8c440',fg:'#1b1b22',font:'900 110px "Inter Display"'}),SX1+0.45,LF+2.1,LZ0+0.11); }
const BOXC=['#c49a6c','#b58a5c','#d2aa7a','#a87d50'];
function carton(x,y,z,w,h,d,rot=0){ const b=RBX(w,h,d,0.01,BOXC[Math.floor(rnd()*4)],x,y+h/2,z); b.rotation.y=rot; B(w*0.98,0.01,0.06,'#d9c9a3',x,y+h+0.004,z).rotation.y=rot; return b; }
function rack(x0,x1,z,s){ const w=x1-x0; for (const x of [x0,x1]) for (const q of [0,0.6]) B(0.06,2.6,0.06,'#3f6fb0',x,LF+1.3,z+s*q);
  for (const y of [0.15,1.0,1.85]){ B(w,0.05,0.65,'#e0702a',(x0+x1)/2,LF+y,z+s*0.3); for (let x=x0+0.1;x<x1-0.3;){ const bw=0.35+rnd()*0.3, bh=0.3+rnd()*0.35; carton(x+bw/2,LF+y+0.025,z+s*0.3,bw,bh,0.5); x+=bw+0.05; } } }
rack(LX0+0.4,LX0+4.0,LZ1-0.3,-1); rack(LX0+4.6,LX1-0.4,LZ1-0.3,-1); rack(LX0+0.4,SX0-0.4,LZ0+0.3,1);
for (const [x,z] of [[14.6,LZ0+2.0],[15.6,LZ0+3.4],[9.6,LZ0+3.8]]){ let y=LF; for (let k=0;k<3;k++){ const h=0.4+rnd()*0.2; carton(x+rnd()*0.1,y,z,0.7,h,0.6,rnd()*0.3); y+=h; } }
// the box Ben kneels at (bag goes on top of it)
const KNEEL=[12.5, LF, LZ0+2.6];
carton(KNEEL[0],LF,KNEEL[2]+0.62,0.8,0.55,0.6,0.05); carton(KNEEL[0]+0.9,LF,KNEEL[2]+0.7,0.7,0.7,0.6,-0.1); carton(KNEEL[0]-0.85,LF,KNEEL[2]+0.75,0.6,0.85,0.6,0.1);
putzwagen(9.2,LF,LZ0+1.6,1.2);                                         // Frau Yilmaz' second trolley (clue)
{ const rw=new THREE.Group(); rw.position.set(15.3,LF,LZ0+5.2); world.add(rw); B(1.2,0.05,0.7,'#888',0,0.25,0,{},rw); for (const q of [-1,1]) B(0.04,1.0,0.7,'#888',q*0.58,0.72,0,{},rw); carton(0,0.28,0,0.6,0.5,0.5); }
const lagerLamp = new THREE.PointLight('#ffd9a0',2.2,9,1.8); lagerLamp.position.set(12.4,LF+2.7,LZ0+3.2); world.add(lagerLamp);
{ const bulb=mesh(sph(0.07),EM('#ffe2a8',2.5)); bulb.position.copy(lagerLamp.position); world.add(bulb); const cg=mesh(new THREE.CylinderGeometry(0.12,0.12,0.22,8,1,true),'#333',{side:THREE.DoubleSide,wireframe:false}); cg.position.copy(lagerLamp.position); world.add(cg); }

// ---------- the bag, the velvet case, the necklace ----------
const bagTex = txt(256,256,(x)=>{ x.fillStyle='#b3172c'; x.fillRect(0,0,256,256); x.fillStyle='#ffe9b0'; x.textAlign='center'; x.font='900 44px "Inter Display"'; x.fillText('LINDNER',128,120); x.font='600 20px Inter'; x.fillText('seit 1912',128,155);
  x.strokeStyle='#ffe9b0'; x.lineWidth=4; x.strokeRect(14,14,228,228); });
function makeBag(){ const g=new THREE.Group(); const bm=new THREE.MeshStandardMaterial({map:bagTex,roughness:0.8});
  const body=new THREE.Mesh(new THREE.BoxGeometry(0.32,0.36,0.14),[toon('#b3172c'),toon('#b3172c'),toon('#9a1426'),toon('#b3172c'),bm,bm]); body.position.y=0.18; body.castShadow=true; g.add(body);
  for (const q of [-1,1]){ const h=mesh(new THREE.TorusGeometry(0.06,0.008,6,16,R),'#1b1b22'); h.position.set(0,0.36,q*0.04); g.add(h); }
  const tissue=mesh(new THREE.ConeGeometry(0.09,0.12,6),'#f2efe8'); tissue.position.set(0.05,0.39,0); g.add(tissue); g.userData.tissue=tissue; return g; }
const bag = makeBag(); world.add(bag);          // hand-over at the counter
const bag2 = makeBag();   // carried by Ben, held up in the Lager (camera space)
const etui = new THREE.Group();   // camera space, taken out of the bag by the right hand
{ const base=RBX(0.2,0.05,0.16,0.012,'#1f2a5a',0,0.025,0,{roughness:0.95},etui); const inner=B(0.18,0.006,0.14,'#f2ede2',0,0.052,0,{},etui);
  const lidP=new THREE.Group(); lidP.position.set(0,0.05,0.08); etui.add(lidP); const lid=RBX(0.2,0.035,0.16,0.012,'#1f2a5a',0,0.018,-0.08,{roughness:0.95},lidP); const lidIn=B(0.18,0.005,0.14,'#f2ede2',0,0.0,-0.08,{},lidP);
  etui.userData.lid=lidP;
  const chain=[]; for (let i=0;i<26;i++){ const a=R*0.12+i/25*R*0.76; chain.push([Math.cos(a)*0.065, 0.058, -Math.sin(a)*0.055+0.01]); }
  const dm=new THREE.MeshStandardMaterial({color:'#f4fbff',emissive:'#bfe6ff',emissiveIntensity:0.9,roughness:0.05,metalness:0.6});
  for (const p of chain){ const d=new THREE.Mesh(new THREE.OctahedronGeometry(0.0085,0),dm); d.position.set(...p); etui.add(d); }
  const pend=new THREE.Mesh(new THREE.OctahedronGeometry(0.019,0),dm); pend.position.set(0,0.062,-0.052); pend.scale.set(1,1.4,0.6); etui.add(pend); etui.userData.pend=pend;
  // price tag on a string
  const tag=SG(0.09,0.045,txt(256,128,(x)=>{ x.fillStyle='#fffdf5'; x.fillRect(0,0,256,128); x.fillStyle='#c8202a'; x.font='900 64px "Inter Display"'; x.textAlign='center'; x.fillText('48.000 €',128,86); x.strokeStyle='#999'; x.lineWidth=4; x.strokeRect(3,3,250,122); }),0.0,0.064,0.045,0,etui);
  tag.rotation.x=-R/2-0.2; tag.rotation.z=R-0.3; etui.userData.tag=tag; B(0.05,0.002,0.002,'#ddd',0.105,0.05,0.02,{},etui); }
const sparkle = new THREE.PointLight('#cfeeff',0,0.9,2); world.add(sparkle);

// ================= CHARACTERS =================
function walkerY(p, keys, {face=null, rate=8.5}={}){ const P=mono(keys);
  UPD.push(t=>{ const a=P(t), b=P(t+0.05); const sp=Math.hypot(b[1]-a[1],b[3]-a[3])/0.05;
    p.g.position.set(a[1],a[2],a[3]);
    let ang; if (sp>0.2) ang=Math.atan2(b[1]-a[1],b[3]-a[3]); else { const f=face?face(t):[camera.position.x,camera.position.z]; ang=Math.atan2(f[0]-a[1],f[1]-a[3]); }
    p.g.rotation.y = ang; const amt=clamp01(sp/0.8); p.g.position.y += walkPose(p, t*rate, amt); p.__amt=amt; }); return P; }
// Frau Roth: ~45, dark red blouse, bun, glasses on a chain, name badge
const roth = person({adult:true, seated:false, hairStyle:'bun', hairCol:'#3a2620', skin:SKIN.light, shirt:'#8e1f2f', pants:'#24242c', shoes:'#1b1b1f', face:{mouth:'closed', brows:'neutral', look:[0,0]}});
addGlasses(roth); { const nb=B(0.07,0.03,0.01,'#f2f2f2',0.09,0.92,0.135,{},roth.g); const ch=mesh(new THREE.TorusGeometry(0.1,0.004,6,24,R),'#d1a44a'); ch.rotation.z=R; ch.position.set(0,1.05,0.1); roth.g.add(ch);
  for (const s of [-1,1]){ const e=mesh(sph(0.012),'#d1a44a'); e.position.set(s*0.125,-0.03,0); roth.head.add(e); } }
world.add(roth.g); mouthFor(roth,'roth'); blinks(roth,3.4,0.6);
// flashlight in Roth's right hand (Lager)
const flash = new THREE.Group(); roth.arms[1].hand.add(flash); flash.position.set(0,-0.08,0.04);
{ const fb=mesh(new THREE.CylinderGeometry(0.022,0.026,0.2,12),'#1b1b22'); fb.rotation.x=R/2; flash.add(fb); const lens=mesh(new THREE.CircleGeometry(0.022,16),EM('#ffffff',4)); lens.position.z=0.101; flash.add(lens); flash.userData.lens=lens; }
const spot = new THREE.SpotLight('#fff6e4',0,14,0.42,0.55,1.4); spot.castShadow=false; world.add(spot); world.add(spot.target);
// Weihnachtsmann: red suit, white trims, black belt with a bell, beard, hat
const santa = person({adult:true, seated:false, hairStyle:'short', hairCol:'#f2f2f2', skin:SKIN.light, shirt:'#c8202a', jacket:'#c8202a', pants:'#c8202a', shoes:'#141414', face:{mouth:'closed', brows:'angry', look:[0,0]}});
{ santa.torso.scale.set(1.35,1.05,1.15);
  const belt=mesh(new THREE.TorusGeometry(0.2,0.035,8,28),'#141414'); belt.rotation.x=R/2; belt.scale.set(1.08,0.98,1); belt.position.y=0.66; santa.g.add(belt); B(0.09,0.08,0.02,'#d1a44a',0,0.66,0.215,{},santa.g);
  const bell=mesh(sph(0.04),toon('#e0b43c',{roughness:0.2,metalness:0.8})); bell.position.set(0.16,0.6,0.16); santa.g.add(bell);
  const trim=mesh(new THREE.TorusGeometry(0.2,0.04,8,28),'#f6f6f2'); trim.rotation.x=R/2; trim.scale.set(1.12,0.9,1); trim.position.y=0.55; santa.g.add(trim);
  B(0.07,0.5,0.03,'#f6f6f2',0,0.82,0.2,{},santa.g);
  const beard=mesh(sph(0.13),'#f6f6f2'); beard.scale.set(0.95,1.05,0.7); beard.position.set(0,-0.1,0.06); santa.head.add(beard);
  const mus=mesh(cap(0.025,0.08),'#f6f6f2'); mus.rotation.z=R/2; mus.position.set(0,-0.04,0.125); santa.head.add(mus);
  const hat=mesh(new THREE.ConeGeometry(0.135,0.3,18),'#c8202a'); hat.position.set(0,0.2,-0.03); hat.rotation.x=-0.35; santa.head.add(hat);
  const hb=mesh(new THREE.TorusGeometry(0.125,0.035,8,24),'#f6f6f2'); hb.rotation.x=R/2-0.2; hb.position.set(0,0.09,0); santa.head.add(hb);
  const pom=mesh(sph(0.045),'#f6f6f2'); pom.position.set(0,0.33,-0.15); santa.head.add(pom);
  santa.arms.forEach(a=>{ const c=mesh(new THREE.TorusGeometry(0.06,0.022,8,18),'#f6f6f2'); c.rotation.x=R/2; c.position.y=-0.25; a.lo.add(c); });
  setHands(santa,'#f6f6f2'); santa.legs.forEach(L=>{ const bt=mesh(new THREE.CylinderGeometry(0.075,0.07,0.24,12),'#141414'); bt.position.y=-0.32; L.kn.add(bt); }); }
world.add(santa.g); mouthFor(santa,'santa'); blinks(santa,4.1,0.3);
// Frau Yilmaz: turquoise smock, cleaning the next vitrine (only background in Teil 1)
const yil = person({adult:true, seated:false, hairStyle:'bun', hairCol:'#55504c', skin:SKIN.mid, shirt:'#2fb3a3', pants:'#3a4a5a', shoes:'#f2f2f2', face:{mouth:'closed', brows:'neutral', look:[0,0]}});
addCoat(yil,'#2fb3a3'); world.add(yil.g); yil.g.position.set(12.4,F2,-2.25); yil.g.rotation.y=R; blinks(yil,3.9,1.1);
// shoppers on the lower floors heading for the exit, two on the 2.OG west gallery
const SHOPPERS=[];
const shopperCols=[['#3b5e8a','#2a2a33'],['#8a3b3b','#33302a'],['#e0c060','#2a3340'],['#4f7a4f','#22262e'],['#6e4a8a','#2a2a33'],['#c96b2f','#30302a'],['#2e6e7a','#2a2a33'],['#9a9a9a','#1f1f24']];
const ROUTES=[ // [y, x0,z0, x1,z1, t0 offset]
  [0, 9,12, -12,-10, 0],[0, -10,10, -14,-12, 3],[0, 10,-8, -11,-12, 1],[0, -6,-1, -9,-13, 6],[0, 8,1, -3,-12, 2],[0, 12,6, 0,-13, 8],
  [F1, 10,-9, -12,-10, 0],[F1, -12,9, -10,-12, 4],[F1, 9,8, -6,-6, 2],[F1, -9,-6, 9,-10, 5],
  [F2, -10,12, -10,-11, 0],[F2, -8,-11, -12,10, 3] ];
ROUTES.forEach((r,i)=>{ const [y,x0,z0,x1,z1,o]=r; const c=shopperCols[i%shopperCols.length];
  const p=person({adult:rnd()>0.3, seated:false, hairStyle:['short','bun','curly','buzz'][i%4], hairCol:['#3b2a1e','#1b1b1b','#8a5a2e','#cfcfcf'][i%4], skin:[SKIN.light,SKIN.mid,SKIN.dark][i%3], shirt:c[0], jacket:c[0], pants:c[1], shoes:'#2a2420'});
  if (i%3===0){ const b=makeBag(); b.scale.setScalar(0.9); p.arms[0].hand.add(b); b.position.set(0,-0.42,0); }
  world.add(p.g); const L=Math.hypot(x1-x0,z1-z0), sp=1.15, T=L/sp; walkerY(p, [[-o,x0,y,z0],[T-o,x1,y,z1],[T-o+60,x1,y,z1]]); SHOPPERS.push(p); });

// ---- character timing ----
const SANTA_BOTTOM=[-3.95,F1,-5.4], ESC_TOP=[5.0,F2,-5.4];
const TS=EV.SANTA, TS_TOP=TS+4.5;            // Santa on the escalator (walks up it)
const TA = LN.w01[0]-0.3;                    // in the toy department
walkerY(santa, [[0,...SANTA_BOTTOM],[TS-0.1,...SANTA_BOTTOM],[TS+0.5,-3.0,F1+0.06,-5.4],[TS_TOP,5.0,F2,-5.4],[TS_TOP+0.7,6.0,F2,-4.6],[TS_TOP+2.4,6.2,F2,2.5],
  [TA-0.4,6.0,F2,8.6],[TA+0.6,6.3,F2,9.85],[LN.w01[1]+0.6,7.2,F2,9.85],[LN.t02[1]+0.3,11.3,F2,9.85],[LN.t02[1]+2.0,12.4,F2,9.0],[DUR+1,12.4,F2,9.0]],
  {face:t=> t<TS ? [camera.position.x,camera.position.z] : [9,12], rate:7.5});
// on the escalator Santa's feet stay on the step line (y from x)
UPD.push(t=>{ if (t>TS && t<TS_TOP){ const x=santa.g.position.x; const u=clamp01((x+2.8)/7.8); santa.g.position.y = F1+u*(F2-F1)+0.06; }
  // waves up at Ben at the start? no - he stares. Right hand rings the bell a bit while walking.
  const ring = (t>TS && t<TS+1.0) ? Math.sin(t*30)*0.15 : 0; if ((santa.__amt||0)<0.3){ santa.arms[1].up.rotation.set(-0.1+ring,0,0.15); santa.arms[0].up.rotation.set(0.05,0,-0.15); }
  santa.head.rotation.set(t<TS ? -0.62 : 0.0, 0, 0); santa.face.look(0, t<TS?0.9:0); santa.face.brow(0.35);
  santa.g.visible = t < LN.t02[1]+2.5; });
// Roth: behind the counter, hands over the bag, comes round and pushes Ben to the escalator; later in the Lager door
const ROTH_C=[8.75,F2,-3.85];
walkerY(roth, [[0,...ROTH_C],[LN.r01[1]+0.1,...ROTH_C],[LN.t01[0]+0.4,7.0,F2,-3.9],[LN.t01[1]-0.2,6.3,F2,-3.2],[LN.r02[0]+0.1,6.1,F2,-2.95],[DUR+1,6.1,F2,-2.95]],
  {face:t=> t<EV.RUN+0.5 ? [camera.position.x,camera.position.z] : [9,12]});
const T_RL = LN.r03[0]-0.7;                  // Roth appears in the Lager door
UPD.push(t=>{ const inL = t>T_RL-0.3;
  if (inL){ const u=ease((t-T_RL+0.3)/1.0); roth.g.position.set(12.3, LF, lerp(STEND-0.6, STEND+0.55, u)); roth.g.rotation.y = Math.atan2(camera.position.x-12.3, camera.position.z-roth.g.position.z); walkPose(roth,0,0); }
  const give = win(t, LN.r01[0]-0.2, LN.r01[0]+1.6, 0.35), push = win(t, LN.r02[0], LN.r02[1]+0.3, 0.3), reach = inL ? win(t, LN.r03[0]+1.8, DUR+1, 0.4) : 0;
  if ((roth.__amt||0)<0.3 || inL){
    roth.arms[1].up.rotation.set(-1.2*give-0.9*push-(inL?1.1:0)-0.3*reach, 0, 0.12+0.3*push); roth.arms[1].lo.rotation.set(-0.3*give-(inL?0.25:0),0,0);
    roth.arms[0].up.rotation.set(-1.2*reach-0.5*push, 0, -0.12-0.4*push); roth.arms[0].lo.rotation.set(-0.2*reach,0,0); }
  roth.face.brow(inL ? 0.45 : (t>LN.r02[0]-0.5 ? 0.3 : -0.1)); roth.head.rotation.set(t<LN.r01[1] ? -0.05 : 0, 0, 0);
  flash.visible = inL; spot.intensity = inL ? 60*clamp01((t-T_RL)/0.3) * (0.92+0.08*Math.sin(t*37)) : 0;
  if (inL){ flash.getWorldPosition(spot.position); spot.target.position.copy(camera.position); spot.target.position.y -= 0.25; }
});
// Frau Yilmaz wipes the glass, looks up at Ben for a moment
UPD.push(t=>{ const w=Math.sin(t*5.2); yil.arms[1].up.rotation.set(-1.05+0.12*w,0,0.25+0.2*Math.cos(t*5.2)); yil.arms[1].lo.rotation.set(-0.7,0,0);
  yil.arms[0].up.rotation.set(-0.3,0,-0.1); const look = win(t, LN.r01[0]+1.2, LN.r01[1]+0.6, 0.3) + win(t, LN.t01[0], LN.t01[1], 0.3);
  yil.head.rotation.set(0.35*(1-look), -0.5*look, 0); yil.face.look(look*-0.6, look*0.3); });
// bag hand-over: from Roth across the counter towards Ben, then it is in Ben's hand (out of view)
UPD.push(t=>{ const u=ease((t-(LN.r01[0]+0.1))/1.2); bag.visible = t < LN.r01[1]+0.25;
  bag.position.set(lerp(8.75,8.55,u), F2+lerp(1.15,0.95,u), lerp(-3.4,-1.95,u)); bag.rotation.set(0, R+0.2*(1-u), 0); });
// Lager: Ben holds the bag up in his left hand, the right hand pulls the case out (see HANDS below)
const T_OPEN = LN.t03[0]+0.9, T_LIFT = LN.t03[1]-0.4, T_LID = LN.t04[0]+2.1;

// ================= CAMERA =================
// keys: [t, x, y, z, yaw, pitch, roll, fov]; yaw 0 looks to -z, PI/2 to -x, PI to +z, -PI/2 to +x
const k=(t,p,yaw,pitch,fov,roll=0)=>[t,p[0],p[1],p[2],yaw,pitch,roll,fov];
const E2=F2+1.55, EC2=F2+0.95, EL=LF+1.55, ELK=LF+1.05;
const BEN=[8.55,E2,-1.65], RAIL=[5.75,E2,-1.7];
const runA = EV.RUN, LIGHTS = EV.RUN+1.45;
const DR = EV.DOOR;
const K = [
 // hook: gliding along the 2.OG gallery, the giant tree + LINDNER sign, people heading for the exit; whip to the jewellery counter
 k(0.0,[7.3,E2,1.2],1.66,-0.2,64),
 k(0.8,[7.55,E2,0.6],1.45,-0.16,62),
 k(1.9,[8.0,E2,-0.4],0.75,-0.08,60),
 k(2.7,[8.4,E2,-1.3],0.12,-0.06,60),            // counter, Roth, "SCHMUCK & UHREN"
 k(LN.r01[0]+0.4,[8.5,E2,-1.55],0.06,-0.12,58),
 k(LN.r01[0]+1.4,[8.55,E2,-1.6],0.02,-0.22,60),  // the bag comes over the counter, the Kundenbon next to it
 k(LN.r01[1]-0.6,[8.55,E2,-1.65],0.05,-0.08,58),
 k(EV.R1+0.25,[8.55,E2,-1.65],0.05,-0.36,62),     // Regel 1
 k(EV.read_r1[1],[8.5,E2,-1.65],0.1,-0.34,62),
 k(LN.t01[0]+0.15,[7.1,E2,-1.65],0.9,-0.32,58),   // to the railing: Santa down at the escalator, staring up
 k(LN.t01[0]+0.9,[RAIL[0],E2,RAIL[2]],1.13,-0.5,46),
 k(LN.t01[1]-0.2,[RAIL[0],E2,RAIL[2]],1.16,-0.53,34),
 k(LN.r02[0]+0.5,[RAIL[0]+0.05,E2,RAIL[2]],-0.12,-0.06,58),  // Roth right behind him: "Na los, Ben"
 k(LN.r02[1]-0.4,[RAIL[0]+0.05,E2,RAIL[2]],-0.18,-0.04,56),
 k(EV.SANTA+0.75,[RAIL[0],E2,RAIL[2]],1.1,-0.42,44),        // Santa steps on the escalator, coming up
 k(EV.R2-0.1,[RAIL[0],E2,RAIL[2]],1.06,-0.3,40),
 k(EV.R2+0.25,[RAIL[0],E2,RAIL[2]],1.06,-0.36,62),           // Regel 2
 k(EV.read_r2[1],[RAIL[0],E2,RAIL[2]],1.02,-0.33,62),
 k(runA+0.7,[6.0,E2,-0.6],2.6,0.0,70),                      // runs north along the gallery
 k(runA+1.3,[6.2,E2+0.02,2.6],3.05,0.0,74),
 k(LIGHTS+0.2,[6.3,E2,5.6],3.05,0.02,74),                   // lights out, grilles rattle down
 k(runA+2.45,[6.1,E2,9.7],3.3,0.0,72),
 k(runA+2.95,[6.1,E2-0.2,11.75],4.2,-0.05,68),
 k(LN.w01[0]-0.2,[8.6,EC2-0.2,11.95],2*R+0.25,-0.2,60),         // ducks into the aisle, behind the Polizei-Set shelf
 k(LN.w01[0]+1.2,[8.65,F2+0.4,12.1],2*R+0.5,-0.04,58),
 k(LN.w01[1],[8.65,F2+0.38,12.1],2*R+0.32,-0.03,56),
 k(LN.t02[0]+0.35,[8.65,F2+0.38,12.1],2*R+0.55,-0.03,50),
 k(34.1,[8.65,F2+0.38,12.1],2*R-0.24,-0.03,44),    // boots passing under the shelf
 k(LN.t02[1],[8.65,F2+0.42,12.1],2*R-0.78,-0.05,46),
 k(EV.R3+0.25,[8.65,EC2,12.0],2*R-0.05,-0.38,62),            // Regel 3
 k(EV.read_r3[1],[8.65,EC2,12.0],2*R-0.05,-0.36,62),
 k(DR+0.7,[10.8,E2,11.85],4.45,0.0,70),                      // up, to the doll wall
 k(DR+1.1,[12.2,E2,12.35],3.75,0.0,70),
 k(DR+1.4,[12.25,E2,14.4],3.2,-0.05,70),
 k(DR+1.65,[12.5,E2,Z1+0.6],2*R-3.12,-0.15,72),                // through the staff door
 k(DR+2.05,[12.5,E2-0.25,ST0+0.4],2*R-3.14,-0.42,72),          // down the stairs
 k(DR+2.85,[12.5,EL+0.2,STEND-0.6],2*R-3.14,-0.3,72),
 k(DR+3.35,[12.5,EL,STEND+0.9],2*R-3.0,-0.2,68),
 k(LN.t03[0]-0.1,[12.48,ELK+0.12,KNEEL[2]-0.45],2*R-3.14,-0.16,58),   // kneels between the boxes, opens the bag
 k(LN.t03[1],[12.48,ELK+0.1,KNEEL[2]-0.4],2*R-3.12,-0.12,58),
 k(LN.t04[0]+1.6,[12.48,ELK+0.1,KNEEL[2]-0.4],2*R-3.12,-0.1,58),
 k(LN.t04[0]+3.5,[12.47,ELK+0.1,KNEEL[2]-0.38],2*R-3.12,-0.1,56),   // "Diamantkette" - case opens, price tag
 k(LN.t04[1]-0.3,[12.47,ELK+0.1,KNEEL[2]-0.38],2*R-3.12,-0.1,56),
 k(LN.r03[0]+0.25,[12.45,ELK+0.05,KNEEL[2]-0.05],2*R-0.15,0.16,60),  // whips round: Roth in the door with a torch
 k(LN.r03[1],[12.45,ELK+0.05,KNEEL[2]-0.05],2*R-0.05,0.18,52),
 k(EV.R4+0.2,[12.45,ELK,KNEEL[2]-0.05],2*R-0.05,-0.25,62),        // Regel 4
 k(EV.read_r4[1],[12.45,ELK,KNEEL[2]-0.05],2*R-0.05,-0.22,62),
 k(EV.CARD+0.6,[12.45,ELK+0.05,KNEEL[2]-0.05],2*R-0.02,0.15,50),
 k(DUR+0.5,[12.45,ELK+0.08,KNEEL[2]-0.1],2*R-0.02,0.15,44),
];
for (let i=1;i<K.length;i++) if (K[i][0] < K[i-1][0]+0.12){ console.warn('cam key pushed', i, K[i][0]); K[i][0]=K[i-1][0]+0.12; }
const camW = mono(K);
camera.rotation.order='YXZ';
const camAt = t=> camW(t); window.__camAt = camAt;
UPD.push(t=>{ const c=camAt(t), c2=camAt(t+0.05);
  const sp = Math.hypot(c2[1]-c[1], c2[3]-c[3])/0.05; const amp = clamp01(sp/1.6)*1.2;
  const tense = 0.4*win(t,LN.t01[0],EV.RUN,0.5) + 0.7*win(t,EV.RUN,DR+4,0.5) + 0.6*win(t,LN.r03[0]-0.5,DUR+1,0.5);
  const breathe = Math.sin(t*(4.2+2*tense))*(0.006+0.006*tense);
  camera.position.set(c[1] + hh(t,1)*0.006, c[2] + hh(t,2)*0.005 + Math.sin(t*10.5)*0.026*amp + breathe, c[3]);
  camera.rotation.set(c[5] + hh(t,4)*(0.008+0.006*tense) + Math.sin(t*10.5+1.2)*0.012*amp, c[4] + hh(t,3)*(0.008+0.006*tense), c[6] + hh(t,5)*0.006 + Math.sin(t*5.25)*0.014*amp);
  camera.fov=c[7]; camera.updateProjectionMatrix(); });

// ---------- phone hand ----------
fp = fpArm({phone:true, sleeve:'#2e4f7a'}); camera.add(fp);
const READ = RULES.map(r=>[r[0]-0.15, r[4]+0.35]);
UPD.push(t=>{ let up=0; for (const [a,b] of READ) up=Math.max(up, win(t,a,b,0.4));
  fp.position.set(-0.02, -0.52 + up*0.40, -0.34); fp.rotation.set(0.28, 0.08, 0.04 + RULES.reduce((s,r)=> s + ((t>r[0]&&t<r[0]+0.35)? Math.sin(t*90)*0.03:0),0));
  let kk=0; RULES.forEach((r,i)=>{ if (t>=r[0]) kk=i+1; });
  fp.userData.screen.material.map = PHONE_TEX[kk]; fp.visible = up>0.01; });
// right hand (mirrored arm): pushes the staff door; in the Lager it reaches into the bag and pulls the case out
const lh = fpArm({phone:false, sleeve:'#2e4f7a'}); camera.add(lh); lh.scale.set(-1,1,1);
// left hand: holds the bag up by its handles
const bh = fpArm({phone:false, sleeve:'#2e4f7a'}); camera.add(bh); bh.add(bag2); bag2.rotation.set(1.15+0.2,0.25,0); bag2.position.set(0.0,-0.03,-0.42);
camera.add(etui);
const BAG_UP = [LN.t03[0]-0.35, LN.r03[0]-0.15];            // bag raised in view
const lerp3=(a,b,u)=>[lerp(a[0],b[0],u),lerp(a[1],b[1],u),lerp(a[2],b[2],u)];
// right-hand path (camera space): out of view -> into the bag -> case up in front -> close-up -> down on the whip
const RHP = [
  [BAG_UP[0]+0.6,  [0.34,-0.80,-0.62]],
  [T_OPEN-0.15,    [-0.07,0.10,-0.86]],   // grabs the tissue paper
  [T_OPEN+0.35,    [0.03,0.12,-0.84]],    // pulls it aside
  [T_OPEN+0.9,     [-0.13,0.11,-0.96]],   // hand into the bag
  [T_LIFT,         [-0.13,0.09,-0.96]],
  [T_LIFT+0.4,     [-0.11,0.21,-0.93]],    // up out of the bag
  [T_LIFT+1.0,     [0.0,-0.12,-0.60]],     // held up in front     // the case comes out, held up in front
  [T_LID-0.35,     [0.0,-0.12,-0.52]],
  [T_LID+0.5,      [0.0,-0.10,-0.43]],     // close-up: Diamantkette, 48.000
  [LN.r03[0]-0.25, [0.0,-0.105,-0.43]],
  [LN.r03[0]+0.25, [0.14,-0.85,-0.45]],    // drops as he whips round
];
function path(P,t){ if (t<=P[0][0]) return P[0][1]; for (let i=0;i<P.length-1;i++){ const [a,pa]=P[i],[b,pb]=P[i+1]; if (t<=b) return lerp3(pa,pb,ease((t-a)/(b-a))); } return P[P.length-1][1]; }
UPD.push(t=>{
  // door push (unchanged) or Lager hand
  const door = win(t,DR+0.75,DR+1.45,0.2);
  const inL = t > BAG_UP[0]+0.5 && t < LN.r03[0]+0.3;
  if (inL){ const q=path(RHP,t); lh.visible=true; lh.position.set(q[0],q[1],q[2]);
    const hold = clamp01((t-T_LIFT-0.2)/0.4);                 // palm under the case once it is out
    const dig = win(t, T_OPEN-0.5, T_LIFT+0.25, 0.3)*(1-hold);  // fingers point down into the bag
    lh.rotation.set(lerp(lerp(-0.5,-1.0,hold),-0.85,dig), lerp(-0.3,0.15,hold), lerp(-0.2,0.05,hold));
  } else { lh.visible = door>0.01; lh.position.set(0.12, -0.42 + door*0.3, -0.36 - door*0.06); lh.rotation.set(0.9, -0.2, -0.1); }
  // bag in the left hand: comes up into view, sways a little, goes down on the whip
  const up = ease((t-BAG_UP[0])/0.55) * (1-ease((t-BAG_UP[1])/0.35));
  const low = ease((t-(T_LID-0.6))/0.6);                 // lowers a bit for the close-up of the case
  bh.visible = up>0.01; bh.position.set(-0.17-0.06*low, lerp(-1.2,0.17-0.2*low,up)+0.008*Math.sin(t*2.1), -0.82);
  bh.rotation.set(-1.15, 0.15, 0.1+0.03*Math.sin(t*1.7));
  bag2.userData.tissue.rotation.z = 1.2*ease((t-T_OPEN)/0.4); bag2.userData.tissue.position.x = 0.05+0.12*ease((t-T_OPEN)/0.4);
  // the case: inside the bag until the right hand lifts it out, then sits on the palm
  const out = t > T_LIFT-0.05 && t < LN.r03[0]+0.3; const hold2 = clamp01((t-T_LIFT-0.15)/0.3);
  etui.visible = out;
  if (out){ const q=path(RHP,t); const lid=easeOutBack((t-T_LID)/0.7);
    etui.position.set(q[0]-0.01, q[1]+0.035*hold2, q[2]-0.03*hold2);
    const tilt = lerp(0.35, 0.95, ease((t-T_LIFT-0.3)/0.8));
    etui.rotation.set(tilt, Math.PI-0.08, 0); etui.userData.lid.rotation.x = 1.9*clamp01(lid); etui.userData.pend.rotation.y = t*1.5;
    const sp = clamp01((t-T_LID-0.2)/0.4); sparkle.intensity = sp*(0.8+0.6*Math.sin(t*9)*Math.sin(t*5.3));
    const wp=new THREE.Vector3(); etui.getWorldPosition(wp); sparkle.position.set(wp.x, wp.y+0.1, wp.z);
  } else sparkle.intensity = 0;
});
// staff door swings open when Ben pushes it
UPD.push(t=>{ sdoor.rotation.y = -1.6*ease((t-(DR+0.85))/0.4) * (1-ease((t-(DR+3.0))/0.8)); });

// ================= LIGHT =================
HEMI.color.set('#ffe7c8'); HEMI.groundColor.set('#8a6a52'); scene.environmentIntensity = 0.32;
sun.color.set('#fff1dc'); sun.shadow.mapSize.set(2048,2048);
const warmPL=[]; for (const [x,y,z] of [[9.5,F2+3.4,-2.5],[6.5,F2+3.4,4.0],[10.5,F2+3.4,11.5],[-8,F2+3.2,0],[0,F1+3.0,-6],[-8,F1+3.0,4],[8,3.2,0],[-8,3.2,-6]]){
  const L=new THREE.PointLight('#ffdcae',9,14,1.5); L.position.set(x,y,z); world.add(L); warmPL.push(L); }
const greenPL=[]; for (const [x,y,z] of [[12.5,F2+2.3,Z1-0.9],[7.5,F2+2.6,7.0]]){ const L=new THREE.PointLight('#3dff8a',0,9,1.6); L.position.set(x,y,z); world.add(L); greenPL.push(L); }
const xmasPL = new THREE.PointLight('#ff4a6a',0,8,1.6); xmasPL.position.set(10,F2+2.0,9.5); world.add(xmasPL);
UPD.push(t=>{ const dark = ease((t-LIGHTS)/0.12); const flick = (t>LIGHTS-0.25 && t<LIGHTS) ? (Math.sin(t*90)>0?0.4:1) : 1;
  const inLager = t > DR+1.95;
  const cx=camera.position.x, cz=camera.position.z;
  sun.target.position.set(cx, inLager?LF:F2, cz); sun.position.set(cx+3, (inLager?LF:F2)+10, cz+4);
  sun.intensity = inLager ? 0 : lerp(4.2,0.35,dark)*flick; sun.color.set(dark>0.5?'#8fb0ff':'#fff1dc');
  HEMI.intensity = inLager ? 0.16 : lerp(0.95,0.12,dark)*flick; HEMI.color.set(dark>0.5?'#5a7a9a':'#ffe7c8');
  scene.environmentIntensity = inLager ? 0.08 : lerp(0.32,0.06,dark);
  warmPL.forEach(L=>L.intensity = inLager?0:lerp(9,0,dark)*flick);
  greenPL.forEach(L=>L.intensity = inLager?0:3.2*dark); xmasPL.intensity = inLager?0:2.0*dark*(0.85+0.15*Math.sin(t*3));
  ceilLamp.emissiveIntensity = lerp(1.2,0.0,dark)*flick;
  lagerLamp.intensity = inLager ? (t>T_RL-0.3 ? 0.9 : 2.2) : 0;
  GRILLS.forEach((g,i)=>{ g.scale.y = 0.02 + 0.98*ease((t-LIGHTS-0.15-i*0.18)/2.2); });
});
