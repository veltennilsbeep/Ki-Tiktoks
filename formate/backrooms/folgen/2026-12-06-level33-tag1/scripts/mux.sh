#!/bin/bash
# Final: Intro (hochskaliert 1080x1920) + Render-Frames ab 4,2 s mit Overlay + Mix -> out/final.mp4 ; Vorschau out/preview.mp4
set -e; cd "$(dirname "$0")/.."
KIT=../../kit/intro/backrooms_intro_original.mkv
ffmpeg -v error -y -i $KIT -t 4.2 -vf "scale=1080:1920:flags=lanczos,fps=30,setsar=1,format=yuv420p" -an -c:v libx264 -crf 16 -preset veryfast out/intro1080.mp4
ffmpeg -v error -y -framerate 30 -start_number 126 -i out/frames/%05d.jpg -framerate 30 -start_number 126 -i out/cap/%05d.png \
  -filter_complex "[0:v][1:v]overlay=0:0:format=auto,select='not(between(n+126,212,232))',setpts=N/30/TB,format=yuv420p,setsar=1[v]" -map "[v]" -c:v libx264 -crf 17 -preset veryfast -r 30 out/body.mp4
ffmpeg -v error -y -i out/intro1080.mp4 -i out/body.mp4 -i audio/mix.wav -filter_complex "[0:v][1:v]concat=n=2:v=1:a=0[v]" -map "[v]" -map 2:a -af "volume=-0.8dB,alimiter=limit=0.84:level=false" \
  -c:v libx264 -profile:v high -crf 18 -preset veryfast -r 30 -pix_fmt yuv420p -c:a aac -b:a 256k -ar 48000 -ac 2 -shortest -movflags +faststart out/final.mp4
ffmpeg -v error -y -i out/final.mp4 -vf scale=540:960 -c:v libx264 -crf 28 -preset veryfast -c:a aac -b:a 128k -movflags +faststart out/preview.mp4
ffprobe -v error -show_entries format=duration,size:stream=codec_name,width,height,r_frame_rate -of compact out/final.mp4
