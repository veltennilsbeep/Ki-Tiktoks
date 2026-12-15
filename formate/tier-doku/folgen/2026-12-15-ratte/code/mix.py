#!/usr/bin/env python3
"""Mix cut voice-over + music + SFX for Tier-Doku #18 (Ratte) and mux onto the silent video.
usage: MUSIC=<file> MVOL=1.0 python3 mix.py <audio_dir> <video_silent.mp4> <out.mp4>
Cue times below are written in raw voice-over time (words.json); N() maps them onto the tight cut (words_cut.json).
Video endet 0,27 s nach dem letzten Wort; Musik nur in den letzten 0,3 s ausblenden."""
import os, subprocess, sys, json
OLD_DUR = 80.24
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
shots += [('pop', 0.1, 0.2)]                                                                                         # Boxtür
shots += [('pop', 18.75, P), ('pop', 19.08, P), ('pop', 19.45, 0.18)]                                               # Gestell, Wanne, Streu
shots += [('pop', 20.25 + k * 0.17, 0.2) for k in range(4)]                                                          # Gitterwände
shots += [('pop', 21.47, P), ('pop', 21.7, 0.18), ('pop', 21.72, 0.22), ('pop', 21.95, 0.18), ('pop', 22.14, P), ('pop', 22.5, 0.25)]   # Etagen, Rampen, Dach
shots += [('pop', 28.2, 0.18), ('pop', 28.5, P), ('pop', 29.25, 0.18), ('pop', 29.45, P)]                            # Hängematten
shots += [('pop', 30.3, P)]                                                                                         # Kletterseil
shots += [('pop', 37.56, 0.25), ('pop', 37.75, 0.25), ('pop', 38.05, 0.22), ('pop', 38.2, 0.2), ('pop', 38.4, 0.2)]  # Äste, Klötze
shots += [('pop', 44.65 + k * 0.1, 0.18) for k in range(4)] + [('pop', 46.09, P)]                                    # Buddelkiste, Erde
shots += [('pop', 47.3 + k * 0.14, 0.12) for k in range(4)]                                                          # Futter
shots += [('pop', 54.0, 0.25), ('pop', 56.49, P)]                                                                    # Tür, Rampe
shots += [('pop', 57.83 + k * 0.09, 0.13) for k in range(5)] + [('pop', 58.4, P), ('pop', 59.06, P)]                 # Brücke, Röhre, Tunnel
shots += [('pop', 64.59, P)] + [('pop', 65.56 + k * 0.1, 0.16) for k in range(4)] + [('pop', 67.07, P)]             # Kuschelhaus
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
