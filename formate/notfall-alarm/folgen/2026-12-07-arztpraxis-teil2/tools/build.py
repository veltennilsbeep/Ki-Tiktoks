import sys, json, subprocess
import os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from align import align as align0
WJ=json.load(open('/home/user/ki-tiktoks/formate/notfall-alarm/folgen/2026-12-07-arztpraxis-teil2/audio/words.json'))
def align(path,txt):
    key=path.split('vo_')[-1][:-4]; a0=align0(path,txt); n=len(txt.split()); ew=WJ[key][-n:]
    first=float(a0['first']); e0=ew[0][1]; rel=[]
    mine=[float(r) for r in a0['rel']]
    for i,(w,st,en) in enumerate(ew):
        r=st-e0
        near=[m for m in mine if abs(m-r)<0.12]
        if i>0 and near: r=min(near,key=lambda m:abs(m-r))
        if i>0 and r<=rel[-1]+0.08: r=rel[-1]+0.1
        rel.append(round(r,3))
    return {'first':first,'end':a0['end'],'rel':rel}
V='/home/user/ki-tiktoks/formate/notfall-alarm/folgen/2026-12-07-arztpraxis-teil2/audio/vo'
L=[ # key, who, text(for alignment), subtitle html (None = read message), gap before
 ('t01','think','Ihre Hände sind leer. Wer hat mir dann das geschickt?','Ihre Hände sind <b>leer</b>. Wer hat mir dann <i>das</i> geschickt?',0.25),
 ('R6',None,None,None,0.2),
 ('r6','read','Sie lügt. Lauf runter in den Hinterhof. Jetzt.',None,0.38),
 ('t02','think','Die Nummer hat mich aus der Praxis gerettet. Und die Ärztin sagt, das war sie.','Die Nummer hat mich aus der Praxis <b>gerettet</b>. Und die Ärztin sagt, das war <i>sie</i>.',0.25),
 ('m02','me','Wenn Sie mir geschrieben haben… dann schreiben Sie mir jetzt.','Wenn Sie mir geschrieben haben… dann schreiben Sie mir <b>jetzt</b>.',0.25),
 ('d03','doc','Okay. Schau her.','Okay. Schau her.',0.2),
 ('N',None,None,None,1.3),
 ('n1','read',"Ich bin's. Dr. Hartmann. Ich stehe direkt vor dir.",None,0.38),
 ('d05','doc','Glaubst du mir jetzt?','Glaubst du mir jetzt?',0.25),
 ('t04','think','Dieselbe Nummer. Sie war es wirklich.','<b>Dieselbe Nummer.</b> Sie war es wirklich.',0.25),
 ('m05','me','Und das Telefon am Empfang?','Und das <b>Telefon</b> am Empfang?',0.25),
 ('d06','doc','Das war ich. Damit du rauskommst. Ich hab alles über die Praxiskamera gesehen.','Das war <b>ich</b>. Damit du rauskommst. Ich hab alles über die <b>Praxiskamera</b> gesehen.',0.2),
 ('m07','me','Und wer ist der Mann in Zimmer drei?','Und wer ist der Mann in <i>Zimmer 3</i>?',0.25),
 ('d08','doc','Keine Ahnung. Aber er trägt meinen Kittel.','Keine Ahnung. Aber er trägt <i>meinen</i> Kittel.',0.2),
 ('t09','think','Aber wer hat dann Regel sechs geschickt?','Aber wer hat dann <b>Regel 6</b> geschickt?',0.3),
 ('d10','doc','Die Nummer gehört zur Praxis. Das ist unser Termin-System.','Die Nummer gehört zur <b>Praxis</b>. Das ist unser Termin-System.',0.2),
 ('t11','think','Dann kann die vom Empfang auch damit schreiben…','Dann kann die vom <i>Empfang</i> auch damit schreiben…',0.25),
 ('R7',None,None,None,0.9),
 ('r7','read','Unten wartet die Polizei. Geh nicht mit ihr rauf.',None,0.38),
 ('d12','doc','Das war ich nicht! Die wollen dich da runterlocken.','Das war ich <i>nicht</i>! Die wollen dich da <b>runterlocken</b>.',0.25),
 ('SLAM',None,None,None,0.15),
 ('t12','think','Unten. Die Tür zum Hinterhof.','Unten. Die Tür zum <b>Hinterhof</b>.',0.6),
 ('c13','cop','Polizei! Ben? Komm runter, du bist in Sicherheit!','<b>Polizei!</b> Ben? Komm runter, du bist in Sicherheit!',0.3),
 ('m13','me','Wer ist da?','Wer ist da?',0.25),
 ('c14','cop','Kommissar Brandt. Deine Ärztin hat uns angerufen.','Kommissar Brandt. Deine <b>Ärztin</b> hat uns <i>angerufen</i>.',0.25),
 ('d14','doc','Ich hab die Polizei noch gar nicht gerufen.','Ich hab die Polizei noch <i>gar nicht</i> gerufen.',0.25),
 ('t15','think','Aber eben hat sie gesagt, die Polizei ist gleich da. Wer lügt hier?','Aber eben hat sie gesagt, die Polizei ist <b>gleich da</b>. Wer <i>lügt</i> hier?',0.25),
 ('CARD',None,None,None,0.25),
 ('end','read','Wem vertraust du? Dr. Hartmann oder der Stimme unten?',None,0.35),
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
json.dump(out,open('/home/user/n2/timeline.json','w'),indent=0)
for l in out['lines']: print(l[0],l[1],l[2],len(l[4]),len(l[3].split()))
print(out['events']); print('DUR',out['DUR'])
open('/home/user/ki-tiktoks/formate/notfall-alarm/folgen/2026-12-07-arztpraxis-teil2/code/teil2_data.js','w').write('window.T2='+json.dumps(out,ensure_ascii=False)+';\n')
