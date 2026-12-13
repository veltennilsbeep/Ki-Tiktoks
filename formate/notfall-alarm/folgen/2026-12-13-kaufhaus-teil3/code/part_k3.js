// ================= TIMELINE (Das Kaufhaus, Teil 3: Schaufenster -> Erdgeschoss -> Personalgang -> Seitengasse) =================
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
const RULES = [[EV.R8, 'REGEL 8', 'Seitentür hinter der <u>Parfümerie.</u> Ich mach dir auf.', '20:11', EV.read_r8[1]]];
const plain = h=>h.replace(/<[^>]+>/g,'');
function phoneTex(rule){ return canvasTex(360,760,(x,w,h)=>{
  const gr = x.createLinearGradient(0,0,0,760); gr.addColorStop(0,'#1d2b52'); gr.addColorStop(0.55,'#46407a'); gr.addColorStop(1,'#a8506a'); x.fillStyle=gr; x.fillRect(0,0,w,h);
  const tm = rule ? rule[3] : '20:03';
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
 B(0.4,TOP+0.6,Z1-Z0,KC.wall,X1+0.2,TOP/2,(Z0+Z1)/2);
 B(12.0-X0,TOP+0.6,0.4,KC.wall,(X0+12.0)/2,TOP/2,Z1+0.2); B(X1-13.0,TOP+0.6,0.4,KC.wall,(X1+13.0)/2,TOP/2,Z1+0.2); B(1.0,F2,0.4,KC.wall,12.5,F2/2,Z1+0.2); B(1.0,TOP+0.3-F2-2.2,0.4,KC.wall,12.5,F2+2.2+(TOP+0.3-F2-2.2)/2,Z1+0.2);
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
  for (let z=-11; z<=13; z+=4.8) if (!(y===F2 && z>4) && !(y===0 && Math.abs(z+6.2)<0.1) && !(y===0 && Math.abs(z-3.4)<0.1)) shop(X0+0.16,y,z,R/2,4.4);
  for (let x=-12; x<=12; x+=4.8){ if (y===F2 && x>4) continue; if (y===0 && x>-5) continue; shop(x,y,Z0+0.16,0,4.4); }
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
  { const ez=LZ0+4.6; B(0.2,3.3,ez-0.8-LZ0,'#bdb9b0',LX0,LF+1.6,(LZ0+ez-0.8)/2); B(0.2,3.3,LZ1-ez-0.8,'#bdb9b0',LX0,LF+1.6,(ez+0.8+LZ1)/2); B(0.2,1.2,1.6,'#bdb9b0',LX0,LF+2.1+0.6,ez); } B(0.2,3.3,LZ1-LZ0,'#bdb9b0',LX1,LF+1.6,(LZ0+LZ1)/2); B(LX1-LX0,3.3,0.2,'#bdb9b0',(LX0+LX1)/2,LF+1.6,LZ1);
  B(SX0-LX0,3.3,0.2,'#bdb9b0',(LX0+SX0)/2,LF+1.6,LZ0); B(LX1-SX1,3.3,0.2,'#bdb9b0',(SX1+LX1)/2,LF+1.6,LZ0); B(SX1-SX0,0.9,0.2,'#bdb9b0',(SX0+SX1)/2,LF+2.85,LZ0);
  SG(0.6,0.25,label('LAGER 2',{w:512,h:200,bg:'#e8c440',fg:'#1b1b22',font:'900 110px "Inter Display"'}),SX1+0.45,LF+2.1,LZ0+0.11); }
const BOXC=['#c49a6c','#b58a5c','#d2aa7a','#a87d50'];
function carton(x,y,z,w,h,d,rot=0){ const b=RBX(w,h,d,0.01,BOXC[Math.floor(rnd()*4)],x,y+h/2,z); b.rotation.y=rot; B(w*0.98,0.01,0.06,'#d9c9a3',x,y+h+0.004,z).rotation.y=rot; return b; }
function rack(x0,x1,z,s){ const w=x1-x0; for (const x of [x0,x1]) for (const q of [0,0.6]) B(0.06,2.6,0.06,'#3f6fb0',x,LF+1.3,z+s*q);
  for (const y of [0.15,1.0,1.85]){ B(w,0.05,0.65,'#e0702a',(x0+x1)/2,LF+y,z+s*0.3); for (let x=x0+0.1;x<x1-0.3;){ const bw=0.35+rnd()*0.3, bh=0.3+rnd()*0.35; carton(x+bw/2,LF+y+0.025,z+s*0.3,bw,bh,0.5); x+=bw+0.05; } } }
rack(LX0+0.4,LX0+4.0,LZ1-0.3,-1); rack(LX0+4.6,LX1-0.4,LZ1-0.3,-1); rack(LX0+0.4,SX0-0.4,LZ0+0.3,1);
for (const [x,z] of [[14.6,LZ0+2.0],[15.6,LZ0+3.4],[16.2,LZ0+1.0]]){ let y=LF; for (let k=0;k<3;k++){ const h=0.4+rnd()*0.2; carton(x+rnd()*0.1,y,z,0.7,h,0.6,rnd()*0.3); y+=h; } }
// the box Ben kneels at (bag goes on top of it)
const KNEEL=[12.5, LF, LZ0+2.6];
carton(KNEEL[0],LF,KNEEL[2]+0.62,0.8,0.55,0.6,0.05); carton(KNEEL[0]+0.9,LF,KNEEL[2]+0.7,0.7,0.7,0.6,-0.1); carton(KNEEL[0]-0.85,LF,KNEEL[2]+0.75,0.6,0.85,0.6,0.1);
                                         // Frau Yilmaz' second trolley (clue)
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
  const beard=santa.beard=mesh(sph(0.13),'#f6f6f2'); beard.scale.set(0.95,1.05,0.7); beard.position.set(0,-0.1,0.06); santa.head.add(beard);
  const mus=santa.mus=mesh(cap(0.025,0.08),'#f6f6f2'); mus.rotation.z=R/2; mus.position.set(0,-0.04,0.125); santa.head.add(mus);
  const hat=mesh(new THREE.ConeGeometry(0.135,0.3,18),'#c8202a'); hat.position.set(0,0.2,-0.03); hat.rotation.x=-0.35; santa.head.add(hat);
  const hb=mesh(new THREE.TorusGeometry(0.125,0.035,8,24),'#f6f6f2'); hb.rotation.x=R/2-0.2; hb.position.set(0,0.09,0); santa.head.add(hb);
  const pom=mesh(sph(0.045),'#f6f6f2'); pom.position.set(0,0.33,-0.15); santa.head.add(pom);
  santa.arms.forEach(a=>{ const c=mesh(new THREE.TorusGeometry(0.06,0.022,8,18),'#f6f6f2'); c.rotation.x=R/2; c.position.y=-0.25; a.lo.add(c); });
  setHands(santa,'#f6f6f2'); santa.legs.forEach(L=>{ const bt=mesh(new THREE.CylinderGeometry(0.075,0.07,0.24,12),'#141414'); bt.position.y=-0.32; L.kn.add(bt); }); }
world.add(santa.g); mouthFor(santa,'santa'); blinks(santa,4.1,0.3);


// ================= TEIL 2: additions to the Kaufhaus =================
bag.visible=false; bag2.visible=false; etui.visible=false;
GRILLS.forEach(g=>g.scale.y=1);
const WX0=4.8, WX1=11.2, WZ1=Z0+2.6, WFL=0.45, GAPX0=6.9, GAPX1=8.1;   // Schaufenster box, curtain gap
const SY=0;                                                             // street level outside

// ---------- south facade (EG): main entrance + Schaufenster, upper storeys closed ----------
B(X1-X0,TOP+0.6-4.0,0.4,KC.wall,0,4.0+(TOP+0.6-4.0)/2,Z0-0.2);
for (const [a,b] of [[X0,-2.2],[2.2,WX0],[WX1,X1]]) B(b-a,4.0,0.4,KC.wall,(a+b)/2,2.0,Z0-0.2);
B(4.4,1.0,0.4,KC.wall,0,3.5,Z0-0.2);                                      // lintel over the entrance
glass(4.4,3.0,0.04,0,1.5,Z0-0.2);
for (const x of [-2.2,0,2.2]) B(0.1,3.0,0.14,'#6f747b',x,1.5,Z0-0.2); B(4.5,0.12,0.16,'#6f747b',0,3.0,Z0-0.2);
for (const x of [-0.25,0.25]) B(0.04,0.9,0.04,'#c9ccd2',x,1.1,Z0-0.12);
{ const gt=txt(256,256,(x)=>{ x.clearRect(0,0,256,256); x.fillStyle='rgba(150,155,162,0.95)'; for (let i=0;i<256;i+=16){ x.fillRect(0,i,256,9);} x.fillStyle='rgba(90,95,100,1)'; for (let i=0;i<256;i+=16) x.fillRect(0,i+9,256,2);
    x.fillStyle='rgba(0,0,0,0)'; });
  gt.wrapT=THREE.RepeatWrapping; gt.repeat.set(1,5);
  const gm=new THREE.Mesh(new THREE.PlaneGeometry(4.5,3.0),new THREE.MeshStandardMaterial({map:gt,transparent:true,alphaTest:0.3,roughness:0.5,metalness:0.6,side:THREE.DoubleSide}));
  gm.position.set(0,1.5,Z0+0.12); world.add(gm); B(4.7,0.3,0.35,'#5c6067',0,3.15,Z0+0.12); }
SG(1.6,0.32,label('AUSGANG',{w:512,h:128,bg:'#1aa64a',fg:'#fff',font:'900 84px "Inter Display"'}),0,3.55,Z0+0.02,0,world,1.2);
// glass of the window (seen from the street side too)
glass(WX1-WX0,4.0,0.04,(WX0+WX1)/2,2.0,Z0-0.2);
B(WX1-WX0+0.2,0.15,0.2,'#6f747b',(WX0+WX1)/2,0.05,Z0-0.2); B(WX1-WX0+0.2,0.15,0.2,'#6f747b',(WX0+WX1)/2,3.95,Z0-0.2);

// ---------- the Schaufenster "Winterzauber" ----------
const SF = new THREE.Group(); world.add(SF);
B(WX1-WX0,WFL,WZ1-Z0,'#f2f4f8',(WX0+WX1)/2,WFL/2,(Z0+WZ1)/2,{},SF);
for (let i=0;i<26;i++){ const s=mesh(sph(0.25+rnd()*0.3),'#fbfcff'); s.scale.y=0.28; s.position.set(WX0+0.3+rnd()*(WX1-WX0-0.6),WFL,Z0+0.2+rnd()*2.2); SF.add(s); }
for (const x of [WX0,WX1]) B(0.15,4.0,WZ1-Z0,'#2a3350',x,2.0,(Z0+WZ1)/2,{},SF);
B(WX1-WX0,0.15,WZ1-Z0,'#1d2238',(WX0+WX1)/2,3.98,(Z0+WZ1)/2,{},SF);
// curtain: velvet folds left and right of the gap, a valance above
const curtL = new THREE.Group(), curtR = new THREE.Group(); SF.add(curtL); SF.add(curtR);
function folds(g, x0, x1){ const n=Math.round((x1-x0)/0.11); for (let i=0;i<n;i++){ const c=mesh(new THREE.CylinderGeometry(0.075,0.085,3.55,10),i%2?'#7d1022':'#931a2c'); c.position.set(x0+(i+0.5)*(x1-x0)/n, WFL+1.75, WZ1-0.05+((i%2)?0.03:-0.02)); g.add(c); } }
folds(curtL, WX0, GAPX0); folds(curtR, GAPX1, WX1);
B(WX1-WX0,0.45,0.2,'#6e0c1c',(WX0+WX1)/2,3.72,WZ1-0.02,{},SF);
for (let x=WX0+0.2;x<WX1;x+=0.35){ const t=mesh(sph(0.03),'#d1a44a'); t.position.set(x,3.46,WZ1-0.14); SF.add(t); }
// sign inside, readable from the street (mirrored copy faces in)
{ const t=label('WINTERZAUBER',{w:1536,h:256,bg:'#1d2a52',fg:'#ffe9b0',font:'900 170px "Inter Display"'}); SG(3.4,0.56,t,(WX0+WX1)/2,3.55,Z0+0.12,R,world,0.8); SG(3.4,0.56,t,(WX0+WX1)/2,3.55,Z0+0.14,0,world,0.8); }
// mannequins in winter coats
function mannequin(x,z,ry,col,hat,pose=0){ const p=person({adult:true, seated:false, hairStyle:'buzz', hairCol:'#e9e6e0', skin:'#ece8e1', shirt:col, jacket:col, pants:'#2a2a33', shoes:'#2a2420'});
  p.head.children.slice().forEach(c=>{ if (!(c.geometry && c.geometry.type==='SphereGeometry' && c.scale.x<0.7)) p.head.remove(c); });
  addCoat(p,col); const h=mesh(hat==='beanie'?new THREE.SphereGeometry(0.14,18,12,0,R*2,0,R*0.55):new THREE.CylinderGeometry(0.1,0.15,0.16,18), hat==='beanie'?'#e9e4da':'#2a2a33'); h.position.y=hat==='beanie'?0.03:0.12; p.head.add(h);
  const sc=mesh(new THREE.TorusGeometry(0.085,0.035,8,20),'#c8202a'); sc.rotation.x=R/2; sc.position.y=1.03; p.g.add(sc);
  p.arms[0].up.rotation.set(-0.3*pose,0,-0.25); p.arms[1].up.rotation.set(0.2,0,0.2+0.3*pose); p.head.rotation.set(0.05,0.25*pose,0);
  p.g.position.set(x,WFL,z); p.g.rotation.y=ry; SF.add(p.g); return p; }
const MANN=[mannequin(5.6,Z0+1.3,R-0.3,'#3a5a8a','hat',1), mannequin(6.7,Z0+0.8,R+0.15,'#c96b2f','beanie',0), mannequin(10.4,Z0+1.0,R+0.35,'#2f6b3a','beanie',1), mannequin(5.4,Z0+2.05,R+0.5,'#e8e2d6','hat',0)];
// sleigh with presents, little firs
{ const g=new THREE.Group(); g.position.set(10.1,WFL,Z0+2.0); g.rotation.y=-0.4; SF.add(g);
  B(1.2,0.35,0.6,'#b3172c',0,0.35,0,{},g); B(0.12,0.5,0.6,'#b3172c',-0.58,0.55,0,{},g); B(0.1,0.7,0.6,'#b3172c',0.6,0.6,0,{},g);
  for (const q of [-1,1]){ B(1.5,0.04,0.04,'#d1a44a',0.05,0.06,q*0.26,{},g); for (const x of [-0.4,0.4]) B(0.04,0.18,0.04,'#d1a44a',x,0.12,q*0.26,{},g); }
  const gc=['#2c5bb8','#d1a44a','#2f8f5a','#f2f2f2']; for (let i=0;i<4;i++){ const s=0.22+0.06*i; RBX(s,s,s,0.02,gc[i],-0.3+i*0.2,0.55+s/2,(i%2?0.1:-0.1),{},g); } }
for (const [x,z,s] of [[6.3,Z0+2.35,1.0],[11.0,Z0+0.5,0.7],[8.3,Z0+2.45,0.8]]){ const c=mesh(new THREE.ConeGeometry(0.35*s,1.3*s,10),'#285e34'); c.position.set(x,WFL+0.65*s,z); SF.add(c);
  for (let i=0;i<8;i++){ const b=mesh(sph(0.03),EM(['#ffcf6b','#ff4a3d','#6be0ff'][i%3],2)); const a=i*2.3, yy=0.2+i*0.12*s; b.position.set(x+Math.cos(a)*0.3*s*(1-yy/(1.3*s)),WFL+yy,z+Math.sin(a)*0.3*s*(1-yy/(1.3*s))); SF.add(b); } }
const winPL=[]; for (const [x,z] of [[6.2,Z0+1.0],[9.8,Z0+1.0]]){ const L=new THREE.PointLight('#ffd7a0',3.2,6,1.6); L.position.set(x,3.6,z); world.add(L); winPL.push(L); const sp=mesh(new THREE.CylinderGeometry(0.08,0.12,0.2,10),'#1b1b20'); sp.position.set(x,3.85,z); SF.add(sp); }

// ---------- Parfümerie counters in the dark EG ----------
function counter(x,z,w,ry){ const g=new THREE.Group(); g.position.set(x,0,z); g.rotation.y=ry; world.add(g);
  B(w,0.95,0.6,'#f0ebe2',0,0.475,0,{},g); B(w+0.06,0.05,0.66,'#d1a44a',0,0.97,0,{},g); glass(w-0.1,0.35,0.55,0,1.17,0,g);
  for (let i=0;i<Math.floor(w/0.22);i++){ const c=['#ff9fcf','#ffd27a','#9fd8ff','#c9b8ff','#ffffff'][i%5]; const b=mesh(new THREE.CylinderGeometry(0.035,0.045,0.14+0.06*(i%3),10),toon(c,{transparent:true,opacity:0.85})); b.position.set(-w/2+0.15+i*0.22,1.06+0.04*(i%3),0); g.add(b); }
  B(0.06,1.6,0.06,'#d1a44a',w/2-0.05,1.75,0.2,{},g); return g; }
counter(-8.6,-11.6,2.6,0); counter(-5.2,-11.6,2.0,0); counter(-9.0,-2.8,2.6,0); counter(-5.6,-2.8,2.2,0);
SG(2.6,0.42,label('PARFÜMERIE',{w:1024,h:160,bg:'#f7f2e8',fg:'#6e2e5c',font:'900 110px "Inter Display"'}),-7.0,3.2,-13.6,0,world,0.35);

// ---------- freight lift: Lager car (west wall of the Lager) and EG car (west wall of the EG), identical inside ----------
const EZ = LZ0+4.6;                                // Lager door centre
const LC = [6.4, LF, EZ], GC = [-14.4, 0, -6.2];   // car centres (door on the +x side of both)
const DELTA = [GC[0]-LC[0], GC[1]-LC[1], GC[2]-LC[2]];
const plate = txt(256,256,(x)=>{ x.fillStyle='#8d939b'; x.fillRect(0,0,256,256); x.strokeStyle='#6c7178'; x.lineWidth=6; for (let i=0;i<8;i++) for (let j=0;j<8;j++){ x.beginPath(); const cx=i*32+16, cy=j*32+16; if ((i+j)%2){ x.moveTo(cx-8,cy-8); x.lineTo(cx+8,cy+8);} else { x.moveTo(cx+8,cy-8); x.lineTo(cx-8,cy+8);} x.stroke(); } });
plate.wrapS=plate.wrapT=THREE.RepeatWrapping; plate.repeat.set(2,2);
const DISP = ['L','1','E'].map(c=>txt(128,128,(x)=>{ x.fillStyle='#120a08'; x.fillRect(0,0,128,128); x.fillStyle='#ff5a2a'; x.font='900 96px "Inter Display"'; x.textAlign='center'; x.fillText(c,64,100); }));
const dispMat = new THREE.MeshBasicMaterial({map:DISP[0]});
const CARS=[];
function liftCar(c, outer){ const g=new THREE.Group(); g.position.set(c[0],c[1],c[2]); world.add(g); const H=2.5;
  const fl=new THREE.Mesh(new THREE.PlaneGeometry(2.4,2.2),new THREE.MeshStandardMaterial({map:plate,roughness:0.5,metalness:0.5})); fl.rotation.x=-R/2; fl.position.y=0.01; g.add(fl); B(2.4,0.1,2.2,'#55595f',0,-0.05,0,{},g);
  B(0.08,H,2.2,'#a7adb5',-1.2,H/2,0,{},g);
  for (const s of [-1,1]) B(2.4,H,0.08,'#a7adb5',0,H/2,s*1.1,{},g);
  B(2.4,0.08,2.2,'#7d838b',0,H,0,{},g);
  for (let i=0;i<5;i++) B(0.02,H-0.2,0.06,'#8e949c',-1.15,H/2,-0.9+i*0.45,{},g);                           // ribbed back wall
  B(0.05,0.05,1.9,'#c9ccd2',-1.12,0.95,0,{},g); for (const s of [-1,1]) B(2.0,0.05,0.05,'#c9ccd2',0.1,0.95,s*1.04,{},g);
  B(0.06,0.3,0.22,'#2a2a30',0.9,1.95,0.93,{},g); const d=new THREE.Mesh(new THREE.PlaneGeometry(0.19,0.19),dispMat); d.position.set(0.866,1.99,0.93); d.rotation.y=-R/2; g.add(d);
  B(0.06,0.6,0.25,'#3a3d44',0.95,1.25,1.05,{},g); for (let i=0;i<4;i++){ const b=mesh(new THREE.CylinderGeometry(0.03,0.03,0.02,12),EM(i===3?'#ffcf6b':'#dfe6ee',i===3?1.6:0.6)); b.rotation.x=R/2; b.position.set(0.95,1.45-i*0.12,1.02); g.add(b); }
  const lamp=B(0.8,0.03,0.3,EM('#e8f2ff',1.4),0,H-0.05,0,{},g);
  const L=new THREE.PointLight('#dfeaff',2.2,6,1.6); L.position.set(0,H-0.3,0); g.add(L);
  // front wall with the door opening (z -0.8..0.8, h 2.1) and two sliding leaves
  for (const s of [-1,1]) B(0.12,H,0.3,'#9aa0a8',1.2,H/2,s*0.95,{},g); B(0.12,H-2.1,2.2,'#9aa0a8',1.2,2.1+(H-2.1)/2,0,{},g);
  const leaves=[]; for (const s of [-1,1]){ const lf=B(0.05,2.1,0.82,'#b5bbc3',1.14,1.05,s*0.4,{},g); B(0.051,1.6,0.02,'#8e949c',1.14,1.05,s*0.05,{},lf); lf.position.z=s*0.4; leaves.push([lf,s]); }
  g.userData.leaves=leaves; g.userData.light=L;
  if (outer){ // shaft enclosure seen from the shop floor
    for (const s of [-1,1]) B(2.6,F1-0.5,0.2,'#c7c2b8',0,(F1-0.5)/2,s*1.25,{},g); B(0.2,F1-0.5-2.5,2.7,'#c7c2b8',1.32,2.5+(F1-0.5-2.5)/2,0,{},g);
    for (const s of [-1,1]) B(0.2,2.5,0.25,'#c7c2b8',1.32,1.25,s*1.12,{},g);
    B(0.06,2.2,0.06,'#e8c440',1.36,1.1,0.86,{},g); B(0.06,2.2,0.06,'#e8c440',1.36,1.1,-0.86,{},g);
    SG(1.4,0.3,label('LASTENAUFZUG',{w:1024,h:200,bg:'#e8c440',fg:'#1b1b22',font:'900 110px "Inter Display"'}),1.44,2.75,0,R/2,g,0.3).rotation.y=-R/2; }
  CARS.push(g); return g; }
const carL = liftCar(LC,false), carG = liftCar(GC,true);
// Lager wall around the lift door (the solid west wall was replaced in the patch)
B(0.2,3.3,0.2,'#bdb9b0',LX0,LF+1.6,EZ-0.9);
SG(1.4,0.3,label('LASTENAUFZUG',{w:1024,h:200,bg:'#e8c440',fg:'#1b1b22',font:'900 110px "Inter Display"'}),LX0+0.12,LF+2.45,EZ,R/2,world,0.3);
for (const s of [-1,1]) B(0.06,2.1,0.06,'#e8c440',LX0+0.12,LF+1.05,EZ+s*0.84);
// the jammed cleaning trolley (Frau Yilmaz)
const trolley = putzwagen(LC[0]+1.35, LF, EZ+0.1, R/2);
// Santa's white glove that grabs into the closing gap
const glove = new THREE.Group(); world.add(glove);
{ const pm=mesh(rbox(0.09,0.1,0.04,0.015),'#f6f6f2'); glove.add(pm); for (let i=0;i<4;i++){ const f=mesh(cap(0.012,0.05),'#f6f6f2'); f.position.set(-0.03+i*0.02,0.08,0); glove.add(f); }
  const cf=mesh(new THREE.CylinderGeometry(0.06,0.06,0.06,12),'#f6f6f2'); cf.position.y=-0.08; glove.add(cf); const sl=mesh(new THREE.CylinderGeometry(0.055,0.055,0.25,12),'#c8202a'); sl.position.y=-0.22; glove.add(sl); }
glove.rotation.set(0,0,R/2); glove.visible=false;

// ---------- outside: the street in the snow ----------
const OUT = new THREE.Group(); world.add(OUT);
const snowTex = txt(256,256,(x)=>{ x.fillStyle='#dfe5ee'; x.fillRect(0,0,256,256); for (let i=0;i<500;i++){ x.fillStyle=`rgba(255,255,255,${0.3+rnd()*0.6})`; x.fillRect(rnd()*256,rnd()*256,2+rnd()*4,2+rnd()*4); } x.fillStyle='rgba(150,160,175,.25)'; for (let i=0;i<=256;i+=64){ x.fillRect(i,0,3,256); x.fillRect(0,i,256,3);} });
snowTex.wrapS=snowTex.wrapT=THREE.RepeatWrapping;
function ground(w,d,x,z,y,tex,rep,col){ const t=tex.clone(); t.needsUpdate=true; t.repeat.set(w/rep,d/rep); const m=new THREE.Mesh(new THREE.PlaneGeometry(w,d),new THREE.MeshStandardMaterial({map:t,color:col||'#ffffff',roughness:0.8})); m.rotation.x=-R/2; m.position.set(x,y,z); m.receiveShadow=true; OUT.add(m); return m; }
const roadTex = txt(256,256,(x)=>{ x.fillStyle='#34373e'; x.fillRect(0,0,256,256); for (let i=0;i<300;i++){ x.fillStyle=`rgba(230,236,245,${rnd()*0.35})`; x.fillRect(rnd()*256,rnd()*256,3+rnd()*10,2); } });
roadTex.wrapS=roadTex.wrapT=THREE.RepeatWrapping;
const ZS0=Z0-0.4, ZS1=Z0-6.0, ZR1=Z0-15.0, ZF1=Z0-19.0;   // near sidewalk, road, far sidewalk
ground(160,ZS0-ZS1,0,(ZS0+ZS1)/2,SY,snowTex,2.4); B(160,0.16,0.3,'#a9aeb6',0,SY-0.05,ZS1,{},OUT);
ground(160,ZS1-ZR1,0,(ZS1+ZR1)/2,SY-0.12,roadTex,6);
for (const z of [Z0-9.0,Z0-10.4,Z0-12.0,Z0-13.4]) B(160,0.03,0.07,'#8e949c',0,SY-0.1,z,{},OUT);
ground(160,ZR1-ZF1,0,(ZR1+ZF1)/2,SY,snowTex,2.4); B(160,0.16,0.3,'#a9aeb6',0,SY-0.05,ZR1,{},OUT);
// houses opposite: lit windows, snow on the roofs; and the facade of the Kaufhaus itself left/right
const HC=['#7a4a3a','#d8c8a8','#5a6e8a','#b7a07a','#8a3f3f','#c9b9a1','#4e5e4a','#a5866a'];
function winTex(cols,rows,seed){ return txt(256,512,(x)=>{ x.fillStyle='rgba(0,0,0,0)'; x.clearRect(0,0,256,512); for (let i=0;i<cols;i++) for (let j=0;j<rows;j++){ const lit=((i*7+j*13+seed)%5)<3;
  x.fillStyle = lit ? ['#ffd890','#ffe9b8','#ffc670'][(i+j+seed)%3] : '#1f2433'; const w=256/cols, h=512/rows; x.fillRect(i*w+w*0.22,j*h+h*0.18,w*0.56,h*0.6);
  if (lit && (i+j+seed)%4===0){ x.fillStyle='#ff4a3d'; for (let k=0;k<6;k++){ x.beginPath(); x.arc(i*w+w*0.25+k*w*0.1,j*h+h*0.2,3,0,7); x.fill(); } } } }); }
let hx=-80; let hs=1; while (hx<80){ const w=7+((hs*37)%5), h=11+((hs*53)%8); const col=HC[hs%HC.length]; const z=ZF1-0.2-w*0.0;
  B(w,h,8,col,hx+w/2,h/2,z-4,{},OUT); const t=winTex(Math.round(w/1.8),Math.round(h/2.6),hs); const m=new THREE.Mesh(new THREE.PlaneGeometry(w-0.4,h-1.4),new THREE.MeshStandardMaterial({map:t,transparent:true,emissive:'#ffffff',emissiveMap:t,emissiveIntensity:0.9}));
  m.position.set(hx+w/2,h/2+0.4,z+0.02); OUT.add(m);
  B(w+0.3,0.35,1.0,'#f4f6fa',hx+w/2,h+0.1,z-0.3,{},OUT); const rf=B(w,0.25,8.6,'#eef2f8',hx+w/2,h+0.25,z-4,{},OUT);
  if (hs%3===0){ B(2.2,2.6,0.2,'#3a2a22',hx+w/2,1.3,z+0.05,{},OUT); B(2.4,0.12,0.4,'#2a2a30',hx+w/2,2.7,z+0.2,{},OUT); }
  hx+=w+0.2; hs++; }
// left and right of the Kaufhaus on the near side: more houses so the street never ends
for (const [x0,x1] of [[-80,-28.0],[X1+0.4,80]]){ let x=x0; let k=3; while (x<x1-1){ const w=Math.min(8,x1-x); const h=14+(k%4)*2; B(w,h,6,HC[k%HC.length],x+w/2,h/2,Z0+3,{},OUT);
  const t=winTex(Math.max(1,Math.round(w/1.8)),Math.round(h/2.6),k+5); const m=new THREE.Mesh(new THREE.PlaneGeometry(w-0.4,h-1.4),new THREE.MeshStandardMaterial({map:t,transparent:true,emissive:'#ffffff',emissiveMap:t,emissiveIntensity:0.9})); m.rotation.y=R; m.position.set(x+w/2,h/2+0.4,Z0-0.02); OUT.add(m); x+=w+0.1; k++; } }
// Kaufhaus front above the window: big LINDNER letters (seen from below in the reflection/outside shots)
// street lamps
const lampPos=[]; for (let x=-60;x<=60;x+=12){ lampPos.push(x); const p=B(0.12,5.2,0.12,'#2a2d33',x,2.6,ZS1+0.6,{},OUT); B(0.9,0.08,0.1,'#2a2d33',x+0.4,5.15,ZS1+0.6,{},OUT); const hd=mesh(sph(0.2),EM('#ffe2a8',2.2)); hd.scale.y=0.6; hd.position.set(x+0.8,5.0,ZS1+0.6); OUT.add(hd);
  const p2=B(0.12,5.2,0.12,'#2a2d33',x+6,2.6,ZR1-0.6,{},OUT); const hd2=mesh(sph(0.2),EM('#ffe2a8',2.2)); hd2.scale.y=0.6; hd2.position.set(x+6,5.0,ZR1-0.6); OUT.add(hd2); }
const streetPL=[]; for (const x of [0,12,-12]){ const L=new THREE.PointLight('#ffcf8a',14,16,1.4); L.position.set(x+0.8,4.8,ZS1+0.6); OUT.add(L); streetPL.push(L); }
{ const L=new THREE.PointLight('#ffcf8a',10,18,1.4); L.position.set(6,4.8,ZR1-0.6); OUT.add(L); streetPL.push(L); }
// garlands of lights across the street
for (const x of [-18,-6,6,18]){ const n=40; const pts=[]; for (let i=0;i<=n;i++){ const u=i/n; pts.push([x, 6.2-1.0*Math.sin(u*R), ZS1+0.6+(ZR1-0.6-(ZS1+0.6))*u]); }
  const im=new THREE.InstancedMesh(new THREE.SphereGeometry(0.07,8,6),new THREE.MeshBasicMaterial({color:'#ffd98a'}),pts.length); const M=new THREE.Matrix4(); pts.forEach((p,i)=>{ M.makeTranslation(...p); im.setMatrixAt(i,M); }); OUT.add(im);
  const st=new THREE.Mesh(new THREE.OctahedronGeometry(0.45,0),EM('#fff0b0',1.8)); st.scale.set(1,1.2,0.3); st.rotation.y=R/2; st.position.set(x,5.0,(ZS1+ZR1)/2); OUT.add(st); }
// Glühwein stand on the near sidewalk
{ const g=new THREE.Group(); g.position.set(-3.2,SY,ZS1+0.8); OUT.add(g);
  B(2.8,1.1,1.4,'#7a4e33',0,0.55,0,{},g); B(2.9,0.08,1.5,'#5a3824',0,1.12,0,{},g); for (const x of [-1.35,1.35]) B(0.1,1.4,0.1,'#5a3824',x,1.8,0.6,{},g);
  const rf=B(3.2,0.12,1.9,'#a8202c',0,2.55,0.1,{},g); rf.rotation.x=-0.25; B(3.3,0.3,0.2,'#f4f6fa',0,2.75,-0.6,{},g);
  B(2.8,1.4,0.1,'#6b4129',0,1.85,-0.65,{},g);
  SG(1.8,0.38,label('GLÜHWEIN',{w:1024,h:200,bg:'#1b1b22',fg:'#ffd27a',font:'900 140px "Inter Display"'}),0,2.25,0.71,0,g,0.9);
  for (let i=0;i<14;i++){ const b=mesh(sph(0.045),EM(['#ffcf6b','#ff4a3d'][i%2],2.2)); b.position.set(-1.4+i*0.215,2.42-0.06*Math.sin(i/13*R),0.78); g.add(b); }
  for (let i=0;i<5;i++){ const c=mesh(new THREE.CylinderGeometry(0.04,0.035,0.1,10),'#f2f2f2'); c.position.set(-0.9+i*0.4,1.21,0.45); g.add(c); }
  const L=new THREE.PointLight('#ffb070',4,6,1.5); L.position.set(0,2.0,1.2); g.add(L); }
// snow falling (deterministic in t)
const SN=1400, snowBase=[]; for (let i=0;i<SN;i++) snowBase.push([-24+rnd()*48, rnd()*11, Z0-0.5-rnd()*19, rnd()*6.28, 0.5+rnd()*0.5]);
const snowGeo=new THREE.BufferGeometry(); const snowArr=new Float32Array(SN*3); snowGeo.setAttribute('position',new THREE.BufferAttribute(snowArr,3));
const snow=new THREE.Points(snowGeo,new THREE.PointsMaterial({color:'#ffffff',size:0.07,transparent:true,opacity:0.9,depthWrite:false})); snow.frustumCulled=false; OUT.add(snow);
UPD.push(t=>{ for (let i=0;i<SN;i++){ const [x,y,z,ph,v]=snowBase[i]; const yy=((y - t*0.9*v)%11+11)%11; snowArr[i*3]=x+Math.sin(t*0.7+ph)*0.25; snowArr[i*3+1]=yy; snowArr[i*3+2]=z+Math.cos(t*0.5+ph)*0.15; } snowGeo.attributes.position.needsUpdate=true; });
// tram
const tram = new THREE.Group(); OUT.add(tram);
{ const tt=txt(1024,256,(x)=>{ x.fillStyle='#e8e4d6'; x.fillRect(0,0,1024,256); x.fillStyle='#c8202a'; x.fillRect(0,190,1024,40); for (let i=0;i<10;i++){ x.fillStyle='#ffe0a0'; x.fillRect(30+i*100,50,78,100);} x.fillStyle='#1b1b22'; x.font='900 40px Inter'; x.fillText('4  Hauptbahnhof',30,40); });
  const body=new THREE.Mesh(new THREE.BoxGeometry(18,2.9,2.5),[toon('#e8e4d6'),toon('#e8e4d6'),toon('#d8d4c6'),toon('#555'),new THREE.MeshStandardMaterial({map:tt,emissive:'#ffffff',emissiveMap:tt,emissiveIntensity:0.5}),new THREE.MeshStandardMaterial({map:tt,emissive:'#ffffff',emissiveMap:tt,emissiveIntensity:0.5})]);
  body.position.y=1.75; tram.add(body); B(18.2,0.2,2.6,'#f4f6fa',0,3.25,0,{},tram); B(0.1,1.2,0.1,'#222',0,3.9,0,{},tram); B(1.6,0.06,0.1,'#222',0,4.5,0,{},tram);
  const L=new THREE.PointLight('#ffe0a0',4,8,1.6); L.position.set(0,1.8,1.8); tram.add(L); }
B(160,0.04,0.04,'#333',0,6.4,Z0-11.7,{},OUT);
// pedestrians on both sidewalks
const PEDS=[];
function walkerP(col, hatCol, x0, z, dir, t0, speed, kid=false){ const p=person({adult:!kid, seated:false, hairStyle:['short','bun','curly','buzz'][PEDS.length%4], hairCol:['#3b2a1e','#1b1b1b','#8a5a2e','#cfcfcf'][PEDS.length%4], skin:[SKIN.light,SKIN.mid,SKIN.dark][PEDS.length%3], shirt:col, jacket:col, pants:'#2a2a33', shoes:'#2a2420'});
  addCoat(p,col); const h=mesh(new THREE.SphereGeometry(0.145,18,12,0,R*2,0,R*0.55),hatCol); h.position.y=0.03; p.head.add(h);
  if (kid) p.g.scale.setScalar(0.82); OUT.add(p.g); const L=180; walkerY(p, [[-20,x0-dir*speed*(t0+20),SY,z],[DUR+5,x0+dir*speed*(DUR+5-t0),SY,z]], {rate:7.5}); PEDS.push(p); return p; }
const pedCols=['#3a5a8a','#7a2638','#c96b2f','#2f6b3a','#4a3d6e','#9a9a9a','#2e6e7a','#8a5a20'];
[[ -2,Z0-2.35, 1,0,1.2],[14,Z0-2.9,-1,0,1.1],[-14,Z0-4.0,1,6,1.3],[24,Z0-1.8,-1,20,1.15],[-24,Z0-3.45,1,30,1.25],
 [-8,Z0-16.15,1,0,1.2],[10,Z0-17.25,-1,3,1.1],[-20,Z0-16.7,1,15,1.3],[18,Z0-17.8,-1,28,1.2],[22,Z0-18.35,-1,55,1.25]].forEach((r,i)=> walkerP(pedCols[i%8], ['#c8202a','#e9e4da','#2a2a33','#d1a44a'][i%4], r[0], r[1], r[2], r[3], r[4]));
// the little girl (red hat) and her mother
const kid = person({adult:false, seated:false, hairStyle:'long', hairCol:'#8a5a2e', skin:SKIN.light, shirt:'#ff9fcf', jacket:'#ff9fcf', pants:'#3a4a6a', shoes:'#c8202a', face:{mouth:'open', brows:'neutral', look:[0,0]}});
addCoat(kid,'#ff9fcf'); { const h=mesh(new THREE.SphereGeometry(0.145,18,12,0,R*2,0,R*0.55),'#c8202a'); h.position.y=0.03; kid.head.add(h); const pom=mesh(sph(0.05),'#f6f6f2'); pom.position.y=0.15; kid.head.add(pom); }
kid.g.scale.setScalar(0.82); OUT.add(kid.g); mouthFor(kid,'kid'); blinks(kid,3.1,0.4);
const mom = person({adult:true, seated:false, hairStyle:'bobLong', hairCol:'#5a3a24', skin:SKIN.light, shirt:'#2e4f7a', jacket:'#2e4f7a', pants:'#2a2a33', shoes:'#2a2420'});
hairExtra(mom,'bobLong','#5a3a24'); addCoat(mom,'#2e4f7a'); OUT.add(mom.g); blinks(mom,3.6,1.2);
{ const b=makeBag(); b.scale.setScalar(1.1); mom.arms[0].hand.add(b); b.position.set(0,-0.42,0); }

// ---------- Ben's body (only seen in the window reflection) + the gift box he holds ----------
const benR = person({adult:false, seated:false, hairStyle:'short', hairCol:'#5a3a24', skin:SKIN.mid, shirt:'#2e4f7a', jacket:'#2e4f7a', pants:'#2a2a33', shoes:'#f2f2f2'});
benR.g.traverse(o=>o.layers.set(3)); world.add(benR.g);
const gift = new THREE.Group(); { const gb=RBX(0.34,0.24,0.26,0.02,'#2c5bb8',0,0,0,{},gift); B(0.36,0.25,0.05,'#d1a44a',0,0,0,{},gift); B(0.05,0.25,0.28,'#d1a44a',0,0,0,{},gift); const bw=mesh(new THREE.TorusGeometry(0.05,0.015,6,14),'#d1a44a'); bw.position.y=0.14; gift.add(bw); }
const giftR = gift.clone(); giftR.traverse(o=>o.layers.set(3)); benR.g.add(giftR); giftR.position.set(0,0.72,0.28);
benR.arms.forEach((a,i)=>{ a.up.rotation.set(-0.75,0,(i?1:-1)*0.15); a.lo.rotation.set(-0.7,0,0); });
// the police ID: toy wallet with a star
const pid = new THREE.Group(); { B(0.1,0.07,0.01,'#1b1b20',0,-0.04,0,{},pid); const c=SG(0.095,0.065,txt(256,180,(x)=>{ x.fillStyle='#e9eef5'; x.fillRect(0,0,256,180); x.fillStyle='#1f4fa8'; x.fillRect(0,0,256,46); x.fillStyle='#fff'; x.font='900 34px "Inter Display"'; x.fillText('POLIZEI',60,36);
  x.fillStyle='#ffd23a'; x.beginPath(); for (let i=0;i<10;i++){ const a=i/10*R*2-R/2, r=i%2?18:40; x.lineTo(60+Math.cos(a)*r,112+Math.sin(a)*r);} x.closePath(); x.fill(); x.fillStyle='#1b1b22'; x.font='700 20px Inter'; x.fillText('DIENSTAUSWEIS',112,100); x.fillText('Nr. 0815',112,130); }),0,0.035,0.006,0,pid); }
santa.arms[1].hand.add(pid); pid.position.set(0,-0.1,0.05); pid.rotation.set(0,0,0); pid.visible=false;
// stubble under the beard (the man ~50)
const stub = mesh(sph(0.126),'#c9a58c'); stub.scale.set(0.95,0.75,0.9); stub.position.set(0,-0.07,0.02); santa.head.add(stub);

// ================= TEIL 3: Personalgang, Seitentür, Seitengasse mit Polizeiauto =================
// Corridor: from the shop floor (west shop slot z≈3.4, front at x=-11.65) straight west through the
// Kaufhaus wall (opening z 2.3..4.5) into a low service annex (x -20..-16), side door at x=-20.
// Outside: alley x -27.6..-16 between the Kaufhaus and the houses, open to the main street in the south.
const PG = {X_IN:-11.65, X_W:-16, X_OUT:-20, Z0:2.2, Z1:4.6, ZC:3.4, H:3.0, DZ0:2.9, DZ1:3.9, DH:2.15};
const AL = {X0:-27.6, X1:-16, Z0:Z0, Z1:19.5};
const K3 = {};
const CONC='#a9a79f', CONC2='#bcb8ae';

// ---------- Kaufhaus west wall with the opening for the corridor ----------
B(0.4,TOP+0.6,PG.Z0+0.1-Z0,KC.wall,X0-0.2,TOP/2,(Z0+PG.Z0+0.1)/2);
B(0.4,TOP+0.6,Z1-(PG.Z1-0.1),KC.wall,X0-0.2,TOP/2,(PG.Z1-0.1+Z1)/2);
B(0.4,TOP+0.6-PG.H,PG.Z1-PG.Z0-0.2,KC.wall,X0-0.2,PG.H+(TOP+0.6-PG.H)/2,PG.ZC);

// ---------- the corridor inside (former shop slot) ----------
const pgFloorTex = txt(512,128,(x)=>{ x.fillStyle='#8f8c84'; x.fillRect(0,0,512,128); for (let i=0;i<400;i++){ x.fillStyle=`rgba(${rnd()>0.5?60:200},${rnd()>0.5?60:200},${rnd()>0.5?60:200},0.06)`; x.fillRect(rnd()*512,rnd()*128,2+rnd()*6,2+rnd()*6); }
  // wet trolley tracks (two dark lines) and a few shoe prints leading to the side door
  x.strokeStyle='rgba(40,46,52,0.55)'; x.lineWidth=5; for (const y of [52,76]){ x.beginPath(); x.moveTo(0,y); for (let i=0;i<=16;i++) x.lineTo(i*32, y+Math.sin(i*0.9)*3); x.stroke(); }
  x.fillStyle='rgba(40,46,52,0.35)'; for (let i=0;i<9;i++){ x.beginPath(); x.ellipse(30+i*55, i%2?44:84, 11, 5, 0, 0, 7); x.fill(); } });
{ const fl=new THREE.Mesh(new THREE.PlaneGeometry(PG.X_IN-PG.X_OUT, PG.Z1-PG.Z0), new THREE.MeshStandardMaterial({map:pgFloorTex, roughness:0.35, metalness:0.1})); fl.rotation.x=-R/2; fl.position.set((PG.X_IN+PG.X_OUT)/2, 0.012, PG.ZC); fl.receiveShadow=true; world.add(fl); }
// side walls + ceiling over the whole length (inside slot + annex)
for (const z of [PG.Z0-0.1, PG.Z1+0.1]) B(PG.X_IN-PG.X_OUT, PG.H, 0.2, CONC2, (PG.X_IN+PG.X_OUT)/2, PG.H/2, z);
B(PG.X_IN-PG.X_OUT, 0.15, PG.Z1-PG.Z0+0.4, '#8e8b84', (PG.X_IN+PG.X_OUT)/2, PG.H+0.075, PG.ZC);
// the slot around the corridor is closed off: front facade towards the shop floor with the staff door
const SLOT0=1.2, SLOT1=5.6;
B(0.2, F1-0.6, PG.DZ0-SLOT0, '#d8d2c4', PG.X_IN, (F1-0.6)/2, (SLOT0+PG.DZ0)/2);
B(0.2, F1-0.6, SLOT1-PG.DZ1, '#d8d2c4', PG.X_IN, (F1-0.6)/2, (PG.DZ1+SLOT1)/2);
B(0.2, F1-0.6-PG.DH, PG.DZ1-PG.DZ0, '#d8d2c4', PG.X_IN, PG.DH+(F1-0.6-PG.DH)/2, PG.ZC);
for (const z of [PG.DZ0, PG.DZ1]) B(0.26, PG.DH+0.06, 0.08, '#7d7a73', PG.X_IN, PG.DH/2, z);
SG(0.9,0.42,label('NUR FÜR PERSONAL',{w:768,h:360,bg:'#ffffff',fg:'#c8202a',font:'900 64px "Inter Display"'}),PG.X_IN+0.11,1.65,SLOT0+0.85,R/2,world,0.25);
// the staff door leaf: hinged at DZ1, swings into the corridor (open = rotation +1.5)
const staffDoor = new THREE.Group(); staffDoor.position.set(PG.X_IN, 0, PG.DZ1); world.add(staffDoor);
{ const lf=B(0.05,PG.DH-0.04,PG.DZ1-PG.DZ0-0.04,'#d6d2c8',0,(PG.DH-0.04)/2,-(PG.DZ1-PG.DZ0)/2,{},staffDoor);
  B(0.06,0.4,0.03,'#9a9a9a',0.04,1.6,-(PG.DZ1-PG.DZ0)+0.18,{},staffDoor); B(0.1,0.03,0.12,'#c9ccd2',0.07,1.0,-(PG.DZ1-PG.DZ0)+0.12,{},staffDoor);
  const s=SG(0.5,0.24,label('PERSONAL',{w:512,h:240,bg:'#ffffff',fg:'#1b1b22',font:'900 80px "Inter Display"'}),0.03,1.55,-(PG.DZ1-PG.DZ0)/2,R/2,staffDoor,0.2); }
K3.staffDoor = staffDoor;
// dressing: pipes under the ceiling, lockers, fuse box, wet-floor sign, mop bucket
for (const [z,y,r,c] of [[PG.Z0+0.25,PG.H-0.2,0.07,'#8a8f96'],[PG.Z0+0.5,PG.H-0.16,0.05,'#b35a3a'],[PG.Z1-0.3,PG.H-0.22,0.09,'#6f747b']]){ const p=mesh(new THREE.CylinderGeometry(r,r,PG.X_IN-PG.X_OUT,10),c); p.rotation.z=R/2; p.position.set((PG.X_IN+PG.X_OUT)/2,y,z); world.add(p);
  for (let x=PG.X_OUT+0.6;x<PG.X_IN;x+=1.6) B(0.04,0.2,0.04,'#55595f',x,y+0.12,z); }
for (let i=0;i<5;i++){ const x=-14.9+i*0.5; const lk=B(0.46,1.85,0.45,['#4f6f8f','#5a7a9a'][i%2],x,0.925,PG.Z1-0.25); for (let j=0;j<3;j++) B(0.3,0.015,0.01,'#2e3e52',x,1.5+j*0.05,PG.Z1-0.47); B(0.03,0.12,0.02,'#c9ccd2',x+0.15,1.1,PG.Z1-0.48); }
B(0.5,0.7,0.14,'#c9c6bd',-12.6,1.7,PG.Z0+0.07); { const t=SG(0.3,0.12,label('⚡ 400 V',{w:512,h:200,bg:'#ffd23a',fg:'#1b1b22',font:'900 110px Inter'}),-12.6,1.85,PG.Z0+0.15,0,world,0.2); }
{ const g=new THREE.Group(); g.position.set(-13.4,0,PG.Z0+0.45); g.rotation.y=0.5; world.add(g);   // wet-floor sign
  for (const s of [-1,1]){ const p=B(0.34,0.62,0.02,'#ffd23a',0,0.31,s*0.1,{},g); p.rotation.x=s*0.17; }
  SG(0.26,0.26,label('!',{w:256,h:256,bg:'#ffd23a',fg:'#1b1b22',font:'900 200px "Inter Display"'}),0,0.42,0.12,0,g); }
{ const b=mesh(new THREE.CylinderGeometry(0.2,0.17,0.34,14),'#2a6fb3'); b.position.set(-17.3,0.17,PG.Z0+0.3); world.add(b); const st=mesh(new THREE.CylinderGeometry(0.015,0.015,1.3,6),'#c9a46a'); st.position.set(-17.3,0.75,PG.Z0+0.3); st.rotation.z=0.25; world.add(st); }
// cold fluorescent tubes, one of them flickers
const tubeL=[]; for (const x of [-12.9,-15.2,-18.3]){ const tb=B(1.0,0.05,0.12,EM('#e8f4ff',1.5),x,PG.H-0.04,PG.ZC); const L=new THREE.PointLight('#dfeeff',2.6,5.5,1.7); L.position.set(x,PG.H-0.3,PG.ZC); world.add(L); tubeL.push([L,tb]); }
UPD.push(t=>{ const f = (Math.sin(t*37)>0.6 && Math.sin(t*3.1)>0.2) ? 0.25 : 1; tubeL[1][0].intensity=2.6*f; tubeL[1][1].material.emissiveIntensity=1.5*f; });

// ---------- the annex outside (service wing), side door with the green exit sign ----------
const ANX = {X0:PG.X_OUT-0.2, X1:X0-0.4, Z0:PG.Z0-0.4, Z1:PG.Z1+0.4, H:3.4};
B(ANX.X1-ANX.X0, ANX.H, 0.3, KC.wall, (ANX.X0+ANX.X1)/2, ANX.H/2, ANX.Z0);
B(ANX.X1-ANX.X0, ANX.H, 0.3, KC.wall, (ANX.X0+ANX.X1)/2, ANX.H/2, ANX.Z1);
B(ANX.X1-ANX.X0+0.3, 0.25, ANX.Z1-ANX.Z0+0.3, '#6f6d68', (ANX.X0+ANX.X1)/2, ANX.H+0.12, PG.ZC);
B(ANX.X1-ANX.X0+0.3, 0.2, ANX.Z1-ANX.Z0+0.3, '#f4f6fa', (ANX.X0+ANX.X1)/2, ANX.H+0.33, PG.ZC);      // snow on the roof
// west wall with the door opening
B(0.3, ANX.H, PG.DZ0-ANX.Z0, KC.wall, PG.X_OUT-0.05, ANX.H/2, (ANX.Z0+PG.DZ0)/2);
B(0.3, ANX.H, ANX.Z1-PG.DZ1, KC.wall, PG.X_OUT-0.05, ANX.H/2, (PG.DZ1+ANX.Z1)/2);
B(0.3, ANX.H-PG.DH, PG.DZ1-PG.DZ0, KC.wall, PG.X_OUT-0.05, PG.DH+(ANX.H-PG.DH)/2, PG.ZC);
for (const z of [PG.DZ0, PG.DZ1]) B(0.36, PG.DH+0.06, 0.08, '#55595f', PG.X_OUT-0.05, PG.DH/2, z);
SG(0.62,0.26,label('NOTAUSGANG',{w:768,h:320,bg:'#1aa64a',fg:'#ffffff',font:'900 104px "Inter Display"'}),PG.X_OUT+0.12,PG.DH+0.32,PG.ZC,R/2,world,1.4);
{ const L=new THREE.PointLight('#5dff8a',0.9,3.2,1.8); L.position.set(PG.X_OUT+0.5,PG.DH+0.3,PG.ZC); world.add(L); }
// the steel door: hinged at DZ0 (south), opens outwards (towards -x) = rotation.y negative
const sideDoor = new THREE.Group(); sideDoor.position.set(PG.X_OUT-0.12, 0, PG.DZ0+0.02); world.add(sideDoor);
const thumb = new THREE.Group();
{ const w=PG.DZ1-PG.DZ0-0.04; B(0.06,PG.DH-0.04,w,'#7f8790',0,(PG.DH-0.04)/2,w/2,{},sideDoor);
  B(0.07,0.06,w-0.3,'#c9302c',0.03,1.0,w/2,{},sideDoor);                                   // panic bar (red)
  for (const s of [-1,1]) B(0.12,0.05,0.05,'#c9302c',0.06,1.0,w/2+s*(w/2-0.18),{},sideDoor);
  sideDoor.add(thumb); thumb.position.set(0.06,1.22,w-0.12);                                 // lock knob: turns when the key goes in outside
  const rs=mesh(new THREE.CylinderGeometry(0.035,0.035,0.02,14),'#c9ccd2'); rs.rotation.z=R/2; thumb.add(rs);
  const bar=B(0.03,0.07,0.015,'#e6e9ee',0.02,0,0,{},thumb);
  SG(0.36,0.22,label('NOTAUSGANG',{w:512,h:300,bg:'#1aa64a',fg:'#ffffff',font:'900 68px "Inter Display"'}),0.035,1.55,w/2,R/2,sideDoor,0.6); }
K3.sideDoor = sideDoor; K3.thumb = thumb;
// outside lamp over the door + staff sign
{ const lp=B(0.25,0.12,0.3,'#2a2d33',PG.X_OUT-0.35,PG.DH+0.55,PG.ZC); const bl=mesh(sph(0.09),EM('#ffe2a8',2.4)); bl.position.set(PG.X_OUT-0.4,PG.DH+0.45,PG.ZC); world.add(bl);
  const L=new THREE.PointLight('#ffcf8a',5,7,1.6); L.position.set(PG.X_OUT-0.8,PG.DH+0.4,PG.ZC); world.add(L); K3.doorLamp=L;
  SG(1.7,0.3,label('LINDNER · PERSONALEINGANG',{w:1536,h:270,bg:'#1d2a52',fg:'#ffe9b0',font:'900 92px "Inter Display"'}),PG.X_OUT-0.21,PG.DH+0.95,PG.ZC,-R/2,world,0.5); }

// ---------- the alley ----------
// near houses on the main street now stop at the alley (patched in make_k3.py); alley floor
ground(AL.X1-AL.X0+0.4, AL.Z1-(Z0-0.4), (AL.X0+AL.X1)/2, (AL.Z1+Z0-0.4)/2, 0.005, snowTex, 2.4);
// tyre tracks of the police car in the snow
for (const dx of [-0.8,0.8]) B(0.28,0.006,22,'#b9c2cf',-23.2+dx,0.012,-4.5,{},OUT);
// the Kaufhaus west facade above the annex: windows of the offices, LINDNER lettering
{ const t=winTex(10,3,11); const m=new THREE.Mesh(new THREE.PlaneGeometry(26,8.4),new THREE.MeshStandardMaterial({map:t,transparent:true,emissive:'#ffffff',emissiveMap:t,emissiveIntensity:0.55})); m.rotation.y=-R/2; m.position.set(X0-0.42,F1+4.4,3.0); OUT.add(m);
  SG(9,1.4,label('LINDNER',{w:1536,h:256,bg:'#1d2a52',fg:'#ffe9b0',font:'900 200px "Inter Display"'}),X0-0.43,TOP-1.4,0,-R/2,OUT,1.1); }
for (const z of [-6,10]){ const p=mesh(new THREE.CylinderGeometry(0.07,0.07,TOP,8),'#6f747b'); p.position.set(X0-0.5,TOP/2,z); OUT.add(p); }
// houses on the west side of the alley (fronts face the alley), closing block in the north
{ let z=-8.2, k=2; while (z<AL.Z1+6){ const w=Math.min(7+(k%3)*1.5, AL.Z1+6-z); const h=12+(k%4)*2.2; const col=HC[(k+3)%HC.length];
    B(8,h,w,col,AL.X0-4,h/2,z+w/2,{},OUT);
    const t=winTex(Math.max(2,Math.round(w/1.8)),Math.round(h/2.6),k+20); const m=new THREE.Mesh(new THREE.PlaneGeometry(w-0.4,h-1.6),new THREE.MeshStandardMaterial({map:t,transparent:true,emissive:'#ffffff',emissiveMap:t,emissiveIntensity:0.85}));
    m.rotation.y=R/2; m.position.set(AL.X0+0.02,h/2+0.5,z+w/2); OUT.add(m);
    B(0.9,0.35,w+0.3,'#f4f6fa',AL.X0+0.25,h+0.1,z+w/2,{},OUT);                                   // snow on the eaves
    if (k%2===0){ B(0.15,2.2,1.1,'#3a2a22',AL.X0+0.05,1.1,z+w/2,{},OUT); B(0.4,0.1,1.3,'#2a2a30',AL.X0+0.2,2.3,z+w/2,{},OUT); }
    z+=w+0.1; k++; }
  for (const [x0,x1] of [[AL.X0-8,AL.X1]]){ const h=15; B(x1-x0,h,6,HC[5],(x0+x1)/2,h/2,AL.Z1+3,{},OUT);
    const t=winTex(7,6,33); const m=new THREE.Mesh(new THREE.PlaneGeometry(x1-x0-0.6,h-1.6),new THREE.MeshStandardMaterial({map:t,transparent:true,emissive:'#ffffff',emissiveMap:t,emissiveIntensity:0.85})); m.rotation.y=R; m.position.set((x0+x1)/2,h/2+0.5,AL.Z1-0.02); OUT.add(m);
    B(x1-x0+0.3,0.35,0.9,'#f4f6fa',(x0+x1)/2,h+0.1,AL.Z1+0.25,{},OUT); } }
// corner house on the main street: its side towards the alley gets windows too
{ const h=16; B(0.4,h,6.2,HC[2],AL.X0-0.3,h/2,Z0+3,{},OUT); const t=winTex(3,6,41); const m=new THREE.Mesh(new THREE.PlaneGeometry(5.6,h-1.6),new THREE.MeshStandardMaterial({map:t,transparent:true,emissive:'#ffffff',emissiveMap:t,emissiveIntensity:0.85}));
  m.rotation.y=R/2; m.position.set(AL.X0-0.08,h/2+0.5,Z0+3); OUT.add(m); B(0.9,0.35,6.4,'#f4f6fa',AL.X0-0.1,h+0.1,Z0+3,{},OUT); }
// bins, a bicycle stand, snow heaps, wall lamps
for (const [x,z,c] of [[-26.9,-4.0,'#2f6b3a'],[-26.9,-2.9,'#3a5a8a'],[-26.9,12.2,'#7a7a7a'],[-16.7,9.0,'#2f6b3a']]){ const b=RBX(0.7,1.15,0.8,0.05,c,x,0.58,z,{},OUT); B(0.75,0.12,0.86,'#f4f6fa',x,1.2,z,{},OUT); }
for (const [x,z,s] of [[-26.8,0.6,1.0],[-16.6,-9.5,1.3],[-26.6,16.5,1.1],[-17.0,13.8,0.8]]){ const h=mesh(sph(0.7*s),'#f2f5fa'); h.scale.set(1,0.38,1.3); h.position.set(x,0.05,z); OUT.add(h); }
const alleyPL=[]; for (const z of [-5.5,9.0]){ B(0.5,0.08,0.1,'#2a2d33',AL.X0+0.25,4.6,z,{},OUT); const hd=mesh(sph(0.16),EM('#ffe2a8',2.2)); hd.scale.y=0.6; hd.position.set(AL.X0+0.5,4.5,z); OUT.add(hd);
  const L=new THREE.PointLight('#ffcf8a',7,11,1.5); L.position.set(AL.X0+0.8,4.3,z); OUT.add(L); alleyPL.push(L); }

// ---------- police car (VW-Passat-like estate, blue/silver), parked facing south, blue lights ----------
const POL = new THREE.Group(); POL.position.set(-23.2, 0, -3.0); OUT.add(POL);   // front towards -z
{ const sideTex = txt(1024,256,(x)=>{ x.fillStyle='#e9edf2'; x.fillRect(0,0,1024,256); x.fillStyle='#1f4fa8'; x.fillRect(0,120,1024,70); x.fillStyle='#ffffff'; x.font='900 60px "Inter Display"'; x.textAlign='center'; x.fillText('POLIZEI',512,175); x.fillStyle='#ffd23a'; x.fillRect(0,190,1024,10); });
  const sm=new THREE.MeshStandardMaterial({map:sideTex,roughness:0.5}); const wm=toon('#e9edf2'); const wsh=toon('#1f4fa8');
  const body=new THREE.Mesh(new THREE.BoxGeometry(1.85,0.78,4.7),[sm,sm,wm,toon('#333'),wm,wm]); body.position.y=0.62; body.castShadow=true; POL.add(body);
  const cab=new THREE.Mesh(new THREE.BoxGeometry(1.7,0.6,2.9),toon('#e9edf2')); cab.position.set(0,1.3,0.35); POL.add(cab);
  for (const s of [-1,1]) B(0.02,0.42,2.6,'#1d2533',s*0.86,1.3,0.35,{},POL);                       // side windows
  { const ws=B(1.6,0.48,0.02,'#26324a',0,1.32,-1.12,{},POL); ws.rotation.x=-0.5; const rw=B(1.6,0.45,0.02,'#26324a',0,1.32,1.81,{},POL); }
  for (const z of [-1.5,1.45]) for (const s of [-1,1]){ const w=mesh(new THREE.CylinderGeometry(0.34,0.34,0.24,16),'#1b1b20'); w.rotation.z=R/2; w.position.set(s*0.88,0.34,z); POL.add(w); const hc=mesh(new THREE.CylinderGeometry(0.18,0.18,0.25,10),'#b9bec6'); hc.rotation.z=R/2; hc.position.copy(w.position); POL.add(hc); }
  for (const s of [-1,1]){ const hl=B(0.4,0.14,0.03,EM('#fff2d0',2.2),s*0.62,0.78,-2.36,{},POL); const tl=B(0.32,0.14,0.03,EM('#ff2a2a',1.6),s*0.7,0.85,2.36,{},POL); }
  B(1.9,0.16,0.12,'#2a2a30',0,0.35,-2.36,{},POL); B(1.9,0.16,0.12,'#2a2a30',0,0.35,2.36,{},POL);
  B(1.0,0.14,0.26,'#2a2d33',0,1.67,-0.2,{},POL);                                                  // light bar
  K3.blue=[]; for (const s of [-1,1]){ const b=B(0.4,0.13,0.24,EM('#2a6bff',2.5),s*0.28,1.72,-0.2,{},POL); const L=new THREE.PointLight('#2a6bff',0,16,1.3); L.position.set(s*0.6,1.9,-0.2); POL.add(L); K3.blue.push([b,L,s]); }
  B(1.66,0.06,2.8,'#f4f6fa',0,1.63,0.6,{},POL);                                                  // a bit of snow on the roof
  const hlL=new THREE.SpotLight('#fff2d0',8,22,0.5,0.6,1.4); hlL.position.set(0,0.8,-2.4); hlL.target.position.set(0,0,-12); POL.add(hlL); POL.add(hlL.target); }
UPD.push(t=>{ for (const [b,L,s] of K3.blue){ const ph = (t*2.3 + (s>0?0.5:0)) % 1; const on = (ph<0.12 || (ph>0.2 && ph<0.32)) ? 1 : 0.06;
  b.material.emissiveIntensity = 0.4 + 2.8*on; L.intensity = (K3.blueOn===undefined?1:K3.blueOn) * 22 * on; } });

// ---------- two police officers (don't speak) ----------
function officer(x,z,ry, hair, skin){ const p=person({adult:true, seated:false, hairStyle:hair, hairCol:'#2a2018', skin, shirt:'#1d2c4f', jacket:'#1d2c4f', pants:'#1b2238', shoes:'#1b1b20'});
  addCoat(p,'#1d2c4f'); const cap=mesh(new THREE.CylinderGeometry(0.15,0.14,0.1,18),'#1d2c4f'); cap.position.y=0.1; p.head.add(cap); const vis=B(0.22,0.02,0.1,'#111',0,0.06,0.13,{},p.head);
  const badge=mesh(sph(0.022),EM('#ffd23a',0.8)); badge.position.set(0,0.12,0.15); p.head.add(badge);
  const st=B(0.34,0.06,0.02,'#c9ccd2',0,1.25,0.2,{},p.g); const tx=SG(0.3,0.06,label('POLIZEI',{w:512,h:100,bg:'#1d2c4f',fg:'#ffffff',font:'900 76px "Inter Display"'}),0,1.15,0.2,0,p.g,0.3);
  p.g.position.set(x,0,z); p.g.rotation.y=ry; OUT.add(p.g); blinks(p,3.4,x); return p; }
const cop1 = officer(-21.8,-1.2,R/2+0.3,'buzz',SKIN.light), cop2 = officer(-24.6,-4.8,R/2-0.2,'short',SKIN.dark);
K3.cops=[cop1,cop2];

// ---------- snow in the alley ----------
{ const N=700, base=[]; for (let i=0;i<N;i++) base.push([AL.X0+rnd()*(AL.X1-AL.X0), rnd()*10, -10+rnd()*29, rnd()*6.28, 0.5+rnd()*0.5]);
  const geo=new THREE.BufferGeometry(); const arr=new Float32Array(N*3); geo.setAttribute('position',new THREE.BufferAttribute(arr,3));
  const pts=new THREE.Points(geo,new THREE.PointsMaterial({color:'#ffffff',size:0.07,transparent:true,opacity:0.9,depthWrite:false})); pts.frustumCulled=false; OUT.add(pts);
  UPD.push(t=>{ for (let i=0;i<N;i++){ const [x,y,z,ph,v]=base[i]; arr[i*3]=x+Math.sin(t*0.7+ph)*0.25; arr[i*3+1]=((y-t*0.9*v)%10+10)%10; arr[i*3+2]=z+Math.cos(t*0.5+ph)*0.15; } geo.attributes.position.needsUpdate=true; }); }
window.K3 = K3;

// ================= ANIMATION 2 (Nils 13.12.: Bewegungen immer clean und natürlich) =================
// walker2: positions from a monotone spline, but the gait is driven by the DISTANCE walked (feet don't slide),
// heading = smoothed velocity, standing direction = smoothed face target (no snapping), idle breathing + sway,
// head turns towards the camera within neck limits, hand gestures while talking.
const ANIM = [];
function gait(p, ph, amt, run){
  const A = 0.46 + 0.34*run, K = 0.78 + 0.62*run;
  p.legs.forEach((L,i)=>{ const s = Math.sin(ph + i*Math.PI), c = Math.cos(ph + i*Math.PI);
    L.th.rotation.set(-s*A*amt - 0.18*run*amt, 0, 0);                    // thigh: forward when s>0, runner leans into it
    L.kn.rotation.set((Math.max(0, c)*K + 0.08 + 0.25*run)*amt, 0, 0); });   // knee bends while the leg swings forward
  p.arms.forEach((Ar,i)=>{ const s = Math.sin(ph + i*Math.PI);
    Ar.up.rotation.set(s*(0.32 + 0.55*run)*amt, 0, (i ? 1 : -1)*(0.07 + 0.06*run*amt));   // opposite arm to the leg
    Ar.lo.rotation.set(-(0.22 + 1.0*run)*amt, 0, 0); });
  return (0.018 + 0.045*run)*amt*Math.abs(Math.cos(ph)) - 0.03*run*amt;    // bob: high at mid-stance
}
function walker2(p, keys, {face=null, stride=1.3, runAt=2.8, name=null, lookCam=true, headH=1.45}={}){
  const P = mono(keys); const t0 = keys[0][0], t1 = keys[keys.length-1][0];
  const DT = 1/120, N = Math.ceil((t1-t0)/DT) + 2; const S = new Float32Array(N); let pv = P(t0);
  for (let i=1;i<N;i++){ const c = P(t0 + i*DT); S[i] = S[i-1] + Math.hypot(c[1]-pv[1], c[3]-pv[3]); pv = c; }
  const dist = t=>{ const u = (Math.min(Math.max(t,t0),t1)-t0)/DT; const i = Math.min(Math.floor(u), N-2); return S[i] + (S[i+1]-S[i])*(u-i); };
  const faceAng = (t,a)=>{ const f = face ? face(t) : [camera.position.x, camera.position.z]; return Math.atan2(f[0]-a[1], f[1]-a[3]); };
  p.__P = P; p.__name = name;
  ANIM.push(t=>{ const a = P(t); const sp = (dist(t+0.09)-dist(t-0.09))/0.18;
    const amt = clamp01((sp-0.08)/0.8), run = clamp01((sp - runAt*0.75)/(runAt*0.5));
    const b = P(t+0.18), c = P(t-0.18); const mvLen = Math.hypot(b[1]-c[1], b[3]-c[3]);
    let fx=0, fz=0; for (let k=0;k<7;k++){ const tt = t - k*0.07; const an = faceAng(tt, P(tt)); fx += Math.sin(an); fz += Math.cos(an); }
    const fa = Math.atan2(fx, fz); const w = clamp01((sp-0.25)/0.6);
    const ang = mvLen > 0.03 ? angLerp(fa, Math.atan2(b[1]-c[1], b[3]-c[3]), w) : fa;
    const bob = gait(p, dist(t)/p.__stride*2*Math.PI, amt, run);
    const idle = 1 - amt;
    p.g.position.set(a[1], a[2] + bob, a[3]);
    p.g.rotation.set((0.035*amt + 0.13*run), ang, idle*0.012*Math.sin(t*0.9 + a[1]));
    p.torso.scale.y = 1 + idle*0.012*Math.sin(t*2.1 + a[3]);
    if (idle > 0.01){ p.arms.forEach((Ar,i)=>{ Ar.up.rotation.x = Ar.up.rotation.x*(1-idle) + idle*(0.04*Math.sin(t*1.3+i)); Ar.up.rotation.z = (i?1:-1)*(0.1 + 0.02*Math.sin(t*1.1)); Ar.lo.rotation.x = Ar.lo.rotation.x*(1-idle) - idle*0.18; }); }
    // talking: right hand gestures a little
    if (name){ let talk = 0; for (const [who,s,e] of LINES) if (who===name) talk = Math.max(talk, win(t, s, e+0.2, 0.3));
      if (talk > 0.01 && amt < 0.4){ const g = talk*(1-amt);
        p.arms[1].up.rotation.x += g*(-0.42 - 0.18*Math.sin(t*3.7)); p.arms[1].up.rotation.z += g*0.12; p.arms[1].lo.rotation.x += g*(-0.85 - 0.25*Math.sin(t*5.1+0.7));
        p.arms[0].up.rotation.x += g*(-0.12 - 0.08*Math.sin(t*2.9+1.3)); p.arms[0].lo.rotation.x += g*(-0.35); } }
    // head: towards the camera within neck limits (only when not running)
    if (lookCam){ const dx = camera.position.x - a[1], dz = camera.position.z - a[3]; let d = Math.atan2(dx, dz) - ang; d = Math.atan2(Math.sin(d), Math.cos(d));
      const k = (1-run)*(p.__look ?? 1); const pitch = Math.atan2(camera.position.y - (a[2] + headH), Math.hypot(dx, dz));
      p.head.rotation.set(-clamp01(Math.abs(pitch)/0.6)*Math.sign(pitch)*0.35*k, Math.max(-0.75, Math.min(0.75, d))*k, 0); }
    p.__amt = amt; p.__run = run; });
  p.__stride = stride;
  return P;
}

// ================= TEIL 3: timing =================
UPD.push(t=>{ for (const f of ANIM) f(t); });          // walker2 first, scene code below may override limbs
const WINPOS = [9.2, WFL, Z0+1.25];
const EW = WFL+1.5, E0 = 1.55;
const T_TUG = 0.12, T_SHOVE = EV.JUMP-0.35, T_TOPPLE = EV.JUMP-0.15;
const T_FLOOR = EV.JUMP+1.15;                          // Ben lands on the EG floor
const T_BELL = LN.t08[0]+1.3;                          // Santa's bell behind him
const T_DOORK = LN.t09[0]+0.9;                         // the key turns in the side door
const T_SANTA_OUT = EV.OUT+2.0, T_GRAB = EV.OUT+2.5;  // Santa bursts out, the cop grabs him
const T_FLIP = EV.BADGE+0.55, T_DROP = EV.BADGE+1.55;
// flashbacks inside t10 (word times)
const tw = (key,i)=> { const l = LINES.find(l=>l[5]===key); return l[1] + l[4][i]; };
const FB1 = [tw('t10',8)-0.12, tw('t10',22)-0.12];      // "Sie hat gesehen, wie Frau Roth ..." -> "und meine Nummer"
const FB2 = [FB1[1], tw('t10',28)-0.1];                 // "... stand auf dem Bon." -> "Niemand"
const inFB = t=> t>=FB1[0] && t<FB2[1];
const T_PHONE = tw('t10',32)+0.1;                        // Yilmaz shows her phone with the chat

// ---------- props ----------
// mannequin that Santa knocks over (moved a bit to his left)
MANN[1].g.position.set(7.05, WFL, Z0+1.4); MANN[1].g.rotation.y = R-0.4;
UPD.push(t=>{ const u = ease((t-T_TOPPLE)/0.55); const b = u>0.98 ? 0.04*Math.sin((t-T_TOPPLE-0.55)*22)*Math.exp(-(t-T_TOPPLE-0.55)*6) : 0;
  MANN[1].g.rotation.set(0, R-0.4, 0); MANN[1].g.rotateOnAxis(new THREE.Vector3(1,0,0.3).normalize(), -(1.45*u + b)); MANN[1].g.position.y = WFL + 0.05*u; });
// right curtain bulges when Ben pushes through
const curtFolds = curtR.children.filter(c=>Math.abs(c.position.x-9.15)<0.5);
UPD.push(t=>{ const u = win(t, EV.JUMP+0.45, EV.JUMP+1.4, 0.25); curtFolds.forEach(c=>{ const d=c.position.x-9.15; c.rotation.set(-0.35*u*(1-Math.abs(d)*1.6), 0, 0.25*u*Math.sign(d)); }); });
// Santa: no beard any more (pulled down in Teil 2), stubble, police ID; back of the ID = toy
santa.beard.visible = false; santa.mus.visible = false;
{ const back = SG(0.095,0.065,txt(256,180,(x)=>{ x.fillStyle='#ffd23a'; x.fillRect(0,0,256,180); x.fillStyle='#c8202a'; x.font='900 40px "Inter Display"'; x.textAlign='center'; x.fillText('POLIZEI-SET',128,72); x.fillStyle='#1b1b22'; x.font='800 30px Inter'; x.fillText('ab 6 Jahren',128,118); x.font='600 18px Inter'; x.fillText('Spielzeug · Made in China',128,156); }),0,-0.04,-0.007,R,pid); }
// Frau Yilmaz (turquoise smock, keys, phone) + a copy for the flashback at the vitrine
function makeYil(){ const p = person({adult:true, seated:false, hairStyle:'bun', hairCol:'#55504c', skin:SKIN.mid, shirt:'#2fb3a3', pants:'#3a4a5a', shoes:'#f2f2f2', face:{mouth:'closed', brows:'neutral', look:[0,0]}});
  addCoat(p,'#2fb3a3'); world.add(p.g); return p; }
const yil = makeYil(), yilFB = makeYil(); mouthFor(yil,'yil'); blinks(yil,3.9,1.1); blinks(yilFB,3.6,0.3);
const keys = new THREE.Group(); yil.arms[0].hand.add(keys); keys.position.set(0,-0.1,0.02);
{ const ring=mesh(new THREE.TorusGeometry(0.03,0.004,6,16),'#c9ccd2'); keys.add(ring); for (let i=0;i<4;i++){ const k=B(0.012,0.06,0.004,['#d1a44a','#c9ccd2','#b8b8b8','#d1a44a'][i],0.0,-0.05,0,{},keys); k.position.set(-0.02+i*0.013,-0.05,0); k.rotation.z=-0.3+i*0.2; } }
const chatTex = canvasTex(360,760,(x,w,h)=>{ x.fillStyle='#f2f4f7'; x.fillRect(0,0,w,h); x.fillStyle='#2fb3a3'; x.fillRect(0,0,w,92); x.fillStyle='#fff'; x.font='800 26px Inter'; x.fillText('Ben (Kundenbon)',70,58); x.beginPath(); x.arc(38,48,20,0,7); x.fill();
  const msgs=['Regel 1: Fahr NICHT die Rolltreppe runter.','Regel 2: Lauf in die Spielzeugabteilung.','Regel 3: Personaltür, Treppe ins Lager.','Regel 4: Gib ihr nichts.','Regel 5: Der Lastenaufzug ist offen.','Regel 6: Geh ins Schaufenster.','Regel 7: Glaub ihm nicht.','Regel 8: Seitentür. Ich mach dir auf.'];
  let y=120; msgs.forEach(m=>{ x.font='600 19px Inter'; const ww=Math.min(300,x.measureText(m).width+28); x.fillStyle='#2fb3a3'; x.beginPath(); x.roundRect(w-ww-16,y,ww,50,14); x.fill(); x.fillStyle='#fff'; x.fillText(m,w-ww-2,y+32); y+=66; });
  x.fillStyle='#8a8f96'; x.font='600 16px Inter'; x.fillText('gesendet · gelesen ✓✓',190,y+6); });
const yPhone = new THREE.Group(); yil.arms[1].hand.add(yPhone); yPhone.position.set(0,-0.1,0.06);
{ yPhone.add(mesh(rbox(0.078,0.158,0.01,0.01),'#1a1a20')); const s=new THREE.Mesh(new THREE.PlaneGeometry(0.07,0.146),new THREE.MeshBasicMaterial({map:chatTex,toneMapped:false})); s.position.z=0.0055; yPhone.add(s); }
// perfume tables in the EG (Ben runs through, flacons fall)
const PARF = [-5.5, 0, -1.6];
const flacons = [];
{ const g = new THREE.Group(); g.position.set(...PARF); g.rotation.y = 0.75; world.add(g);
  RBX(1.8,0.85,0.8,0.03,'#f4efe6',0,0.425,0,{},g); B(1.86,0.04,0.86,'#d1a44a',0,0.87,0,{},g);
  const cols=['#e8b4c8','#b4d4e8','#f2d28a','#c8b4e8','#9fd8b8','#f0a890']; let k=0;
  for (let i=0;i<6;i++) for (let j=0;j<2;j++){ const f=new THREE.Group(); f.position.set(-0.7+i*0.28,0.89,-0.18+j*0.36); g.add(f);
    const body=mesh(rbox(0.09,0.13,0.06,0.02),toon(cols[k%6],{roughness:0.15,metalness:0.1,transparent:true,opacity:0.85})); body.position.y=0.065; f.add(body);
    const cap=mesh(new THREE.CylinderGeometry(0.018,0.018,0.04,10),'#d1a44a'); cap.position.y=0.15; f.add(cap); flacons.push({f, i, j, k}); k++; }
  const t2=RBX(1.2,0.95,0.6,0.03,'#f4efe6',-1.6,0.475,1.5,{},g);
  for (let i=0;i<4;i++){ const f=mesh(rbox(0.1,0.16,0.07,0.02),toon(cols[(i+2)%6],{roughness:0.15})); f.position.set(-2.0+i*0.26,1.03,1.5); g.add(f); }
  SG(1.6,0.4,label('PARFÜMERIE',{w:1024,h:256,bg:'#1d2a52',fg:'#ffe9b0',font:'900 150px "Inter Display"'}),0,2.9,0,0,g,0.6);
  for (const s of [-1,1]) B(0.02,0.8,0.02,'#777',s*0.7,3.5,0,{},g); }
const T_PARF = EV.RUN+2.95;   // Ben brushes the table
UPD.push(t=>{ for (const {f,i,j,k} of flacons){ const fall = (i>=2 && i<=4) || (k%5===0); if (!fall){ f.position.y=0.89; f.rotation.set(0,0,0); continue; }
  const u = clamp01((t - T_PARF - i*0.05)/0.45); const dir = j? -1 : 1; const off = u>0 && i>=2 && i<=4;
  f.rotation.set(dir*1.5*ease(u), 0, 0.6*u*(k%2?1:-1)); f.position.z = -0.18+j*0.36 + (off? dir*-0.55*u : 0); f.position.y = 0.89 - (off ? 0.86*u*u : 0.03*u); } });
// bag in Ben's left hand (camera space) + free right hand + phone hand
fp = fpArm({phone:true, sleeve:'#2e4f7a'}); camera.add(fp);
const hbag = makeBag(); camera.add(hbag); hbag.scale.setScalar(0.55);
const lh = fpArm({phone:false, sleeve:'#2e4f7a'}); camera.add(lh); lh.scale.set(-1,1,1);
// Santa's grip on the bag: a red glove that pulls on it in camera space during the hook
const glove2 = new THREE.Group(); camera.add(glove2);
{ const gm = mesh(rbox(0.09,0.1,0.05,0.025),'#c8202a'); glove2.add(gm); const cuff=mesh(new THREE.CylinderGeometry(0.055,0.055,0.06,14),'#f2f2f2'); cuff.position.y=0.07; glove2.add(cuff);
  const sl = limb([0,0.08,0],[-0.3,0.2,-0.7],0.045,'#c8202a'); glove2.add(sl); }
const READ = RULES.map(r=>[r[0]-0.15, r[4]+0.35]);
UPD.push(t=>{ let up=0; for (const [a,b] of READ) up=Math.max(up, win(t,a,b,0.4));
  fp.position.set(-0.02, -0.52 + up*0.40, -0.34); fp.rotation.set(0.28, 0.08, 0.04 + RULES.reduce((s,r)=> s + ((t>r[0]&&t<r[0]+0.35)? Math.sin(t*90)*0.03:0),0));
  let kk=0; RULES.forEach((r,i)=>{ if (t>=r[0]) kk=i+1; }); fp.userData.screen.material.map = PHONE_TEX[kk]; fp.visible = up>0.01 && !inFB(t);
  // the bag: held low on the left, tugged by Santa in the hook, yanked back, swings while running
  const tug = t<T_SHOVE ? Math.max(0,Math.sin((t-T_TUG)*7.5))*ease((t-T_TUG)/0.2) : 0; const yank = ease((t-T_SHOVE)/0.25);
  const runSw = win(t, EV.JUMP+0.3, LN.t09[0], 0.4) + win(t, EV.OUT, EV.OUT+1.8, 0.3);
  const read = up; const low = Math.max(read, win(t, LN.t10[0]-0.5, DUR+1, 0.5));
  hbag.visible = !inFB(t); hbag.position.set(0.17 - 0.07*tug*(1-yank) + 0.03*Math.sin(t*9)*runSw, -0.5 + 0.06*tug*(1-yank) - 0.18*low + 0.02*Math.abs(Math.sin(t*9))*runSw, -0.62 - 0.12*tug*(1-yank));
  hbag.rotation.set(0.1 + 0.15*Math.sin(t*9)*runSw, R+0.3, 0.2*tug*(1-yank));
  glove2.visible = t < T_SHOVE+0.15; glove2.position.copy(hbag.position).add(new THREE.Vector3(-0.07, 0.17, -0.02)); glove2.position.x -= 0.4*ease((t-T_SHOVE)/0.2); glove2.rotation.set(0.2,0,0.4);
  // free right hand: shoves Santa, later pushes the staff door
  const shove = win(t, T_SHOVE-0.15, T_SHOVE+0.35, 0.12), door = win(t, EV.RUN+4.25, EV.RUN+4.8, 0.15);
  lh.visible = (shove+door)>0.01 && !inFB(t); lh.position.set(0.1 - 0.05*shove, -0.44 + 0.32*Math.max(shove,door), -0.36 - 0.14*shove); lh.rotation.set(1.1, -0.2, -0.1); });

// ---------- characters ----------
// Santa: in the window holding the bag, shoved into the mannequin, through the curtain, follows Ben through the EG, out of the side door, caught
walker2(santa, [[0,7.7,WFL,Z0+2.1],[T_SHOVE+0.05,7.7,WFL,Z0+2.1],[T_SHOVE+0.45,7.35,WFL,Z0+2.15],[T_BELL-1.6,7.35,WFL,Z0+2.15],[T_BELL-1.0,7.5,WFL,WZ1+0.2],[T_BELL-0.6,7.5,0,WZ1+0.9],
  [LN.t08[1]-0.6,5.6,0,-10.4],[EV.RUN+0.4,4.6,0,-10.0],[EV.RUN+1.05,1.8,0,-9.2],[EV.RUN+1.9,-1.0,0,-6.6],[EV.RUN+2.77,-3.9,0,-3.9],[EV.RUN+3.37,-4.1,0,-1.2],[EV.RUN+3.83,-4.4,0,0.9],[EV.RUN+4.2,-5.6,0,2.0],
  [EV.RUN+4.74,-8.0,0,2.6],[EV.RUN+5.14,-9.8,0,3.0],[EV.RUN+5.41,-11.0,0,3.35],[EV.RUN+5.46,-15.5,0,3.4],[T_SANTA_OUT-1.3,-15.5,0,3.4],[T_SANTA_OUT,-20.4,0,3.4],[T_GRAB,-21.7,0,3.3],[T_DROP+0.5,-21.7,0,3.3],[T_DROP+2.6,-22.6,0,0.6],[DUR+1,-22.6,0,0.6]],
  {name:'santa', stride:1.45, face:t=> t>T_GRAB ? [-24.4,0.3] : [camera.position.x, camera.position.z]});
UPD.push(t=>{ santa.g.visible = !(t>EV.RUN+5.43 && t<T_SANTA_OUT-1.35) && !inFB(t);
  // hook: right arm reaches for the bag, grips, staggers back after the shove
  const grip = 1-ease((t-T_SHOVE)/0.2); const stag = win(t, T_SHOVE, T_SHOVE+0.9, 0.15);
  if (t < T_SHOVE+0.9){ santa.arms[1].up.rotation.set(-0.7*grip - 0.6*stag, 0, -0.25*grip); santa.arms[1].lo.rotation.set(-0.75*grip,0,0); santa.arms[0].up.rotation.set(-0.7*stag,0,-0.4*stag); santa.g.rotation.x = -0.18*stag; }
  // caught: two cops hold him, he raises the ID, the cop takes it
  const idUp = win(t, LN.w05[0]+0.3, T_FLIP-0.1, 0.25); pid.visible = idUp>0.01;
  if (t > T_GRAB-0.1){ santa.arms[1].up.rotation.set(-2.0*idUp - 0.2, 0, 0.2); santa.arms[1].lo.rotation.set(-0.5*idUp,0,0); pid.rotation.set(1.3*idUp,0,0);
    santa.arms[0].up.rotation.set(0.5, 0, -0.35); santa.arms[0].lo.rotation.set(-0.3,0,0); santa.g.rotation.x = 0.1*Math.sin(t*6)*win(t,T_GRAB,LN.w05[1],0.3); }
  santa.face.brow(0.55); });
// Roth: steps out of the dark at the main entrance with the torch, comes closer; later led out of the side door by cop2; in the flashback at the counter
const ROTH_E = [0.25,0,-12.55];
walker2(roth, [[0,-1.8,0,-12.6],[EV.ROTH-0.3,-1.8,0,-12.6],[EV.ROTH+0.7,...ROTH_E],[LN.r08[0]+3.2,0.9,0,-11.95],[LN.r08[1],1.15,0,-11.75],[EV.RUN+0.3,1.15,0,-11.75],[EV.RUN+2.5,-1.5,0,-8.5],[EV.RUN+3.0,-1.5,0,-8.5],
  [EV.RUN+3.05,8.85,F2,-3.75],[FB1[1]+0.05,8.85,F2,-3.75],[FB1[1]+0.1,-19.4,0,3.4],[FB2[1]+0.1,-19.4,0,3.4],[FB2[1]+1.2,-21.6,0,3.2],[FB2[1]+3.2,-22.0,0,0.9],[DUR+1,-22.0,0,0.9]],
  {name:'roth', stride:1.15, face:t=> inFB(t) ? [8.45,-2.9] : (t>FB2[1] ? [-24.4,0.3] : [camera.position.x, camera.position.z])});
UPD.push(t=>{ roth.g.visible = !(t>EV.RUN+3.0 && t<FB1[0]-0.05) && !(t>FB1[1]+0.05 && t<FB2[1]+0.1) && (inFB(t) ? t<FB1[1] : true);
  // torch held up into Ben's face during r08, lowered after
  const torch = win(t, EV.ROTH, LN.t08[0]+1.0, 0.35); flash.visible = t<EV.RUN+3.0;
  if ((roth.__amt||0)<0.5 && t<EV.RUN+2.0){ roth.arms[1].up.rotation.set(-1.45*torch-0.3, 0, 0.12); roth.arms[1].lo.rotation.set(-0.25*torch,0,0); roth.arms[0].up.rotation.set(-0.2 - 0.6*win(t,LN.r08[0]+3.5,LN.r08[1],0.4), 0, -0.12); roth.arms[0].lo.rotation.set(-0.9*win(t,LN.r08[0]+3.5,LN.r08[1],0.4),0,0); }
  flash.getWorldPosition(spot.position); spot.target.position.copy(camera.position); spot.target.position.y -= 0.2;
  spot.intensity = 70*torch*(0.93+0.07*Math.sin(t*37)) + 18*win(t, LN.t08[0]+1.0, EV.RUN+1.5, 0.4);
  // flashback: hand slips the case into the bag
  if (inFB(t) && t<FB1[1]){ const u = ease((t-FB1[0]-0.4)/0.9); roth.arms[0].up.rotation.set(-0.9 - 0.25*u, 0.2, -0.05); roth.arms[0].lo.rotation.set(-0.7 + 0.35*u, 0, 0); roth.head.rotation.set(0.25, 0.35*Math.sin(t*2), 0); }
  // led out by cop2: hands behind her back
  if (t > FB2[1]){ roth.arms.forEach((A,i)=>{ A.up.rotation.set(0.55,0,(i?-1:1)*0.25); A.lo.rotation.set(-1.2,0,0); }); roth.head.rotation.set(0.25,0,0); }
  roth.face.brow(t > FB2[1] ? 0.2 : 0.6); });
// flashback props: bag on the counter, the case in Roth's hand
const fbBag = makeBag(); world.add(fbBag); fbBag.position.set(8.15,F2+1.12,-3.05); fbBag.rotation.y = 0.6; fbBag.scale.setScalar(0.8);
const fbCase = RBX(0.16,0.05,0.11,0.015,'#1d2a52',0,0,0,{},world);
UPD.push(t=>{ const on = inFB(t) && t<FB1[1]; fbBag.visible = on; fbCase.visible = on;
  if (on){ const u = ease((t-FB1[0]-0.4)/0.9); const h = new THREE.Vector3(); roth.arms[0].hand.getWorldPosition(h); fbCase.position.set(h.x, h.y-0.06 - 0.15*u, h.z); fbCase.rotation.set(0.2,0.4,0); fbCase.visible = u<0.97; } });
// Yilmaz: outside the side door with keys + phone, steps aside; at the end shows her phone
walker2(yil, [[0,-21.6,0,4.0],[EV.DOOR,-21.0,0,3.6],[EV.OUT-0.1,-21.0,0,3.6],[EV.OUT+0.6,-21.3,0,5.0],[EV.OUT+1.4,-22.6,0,4.4],[LN.w05[0],-24.9,0,2.6],[LN.t10[0]-0.4,-25.75,0,2.35],[DUR+1,-25.75,0,2.35]],
  {name:'yil', stride:1.1, face:t=> t>EV.OUT+1.6 && t<LN.t10[0]-0.4 ? [-21.2,2.7] : [camera.position.x, camera.position.z]});
UPD.push(t=>{ yil.g.visible = t > EV.DOOR-0.6 && !inFB(t);
  const wave = win(t, LN.y01[0], LN.y01[1], 0.25); const show = win(t, T_PHONE, DUR+1, 0.35); const hold = win(t, EV.DOOR, EV.OUT+0.4, 0.2);
  if ((yil.__amt||0)<0.4){ yil.arms[0].up.rotation.set(-1.25*hold - 0.4*wave, 0, -0.15 - 0.6*wave*Math.max(0,Math.sin(t*9))); yil.arms[0].lo.rotation.set(-0.3*hold - 0.6*wave,0,0);
    yil.arms[1].up.rotation.set(-0.95*show - 0.25, 0, 0.15 - 0.3*show); yil.arms[1].lo.rotation.set(-0.4 - 0.75*show, 0, 0); }
  yPhone.rotation.set(-0.3 - 1.0*show, R, 0); yPhone.position.set(0,-0.1,-0.03); yPhone.scale.setScalar(1 + 1.2*show);
  yil.face.brow(0.2); });
// Yilmaz in the flashback: wipes the vitrine, looks up at the counter
yilFB.g.position.set(11.9,F2,-2.2); yilFB.g.rotation.y = -1.5;
UPD.push(t=>{ yilFB.g.visible = inFB(t) && t<FB1[1]; const w=Math.sin(t*5.2); const look = ease((t-FBM)/0.4);
  yilFB.arms[1].up.rotation.set(-1.05+0.12*w*(1-look),0,0.25+0.2*Math.cos(t*5.2)*(1-look)); yilFB.arms[1].lo.rotation.set(-0.7,0,0); yilFB.arms[0].up.rotation.set(-0.3,0,-0.1);
  yilFB.head.rotation.set(0.35*(1-look), -0.45*look, 0); yilFB.face.look(look*-0.6, look*0.1); yilFB.face.brow(0.4*look); });
// cops: cop1 intercepts Santa at the side door, takes the ID, drops it; cop2 brings Roth out of the side door

walker2(cop1, [[0,-22.6,0,0.2],[T_SANTA_OUT-1.2,-22.6,0,0.2],[T_GRAB,-22.35,0,3.75],[T_DROP+0.3,-22.35,0,3.75],[T_DROP+2.5,-23.2,0,0.2],[DUR+1,-23.2,0,0.2]], {stride:1.4, runAt:3.5, face:t=> t>T_SANTA_OUT-0.4 ? [santa.g.position.x, santa.g.position.z] : [-20.2,3.4]});
walker2(cop2, [[0,-21.8,0,-1.4],[FB1[0]-0.3,-21.8,0,-1.4],[FB1[0]-0.25,-18.7,0,3.4],[FB2[1]+0.3,-18.7,0,3.4],[FB2[1]+1.5,-21.2,0,3.6],[FB2[1]+3.4,-21.75,0,1.7],[DUR+1,-21.75,0,1.7]],
  {stride:1.4, runAt:3.5, face:t=> t>FB2[1] ? [-22.3,-1.0] : [santa.g.position.x, santa.g.position.z]});
const pidDrop = new THREE.Group(); world.add(pidDrop);
UPD.push(t=>{ cop2.g.visible = !(t>FB1[0]-0.28 && t<FB2[1]+0.15) || inFB(t)===false && t>FB2[1];
  const grab = ease((t-T_GRAB)/0.25);
  if ((cop1.__amt||0)<0.4){ const take = win(t, EV.BADGE-0.1, T_DROP+0.1, 0.2), flip = ease((t-T_FLIP)/0.35);
    cop1.arms[0].up.rotation.set(-1.25*grab*(1-take) , 0, 0.3*grab); cop1.arms[0].lo.rotation.set(-0.4*grab,0,0);
    cop1.arms[1].up.rotation.set(-1.0*grab - 0.55*take, 0, 0.05); cop1.arms[1].lo.rotation.set(-0.5*grab - 0.4*take,0,0); }
  if (t > FB2[1]){ cop2.arms[1].up.rotation.set(-0.7,0,-0.3); cop2.arms[1].lo.rotation.set(-0.5,0,0); }
  // the ID: from Santa's hand to cop1's hand, flipped, dropped into the snow
  if (t > EV.BADGE && pid.parent !== cop1.arms[1].hand){ cop1.arms[1].hand.add(pid); pid.position.set(0,-0.1,0.06); }
  if (t <= EV.BADGE && pid.parent !== santa.arms[1].hand){ santa.arms[1].hand.add(pid); pid.position.set(0,-0.1,0.05); }
  if (t > EV.BADGE){ const flip = ease((t-T_FLIP)/0.35); pid.visible = t < T_DROP; pid.rotation.set(1.3, R*flip, 0); pid.scale.setScalar(1.6); }
  else pid.scale.setScalar(1);
  // dropped copy lying in the snow
  pidDrop.visible = t > T_DROP; if (t > T_DROP){ const u = clamp01((t-T_DROP)/0.55); pidDrop.position.set(lerp(-21.75,-23.85,u), 1.3 + 0.6*Math.sin(u*R) - 1.27*u, lerp(2.0,1.05,u)); pidDrop.rotation.set(-R/2*u - 2.5*(1-u), 0.5 + 3*(1-u), 0); } });
{ const c = pid.clone(true); c.traverse(o=>o.visible=true); c.position.set(0,0,0); c.scale.setScalar(2.4); c.rotation.set(0,R,0); pidDrop.add(c); }

// ================= CAMERA =================
const k=(t,p,yaw,pitch,fov,roll=0)=>[t,p[0],p[1],p[2],yaw,pitch,roll,fov];
const YS = 8.3;   // towards Santa in the window
const KA = [
 k(0.0,[WINPOS[0],EW,WINPOS[2]],YS,-0.14,70),
 k(T_TUG+0.5,[WINPOS[0]+0.05,EW,WINPOS[2]-0.05],YS+0.03,-0.2,68),      // he pulls, Ben pulls back
 k(T_SHOVE,[WINPOS[0]+0.08,EW,WINPOS[2]-0.08],YS+0.02,-0.16,66),
 k(EV.JUMP,[WINPOS[0]+0.05,EW,WINPOS[2]],YS-0.15,-0.2,62),             // the mannequin falls
 k(EV.JUMP+0.45,[9.2,EW,-12.3],9.42,-0.05,70),                          // spins round to the curtain
 k(EV.JUMP+0.8,[9.15,EW,-11.65],9.42,0.0,72),
 k(EV.JUMP+1.0,[9.2,EW-0.05,-11.0],9.3,0.05,72),                         // through the velvet
 k(T_FLOOR,[9.3,E0-0.12,-10.5],8.9,-0.12,72),                            // lands on the EG floor
 k(T_FLOOR+0.45,[8.6,E0,-10.3],7.9,-0.02,70),                             // turns west, runs
 k(T_FLOOR+1.55,[6.2,E0,-10.25],7.85,0.0,70),
 k(EV.ROTH-0.2,[3.4,E0,-10.3],7.6,0.0,66),
 k(EV.ROTH+0.45,[2.55,E0,-10.2],7.05,0.02,64),                          // stops: Roth + torch at the grille
 k(LN.r08[0]+2.0,[2.65,E0,-10.05],7.02,0.03,62),
 k(LN.r08[1]-0.5,[2.85,E0,-9.85],7.05,0.05,60),
 k(T_BELL-0.15,[2.9,E0,-9.8],7.12,0.0,62),
 k(T_BELL+0.45,[2.9,E0,-9.8],4.85,-0.02,64),                             // the bell: Santa comes through the curtain behind him
 k(T_BELL+2.2,[2.95,E0,-9.75],4.95,-0.02,60),
 k(T_BELL+2.9,[2.95,E0,-9.7],7.1,-0.05,64),                           // between the two
 k(EV.R8+0.25,[2.95,E0,-9.7],7.15,-0.3,64),                               // Regel 8
 k(EV.read_r8[1],[2.95,E0,-9.7],7.2,-0.3,64),
 k(EV.RUN+0.4,[1.8,E0,-9.2],8.52,-0.04,70),                               // runs north-west
 k(EV.RUN+1.24,[-1.0,E0,-6.6],8.62,0.0,70),
 k(EV.RUN+2.11,[-3.9,E0,-3.9],8.85,-0.06,70),                              // round the perfume table
 k(EV.RUN+2.71,[-4.1,E0,-1.2],9.1,-0.1,70),
 k(EV.RUN+3.18,[-4.4,E0,0.9],8.9,-0.02,70),
 k(EV.RUN+3.54,[-5.6,E0,2.0],8.4,0.0,70),
 k(EV.RUN+4.08,[-8.0,E0,2.6],8.15,0.0,68),
 k(EV.RUN+4.48,[-9.8,E0,3.0],8.05,0.0,68),
 k(EV.RUN+4.75,[-11.0,E0,3.35],7.9,0.0,68),                               // through the staff door
 k(EV.RUN+5.65,[-15.0,E0,3.4],7.85,0.0,66),
 k(LN.t09[0]+0.2,[-17.9,E0,3.4],7.85,-0.02,66),                           // at the side door
 k(T_DOORK+0.2,[-18.2,E0,3.4],7.85,-0.1,60),                            // the knob turns
 k(EV.DOOR+0.4,[-18.3,E0,3.4],7.85,-0.02,66),                              // door flies open: Yilmaz
 k(LN.y01[1]-0.3,[-18.5,E0,3.4],7.9,-0.02,64),
 k(EV.OUT+0.5,[-20.6,E0,3.4],7.95,0.0,70),                                 // out into the snow
 k(EV.OUT+0.95,[-21.8,E0,3.25],8.2,0.0,70),
 k(EV.OUT+1.45,[-23.0,E0,1.9],8.6,0.0,70),
 k(EV.OUT+1.9,[-23.9,E0,0.75],9.6,-0.01,68),
 k(EV.OUT+2.3,[-24.3,E0,0.4],10.35,-0.02,64),                             // turns round: the door
 k(T_GRAB+0.4,[-24.4,E0,0.3],10.14,0.0,56),                                // the cop grabs him
 k(LN.w05[1]-0.3,[-24.4,E0,0.3],10.12,0.02,50),
 k(T_FLIP+0.3,[-24.4,E0,0.3],10.06,0.0,46),                                 // the cop looks at the ID, flips it
 k(T_DROP+0.35,[-24.4,E0,0.3],10.2,-0.6,52),                                // tossed into the snow in front of Ben
 k(LN.t10[0]-0.1,[-24.35,E0-0.05,0.35],10.0,-0.95,44),                     // POLIZEI-SET, ab 6 Jahren
 k(LN.t10[0]+0.9,[-24.4,E0,0.3],8.85,-0.06,58),                            // to Yilmaz
 k(FB1[0]-0.05,[-24.4,E0,0.3],8.8,-0.05,54),
 k(FB2[1],[-24.4,E0,0.3],10.3,-0.05,58),                                    // back in the alley: Roth is led out
 k(FB2[1]+1.6,[-24.4,E0,0.3],10.15,-0.04,52),
 k(T_PHONE+0.7,[-24.45,E0,0.45],8.82,-0.2,44),                              // the chat on her phone
 k(EV.CARD+0.5,[-24.45,E0,0.45],8.82,-0.12,50),
 k(DUR+0.5,[-24.45,E0,0.45],8.82,-0.1,46),
];
const FBM = (FB1[0]+FB1[1])/2;
const KF = [  // flashbacks: Roth slips the case into the bag, pan to Yilmaz who looks up; then the Kundenbon
 k(FB1[0],[7.35,F2+1.55,-1.3],5.73,-0.24,50),
 k(FBM-0.2,[7.4,F2+1.55,-1.35],5.75,-0.27,44),
 k(FBM+0.5,[7.45,F2+1.55,-1.4],4.93,-0.12,46),
 k(FB1[1]-0.05,[7.5,F2+1.55,-1.4],4.9,-0.1,40),
 k(FB2[0],[7.95,F2+1.55,-2.7],2*R,-1.38,34),
 k(FB2[1],[7.95,F2+1.48,-2.75],2*R,-1.42,28),
];
for (const K of [KA,KF]) for (let i=1;i<K.length;i++) if (K[i][0] < K[i-1][0]+0.12){ console.warn('cam key pushed', i, K[i][0]); K[i][0]=K[i-1][0]+0.12; }
const camA = mono(KA), camF = mono(KF);
camera.rotation.order='YXZ';
const camAt = t=> inFB(t) ? camF(t) : camA(t); window.__camAt = camAt;
const RUNS = [[EV.JUMP+0.4, EV.ROTH+0.3], [EV.RUN+0.2, LN.t09[0]+0.1], [EV.OUT+0.2, EV.OUT+1.4]];
UPD.push(t=>{ const c=camAt(t), c2=camAt(t+0.05);
  const sp = inFB(t)===inFB(t+0.05) ? Math.hypot(c2[1]-c[1], c2[3]-c[3])/0.05 : 0; const amp = clamp01(sp/1.6)*1.25;
  const fbk = inFB(t) ? 0.25 : 1;
  const tense = 0.8; const breathe = Math.sin(t*5.0)*0.009*fbk;
  const land = (t>T_FLOOR-0.05 && t<T_FLOOR+0.35) ? -Math.sin((t-T_FLOOR+0.05)/0.4*R)*0.12 : 0;
  camera.position.set(c[1] + hh(t,1)*0.006*fbk, c[2] + hh(t,2)*0.005*fbk + Math.sin(t*10.5)*0.03*amp + breathe + land, c[3]);
  camera.rotation.set(c[5] + (hh(t,4)*(0.008+0.006*tense) + Math.sin(t*10.5+1.2)*0.012*amp)*fbk, c[4] + hh(t,3)*(0.008+0.006*tense)*fbk, c[6] + hh(t,5)*0.006*fbk + Math.sin(t*5.25)*0.016*amp);
  camera.fov=c[7]; camera.updateProjectionMatrix();
  // flashback look: warm sepia, soft vignette (CSS on the canvas, captured by the screenshot)
  renderer.domElement.style.filter = inFB(t) ? 'sepia(0.55) saturate(0.8) contrast(1.05) brightness(1.05)' : 'none';
  fbVig.style.opacity = inFB(t) ? 1 : 0; });
const fbVig = document.createElement('div'); fbVig.style.cssText='position:absolute;inset:0;pointer-events:none;background:radial-gradient(ellipse at center, rgba(0,0,0,0) 55%, rgba(30,18,8,.55) 100%);opacity:0;z-index:2';
document.getElementById('wrap').appendChild(fbVig);
const fbTag = document.createElement('div'); fbTag.textContent='3 STUNDEN VORHER'; fbTag.style.cssText='position:absolute;left:60px;top:250px;font:800 44px Inter;color:#fff6e0;letter-spacing:3px;text-shadow:0 3px 12px rgba(0,0,0,.6);opacity:0;z-index:3';
document.getElementById('wrap').appendChild(fbTag);
UPD.push(t=>{ fbTag.style.opacity = inFB(t) ? 1 : 0; });

// ================= LIGHT =================
HEMI.color.set('#5a7a9a'); HEMI.groundColor.set('#3a2c24'); scene.environmentIntensity = 0.08;
sun.color.set('#8fb0ff'); sun.shadow.mapSize.set(2048,2048);
const greenPL=[]; for (const [x,y,z] of [[0,3.2,-13.2],[-14,3.0,-9.0],[-8,3.0,2.0]]){ const L=new THREE.PointLight('#3dff8a',2.6,9,1.6); L.position.set(x,y,z); world.add(L); greenPL.push(L); }
streetPL.forEach(L=>L.userData.i=L.intensity);
const fbPL=[]; for (const [x,z] of [[9.0,-1.5],[11.5,-3.5],[7.0,-4.5]]){ const L=new THREE.PointLight('#ffdcae',0,12,1.5); L.position.set(x,F2+3.2,z); world.add(L); fbPL.push(L); }
const winPL2 = new THREE.PointLight('#ffd7a0',2.6,6,1.6); winPL2.position.set(8.5,3.4,Z0+1.4); world.add(winPL2);
UPD.push(t=>{ const fb = inFB(t); const outside = t > EV.DOOR-0.2;
  const cx=camera.position.x, cz=camera.position.z;
  sun.target.position.set(cx, fb?F2:0, cz); sun.position.set(cx+3, (fb?F2:0)+10, cz-6);
  sun.intensity = fb ? (t<FB1[1] ? 4.2 : 1.2) : 0.45; sun.color.set(fb?'#fff1dc':'#8fb0ff');
  HEMI.intensity = fb ? 0.95 : 0.2; HEMI.color.set(fb?'#ffe7c8':'#5a7a9a'); scene.environmentIntensity = fb ? 0.32 : 0.08;
  ceilLamp.emissiveIntensity = fb ? 1.2 : 0.0; fbPL.forEach(L=>L.intensity = fb ? 6 : 0);
  lagerLamp.intensity = 0; carL.userData.light.intensity = 0; carG.userData.light.intensity = 0;
  winPL.forEach(L=>L.intensity = fb ? 0 : 3.0); winPL2.intensity = fb ? 0 : 2.6;
  streetPL.forEach(L=>L.intensity = fb ? 0 : L.userData.i); greenPL.forEach(L=>L.intensity = fb ? 0 : 2.6);
  K3.blueOn = fb ? 0 : 1; });

// ---------- doors ----------
UPD.push(t=>{ K3.staffDoor.rotation.y = 1.5*ease((t-(EV.RUN+4.3))/0.3);
  K3.thumb.rotation.x = R/2*ease((t-T_DOORK)/0.35);
  const o = clamp01((t-EV.DOOR)/0.35); K3.sideDoor.rotation.y = -1.75*(1-Math.pow(1-o,3)) + (o>=1 ? 0.05*Math.sin((t-EV.DOOR-0.35)*14)*Math.exp(-(t-EV.DOOR-0.35)*5) : 0); });
// ---------- torch glare when Roth points it at Ben ----------
const glare = document.createElement('div'); glare.style.cssText='position:absolute;width:900px;height:900px;margin:-450px 0 0 -450px;border-radius:50%;pointer-events:none;z-index:2;background:radial-gradient(circle, rgba(255,250,235,.95) 0%, rgba(255,240,210,.55) 12%, rgba(255,230,190,.18) 32%, rgba(255,230,190,0) 60%);opacity:0';
document.getElementById('wrap').appendChild(glare);
UPD.push(t=>{ const torch = win(t, EV.ROTH, LN.t08[0]+1.0, 0.35); if (torch<0.01 || inFB(t)){ glare.style.opacity=0; return; }
  const v = new THREE.Vector3(); flash.userData.lens.getWorldPosition(v); const d = v.clone().sub(camera.position); const fwd = new THREE.Vector3(0,0,-1).applyQuaternion(camera.quaternion);
  if (d.dot(fwd) <= 0){ glare.style.opacity=0; return; } v.project(camera);
  glare.style.left = ((v.x*0.5+0.5)*1080).toFixed(1)+'px'; glare.style.top = ((-v.y*0.5+0.5)*1920).toFixed(1)+'px'; glare.style.opacity = (1.0*torch*(0.92+0.08*Math.sin(t*37))).toFixed(3); });
UPD.push(t=>{ const c=window.__CAM; if (!c) return; camera.position.set(c[0],c[1],c[2]); camera.rotation.set(c[4],c[3],0); camera.fov=c[5]; camera.updateProjectionMatrix(); });
tram.visible = false; UPD.push(t=>{ tram.visible=false; });
