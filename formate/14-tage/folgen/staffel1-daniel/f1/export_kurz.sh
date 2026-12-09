#!/bin/bash
# Kurzfassung (Nils 09.12.): ab „Das ist Daniel.“ (Bild 104 = 3,467 s) bis „Aufräumen?“ (Bild 1223), letztes Bild 0,4 s gehalten.
# Vorher: python3 mix.py (Stimme = audio/voiceover_kurz.wav, endet bei 40,8 s; Musik funny_main ab 3,462 s)
set -e; cd "$(dirname "$0")"; A=3.4667; D=37.583; F=$(python3 -c "print(round($D-0.2,3))")
ffmpeg -y -v error -framerate 30 -start_number 104 -i ../frames/f_%05d.png -ss $A -i audio/mix.wav \
 -filter_complex "[0:v]trim=end_frame=1120,tpad=stop_mode=clone:stop_duration=0.4,scale=1080:1920:flags=lanczos,unsharp=5:5:0.45:5:5:0.0,format=yuv420p[out]" -map "[out]" -map 1:a -c:v libx264 -profile:v high -pix_fmt yuv420p -crf 18 -preset veryfast -r 30 \
 -af "afade=t=out:st=$F:d=0.2" -t $D -c:a aac -b:a 320k -ar 48000 -movflags +faststart final_kurz.mp4
