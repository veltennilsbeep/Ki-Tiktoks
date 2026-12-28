#!/usr/bin/env python3
"""Mix für Tier-Doku Rettungs-Reihe #10 (Igel): geschnittene Stimme + Musik (ab Sekunde 0) + SFX.
usage: MVOL=1.0 python3 mix_rettung.py <video_silent.mp4> <out.mp4>   (im code/-Ordner)
Bau-Zeiten in Roh-Zeit (words.json) -> N() auf den Schnitt; Intro/Outro direkt in Schnitt-Zeit.
Keine ElevenLabs-SFX: Trommelwirbel/Loot-Ticken/Loot-Knall/Klingel synthetisch, Loot-Riser/-Jingle/-Glitzer/-Erscheinen = Mixkit 869/952/867/2350 (intro-outro/code/sfx_synth.py), Pop + Whoosh aus der Bibliothek."""
import os, subprocess, sys, json
VID, OUT = sys.argv[1], sys.argv[2]
A = '../audio/'; S = A + 'sfx/'
MUSIC = os.environ.get('MUSIC', '../../../Musik/Better To Wait - mono ausgeglichen (Tier-Doku).mp3'); MVOL = float(os.environ.get('MVOL', '0.9'))
W1 = json.load(open('words.json')); W2 = json.load(open('words_cut.json'))
K = sorted([(w[1], W2[i][1]) for i, w in enumerate(W1)] + [(w[2], W2[i][2]) for i, w in enumerate(W1)])
def N(t):
    if t <= K[0][0]: return t
    if t >= K[-1][0]: return K[-1][1] + (t - K[-1][0])
    for (a0, b0), (a1, b1) in zip(K, K[1:]):
        if a0 <= t <= a1: return b0 + (b1 - b0) * (t - a0) / (a1 - a0) if a1 > a0 else b0
DUR = round(W2[-1][2] + 0.27, 3)
# Intro-Zeiten wie in rettung_timeline.js (C): Knall auf „Igel“
BURST = W2[9][1]; SW0 = BURST + 0.4; LIFT0 = BURST + 0.72; DROP1 = BURST + 1.28
io = next(i for i, w in enumerate(W2) if w[0] == 'Telefon') - 1; O0 = W2[io][1]
ow = {w[0].strip('.,!?:'): w[1] for w in W2[io:]}
PICK = W2[io + 4][1] - 0.05; BUB = PICK + 0.3

# Nils 18.12.: alle SFX auf EINEN Pegel – jede Datei wird auf dieselbe max. Momentan-Lautheit gebracht (T LUFS, Stimme liegt bei -16),
# nur leiser (db < 0) ist erlaubt, nie lauter.
from sfxlevel import mmax
T = -31.0
LV = {}
def G(f, db=0.0, t0=None):
    if f not in LV: LV[f] = mmax(S + f)
    return round(10 ** (((T if t0 is None else t0) + min(0.0, db) - LV[f]) / 20), 4)
# Ausnahme Lootbox-Intro (Nils 19.12.): die Loot-Effekte liegen über dem SFX-Einheitspegel (T_LOOT, ~8 dB unter der Stimme),
# sonst gehen sie unter der Musik (-29 LUFS) unter und der Moment knallt nicht.
T_LOOT = -24.0
ev = []  # (datei, zeit_schnitt, faktor)
# Intro: Karton ploppt mit Rauch auf, Kommentare, Trommelwirbel unter der Stimme, Knall
# Lootbox-Ton (Nils 19.12.: „wie bei einer Lootbox, richtig befriedigend“): Glitzer-Erscheinen, Glücksrad-Ticken + Glitzer-Riser
# bis genau auf den Namen, dort satter Knall + Belohnungs-Jingle + Feen-Glitzer. Trommelwirbel bleibt leise als Bett.
ev += [('pop.mp3', 0.0, G('pop.mp3')), ('loot_erscheinen.mp3', 0.0, G('loot_erscheinen.mp3', -4, T_LOOT), 0.15)]
ev += [('pop.mp3', 0.12 + k * 0.28, G('pop.mp3', -3)) for k in range(3)]
ev += [('trommelwirbel.wav', N(W1[3][1]) - 0.05, G('trommelwirbel.wav', -9))]
ev += [('loot_ticks.wav', BURST - 1.5, G('loot_ticks.wav', -3, T_LOOT)), ('loot_riser.mp3', BURST - 1.45, G('loot_riser.mp3', -3, T_LOOT))]
ev += [('loot_knall.wav', BURST, G('loot_knall.wav', 0, T_LOOT)), ('loot_reward.mp3', BURST + 0.03, G('loot_reward.mp3', -2, T_LOOT)), ('loot_glitter.mp3', BURST + 0.15, G('loot_glitter.mp3', -5, T_LOOT))]
ev += [('whoosh_fast.mp3', SW0 - 0.08, G('whoosh_fast.mp3', -2))]
ev += [('pop.mp3', LIFT0, G('pop.mp3', -4)), ('pop.mp3', DROP1, G('pop.mp3'))]          # rausheben, landen
# Bauten (Roh-Zeit), genau wie in rettung_timeline.js (stateAt)
TW = lambda i: W1[i][1]
M = lambda a, b: a + 0.6 * (b - a)                                                                          # Pop, wenn das Teil fast steht
raw = [TW(29) + 0.08, TW(38), TW(43)]                                                                      # Waage, Futterschale, Milchschale
raw += [M(TW(70) - 0.05, TW(72) + 0.25)]                                                                    # Gehege: Boden
raw += [M(TW(73) + k * 0.12, TW(75) + 0.15 + k * 0.12) for k in range(4)]                                    # 4 Wände
raw += [M(TW(77) - 0.05, TW(78) + 0.25), M(TW(79) - 0.1, TW(80) + 0.35)]                                     # Tür, Riegel
raw += [TW(81) + 0.12, TW(81) + 0.2, TW(81) + 0.28]                                                          # Waage, Schale, Wasser im Gehege
raw += [M(TW(96) - 0.05, TW(97) + 0.1)] + [M(TW(98) + k * 0.08, TW(99) + 0.1 + k * 0.08) for k in (0, 2)]     # Wühlkiste: Boden, Wände
raw += [TW(100) + 0.15, TW(103) + 0.1]                                                                       # Laub, Mehlwürmer
raw += [M(TW(129) - 0.05, TW(130) + 0.15)] + [M(TW(131) + k * 0.1, TW(132) + 0.15 + k * 0.1) for k in range(4)]   # Igelhaus: Boden, Wände
raw += [M(TW(134) - 0.05, TW(135) + 0.1), M(TW(135) + 0.1, TW(136) + 0.05), M(TW(136), TW(137) + 0.05), M(TW(137), TW(138) + 0.2), TW(144) + 0.25]   # Dach, Gang, Laubnest
raw.sort()
ev += [('pop.mp3', N(t), G('pop.mp3', 0 if i % 2 == 0 else -3)) for i, t in enumerate(raw)]
# Kanarienvogel singt laut (Bibliothek: meine-schule/Wald/sfx/voegel_morgen.mp3 ab 3,3 s), auf SFX-Pegel
SING0 = N(TW(119) - 0.1 + 0.3); SING1 = N(TW(125) + 0.2)
ev += [('voegel_morgen.mp3', SING0, G('voegel_morgen.mp3', -2), 3.3, round(SING1 - SING0, 2))]
# Outro: Klingeln (leise), Abheben, Sprechblase, Optionen, Button
ev += [('klingel.wav', O0 - 0.05, G('klingel.wav', -3)), ('klingel_kurz.wav', O0 + 0.62, G('klingel_kurz.wav', -5))]
ev += [('pop.mp3', PICK, G('pop.mp3', -3)), ('pop.mp3', BUB, G('pop.mp3')), ('pop.mp3', ow['Ratte'], G('pop.mp3')), ('pop.mp3', ow['oder'], G('pop.mp3', -3)), ('pop.mp3', ow['Leopardgecko'], G('pop.mp3')), ('pop.mp3', ow['Schreib'], G('pop.mp3'))]
print('SFX-Pegel (max. Momentan-Lautheit der Dateien):', {k: round(v, 1) for k, v in LV.items()}, '-> Ziel', T)

inputs = ['-i', VID, '-i', A + 'voiceover_cut.wav', '-i', MUSIC]
MST = 0.0  # Musik läuft ab Sekunde 0 (Nils 19.12.), auch unter Trommelwirbel und Knall
F = ['[1:a]aresample=48000,aformat=channel_layouts=stereo,loudnorm=I=-16:TP=-3:LRA=11,asplit=2[v][vk]',
     f'[2:a]aresample=48000,aformat=channel_layouts=stereo,atrim=0:{DUR - MST:.3f},volume={MVOL},afade=t=in:d=0.05,afade=t=out:st={DUR - MST - 0.3:.3f}:d=0.3,adelay={int(MST*1000)}|{int(MST*1000)},asplit=2[m][mstem]']
bus = ['[m]']; i = 3
for e in ev:
    f, t, g = e[:3]; off = e[3] if len(e) > 3 else 0.0; dur = e[4] if len(e) > 4 else None   # off: Datei erst ab off s abspielen, dur: Länge (mit Ausblenden)
    inputs += ['-i', S + f]; d = int(max(0, t) * 1000)
    tr = f',atrim=0:{dur},afade=t=in:d=0.08,afade=t=out:st={dur - 0.25}:d=0.25' if dur else ''
    F.append(f'[{i}:a]aresample=48000,aformat=channel_layouts=stereo,atrim=start={off},asetpts=PTS-STARTPTS{tr},volume={g},adelay={d}|{d}[s{i}]'); bus.append(f'[s{i}]'); i += 1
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
