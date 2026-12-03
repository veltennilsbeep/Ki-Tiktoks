#!/usr/bin/env python3
"""Mix cut voice-over + music + SFX for Tier-Doku #3 (Kaninchen) and mux onto the silent video.
usage: MUSIC=<file> MVOL=1.0 python3 mix.py <audio_dir> <video_silent.mp4> <out.mp4>
Cue times below are written in raw voice-over time (words.json); N() maps them onto the tight cut (words_cut.json)."""
import os, subprocess, sys, json
OLD_DUR = 114.67
A, VID, OUT = sys.argv[1], sys.argv[2], sys.argv[3]
_W1 = json.load(open('words_v2.json')); _W2 = json.load(open('words_cut_v2.json'))
_K = sorted([(w[1], _W2[i][1]) for i, w in enumerate(_W1)] + [(w[2], _W2[i][2]) for i, w in enumerate(_W1)])
def N(t):
    if t <= _K[0][0]: return t
    if t >= _K[-1][0]: return _K[-1][1] + (t - _K[-1][0])
    for (a0, b0), (a1, b1) in zip(_K, _K[1:]):
        if a0 <= t <= a1: return b0 + (b1 - b0) * (t - a0) / (a1 - a0) if a1 > a0 else b0
DUR = round(N(OLD_DUR), 3)
sfx = lambda n: os.path.join(A, 'sfx', n + '.mp3')

scene_cuts = [6.38, 13.82, 17.68, 22.96, 33.41, 39.01, 45.66, 54.13, 57.58, 60.53, 66.21, 71.22, 78.14, 84.34, 88.66, 96.14, 104.62, 106.74, 110.896]
pops = [20.55, 20.8, 72.8, 96.3, 104.9]
woods = [46.1, 46.3, 46.5, 46.7, 47.4, 61.0, 61.2, 61.4, 61.6, 72.3, 86.55]
shots = [('gitter', 6.6, 0.35), ('gitter', 7.5, 0.3), ('gitter', 8.3, 0.3), ('schieben', 17.95, 0.4), ('schieben', 33.8, 0.35),
         ('saege', 47.5, 0.4), ('rollo', 84.65, 0.55), ('whoosh', 109.6, 0.25)]
shots += [('whoosh', c - 0.1, 0.2) for c in scene_cuts]
shots += [('pop', p, 0.36) for p in pops]
shots += [('holz', w, 0.35) for w in woods]
shots = [(n, N(t), g) for n, t, g in shots]
beds = [('voegel', 0, 78.14, 0.12), ('sommer', 78.14, OLD_DUR, 0.22),
        ('laub', 55.2, 57.55, 0.3), ('laub', 64.9, 66.2, 0.32), ('knabbern', 74.6, 78.1, 0.3), ('knabbern', 103.2, OLD_DUR, 0.24)]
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
