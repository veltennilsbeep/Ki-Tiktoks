import json,sys,math
d=json.load(open(sys.argv[1])); fps=30; bad=0
for i in range(1,len(d)-1):
    a,b,c=d[i-1],d[i],d[i+1]
    v=math.dist(a[:3],b[:3])*fps
    acc=math.dist([b[k]*2-a[k]-c[k] for k in range(3)],[0,0,0])*fps*fps
    dq=abs(sum(a[3+k]*b[3+k] for k in range(4))); ang=2*math.acos(min(1,dq))*180/math.pi*fps
    if v>7 or ang>260 or acc>60: bad+=1; print(f"t={i/fps:.2f} v={v:.1f}m/s rot={ang:.0f}deg/s acc={acc:.0f}")
print("frames",len(d),"auffaellig",bad)
