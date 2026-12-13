#!/bin/bash
# Kontaktblatt: alle 1,5 s + jede Einstellung (Mitte) in 540x960 -> out/<name>.png (geteilt in 2 Blätter)
T=$(python3 -c "
import json;d=json.load(open('plan/timeline.json'))['duration'];s=json.load(open('plan/shots.json'))
ts=sorted(set([round(i*1.5,2) for i in range(int(d/1.5)+1)]+[round((x['t0']+x['t1'])/2,2) for x in s]))
print(','.join(str(t) for t in ts))")
rm -rf out/cf && node scripts/still.mjs out/cf/c.png t:$T 540 960 2>&1 | grep -E '\[err\]'
python3 - "$1" <<'PY'
import glob,sys,subprocess,os
fs=sorted(glob.glob('out/cf/*.png')); h=len(fs)//2
for i,part in enumerate([fs[:h],fs[h:]]):
    d=f'out/cf{i}'; os.system(f'rm -rf {d}; mkdir -p {d}')
    for f in part: os.system(f'cp {f} {d}/')
    subprocess.run(['python3','scripts/contact.py',d,f'out/{sys.argv[1]}_{i}.png','9'])
PY
