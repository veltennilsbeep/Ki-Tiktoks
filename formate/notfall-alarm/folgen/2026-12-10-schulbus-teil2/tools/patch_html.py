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
