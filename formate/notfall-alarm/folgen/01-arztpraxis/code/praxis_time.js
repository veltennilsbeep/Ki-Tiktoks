// ================= TIMELINE =================
let fp; const UPD = []; const DUR = 99.0;
const ease = x=> x<0?0:x>1?1:x*x*(3-2*x);
const easeOutBack = x=>{ x=Math.min(Math.max(x,0),1); const c1=1.70158,c3=c1+1; return 1+c3*Math.pow(x-1,3)+c1*Math.pow(x-1,2); };
const clamp01 = x=> Math.min(Math.max(x,0),1);
const hh = (t,k)=> Math.sin(t*1.7+k)*0.6+Math.sin(t*3.1+k*2.3)*0.3+Math.sin(t*7.3+k*0.7)*0.1;
const lerp=(a,b,u)=>a+(b-a)*u;
function win(t,a,b,r=0.35){ return Math.min(ease((t-a)/r), 1-ease((t-(b-r))/r)); }   // 0..1 window with soft edges

// ---------- dialogue + rules ----------
const LINES = [
  ['think', 1.9, 4.3, 'Was? Wer schreibt mir das?'],
  ['recep', 4.6, 6.8, 'Ben? <b>Zimmer 3</b>, bitte.'],
  ['lea',   8.2,10.4, 'Hä? Ich war vor dir dran.'],
  ['me',   11.6,14.3, 'Ich… muss noch kurz aufs Klo.'],
  ['recep',14.6,17.2, 'Beeil dich. <b>Dr. Hartmann</b> wartet.'],
  ['think',18.6,22.5, 'Moment. Das Foto da. Das ist <b>Dr. Hartmann</b>.'],
  ['me',   25.6,27.8, 'Das ist nicht <i>Dr. Hartmann</i>…'],
  ['think',32.6,35.3, 'Ganz ruhig. Nichts anmerken lassen.'],
  ['recep',36.9,38.4, 'Schon fertig?'],
  ['me',   38.6,39.6, 'Besetzt.'],
  ['lea',  45.0,47.1, 'Wer schreibt dir die <b>ganze Zeit</b>?'],
  ['me',   47.4,48.6, 'Keine Ahnung.'],
  ['think',55.6,58.5, 'Sie hat abgeschlossen. Wir sind <i>eingesperrt</i>.'],
  ['recep',59.0,61.7, 'Ben. Jetzt. <i>Zimmer 3.</i>'],
  ['think',62.9,65.3, '<b>Notausgang.</b> Hinter der Theke.'],
  ['recep',68.2,70.0, 'Praxis Dr. Hartmann?'],
  ['recep',71.0,71.7, '<i>HEY!</i>'],
  ['think',75.3,77.5, 'Geschafft. Und jetzt?'],
  ['doc',  82.5,86.3, 'Ben? Gott sei Dank. <b>ICH</b> hab dir die ganze Zeit geschrieben.'],
  ['doc',  86.8,89.4, 'Komm mit mir zurück. Die Polizei ist gleich da.'],
  ['think',91.0,94.1, 'Aber sie ist doch die <b>echte Ärztin</b>. Oder?'],
];
const RULES = [
  [1.0, 1, 'Wenn sie deinen Namen ruft: Geh <u>NICHT</u> in Zimmer 3.', '08:14'],
  [31.6,2, 'Lass dir <u>NICHTS</u> anmerken. Setz dich wieder hin.', '08:15'],
  [49.6,3, 'Sie hat gerade die Eingangstür abgeschlossen. Schau hin.', '08:16'],
  [62.0,4, 'Wenn das Telefon am Empfang klingelt: Notausgang hinter der Theke. <u>SOFORT.</u>', '08:16'],
  [89.6,5, 'Geh <u>NICHT</u> mit ihr zurück.', '08:17'],
];
const plain = h=>h.replace(/<[^>]+>/g,'');
function phoneTex(rule){ return canvasTex(360,760,(x,w,h)=>{
  const gr = x.createLinearGradient(0,0,0,760); gr.addColorStop(0,'#f6c89a'); gr.addColorStop(0.55,'#e88a5c'); gr.addColorStop(1,'#7c4d6e'); x.fillStyle=gr; x.fillRect(0,0,w,h);
  const tm = rule? rule[3] : '08:14';
  x.fillStyle='#fff'; x.font='600 20px Inter'; x.fillText(tm,24,36); x.fillText('▮▮▮ 64%',250,36);
  x.font='800 112px Inter Display'; x.textAlign='center'; x.fillText(tm,180,190); x.font='600 26px Inter'; x.fillText('Montag, 7. Dezember',180,232);
  x.textAlign='left';
  if (rule){ x.fillStyle='rgba(255,255,255,0.93)'; x.beginPath(); x.roundRect(18,290,324,190,22); x.fill();
    x.fillStyle='#ff7a1a'; x.beginPath(); x.arc(46,322,15,0,7); x.fill(); x.fillStyle='#fff'; x.font='800 18px Inter'; x.fillText('!',43,328);
    x.fillStyle='#555'; x.font='700 17px Inter'; x.fillText('UNBEKANNTE NUMMER · jetzt',70,328);
    x.fillStyle='#1b1b22'; x.font='900 30px Inter Display'; x.fillText('REGEL '+rule[1],34,372);
    x.font='600 20px Inter'; x.fillStyle='#333'; const words=plain(rule[2]).split(' '); let line='', y=404;
    for (const wd of words){ if (x.measureText(line+wd).width>290){ x.fillText(line,34,y); y+=26; line=''; } line+=wd+' '; } x.fillText(line,34,y); }
  x.fillStyle='rgba(255,255,255,.55)'; x.beginPath(); x.arc(180,660,34,0,7); x.fill(); x.fillStyle='#fff'; x.beginPath(); x.roundRect(120,735,120,8,4); x.fill(); }); }
const PHONE_TEX = [phoneTex(null), ...RULES.map(r=>phoneTex(r))];

// ---------- actors on paths ----------
function walkPose(p, ph, amt){ p.legs.forEach((L,i)=>{ const s=Math.sin(ph+i*Math.PI); L.th.rotation.x=s*0.45*amt; L.kn.rotation.x=Math.max(0,-s)*0.6*amt; });
  p.arms.forEach((A,i)=>{ A.up.rotation.set(-Math.sin(ph+i*Math.PI)*0.3*amt,0,(i?1:-1)*0.08); A.lo.rotation.set(-0.25*amt,0,0); }); return Math.abs(Math.sin(ph))*0.025*amt; }
function angLerp(a,b,u){ let d=((b-a+Math.PI)%(2*Math.PI)+2*Math.PI)%(2*Math.PI)-Math.PI; return a+d*u; }
function pathActor(p, keys, yFn=null, speed=1){
  UPD.push(t=>{ let i=0; while(i<keys.length-2 && t>keys[i+1][0]) i++; const A=keys[i], B=keys[i+1]||A;
    const u = clamp01((t-A[0])/Math.max(1e-3,(B[0]-A[0]))); const moving = (A[1]!==B[1]||A[2]!==B[2]) && t>A[0] && t<B[0];
    const x = lerp(A[1],B[1],moving?u:(t>=B[0]?1:0)), z = lerp(A[2],B[2],moving?u:(t>=B[0]?1:0));
    let r; if (moving){ r = Math.atan2(B[1]-A[1], B[2]-A[2]); } else { r = t>=B[0] ? B[3] : A[3]; }
    // smooth heading changes
    p._r = p._r===undefined ? r : angLerp(p._r, r, 0.22); if (p._lt===undefined || Math.abs(t-p._lt)>0.2) p._r = r; p._lt=t;
    p.g.rotation.y = p._r;
    const bob = walkPose(p, t*6.8*speed, moving?1:0);
    p.g.position.set(x, (yFn?yFn(x):0) + bob, z); p.moving = moving; });
}
function speakers(){ UPD.push(t=>{ for (const [who,a,b] of LINES){ } }); }
function mouthFor(p, name){ UPD.push(t=>{ let talking=false; for (const [who,a,b] of LINES){ if (who===name && t>a && t<b-0.1) talking=true; }
  if (p._mouthOverride){ const m=p._mouthOverride(t); if (m){ p.face.setMouth(m); return; } }
  p.face.setMouth(talking ? (Math.floor(t*11)%3===0?'closed':(Math.floor(t*11)%2?'talk':'open')) : (p._rest||'closed')); }); }
function blinks(p, period=3.7, off=0){ UPD.push(t=>{ const ph=((t+off)%period)/0.14; p.face.blink(ph<1?Math.sin(ph*Math.PI):0); }); }
const R = Math.PI;

// receptionist
pathActor(recep, [
  [0,1.2,-4.6,0],[2.4,1.2,-4.6,0],[4.0,1.2,-2.75,0],
  [16.6,1.2,-2.75,0],[17.4,0.3,-2.55,0.3],
  [24.5,0.3,-2.55,0.3],[25.5,1.2,-3.0,R],[26.0,1.2,-3.0,R],
  [35.3,1.2,-3.0,R],[36.0,0.8,-2.55,2.2],[39.0,0.8,-2.55,0.35],
  [45.0,0.8,-2.55,0.35],[47.5,-1.0,0.3,-1.2],[49.3,-2.65,1.5,-R/2],
  [56.0,-2.65,1.5,-R/2],[58.6,-0.15,1.55,0.46],
  [66.0,-0.15,1.55,0.46],[67.9,-1.3,-1.05,-R/2],
  [70.6,-1.3,-1.05,-R/2],[71.0,-1.3,-1.05,0.9],[99,-1.3,-1.05,0.9]
]);
mouthFor(recep,'recep'); blinks(recep,3.3,0.4);
UPD.push(t=>{ // special poses: lock door, phone call, angry
  const lock = win(t,52.4,55.4,0.4);
  if (lock>0){ recep.arms[1].up.rotation.set(-1.2*lock,0,0.1); recep.arms[1].lo.rotation.set(-0.4*lock,0,0); }
  const call = t>67.9 && t<71.2 ? ease((t-67.9)/0.4) : 0;
  if (call>0){ recep.arms[0].up.rotation.set(-0.35,0,-1.25*call-0.1); recep.arms[0].lo.rotation.set(-2.3*call,0,0); }
  window.__receiver.visible = !(t>68.0 && t<71.6);
  recep.face.brow(t>58.6 ? 0.38 : (t>36 && t<39 ? 0.2 : 0.02));
  recep.head.rotation.y = (t>65.5 && t<66.2) ? -0.6 : 0;
});
// receiver in her hand
{ const rc = mesh(cap(0.03,0.16),'#2d2e33'); rc.position.set(0,-0.08,0.04); recep.arms[0].lo.children.find(c=>c.isGroup).add(rc);
  UPD.push(t=>{ rc.visible = t>68.0 && t<71.6; }); }
// key: on the door until she locks it
UPD.push(t=>{ window.__key.rotation.z = t>53.2 ? Math.PI/2 : 0; window.__key.visible = t<54.4; });

// fake doctor
pathActor(fake, [[0,-1.0,-7.35,2.0],[54.9,-1.0,-7.35,2.0],[55.0,1.2,-4.6,0],[56.5,1.2,-4.6,0],[58.2,1.2,-2.5,0],[70.0,1.2,-2.5,0],[73.0,-0.6,-1.0,-1.2],[99,-0.6,-1.0,-1.2]]);
mouthFor(fake,'fake'); blinks(fake,4.1,1.0);
UPD.push(t=>{ if (t<55){ const g=Math.sin(t*3.2); // pulling gloves on
    fake.arms[0].up.rotation.set(-0.9,0,-0.25); fake.arms[0].lo.rotation.set(-1.0+0.15*g,0,0.6);
    fake.arms[1].up.rotation.set(-0.8+0.1*g,0,0.25); fake.arms[1].lo.rotation.set(-1.2,0,-0.6);
    fake.head.rotation.set(0.35 - (t>26.8?0.3*ease((t-26.8)/0.5):0), t>26.8? -0.75*ease((t-26.8)/0.5):0, 0); fake.face.look(t>26.8?-0.8:0, t>26.8?0:-0.6); } else { fake.head.rotation.set(0.1,0,0); fake.face.look(0,0); } });
// Lea
UPD.push(t=>{ const turn1 = win(t,7.9,10.6,0.3), turn2 = win(t,44.4,48.8,0.35), door = win(t,52.6,55.6,0.3), recepLook = win(t,58.6,62,0.4);
  lea.head.rotation.y = 0.9*Math.max(turn1,turn2) - 1.0*door + 0.5*recepLook; lea.head.rotation.x = 0.15*turn2;
  lea.g.position.x = 1.65 - 0.12*turn2; lea.g.rotation.z = -0.1*turn2;
  lea.face.brow(turn1>0.1 ? 0.3 : (turn2>0.1 ? -0.3 : 0)); lea.face.look(turn1+turn2>0.1? 0.7:0, -0.1); });
mouthFor(lea,'lea'); blinks(lea,3.1,0.2);
// mom & old man
UPD.push(t=>{ mom.head.rotation.set(0.35 - 0.35*win(t,70.5,80,0.4), 0.2*Math.sin(t*0.5), 0); old.head.rotation.set(0.3-0.3*win(t,58.8,75,0.5), -0.3*win(t,58.8,75,0.5), 0); });
blinks(mom,4.4,0.7); blinks(old,5.0,2.1);
// Dr. Hartmann (real?) comes up the stairs
pathActor(doc, [[0,-9.05,-0.7,R],[76.9,-9.05,-0.7,R],[78.3,-8.4,-2.35,R/2],[82.2,-5.6,-2.3,R/2],[82.7,-5.6,-2.3,1.21],[99,-5.6,-2.3,1.21]], x=>x<-8.0? -2.04 : stairY(x));
mouthFor(doc,'doc'); blinks(doc,3.6,0.5);
doc._mouthOverride = t=> t>93.0 ? 'smile' : null;
UPD.push(t=>{ const reach = t>86.0 ? ease((t-86.0)/0.5) : 0; const empty = win(t,88.8,93,0.4);
  if (t>82.3){ doc.arms[1].up.rotation.set(-0.95*reach -0.5*empty,0,0.15+0.25*empty); doc.arms[1].lo.rotation.set(-0.4*reach-0.3*empty,0,0);
    doc.arms[0].up.rotation.set(-0.5*empty,0,-0.15-0.25*empty); doc.arms[0].lo.rotation.set(-0.3*empty,0,0); }
  doc.face.brow(t>93 ? 0.05 : -0.3); doc.head.rotation.x = 0.05; });

// emergency door + room-3 door
UPD.push(t=>{ dEx.leaf.rotation.y = 1.5*ease((t-72.45)/0.4) * (1-ease((t-74.0)/0.7)); });

// ---------- player camera ----------
const Y_S=1.12, Y_U=1.62, TW=2*Math.PI;
const K = [
 // t,   x,    y,    z,    yaw,   pitch, roll, fov
 [0.0,  0.30, Y_S, 2.45, -0.05, -0.78, 0,   74],
 [3.4,  0.30, Y_S, 2.45, -0.05, -0.74, 0,   74],
 [4.2,  0.30, Y_S, 2.45, -0.17,  0.03, 0,   70],
 [7.0,  0.30, Y_S, 2.45, -0.17,  0.03, 0,   70],
 [7.6,  0.30, Y_S, 2.45, -1.52, -0.08, 0,   72],
 [10.2, 0.30, Y_S, 2.45, -1.52, -0.08, 0,   72],
 [10.8, 0.30, Y_S, 2.45, -0.17,  0.02, 0,   74],
 [11.3, 0.30, Y_S, 2.42, -0.17,  0.00, 0,   74],
 [12.3, 0.35, Y_U, 2.30, -0.16, -0.02, 0,   76],
 [16.6, 0.35, Y_U, 2.30, -0.16, -0.02, 0,   76],
 [17.2, 0.42, Y_U, 1.90, -0.15,  0.00, 0,   76],
 [18.4, 0.85, Y_U,-0.30,  0.40,  0.02, 0,   76],
 [19.4, 1.10, Y_U,-1.80,  0.30,  0.00, 0,   76],
 [20.2, 1.20, Y_U,-3.00,  0.00,  0.00, 0,   76],
 [22.2, 1.25, Y_U,-5.90,  0.00,  0.00, 0,   76],
 [23.2, 1.20, 1.60,-6.90, 0.60, -0.02, 0.02,74],
 [24.0, 0.98, 1.56,-7.38, 1.45, -0.08, 0.05,72],
 [27.8, 0.88, 1.55,-7.45, 1.50, -0.08, 0.05,66],
 [28.25,0.98, 1.58,-7.30, 3.18,  0.02, 0,   76],
 [30.8, 0.98, 1.58,-7.30, 3.18,  0.02, 0,   76],
 [31.2, 0.98, 1.58,-7.30, 3.20, -0.88, 0,   74],
 [34.4, 0.98, 1.58,-7.30, 3.20, -0.86, 0,   74],
 [35.0, 1.15, Y_U,-6.30, 3.14,  0.00, 0,   76],
 [37.0, 1.45, Y_U,-3.60, 2.70, -0.10, 0,   76],
 [37.6, 1.45, Y_U,-3.10, 2.50, -0.14, 0,   76],
 [38.6, 1.20, Y_U,-1.50, 2.95,  0.00, 0,   76],
 [40.2, 0.40, Y_U, 1.95, 2.95, -0.05, 0,   76],
 [41.4, 0.30, Y_U, 2.30, TW-0.17,-0.05,0,  76],
 [42.0, 0.30, Y_S, 2.45, TW-0.17, 0.02, 0,  74],
 [44.3, 0.30, Y_S, 2.45, TW-0.17, 0.02, 0,  72],
 [44.7, 0.30, Y_S, 2.45, TW-1.50,-0.07, 0,  72],
 [48.6, 0.30, Y_S, 2.45, TW-1.50,-0.07, 0,  72],
 [49.0, 0.30, Y_S, 2.45, TW-0.05,-0.76, 0,  74],
 [52.0, 0.30, Y_S, 2.45, TW-0.05,-0.74, 0,  74],
 [52.35,0.28, Y_S, 2.45, TW+1.27, 0.06, 0,  72],
 [55.6, 0.28, Y_S, 2.45, TW+1.27, 0.06, 0,  68],
 [56.1, 0.30, Y_S, 2.45, TW+0.45, 0.10, 0,  76],
 [58.8, 0.30, Y_S, 2.45, TW+0.25, 0.30, 0,  78],
 [61.2, 0.30, Y_S, 2.45, TW+0.25, 0.32, 0,  76],
 [61.6, 0.30, Y_S, 2.45, TW+0.08,-0.76, 0,  74],
 [65.2, 0.30, Y_S, 2.45, TW+0.08,-0.74, 0,  74],
 [65.6, 0.30, Y_S, 2.45, TW+0.52, 0.00, 0,  72],
 [69.2, 0.30, Y_S, 2.45, TW+0.52, 0.00, 0,  72],
 [69.7, 0.25, 1.55, 2.20, TW+0.55, 0.00, 0,  78],
 [70.4,-0.60, 1.55, 0.90, TW+0.55,-0.02, 0.03,80],
 [71.1,-1.30, 1.55,-0.35, TW+1.20,-0.02,-0.03,80],
 [71.7,-2.45, 1.55,-0.55, TW+0.40,-0.02, 0.03,80],
 [72.4,-2.05, 1.55,-1.75, TW+1.57,-0.04, 0,  80],
 [72.9,-2.80, 1.55,-1.80, TW+1.57,-0.05, 0,  80],
 [73.5,-3.65, 1.55,-1.65, TW+1.40,-0.12, 0,  78],
 [74.1,-3.75, 1.55,-1.60, TW-1.45,-0.02, 0,  76],
 [75.5,-3.75, 1.50,-1.60, TW+0.30,-0.28, 0,  76],
 [77.6,-3.75, 1.52,-1.60, TW+0.55,-0.12, 0,  74],
 [78.4,-3.75, 1.55,-1.60, TW+1.30,-0.50, 0,  76],
 [80.0,-3.75, 1.55,-1.60, TW+1.20,-0.34, 0,  74],
 [82.2,-3.75, 1.55,-1.60, TW+1.19,-0.24, 0,  72],
 [88.6,-3.75, 1.55,-1.60, TW+1.21,-0.25, 0,  70],
 [89.0,-3.75, 1.55,-1.60, TW+1.15,-0.85, 0,  74],
 [92.6,-3.75, 1.55,-1.60, TW+1.15,-0.83, 0,  74],
 [94.8,-3.75, 1.55,-1.60, TW+1.21,-0.24, 0,  64],
 [99.0,-3.75, 1.55,-1.60, TW+1.21,-0.23, 0,  62],
];
const sm = x=>x*x*(3-2*x);
function camAt(t){ let i=0; while(i<K.length-2 && t>K[i+1][0]) i++; const A=K[i],B=K[i+1]; const u=sm(clamp01((t-A[0])/(B[0]-A[0]))); return A.map((v,j)=> v+(B[j]-v)*u); }
camera.rotation.order='YXZ';
UPD.push(t=>{ const c=camAt(t), c2=camAt(t+0.05); const sp = Math.hypot(c2[1]-c[1], c2[3]-c[3])/0.05; const run = t>69.6 && t<73.6;
  const amp = clamp01(sp/1.3) * (run?1.8:1);
  const breathe = (t>73.6 && t<78) ? Math.sin(t*5.0)*0.012 : 0;
  camera.position.set(c[1] + hh(t,1)*0.006, c[2] + hh(t,2)*0.005 + Math.sin(t*(run?13:9.5))*0.022*amp + breathe, c[3]);
  camera.rotation.set(c[5] + hh(t,4)*0.008 + Math.sin(t*(run?13:9.5)+1.2)*0.01*amp, c[4] + hh(t,3)*0.008, c[6] + hh(t,5)*0.006 + Math.sin(t*(run?6.5:4.75))*0.012*amp);
  camera.fov=c[7]; camera.updateProjectionMatrix();
  myLegs.visible = c[2] < 1.25 && t<69.5; });

// ---------- phone hand ----------
fp = fpArm({phone:true}); camera.add(fp);
const READ = [[0,3.7],[31.0,34.7],[48.9,52.2],[61.5,65.3],[88.9,92.8]];
UPD.push(t=>{ let up=0; for (const [a,b] of READ) up=Math.max(up, win(t,a,b,0.4));
  fp.position.set(-0.02, -0.52 + up*0.40, -0.34); fp.rotation.set(0.28, 0.08, 0.04 + RULES.reduce((s,r)=> s + ((t>r[0]&&t<r[0]+0.35)? Math.sin(t*90)*0.03:0),0));
  let k=0; for (const r of RULES) if (t>=r[0]) k=r[1]; fp.userData.screen.material.map = PHONE_TEX[k]; fp.visible = up>0.01; });
