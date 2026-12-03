#!/bin/bash
# Segmente zusammenfügen, animierte Einblendungen (out/captions.mov) drüberlegen, Ton anlegen
set -e
cd "$(dirname "$0")/.."
( for f in $(ls out/segs/seg_*.mp4 | grep -v part | sort); do echo "file '$(realpath $f)'"; done ) > out/segs/list.txt
ffmpeg -v error -y -f concat -safe 0 -i out/segs/list.txt -c copy out/video_raw.mp4
ffmpeg -v error -y -i out/video_raw.mp4 -i out/captions.mov -i audio/mix.wav -filter_complex "[0:v][1:v]overlay=0:0:format=auto[v]" \
  -map "[v]" -map 2:a -c:v libx264 -profile:v high -preset veryfast -crf 18 -pix_fmt yuv420p -r 30 \
  -c:a aac -b:a 320k -ar 48000 -ac 2 -shortest -movflags +faststart out/wie-ueberlebst-du_hotelbrand.mp4
ffprobe -v error -show_entries stream=codec_name,profile,width,height,r_frame_rate,pix_fmt,sample_rate,channels -show_entries format=duration -of compact out/wie-ueberlebst-du_hotelbrand.mp4
