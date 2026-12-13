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

