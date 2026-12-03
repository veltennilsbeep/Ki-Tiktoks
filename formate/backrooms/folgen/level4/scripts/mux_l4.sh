#!/bin/bash
# mux_l4.sh part -> out/level4_partN.mp4 (Vorschau 540x960)
set -e; cd /home/claude/l4; P=$1
ffmpeg -v error -y -framerate 30 -i out/frames_p$P/%05d.jpg -i out/cap_p$P.mov -i audio/mix_l4_$P.wav \
  -filter_complex "[0:v][1:v]overlay=0:0:format=auto,format=yuv420p,setsar=1[v]" -map "[v]" -map 2:a \
  -c:v libx264 -profile:v high -crf 18 -preset veryfast -r 30 -c:a aac -b:a 256k -ar 48000 -ac 2 -shortest out/body_p$P.mp4
if [ "$P" = "1" ]; then
  ffmpeg -v error -y -i intro.mp4 -i out/body_p1.mp4 -filter_complex "[0:v]scale=540:960,setsar=1,fps=30,format=yuv420p[v0];[0:a]aresample=48000,aformat=channel_layouts=stereo[a0];[1:v]setsar=1,format=yuv420p[v1];[1:a]aresample=48000[a1];[v0][a0][v1][a1]concat=n=2:v=1:a=1[v][a]" \
    -map "[v]" -map "[a]" -c:v libx264 -profile:v high -crf 18 -preset veryfast -c:a aac -b:a 256k -movflags +faststart out/level4_part1.mp4
else ffmpeg -v error -y -i out/body_p2.mp4 -c copy -movflags +faststart out/level4_part2.mp4; fi
ffprobe -v error -show_entries format=duration:stream=codec_name,width,height,r_frame_rate -of compact out/level4_part$P.mp4
