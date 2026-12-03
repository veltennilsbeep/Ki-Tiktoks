#!/bin/bash
# schreibt assets/textures/available.json: { id: aufloesung }
cd "$(dirname "$0")/.."
python3 - <<'P'
import os,json,re
d='assets/textures'; out={}
for i in sorted(os.listdir(d)):
    p=os.path.join(d,i)
    if not os.path.isdir(p): continue
    fs=os.listdir(p); r=[re.search(r'_diff_(\dk)\.jpg$',f) for f in fs]; r=[x.group(1) for x in r if x]
    if r and any('nor_gl' in f for f in fs) and any('_arm_' in f for f in fs): out[i]=sorted(r)[0]
json.dump(out,open(os.path.join(d,'available.json'),'w'),indent=0); print(out)
P
