import json,math,sys
d=json.load(open(sys.argv[1]))
bad=[]
for i in range(1,len(d)):
    t=d[i][0]; r0=d[i-1][7]; r1=d[i][7]
    p0=[d[i-1][1]-r0,d[i-1][2],d[i-1][3]]; p1=[d[i][1]-r1,d[i][2],d[i][3]]
    g0=[d[i-1][4]-r0,d[i-1][5],d[i-1][6]]; g1=[d[i][4]-r1,d[i][5],d[i][6]]
    v=math.dist(p0,p1)*30
    def dirv(p,g):
        x=[g[k]-p[k] for k in range(3)]; n=math.sqrt(sum(a*a for a in x)); return [a/n for a in x]
    a=dirv(p0,g0); b=dirv(p1,g1); ang=math.degrees(math.acos(max(-1,min(1,sum(a[k]*b[k] for k in range(3))))))*30
    if v>3.0 or ang>150: bad.append((round(t,2),round(v,2),round(ang,1)))
grp=[];cur=None
for b in bad:
    if cur and b[0]-cur[-1][0]<0.1: cur.append(b)
    else:
        cur=[b]; grp.append(cur)
print(len(bad),'frames')
for g in grp: print(g[0][0],'-',g[-1][0],'max v',max(x[1] for x in g),'max ang',max(x[2] for x in g))
