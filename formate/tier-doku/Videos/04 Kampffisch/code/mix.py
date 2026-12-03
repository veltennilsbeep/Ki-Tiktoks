#!/usr/bin/env python3
"""Mix cut voice-over + music + SFX for Tier-Doku #4 (Kampffisch) and mux onto the silent video.
usage: MUSIC=<file> MVOL=1.0 python3 mix.py <audio_dir> <video_silent.mp4> <out.mp4>
Cue times below are written in raw voice-over time (words.json); N() maps them onto the tight cut (words_cut.json)."""
import os, subprocess, sys, json
OLD_DUR = 107.49
A, VID, OUT = sys.argv[1], sys.argv[2], sys.argv[3]
_W1 = json.load(open('words.json')); _W2 = json.load(open('words_cut.json'))
_K = sorted([(w[1], _W2[i][1]) for i, w in enumerate(_W1)] + [(w[2], _W2[i][2]) for i, w in enumerate(_W1)])
def N(t):
    if t <= _K[0][0]: return t
    if t >= _K[-1][0]: return _K[-1][1] + (t - _K[-1][0])
    for (a0, b0), (a1, b1) in zip(_K, _K[1:]):
        if a0 <= t <= a1: return b0 + (b1 - b0) * (t - a0) / (a1 - a0) if a1 > a0 else b0
DUR = round(N(OLD_DUR), 3)
sfx = lambda n: os.path.join(A, 'sfx', n + '.mp3')

scene_cuts = [30.0, 58.38, 70.8, 81.1, 99.73, 105.35]
shots = [('platsch2', 0.42, 0.45), ('blubb', 0.6, 0.3), ('pop', 7.2, 0.3), ('klick', 7.45, 0.25), ('klick', 7.65, 0.22), ('klick', 7.85, 0.22), ('klick', 8.05, 0.22), ('holz', 8.62, 0.3),
         ('blubb', 8.75, 0.35), ('eintauchen', 21.25, 0.35), ('klick', 21.75, 0.18), ('klick', 22.35, 0.18), ('klick', 22.95, 0.18), ('klick', 26.1, 0.35),
         ('eintauchen', 31.7, 0.4), ('blubb', 32.95, 0.4), ('pop', 34.7, 0.3), ('eintauchen', 36.95, 0.3), ('klick', 37.3, 0.3),
         ('blubb', 43.75, 0.35), ('platsch2', 44.55, 0.4), ('blubb', 46.5, 0.35), ('platsch2', 47.4, 0.45),
         ('schieben', 48.6, 0.35), ('holz', 49.45, 0.35), ('blubb', 52.6, 0.3), ('blubb', 53.3, 0.25), ('klick', 54.7, 0.35),
         ('pop', 64.3, 0.3), ('pop', 64.75, 0.3), ('pop', 65.2, 0.3), ('pop', 72.7, 0.33), ('blubb', 72.9, 0.3), ('blubb', 73.1, 0.28), ('blubb', 73.35, 0.26),
         ('schnapp', 77.0, 0.4), ('schnapp', 77.8, 0.4), ('schnapp', 78.6, 0.4), ('klick', 81.15, 0.15), ('klick', 81.3, 0.15), ('klick', 81.45, 0.15),
         ('pop', 84.9, 0.33), ('eintauchen', 91.4, 0.35), ('pop', 94.45, 0.3), ('pop', 96.9, 0.3), ('pop', 97.2, 0.3), ('pop', 97.5, 0.3),
         ('pop', 100.1, 0.38), ('pop', 105.65, 0.3), ('whoosh', 6.83, 0.18)]
shots += [('whoosh', c - 0.1, 0.2) for c in scene_cuts]
shots = [(n, N(t), g) for n, t, g in shots]
beds = [('voegel', 0, 58.38, 0.07), ('grillen', 58.38, 70.8, 0.16), ('voegel', 70.8, OLD_DUR, 0.07),
        ('einfuellen', 9.15, 10.6, 0.32), ('blubbern', 21.4, 27.0, 0.22), ('blubbern', 27.0, OLD_DUR, 0.09),
        ('einfuellen', 85.3, 86.3, 0.18), ('giessen', 86.9, 87.9, 0.3)]
beds = [(n, N(a), N(b) if b < OLD_DUR else DUR, g) for n, a, b, g in beds]

MUSIC = os.environ.get('MUSIC', os.path.join(A, 'musik.mp3')); MVOL = os.environ.get('MVOL', '1.0')
inputs = ['-i', VID, '-i', os.path.join(A, os.environ.get('VOICE', 'voiceover_cut.wav')), '-i', MUSIC]
# music runs at full level to the very end, only the last 0.4 s fade out
F = ['[1:a]aresample=48000,aformat=channel_layouts=stereo,loudnorm=I=-16:TP=-3:LRA=11,asplit=2[v][vk]',
     f'[2:a]aresample=48000,aformat=channel_layouts=stereo,atrim=0:{DUR},volume={MVOL},afade=t=in:d=0.5,afade=t=out:st={DUR-0.4}:d=0.4[m]']
bus = ['[m]']; i = 3
for n, t, g in shots:
    inputs += ['-i', sfx(n)]; d = int(max(0, t) * 1000)
    F.append(f'[{i}:a]aresample=48000,aformat=channel_layouts=stereo,volume={g},adelay={d}|{d}[s{i}]'); bus.append(f'[s{i}]'); i += 1
for n, a, b, g in beds:
    inputs += ['-stream_loop', '-1', '-i', sfx(n)]; L = b - a; d = int(a * 1000)
    F.append(f'[{i}:a]aresample=48000,aformat=channel_layouts=stereo,atrim=0:{L:.3f},asetpts=PTS-STARTPTS,volume={g},afade=t=in:d=0.3,afade=t=out:st={max(0, L-0.4):.3f}:d=0.4,adelay={d}|{d}[s{i}]'); bus.append(f'[s{i}]'); i += 1
F.append(''.join(bus) + f'amix=inputs={len(bus)}:normalize=0,apad,atrim=0:{DUR}[bg]')
F.append('[vk]apad[vkp]')
F.append('[bg][vkp]sidechaincompress=threshold=0.06:ratio=2:attack=8:release=250[duck]')
F.append(f'[v]apad,atrim=0:{DUR}[vp]')
F.append('[vp][duck]amix=inputs=2:normalize=0,alimiter=limit=0.89,loudnorm=I=-14:TP=-1.5[a]')
open('mix_filter.txt', 'w').write(';'.join(F))
cmd = ['ffmpeg', '-y', '-loglevel', 'error', *inputs, '-filter_complex_script', 'mix_filter.txt',
       '-map', '0:v', '-map', '[a]', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '256k', '-ar', '48000', '-t', str(DUR), OUT]
subprocess.run(cmd, check=True)
print('ok', len(shots), 'shots', len(beds), 'beds', 'dur', DUR)
