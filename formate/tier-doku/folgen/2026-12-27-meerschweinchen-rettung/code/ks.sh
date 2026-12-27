#!/bin/bash
# ./ks.sh name t1,t2,...  -> dbg/name.jpg (Kontaktblatt, Schnitt-Zeit, 6 Spalten)
N=$1; T=$2; rm -f stills/c_*.jpg; timeout 1500 node stills.mjs $T x 2>&1 | grep -v "^$" | head -5
python3 - "$N" "$T" <<'PY'
import sys
from PIL import Image, ImageDraw
n, ts = sys.argv[1], sys.argv[2].split(',')
w,h=270,480; cols=6; rows=(len(ts)+cols-1)//cols
sh=Image.new('RGB',(cols*(w+4),rows*(h+4)),'white'); d=ImageDraw.Draw(sh)
for i,t in enumerate(ts):
  try: im=Image.open(f"stills/c_{float(t):g}.jpg").resize((w,h))
  except Exception as e: print(e); continue
  x,y=(i%cols)*(w+4),(i//cols)*(h+4); sh.paste(im,(x,y)); d.text((x+4,y+4),t,fill='red')
sh.save(f'dbg/{n}.jpg',quality=85)
PY
