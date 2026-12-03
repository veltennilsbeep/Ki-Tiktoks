#!/bin/bash
# Segmente zusammenfügen, Einblendungen drüberlegen, Ton anlegen -> out/wie-ueberlebst-du_fahrstuhl.mp4
set -e
cd "$(dirname "$0")/.."
ls out/segs/seg_*.mp4 | sort | sed "s/^/file '..\//; s/$/'/" | sed "s#'../out/#'../#" > /dev/null
( for f in $(ls out/segs/seg_*.mp4 | sort); do echo "file '$(realpath $f)'"; done ) > out/segs/list.txt
ffmpeg -v error -y -f concat -safe 0 -i out/segs/list.txt -c copy out/video_raw.mp4
python3 - <<'EOF'
import json
it=json.load(open('out/ovl/items.json'))
inputs=[]; chain=[]; prev='0:v'
for k,(p,a,b,x,y) in enumerate(it):
    inputs += ['-i', p]
    out=f'v{k}'; chain.append(f"[{prev}][{k+1}:v]overlay={x}:{y}:enable='between(t,{a:.3f},{b:.3f})'[{out}]"); prev=out
open('out/ovl/filter.txt','w').write(';'.join(chain))
open('out/ovl/inputs.txt','w').write('\n'.join(inputs)); open('out/ovl/last.txt','w').write(prev)
EOF
LAST=$(cat out/ovl/last.txt)
mapfile -t INP < out/ovl/inputs.txt
ffmpeg -v error -y -i out/video_raw.mp4 "${INP[@]}" -i audio/mix.wav -filter_complex_script out/ovl/filter.txt \
  -map "[$LAST]" -map $(( ${#INP[@]}/2 + 1 )):a -c:v libx264 -profile:v high -preset veryfast -crf 18 -pix_fmt yuv420p -r 30 \
  -c:a aac -b:a 320k -ar 48000 -ac 2 -shortest -movflags +faststart out/wie-ueberlebst-du_fahrstuhl.mp4
ffprobe -v error -show_entries stream=codec_name,width,height,r_frame_rate,pix_fmt,sample_rate -show_entries format=duration -of compact out/wie-ueberlebst-du_fahrstuhl.mp4
