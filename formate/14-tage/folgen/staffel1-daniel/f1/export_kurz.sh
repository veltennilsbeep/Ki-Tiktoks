#!/bin/bash
# Kurzfassung (Nils 09.12.): ab „Das ist Daniel.“ (Satz 3) bis „Duschen oder Aufräumen?“ (Satz 30), letztes Bild 0,4 s gehalten.
# Stimme: voiceover_kurz.wav = voiceover_cut.wav, nach dem Ende von Satz 30 stumm. Musik startet bei Satz 3 (mix.py, CUT0).
set -e; cd "$(dirname "$0")"
read A F0 E F1 D < <(python3 -c "
import json; S=json.load(open('plan/timeline.json'))['sentences']
a=S[3]['start']-0.04; f0=round(a*30); e=S[30]['end']; f1=int((S[31]['start']-0.06)*30)
print(f'{f0/30:.4f}', f0, f'{e:.3f}', f1, f'{(f1+1)/30+0.4-f0/30:.3f}')")
ffmpeg -y -v error -i audio/voiceover_cut.wav -af "afade=t=out:st=$(python3 -c "print($E-0.01)"):d=0.03,atrim=0:$(python3 -c "print($E+0.03)"),apad=whole_dur=60" audio/voiceover_kurz.wav
python3 mix.py | tail -1
FD=$(python3 -c "print(round($D-0.2,3))")
ffmpeg -y -v error -framerate 30 -start_number $F0 -i ../frames/f_%05d.png -ss $A -i audio/mix.wav \
 -filter_complex "[0:v]trim=end_frame=$((F1-F0+1)),tpad=stop_mode=clone:stop_duration=0.4,scale=1080:1920:flags=lanczos,unsharp=5:5:0.45:5:5:0.0,format=yuv420p[out]" -map "[out]" -map 1:a -c:v libx264 -profile:v high -pix_fmt yuv420p -crf 18 -preset veryfast -r 30 \
 -af "afade=t=out:st=$FD:d=0.2" -t $D -c:a aac -b:a 320k -ar 48000 -movflags +faststart final_kurz.mp4
echo "Start $A s (Bild $F0), letztes Bild $F1, Länge $D s"
