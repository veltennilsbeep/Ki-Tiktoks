import subprocess, numpy as np, sys, json
def env(path):
    a=subprocess.run(['ffmpeg','-v','error','-i',path,'-ac','1','-ar','16000','-f','f32le','-'],capture_output=True).stdout
    x=np.frombuffer(a,np.float32); e=np.array([np.sqrt(np.mean(x[i:i+320]**2)+1e-12) for i in range(0,len(x)-320,160)])
    return 20*np.log10(e)
def bounds(path):
    db=env(path); thr=db.max()-35; on=np.where(db>thr)[0]
    return on[0]/100, on[-1]/100, len(db)/100
def onsets(path):
    db=env(path); thr=db.max()-30; on=db>thr; res=[]; last_off=-99
    for i in range(1,len(on)):
        if on[i] and not on[i-1] and (i-last_off)>=4: res.append(i/100)
        if on[i-1] and not on[i]: last_off=i
    if on[0]: res.insert(0,0.0)
    return res
if __name__=='__main__':
    for p in sys.argv[1:]:
        s,e,d=bounds(p); print(p.split('/')[-1], 'start',s,'end',e,'dur',round(d,2),'onsets',onsets(p))
