# Kaufhaus Teil 3 timeline: python3 build.py -> ../code/data.js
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
 ('w04','santa','Die Kette, Ben. Jetzt!','Die <b>Kette,</b> Ben. <i>Jetzt!</i>',0.12),
 ('JUMP',None,None,None,0.1),
 ('b02','me','Nein! Ihr Ausweis ist aus der Spielzeugabteilung!','<b>Nein!</b> Ihr <i>Ausweis</i> ist aus der <b>Spielzeugabteilung!</b>',0.55),
 ('ROTH',None,None,None,0.5),
 ('r08','roth','Hier kommst du nicht raus, Ben. Alle Türen sind zu. Gib uns die Kette, und keiner erfährt was.','Hier kommst du nicht <b>raus,</b> Ben. Alle <i>Türen</i> sind zu. Gib uns die <b>Kette,</b> und keiner erfährt <i>was.</i>',0.7),
 ('t08','think','Ich bin nachts im Kaufhaus eingesperrt! Mit einer gestohlenen Kette in der Tüte. Und die zwei wollen sie zurück!','Ich bin nachts im <b>Kaufhaus</b> <i>eingesperrt!</i> Mit einer <b>gestohlenen</b> <b>Kette</b> in der Tüte. Und die zwei wollen sie <i>zurück!</i>',0.25),
 ('R8',None,None,None,0.2),
 ('r8','read','Regel 8: Seitentür hinter der Parfümerie. Ich mach dir auf.',None,0.38),
 ('RUN',None,None,None,0.1),
 ('t09','think','Ich mach dir auf? Wer ist noch hier drin?!','Ich mach dir <b>auf?</b> Wer ist noch <i>hier</i> <i>drin?!</i>',6.0),
 ('DOOR',None,None,None,0.25),
 ('y01','yil','Schnell, Junge! Raus hier, die Polizei ist da!','<b>Schnell,</b> Junge! Raus hier, die <b>Polizei</b> ist <i>da!</i>',0.35),
 ('OUT',None,None,None,0.15),
 ('w05','santa','Lasst mich! Ich bin selbst Polizist!','<b>Lasst</b> <b>mich!</b> Ich bin selbst <i>Polizist!</i>',2.6),
 ('BADGE',None,None,None,0.15),
 ('t10','think','Die Nachrichten kamen von Frau Yilmaz, der Putzfrau! Sie hat gesehen, wie Frau Roth mir die Kette in die Tüte steckt, und meine Nummer stand auf dem Bon. Niemand achtet auf die Putzfrau. Aber sie sieht alles.','Die <b>Nachrichten</b> kamen von <b>Frau</b> <b>Yilmaz,</b> der <i>Putzfrau!</i> Sie hat gesehen, wie Frau Roth mir die <b>Kette</b> in die Tüte steckt, und meine <b>Nummer</b> stand auf dem <i>Bon.</i> Niemand achtet auf die Putzfrau. Aber sie sieht <b>alles.</b>',2.8),
 ('CARD',None,None,None,0.35),
 ('fin3','me','Hättest du der Nachricht vertraut? Schreib es in die Kommentare und folge für die nächste Geschichte!','Hättest du der <b>Nachricht</b> <i>vertraut?</i> Schreib es in die <b>Kommentare</b> und <b>folge</b> für die nächste Geschichte!',0.35),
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
