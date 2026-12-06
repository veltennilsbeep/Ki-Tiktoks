#!/bin/bash
# Bilder (720x1280 -> 1080x1920) + Untertitel + Audio -> final.mp4
set -e; cd "$(dirname "$0")"; A=${1:-audio/mix.wav}; OUT=${2:-final.mp4}
ffmpeg -y -v error -framerate 30 -start_number 0 -i ../frames/f_%05d.png -i captions.mov -i "$A" \
  -filter_complex "[0:v]scale=1080:1920:flags=lanczos,unsharp=5:5:0.45:5:5:0.0[v];[v][1:v]overlay=0:0:format=auto,format=yuv420p[out]" \
  -map "[out]" -map 2:a -c:v libx264 -profile:v high -pix_fmt yuv420p -crf 18 -preset veryfast -r 30 \
  -af "afade=t=out:st=77.65:d=0.2" -t 77.85 -c:a aac -b:a 320k -ar 48000 -movflags +faststart "$OUT"
ffprobe -v error -show_entries stream=codec_name,width,height,r_frame_rate,sample_rate:format=duration -of compact "$OUT"
