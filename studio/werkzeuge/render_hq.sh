#!/bin/bash
# Startet render_hq.mjs in Schleife neu, bis alle Bilder von <von> bis <bis> da sind (keine schwarzen).
# Aufruf IM PROJEKTORDNER: <repo>/studio/werkzeuge/render_hq.sh <von> <bis(exkl.)> [ordner=out/frames] [seite=index.html]
# Zwei Worker parallel (je halber Bereich, mit nohup … &) sind das Maximum, mehr sprengt den Speicher.
D="$(cd "$(dirname "$0")" && pwd)"; A=$1; B=$2; O=${3:-out/frames}; P=${4:-index.html}
while true; do
  miss=$(python3 -c "import os;print(sum(1 for i in range($A,$B) if not os.path.exists(f'$O/f_{i:05d}.png')))")
  [ "$miss" = "0" ] && break
  node "$D/render_hq.mjs" $A $B $O $P || sleep 3
done
echo ALLES_FERTIG $A $B
