#!/bin/bash
# F3 fertig rendern -> Schwarzbild-Check -> Export (F4 rendert ein eigener Lauf)
cd "$(dirname "$0")/.."; W=../../../../studio/werkzeuge; n=3; N=1928
while pgrep -f "render_hq.sh 0 1928 out/frames3" > /dev/null; do sleep 30; done
while true; do SS=2 MAXN=60 bash $W/render_hq.sh 0 $N out/frames$n video$n.html >> out/hq$n.log 2>&1
  r=$(python3 $W/schwarzbild.py out/frames$n $N 2>&1 | tail -1); echo "schwarz f$n: $r" >> out/kette.log
  echo "$r" | grep -q "fehlend: 0 \[\] | schwarz: 0 \[\]" && break
  python3 $W/schwarzbild.py out/frames$n $N --loeschen >> out/kette.log 2>&1; done
(cd f$n && FR=../out/frames$n bash export.sh audio/mix.wav ../out/final_f$n.mp4 >> ../out/kette.log 2>&1); echo "EXPORT_FERTIG f$n $(date +%T)" >> out/kette.log
