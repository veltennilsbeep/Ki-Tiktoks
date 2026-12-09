#!/bin/bash
# bash scripts/mux.sh <frames> <captions> <out.mp4>   (Bild + Overlay + audio/mix.wav)
set -e; cd "$(dirname "$0")/.."
ffmpeg -v error -y -framerate 30 -i $1/%05d.jpg -framerate 30 -i $2/%05d.png -i audio/mix.wav \
  -filter_complex "[0:v][1:v]overlay=0:0:format=auto,format=yuv420p,setsar=1[v]" -map "[v]" -map 2:a \
  -c:v libx264 -profile:v high -crf 18 -preset veryfast -r 30 -pix_fmt yuv420p -c:a aac -b:a 256k -ar 48000 -ac 2 -shortest -movflags +faststart $3
ffprobe -v error -show_entries format=duration,size:stream=codec_name,width,height -of compact $3
