#!/bin/bash
# Segmente zusammenfügen, animierte Einblendungen (out/captions.mov) drüberlegen, Ton anlegen -> out/<name>.mp4
# Aufruf: bash scripts/assemble.sh [audio.wav] [ausgabe.mp4]
set -e
cd "$(dirname "$0")/.."
AUD=${1:-audio/mix.wav}; OUT=${2:-out/wie-ueberlebst-du_tsunami.mp4}
( for f in $(ls out/segs/seg_*.mp4 | sort); do echo "file '$(realpath $f)'"; done ) > out/segs/list.txt
ffmpeg -v error -y -f concat -safe 0 -i out/segs/list.txt -c copy out/video_raw.mp4
ffmpeg -v error -y -i out/video_raw.mp4 -i out/captions.mov -i "$AUD" -filter_complex "[0:v][1:v]overlay=0:0:shortest=1[v]" \
  -map "[v]" -map 2:a -c:v libx264 -profile:v high -preset veryfast -crf 18 -pix_fmt yuv420p -r 30 \
  -c:a aac -b:a 320k -ar 48000 -ac 2 -shortest -movflags +faststart "$OUT"
ffprobe -v error -show_entries stream=codec_name,width,height,r_frame_rate,pix_fmt,sample_rate -show_entries format=duration -of compact "$OUT"
