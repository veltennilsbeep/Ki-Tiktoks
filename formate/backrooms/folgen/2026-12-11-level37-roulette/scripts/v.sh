# v.sh name "cam" "tgt" [extra]
node scripts/shot.mjs "http://localhost:8765/index.html?w=540&h=960&cam=$2&tgt=$3&$4" out/$1.png 540 960 2>&1 | grep -E "ERR|LOG" | grep -v 404
