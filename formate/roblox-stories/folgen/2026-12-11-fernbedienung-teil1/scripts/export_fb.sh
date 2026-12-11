#!/bin/bash
# Bilder + Untertitel + Mix -> out/final.mp4 (1080x1920, 30 fps, H.264, bt709), endet 0,25 s nach dem letzten Wort
set -e; cd "$(dirname "$0")/.."
T=$(python3 -c "import json;t=json.load(open('plan/timeline.json'));print(round(t['sentences'][-1]['end']+0.25,3))")
CRF=${CRF:-15}
ffmpeg -y -v error -framerate 30 -i out/frames/f_%05d.png -i out/captions.mov -i audio/mix.wav \
  -filter_complex "[0:v][1:v]overlay=0:0:format=auto,scale=out_color_matrix=bt709:out_range=tv,format=yuv420p[out]" \
  -map "[out]" -map 2:a -c:v libx264 -preset slow -tune animation -crf $CRF -profile:v high -pix_fmt yuv420p -g 60 \
  -colorspace bt709 -color_primaries bt709 -color_trc bt709 -color_range tv -r 30 \
  -c:a aac -b:a 320k -ar 48000 -t $T -movflags +faststart out/final.mp4
ffprobe -v error -show_entries stream=codec_name,width,height,r_frame_rate,sample_rate,color_space:format=duration,size -of compact out/final.mp4
