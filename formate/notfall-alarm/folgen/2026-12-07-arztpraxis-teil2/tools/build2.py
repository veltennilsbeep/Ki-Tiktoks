import sys, json, subprocess
import os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from align import align as align0
WJ=json.load(open('/home/claude/ki-tiktoks/formate/notfall-alarm/folgen/2026-12-07-arztpraxis-teil2/audio/words2.json'))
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
V='/home/claude/ki-tiktoks/formate/notfall-alarm/folgen/2026-12-07-arztpraxis-teil2/audio/vo2'
L=[ # key, who, text(for alignment), subtitle html (None = read message), gap before
 ('m01','me','Frau Doktor Hartmann! Was ist hier los?!','Frau <b>Dr. Hartmann</b>! Was ist hier <i>los</i>?!',0.15),
 ('d01','doc','Ein Mann gibt sich in meiner Praxis als mich aus. Ich hab die Polizei gerufen.','Ein Mann gibt sich in meiner Praxis als <i>mich</i> aus. Ich hab die <b>Polizei</b> gerufen.',0.2),
 ('d02','doc','Komm mit runter zum Streifenwagen. Dann bist du in Sicherheit.','Komm mit runter zum <b>Streifenwagen</b>. Dann bist du in Sicherheit.',0.15),
 ('R6',None,None,None,0.2),
 ('r6','read','Vertrau ihr nicht. Lauf nach oben. Sofort.',None,0.38),
 ('t03','think','Die Nummer hat mich schon einmal gerettet.','Die Nummer hat mich schon einmal <b>gerettet</b>.',0.25),
 ('d04','doc','Ben! Bleib stehen! Oben ist abgeschlossen.','Ben! <i>Bleib stehen!</i> Oben ist <b>abgeschlossen</b>.',0.55),
 ('d05','doc','Und wenn du wegläufst, sag ich der Polizei, du gehörst zu ihm.','Und wenn du wegläufst, sag ich der Polizei, du <i>gehörst zu ihm</i>.',0.2),
 ('t06','think','Sie droht mir? Ich hab keine Wahl.','Sie <i>droht</i> mir? Ich hab keine <b>Wahl</b>.',0.25),
 ('DOWN',None,None,None,0.0),
 ('c07','cop','Steig ein, Junge. Wir fahren aufs Revier.','Steig ein, Junge. Wir fahren aufs <b>Revier</b>.',2.3),
 ('SEAT',None,None,None,0.25),
 ('t08','think','Ein echter Polizist. Endlich sicher.','Ein <b>echter Polizist</b>. Endlich sicher.',1.7),
 ('R7',None,None,None,0.3),
 ('r7','read','Er fährt nicht zur Wache. Schau auf die Schilder.',None,0.38),
 ('SIGN',None,None,None,0.2),
 ('m09','me','Die Wache ist doch links?!','Die Wache ist doch <b>links</b>?!',1.3),
 ('c10','cop','Abkürzung.','<i>Abkürzung.</i>',0.2),
 ('R8',None,None,None,0.5),
 ('r8','read','Gleich hält er an der Tankstelle. Wenn er aussteigt: Tür auf und lauf.',None,0.38),
 ('STOP',None,None,None,0.1),
 ('c11','cop','Ich muss tanken. Du bleibst sitzen.','Ich muss tanken. Du bleibst <b>sitzen</b>.',1.5),
 ('OUT',None,None,None,0.15),
 ('c12','cop','Ja. Ich hab den Jungen.','Ja. Ich hab den <i>Jungen</i>.',2.3),
 ('t13','think','Mit wem redet der? Und die Tür… ist nicht verriegelt.','Mit <i>wem</i> redet der? Und die Tür… ist nicht <b>verriegelt</b>.',0.3),
 ('CARD',None,None,None,0.25),
 ('end','read','Wem vertraust du? Dem Polizisten oder der Nachricht?',None,0.35),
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
json.dump(out,open('/tmp/n2/timeline.json','w'),indent=0)
for l in out['lines']: print(l[0],l[1],l[2],len(l[4]),len(l[3].split()))
print(out['events']); print('DUR',out['DUR'])
open('/home/claude/ki-tiktoks/formate/notfall-alarm/folgen/2026-12-07-arztpraxis-teil2/code/teil2_data.js','w').write('window.T2='+json.dumps(out,ensure_ascii=False)+';\n')
