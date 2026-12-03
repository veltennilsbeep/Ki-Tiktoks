#!/bin/bash
# Bildsequenz + Untertitel + Mix -> out/final.mp4 (1080x1920, 30 fps, H.264 High, AAC 48 kHz)
set -e; cd "$(dirname "$0")/.."
ffmpeg -y -v error -framerate 30 -i out/frames2/f_%05d.png -i out/captions.mov -i audio/mix.wav \
  -filter_complex "[0:v]scale=1080:1920:flags=lanczos,unsharp=5:5:0.35:5:5:0.0[v];[v][1:v]overlay=0:0:format=auto,format=yuv420p[out]" \
  -map "[out]" -map 2:a -c:v libx264 -profile:v high -pix_fmt yuv420p -crf 18 -preset veryfast -r 30 \
  -c:a aac -b:a 320k -ar 48000 -shortest -movflags +faststart out/final.mp4
ffprobe -v error -show_entries stream=codec_name,width,height,r_frame_rate,sample_rate:format=duration -of compact out/final.mp4
