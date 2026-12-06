#!/usr/bin/env python3
"""Mix cut voice-over + music + SFX for Tier-Doku #8 (Katze) and mux onto the silent video.
usage: MUSIC=<file> MVOL=1.0 python3 mix.py <audio_dir> <video_silent.mp4> <out.mp4>
Cue times below are written in raw voice-over time (words.json); N() maps them onto the tight cut (words_cut.json).
Video endet 0,27 s nach dem letzten Wort; Musik nur in den letzten 0,3 s ausblenden."""
import os, subprocess, sys, json
OLD_DUR = 106.432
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
# Bau-Fortschritt in Schnitt-Zeit (wie U() in der Timeline): Teil i von n zwischen a und b
def U(a, b, u): return N(a) + u * (N(b) - N(a))

scene_cuts = [4.76, 15.85, 20.62, 32.5, 48.26, 54.9, 63.2, 76.79, 87.62, 98.56]
shots = [('klick', 0.08, 0.25), ('miau', 0.55, 0.32)]
shots += [('holz', 7.0 + k * 0.4 + 0.2, 0.3) for k in range(5)] + [('holz', 10.05, 0.32)]
shots += [('klick', None, 0.16, U(11.5, 13.65, k / 18 / 1.05)) for k in range(0, 18, 3)] + [('pop', 13.75, 0.3)]
shots += [('pop', 22.65, 0.32)] + [('holz', None, 0.2, U(23.55, 24.8, k / 18 / 1.1)) for k in range(0, 18, 3)]
shots += [('holz', 25.3 + k * 0.28, 0.28) for k in range(3)] + [('pop', 26.05, 0.28)]
shots += [('schieben', None, 0.22, U(30.7, 32.3, k / 5)) for k in range(5)]
shots += [('pop', 42.85, 0.3), ('klick', 43.85, 0.3)] + [('pop', 44.7 + k * 0.4, 0.3) for k in range(3)] + [('schluck', 47.0, 0.45)]
shots += [('boing', 50.75, 0.22)]
shots += [('holz', 57.1, 0.3)] + [('pop', 58.2 + k * 0.22, 0.26) for k in range(7)]
shots += [('klick', 66.35, 0.3), ('klick', 69.55, 0.3)]
shots += [('holz', 71.05 + k * 0.11, 0.2) for k in range(0, 8, 2)] + [('schieben', 72.3 + k * 0.3, 0.22) for k in range(4)] + [('pop', 74.15, 0.3)]
shots += [('holz', 79.9, 0.35), ('pop', 80.35, 0.25), ('pop', 80.45, 0.3), ('pop', 81.25, 0.3), ('pop', 81.9, 0.3), ('pop', 82.5, 0.3), ('kaching', 83.15, 0.18)]
shots += [('schieben', 93.95, 0.3), ('schieben', 94.55, 0.25), ('pop', 95.8, 0.3), ('klick', 96.2, 0.3), ('laub', 96.4, 0.25)]
shots += [('pop', 100.75, 0.4)]
shots += [('whoosh', c - 0.1, 0.16) for c in scene_cuts]
shots = [(s[0], N(s[1]) if s[1] is not None else s[3], s[2]) for s in shots]
beds = [('kratzen', 16.4, 20.6, 0.22), ('kratzen', 28.6, 32.45, 0.2), ('wasser', 44.9, 48.25, 0.14), ('grillen', 48.26, 54.9, 0.12),
        ('knabbern', 60.2, 61.7, 0.2), ('voegel', 63.2, 69.0, 0.1), ('voegel', 70.5, 76.79, 0.06)]
beds = [(n, N(a), N(b) if b < OLD_DUR else DUR, g) for n, a, b, g in beds]

MUSIC = os.environ.get('MUSIC', os.path.join(A, 'musik.mp3')); MVOL = os.environ.get('MVOL', '1.0')
inputs = ['-i', VID, '-i', os.path.join(A, os.environ.get('VOICE', 'voiceover_cut.wav')), '-i', MUSIC]
F = ['[1:a]aresample=48000,aformat=channel_layouts=stereo,loudnorm=I=-16:TP=-3:LRA=11,asplit=2[v][vk]',
     f'[2:a]aresample=48000,aformat=channel_layouts=stereo,atrim=0:{DUR},volume={MVOL},afade=t=in:d=0.5,afade=t=out:st={DUR-0.3}:d=0.3[m]']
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
