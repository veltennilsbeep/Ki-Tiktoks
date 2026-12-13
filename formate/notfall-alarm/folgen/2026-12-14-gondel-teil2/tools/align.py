import numpy as np, re, sys, json
import os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from vad import env
def syl(w):
    w=w.lower(); n=len(re.findall(r'[aeiouäöüy]+',w)); return max(n,1)+0.15*len(w)/4
def segs(db,thr,mingap=8):
    on=db>thr; idx=np.where(on)[0]; s,e=idx[0],idx[-1]; out=[]; a=s; i=s
    while i<=e:
        if not on[i]:
            j=i
            while j<=e and not on[j]: j+=1
            if j-i>=mingap: out.append((a,i)); a=j
            i=j
        else: i+=1
    out.append((a,e)); return out
def inner(db, s, e, words):
    sm=np.convolve(db,np.ones(3)/3,'same'); cands=[]
    for i in range(s+3,e-3):
        if sm[i]<=sm[i-1] and sm[i]<=sm[i+1]:
            L=sm[max(s,i-12):i].max(); R=sm[i+1:min(e,i+12)].max(); d=min(L,R)-sm[i]
            if d>3: cands.append((i,d))
    W=[syl(w) for w in words]; tot=sum(W); out=[s]; last=s
    for k in range(1,len(words)):
        ex=s+(e-s)*sum(W[:k])/tot
        opts=[(abs(c-ex)-min(d,15)*0.8,c) for c,d in cands if c>last+8 and abs(c-ex)<20]
        c=min(opts)[1]+1 if opts else int(max(ex,last+10)); out.append(c); last=c
    return out
def align(path, text):
    words=text.split(); db=env(path); thr=db.max()-30
    sg=segs(db,thr)
    # phrases split at punctuation
    ph=[[]]; 
    for w in words:
        ph[-1].append(w)
        if re.search(r'[.,?!…]$',w): ph.append([])
    ph=[p for p in ph if p]
    # merge voiced segments to match phrase count (merge smallest gaps)
    while len(sg)>len(ph):
        g=[sg[i+1][0]-sg[i][1] for i in range(len(sg)-1)]; k=int(np.argmin(g)); sg[k]=(sg[k][0],sg[k+1][1]); del sg[k+1]
    if len(sg)<len(ph):  # fewer pauses than phrases: merge phrases
        while len(ph)>len(sg):
            ph[-2]=ph[-2]+ph[-1]; del ph[-1]
    starts=[]
    for (a,b),p in zip(sg,ph): starts+=inner(db,a,b,p)
    s=starts[0]
    return {'first':s/100,'end':float(sg[-1][1])/100,'rel':[round((p-s)/100,3) for p in starts],'n':len(words)}
if __name__=='__main__':
    print(align(sys.argv[1], ' '.join(sys.argv[2:])))
