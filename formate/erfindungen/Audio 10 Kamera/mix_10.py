# Tonmischung #10 Kamera – nur echte Aufnahmen (Mixkit/Sammlungen im Repo), keine ElevenLabs-SFX
import subprocess, os, glob
R = os.environ.get('REPO', '/home/claude/ki-tiktoks') + '/'
def mx(i):
    f = glob.glob(R + f'**/mixkit_{i}.mp3', recursive=True); return f[0]
OUT = '/tmp/work/audio/'; DUR = 67.1
A1 = R + 'formate/erfindungen/Audio 01 Fliegendes Handy/'
S = {'wq': mx(1464), 'wfly': mx(1469), 'wfast': mx(1490), 'wcine': mx(1492), 'trans': mx(3161), 'pclick': mx(2364), 'paper': mx(2388), 'tape': mx(2995),
     'ignite': mx(1342), 'sparkle': mx(2350), 'pop': mx(2357), 'fire': mx(1329), 'blow': mx(2660), 'blow2': mx(2057), 'splash': mx(1311), 'bubble': mx(3000), 'pour': mx(2826),
     'tick': mx(1054), 'tickfast': mx(1063), 'knob': mx(1064), 'click': mx(1131), 'shutter_old': mx(1438), 'shutter_dig': mx(1432), 'powerup': mx(2600), 'beep': mx(1076),
     'epop': mx(2365), 'wrench': mx(853), 'spring': mx(2302), 'cspring': mx(736), 'focus': mx(1436), 'screw': A1 + 'sfx_screw.mp3', 'thud': A1 + 'sfx_thud.mp3'}
E = []
def e(k, t, g=-18, d=0.6, o=0.0): E.append((k, t, g, d, o))
# ---------- STUFE 1 Lochkamera
e('wfly', 0.0, -18, 0.6); e('thud', 0.55, -21, 0.3); e('wq', 0.4, -21, 0.5); e('pclick', 1.42, -14, 0.2); e('wq', 1.95, -22, 0.4)
e('wfast', 2.3, -21, 0.6); e('paper', 3.0, -19, 0.9); e('tape', 3.95, -19, 0.5); e('tape', 4.35, -19, 0.5)
e('wq', 4.85, -21, 0.5); e('ignite', 5.75, -20, 0.8); e('fire', 6.0, -30, 15.3); e('sparkle', 6.9, -24, 1.2)
e('wcine', 8.7, -24, 0.8); e('wfast', 10.6, -23, 0.5)
# ---------- STUFE 2 Linse
e('wfly', 12.9, -19, 0.6); e('paper', 13.6, -22, 1.0); e('pop', 14.55, -18, 0.3); e('thud', 15.3, -25, 0.3)
e('wfly', 15.25, -19, 0.8); e('click', 16.15, -18, 0.2); e('tape', 16.15, -20, 0.4); e('tape', 16.4, -20, 0.4)
e('sparkle', 16.9, -22, 1.4); e('focus', 18.4, -18, 0.8); e('wfast', 20.4, -23, 0.5); e('blow2', 20.85, -16, 0.6); e('blow', 20.95, -22, 0.5)
# ---------- STUFE 3 Platte
e('wfly', 23.5, -19, 0.7); e('thud', 24.15, -24, 0.3); [e('paper', 24.3 + i * 0.28, -24, 0.26) for i in range(6)]
e('paper', 26.0, -20, 0.6); e('wq', 26.3, -21, 0.5); e('ignite', 26.55, -21, 0.7); e('fire', 26.8, -31, 9.0); e('wrench', 27.4, -22, 0.4)
e('sparkle', 28.3, -23, 1.6); e('wfast', 30.6, -22, 0.6); e('splash', 31.25, -20, 0.6); e('bubble', 31.4, -22, 0.9); e('pour', 31.6, -27, 0.8)
e('sparkle', 32.5, -21, 1.0); e('tickfast', 33.65, -21, 2.2)
# ---------- STUFE 4 Film + Verschluss
e('wcine', 36.1, -20, 0.8); e('wfly', 37.7, -20, 0.6); e('wq', 37.95, -21, 0.5); e('knob', 38.6, -19, 0.8); e('sparkle', 39.5, -21, 1.2); e('tick', 41.0, -24, 0.4)
e('wfly', 43.35, -20, 0.6); e('click', 43.95, -18, 0.2); e('wq', 43.5, -21, 0.5); e('click', 44.3, -18, 0.2); e('cspring', 44.6, -21, 0.6); e('click', 45.5, -17, 0.2)
e('click', 46.0, -16, 0.15); e('shutter_old', 46.68, -12, 0.6); e('knob', 47.0, -17, 0.7); e('tick', 47.7, -22, 2.8)
# ---------- STUFE 5 Sensor + Display
e('wfast', 50.7, -21, 0.6); e('wfly', 51.25, -19, 0.7); e('click', 52.1, -17, 0.2); e('powerup', 52.6, -20, 1.2); e('sparkle', 53.0, -23, 1.6)
e('beep', 55.0, -28, 0.3); e('wfly', 56.9, -19, 0.8); [e('screw', 57.75 + i * 0.12, -20, 0.35) for i in range(4)]; e('beep', 58.35, -20, 0.4)
# ---------- PAYOFF + Held
e('trans', 59.6, -22, 1.0); e('focus', 60.0, -20, 0.4); e('shutter_dig', 60.4, -12, 0.6); e('blow', 63.25, -16, 0.7); e('trans', 63.95, -22, 1.0); e('sparkle', 64.5, -20, 1.4)
args = ['ffmpeg', '-y', '-v', 'error']
for k, _, _, _, o in E: args += ['-ss', str(o), '-i', S[k]]
fl = []; lab = []
for i, (k, st, g, d, o) in enumerate(E):
    fo = min(0.15, d * 0.4)
    fl.append(f"[{i}:a]aresample=44100,aformat=channel_layouts=stereo,atrim=0:{d},afade=t=in:d=0.02,afade=t=out:st={max(0, d - fo)}:d={fo},volume={g}dB,adelay={int(st * 1000)}|{int(st * 1000)}[s{i}]"); lab.append(f"[s{i}]")
fl.append(''.join(lab) + f"amix=inputs={len(lab)}:normalize=0,apad=whole_dur={DUR},atrim=0:{DUR}[sfx]")
os.makedirs(OUT, exist_ok=True); open(OUT + 'filter.txt', 'w').write(';'.join(fl))
subprocess.run(args + ['-filter_complex_script', OUT + 'filter.txt', '-map', '[sfx]', '-c:a', 'pcm_s16le', OUT + 'sfx.wav'], check=True)
VO = R + 'formate/erfindungen/Audio 10 Kamera/voiceover.mp3'
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', VO, '-af', 'loudnorm=I=-16:TP=-1.5:LRA=11,aresample=44100,aformat=channel_layouts=stereo', OUT + 'vo_n.wav'], check=True)
# Musik: fest 12 LU unter der Stimme (Stimme -16 LUFS -> Musik -28 LUFS, gemessen auf der fertigen Musikspur).
# v2 06.12.: vorher loudnorm I=-25 einstufig -> real -23,4 LUFS (nur ~7 LU unter der Stimme), Nils: zu laut.
VO_LUFS = -16; MUSIK_UNTER_STIMME = 12
def lufs(f):
    o = subprocess.run(['ffmpeg', '-nostats', '-i', f, '-af', 'ebur128', '-f', 'null', '-'], capture_output=True, text=True).stderr
    return float([l for l in o.splitlines() if ' I:' in l][-1].split()[1])
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-stream_loop', '-1', '-i', R + 'formate/erfindungen/Musik/It s Not Me.mp3', '-af', f"aresample=44100,aformat=channel_layouts=stereo,atrim=0:{DUR}", OUT + 'mus_raw.wav'], check=True)
gain = (VO_LUFS - MUSIK_UNTER_STIMME) - lufs(OUT + 'mus_raw.wav')
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', OUT + 'mus_raw.wav', '-af', f"volume={gain:.2f}dB,volume='if(gt(t,64.3),1.5,1)':eval=frame,afade=t=out:st={DUR - 0.3}:d=0.3", OUT + 'mus.wav'], check=True)
print('Musik', round(lufs(OUT + 'mus.wav'), 1), 'LUFS, Stimme', round(lufs(OUT + 'vo_n.wav'), 1), 'LUFS')
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', OUT + 'vo_n.wav', '-i', OUT + 'mus.wav', '-i', OUT + 'sfx.wav', '-filter_complex', f'[0:a]apad=whole_dur={DUR}[v];[v][1:a][2:a]amix=inputs=3:normalize=0,alimiter=limit=0.95,atrim=0:{DUR}[a]', '-map', '[a]', '-c:a', 'aac', '-b:a', '192k', OUT + 'final_audio.m4a'], check=True)
print('mixed', len(E), 'events')
