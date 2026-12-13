// ================= TIMELINE (Die Gondel, Teil 2: Notausgang -> Schneemobil -> Piste -> Pistenraupe -> Liftstation) =================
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
const PART = window.PART || 2;
const RULES = PART===2 ? [
  [EV.R5, 'REGEL 5', 'Fahr <u>NICHT</u> ins Tal. Unten wartet sein <u>Kumpel.</u>', '16:35', EV.read_r5[1]],
  [EV.R6, 'REGEL 6', 'Versteck dich in der <u>Liftstation.</u> Unter dem Pult.', '16:36', EV.read_r6[1]],
  [EV.R7, 'REGEL 7', 'Geh <u>NICHT</u> mit ihm. Wenn der Lift anläuft: Spring in den <u>Sessel.</u>', '16:38', EV.read_r7[1]],
] : [
  [EV.R8, 'REGEL 8', 'Halt durch. An der <u>Mittelstation</u> wartet die <u>Bergwacht.</u>', '16:41', EV.read_r8[1]],
];
const BATT = PART===2 ? '19%' : '4%';
const plain = h=>h.replace(/<[^>]+>/g,'');
function phoneTex(rule){ return canvasTex(360,760,(x,w,h)=>{
  const gr = x.createLinearGradient(0,0,0,760); gr.addColorStop(0,'#1d2b52'); gr.addColorStop(0.55,'#46407a'); gr.addColorStop(1,'#a8506a'); x.fillStyle=gr; x.fillRect(0,0,w,h);
  const tm = rule ? rule[3] : (PART===2?'16:34':'16:40');
  x.fillStyle='#fff'; x.font='600 20px Inter'; x.fillText(tm,24,36); x.fillStyle = PART===2?'#fff':'#ff5a4a'; x.fillText('▮ '+BATT,262,36); x.fillStyle='#fff';
  x.font='800 112px Inter Display'; x.textAlign='center'; x.fillText(tm,180,190); x.font='600 26px Inter'; x.fillText('Samstag, 13. Dezember',180,232);
  x.textAlign='left';
  if (rule){
  x.fillStyle='rgba(255,255,255,0.93)'; x.beginPath(); x.roundRect(18,290,324,190,22); x.fill();
  x.fillStyle='#ff7a1a'; x.beginPath(); x.arc(46,322,15,0,7); x.fill(); x.fillStyle='#fff'; x.font='800 18px Inter'; x.fillText('!',43,328);
  x.fillStyle='#555'; x.font='700 17px Inter'; x.fillText('UNBEKANNTE NUMMER · jetzt',70,328);
  x.fillStyle='#1b1b22'; x.font='900 30px Inter Display'; x.fillText(rule[1],34,372);
  x.font='600 20px Inter'; x.fillStyle='#333'; const words=plain(rule[2]).split(' '); let line='', y=404;
  for (const wd of words){ if (x.measureText(line+wd).width>290){ x.fillText(line,34,y); y+=26; line=''; } line+=wd+' '; } x.fillText(line,34,y); }
  if (PART===3){ x.fillStyle='rgba(255,60,50,.9)'; x.beginPath(); x.roundRect(60,560,240,44,14); x.fill(); x.fillStyle='#fff'; x.font='700 20px Inter'; x.textAlign='center'; x.fillText('Akku fast leer · 4 %',180,589); x.textAlign='left'; }
  x.fillStyle='rgba(255,255,255,.55)'; x.beginPath(); x.arc(180,660,34,0,7); x.fill(); x.fillStyle='#fff'; x.beginPath(); x.roundRect(120,735,120,8,4); x.fill(); }); }
const PHONE_TEX = [phoneTex(null), ...RULES.map(r=>phoneTex(r))];
