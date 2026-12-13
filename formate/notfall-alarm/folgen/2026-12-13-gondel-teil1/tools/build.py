# Die Gondel Teil 1 timeline: python3 build.py -> ../code/data.js
# Lines follow each other directly; word times = ElevenLabs word stamps (tags removed) snapped to audio dips (align.py).
import sys, json, os
HERE=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,HERE)
from align import align as align0
WJ={k:v['words'] for k,v in json.load(open(os.path.join(HERE,'../audio/words.json'))).items()}
V=os.path.join(HERE,'../audio/vo')
def align(path,txt):
    key=path.split('vo_')[-1][:-4]; a0=align0(path,txt); n=len(txt.split()); ew=WJ[key][-n:]
    assert len(ew)==n,(key,len(ew),n)
    first=float(a0['first']); e0=ew[0][1]; rel=[]; mine=[float(r) for r in a0['rel']]
    for i,(w,st,en) in enumerate(ew):
        r=st-e0
        near=[m for m in mine if abs(m-r)<0.12]
        if i>0 and near: r=min(near,key=lambda m:abs(m-r))
        if i>0 and r<=rel[-1]+0.08: r=rel[-1]+0.1
        rel.append(round(r,3))
    return {'first':first,'end':a0['end'],'rel':rel}
L=[ # key, who, text (alignment), subtitle html (None = message read), gap before
 ('d02','ann','Letzte Talfahrt! Bitte jetzt einsteigen!','<b>Letzte</b> <b>Talfahrt!</b> Bitte jetzt <i>einsteigen!</i>',0.15),
 ('f01','toni','Ben! Rein da, schnell, sonst schlafen wir hier oben!','<b>Ben!</b> Rein da, <i>schnell,</i> sonst schlafen wir hier <b>oben!</b>',0.2),
 ('R1',None,None,None,0.2),
 ('r1','read','Regel 1: Steig nicht mit Toni in die Gondel. Das ist nicht Toni.',None,0.38),
 ('t01','think','Nicht Toni?! Ich kenn ihn erst seit heute Morgen. Mit Helm und Brille!','<b>Nicht</b> <b>Toni?!</b> Ich kenn ihn erst seit <i>heute</i> <i>Morgen.</i> Mit <b>Helm</b> und <b>Brille!</b>',0.3),
 ('f02','toni','Was ist los mit dir? Komm jetzt!','Was ist los mit dir? <b>Komm</b> <i>jetzt!</i>',0.35),
 ('DEPART',None,None,None,0.15),
 ('R2',None,None,None,2.6),
 ('r2','read','Regel 2: Lauf in die Hütte. Er kommt zurück!',None,0.38),
 ('RUNH',None,None,None,0.1),
 ('w01','wirt','Wir haben zu, Junge! Die letzte Gondel ist weg!','Wir haben <b>zu,</b> Junge! Die letzte <i>Gondel</i> ist <b>weg!</b>',3.8),
 ('R3',None,None,None,0.25),
 ('r3','read','Regel 3: Versteck dich im Skiraum. Sofort!',None,0.38),
 ('RUNS',None,None,None,0.1),
 ('STOMP',None,None,None,2.8),
 ('f03','toni','Der Junge ist weg. Nein, sein Vater zahlt erst, wenn wir ihn haben.','Der Junge ist <b>weg.</b> Nein, sein <b>Vater</b> <i>zahlt</i> erst, wenn wir ihn <b>haben.</b>',1.7),
 ('t02','think','Die wollen Geld von Papa. Für mich!','Die wollen <i>Geld</i> von <b>Papa.</b> Für <b>mich!</b>',0.3),
 ('w02','wirt','Da bist du ja! Ich hab deinen Skilehrer gerufen, der bringt dich runter.','Da bist du <b>ja!</b> Ich hab deinen <b>Skilehrer</b> gerufen, der bringt dich <i>runter.</i>',0.6),
 ('R4',None,None,None,0.25),
 ('r4','read','Regel 4: Geh nicht mit ihr! Notausgang hinten links, da steht ein Schneemobil.',None,0.38),
 ('CARD',None,None,None,0.45),
 ('fin1','me','Vertraust du der Wirtin oder der Nachricht? Schreib es in die Kommentare und folge für den nächsten Teil!','Vertraust du der <b>Wirtin</b> oder der <b>Nachricht?</b> Schreib es in die <b>Kommentare</b> und <b>folge</b> für den nächsten Teil!',0.35),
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
