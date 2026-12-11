# Kaufhaus Teil 2 timeline: python3 build.py -> ../code/data.js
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
 ('r04','roth','Gib her, Ben! Sofort!','<b>Gib her,</b> Ben! <i>Sofort!</i>',0.1),
 ('b01','me','Nein! Sie haben mir die Kette reingesteckt!','<b>Nein!</b> Sie haben mir die <b>Kette</b> reingesteckt!',0.12),
 ('r05','roth','Dann sag ich der Polizei, du hast sie geklaut. Ein Junge, nachts im Kaufhaus, mit einer Kette für achtundvierzigtausend Euro. Wem glauben die wohl?','Dann sag ich der <b>Polizei,</b> du hast sie <i>geklaut.</i> Ein Junge, nachts im Kaufhaus, mit einer Kette für <i>48.000</i> <i>Euro.</i> Wem glauben die <b>wohl?</b>',0.2),
 ('BELL',None,None,None,0.15),
 ('r06','roth','Er ist im Lager!','Er ist im <i>Lager!</i>',0.35),
 ('R5',None,None,None,0.2),
 ('r5','read','Der Lastenaufzug ist offen. Fahr ins Erdgeschoss.',None,0.38),
 ('ELEV',None,None,None,0.1),
 ('t05','think','Wer hat den Aufzug für mich offen gelassen?','Wer hat den <b>Aufzug</b> für mich <i>offen</i> gelassen?',3.6),
 ('OPEN',None,None,None,0.6),
 ('t06','think','Der Ausgang ist zu. Und die Treppe kommt er gleich runter.','Der <b>Ausgang</b> ist <i>zu.</i> Und die Treppe kommt er gleich <b>runter.</b>',2.0),
 ('R6',None,None,None,0.3),
 ('r6','read','Geh ins Schaufenster. Stell dich zwischen die Puppen. Beweg dich nicht.',None,0.38),
 ('CURT',None,None,None,0.1),
 ('k01','kid','Mama, guck mal! Die Puppe hat geblinzelt!','<b>Mama,</b> guck mal! Die <b>Puppe</b> hat <i>geblinzelt!</i>',3.4),
 ('w02','santa','Wo ist der Junge?','Wo ist der <b>Junge?</b>',0.6),
 ('r07','roth','Irgendwo hier unten. Um Mitternacht kommt der Käufer. Bis dahin brauchen wir die Kette.','Irgendwo hier unten. Um <b>Mitternacht</b> kommt der <i>Käufer.</i> Bis dahin brauchen wir die <b>Kette.</b>',0.2),
 ('t07','think','Die zwei gehören zusammen. Sie steckt Kunden den Schmuck in die Tüte. Und er holt ihn sich draußen als Weihnachtsmann zurück.','Die zwei gehören <i>zusammen.</i> Sie steckt Kunden den <b>Schmuck</b> in die Tüte. Und er holt ihn sich draußen als <b>Weihnachtsmann</b> zurück.',0.3),
 ('k02','kid','Mama, da! Die Puppe lebt!','<b>Mama,</b> da! Die Puppe <i>lebt!</i>',0.35),
 ('TURN',None,None,None,0.1),
 ('w03','santa','Ganz ruhig, Ben. Ich bin Polizist. Ich spiel nur mit, um sie zu überführen. Gib mir die Kette.','Ganz ruhig, Ben. Ich bin <b>Polizist.</b> Ich spiel nur mit, um sie zu <b>überführen.</b> Gib mir die <i>Kette.</i>',1.0),
 ('R7',None,None,None,0.25),
 ('r7','read','Glaub ihm nicht. Der Ausweis ist aus der Spielzeugabteilung.',None,0.38),
 ('CARD',None,None,None,0.5),
 ('end2','read','Wem vertraust du? A: Dem Weihnachtsmann. B: Der Nachricht.',None,0.35),
 ('cta2','me','A oder B? Ab in die Kommentare. Und folg mir für das große Finale in Teil 3.','<b>A</b> oder <b>B?</b> Ab in die <b>Kommentare.</b> Und <b>folg</b> mir für das große <i>Finale</i> in Teil 3.',0.2),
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
