#!/bin/bash
# ./sheetrun.sh name t1,t2,... -> stills/name_N.jpg (2 Prozesse parallel)
N=$1; IFS=',' read -ra TS <<< "$2"; H=$(( (${#TS[@]}+1)/2 ))
A=$(IFS=,; echo "${TS[*]:0:$H}"); B=$(IFS=,; echo "${TS[*]:$H}")
timeout 900 node stills.mjs $A 2>&1 | grep -v "404\|agent-proxy" &
[ -n "$B" ] && timeout 900 node stills.mjs $B 2>&1 | grep -v "404\|agent-proxy"
wait; python3 sheet.py $2 $N
