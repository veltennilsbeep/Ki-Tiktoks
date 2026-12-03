#!/bin/bash
# Standbilder in voller Render-Auflösung: scripts/stills.sh <timeline> <prefix> t1 t2 ...
TL=$1; PRE=$2; shift 2; TS=$(echo "$@" | sed 's/ /,/g')
node scripts/run.mjs "window.loadFilm().then(()=>fetch('/$TL')).then(r=>r.json()).then(tl=>{ window.setTimeline(tl); return window.renderTimes([$TS]); })" $PRE "?w=540&h=960" 2>&1 | grep -v 404 | tail -3
python3 - "$PRE" $@ <<'P'
import sys
from PIL import Image, ImageDraw
pre=sys.argv[1]; ts=sys.argv[2:]; n=len(ts); cols=min(n,6); rows=(n+cols-1)//cols
S=Image.new('RGB',(540*cols,(960+24)*rows),'white'); d=ImageDraw.Draw(S)
for i,t in enumerate(ts):
  f=f'{pre}_{i}.jpg' if n>1 else f'{pre}.jpg'; x=(i%cols)*540; y=(i//cols)*(984)
  S.paste(Image.open(f),(x,y+24)); d.text((x+5,y+5),t,fill='black')
S.save(pre+'_sheet.jpg',quality=88); print('ok')
P
