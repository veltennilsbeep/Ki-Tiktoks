#!/bin/bash
# Vorschau 540x960 rendern: ./prev.sh von bis
A=$1; B=$2
while true; do
  miss=$(python3 -c "import os;print(sum(1 for i in range($A,$B) if not os.path.exists(f'prev/f_{i:05d}.jpg')))")
  [ "$miss" = "0" ] && break
  MAXN=150 node prev.mjs $A $B prev index.html || sleep 3
done
echo FERTIG $A $B
