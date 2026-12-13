#!/bin/bash
# HQ-Render Notfall-Alarm: je Video 2 Worker (2 Kerne), ss=2, JPEG q100, dann Mix + Export crf 15
set -u
B=/home/user/ki-tiktoks/formate/notfall-alarm/folgen
render(){ local dir=$1 page=$2 port=$3 n=$4 id=$5
  cd $B/$dir/code; rm -rf out/hq; mkdir -p out/hq
  local h=$(( n/2 ))
  PORT=$port PAGE="$page?ss=2" Q=100 node seq2.mjs x 0 $h out/hq > out/hq_w1.log 2>&1 &
  PORT=$port PAGE="$page?ss=2" Q=100 node seq2.mjs x $h $n out/hq > out/hq_w2.log 2>&1 &
  wait
  # erstes Bild jedes Prozesses ist oft falsch (LERNLOG 11.12.) -> Bild h mit Vorlauf neu
  PORT=$port PAGE="$page?ss=2" Q=100 node seq2.mjs x $((h-1)) $((h+1)) out/hqfix > /dev/null 2>&1; cp out/hqfix/$(printf %04d $h).jpg out/hq/
  PORT=$port PAGE="$page?ss=2" Q=100 node seq2.mjs x 0 2 out/hqfix0 > /dev/null 2>&1; cp out/hqfix0/0001.jpg out/hq/0001.jpg
  echo "$id frames $(ls out/hq | wc -l)/$n $(date)"
  python3 mix.py ../audio out/mix_hq.wav
  ffmpeg -v error -y -framerate 30 -i out/hq/%04d.jpg -i out/mix_hq.wav -map 0:v -map 1:a \
    -vf "scale=1080:1920:flags=lanczos,scale=out_color_matrix=bt709:out_range=tv,format=yuv420p" \
    -c:v libx264 -preset slow -tune animation -crf 15 -profile:v high -pix_fmt yuv420p -g 60 \
    -colorspace bt709 -color_primaries bt709 -color_trc bt709 -color_range tv \
    -c:a aac -b:a 320k -ar 48000 -shortest -movflags +faststart /home/user/rev/$id.mp4
  echo "$id export $(ls -la /home/user/rev/$id.mp4) $(date)"; }
render 2026-12-13-kaufhaus-teil3 kaufhaus3.html 8765 1773 kaufhaus-teil3-v2
render 2026-12-13-gondel-teil1 gondel1.html 8766 1854 gondel-teil1-v2
echo ALLES FERTIG $(date)
