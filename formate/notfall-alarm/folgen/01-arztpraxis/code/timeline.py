# Shared timeline for Folge 1 v3: old scene time -> new (tighter) video time.
# Gaps between events are played faster; everything spoken runs at 1x.
import subprocess, numpy as np, json, os
A = '/home/user/ki-tiktoks/formate/notfall-alarm/folgen/01-arztpraxis/audio'
GAPS = [  # old start, old end, new duration
 (6.8,8.2,0.6),(10.4,11.6,0.45),(21.2,25.6,2.0),(27.8,31.6,1.0),(34.8,36.9,1.1),
 (39.6,45.0,1.85),(48.6,49.2,0.3),(52.7,55.6,1.5),(58.5,59.0,0.3),
 (66.35,68.2,1.0),(71.7,75.3,2.7),(77.5,82.5,0.6),(91.35,92.0,0.3)]
OLD_END = 99.95
def anchors():
    pts=[(0.0,0.0)]; n=0.0; o=0.0
    for a,b,d in GAPS:
        n += a-o; pts.append((a,n)); n += d; pts.append((b,n)); o=b
    n += OLD_END-o; pts.append((OLD_END,n)); return pts
P = anchors()
import math
def n2o(tn):
    for (a,na),(b,nb) in zip(P,P[1:]):
        if tn<=nb:
            d=nb-na; L=b-a
            if d<1e-9: return b
            if abs(L-d)<1e-9: return a+(tn-na)
            p=1+2*(L-d)/d; tau=tn-na
            return a+tau+(p-1)*(tau/2-d/(4*math.pi)*math.sin(2*math.pi*tau/d))
    return tn
def o2n(t):
    for (a,na),(b,nb) in zip(P,P[1:]):
        if t<=b:
            if abs((b-a)-(nb-na))<1e-9 or nb-na<1e-9: return na+min(t-a,nb-na)
            lo,hi=na,nb
            for _ in range(60):
                m=(lo+hi)/2
                if n2o(m)<t: lo=m
                else: hi=m
            return (lo+hi)/2
    return P[-1][1]+t-P[-1][0]
NEW_END = o2n(OLD_END)
# raw ElevenLabs word starts (file time) + line start (old time) + tempo
WORDS = {
 '00':(4.6,[.24,1.12,1.44,1.76],1),'01':(8.2,[.32,.8,1.0,1.24,1.48,1.64],1),'02':(11.6,[.24,1.08,1.4,1.6,1.84,2.04],1),
 '03':(14.6,[.08,.56,1.12,1.44,1.96],1),'m2':(17.3,[.16,1.2,1.44,1.84,2.64,2.8,2.92,3.2],1),'04':(25.6,[.08,.4,.64,1.0,1.44],1),
 '05':(36.9,[.24,.64],1),'06':(38.6,[.16],1),'07':(45.0,[.32,.64,1.04,1.2,1.36,1.68],1),'08':(47.4,[.72,1.12],1),
 'm4':(55.6,[.16,.4,.56,1.76,1.88,2.16],1),'09':(59.0,[.16,.96,1.84,2.16],1),'10':(68.2,[.081,.721,.961],1),'11':(71.0,[.16],1),
 'm6':(75.3,[.16,1.36,1.64],1),'12':(82.5,[.08,1.04,1.28,1.48,2.24,2.4,2.52,2.64,2.84,3.12,3.4],1.1),
 '13':(86.8,[.08,.24,.48,.6,1.36,1.52,2.0,2.16,2.52],1.1),'m7':(92.0,[.16,.4,.64,.8,1.0,1.2,1.6,2.64],1),
 'r1':(0.95,[.086],1),'r2':(31.95,[.16],1),'r3':(49.55,[.086],1),'r4':(62.15,[.089],1),'r5':(89.95,[.09],1),'end':(95.6,[.16],1)}
def onsets(key):
    a=subprocess.run(['ffmpeg','-v','error','-i',f'{A}/vo/vo_{key}.mp3','-ac','1','-ar','16000','-f','f32le','-'],capture_output=True).stdout
    x=np.frombuffer(a,np.float32); e=np.array([np.sqrt(np.mean(x[i:i+320]**2)+1e-12) for i in range(0,len(x)-320,160)])
    db=20*np.log10(e); thr=db.max()-32; on=db>thr; res=[]; last_off=-99
    for i in range(1,len(on)):
        if on[i] and not on[i-1] and (i-last_off)>=5: res.append(i/100)
        if on[i-1] and not on[i]: last_off=i
    if on[0]: res.insert(0,0.0)
    return res
def corrected(key):
    t0,ws,sp=WORDS[key]; ons=onsets(key); out=[]
    first = ons[0] if ons else ws[0]
    shift = first-ws[0]
    for i,w in enumerate(ws):
        c = first if i==0 else w+shift*0.5
        if i>0:
            near=[o for o in ons if abs(o-c)<0.15 and o>out[-1]+0.1]
            if near: c=min(near,key=lambda o:abs(o-c))
        if i>0 and c<=out[-1]+0.08: c=out[-1]+0.12
        out.append(c)
    return out
def build():
    res={}
    for k,(t0,ws,sp) in WORDS.items():
        c=corrected(k); first=c[0]
        res[k]={'old':t0,'new':round(o2n(t0),3),'place':round(o2n(t0)-first/sp,3),'rel':[round((w-first)/sp,3) for w in c]}
    return res
if __name__=='__main__':
    r=build(); json.dump({'anchors':P,'lines':r,'new_end':NEW_END},open('/home/user/notfall/audio/timeline.json','w'),indent=0)
    print('new end',round(NEW_END,2))
    for k,v in r.items(): print(k,v['old'],'->',v['new'],v['rel'])
