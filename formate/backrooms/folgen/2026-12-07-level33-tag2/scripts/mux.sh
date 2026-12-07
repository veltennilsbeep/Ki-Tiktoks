#!/bin/bash
# Final: Render-Frames + Overlay (ab Frame 0, kein Intro) + Mix -> out/final.mp4 ; Vorschau out/preview.mp4
set -e; cd "$(dirname "$0")/.."
ffmpeg -v error -y -framerate 30 -i out/frames/%05d.jpg -framerate 30 -i out/cap/%05d.png -i audio/mix.wav \
  -filter_complex "[0:v][1:v]overlay=0:0:format=auto,format=yuv420p,setsar=1[v]" -map "[v]" -map 2:a \
  -c:v libx264 -profile:v high -crf 18 -preset veryfast -r 30 -pix_fmt yuv420p -c:a aac -b:a 256k -ar 48000 -ac 2 -shortest -movflags +faststart out/final.mp4
ffmpeg -v error -y -i out/final.mp4 -vf scale=540:960 -c:v libx264 -crf 28 -preset veryfast -c:a aac -b:a 128k -movflags +faststart out/preview.mp4
ffprobe -v error -show_entries format=duration,size:stream=codec_name,width,height,r_frame_rate -of compact out/final.mp4
