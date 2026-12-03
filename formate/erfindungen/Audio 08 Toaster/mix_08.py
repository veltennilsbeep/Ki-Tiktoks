# Tonmischung #08 Toaster – nur echte Aufnahmen (Mixkit/Ians Sammlungen im Repo), keine ElevenLabs-SFX
import subprocess, os, glob
R = os.environ.get('REPO', '/home/claude/Ki-Tiktoks') + '/'
def mx(i):
    f = glob.glob(R + f'**/mixkit_{i}.mp3', recursive=True); return f[0]
OUT = '/tmp/work/audio/'; DUR = 81.8
A1 = R + 'formate/erfindungen/Audio 01 Fliegendes Handy/'
S = {'wq': mx(1464), 'wfly': mx(1469), 'wwind': mx(1474), 'wfast': mx(1490), 'wcine': mx(1492), 'pclick': mx(2364), 'trans': mx(3161),
     'wrench': mx(853), 'woodhit': mx(2182), 'metalhit': mx(833), 'tooldrop': mx(835), 'plate': mx(3158), 'click': mx(1131), 'lock': mx(2857), 'gear': mx(2858),
     'fire': mx(1329), 'firewhoosh': mx(1345), 'powerup': mx(2600), 'epop': mx(2365), 'glitch': mx(2595), 'sparks': mx(2598), 'static': mx(1453), 'crackle': mx(1455),
     'switch': mx(2585), 'cspring': mx(736), 'spring': mx(2302), 'pop': mx(2357), 'sparkle': mx(2350), 'birds': mx(2467), 'pour': mx(1310), 'tick': mx(1054),
     'screw': A1 + 'sfx_screw.mp3', 'thud': A1 + 'sfx_thud.mp3'}
E = []
def e(k, t, g=-18, d=0.6, o=0.0): E.append((k, t, g, d, o))
# ---------- STUFE 1 Röstgabel
e('wq', 0.0, -18, 0.5); e('wrench', 0.2, -28, 1.6); [e('pclick', t, -19, 0.12) for t in (0.8, 1.0, 1.21)]; e('click', 1.9, -16, 0.25)
e('wq', 2.05, -21, 0.4); e('woodhit', 2.55, -20, 0.3); e('click', 3.75, -17, 0.25); e('wrench', 2.6, -27, 1.2); [e('pclick', 2.7 + i * 0.22, -26, 0.1) for i in range(5)]
e('wcine', 3.95, -20, 0.7); e('wq', 4.45, -19, 0.4); e('thud', 5.2, -24, 0.3)
e('wfly', 5.4, -21, 0.6); e('plate', 6.25, -22, 0.6); e('firewhoosh', 6.2, -18, 0.8); e('fire', 6.4, -17, 8.8)
e('wwind', 10.3, -26, 1.0); e('crackle', 13.05, -22, 1.4)
# ---------- STUFE 2 Eisendraht
e('firewhoosh', 15.0, -18, 0.6); e('wfly', 15.2, -18, 0.7); e('tooldrop', 15.9, -24, 0.6); e('wq', 15.6, -19, 0.5); e('pclick', 16.5, -18, 0.15)
e('wrench', 16.8, -26, 3.5); [e('pclick', 16.9 + i * 0.27, -27, 0.1) for i in range(13)]
e('lock', 23.85, -19, 0.3); e('lock', 23.97, -19, 0.3); e('wq', 23.9, -22, 0.5); e('click', 24.15, -19, 0.2); e('click', 24.78, -17, 0.2)
e('screw', 25.0, -18, 0.4); e('screw', 25.25, -18, 0.4)
e('powerup', 26.4, -17, 1.3); e('static', 26.8, -27, 5.0); e('glitch', 30.0, -22, 0.4); e('glitch', 30.9, -22, 0.4)
e('epop', 31.84, -11, 0.6); e('metalhit', 31.86, -20, 0.4); e('sparks', 31.9, -16, 0.9); e('wfast', 32.2, -21, 0.6)
# ---------- STUFE 3 Nickel-Chrom
e('wq', 33.8, -20, 0.5); e('wrench', 34.6, -26, 1.1); e('powerup', 35.9, -21, 1.1); e('tick', 36.1, -22, 2.2)
e('wcine', 38.6, -19, 0.9); e('thud', 39.6, -18, 0.3); e('screw', 39.75, -18, 0.35); e('screw', 40.0, -18, 0.35)
e('wq', 40.0, -21, 0.4); [e('screw', 40.5 + i * 0.2, -19, 0.2) for i in range(4)]; e('wq', 41.0, -22, 0.4); e('pclick', 41.55, -20, 0.12)
e('wfast', 44.45, -20, 0.5); e('wq', 44.9, -21, 0.4); e('thud', 46.35, -22, 0.25); e('firewhoosh', 46.85, -18, 0.5); e('pop', 46.9, -20, 0.3)
# ---------- STUFE 4 Wendeklappen
[e('pclick', 48.0 + i * 0.08, -24, 0.1) for i in range(4)]; e('wq', 48.2, -20, 0.5); e('gear', 48.5, -20, 0.4); e('gear', 48.8, -20, 0.4)
e('screw', 49.15, -19, 0.35); e('screw', 49.4, -19, 0.35)
e('wq', 50.3, -21, 0.5); e('lock', 50.92, -18, 0.25); e('wq', 51.5, -21, 0.5); e('lock', 52.33, -18, 0.25)
e('tick', 53.8, -22, 2.6); e('fire', 54.2, -21, 2.6, 2.0)
# ---------- STUFE 5 Automatik
e('wfly', 56.95, -18, 0.7); e('wq', 57.4, -20, 0.5); e('lock', 57.95, -19, 0.25); e('wq', 58.15, -21, 0.4); e('thud', 58.8, -24, 0.25); e('powerup', 58.9, -21, 1.0)
e('wq', 61.1, -21, 0.4); e('click', 61.45, -19, 0.2); e('gear', 61.25, -20, 0.5); e('cspring', 62.3, -24, 0.8)
e('wq', 63.45, -21, 0.4); e('screw', 63.8, -18, 0.35); e('gear', 64.2, -17, 0.6); e('switch', 65.42, -12, 0.3)
e('wq', 66.6, -21, 0.4); e('screw', 67.05, -18, 0.35); e('static', 68.5, -27, 2.8); e('click', 71.72, -14, 0.25)
e('spring', 72.22, -13, 0.6); e('cspring', 72.24, -17, 0.7); e('wfast', 72.27, -19, 0.6); e('click', 71.95, -18, 0.2)
[e('lock', 72.35 + i * 0.075 + 0.28, -25, 0.15) for i in range(18)]; e('thud', 73.5, -22, 0.25)
# ---------- PAYOFF Küche + Held
e('trans', 73.9, -22, 1.0); e('birds', 74.0, -24, 3.8, 2.0); e('gear', 74.3, -19, 0.5); e('switch', 74.78, -18, 0.25); e('pour', 74.9, -21, 1.6)
e('spring', 76.36, -14, 0.6); e('pop', 76.38, -19, 0.3)
e('trans', 77.3, -22, 1.0); e('sparkle', 78.0, -19, 1.4)
args = ['ffmpeg', '-y', '-v', 'error']
for k, _, _, _, o in E: args += ['-ss', str(o), '-i', S[k]]
fl = []; lab = []
for i, (k, st, g, d, o) in enumerate(E):
    fo = min(0.15, d * 0.4)
    fl.append(f"[{i}:a]aresample=44100,aformat=channel_layouts=stereo,atrim=0:{d},afade=t=in:d=0.02,afade=t=out:st={max(0, d - fo)}:d={fo},volume={g}dB,adelay={int(st * 1000)}|{int(st * 1000)}[s{i}]"); lab.append(f"[s{i}]")
fl.append(''.join(lab) + f"amix=inputs={len(lab)}:normalize=0,apad=whole_dur={DUR},atrim=0:{DUR}[sfx]")
open(OUT + 'filter.txt', 'w').write(';'.join(fl))
subprocess.run(args + ['-filter_complex_script', OUT + 'filter.txt', '-map', '[sfx]', '-c:a', 'pcm_s16le', OUT + 'sfx.wav'], check=True)
VO = R + 'formate/erfindungen/Audio 08 Toaster/voiceover.mp3'
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', VO, '-af', 'loudnorm=I=-16:TP=-1.5:LRA=11,aresample=44100,aformat=channel_layouts=stereo', OUT + 'vo_n.wav'], check=True)
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-stream_loop', '-1', '-i', R + 'formate/erfindungen/Musik/It s Not Me.mp3', '-af', f"loudnorm=I=-25:TP=-3,aresample=44100,aformat=channel_layouts=stereo,atrim=0:{DUR},volume='if(gt(t,77.6),1.6,1)':eval=frame,afade=t=out:st={DUR - 1.6}:d=1.6", OUT + 'mus.wav'], check=True)
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', OUT + 'vo_n.wav', '-i', OUT + 'mus.wav', '-i', OUT + 'sfx.wav', '-filter_complex', f'[0:a]apad=whole_dur={DUR}[v];[v][1:a][2:a]amix=inputs=3:normalize=0,alimiter=limit=0.95,atrim=0:{DUR}[a]', '-map', '[a]', '-c:a', 'aac', '-b:a', '192k', OUT + 'final_audio.m4a'], check=True)
print('mixed', len(E), 'events')
