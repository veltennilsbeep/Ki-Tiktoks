# Tonmischung #11 Kühlschrank – nur echte Aufnahmen (Mixkit/Sammlungen im Repo), keine ElevenLabs-SFX
# Stimme -16 LUFS, Musik fest 12 LU darunter (-28 LUFS, auf der fertigen Musikspur mit ebur128 gemessen)
import subprocess, os, glob
R = os.environ.get('REPO', '/home/claude/ki-tiktoks') + '/'
def mx(i):
    f = glob.glob(R + f'**/mixkit_{i}.mp3', recursive=True); return f[0]
OUT = '/tmp/work/audio/'; DUR = 63.6
# v2 (Nils 06.12.): Pause zwischen „vier“ und „Bretter“ raus (Stimme 0,895–1,128 s = 7 Frames geschnitten),
# Bild in den ersten 3 s gestaucht (window.WARP in der Szene). Alle Ereigniszeiten unten sind in alter Zeit -> nt().
WD = 7 / 30; WT = 3.0; CUT = (0.895, 0.895 + WD); DUR = DUR - WD
def _sm(x): x = min(1, max(0, x)); return x * x * (3 - 2 * x)
def nt(t):
    if t >= WT + WD: return t - WD
    lo, hi = 0.0, WT
    for _ in range(50):
        m = (lo + hi) / 2
        if m + WD * _sm(m / WT) < t: lo = m
        else: hi = m
    return lo
# Nils 06.12.: keine Whoosh-/Swoosh-Sounds auf Bewegungen (klangen wie vorbeirasendes Auto / Alien). Nur Klicks, Ploppen, Aufprall, echte Geräusche.
NO_WHOOSH = {'wq', 'wfly', 'wfast', 'wcine', 'trans', 'metwhoosh', 'sparkle', 'warm', 'fire', 'steam'}
A1 = R + 'formate/erfindungen/Audio 01 Fliegendes Handy/'
S = {'wq': mx(1464), 'wfly': mx(1469), 'wfast': mx(1490), 'wcine': mx(1492), 'trans': mx(3161), 'tape': mx(2995), 'bubble': mx(3000), 'tickfast': mx(1063), 'knob': mx(1064),
     'creak': mx(195), 'cabclose': mx(192), 'doorcreak': mx(189), 'knock': mx(197), 'wood': mx(2182), 'hammer': mx(833), 'metal': mx(2177), 'dirt': mx(402), 'sand': mx(1494),
     'ice': mx(2834), 'clink': mx(154), 'drip': mx(1879), 'pour': mx(1318), 'boil': mx(1321), 'hiss': mx(1890), 'drop': mx(835), 'gear': mx(2857), 'gear2': mx(2858), 'hum': mx(2504),
     'fire': mx(1328), 'metwhoosh': mx(2609), 'spin': mx(2646), 'fanstart': mx(1832), 'stop': mx(1811), 'switch': mx(2585), 'mclick': mx(1131), 'steam': mx(1458), 'glass': mx(2836),
     'sparkle': mx(2350), 'warm': mx(1345), 'screw': A1 + 'sfx_screw.mp3'}
E = []
def e(k, t, g=-18, d=0.6, o=0.0):
    if k not in NO_WHOOSH: E.append((k, nt(t), g, d, o))
# ---------- STUFE 1 Eiskasten
e('wfly', 0.0, -19, 0.5); e('wood', 0.3, -17, 0.4); e('wood', 0.42, -19, 0.4); e('wq', 0.15, -22, 0.4)
for h in [0.70, 0.98, 1.30, 1.92, 2.20, 2.48]: e('hammer', h - 0.01, -13, 0.35)
e('wq', 0.62, -23, 0.4); e('wood', 1.1, -19, 0.35); e('wq', 1.25, -23, 0.4); e('wood', 1.7, -18, 0.35); e('wfast', 2.6, -23, 0.5)
e('wq', 2.95, -22, 0.4); e('metal', 3.52, -19, 0.4); e('wq', 3.3, -23, 0.4); e('dirt', 3.62, -17, 1.3); e('sand', 3.8, -20, 1.0)
e('wfly', 4.85, -21, 0.5); e('wood', 5.33, -17, 0.4); e('metal', 5.58, -22, 0.3); e('wq', 5.45, -21, 0.4); e('ice', 6.1, -15, 0.8); e('clink', 6.92, -18, 0.6)
e('steam', 6.9, -27, 1.8); e('drip', 9.4, -20, 3.0); e('tickfast', 10.4, -24, 2.1)
# ---------- STUFE 2 Verdampfer
e('wfast', 13.05, -20, 0.6); e('wq', 14.1, -22, 0.4); e('metwhoosh', 14.35, -26, 1.6)
for i in range(3): e('screw', 16.17 + i * 0.42, -20, 0.36)
for i in range(3): e('gear2', 15.85 + i * 0.42, -24, 0.3)
e('wq', 17.05, -23, 0.4); e('wfly', 17.1, -21, 0.5); e('metal', 17.58, -20, 0.35); e('gear2', 17.85, -21, 0.3); e('pour', 17.9, -20, 1.6)
e('boil', 20.0, -21, 4.9); e('hiss', 24.95, -17, 1.0); e('hiss', 25.9, -19, 1.0); e('hiss', 26.9, -21, 1.2)
# ---------- STUFE 3 Kompressor
e('wfly', 28.75, -21, 0.5); e('wcine', 28.85, -20, 0.8); e('drop', 29.55, -18, 0.5); e('wq', 29.65, -23, 0.4); e('gear2', 30.45, -21, 0.3)
k = 0
while 30.7 + k * 0.666 < 43.6:
    e('gear', 30.7 + k * 0.666, -24, 0.25); k += 1
e('hum', 30.6, -30, 13.2); e('fire', 31.95, -22, 1.4); e('metwhoosh', 33.25, -24, 2.0); [e('gear2', 33.5 + i * 0.12, -25, 0.25) for i in range(4)]
e('wq', 36.55, -23, 0.4); e('warm', 38.0, -26, 1.0); e('sparkle', 37.3, -26, 1.2)
# ---------- STUFE 4 Motor + Thermostat + Tür
e('wfly', 43.95, -21, 0.5); e('wfly', 44.35, -20, 0.6); e('drop', 45.05, -19, 0.5); e('wq', 45.25, -23, 0.4); e('gear2', 45.85, -21, 0.3)
e('fanstart', 45.8, -22, 0.8); e('spin', 46.2, -22, 1.9); e('wq', 46.45, -22, 0.4); e('knob', 47.0, -18, 0.5); e('stop', 48.0, -18, 0.6); e('switch', 48.0, -14, 0.25)
e('wfly', 48.9, -20, 0.6); e('wood', 49.48, -19, 0.3); e('doorcreak', 49.55, -20, 0.7); e('knock', 50.1, -18, 0.25); e('steam', 50.35, -24, 1.9)
e('spin', 50.95, -23, 6.0); e('switch', 50.9, -16, 0.25)
# ---------- STUFE 5 Dichtung
e('creak', 52.35, -21, 0.7); e('tape', 52.95, -18, 0.6); e('tape', 53.5, -19, 0.6); e('mclick', 54.05, -19, 0.2); e('tape', 54.1, -20, 0.7)
e('sparkle', 54.3, -25, 1.0); e('cabclose', 56.25, -13, 0.6); e('mclick', 56.33, -16, 0.2); e('stop', 56.75, -21, 0.5)
# ---------- PAYOFF + Held
e('trans', 57.45, -22, 1.0); e('creak', 58.3, -22, 0.6); e('switch', 58.38, -15, 0.25); e('steam', 58.6, -22, 1.8); e('glass', 59.3, -20, 0.9); e('cabclose', 60.75, -18, 0.5)
e('trans', 60.55, -22, 1.0); e('sparkle', 61.1, -22, 1.3)
args = ['ffmpeg', '-y', '-v', 'error']
for kk, _, _, _, o in E: args += ['-ss', str(o), '-i', S[kk]]
fl = []; lab = []
for i, (kk, st, g, d, o) in enumerate(E):
    fo = min(0.15, d * 0.4)
    fl.append(f"[{i}:a]aresample=44100,aformat=channel_layouts=stereo,atrim=0:{d},afade=t=in:d=0.02,afade=t=out:st={max(0, d - fo)}:d={fo},volume={g}dB,adelay={int(st * 1000)}|{int(st * 1000)}[s{i}]"); lab.append(f"[s{i}]")
fl.append(''.join(lab) + f"amix=inputs={len(lab)}:normalize=0,apad=whole_dur={DUR},atrim=0:{DUR}[sfx]")
os.makedirs(OUT, exist_ok=True); open(OUT + 'filter.txt', 'w').write(';'.join(fl))
subprocess.run(args + ['-filter_complex_script', OUT + 'filter.txt', '-map', '[sfx]', '-c:a', 'pcm_s16le', OUT + 'sfx.wav'], check=True)
VO = R + 'formate/erfindungen/Audio 11 Kuehlschrank/voiceover.mp3'
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', VO, '-filter_complex', f"[0:a]asplit[a][b];[a]atrim=0:{CUT[0] + 0.0075}[x];[b]atrim={CUT[1] - 0.0075},asetpts=PTS-STARTPTS[y];[x][y]acrossfade=d=0.015,loudnorm=I=-16:TP=-1.5:LRA=11,aresample=44100,aformat=channel_layouts=stereo", OUT + 'vo_n.wav'], check=True)
VO_LUFS = -16; MUSIK_UNTER_STIMME = 12
def lufs(f):
    o = subprocess.run(['ffmpeg', '-nostats', '-i', f, '-af', 'ebur128', '-f', 'null', '-'], capture_output=True, text=True).stderr
    return float([l for l in o.splitlines() if ' I:' in l][-1].split()[1])
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-stream_loop', '-1', '-i', R + 'formate/erfindungen/Musik/It s Not Me.mp3', '-af', f"aresample=44100,aformat=channel_layouts=stereo,atrim=0:{DUR}", OUT + 'mus_raw.wav'], check=True)
gain = (VO_LUFS - MUSIK_UNTER_STIMME) - lufs(OUT + 'mus_raw.wav')
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', OUT + 'mus_raw.wav', '-af', f"volume={gain:.2f}dB,afade=t=out:st={DUR - 0.3}:d=0.3", OUT + 'mus.wav'], check=True)
print('Musik', round(lufs(OUT + 'mus.wav'), 1), 'LUFS, Stimme', round(lufs(OUT + 'vo_n.wav'), 1), 'LUFS')
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', OUT + 'vo_n.wav', '-i', OUT + 'mus.wav', '-i', OUT + 'sfx.wav', '-filter_complex', f'[0:a]apad=whole_dur={DUR}[v];[v][1:a][2:a]amix=inputs=3:normalize=0,alimiter=limit=0.95,atrim=0:{DUR}[a]', '-map', '[a]', '-c:a', 'aac', '-b:a', '192k', OUT + 'final_audio.m4a'], check=True)
print('mixed', len(E), 'events')
