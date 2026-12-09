import sys
p=sys.argv[1]; s=open(p).read()
s=s.replace(".sub.kas{color:#ffb08a}", ".sub.kas{color:#ffb08a}\n.sub.mia{color:#9ff0d0}\n.sub.drv{color:#ff8f8f}\n.sub.kow{color:#ffab5e}")
s=s.replace('<div style="margin-left:auto;font-weight:700">08:28</div>','<div style="margin-left:auto;font-weight:700">07:44</div>')
s=s.replace('<div class="a">Dr. Hartmann</div><div class="b">mitfahren zum Bahnhof</div>','<div class="a">Herr Kowalski</div><div class="b">ins Auto steigen</div>')
s=s.replace('<div class="a">Der Nachricht</div><div class="b">an der Ampel rausspringen</div>','<div class="a">Der Nachricht</div><div class="b">zu Fuß weglaufen</div>')
s=s.replace('DIE ARZTPRAXIS · TEIL 3','DER SCHULBUS · TEIL 1')
s=s.replace('HA·DR 112','LI·HK 707')
open(p,'w').write(s)
