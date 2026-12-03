# Tonmischung #07 Fahrrad – nur echte Aufnahmen (Mixkit/Ians Sammlungen), keine ElevenLabs-SFX
import subprocess, os
U = "/mnt/user-data/uploads/Erfindungen bauen Format/"; A7 = U + "Audio 07 Fahrrad/sfx/mixkit_%s.mp3"
OUT = "/tmp/work/audio7/"; DUR = 78.92
S = {'hammer': A7 % 830, 'woodhit': A7 % 2182, 'wrench': A7 % 853, 'click': A7 % 1131, 'lock': A7 % 2857, 'air': A7 % 1489,
     'wfast': A7 % 1490, 'wcine': A7 % 1492, 'wq': A7 % 1464, 'wfly': A7 % 1469, 'wwind': A7 % 1474, 'wheel': A7 % 1613, 'pedals': A7 % 1611,
     'street': A7 % 1603, 'gravel': A7 % 1608, 'bell': A7 % 595, 'ding': A7 % 1609, 'crash': A7 % 1555, 'planks': A7 % 3141, 'tooldrop': A7 % 835,
     'hiya': A7 % 2259, 'city': A7 % 2465, 'birds': A7 % 2467, 'pop': A7 % 2357, 'pclick': A7 % 2364, 'sparkle': A7 % 2350, 'metalhit': A7 % 833,
     'balloon': A7 % 1020, 'trans': A7 % 3161,
     'wf': U + 'Sound effects/whoosh_fast.mp3', 'wa': U + 'Sound effects/whoosh_air.mp3', 'thud': U + 'Audio 01 Fliegendes Handy/sfx_thud.mp3', 'screw': U + 'Audio 01 Fliegendes Handy/sfx_screw.mp3'}
E = []
def e(k, t, g=-18, d=0.6, o=0.0): E.append((k, t, g, d, o))
# ---------- STUFE 1 Laufmaschine
e('wf', 0.05, -16); e('woodhit', 1.15, -19, 0.4)
e('wheel', 0.5, -24, 1.6); e('lock', 2.35, -20, 0.3); e('lock', 2.6, -20, 0.3)
for i in range(2):
    for k in range(3): e('hammer', 3.0 + i * 0.95 + (k + 1) * 0.25 - 0.01, -12, 0.35)
e('click', 4.95, -17, 0.2); e('wa', 5.7, -20, 0.5); e('woodhit', 6.5, -21, 0.3)
e('lock', 7.25, -16, 0.3); e('pclick', 7.45, -19, 0.15); [e('screw', 7.45 + k * 0.18, -19, 0.2) for k in range(3)]
e('wa', 8.0, -21, 0.5); e('woodhit', 8.55, -21, 0.3); e('wq', 9.1, -19, 0.4)
[e('pclick', 9.6 + i * 0.06, -26, 0.1) for i in range(8)]
e('wheel', 10.4, -21, 4.9); e('pop', 11.65, -21, 0.3)
# ---------- STUFE 2 Pedale
e('wcine', 14.45, -18, 0.8); e('air', 15.2, -23, 0.5)
e('wq', 16.5, -20, 0.4); e('hammer', 17.0, -15, 0.3); e('hammer', 17.3, -15, 0.3); e('screw', 17.35, -18, 0.3)
e('wfly', 17.9, -23, 0.5); e('wq', 18.2, -20, 0.4); e('hammer', 18.5, -16, 0.3); e('hammer', 18.75, -16, 0.3)
e('screw', 18.95, -18, 0.3); e('screw', 19.15, -19, 0.3); e('click', 19.35, -19, 0.2); e('click', 19.55, -19, 0.2); e('pclick', 19.7, -22, 0.12); e('pclick', 19.9, -22, 0.12)
e('thud', 20.35, -19, 0.3); e('pedals', 20.5, -15, 6.3); e('wheel', 20.5, -25, 6.2); e('pop', 20.85, -21, 0.3)
# ---------- STUFE 3 Hochrad
e('wwind', 26.9, -16, 1.0); e('planks', 27.5, -22, 1.0); e('wheel', 27.3, -20, 1.5); e('click', 28.8, -18, 0.2)
e('wrench', 29.0, -24, 2.6); [e('pclick', 29.0 + i * 0.132, -27, 0.08) for i in range(20)]
e('air', 31.55, -20, 0.5); e('lock', 31.95, -18, 0.3); e('wq', 32.0, -20, 0.5); e('wheel', 32.35, -26, 0.5); e('lock', 32.55, -20, 0.3); e('click', 32.65, -18, 0.2)
e('pclick', 32.75, -22, 0.12); e('pclick', 32.87, -22, 0.12); e('gravel', 33.4, -18, 4.5); e('pop', 33.65, -21, 0.3)
e('sparkle', 36.45, -24, 0.9); e('crash', 37.88, -11, 1.2); e('thud', 37.9, -12, 0.5); e('wfly', 38.05, -18, 0.7)
# ---------- STUFE 4 Kette
e('planks', 39.45, -20, 1.0); e('wcine', 39.4, -18, 0.8)
[e('lock', 40.95 + i * 0.13, -22, 0.25) for i in range(8)]; [e('pclick', 41.85 + i * 0.08, -24, 0.1) for i in range(4)]
e('click', 41.95, -18, 0.2); e('wq', 42.0, -20, 0.4); e('wq', 42.15, -21, 0.4); [e('screw', 42.62 + i * 0.07, -22, 0.15) for i in range(4)]
[e('pclick', 42.75 + i * 0.06, -28, 0.08) for i in range(9)]; e('click', 43.35, -18, 0.2); e('lock', 43.75, -18, 0.3); e('lock', 44.0, -18, 0.3)
e('wq', 44.35, -20, 0.4); e('lock', 44.75, -16, 0.3); [(e('click', 44.82 + k * 0.22, -18, 0.15), e('screw', 44.85 + k * 0.22, -23, 0.15)) for k in range(5)]
e('wq', 46.2, -20, 0.4); e('lock', 46.6, -16, 0.3)
[e('click', 47.45 + i * 0.12, -26, 0.1) for i in range(18)]; e('wrench', 47.4, -26, 2.2); e('lock', 49.9, -14, 0.3)
e('pop', 50.05, -20, 0.3); e('pedals', 50.0, -17, 2.3); e('wheel', 50.0, -21, 2.4); e('pop', 52.65, -20, 0.3)
e('wq', 52.4, -20, 0.4); e('lock', 52.9, -18, 0.3); e('screw', 52.95, -18, 0.35); 
e('gravel', 55.5, -13, 4.1); e('pop', 56.25, -22, 0.3); e('tooldrop', 59.05, -16, 0.6)
# ---------- STUFE 5 Luftreifen
e('wcine', 59.4, -18, 0.8); e('air', 60.0, -23, 0.5); e('wq', 60.6, -18, 0.4); e('wq', 60.85, -18, 0.4); e('pop', 59.65, -21, 0.3)
e('wrench', 61.2, -27, 1.6); e('air', 63.1, -24, 0.5); e('air', 63.45, -24, 0.5)
e('lock', 64.9, -18, 0.3); e('screw', 65.2, -18, 0.35); e('air', 65.0, -22, 0.5)
[e('air', 65.92 + k * 0.22, -15, 0.2) for k in range(3)]; e('balloon', 66.0, -27, 0.6)
e('thud', 66.5, -20, 0.3); e('wheel', 66.6, -24, 1.9); e('thud', 67.4, -26, 0.3); e('pop', 66.75, -21, 0.3)
e('wq', 68.75, -22, 0.4); e('lock', 68.95, -18, 0.3); e('click', 69.05, -19, 0.2); e('lock', 69.3, -18, 0.3)
e('wq', 69.65, -22, 0.4); e('bell', 70.05, -12, 1.2); e('wq', 70.25, -22, 0.4); e('click', 70.55, -14, 0.2); e('sparkle', 70.6, -20, 0.9)
e('trans', 70.5, -16, 1.0)
# ---------- PAYOFF Gasse
e('city', 71.0, -26, 4.2, 3.0); e('birds', 71.0, -27, 4.2, 2.0); e('street', 71.0, -17, 3.9)
e('trans', 74.45, -16, 1.0); e('sparkle', 75.0, -18, 1.2)
E = [(k, (t * 1.8 / 2.48 if t < 2.48 else t - 0.68), g, d, o) for (k, t, g, d, o) in E]
args = ['ffmpeg', '-y', '-v', 'error']
for k, _, _, _, o in E: args += ['-ss', str(o), '-i', S[k]]
fl = []; lab = []
for i, (k, st, g, d, o) in enumerate(E):
    fo = min(0.15, d * 0.4)
    fl.append(f"[{i}:a]aresample=44100,aformat=channel_layouts=stereo,atrim=0:{d},afade=t=in:d=0.02,afade=t=out:st={max(0, d - fo)}:d={fo},volume={g}dB,adelay={int(st * 1000)}|{int(st * 1000)}[s{i}]"); lab.append(f"[s{i}]")
fl.append(''.join(lab) + f"amix=inputs={len(lab)}:normalize=0,apad=whole_dur={DUR},atrim=0:{DUR}[sfx]")
open(OUT + 'filter.txt', 'w').write(';'.join(fl))
subprocess.run(args + ['-filter_complex_script', OUT + 'filter.txt', '-map', '[sfx]', '-c:a', 'pcm_s16le', OUT + 'sfx.wav'], check=True)
VO = U + 'Audio 07 Fahrrad/voiceover.mp3'
# Satz 1 ("Du willst schneller sein als zu Fuß.") und den Laufrad-Satz herausschneiden
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', VO, '-i', VO, '-filter_complex', "[0:a]atrim=2.40:73.80,asetpts=PTS-STARTPTS,afade=t=out:st=71.25:d=0.15,adelay=1720|1720[a];[1:a]atrim=78.98:82.0,asetpts=PTS-STARTPTS,afade=t=in:d=0.06,adelay=74300|74300[b];[a][b]amix=inputs=2:normalize=0,loudnorm=I=-16:TP=-1.5:LRA=11,aresample=44100,aformat=channel_layouts=stereo", OUT + 'vo_n.wav'], check=True)
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-stream_loop', '-1', '-i', U + 'Musik/It s Not Me.mp3', '-af', f"loudnorm=I=-25:TP=-3,aresample=44100,aformat=channel_layouts=stereo,atrim=0:{DUR},volume='if(gt(t,74.4),1.6,1)':eval=frame,afade=t=out:st={DUR - 1.6}:d=1.6", OUT + 'mus.wav'], check=True)
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', OUT + 'vo_n.wav', '-i', OUT + 'mus.wav', '-i', OUT + 'sfx.wav', '-filter_complex', f'[0:a]apad=whole_dur={DUR}[v];[v][1:a][2:a]amix=inputs=3:normalize=0,alimiter=limit=0.95,atrim=0:{DUR}[a]', '-map', '[a]', '-c:a', 'aac', '-b:a', '192k', OUT + 'final_audio.m4a'], check=True)
print('mixed', len(E), 'events')
