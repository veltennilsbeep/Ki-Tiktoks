# Tonmischung #09 Föhn – nur echte Aufnahmen (Mixkit/Ians Sammlungen im Repo), keine ElevenLabs-SFX
import subprocess, os, glob
R = os.environ.get('REPO', '/home/claude/Ki-Tiktoks') + '/'
def mx(i):
    f = glob.glob(R + f'**/mixkit_{i}.mp3', recursive=True); return f[0]
OUT = '/tmp/work/audio/'; DUR = 66.3
A1 = R + 'formate/erfindungen/Audio 01 Fliegendes Handy/'
S = {'wq': mx(1464), 'wfly': mx(1469), 'wwind': mx(1474), 'wfast': mx(1490), 'wcine': mx(1492), 'pclick': mx(2364), 'trans': mx(3161),
     'wrench': mx(853), 'woodhit': mx(2182), 'metalhit': mx(833), 'tooldrop': mx(835), 'plate': mx(3158), 'click': mx(1131), 'lock': mx(2857), 'gear': mx(2858),
     'fire': mx(1329), 'firewhoosh': mx(1345), 'powerup': mx(2600), 'epop': mx(2365), 'glitch': mx(2595), 'sparks': mx(2598), 'static': mx(1453), 'crackle': mx(1455),
     'switch': mx(2585), 'cspring': mx(736), 'spring': mx(2302), 'pop': mx(2357), 'sparkle': mx(2350), 'birds': mx(2467), 'pour': mx(1310), 'tick': mx(1054),
     'screw': A1 + 'sfx_screw.mp3', 'thud': A1 + 'sfx_thud.mp3', 'prop': A1 + 'sfx_propeller.mp3', 'paper': mx(2388), 'paperfall': mx(386), 'tape': mx(2995), 'wind': mx(1474), 'breeze': mx(2427), 'blow': mx(2660), 'hum': mx(1553), 'doorclick': mx(1564), 'shut': mx(196), 'spin': mx(2650)}
E = []
def e(k, t, g=-18, d=0.6, o=0.0): E.append((k, t, g, d, o))
# ---------- STUFE 1 Pappfächer
e('wq', 0.0, -19, 0.5); [e('paper', 0.3 + i * 0.32, -22, 0.25) for i in range(6)]; e('wq', 2.85, -20, 0.5); e('woodhit', 3.55, -19, 0.3); e('tape', 3.6, -20, 0.8)
[e('blow', 4.7 + i * 0.4, -24, 0.35) for i in range(10)]; e('breeze', 4.8, -26, 4.4); e('tick', 9.2, -22, 1.6); e('thud', 10.1, -22, 0.3)
e('wfast', 11.5, -19, 0.6)
# ---------- STUFE 2 Motor + Propeller
e('wfly', 12.3, -18, 0.7); e('thud', 13.05, -22, 0.25); e('wq', 13.3, -20, 0.5); e('click', 14.75, -17, 0.2); e('screw', 14.95, -18, 0.5)
e('wq', 15.9, -22, 0.5); e('screw', 17.3, -19, 0.35); e('screw', 17.55, -19, 0.35); e('wq', 17.2, -21, 0.4); e('lock', 18.85, -16, 0.3)
e('powerup', 19.2, -19, 1.0); e('prop', 19.3, -21, 18.6); e('wind', 20.4, -24, 17.4); e('wwind', 24.4, -24, 1.0)
# ---------- STUFE 3 Heizdraht
e('wfly', 25.5, -19, 0.6); e('pclick', 26.75, -18, 0.15); e('wrench', 26.9, -27, 2.6); [e('pclick', 27.0 + i * 0.25, -27, 0.1) for i in range(10)]
e('wq', 29.9, -21, 0.5); e('click', 30.85, -18, 0.2); e('powerup', 31.6, -18, 1.1); e('static', 32.0, -28, 5.9); e('fire', 33.4, -27, 4.4)
e('crackle', 37.6, -18, 0.6); e('glitch', 37.9, -20, 0.4); e('spin', 37.9, -22, 0.8)
# ---------- STUFE 4 Gehäuse
e('wfly', 38.95, -18, 0.8); e('plate', 40.3, -20, 0.5); e('wq', 41.0, -21, 0.5); [e('screw', 41.75 + i * 0.28, -19, 0.35) for i in range(3)]
e('wfly', 42.9, -20, 0.6); [e('screw', 43.7 + i * 0.25, -19, 0.3) for i in range(2)]; e('wq', 44.15, -22, 0.4); e('switch', 44.95, -12, 0.3)
e('prop', 40.4, -22, 27.2); e('wind', 41.2, -25, 4.6)
e('wcine', 45.4, -21, 0.8); e('thud', 46.4, -24, 0.3); e('static', 47.0, -24, 3.0); e('crackle', 47.8, -20, 2.0); e('fire', 48.0, -22, 1.9); e('firewhoosh', 49.9, -20, 0.6)
# ---------- STUFE 5 Bimetall
e('wq', 50.15, -20, 0.6); e('screw', 51.0, -18, 0.5); e('sparkle', 51.5, -23, 0.9); e('tick', 53.4, -24, 2.0)
e('click', 55.42, -12, 0.25); e('sparks', 55.43, -20, 0.5); e('gear', 56.6, -22, 0.5); e('click', 57.6, -12, 0.25); e('powerup', 57.65, -21, 0.9)
e('wind', 46.0, -26, 9.2); e('wind', 57.8, -24, 5.2)
# ---------- PAYOFF Bad + Held
e('trans', 58.7, -22, 1.0); e('breeze', 59.4, -24, 3.6); e('trans', 62.95, -22, 1.0); e('sparkle', 63.6, -19, 1.4)
args = ['ffmpeg', '-y', '-v', 'error']
for k, _, _, _, o in E: args += ['-ss', str(o), '-i', S[k]]
fl = []; lab = []
for i, (k, st, g, d, o) in enumerate(E):
    fo = min(0.15, d * 0.4)
    fl.append(f"[{i}:a]aresample=44100,aformat=channel_layouts=stereo,atrim=0:{d},afade=t=in:d=0.02,afade=t=out:st={max(0, d - fo)}:d={fo},volume={g}dB,adelay={int(st * 1000)}|{int(st * 1000)}[s{i}]"); lab.append(f"[s{i}]")
fl.append(''.join(lab) + f"amix=inputs={len(lab)}:normalize=0,apad=whole_dur={DUR},atrim=0:{DUR}[sfx]")
open(OUT + 'filter.txt', 'w').write(';'.join(fl))
subprocess.run(args + ['-filter_complex_script', OUT + 'filter.txt', '-map', '[sfx]', '-c:a', 'pcm_s16le', OUT + 'sfx.wav'], check=True)
VO = R + 'formate/erfindungen/Audio 09 Foehn/voiceover.mp3'
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', VO, '-af', 'loudnorm=I=-16:TP=-1.5:LRA=11,aresample=44100,aformat=channel_layouts=stereo', OUT + 'vo_n.wav'], check=True)
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-stream_loop', '-1', '-i', R + 'formate/erfindungen/Musik/It s Not Me.mp3', '-af', f"loudnorm=I=-25:TP=-3,aresample=44100,aformat=channel_layouts=stereo,atrim=0:{DUR},volume='if(gt(t,63.4),1.6,1)':eval=frame,afade=t=out:st={DUR - 0.35}:d=0.35", OUT + 'mus.wav'], check=True)
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', OUT + 'vo_n.wav', '-i', OUT + 'mus.wav', '-i', OUT + 'sfx.wav', '-filter_complex', f'[0:a]apad=whole_dur={DUR}[v];[v][1:a][2:a]amix=inputs=3:normalize=0,alimiter=limit=0.95,atrim=0:{DUR}[a]', '-map', '[a]', '-c:a', 'aac', '-b:a', '192k', OUT + 'final_audio.m4a'], check=True)
print('mixed', len(E), 'events')
