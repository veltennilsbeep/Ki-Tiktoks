# Die Gondel Teil 2 timeline: python3 build.py -> ../code/data.js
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
def T(k): return ' '.join(w[0] for w in WJ[k])
L=json.load(open(os.path.join(HERE,'lines.json')))
t=0.0; out={'lines':[],'events':{},'vo':{}}
for key,who,gap in L:
    t+=gap
    if who is None:
        out['events'][key]=round(t,3); continue
    txt=T(key); a=align(f'{V}/vo_{key}.mp3',txt)
    rel=[round(float(r),3) for r in a['rel']]; dur=(float(a['end'])-float(a['first']))
    start=round(t,3); place=round(t-float(a['first']),3)
    out['vo'][key]={'place':place,'tempo':1.0,'start':start,'end':round(start+dur,3)}
    if who!='read': out['lines'].append([who,start,round(start+dur,3),txt,rel,key])
    else: out['events']['read_'+key]=[start,round(start+dur,3)]
    t=start+dur
out['DUR']=round(t+0.3,2)
for l in out['lines']: print(l[5],l[0],l[1],l[2])
print(json.dumps(out['events'])); print('DUR',out['DUR'])
open(os.path.join(HERE,'../code/data.js'),'w').write('window.T2='+json.dumps(out,ensure_ascii=False)+';\n')
