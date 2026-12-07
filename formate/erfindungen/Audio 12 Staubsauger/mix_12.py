# Tonmischung #12 Staubsauger – nur echte Aufnahmen (Mixkit/Sammlungen im Repo), keine ElevenLabs-SFX, keine Whooshes
# Stimme: voiceover.mp3 (ElevenLabs Jan, eleven_v4), Pausen > 0,12 s auf 0,1 s gekürzt (cut_vo.py), atempo 1,05 -> -16 LUFS
# Musik fest 12 LU unter der Stimme (-28 LUFS, auf der fertigen Musikspur mit ebur128 gemessen)
import subprocess, os, glob, math
R = os.environ.get('REPO', '/home/claude/ki-tiktoks') + '/'
HERE = R + 'formate/erfindungen/Audio 12 Staubsauger/'
def mx(i):
    return glob.glob(R + f'**/mixkit_{i}.mp3', recursive=True)[0]
OUT = '/tmp/work/audio/'; DUR = 62.55
A1 = R + 'formate/erfindungen/Audio 01 Fliegendes Handy/'
S = {'hammer': mx(833), 'wood': mx(2182), 'metal': mx(2177), 'creak': mx(195), 'hiss': mx(1890), 'gear2': mx(2858), 'clink': mx(154), 'drop': mx(835),
     'fanstart': mx(1832), 'hum': mx(2504), 'switch': mx(2585), 'mclick': mx(1131), 'tape': mx(2995), 'cloth': mx(1898), 'dirt': mx(402), 'sand': mx(1494),
     'glass': mx(2836), 'knock': mx(197), 'spin': mx(2646), 'stop': mx(1811), 'wind': mx(2658), 'tickfast': mx(1063), 'pop': mx(3000), 'screw': A1 + 'sfx_screw.mp3'}
E = []
def e(k, t, g=-18, d=0.6, o=0.0): E.append((k, t, g, d, o))
# ---------- STUFE 1 Blasebalg (Bretter fliegen ab Bild 1 ein)
e('wood', 0.33, -16, 0.4); e('wood', 0.66, -18, 0.4); e('cloth', 0.6, -19, 0.9)
for h in [1.45, 1.74, 2.03, 2.32, 2.61, 2.9]: e('hammer', h - 0.01, -14, 0.3)
e('creak', 3.35, -22, 0.9); e('metal', 3.58, -20, 0.3); e('screw', 3.62, -18, 0.8)
e('creak', 5.5, -19, 0.5); e('hiss', 5.58, -17, 0.9); e('dirt', 6.15, -18, 1.2); e('sand', 6.3, -22, 1.0); e('hiss', 9.6, -26, 1.0)
# ---------- STUFE 2 Handsauger
e('mclick', 11.45, -20, 0.2); e('knock', 12.38, -20, 0.25)
e('creak', 13.15, -20, 1.1); e('hiss', 13.3, -24, 1.4)
e('cloth', 16.3, -18, 0.9); e('tape', 17.38, -19, 0.6)
e('drop', 19.83, -20, 0.4); e('mclick', 20.5, -19, 0.2)
# Pumpen: Frequenz 1,3 -> 3,2 Hz (wie pumpPh in der Szene)
def sm(x): x = min(1, max(0, x)); return x * x * (3 - 2 * x)
ph = 0.0; x = 21.0; nxt = 0.5
while x < 23.4:
    f = 1.3 + (3.2 - 1.3) * sm((x - 21.0) / 2.0); ph += f / 600; x += 1 / 600
    if ph >= nxt: e('creak', x - 0.05, -23, 0.22); e('hiss', x - 0.03, -27, 0.25); nxt += 1.0
e('tickfast', 21.6, -25, 1.9)
# ---------- STUFE 3 Motor + Beutel
e('metal', 25.58, -17, 0.4); e('drop', 26.33, -19, 0.4); e('screw', 26.45, -20, 0.3); e('screw', 26.77, -20, 0.3)
e('clink', 27.28, -20, 0.4); e('screw', 27.35, -22, 0.35); e('metal', 28.18, -19, 0.3); e('mclick', 28.5, -19, 0.2); e('mclick', 28.68, -19, 0.2)
e('switch', 28.58, -14, 0.25); e('fanstart', 28.6, -19, 0.9); e('hum', 29.2, -27, 12.7); e('spin', 29.2, -30, 12.5)
e('dirt', 30.8, -26, 6.5); e('cloth', 32.0, -20, 0.7); e('tape', 32.55, -20, 0.5); e('hiss', 32.75, -22, 0.9)
e('stop', 40.3, -21, 0.8)
# ---------- STUFE 4 Zyklon
e('cloth', 41.75, -20, 0.6); e('switch', 41.45, -16, 0.25)
e('glass', 43.7, -18, 0.6); e('mclick', 43.76, -20, 0.2); e('mclick', 45.68, -19, 0.2)
e('switch', 45.88, -14, 0.25); e('fanstart', 45.9, -19, 0.9); e('hum', 46.5, -27, 16.05); e('spin', 46.5, -31, 16.05); e('wind', 46.2, -30, 10.0)
e('sand', 46.4, -25, 2.6); e('dirt', 46.5, -27, 2.4)
for k in range(9): e('pop', 52.95 + k * 0.17, -27, 0.25)
# ---------- PAYOFF + Held
e('dirt', 57.3, -21, 2.4); e('sand', 57.4, -24, 2.2); e('pop', 58.1, -26, 0.25)
args = ['ffmpeg', '-y', '-v', 'error']
for kk, _, _, _, o in E: args += ['-ss', str(o), '-i', S[kk]]
fl = []; lab = []
for i, (kk, st, g, d, o) in enumerate(E):
    d = min(d, DUR - st); fo = min(0.15, d * 0.4)
    fl.append(f"[{i}:a]aresample=44100,aformat=channel_layouts=stereo,atrim=0:{d},afade=t=in:d=0.02,afade=t=out:st={max(0, d - fo)}:d={fo},volume={g}dB,adelay={int(st * 1000)}|{int(st * 1000)}[s{i}]"); lab.append(f"[s{i}]")
fl.append(''.join(lab) + f"amix=inputs={len(lab)}:normalize=0,apad=whole_dur={DUR},atrim=0:{DUR},afade=t=out:st={DUR - 0.3}:d=0.3[sfx]")
os.makedirs(OUT, exist_ok=True); open(OUT + 'filter.txt', 'w').write(';'.join(fl))
subprocess.run(args + ['-filter_complex_script', OUT + 'filter.txt', '-map', '[sfx]', '-c:a', 'pcm_s16le', OUT + 'sfx.wav'], check=True)
# Stimme: geschnittene Fassung (cut_vo.py -> vo_cut.wav), atempo 1,05, -16 LUFS – Stimme ungefiltert
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', OUT + 'vo_cut.wav', '-af', 'atempo=1.05,loudnorm=I=-16:TP=-1.5:LRA=11,aresample=44100,aformat=channel_layouts=stereo', OUT + 'vo_n.wav'], check=True)
VO_LUFS = -16; MUSIK_UNTER_STIMME = 12
def lufs(f):
    o = subprocess.run(['ffmpeg', '-nostats', '-i', f, '-af', 'ebur128', '-f', 'null', '-'], capture_output=True, text=True).stderr
    return float([l for l in o.splitlines() if ' I:' in l][-1].split()[1])
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-stream_loop', '-1', '-i', R + 'formate/erfindungen/Musik/It s Not Me.mp3', '-af', f"aresample=44100,aformat=channel_layouts=stereo,atrim=0:{DUR}", OUT + 'mus_raw.wav'], check=True)
gain = (VO_LUFS - MUSIK_UNTER_STIMME) - lufs(OUT + 'mus_raw.wav')
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', OUT + 'mus_raw.wav', '-af', f"volume={gain:.2f}dB,afade=t=out:st={DUR - 0.3}:d=0.3", OUT + 'mus.wav'], check=True)
print('Musik', round(lufs(OUT + 'mus.wav'), 1), 'LUFS, Stimme', round(lufs(OUT + 'vo_n.wav'), 1), 'LUFS, SFX', round(lufs(OUT + 'sfx.wav'), 1), 'LUFS')
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', OUT + 'vo_n.wav', '-i', OUT + 'mus.wav', '-i', OUT + 'sfx.wav', '-filter_complex', f'[0:a]apad=whole_dur={DUR}[v];[v][1:a][2:a]amix=inputs=3:normalize=0,alimiter=limit=0.95,atrim=0:{DUR}[a]', '-map', '[a]', '-c:a', 'aac', '-b:a', '192k', OUT + 'final_audio.m4a'], check=True)
print('mixed', len(E), 'events')
