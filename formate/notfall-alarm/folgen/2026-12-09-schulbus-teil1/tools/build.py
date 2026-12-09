# Schulbus Teil 1 timeline: python3 build.py -> ../code/data.js
# Lines follow each other directly; word times = ElevenLabs word stamps snapped to audio dips (align.py).
import sys, json, os
HERE=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,HERE)
from align import align as align0
WJ=json.load(open(os.path.join(HERE,'../audio/words.json')))
V=os.path.join(HERE,'../audio/vo')
def align(path,txt):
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
 ('l01','mia','Ben! Das ist nicht unser Busfahrer!','Ben! Das ist <i>nicht unser Busfahrer!</i>',0.2),
 ('f01','drv','Ben? Du steigst hier aus. Deine Mutter wartet draußen auf dich.','Ben? Du steigst <b>hier</b> aus. Deine <b>Mutter</b> wartet draußen auf dich.',0.25),
 ('R1',None,None,None,0.2),
 ('r1','read','Steig nicht aus. Egal, was er sagt.',None,0.38),
 ('b01','me','Äh, Moment! Mein Rucksack klemmt fest.','Äh, <b>Moment!</b> Mein Rucksack klemmt fest.',0.25),
 ('f02','drv','Dann beeil dich. Ich hab nicht ewig Zeit.','Dann <i>beeil dich.</i> Ich hab nicht ewig Zeit.',0.2),
 ('l02','mia','Unser Fahrer ist Herr Kowalski. Der hat einen Schnurrbart. Der da nicht.','Unser Fahrer ist <b>Herr Kowalski.</b> Der hat einen <b>Schnurrbart.</b> Der da <i>nicht.</i>',0.25),
 ('t01','think','Und an der Haltestelle wartet niemand. Mama ist um die Zeit auf der Arbeit.','Und an der Haltestelle wartet <i>niemand.</i> Mama ist um die Zeit auf der <b>Arbeit.</b>',0.2),
 ('R2',None,None,None,0.25),
 ('r2','read','Lass dir nichts anmerken. Setz dich ganz nach hinten.',None,0.38),
 ('MOVE',None,None,None,0.15),
 ('f03','drv','Hey! Ich hab gesagt, du steigst aus. Entweder du kommst freiwillig, oder ich hol dich.','<i>Hey!</i> Ich hab gesagt, du steigst aus. Entweder du kommst <b>freiwillig,</b> oder ich <i>hol dich.</i>',1.5),
 ('R3',None,None,None,0.2),
 ('r3','read','Roter Hebel am Notausstieg. Zieh. Jetzt.',None,0.38),
 ('LEVER',None,None,None,0.1),
 ('JUMP',None,None,None,1.45),
 ('f04','drv','Bleib sofort stehen!','<i>Bleib sofort stehen!</i>',0.75),
 ('t02','think','Weg hier. Nur weg. Bis zur Bäckerei.','Weg hier. Nur weg. Bis zur <b>Bäckerei.</b>',0.35),
 ('CAR',None,None,None,0.25),
 ('k01','kow',"Ben! Ich bin's, Herr Kowalski! Der Typ hat mich heute früh im Depot eingesperrt und meinen Bus geklaut!","Ben! Ich bin's, <b>Herr Kowalski!</b> Der Typ hat mich heute früh im Depot <i>eingesperrt</i> und meinen Bus <i>geklaut!</i>",0.45),
 ('k02','kow','Steig ein, schnell! Wir fahren hinterher und rufen die Polizei.','<b>Steig ein,</b> schnell! Wir fahren hinterher und rufen die <b>Polizei.</b>',0.2),
 ('t03','think','Schnurrbart. Das ist wirklich unser Fahrer.','<b>Schnurrbart.</b> Das ist wirklich unser Fahrer.',0.25),
 ('R4',None,None,None,0.25),
 ('r4','read','Steig in kein Auto. Auch nicht in seins.',None,0.38),
 ('k03','kow','Ben, worauf wartest du? Er dreht um!','Ben, worauf wartest du? <i>Er dreht um!</i>',0.25),
 ('t04','think','Er ist unser Fahrer. Aber die Nummer hatte bis jetzt immer recht.','Er ist unser <b>Fahrer.</b> Aber die Nummer hatte bis jetzt <i>immer recht.</i>',0.25),
 ('CARD',None,None,None,0.25),
 ('end','read','Wem vertraust du? Herrn Kowalski oder der Nachricht?',None,0.35),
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
