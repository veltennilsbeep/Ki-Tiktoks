#!/bin/bash
# startet vrender in Schleifen neu, bis alle Bilder des Bereichs da sind
cd "$(dirname "$0")/.."; A=$1; B=$2
while true; do
  miss=$(python3 -c "import os;print(sum(1 for i in range($A,$B) if not os.path.exists(f'out/frames/f_{i:05d}.png')))")
  [ "$miss" = "0" ] && break
  node scripts/vrender.mjs $A $B out/frames || sleep 3
done
echo ALLES_FERTIG $A $B
