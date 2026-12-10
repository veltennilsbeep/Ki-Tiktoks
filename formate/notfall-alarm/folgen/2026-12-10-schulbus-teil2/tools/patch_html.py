import sys
p=sys.argv[1]; s=open(p).read()
s=s.replace(".sub.kas{color:#ffb08a}", ".sub.kas{color:#ffb08a}\n.sub.mia{color:#9ff0d0}\n.sub.drv{color:#ff8f8f}\n.sub.kow{color:#ffab5e}\n.sub.bak{color:#d4b8ff}")
s=s.replace('<div style="margin-left:auto;font-weight:700">08:28</div>','<div style="margin-left:auto;font-weight:700">07:48</div>')
s=s.replace('<div class="a">Dr. Hartmann</div><div class="b">mitfahren zum Bahnhof</div>','<div class="a">Mia</div><div class="b">mit ihr durch die Gärten</div>')
s=s.replace('<div class="a">Der Nachricht</div><div class="b">an der Ampel rausspringen</div>','<div class="a">Der Nachricht</div><div class="b">allein weiterlaufen</div>')
s=s.replace('DIE ARZTPRAXIS · TEIL 3','DER SCHULBUS · TEIL 2')
s=s.replace('HA·DR 112','LI·HK 707')
open(p,'w').write(s)
# subtle word pop (CLAUDE.md 09.12.): s = 1 - 0.16 e^-13u cos 17u, rot = 1.0° e^-11u sin 19u, alpha = min(1, u/0.07)
s=open(p).read()
old="if (W){ const u=clamp01((t-W[0])/0.12), sc=0.9+0.1*easeOutBack(u); const sp=sub.firstChild; sp.style.transform=`scale(${sc}) translateY(${(1-u)*8}px)`; sp.style.opacity=(0.35+0.65*u).toFixed(3); }"
new="if (W){ const u=Math.max(0,t-W[0]), sc=1-0.16*Math.exp(-13*u)*Math.cos(17*u), rot=1.0*Math.exp(-11*u)*Math.sin(19*u); const sp=sub.firstChild; sp.style.transform=`scale(${sc.toFixed(4)}) rotate(${rot.toFixed(3)}deg)`; sp.style.opacity=Math.min(1,u/0.07).toFixed(3); }"
assert old in s, 'subtitle anim not found'
s=s.replace(old,new); open(p,'w').write(s)
# Teil 2 = Schluss der Geschichte (Nils 10.12.): no A/B card, instead a small "ENDE" chip during the last sentence
s=open(p).read()
old="const kt = easeOutBack((t-EV.CARD)/0.35); tk.style.opacity = t<EV.CARD?0:1; tk.style.transform = `scale(${0.6+0.4*kt}) rotate(-1deg)`;"
new=("tk.style.opacity = 0; const T_END = LN.cta[0] - 0.1; const ke = easeOutBack((t-T_END)/0.4);"
     " endchip.style.opacity = t<T_END?0:Math.min(1,(t-T_END)/0.15).toFixed(3); endchip.style.transform = `translateX(-50%) scale(${(0.7+0.3*ke).toFixed(4)}) rotate(-1deg)`;")
assert old in s, 'card line not found'
s=s.replace(old,new)
old2="const WORDS = [];"
new2=("const endchip = add(`<div style=\"position:absolute;left:50%;top:230px;transform:translateX(-50%);background:#fff;color:#1b1b22;border-radius:22px;padding:18px 36px;font:900 46px 'Inter Display',Inter,sans-serif;letter-spacing:2px;box-shadow:0 10px 30px rgba(0,0,0,.35);border-bottom:6px solid #ff7a1a;white-space:nowrap;opacity:0\">DER SCHULBUS · <span style=\"color:#ff7a1a\">ENDE</span><div style=\"font:800 30px Inter,sans-serif;letter-spacing:1px;color:#55555d;text-align:center;margin-top:6px\">Kommentieren · Folgen ▼</div></div>`);\n"
      "const WORDS = [];")
assert s.count(old2)==1; s=s.replace(old2,new2)
open(p,'w').write(s)
