# Tonmischung #14 Mikrowelle – nur echte Aufnahmen (Mixkit/Sammlungen im Repo), keine ElevenLabs-SFX, keine Whooshes
# Stimme: voiceover.mp3 (ElevenLabs Jan, eleven_v4), Pausen > 0,12 s auf 0,1 s gekürzt (cut_vo.py), atempo 1,05 -> -16 LUFS, ungefiltert
# Musik fest 12 LU unter der Stimme (-28 LUFS, auf der fertigen Musikspur mit ebur128 gemessen)
import subprocess, os, glob
R = os.environ.get('REPO', '/home/claude/ki-tiktoks') + '/'
def mx(i):
    return glob.glob(R + f'**/mixkit_{i}.mp3', recursive=True)[0]
OUT = '/tmp/work/audio/'; DUR = float(os.environ.get('DUR', '60.95'))
A1 = R + 'formate/erfindungen/Audio 01 Fliegendes Handy/'
S = {'switch': mx(2585), 'mclick': mx(1131), 'metal': mx(2177), 'plate': mx(3158), 'knock': mx(197), 'clink': mx(154), 'cloth': mx(1898), 'static': mx(1453),
     'lowhum': mx(2132), 'chum': mx(3201), 'spin': mx(2646), 'ding': mx(1791), 'screw': A1 + 'sfx_screw.mp3'}
E = []
def e(k, t, g=-18, d=0.6, o=0.0): E.append((k, t, g, d, o))
def loop(k, t0, t1, g, seglen, o=0.3):
    t = t0
    while t < t1 - 0.2: e(k, t, g, min(seglen, t1 - t), o); t += seglen - 0.25
# ---------- STUFE 1: Radar-Röhre bauen
e('metal', 0.5, -18, 0.4); e('knock', 1.0, -18, 0.25); e('knock', 1.3, -18, 0.25)
e('screw', 1.38, -18, 0.45); e('screw', 1.78, -18, 0.45)
for i in range(6): e('clink', 2.98 + i * 0.16, -24, 0.3)
e('cloth', 3.9, -25, 0.6); e('mclick', 4.62, -18, 0.2); e('switch', 4.69, -14, 0.3)
loop('lowhum', 4.8, 18.6, -27, 9.0, 2.0); e('knock', 8.72, -24, 0.25); e('static', 12.0, -31, 3.0, 0.2)
# ---------- STUFE 2: Kasten
for i, t0 in enumerate([19.42, 19.72, 19.97, 20.22, 20.47, 20.72]): e('metal' if i % 2 == 0 else 'plate', t0, -19 if i % 2 == 0 else -21, 0.45)
e('mclick', 20.95, -20, 0.2); e('metal', 21.4, -17, 0.4); e('screw', 21.5, -18, 0.42); e('screw', 21.85, -18, 0.42)
loop('lowhum', 22.1, 30.8, -26, 9.0, 2.0); e('chum', 22.2, -30, 2.4); e('clink', 25.4, -20, 0.4)
# ---------- STUFE 3: Tür
e('metal', 31.35, -19, 0.4); e('screw', 31.5, -18, 0.4); e('screw', 31.86, -18, 0.4); e('clink', 32.4, -21, 0.4); e('plate', 33.15, -22, 0.45)
e('knock', 33.9, -14, 0.3); e('mclick', 33.92, -17, 0.2); loop('lowhum', 35.8, 57.5, -27, 9.0, 2.0); e('switch', 36.8, -19, 0.25)
# ---------- STUFE 4: Motor + Drehteller
e('metal', 46.95, -20, 0.4); e('mclick', 47.35, -20, 0.2); e('screw', 47.5, -19, 0.4); e('screw', 47.86, -19, 0.4); e('mclick', 48.4, -19, 0.2)
e('clink', 49.1, -20, 0.4); e('clink', 49.8, -18, 0.45); e('clink', 50.5, -22, 0.35)
loop('spin', 50.6, 57.5, -30, 8.0, 0.5)
# ---------- PAYOFF: PLING
e('ding', 57.49, -11, 1.4); e('mclick', 57.56, -17, 0.2); e('knock', 58.95, -23, 0.25)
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
