// ================= TIMELINE (Das Hallenbad) =================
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
const PART = window.PART || 1;
const RULES = PART===1 ? [
  [EV.R1, 'REGEL 1', 'Geh <u>NICHT</u> ins Wasser. Der Bademeister ist <u>nicht</u> der Bademeister.', '19:52', EV.read_r1[1]],
  [EV.R2, 'REGEL 2', 'Er will dein <u>Handy.</u> Du hast ihn gefilmt, wie er den <u>Tresor</u> rausträgt.', '19:53', EV.read_r2[1]],
  [EV.R3, 'REGEL 3', 'Lauf zum <u>Sprungturm.</u> Hoch auf den Dreier!', '19:53', EV.read_r3[1]],
  [EV.R4, 'REGEL 4', 'Geh <u>NICHT</u> zu ihr. Sie gehört zu ihm. <u>Spring!</u>', '19:54', EV.read_r4[1]],
] : [
  [EV.R5, 'REGEL 5', 'Tür neben dem Turm. <u>Technikraum.</u> Code <u>1952.</u>', '19:56', EV.read_r5[1]],
];
const BATT = PART===1 ? '31%' : '29%';
const plain = h=>h.replace(/<[^>]+>/g,'');
function phoneTex(rule){ return canvasTex(360,760,(x,w,h)=>{
  const gr = x.createLinearGradient(0,0,0,760); gr.addColorStop(0,'#1d2b52'); gr.addColorStop(0.55,'#46407a'); gr.addColorStop(1,'#a8506a'); x.fillStyle=gr; x.fillRect(0,0,w,h);
  const tm = rule ? rule[3] : (PART===1?'19:52':'19:56');
  x.fillStyle='#fff'; x.font='600 20px Inter'; x.fillText(tm,24,36); x.fillStyle = '#fff'; x.fillText('▮ '+BATT,262,36); x.fillStyle='#fff';
  x.font='800 112px Inter Display'; x.textAlign='center'; x.fillText(tm,180,190); x.font='600 26px Inter'; x.fillText('Mittwoch, 16. Dezember',180,232);
  x.textAlign='left';
  if (rule){
  x.fillStyle='rgba(255,255,255,0.93)'; x.beginPath(); x.roundRect(18,290,324,190,22); x.fill();
  x.fillStyle='#ff7a1a'; x.beginPath(); x.arc(46,322,15,0,7); x.fill(); x.fillStyle='#fff'; x.font='800 18px Inter'; x.fillText('!',43,328);
  x.fillStyle='#555'; x.font='700 17px Inter'; x.fillText('UNBEKANNTE NUMMER · jetzt',70,328);
  x.fillStyle='#1b1b22'; x.font='900 30px Inter Display'; x.fillText(rule[1],34,372);
  x.font='600 20px Inter'; x.fillStyle='#333'; const words=plain(rule[2]).split(' '); let line='', y=404;
  for (const wd of words){ if (x.measureText(line+wd).width>290){ x.fillText(line,34,y); y+=26; line=''; } line+=wd+' '; } x.fillText(line,34,y); }
  if (false){ x.fillStyle='rgba(255,60,50,.9)'; x.beginPath(); x.roundRect(60,560,240,44,14); x.fill(); x.fillStyle='#fff'; x.font='700 20px Inter'; x.textAlign='center'; x.fillText('Akku fast leer · 4 %',180,589); x.textAlign='left'; }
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

const world = new THREE.Group(); scene.add(world);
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

