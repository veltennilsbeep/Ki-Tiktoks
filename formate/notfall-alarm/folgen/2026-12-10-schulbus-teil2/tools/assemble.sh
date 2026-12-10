#!/bin/sh
# builds code/schulbus.html from the Teil-3 engine (head, helpers, car, post) + this episode's parts
cd "$(dirname "$0")/.." && T=../2026-12-08-arztpraxis-teil3/code/teil3.html && O=code/schulbus.html
{ sed -n 1,305p $T | sed 's/teil3_data.js/data.js/'; cat code/part_timeline.js; sed -n 339,357p $T; sed -n '/^function carModel/,/^const car = carModel/p' $T | sed '$d'; cat code/part_world.js; sed -n '848,$p' $T; } > $O
python3 -I tools/patch_html.py $O
