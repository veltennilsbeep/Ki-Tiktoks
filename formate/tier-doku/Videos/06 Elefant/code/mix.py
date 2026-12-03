#!/usr/bin/env python3
"""Mix cut voice-over + music + SFX for Tier-Doku #6 (Elefant) and mux onto the silent video.
usage: MUSIC=<file> MVOL=1.0 python3 mix.py <audio_dir> <video_silent.mp4> <out.mp4>
Cue times below are written in raw voice-over time (words.json); N() maps them onto the tight cut (words_cut.json)."""
import os, subprocess, sys, json
OLD_DUR = 120.5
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

scene_cuts = [8.44, 20.36, 26.35, 41.16, 45.5, 59.32, 62.15, 70.37, 83.87, 93.75, 101.7, 113.28, 116.89]
shots = [('laub', 9.25 + k * 0.2 + j * 0.12 + 0.05, 0.18) for k in range(5) for j in (0, 2, 4, 6)]
shots += [('holz', 11.7 + k * 0.18 + 0.1, 0.3) for k in range(5)] + [('holz', 11.7 + k * 0.18 + 0.6, 0.22) for k in range(5)] + [('schieben', 13.05, 0.25)]
shots += [('schieben', 15.3, 0.28), ('schieben', 15.7, 0.25)]
shots += [('pop', 23.4, 0.35), ('cartoonsplash', 25.2, 0.45), ('platsch', 25.3, 0.3),
          ('schieben', 29.05, 0.32), ('schieben', 29.7, 0.3)] + [('klick', 31.25 + r * 0.5 + w * 0.1, 0.18) for r in range(4) for w in (0, 2)]
shots += [('pop', 33.15, 0.3), ('platsch2', 35.9, 0.35), ('platsch', 36.6, 0.25),
          ('schieben', 46.3, 0.3), ('platsch2', 46.9, 0.3), ('schieben', 47.65, 0.25), ('platsch2', 49.4, 0.3), ('platsch', 49.9, 0.28)]
shots += [('holz', 53.5 + k * 0.17, 0.22) for k in range(10)]
shots += [('knabbern', 59.8, 0.4), ('rollo', 62.2, 0.4), ('auto', 62.6, 0.35)] + [('klick', 64.4 + k * 0.2, 0.18) for k in range(4)] + [('schieben', 65.05 + l * 0.28, 0.22) for l in range(4)]
shots += [('laub', 66.65 + l * 0.6, 0.3) for l in range(3)] + [('pop', 76.05 + k * 0.22, 0.3) for k in range(4)] + [('pop', 77.45, 0.33), ('laub', 78.95, 0.3), ('laub', 79.3, 0.3), ('schieben', 81.45, 0.2)]
shots += [('klick', 87.0 + k * 0.4, 0.2) for k in range(5)] + [('holz', 89.3, 0.3), ('holz', 89.7, 0.25), ('holz', 90.1, 0.25)]
shots += [('pop', 102.2, 0.35), ('schieben', 104.2, 0.35), ('gitter', 105.95, 0.3), ('gitter', 106.8, 0.3), ('gitter', 107.4, 0.25), ('schieben', 108.1, 0.3)]
shots += [('klick', 108.8 + k * 0.1, 0.16) for k in range(9)] + [('klick', 110.4, 0.35), ('pop', 112.1, 0.25)]
shots += [('whoosh', c - 0.1, 0.18) for c in scene_cuts]
shots = [(n, N(t), g) for n, t, g in shots]
_n = 61; _a, _b = N(13.6), N(15.9)
shots += [('klick', _a + (i / _n / 1.15) * (_b - _a) + 0.03, 0.17) for i in range(0, _n, 3)]
beds = [('voegel', 0, 20.36, 0.07), ('sommer', 20.36, 59.32, 0.14), ('voegel', 59.32, 93.75, 0.06),
        ('einfuellen', 34.25, 35.4, 0.35), ('blubbern', 35.9, 41.0, 0.12), ('einfuellen', 90.4, 91.1, 0.3), ('giessen', 91.5, 93.6, 0.15),
        ('knabbern', 81.5, 83.8, 0.2)]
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
