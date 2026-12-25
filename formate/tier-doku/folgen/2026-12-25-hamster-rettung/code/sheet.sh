#!/bin/bash
# ./sheet.sh <name> <t1,t2,...> [ss]  -> stills/<name>_N.jpg (cut-time stills, 24 per sheet)
T=$2; rm -f stills/t_*; timeout 1200 node kstills.mjs $T ${MODE:-cut} ${3:-0.5} 2>&1 | grep "err" ; python3 - "$1" "$T" <<'PY'
import sys
from PIL import Image, ImageDraw
name, ts = sys.argv[1], sys.argv[2].split(',')
w,h=180,320
for part in range(0,len(ts),24):
  sub=ts[part:part+24]; cols=8; rows=(len(sub)+cols-1)//cols
  sh=Image.new('RGB',(cols*(w+4),rows*(h+4)),'white'); d=ImageDraw.Draw(sh)
  for i,t in enumerate(sub):
    im=Image.open(f"stills/t_{t.rstrip('0').rstrip('.') if '.' in t else t}.jpg").resize((w,h)); x,y=(i%cols)*(w+4),(i//cols)*(h+4); sh.paste(im,(x,y)); d.text((x+4,y+4),t,fill='red')
  sh.save(f'stills/{name}_{part//24}.jpg',quality=88)
PY
