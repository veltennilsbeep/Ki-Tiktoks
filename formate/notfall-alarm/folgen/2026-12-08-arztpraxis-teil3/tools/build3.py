# Teil 3 timeline: python3 build3.py  -> ../code/teil3_data.js
# Lines follow each other directly (no time squeezing); word times = ElevenLabs word stamps snapped to audio dips (align.py).
import sys, json, os
HERE=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,HERE)
from align import align as align0
WJ=json.load(open(os.path.join(HERE,'../audio/words3.json')))
V=os.path.join(HERE,'../audio/vo3')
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
 ('m01','me','Ich bin aus dem Streifenwagen raus! Der Typ ist kein echter Polizist!','Ich bin aus dem <b>Streifenwagen</b> raus! Der Typ ist <i>kein echter Polizist!</i>',0.15),
 ('c01','cop','Bleib stehen, Junge!','<i>Bleib stehen</i>, Junge!',0.15),
 ('DOOR',None,None,None,0.3),
 ('k01','kas','Hey! Was ist denn mit dir los?','Hey! Was ist denn mit dir <b>los</b>?',0.55),
 ('m02','me','Der Mann da draußen hat mich aus einer Arztpraxis mitgenommen. Bitte rufen Sie die Polizei!','Der Mann da draußen hat mich aus einer <b>Arztpraxis</b> mitgenommen. Bitte rufen Sie die <i>Polizei!</i>',0.2),
 ('k02','kas','Okay. Duck dich hinter die Theke. Ich ruf an.','Okay. Duck dich hinter die <b>Theke</b>. Ich ruf an.',0.2),
 ('R9',None,None,None,0.25),
 ('r9','read','Bleib nicht im Laden. Hinten raus. Versteck dich in der Waschanlage.',None,0.38),
 ('t01','think','Die Nummer hatte bisher immer recht.','Die Nummer hatte bisher immer <b>recht</b>.',0.25),
 ('k03','kas','Hey! Wo willst du hin?!','Hey! Wo willst du <i>hin</i>?!',0.1),
 ('BACK',None,None,None,0.0),
 ('c02','cop','Ich weiß, dass du hier drin bist, Junge.','Ich weiß, dass du <i>hier drin</i> bist, Junge.',1.7),
 ('t02','think','Graue Hose. Braune Schuhe. Genau wie der falsche Arzt aus Zimmer drei. Das ist derselbe Mann!','<b>Graue Hose.</b> <b>Braune Schuhe.</b> Genau wie der falsche Arzt aus Zimmer 3. Das ist <i>derselbe Mann!</i>',0.25),
 ('c04','cop','Er ist in der Waschanlage. Ja, Frau Doktor. Sofort.','Er ist in der Waschanlage. Ja, <i>Frau Doktor</i>. Sofort.',0.3),
 ('WASH',None,None,None,0.2),
 ('d01','doc','Ben! Steig ein! Das ist nicht der Polizist, den ich gerufen hab!','Ben! <i>Steig ein!</i> Das ist nicht der Polizist, den ich gerufen hab!',2.4),
 ('c03','cop','Da bist du ja.','Da bist du <i>ja</i>.',0.2),
 ('SEAT',None,None,None,0.2),
 ('d02','doc','Ich bring dich zum Bahnhof. Da wartet deine Mutter auf dich.','Ich bring dich zum <b>Bahnhof</b>. Da wartet deine <b>Mutter</b> auf dich.',1.4),
 ('t04','think','Brandt hat am Telefon „Frau Doktor“ gesagt. Und eine Minute später taucht sie hier auf.','Brandt hat am Telefon <i>„Frau Doktor“</i> gesagt. Und eine Minute später taucht <b>sie</b> hier auf.',0.3),
 ('R10',None,None,None,0.3),
 ('r10','read','Deine Mutter ist nicht am Bahnhof. Spring raus, wenn sie an der Ampel hält.',None,0.38),
 ('d03','doc','Wer schreibt dir da? Gib mir mal dein Handy.','Wer schreibt dir da? Gib mir mal dein <i>Handy</i>.',0.3),
 ('t03','think','Sie hat mir gedroht. Aber gerade hat sie mich gerettet.','Sie hat mir <i>gedroht</i>. Aber gerade hat sie mich <b>gerettet</b>.',0.25),
 ('CARD',None,None,None,0.25),
 ('end','read','Wem vertraust du? Der Ärztin oder der Nachricht?',None,0.35),
]
TEMPO={'doc':1.1}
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
open(os.path.join(HERE,'../code/teil3_data.js'),'w').write('window.T2='+json.dumps(out,ensure_ascii=False)+';\n')
