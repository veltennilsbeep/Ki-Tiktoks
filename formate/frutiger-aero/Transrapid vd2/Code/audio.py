# Ton für Folge 2 (Transrapid): Voiceover (Pausen gekürzt + Tempo), Mii-Musik mit Tape-Stop, synthetische Soundeffekte, Mix
import json, os, subprocess, sys
import numpy as np
SR = 48000
D = '/home/claude/aero/audio'; os.makedirs(D, exist_ok=True)
TL = json.load(open('/home/claude/aero/timeline.json'))
DUR = TL['duration']; N = int(DUR * SR)
seg = {s['name']: s for s in TL['segments']}
MUSIC = '/mnt/user-data/uploads/Frutiger Aero Format/Musik/Nintendo Wii U Mii Maker Editing Mii TV Gamepad.mp3'
VO = sys.argv[1] if len(sys.argv) > 1 else None

def load(path):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', path, '-ac', '2', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).reshape(-1, 2).copy()
def save(path, x):
    x = np.clip(x, -1, 1).astype(np.float32)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-', path], input=x.tobytes(), check=True)
def rms_db(x): return 20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-9)
def gain(x, db): return x * (10 ** (db / 20))
def stereo(m): return np.stack([m, m], 1)
def fade(x, fi=0.0, fo=0.0):
    x = x.copy(); n = len(x)
    if fi: k = min(n, int(fi * SR)); x[:k] *= np.linspace(0, 1, k)[:, None]
    if fo: k = min(n, int(fo * SR)); x[n - k:] *= np.linspace(1, 0, k)[:, None]
    return x
def place(bus, x, t):
    i = int(t * SR); j = min(len(bus), i + len(x))
    if j > i: bus[i:j] += x[:j - i]
def lowpass(x, fc):
    a = np.exp(-2 * np.pi * fc / SR); y = np.zeros_like(x); s = np.zeros(x.shape[1])
    for i in range(len(x)): s = (1 - a) * x[i] + a * s; y[i] = s
    return y
def lp_fast(x, fc):  # einpoliger Tiefpass, vektorisiert über scipy-freie Blockfaltung
    k = int(SR / fc * 1.2) | 1; w = np.hanning(k); w /= w.sum()
    return np.stack([np.convolve(x[:, c], w, 'same') for c in range(x.shape[1])], 1)
rng = np.random.default_rng(3)

# ---------- Soundeffekte (synthetisch) ----------
def whoosh(d=0.5):
    n = int(d * SR); t = np.arange(n) / SR; noise = rng.standard_normal(n)
    env = np.sin(np.pi * np.clip(t / d, 0, 1)) ** 2
    out = np.zeros(n); fcs = np.linspace(400, 3500, 8)
    for i, fc in enumerate(fcs):  # Bandrauschen, das hochzieht
        w = np.hanning(int(SR / fc) | 1); b = np.convolve(noise, w / w.sum(), 'same'); seg_env = np.exp(-((t / d - (i + 0.5) / len(fcs)) ** 2) / 0.02)
        out += b * seg_env
    out = out / (np.abs(out).max() + 1e-9) * env
    return stereo(out * 0.5)
def chime():
    n = int(0.9 * SR); t = np.arange(n) / SR; out = np.zeros(n)
    for f, dl, a in [(1318.5, 0, 0.5), (1975.5, 0.09, 0.45), (2637, 0.18, 0.25)]:
        tt = np.clip(t - dl, 0, None); out += a * np.sin(2 * np.pi * f * tt) * np.exp(-tt * 6) * (t >= dl)
    return stereo(out * 0.35)
def pop():
    n = int(0.08 * SR); t = np.arange(n) / SR; f = 600 + 2600 * t / 0.08
    return stereo(np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 60) * 0.5)
def crack():
    n = int(1.1 * SR); t = np.arange(n) / SR; out = np.zeros(n)
    for k in range(9):
        t0 = 0.02 + k * 0.06 * rng.random() + (0.0 if k < 4 else 0.15); i = int(t0 * SR); L = int(0.05 * SR)
        burst = rng.standard_normal(L) * np.exp(-np.arange(L) / SR * 90); out[i:i + L] += burst * (0.9 - k * 0.07)
    ring = sum(np.sin(2 * np.pi * f * t) * np.exp(-t * d) for f, d in [(3150, 9), (4720, 12), (6180, 15)]) * 0.12
    out = np.diff(out, prepend=0) * 1.5 + ring
    return stereo(out / np.abs(out).max() * 0.7)
def drone(d, base=55):
    n = int(d * SR); t = np.arange(n) / SR; brown = np.cumsum(rng.standard_normal(n)); brown -= np.convolve(brown, np.ones(4801) / 4801, 'same'); brown /= np.abs(brown).max()
    hum = 0.5 * np.sin(2 * np.pi * base * t) + 0.25 * np.sin(2 * np.pi * base * 2 * t)
    return stereo((brown * 0.6 + hum) * (0.75 + 0.25 * np.sin(2 * np.pi * 18 * t)) * 0.25)
def waves(d):
    n = int(d * SR); t = np.arange(n) / SR; w = np.hanning(241); w /= w.sum()
    nz = np.convolve(rng.standard_normal(n), w, 'same'); nz /= np.abs(nz).max()
    env = 0.35 + 0.65 * (0.5 + 0.5 * np.sin(2 * np.pi * t / 5.5)) ** 2
    return np.stack([nz * env, np.roll(nz, 900) * env], 1) * 0.5

sfx = np.zeros((N, 2), np.float32)
order = [s['name'] for s in TL['segments']]
TAGGED = {'trick', 'labor', 'nebel', 'bruch', 'shanghai'}
for k, name in enumerate(order):
    st = seg[name]['start']
    if k > 0: place(sfx, gain(whoosh(), -6), max(0, st - 0.25))          # Übergang zwischen Abschnitten
    if name in TAGGED: place(sfx, gain(chime(), -8), st + 0.15)           # Jahres-Badge erscheint
for name in ['hook', 'vision', 'trick']:                                    # leises Magnet-Summen des Zuges
    a, b = seg[name]['start'], seg[name]['end']; place(sfx, fade(gain(drone(b - a, 110), -20), 0.3, 0.3), a)
for t in [0.3, 11.0, 12.8, seg['trick']['end'] - 2.6, seg['shanghai']['start'] + 1.6, seg['shanghai']['start'] + 4.6, seg['shanghai']['start'] + 7.6]:
    place(sfx, gain(whoosh(0.9), -8), t)                                      # Vorbeifahrten
# Aufprall auf der Teststrecke (synthetisch): dumpfer Schlag + Knirschen + Splitter
def impact():
    n = int(1.4 * SR); tt = np.arange(n) / SR; rng = np.random.default_rng(3)
    thump = np.sin(2 * np.pi * (60 - 25 * tt) * tt) * np.exp(-tt * 6)
    rumble = lowpass(stereo(np.cumsum(rng.standard_normal(n)) * 0.02), 700)[:, 0] * np.exp(-tt * 2.5)
    grit = rng.standard_normal(n) * np.exp(-tt * 9) * 0.25
    x = thump * 0.9 + rumble / (np.abs(rumble).max() + 1e-9) * 0.7 + grit
    return stereo(x / (np.abs(x).max() + 1e-9))
tImp = [w['t'] for w in TL['raw'] if w['w'] == 'Werkstattwagen.'][0] + 0.35
place(sfx, gain(impact(), -3), tImp)
b0 = seg['nebel']['start']
place(sfx, gain(crack(), -3), b0 + 0.05)                                    # Glas reißt
for i in range(6): place(sfx, gain(pop(), -10 - i), b0 + 0.12 + i * 0.07)  # Blase zerplatzt in Tröpfchen

# ---------- Musik: normal -> Tape-Stop -> traurig -> wieder normal ----------
m = load(MUSIC)
def tapestop(x, d=0.9):
    n = int(d * SR); speed = np.linspace(1.0, 0.0, n) ** 1.3; pos = np.cumsum(speed); pos = pos[pos < len(x) - 1]
    i = pos.astype(int); f = (pos - i)[:, None]; y = x[i] * (1 - f) + x[i + 1] * f
    return fade(y, 0, 0.15)
def slowed(x, rate=0.82):
    pos = np.arange(0, len(x) - 1, rate); i = pos.astype(int); f = (pos - i)[:, None]
    return x[i] * (1 - f) + x[i + 1] * f
music = np.zeros((N, 2), np.float32)
A = int(b0 * SR); music[:A] = m[:A]
# 1) Tape-Stop: Wiedergabe bremst bis zum Stillstand ab
TS = 0.9; nts = int(TS * SR); sp = np.linspace(1.0, 0.0, nts) ** 1.3; posf = A + np.cumsum(sp)
i = posf.astype(int); f = (posf - i)[:, None]; ts = fade(m[i] * (1 - f) + m[i + 1] * f, 0, 0.12); place(music, ts, b0)
src = posf[-1]                                  # hier steht das „Band“ jetzt
# 2) Danach läuft genau diese Stelle weiter: erst langsam/tief/dumpf, beim Verkauf zurück auf normal
r0 = seg['shanghai']['start']; t1 = b0 + TS - 0.05
n2 = int((DUR - t1) * SR); tt = t1 + np.arange(n2) / SR
speed = np.where(tt < r0 - 0.6, 0.82, np.where(tt > r0 + 0.4, 1.0, 0.82 + 0.18 * (tt - (r0 - 0.6)) / 1.0))
pos2 = src + np.cumsum(speed); pos2 = np.clip(pos2, 0, len(m) - 2); i = pos2.astype(int); f = (pos2 - i)[:, None]
st = m[i] * (1 - f) + m[i + 1] * f
sad_mask = np.clip(1 - (tt - (r0 - 0.6)) / 1.0, 0, 1)[:, None]
st = lp_fast(st, 1400) * 0.85 * sad_mask + st * (1 - sad_mask)
place(music, fade(st, 1.2, 2.5), t1)
# ---------- Voiceover: Pausen kürzen + Tempo ----------
if VO:
    v = load(VO); parts = [v[int(a * SR):int(b * SR)] for a, b in TL['keep']]
    cut = np.concatenate([fade(p, 0.01, 0.02) for p in parts]); save(f'{D}/vo_cut.wav', cut)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', f'{D}/vo_cut.wav', '-af', f"atempo={TL['tempo']},loudnorm=I=-16:TP=-3:LRA=9", '-ar', str(SR), f'{D}/vo.wav'], check=True)
    vo = load(f'{D}/vo.wav')[:N]; vo = np.pad(vo, ((0, N - len(vo)), (0, 0)))
else:
    vo = np.zeros((N, 2), np.float32)
# Pegel: Stimme vorn, Musik ~6 dB darunter (leicht geduckt), SFX unter der Stimme
vo_db = rms_db(vo[np.abs(vo).max(1) > 0.01]) if VO else -20
music = gain(music, (vo_db - 6) - rms_db(music[music.any(1)]))
env = np.convolve(np.abs(vo).mean(1), np.ones(4800) / 4800, 'same'); duck = 1 - 0.2 * np.clip(env / (env.max() + 1e-9) * 3, 0, 1)
mix = vo + music * duck[:, None] + gain(sfx, -2)
save(f'{D}/mix_raw.wav', mix)
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', f'{D}/mix_raw.wav', '-af', 'loudnorm=I=-14:TP=-2:LRA=11,alimiter=limit=0.8:level=disabled', '-ar', '48000', f'{D}/mix.wav'], check=True)
print('Mix fertig', 'mit VO' if VO else 'ohne VO', round(DUR, 2), 's')
