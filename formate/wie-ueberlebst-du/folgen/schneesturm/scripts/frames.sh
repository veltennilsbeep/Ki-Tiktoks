#!/bin/bash
# Einzelbilder: scripts/frames.sh "t1,t2,..." prefix [w] [h]
TS=$1; PRE=$2; W=${3:-360}; H=${4:-640}
node scripts/run.mjs "window.loadFilm().then(()=>fetch('/plan/timeline.json')).then(r=>r.json()).then(tl=>{ window.setTimeline(tl); return window.renderTimes([$TS]); })" $PRE "?w=$W&h=$H" 2>&1 | grep -v 404 | tail -3
python3 - "$PRE" "$TS" <<'P'
import sys,glob
from PIL import Image
pre=sys.argv[1]; n=len(sys.argv[2].split(','))
fs=[f'{pre}_{i}.jpg' for i in range(n)] if n>1 else [pre+'.jpg']
ims=[Image.open(f) for f in fs]; w,h=ims[0].size; cols=min(5,len(ims)); rows=(len(ims)+cols-1)//cols
S=Image.new('RGB',(w*cols,h*rows),'white')
for i,im in enumerate(ims): S.paste(im,((i%cols)*w,(i//cols)*h))
S.save(pre+'_grid.jpg',quality=88)
P
