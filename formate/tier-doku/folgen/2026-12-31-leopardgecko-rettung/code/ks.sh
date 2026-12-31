#!/bin/bash
# ./ks.sh <name> <t1,t2,...>  -> stills/<name>_N.jpg (Schnitt-Zeit, 2 Prozesse parallel, 24 Bilder pro Blatt)
N=$1; IFS=',' read -ra TS <<< "$2"; H=$(( (${#TS[@]}+1)/2 ))
A=$(IFS=,; echo "${TS[*]:0:$H}"); B=$(IFS=,; echo "${TS[*]:$H}")
rm -f stills/c_*.jpg
timeout 1500 node stills.mjs $A 2>&1 | grep "\[err\]" &
[ -n "$B" ] && timeout 1500 node stills.mjs $B 2>&1 | grep "\[err\]"
wait
python3 - "$N" "$2" <<'PY'
import sys
from PIL import Image, ImageDraw
name, ts = sys.argv[1], sys.argv[2].split(',')
w,h=270,480
for part in range(0,len(ts),24):
  sub=ts[part:part+24]; cols=8; rows=(len(sub)+cols-1)//cols
  sh=Image.new('RGB',(cols*(w+4),rows*(h+4)),'white'); d=ImageDraw.Draw(sh)
  for i,t in enumerate(sub):
    k=str(float(t)); k=k[:-2] if k.endswith('.0') else k
    try: im=Image.open(f"stills/c_{k}.jpg").resize((w,h))
    except Exception: im=Image.new('RGB',(w,h),'red')
    x,y=(i%cols)*(w+4),(i//cols)*(h+4); sh.paste(im,(x,y)); d.text((x+4,y+4),t,fill='red')
  sh.save(f'stills/{name}_{part//24}.jpg',quality=88)
PY
