#!/usr/bin/env python3
"""Mix cut voice-over + music + SFX for Tier-Doku #22 (Kornnatter) and mux onto the silent video.
usage: MUSIC=<file> MVOL=1.0 python3 mix.py <audio_dir> <video_silent.mp4> <out.mp4>
Cue times below are written in raw voice-over time (words.json); N() maps them onto the tight cut (words_cut.json).
Video endet 0,27 s nach dem letzten Wort; Musik nur in den letzten 0,3 s ausblenden."""
import os, subprocess, sys, json
OLD_DUR = 82.423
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
shots += [('pop', 0.25, 0.22)]                                                                                         # Deckel der Faunabox
shots += [('pop', 8.42, 0.2), ('pop', 8.65, P), ('pop', 8.95, P)]                                                      # Mäusebox weg, Brett, Schale
shots += [('pop', 10.15, 0.2), ('pop', 11.55, 0.18), ('pop', 12.4, 0.18)]                                              # Gefrierfach auf, Maus landet, ins Wasser
shots += [('pop', 24.95, P), ('pop', 25.1, 0.22), ('pop', 25.2, 0.2), ('pop', 25.38, 0.25), ('pop', 25.55, 0.2), ('pop', 25.65, 0.2)]   # Unterschrank
shots += [('pop', 26.3, P), ('pop', 26.42, 0.22), ('pop', 26.55, 0.22), ('pop', 26.62, 0.2), ('pop', 26.9, 0.25), ('pop', 27.15, 0.2)]  # Holzwände, Deckel
shots += [('pop', 27.75, 0.25), ('pop', 27.95, 0.25), ('pop', 28.58, P)]                                               # Glastüren, Schloss
shots += [('pop', 34.35, P), ('pop', 35.5, 0.25), ('pop', 36.9, 0.2), ('pop', 38.2, 0.2)]                              # Lampe, an, Thermometer
shots += [('pop', 44.35, P), ('pop', 44.48, 0.25), ('pop', 44.72, P), ('pop', 46.72, P), ('pop', 48.3, 0.22)]          # Höhlen, Erde
shots += [('pop', 54.6, P), ('pop', 55.0, P), ('pop', 55.45, P), ('pop', 55.95, P)]                                    # Äste
shots += [('pop', 57.6 + k * 0.11, 0.13) for k in range(6)] + [('pop', 58.1 + k * 0.12, 0.2) for k in range(4)]      # Ranken, Pflanzen
shots += [('pop', 63.45, P), ('pop', 64.35, 0.25), ('pop', 64.88, P)]                                                  # Box, Moos, Deckel
shots += [('pop', 71.72, P), ('pop', 72.25, 0.22)]                                                                     # Schale, Wasser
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
