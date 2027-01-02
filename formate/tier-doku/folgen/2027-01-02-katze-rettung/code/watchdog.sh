#!/bin/bash
# killt einen hängenden Worker (kein neues Bild in seinem Bereich seit 6 min)
cnt() { python3 -c "import os;print(sum(1 for i in range($1,$2) if os.path.exists(f'out/frames/f_{i:05d}.png')))"; }
a0=$(cnt 0 712); b0=$(cnt 712 1423); ta=$(date +%s); tb=$ta
while true; do sleep 60
  a=$(cnt 0 712); b=$(cnt 712 1423); now=$(date +%s)
  [ "$a" != "$a0" ] && { a0=$a; ta=$now; }; [ "$b" != "$b0" ] && { b0=$b; tb=$now; }
  if [ $a -lt 712 ] && [ $((now-ta)) -gt 360 ]; then echo "$(date) haengt A"; pkill -f "render_hq.mjs 0 712"; ta=$now; fi
  if [ $b -lt 711 ] && [ $((now-tb)) -gt 360 ]; then echo "$(date) haengt B"; pkill -f "render_hq.mjs 712 1423"; tb=$now; fi
  [ $a -ge 712 ] && [ $b -ge 711 ] && break
done; echo fertig
