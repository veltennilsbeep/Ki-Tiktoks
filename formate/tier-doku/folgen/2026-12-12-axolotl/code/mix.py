#!/usr/bin/env python3
"""Mix cut voice-over + music + SFX for Tier-Doku #15 (Axolotl) and mux onto the silent video.
usage: MUSIC=<file> MVOL=1.0 python3 mix.py <audio_dir> <video_silent.mp4> <out.mp4>
Cue times below are written in raw voice-over time (words.json); N() maps them onto the tight cut (words_cut.json).
Video endet 0,27 s nach dem letzten Wort; Musik nur in den letzten 0,3 s ausblenden."""
import os, subprocess, sys, json
OLD_DUR = 85.721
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

# Nils (06.12.): nur noch Plopp, wenn etwas gebaut wird oder aufploppt – sonst keine SFX
P = 0.3
shots = []
shots += [('pop', 0.15, 0.2), ('pop', 2.5, P), ('pop', 6.1, 0.12), ('pop', 6.72, 0.12)]                          # Deckel, Kies-Sack, Steinchen
shots += [('pop', 13.3, P), ('pop', 13.5, 0.18), ('pop', 13.75, 0.16), ('pop', 14.15, 0.22), ('pop', 14.35, 0.18)]  # Unterschrank
shots += [('pop', 14.95, P)] + [('pop', 15.05 + k * 0.2, 0.16) for k in range(2)] + [('pop', 15.7, 0.2), ('pop', 15.95, 0.18)]   # Glas, Rahmen, Schlauch
shots += [('pop', 25.65, 0.22)]                                                                                     # Sand
shots += [('pop', 38.45, P), ('pop', 38.72, P), ('pop', 40.4, P), ('pop', 41.0, 0.18), ('pop', 41.15, 0.18)]      # Lüfter, Kühlgerät, Schläuche
shots += [('pop', 49.3 + k * 0.26, 0.2) for k in range(3)] + [('pop', 50.75, P)] + [('pop', 52.1 + k * 0.16, 0.14) for k in range(4)]   # Steine, Röhre, Pflanzen
shots += [('pop', 56.45, P), ('pop', 61.05, P), ('pop', 61.6, 0.18)]                                                # starker Filter, Schwammfilter
shots += [('pop', 72.5, P), ('pop', 72.85, 0.16)]                                                                    # Schale, Würmer
shots = [(s[0], N(s[1]) if s[1] is not None else s[3], s[2]) for s in shots]
beds = []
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
       '-map', '0:v', '-map', '[a]', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '320k', '-ar', '48000', '-t', str(DUR), '-movflags', '+faststart', OUT]
subprocess.run(cmd, check=True)
print('ok', len(shots), 'shots', len(beds), 'beds', 'dur', DUR)
