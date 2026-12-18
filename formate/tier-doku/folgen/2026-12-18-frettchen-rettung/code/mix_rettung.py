#!/usr/bin/env python3
"""Mix für Tier-Doku Rettungs-Reihe #1 (Frettchen): geschnittene Stimme + Musik (ab dem Swoosh) + SFX.
usage: MVOL=1.0 python3 mix_rettung.py <video_silent.mp4> <out.mp4>   (im code/-Ordner)
Bau-Zeiten in Roh-Zeit (words.json) -> N() auf den Schnitt; Intro/Outro direkt in Schnitt-Zeit.
Keine ElevenLabs-SFX: Trommelwirbel/Knall/Glitzer/Klingel synthetisch (intro-outro/code/sfx_synth.py), Pop + Whoosh aus der Bibliothek."""
import os, subprocess, sys, json
VID, OUT = sys.argv[1], sys.argv[2]
A = '../audio/'; S = A + 'sfx/'
MUSIC = os.environ.get('MUSIC', '../../../Musik/Better To Wait - mono ausgeglichen (Tier-Doku).mp3'); MVOL = float(os.environ.get('MVOL', '0.75'))
W1 = json.load(open('words.json')); W2 = json.load(open('words_cut.json'))
K = sorted([(w[1], W2[i][1]) for i, w in enumerate(W1)] + [(w[2], W2[i][2]) for i, w in enumerate(W1)])
def N(t):
    if t <= K[0][0]: return t
    if t >= K[-1][0]: return K[-1][1] + (t - K[-1][0])
    for (a0, b0), (a1, b1) in zip(K, K[1:]):
        if a0 <= t <= a1: return b0 + (b1 - b0) * (t - a0) / (a1 - a0) if a1 > a0 else b0
DUR = round(W2[-1][2] + 0.27, 3)
BURST, SW0, DROP1 = 2.4, 2.8, 3.68
ow = {w[0].strip('.,!?:'): w[1] for w in W2 if w[1] > 51.8}
PICK = 53.13 - 0.05; BUB = PICK + 0.3

ev = []  # (datei, zeit_schnitt, lautstärke)
# Intro: Karton ploppt mit Rauch auf, Kommentare, Trommelwirbel unter der Stimme, Knall
ev += [('pop.mp3', 0.0, 0.35), ('pop.mp3', 0.26, 0.15)]
ev += [('pop.mp3', 0.12 + k * 0.28, 0.18) for k in range(3)]
ev += [('trommelwirbel.wav', N(1.103) - 0.1, 0.42)]
ev += [('knall.wav', BURST, 0.42), ('pop.mp3', BURST, 0.45), ('glitzer.wav', BURST + 0.08, 0.28)]
ev += [('whoosh_fast.mp3', SW0 - 0.08, 0.5)]
ev += [('pop.mp3', 3.12, 0.15), ('pop.mp3', DROP1, 0.3)]          # rausheben, landen
# Bauten (Roh-Zeit)
P = 0.28
raw = [10.15, 10.3, 11.2, 12.45, 13.06, 21.55, 30.35, 30.7, 31.05, 31.62] + [31.85 + k * 0.17 for k in range(5)] + [33.45]
raw += [39.85, 40.3, 41.2, 42.05, 42.55, 43.15, 43.5, 51.6, 51.85, 52.0] + [52.3 + k * 0.06 for k in range(0, 5, 2)] + [52.7]
raw += [60.05, 60.5, 65.45] + [65.6 + k * 0.08 for k in range(0, 4, 2)] + [66.1 + k * 0.15 for k in range(4)]
ev += [('pop.mp3', N(t), P if i % 2 == 0 else 0.2) for i, t in enumerate(raw)]
# Outro: Klingeln (leiser, Nils 18.12.), Abheben, Sprechblase, Optionen, Button
ev += [('klingel.wav', 51.8, 0.16), ('klingel_kurz.wav', 52.47, 0.1)]
ev += [('pop.mp3', PICK, 0.2), ('pop.mp3', BUB, 0.3), ('pop.mp3', ow['Kornnatter'], 0.28), ('pop.mp3', ow['oder'], 0.18), ('pop.mp3', ow['Kanarienvogel'], 0.28), ('pop.mp3', ow['Schreib'], 0.3)]

inputs = ['-i', VID, '-i', A + 'voiceover_cut.wav', '-i', MUSIC]
MST = SW0  # Musik ab dem Wechsel ins Zimmer
F = ['[1:a]aresample=48000,aformat=channel_layouts=stereo,loudnorm=I=-16:TP=-3:LRA=11,asplit=2[v][vk]',
     f'[2:a]aresample=48000,aformat=channel_layouts=stereo,atrim=0:{DUR - MST:.3f},volume={MVOL},afade=t=in:d=0.6,afade=t=out:st={DUR - MST - 0.3:.3f}:d=0.3,adelay={int(MST*1000)}|{int(MST*1000)},asplit=2[m][mstem]']
bus = ['[m]']; i = 3
for f, t, g in ev:
    inputs += ['-i', S + f]; d = int(max(0, t) * 1000)
    F.append(f'[{i}:a]aresample=48000,aformat=channel_layouts=stereo,volume={g},adelay={d}|{d}[s{i}]'); bus.append(f'[s{i}]'); i += 1
F.append(''.join(bus) + f'amix=inputs={len(bus)}:normalize=0,apad,atrim=0:{DUR}[bg]')
F.append('[vk]apad[vkp]')
F.append('[bg][vkp]sidechaincompress=threshold=0.06:ratio=2:attack=8:release=250[duck]')
F.append(f'[v]apad,atrim=0:{DUR}[vp]')
F.append('[vp][duck]amix=inputs=2:normalize=0,alimiter=limit=0.89,loudnorm=I=-14:TP=-1.5[a]')
F.append(f'[mstem]apad,atrim=0:{DUR}[ms]')
open('mix_filter.txt', 'w').write(';'.join(F))
cmd = ['ffmpeg', '-y', '-loglevel', 'error', *inputs, '-filter_complex_script', 'mix_filter.txt',
       '-map', '0:v', '-map', '[a]', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '320k', '-ar', '48000', '-t', str(DUR), '-movflags', '+faststart', OUT,
       '-map', '[ms]', '-ar', '48000', '-t', str(DUR), 'musik_stem.wav']
subprocess.run(cmd, check=True)
print('ok', len(ev), 'sfx, dur', DUR)
