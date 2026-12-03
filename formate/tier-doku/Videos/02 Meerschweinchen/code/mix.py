#!/usr/bin/env python3
"""Mix cut voice-over + music + SFX for Tier-Doku #2 (Meerschweinchen) and mux onto the silent video.
usage: python3 mix.py <audio_dir> <video_silent.mp4> <out.mp4>"""
import os, subprocess, sys
import json
OLD_DUR = 91.9
A, VID, OUT = sys.argv[1], sys.argv[2], sys.argv[3]
# cue times below are written in the old timeline (words_cut.json); N() maps them onto the tight cut (words_cut2.json)
_W1 = json.load(open('words_cut.json')); _W2 = json.load(open(os.environ.get('WORDS2', 'words_cut2.json')))
_K = sorted([(w[1], _W2[i][1]) for i, w in enumerate(_W1)] + [(w[2], _W2[i][2]) for i, w in enumerate(_W1)])
def N(t):
    if t <= _K[0][0]: return t
    if t >= _K[-1][0]: return _K[-1][1] + (t - _K[-1][0])
    for (a0, b0), (a1, b1) in zip(_K, _K[1:]):
        if a0 <= t <= a1: return b0 + (b1 - b0) * (t - a0) / (a1 - a0) if a1 > a0 else b0
DUR = round(N(OLD_DUR), 3)
sfx = lambda n: os.path.join(A, 'sfx', n + '.mp3')

scene_cuts = [5.6, 10.29, 13.96, 17.81, 22.54, 27.91, 34.03, 41.36, 47.11, 54.92, 61.5, 66.23, 73.29, 82.42, 88.62]
pops = [6.0, 8.3, 14.6, 22.6, 35.5, 47.35, 48.0, 48.45, 48.7, 49.55, 74.07]
woods = [6.45, 6.87, 7.29, 7.71, 14.95, 15.2, 15.45, 22.85, 23.07, 23.29, 23.51, 23.98, 35.45, 75.12, 75.24, 75.36, 75.48, 75.75]
shots = [('gitter', 5.65, 0.5), ('saege', 24.15, 0.45), ('saege', 34.15, 0.45), ('schieben', 61.85, 0.55), ('rollo', 63.45, 0.6),
         ('quiek', 68.3, 0.55), ('quiek', 69.25, 0.5), ('whoosh', 14.15, 0.15)]
shots += [('whoosh', c - 0.1, 0.2) for c in scene_cuts]
shots = [(n, N(t), g) for n, t, g in shots]
shots += [('pop', p, 0.36) for p in pops]
shots += [('holz', w, 0.35) for w in woods]
beds = [('voegel', 0, 54.92, 0.12), ('voegel', 66.23, DUR, 0.12), ('sommer', 54.92, 66.23, 0.3),
        ('knabbern', 37.0, 41.36, 0.3), ('knabbern', 50.35, 54.9, 0.28), ('knabbern', 81.0, 88.6, 0.22)]
beds = [(n, N(a), N(b) if b < OLD_DUR else DUR, g) for n, a, b, g in beds]

MUSIC = os.environ.get('MUSIC', os.path.join(A, 'musik.mp3')); MVOL = os.environ.get('MVOL', '0.42')
inputs = ['-i', VID, '-i', os.path.join(A, os.environ.get('VOICE', 'voiceover_cut2.wav')), '-i', MUSIC]
F = ['[1:a]aresample=48000,aformat=channel_layouts=stereo,loudnorm=I=-16:TP=-3:LRA=11,asplit=2[v][vk]',
     f'[2:a]aresample=48000,aformat=channel_layouts=stereo,atrim=0:{DUR},volume={MVOL},afade=t=in:d=0.5,afade=t=out:st={DUR-2.0}:d=2.0[m]']
bus = ['[m]']; i = 3
for n, t, g in shots:
    inputs += ['-i', sfx(n)]; d = int(max(0, t) * 1000)
    F.append(f'[{i}:a]aresample=48000,aformat=channel_layouts=stereo,volume={g},adelay={d}|{d}[s{i}]'); bus.append(f'[s{i}]'); i += 1
for n, a, b, g in beds:
    inputs += ['-stream_loop', '-1', '-i', sfx(n)]; L = b - a; d = int(a * 1000)
    F.append(f'[{i}:a]aresample=48000,aformat=channel_layouts=stereo,atrim=0:{L:.3f},asetpts=PTS-STARTPTS,volume={g},afade=t=in:d=0.3,afade=t=out:st={max(0, L-0.4):.3f}:d=0.4,adelay={d}|{d}[s{i}]'); bus.append(f'[s{i}]'); i += 1
F.append(''.join(bus) + f'amix=inputs={len(bus)}:normalize=0,apad,atrim=0:{DUR}[bg]')
F.append('[bg][vk]sidechaincompress=threshold=0.06:ratio=2:attack=8:release=250[duck]')
F.append(f'[v]apad,atrim=0:{DUR}[vp]')
F.append('[vp][duck]amix=inputs=2:normalize=0,alimiter=limit=0.89,loudnorm=I=-14:TP=-1.5[a]')
open('mix_filter.txt', 'w').write(';'.join(F))
cmd = ['ffmpeg', '-y', '-loglevel', 'error', *inputs, '-filter_complex_script', 'mix_filter.txt',
       '-map', '0:v', '-map', '[a]', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '256k', '-ar', '48000', '-t', str(DUR), OUT]
subprocess.run(cmd, check=True)
print('ok', len(shots), 'shots', len(beds), 'beds')
