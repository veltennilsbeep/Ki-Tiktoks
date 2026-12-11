# Kaufhaus Teil 1 timeline: python3 build.py -> ../code/data.js
# Lines follow each other directly; word times = ElevenLabs word stamps snapped to audio dips (align.py).
import sys, json, os
HERE=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,HERE)
from align import align as align0
WJ=json.load(open(os.path.join(HERE,'../audio/words.json')))
V=os.path.join(HERE,'../audio/vo')
def align(path,txt):
    if not os.path.exists(path):
        n=len(txt.split()); d=0.3+0.37*n+0.25*sum(txt.count(c) for c in '.!?,'); return {'first':0.1,'end':0.1+d,'rel':[round(i*d/n,3) for i in range(n)],'est':True}
    key=path.split('vo_')[-1][:-4]; a0=align0(path,txt); n=len(txt.split()); ew=WJ[key][-n:]
    first=float(a0['first']); e0=ew[0][1]; rel=[]; mine=[float(r) for r in a0['rel']]
    for i,(w,st,en) in enumerate(ew):
        r=st-e0
        near=[m for m in mine if abs(m-r)<0.12]
        if i>0 and near: r=min(near,key=lambda m:abs(m-r))
        if i>0 and r<=rel[-1]+0.08: r=rel[-1]+0.1
        rel.append(round(r,3))
    return {'first':first,'end':a0['end'],'rel':rel}
L=[ # key, who, text (alignment), subtitle html (None = message read), gap before
 ('d01','ann','Liebe Kunden, unser Haus schließt in zwei Minuten.','Liebe Kunden, unser Haus <b>schließt</b> in zwei Minuten.',0.12),
 ('r01','roth','Hier, dein Geschenk für Mama. Und jetzt schnell zur Rolltreppe, wir schließen!','Hier, dein <b>Geschenk</b> für Mama. Und jetzt <b>schnell</b> zur <i>Rolltreppe,</i> wir schließen!',0.2),
 ('R1',None,None,None,0.15),
 ('r1','read','Fahr nicht die Rolltreppe runter. Unten wartet der Weihnachtsmann auf dich.',None,0.38),
 ('t01','think','Da unten steht er. Und er starrt genau zu mir hoch.','Da unten <b>steht er.</b> Und er starrt genau zu <i>mir</i> hoch.',1.0),
 ('r02','roth','Na los, Ben. Der beißt nicht, der verteilt nur Schokolade.','<b>Na los,</b> Ben. Der beißt nicht, der verteilt nur <b>Schokolade.</b>',0.2),
 ('SANTA',None,None,None,0.15),
 ('R2',None,None,None,1.6),
 ('r2','read','Er kommt hoch. Lauf in die Spielzeugabteilung. Jetzt!',None,0.38),
 ('RUN',None,None,None,0.1),
 ('w01','santa','Ben? Komm raus. Ich will nur in deine Tüte schauen.','<b>Ben?</b> Komm raus. Ich will nur in deine <i>Tüte</i> schauen.',4.0),
 ('t02','think','Woher kennt der meinen Namen? Und was will er mit meiner Tüte?','Woher kennt der meinen <i>Namen?</i> Und was will er mit meiner <b>Tüte?</b>',0.55),
 ('R3',None,None,None,0.2),
 ('r3','read','Hinter der Puppenwand ist eine Personaltür. Treppe runter ins Lager.',None,0.38),
 ('DOOR',None,None,None,0.1),
 ('t03','think','Okay. Was ist so wichtig an dieser Tüte?','<b>Okay.</b> Was ist so wichtig an dieser <b>Tüte?</b>',4.0),
 ('t04','think','Das ist nicht die Uhr für Mama. Das ist eine Diamantkette. Für achtundvierzigtausend Euro. Und der Weihnachtsmann will sie haben.','Das ist nicht die Uhr für Mama. Das ist eine <b>Diamantkette.</b> Für <i>48.000</i> <i>Euro.</i> Und der <b>Weihnachtsmann</b> will sie haben.',0.35),
 ('r03','roth','Ben! Da ist was verwechselt worden. Gib mir die Tüte, dann lass ich dich raus.','<i>Ben!</i> Da ist was <b>verwechselt</b> worden. Gib mir die <b>Tüte,</b> dann lass ich dich raus.',1.1),
 ('R4',None,None,None,0.2),
 ('r4','read','Gib ihr nichts. Sie hat die Kette in deine Tüte gesteckt.',None,0.38),
 ('CARD',None,None,None,0.5),
 ('end1','read','Wem vertraust du? A: Frau Roth. B: Der Nachricht.',None,0.35),
 ('cta1','me','Schreib A oder B in die Kommentare. Und folg mir, damit du Teil 2 nicht verpasst.','Schreib <b>A</b> oder <b>B</b> in die <b>Kommentare.</b> Und <b>folg</b> mir, damit du Teil 2 nicht verpasst.',0.2),
]
TEMPO={}
t=0.0; out={'lines':[],'events':{},'vo':{}}
for key,who,txt,html,gap in L:
    t+=gap
    if who is None:
        out['events'][key]=round(t,3); continue
    a=align(f'{V}/vo_{key}.mp3',txt); sp=TEMPO.get(who,1.0)
    rel=[round(float(r)/sp,3) for r in a['rel']]; dur=(float(a['end'])-float(a['first']))/sp
    start=round(t,3); place=round(t-float(a['first'])/sp,3)
    out['vo'][key]={'place':place,'tempo':sp,'start':start,'end':round(start+dur,3)}
    if html: out['lines'].append([who,start,round(start+dur,3),html,rel,key])
    else: out['events']['read_'+key]=[start,round(start+dur,3)]
    t=start+dur
out['DUR']=round(t+0.3,2)
for l in out['lines']: print(l[5],l[0],l[1],l[2],len(l[4]),len(l[3].split()))
print(out['events']); print('DUR',out['DUR'])
open(os.path.join(HERE,'../code/data.js'),'w').write('window.T2='+json.dumps(out,ensure_ascii=False)+';\n')
