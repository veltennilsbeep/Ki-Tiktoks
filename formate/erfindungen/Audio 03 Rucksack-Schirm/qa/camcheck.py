import json,sys,numpy as np
d=np.array(json.load(open(sys.argv[1]))); t=d[:,0]; P=d[:,1:4]; G=d[:,4:7]
v=np.linalg.norm(np.diff(P,axis=0),axis=1)*30; vg=np.linalg.norm(np.diff(G,axis=0),axis=1)*30
D=G-P; D/=np.linalg.norm(D,axis=1)[:,None]; w=np.degrees(np.arccos(np.clip((D[1:]*D[:-1]).sum(1),-1,1)))*30
cut=lambda i: v[i]>8  # echter Schnitt
print("Rucke (Einzelframe-Sprung, kein Schnitt):")
for i in range(1,len(v)-1):
    if not cut(i) and v[i]>2.5*max(v[i-1],v[i+1],0.3): print(f"  {t[i]:.2f}s v {v[i-1]:.2f}/{v[i]:.2f}/{v[i+1]:.2f}")
print("Hetzen (>3 m/s oder >150°/s, ohne Schnitte):"); last=-9
for i in range(len(v)):
    if not cut(i) and (v[i]>3 or w[i]>150) and t[i]-last>0.4: print(f"  {t[i]:.2f}s v={v[i]:.1f} m/s  dreh={w[i]:.0f}°/s"); last=t[i]
