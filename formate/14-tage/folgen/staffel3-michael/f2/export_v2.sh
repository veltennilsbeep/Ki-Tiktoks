#!/bin/bash
# Bilder (720x1280 gerendert wie F1–F5, Lanczos auf 1080x1920, Untertitel schon im Bild) + Ton -> final.mp4
# Export-Einstellungen nach Nils' Regel 12.12. (CLAUDE.md); Ende = letztes Wort + 0,25 s
set -e; cd "$(dirname "$0")"; A=${1:-audio/mix.wav}; OUT=${2:-final.mp4}; CRF=${CRF:-12}
D=$(python3 -c "import json;print(json.load(open('plan/timeline_v2.json'))['duration'])"); F=$(python3 -c "print(round($D-0.2,2))")
ffmpeg -y -v error -framerate 30 -start_number 0 -i ${FR:-../out/frames}/f_%05d.png -i "$A" \
  -vf "scale=1080:1920:flags=lanczos,unsharp=5:5:0.45:5:5:0.0,scale=out_color_matrix=bt709:out_range=tv,format=yuv420p" \
  -c:v libx264 -preset veryslow -tune animation -crf $CRF -profile:v high -pix_fmt yuv420p -g 60 \
  -colorspace bt709 -color_primaries bt709 -color_trc bt709 -color_range tv -r 30 \
  -af "afade=t=out:st=$F:d=0.2" -t $D -c:a aac -b:a 320k -ar 48000 -movflags +faststart "$OUT"
ffprobe -v error -show_entries stream=codec_name,width,height,r_frame_rate,sample_rate:format=duration,size -of compact "$OUT"
