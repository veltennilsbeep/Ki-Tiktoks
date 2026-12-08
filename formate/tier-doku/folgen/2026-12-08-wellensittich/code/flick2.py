import subprocess, sys, numpy as np
from PIL import Image
v=sys.argv[1]; W,H=270,480
raw=subprocess.run(['ffmpeg','-loglevel','error','-i',v,'-vf',f'scale={W}:{H}','-f','rawvideo','-pix_fmt','gray','-'],capture_output=True,check=True).stdout
F=np.frombuffer(raw,np.uint8).reshape(-1,H,W).astype(np.int16)
rgb=subprocess.run(['ffmpeg','-loglevel','error','-i',v,'-vf',f'scale={W}:{H}','-f','rawvideo','-pix_fmt','rgb24','-'],capture_output=True,check=True).stdout
RGB=np.frombuffer(rgb,np.uint8).reshape(-1,H,W,3)
mask=np.ones((H,W),bool); mask[int(H*0.62):int(H*0.78)]=False; mask[int(H*0.12):int(H*0.3)]=False
cnt=np.zeros(len(F),int); maps={}
for n in range(1,len(F)-1):
    a,b,c=F[n-1],F[n],F[n+1]
    out=(np.abs(b-a)>45)&(np.abs(b-c)>45)&(np.abs(a-c)<12)&mask
    cnt[n]=out.sum(); maps[n]=out
# pro Sekunde zusammenfassen
sec=[(s, int(cnt[s*30:(s+1)*30].sum())) for s in range(len(F)//30+1)]
print(' '.join(f'{s}:{c}' for s,c in sec))
top=[s for s,c in sorted(sec,key=lambda x:-x[1])[:16]]
tiles=[]
for s in sorted(top):
    seg=range(max(1,s*30),min(len(F)-1,(s+1)*30)); n=max(seg,key=lambda k:cnt[k])
    im=RGB[n].copy(); acc=np.zeros((H,W),bool)
    for k in seg: acc|=maps[k]
    im[acc]=[255,0,0]; tiles.append(Image.fromarray(im))
sheet=Image.new('RGB',(W*8,H*2))
for i,t in enumerate(tiles): sheet.paste(t,((i%8)*W,(i//8)*H))
sheet.save(sys.argv[2]); print('top',sorted(top))
