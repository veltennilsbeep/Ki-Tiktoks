# Schulbus Teil 2 timeline: python3 build.py -> ../code/data.js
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
 # v2 (Nils 10.12.): neue Hook - Kowalski am Auto, Dreh zum Bus, der Bus rast heran und bremst neben Ben; Zusammenfassung t01 raus
 # v3 (Nils 10.12. abends): mehr Kontext im Hook-Satz; Bus bleibt weiter weg und rollt noch, wenn Ben sich zu Kowalski umdreht
 ('k00b','kow','Ben, steig in mein Auto! Der Busfahrer, der dich entführen wollte, fährt direkt auf dich zu!','<b>Ben,</b> steig in mein <b>Auto!</b> Der <i>Busfahrer,</i> der dich <i>entführen</i> wollte, fährt direkt auf <i>dich</i> zu!',0.2),
 ('b01','me','Nein! Ich steig in kein Auto!','<i>Nein!</i> Ich steig in <b>kein Auto!</b>',0.35),
 ('R5',None,None,None,0.2),
 ('r5','read','Lauf in die Bäckerei. Sofort.',None,0.38),
 ('k02','kow','Ben, nicht! Da drin kann ich dich nicht beschützen!','Ben, <i>nicht!</i> Da drin kann ich dich nicht <b>beschützen!</b>',0.3),
 ('IN',None,None,None,0.5),
 ('bk01','bak','Schnell, hinter die Theke! Mir hat auch jemand geschrieben, dass du kommst.','<b>Schnell,</b> hinter die Theke! Mir hat <i>auch</i> jemand geschrieben, dass du kommst.',0.3),
 ('BUS',None,None,None,1.2),
 ('t02','think','Moment. Kowalski redet ganz ruhig mit dem Fahrer. Als würden die sich kennen.','<b>Moment.</b> Kowalski redet ganz <i>ruhig</i> mit dem Fahrer. Als würden die sich <i>kennen.</i>',2.2),
 ('bk02','bak','Jetzt zeigt er auf meinen Laden. Ab in die Backstube, los!','Jetzt zeigt er auf meinen <i>Laden.</i> Ab in die <b>Backstube,</b> los!',0.5),
 ('R6',None,None,None,1.3),
 ('r6','read','Versteck dich in der Backstube. Kein Laut.',None,0.38),
 ('BELL',None,None,None,0.2),
 ('drv01','drv','Ich such einen Jungen. Der ist hier reingerannt.','Ich such einen <b>Jungen.</b> Der ist hier <i>reingerannt.</i>',0.45),
 ('bk03','bak','Hier war keiner. Nur ich und die Brötchen.','Hier war <b>keiner.</b> Nur ich und die Brötchen.',0.25),
 ('drv02','drv','Dann schau ich mal hinten nach.','Dann schau ich mal <i>hinten</i> nach.',0.3),
 ('t03','think','Er kommt. Raus hier!','<i>Er kommt.</i> Raus hier!',0.15),
 ('OUT',None,None,None,0.6),
 ('m01','mia','Ben! Ich bin auch aus dem Bus raus! Kowalski und der Fahrer gehören zusammen!','<b>Ben!</b> Ich bin auch aus dem Bus raus! Kowalski und der Fahrer gehören <i>zusammen!</i>',1.4),
 ('m02','mia','Komm mit! Durch die Gärten kommen wir zur Schule!','<b>Komm mit!</b> Durch die Gärten kommen wir zur <b>Schule!</b>',0.2),
 ('R7',None,None,None,0.25),
 ('r7','read','Geh nicht mit Mia. Sie hat ihm verraten, wo du sitzt.',None,0.38),
 ('t04','think','Mia ist meine beste Freundin. Aber woher wusste der Fahrer, wie ich heiße?','Mia ist meine <b>beste Freundin.</b> Aber woher wusste der Fahrer, wie ich <i>heiße?</i>',0.25),
 ('R8',None,None,None,0.25),
 ('r8','read','Polizei. Wir sind da. Bleib, wo du bist.',None,0.38),
 # v2 (Nils 10.12.): Ende direkt nach der Festnahme kappen, dann Appell kommentieren + folgen (gilt für alle neuen Videos)
 ('t05k','think','Die Nachrichten kamen die ganze Zeit von der Polizei. Kowalski und der Fahrer wurden festgenommen.','Die <b>Nachrichten</b> kamen die ganze Zeit von der <b>Polizei.</b> Kowalski und der Fahrer wurden <i>festgenommen.</i>',0.35),
 ('cta','me','Hättest du den Nachrichten vertraut? Kommentier und folg für die nächste Geschichte!','Hättest du den <b>Nachrichten</b> vertraut? <b>Kommentier</b> und <b>folg</b> für die nächste Geschichte!',0.3),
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
