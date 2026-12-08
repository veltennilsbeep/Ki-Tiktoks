# Tonmischung #13 Wasserkocher – nur echte Aufnahmen (Mixkit/Sammlungen im Repo), keine ElevenLabs-SFX, keine Whooshes
# Stimme: voiceover.mp3 (ElevenLabs Jan, eleven_v4), Pausen > 0,12 s auf 0,1 s gekürzt (cut_vo.py), atempo 1,05 -> -16 LUFS, ungefiltert
# Musik fest 12 LU unter der Stimme (-28 LUFS, auf der fertigen Musikspur mit ebur128 gemessen)
import subprocess, os, glob
R = os.environ.get('REPO', '/home/claude/ki-tiktoks') + '/'
def mx(i):
    return glob.glob(R + f'**/mixkit_{i}.mp3', recursive=True)[0]
OUT = '/tmp/work/audio/'; DUR = 60.44
A1 = R + 'formate/erfindungen/Audio 01 Fliegendes Handy/'
S = {'switch': mx(2585), 'mclick': mx(1131), 'hiss': mx(1890), 'boil': mx(1321), 'stone': mx(403), 'metal': mx(2177), 'pour': mx(1324), 'pourmug': mx(1310),
     'wood': mx(2182), 'fire': mx(1330), 'tickfast': mx(1063), 'gear2': mx(2858), 'spin': mx(2646), 'static': mx(1453), 'splash': mx(1311), 'knock': mx(197),
     'clink': mx(154), 'cloth': mx(1898), 'crackle': mx(1455), 'pop': mx(3000), 'hammer': mx(833), 'drop': mx(835), 'screw': A1 + 'sfx_screw.mp3'}
E = []
def e(k, t, g=-18, d=0.6, o=0.0): E.append((k, t, g, d, o))
def loop(k, t0, t1, g, seglen, o=0.3):
    t = t0
    while t < t1 - 0.2: e(k, t, g, min(seglen, t1 - t), o); t += seglen - 0.25
# ---------- HAKEN: Kanne kocht, KLACK
loop('boil', 0.0, 2.35, -25, 5.0); e('hiss', 0.0, -25, 1.6); e('hiss', 1.2, -27, 1.1)
e('switch', 2.26, -10, 0.3); e('mclick', 2.27, -14, 0.25)
# ---------- STUFE 1 Topf + Feuer
for k in range(3): e('stone', 5.33 + k * 0.3, -19, 0.35, 0.2)
e('metal', 6.08, -17, 0.4); e('pour', 6.0, -18, 1.35)
for k in range(4): e('wood', 8.18 + k * 0.28, -20, 0.3)
loop('fire', 9.2, 15.5, -21, 6.0, 1.0)
loop('boil', 10.8, 15.4, -24, 5.0); e('tickfast', 11.4, -25, 1.6)
# ---------- STUFE 2 Tauchsieder
e('wood', 15.4, -23, 0.35); e('stone', 15.45, -24, 0.4, 0.2); e('metal', 16.0, -19, 0.35)
e('metal', 16.25, -22, 0.3); e('gear2', 16.9, -24, 0.4); e('gear2', 17.6, -24, 0.4); e('metal', 18.0, -21, 0.3)
e('spin', 18.2, -27, 1.35); e('wood', 19.83, -20, 0.3); e('cloth', 19.8, -25, 0.5); e('mclick', 20.33, -20, 0.2)
e('static', 20.05, -28, 1.2); e('hiss', 21.0, -25, 1.4)
e('splash', 22.55, -18, 0.9); loop('boil', 22.9, 26.0, -23, 5.0); e('hiss', 23.2, -27, 1.6)
e('metal', 24.55, -20, 0.35); e('knock', 24.6, -23, 0.25)
# ---------- STUFE 3 Kanne
e('metal', 26.25, -25, 0.3); e('knock', 27.95, -20, 0.25); e('metal', 28.1, -20, 0.35)
e('metal', 29.12, -17, 0.4); e('clink', 29.15, -24, 0.4); e('pourmug', 28.95, -18, 0.95)
e('clink', 30.38, -18, 0.4); e('knock', 31.28, -20, 0.25)
e('screw', 31.45, -18, 0.45); e('screw', 31.95, -18, 0.45)
e('knock', 32.68, -22, 0.25); e('cloth', 32.4, -25, 0.55); e('switch', 33.0, -14, 0.25)
loop('boil', 33.6, 38.9, -22, 5.0); e('hiss', 35.0, -24, 1.6); e('hiss', 37.0, -24, 1.6); e('tickfast', 36.3, -25, 2.5)
e('crackle', 39.3, -18, 0.9); e('pop', 39.35, -20, 0.35); e('switch', 39.97, -18, 0.25)
# ---------- STUFE 4 Bimetall
e('gear2', 42.45, -25, 0.35); e('metal', 44.3, -20, 0.3); e('metal', 45.08, -19, 0.3)
e('hammer', 45.59, -18, 0.3); e('hammer', 45.89, -18, 0.3)
e('hiss', 46.6, -28, 1.5); e('switch', 48.4, -15, 0.25)
loop('boil', 48.7, 52.8, -26, 5.0); e('hiss', 48.75, -22, 1.6); e('hiss', 50.2, -23, 1.6); e('hiss', 51.6, -24, 1.1)
e('switch', 52.7, -9, 0.3); e('mclick', 52.71, -13, 0.25)
# ---------- PAYOFF
e('switch', 54.95, -16, 0.25); loop('boil', 55.1, 57.6, -24, 5.0); e('hiss', 55.4, -25, 1.6)
e('switch', 57.55, -10, 0.3); e('mclick', 57.56, -14, 0.25)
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
