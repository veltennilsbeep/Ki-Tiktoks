#!/bin/bash
# Nacht-Kette 20./21.12.: F3 fertig rendern -> Schwarzbild-Check -> F3 exportieren -> F4 rendern -> Check -> F4 exportieren
cd "$(dirname "$0")/.."; W=../../../../studio/werkzeuge
run() { n=$1; N=$2; while true; do SS=2 MAXN=60 bash $W/render_hq.sh 0 $N out/frames$n video$n.html >> out/hq$n.log 2>&1
  r=$(python3 $W/schwarzbild.py out/frames$n $N 2>&1 | tail -1); echo "schwarz f$n: $r" >> out/kette.log
  if python3 $W/schwarzbild.py out/frames$n $N 2>&1 | grep -q "fehlend: 0 \[\] | schwarz: 0 \[\]"; then break; fi
  python3 $W/schwarzbild.py out/frames$n $N --loeschen >> out/kette.log 2>&1; done
  (cd f$n && FR=../out/frames$n bash export.sh audio/mix.wav ../out/final_f$n.mp4 >> ../out/kette.log 2>&1); echo "EXPORT_FERTIG f$n $(date +%T)" >> out/kette.log; }
while pgrep -f "render_hq.sh 0 1928 out/frames3" > /dev/null; do sleep 30; done
run 3 1928
run 4 1900
echo KETTE_FERTIG $(date +%T) >> out/kette.log
