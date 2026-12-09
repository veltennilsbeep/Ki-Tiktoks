#!/bin/bash
# bash scripts/mux.sh <frames> <captions> <out.mp4> [breite]: Fahrstuhl-Intro (0–4,2 s, hochskaliert) + Render-Frames ab Frame 126 mit Overlay + audio/mix.wav
set -e; cd "$(dirname "$0")/.."; WD=${4:-1080}; HD=$((WD*16/9))
KIT=../../kit/intro/backrooms_intro_original.mkv
ffmpeg -v error -y -i $KIT -t 4.2 -vf "scale=$WD:$HD:flags=lanczos,fps=30,setsar=1,format=yuv420p" -an -c:v libx264 -crf 16 -preset veryfast out/intro_$WD.mp4
ffmpeg -v error -y -framerate 30 -start_number 126 -i $1/%05d.jpg -framerate 30 -start_number 126 -i $2/%05d.png \
  -filter_complex "[0:v][1:v]overlay=0:0:format=auto,format=yuv420p,setsar=1[v]" -map "[v]" -c:v libx264 -crf 17 -preset veryfast -r 30 out/body_$WD.mp4
ffmpeg -v error -y -i out/intro_$WD.mp4 -i out/body_$WD.mp4 -i audio/mix.wav -filter_complex "[0:v][1:v]concat=n=2:v=1:a=0[v]" -map "[v]" -map 2:a \
  -c:v libx264 -profile:v high -crf 18 -preset veryfast -r 30 -pix_fmt yuv420p -c:a aac -b:a 256k -ar 48000 -ac 2 -shortest -movflags +faststart $3
ffprobe -v error -show_entries format=duration,size:stream=codec_name,width,height -of compact $3
