#!/usr/bin/env python3
"""Mix cut voice-over + music + SFX for Tier-Doku #7 (Kaiserpinguin) and mux onto the silent video.
usage: MUSIC=<file> MVOL=1.0 python3 mix.py <audio_dir> <video_silent.mp4> <out.mp4>
Cue times below are written in raw voice-over time (words.json); N() maps them onto the tight cut (words_cut.json)."""
import os, subprocess, sys, json
OLD_DUR = 115.525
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

scene_cuts = [9.43, 22.22, 38.08, 53.06, 66.27, 78.54, 87.92, 106.37]
shots = [('pop', 6.68, 0.35), ('schieben', 10.3, 0.3)]
_np = 31; shots += [('klick', 11.45 + (i / _np) / 1.15 * 1.3 + 0.08, 0.17) for i in range(0, _np, 3)]
shots += [('holz', 12.7, 0.3), ('holz', 12.85, 0.25)]
shots += [('schieben', 13.5 + (i / 25) / 1.2 * 1.65 + 0.15, 0.22) for i in range(0, 25, 4)]
shots += [('holz', 16.55, 0.4)] + [('pop', 16.85 + k * 0.32, 0.33) for k in range(3)]
shots += [('pop', 25.9, 0.3), ('klick', 26.3, 0.3), ('pop', 26.75, 0.35), ('woosh2', 27.1, 0.25), ('pop', 34.9, 0.3), ('pop', 35.3, 0.3)]
shots += [('holz', 44.75, 0.3)] + [('holz', 45.3 + k * 0.22, 0.24) for k in range(10)] + [('pop', 49.9 + k * 0.16, 0.28) for k in range(6)] + [('platsch', 50.95, 0.3)]
shots += [('rollo', 55.45, 0.4), ('auto', 56.0, 0.35)] + [('holz', 58.25 + i * 0.12, 0.22) for i in range(0, 24, 2)]
shots += [('schieben', 66.35, 0.3)] + [('holz', 70.55 + k * 0.1, 0.2) for k in range(0, 17, 2)]
shots += [('woosh2', 72.5, 0.22), ('pop', 72.95, 0.25), ('pop', 73.25, 0.25), ('schieben', 73.05, 0.25), ('schieben', 73.45, 0.22), ('laub', 74.1, 0.35)]
shots += [('woosh2', 75.95, 0.32), ('schieben', 76.95, 0.3), ('laub', 77.75, 0.5), ('pop', 77.8, 0.3)]
shots += [('auto', 84.0, 0.4), ('auto', 87.9, 0.4)]
shots += [('woosh2', 92.95, 0.2)] + [('holz', 93.95 + k * 0.07, 0.16) for k in range(0, 50, 6)] + [('schieben', 94.95, 0.25)]
shots += [('holz', 96.35 + k * 0.1, 0.2) for k in range(16)] + [('pop', 97.7, 0.3)]
shots += [('holz', 98.5 + r * 0.255, 0.22) for r in range(10)] + [('holz', 98.65 + r * 0.255, 0.16) for r in range(10)]
shots += [('klick', 101.6, 0.3), ('klick', 101.95, 0.3), ('holz', 104.0, 0.5), ('pop', 104.05, 0.35)]
shots += [('whoosh', c - 0.1, 0.18) for c in scene_cuts]
shots = [(n, N(t), g) for n, t, g in shots]
beds = [('sommer', 0, 22.22, 0.12), ('maschine', 7.0, 9.4, 0.06), ('maschine', 17.9, 22.22, 0.05), ('wind', 27.1, 38.08, 0.16), ('voegel', 22.22, 38.08, 0.05),
        ('blubbern', 43.4, 44.6, 0.2), ('einfuellen', 48.0, 49.3, 0.35), ('knabbern', 53.3, 55.2, 0.22), ('voegel', 53.06, 66.27, 0.05),
        ('wind', 66.27, 84.43, 0.07), ('schneeschritte', 85.6, 88.0, 0.12), ('maschine', 101.6, 104.3, 0.07), ('wind', 91.0, 106.3, 0.05)]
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
