#!/bin/bash
# ./ksheet.sh <name> <t1,t2,...>  -> stills/<name>_N.jpg (Schnitt-Zeit, 540x960 via stills.mjs, 24 pro Blatt)
T=$2; rm -f stills/c_*; timeout 2400 node stills.mjs $T 2>&1 | grep "err\]" ; python3 - "$1" "$T" <<'PY'
import sys
from PIL import Image, ImageDraw
name, ts = sys.argv[1], sys.argv[2].split(',')
w,h=180,320
for part in range(0,len(ts),24):
  sub=ts[part:part+24]; cols=8; rows=(len(sub)+cols-1)//cols
  sh=Image.new('RGB',(cols*(w+4),rows*(h+4)),'white'); d=ImageDraw.Draw(sh)
  for i,t in enumerate(sub):
    tt=str(float(t)); tt=tt[:-2] if tt.endswith('.0') else tt
    im=Image.open(f"stills/c_{tt}.jpg").resize((w,h)); x,y=(i%cols)*(w+4),(i//cols)*(h+4); sh.paste(im,(x,y)); d.text((x+4,y+4),t,fill='red')
  sh.save(f'stills/{name}_{part//24}.jpg',quality=88)
PY
