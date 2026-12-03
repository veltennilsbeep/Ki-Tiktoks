#!/usr/bin/env python3
"""Mix cut voice-over + music + SFX for Tier-Doku #5 (Schildkröte) and mux onto the silent video.
usage: MUSIC=<file> MVOL=1.0 python3 mix.py <audio_dir> <video_silent.mp4> <out.mp4>
Cue times below are written in raw voice-over time (words.json); N() maps them onto the tight cut (words_cut.json)."""
import os, subprocess, sys, json
OLD_DUR = 118.18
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

scene_cuts = [5.82, 14.57, 26.84, 41.56, 57.12, 66.64, 77.36, 93.23, 114.74]
shots = [('laub', 2.9, 0.35), ('laub', 3.6, 0.35), ('laub', 4.2, 0.3),
         ('holz', 6.45, 0.35), ('holz', 6.9, 0.35), ('holz', 7.3, 0.35), ('holz', 7.75, 0.35),
         ('holz', 21.65, 0.3), ('holz', 21.82, 0.28), ('holz', 21.98, 0.28), ('holz', 22.14, 0.28), ('klick', 22.35, 0.25), ('holz', 22.95, 0.3),
         ('schieben', 29.5, 0.25), ('klick', 30.5, 0.35), ('pop', 41.9, 0.3), ('pop', 46.5, 0.25),
         ('pop', 50.03, 0.3), ('pop', 50.85, 0.3), ('pop', 51.57, 0.3), ('pop', 52.04, 0.3),
         ('laub', 60.25, 0.35), ('holz', 60.95, 0.3), ('platsch', 62.9, 0.22),
         ('holz', 70.95, 0.3), ('schieben', 71.6, 0.25), ('laub', 72.0, 0.3), ('laub', 72.6, 0.3), ('laub', 73.2, 0.3), ('laub', 74.7, 0.35), ('holz', 76.9, 0.25),
         ('pop', 85.7, 0.2), ('pop', 88.2, 0.33), ('klick', 88.9, 0.25),
         ('pop', 98.35, 0.3), ('holz', 98.6, 0.25), ('holz', 98.9, 0.25), ('laub', 99.85, 0.3), ('laub', 100.35, 0.35),
         ('whoosh', 107.0, 0.18), ('pop', 108.07, 0.33), ('klick', 108.3, 0.3), ('schieben', 108.8, 0.28), ('klick', 114.4, 0.3), ('pop', 115.1, 0.3)]
shots += [('whoosh', c - 0.1, 0.2) for c in scene_cuts]
shots = [(n, N(t), g) for n, t, g in shots]
beds = [('voegel', 0, 14.57, 0.07), ('voegel', 14.57, 26.84, 0.04), ('regen', 26.84, 41.56, 0.22), ('voegel', 41.56, 57.12, 0.07),
        ('sommer', 57.12, 66.64, 0.18), ('grillen', 66.64, 77.36, 0.16), ('voegel', 77.36, 93.23, 0.05), ('voegel', 114.74, OLD_DUR, 0.07),
        ('knabbern', 43.3, 45.0, 0.3), ('knabbern', 53.1, 56.7, 0.25), ('knabbern', 114.74, 115.9, 0.25),
        ('giessen', 61.15, 61.8, 0.28), ('giessen', 63.8, 64.7, 0.32)]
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
