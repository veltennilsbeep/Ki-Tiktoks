#!/usr/bin/env python3
"""Mix cut voice-over + music + SFX for Tier-Doku #20 (Bartagame) and mux onto the silent video.
usage: MUSIC=<file> MVOL=1.0 python3 mix.py <audio_dir> <video_silent.mp4> <out.mp4>
Cue times below are written in raw voice-over time (words.json); N() maps them onto the tight cut (words_cut.json).
Video endet 0,27 s nach dem letzten Wort; Musik nur in den letzten 0,3 s ausblenden."""
import os, subprocess, sys, json
OLD_DUR = 73.645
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
shots += [('pop', 0.15, 0.2), ('pop', 10.12, 0.25)]                                                                  # Boxtür, Salat weg
shots += [('pop', 12.3, P)] + [('pop', 12.45 + k * 0.12, 0.2) for k in range(4)] + [('pop', 13.4, 0.2)]           # Kräuterkasten, Erde
shots += [('pop', 14.75, 0.25), ('pop', 15.45, 0.25), ('pop', 15.98, 0.25), ('pop', 19.4, 0.2)]                     # Pflanzen, Maßband
shots += [('pop', 22.75, 0.18), ('pop', 24.4, 0.18)]                                                                 # Klebeband
shots += [('pop', 25.45, P)] + [('pop', 25.95 + k * 0.1, 0.18) for k in range(3)] + [('pop', 26.25, 0.2)]          # Unterschrank
shots += [('pop', t, 0.22) for t in (26.45, 26.6, 26.75, 26.85, 27.05, 27.25)] + [('pop', 27.6, 0.22), ('pop', 27.8, 0.22)]   # Holzwände, Glas
shots += [('pop', 33.95, P), ('pop', 34.95, 0.25), ('pop', 36.0, 0.2), ('pop', 37.35, P)]                           # Lampen, an, Stein
shots += [('pop', 43.35, P), ('pop', 44.6, 0.15)] + [('pop', 46.45 + k * 0.2, 0.2) for k in range(8)]              # Sand, Steine
shots += [('pop', 52.55 + k * 0.12, 0.22) for k in range(3)] + [('pop', 53.15 + k * 0.13, 0.22) for k in range(3)] + [('pop', 54.0, P)]   # Felswand, Stufen, Ast
shots += [('pop', 60.65, P)] + [('pop', 61.0 + k * 0.1, 0.1) for k in range(6)] + [('pop', 64.05, P), ('pop', 64.3, 0.15), ('pop', 64.55, 0.15)]   # Schale, Heimchen, Kräuter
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
