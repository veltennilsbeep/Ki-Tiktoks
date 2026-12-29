# Flacker-Check: Pixel, die an derselben Stelle mehrfach hin- und herspringen (an, aus, an), während die Nachbarbilder übereinstimmen
import subprocess, sys, numpy as np
v=sys.argv[1]; W,H=270,480
raw=subprocess.run(['ffmpeg','-loglevel','error','-i',v,'-vf',f'scale={W}:{H}','-f','rawvideo','-pix_fmt','gray','-'],capture_output=True,check=True).stdout
F=np.frombuffer(raw,np.uint8).reshape(-1,H,W).astype(np.int16)
mask=np.ones((H,W),bool); mask[int(H*0.62):int(H*0.78)]=False; mask[int(H*0.12):int(H*0.3)]=False
O=[np.zeros((H,W),bool)]
for n in range(1,len(F)-1):
    a,b,c=F[n-1],F[n],F[n+1]; O.append((np.abs(b-a)>40)&(np.abs(b-c)>40)&(np.abs(a-c)<15)&mask)
O.append(np.zeros((H,W),bool))
cnt=[int((O[n]&O[n+2]).sum()) for n in range(len(O)-2)]
sec={}
for n,c in enumerate(cnt): sec[n//30]=sec.get(n//30,0)+c
print(' '.join(f'{s}:{c}' for s,c in sec.items()))
import json;json.dump(cnt,open('/tmp/claude-0/cnt.json','w'));print('worst', sorted(range(len(cnt)),key=lambda n:-cnt[n])[:8], max(cnt))
