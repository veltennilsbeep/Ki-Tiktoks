#!/bin/bash
# Kontaktblatt: ein Bild pro Einstellung (Mitte) -> out/cs_shots.png
T=$(python3 -c "import json;print(','.join(str(round((s['t0']+s['t1'])/2,2)) for s in json.load(open('plan/shots.json'))))")
rm -rf out/cs && node scripts/still.mjs out/cs/c.png t:$T ${1:-540} ${2:-960} 2>&1 | grep -E 'err|Error' ; python3 scripts/contact.py out/cs out/${3:-cs_shots}.png 9
