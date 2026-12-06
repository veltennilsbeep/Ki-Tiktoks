await document.fonts.ready;
const wrap = document.getElementById('wrap');
function add(html){ const d=document.createElement('div'); d.innerHTML=html; const e=d.firstElementChild; wrap.appendChild(e); return e; }
const OV = [];
const n = add(`<div class="notif"><div class="hd"><div class="ic">!</div>UNBEKANNTE NUMMER<div class="t"></div></div><div class="bd"><div class="rule">REGEL <div class="n"></div></div><div class="tx"></div></div></div>`);
const sub = add(`<div class="sub"></div>`);
const tk = add(`<div class="ticket"><div class="s">PRAXIS DR. HARTMANN</div><div class="m">Termin 08:15 Uhr · Zimmer 3</div><hr>
  <div class="q">WEM<br>VERTRAUST<br>DU?</div><hr>
  <div class="opt"><div class="box"></div><div><div class="o1">MIT IHR ZURÜCK</div><div class="o2">– sie ist die Ärztin vom Foto</div></div></div>
  <div class="opt"><div class="box"></div><div><div class="o1">RUNTERRENNEN</div><div class="o2">– Regel 5 befolgen</div></div></div><hr>
  <div class="cm">TEIL 2 – DU ENTSCHEIDEST.</div><div class="m">Schreib's in die Kommentare ▼</div><div class="bar"></div><div class="m">DIE ARZTPRAXIS · TEIL 1</div></div>`);
let lastRule = -1;
OV.push(t=>{
  let cur=null; for (const r of RULES) if (t>=r[0] && t<r[0]+3.4) cur=r;
  if (cur){ if (lastRule!==cur[1]){ n.querySelector('.n').textContent=cur[1]; n.querySelector('.tx').innerHTML=cur[2]; n.querySelector('.t').textContent=cur[3]; lastRule=cur[1]; }
    const k = easeOutBack((t-cur[0])/0.35), out = ease((t-(cur[0]+3.05))/0.35);
    n.style.opacity=1; n.style.transform=`translateY(${-out*620}px) scale(${0.6+0.4*k}) rotate(-1deg)`; } else n.style.opacity=0;
  const L = LINES.find(l=>t>=l[1] && t<l[2]+0.25); sub.innerHTML = L ? L[3] : ''; sub.classList.toggle('me', !!(L && L[0]==='me')); sub.classList.toggle('think', !!(L && L[0]==='think'));
  const kt = easeOutBack((t-95.2)/0.55); tk.style.opacity = t<95.2?0:1; tk.style.transform = `translateY(${(1-kt)*1500}px) rotate(${1.5+(1-kt)*8}deg)`;
});
window.setT = (t)=>{ for (const f of UPD) f(t); for (const f of OV) f(t); render(); return true; };
window.DUR = DUR;
setT(parseFloat(P.get('t')||'0'));
window.__done = true;
</script></body></html>
