# Ton für Folge 3 (Plastikhaus): Voiceover (Pausen gekürzt + Tempo), Mii-Musik mit Tape-Stop, echte Soundeffekte (Mixkit), Mix
import json, os, subprocess, sys
import numpy as np
SR = 48000
D = '/home/claude/f3/audio'; os.makedirs(D, exist_ok=True)
TL = json.load(open('/home/claude/f3/timeline.json'))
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

sfx = np.zeros((N, 2), np.float32)
RAWW = TL['raw']
def wt(w, n=1):
    k = 0
    for x in RAWW:
        if x['w'] == w:
            k += 1
            if k == n: return x['t']
    return 0.0
# Echte Soundeffekte (Mixkit, kostenlos) – nie synthetisch erzeugt
SFXDIR = '/mnt/user-data/uploads/Frutiger Aero Format/Plastikhaus vd3/sfx'
_cache = {}
def fx(name, start=0.0, dur=None, db=0.0, fi=0.0, fo=0.05, norm=-18):
    if not os.path.isdir(SFXDIR): return np.zeros((1, 2), np.float32)   # Vorschau ohne SFX
    if name not in _cache:
        x = load(f'{SFXDIR}/{name}.mp3'); m = np.abs(x).max(1); nz = np.where(m > 0.003)[0]
        x = x[nz[0]:] if len(nz) else x                                   # Stille am Anfang weg
        x = gain(x, norm - rms_db(x[np.abs(x).max(1) > 0.01]))   # auf gleiche Grundlautstärke bringen
        sp = np.abs(np.fft.rfft(x[:SR * 4].mean(1))); fr = np.fft.rfftfreq(min(len(x), SR * 4), 1 / SR); cen = (sp * fr).sum() / (sp.sum() + 1e-9)
        if cen > 2500: x = gain(x, -4)                           # schrill (Piepen, Klingeln): automatisch 4 dB leiser
        _cache[name] = x
    x = _cache[name][int(start * SR):]
    if dur and len(x) < int(dur * SR):   # zu kurz: mit kurzer Überblendung wiederholen
        reps = [x] + [fade(x, 0.15, 0) for _ in range(int(dur * SR) // len(x) + 1)]; x = np.concatenate(reps)
    if dur: x = x[:int(dur * SR)]
    return gain(fade(x, fi, min(fo, len(x) / SR / 2)), db)
seg_t = lambda n: seg[n]['start']
order = [s['name'] for s in TL['segments']]
for k, name in enumerate(order):
    st = seg[name]['start']
    if k > 0: place(sfx, fx('whoosh', dur=0.9, db=-4), max(0, st - 0.3))
# Vision: Lkw fährt vor und hält, Kran surrt, Flügel rasten ein
tArr = wt('fertige') - 0.1
place(sfx, fx('truck_drive', dur=tArr - seg_t('vision') + 0.6, db=-6, fi=0.4, fo=0.5), seg_t('vision') - 0.4)
place(sfx, fx('truck_stop', dur=2.5, db=-6, fo=0.6), tArr - 0.9)
place(sfx, fx('crane_hum', dur=wt('Sockel') - wt('Kran') + 0.6, db=-12, fi=0.2, fo=0.3), wt('Kran') - 0.1)
place(sfx, fx('latch_click', dur=0.6, db=-5), wt('Sockel') + 0.15)
for k in range(3): place(sfx, fx('latch_click', dur=0.5, db=-5), wt('Haus', 2) - 0.25 + k * 0.22)
# Drinnen: Mikrowelle brummt + Ding, Gegensprechanlage, Fernseher
t0 = seg_t('drinnen'); place(sfx, fx('mw_hum', start=1.0, dur=1.0, db=-10, fi=0.05, fo=0.1), t0 + 0.2); place(sfx, fx('oven_ding', dur=1.6, db=-10), t0 + 1.15)
place(sfx, fx('intercom_ping', dur=1.0, db=-12), wt('Gegensprechanlage,') - 0.05)
place(sfx, fx('tv_switch', dur=0.8, db=-6), wt('Fernseher') + 0.05)
# Trick: Regen, Presse
tr = wt('wetterfest,') - 0.15; place(sfx, fx('rain', start=1.0, dur=1.7, db=-8, fi=0.15, fo=0.3), tr)
tp = wt('gepresst') - 0.25; place(sfx, fx('press_hit', dur=1.2, db=-7), tp + 0.3); place(sfx, fx('hydraulic_hiss', dur=1.0, db=-10, fo=0.3), tp + 0.65)
# Labor: Funken beim Schrauben, Kalender blättert
place(sfx, fx('sparks', dur=1.7, db=-12, fi=0.05, fo=0.3), seg_t('labor') + 6.0)
for k in range(3): place(sfx, fx('page_turn', dur=0.6, db=-8), wt('Jahre') - 0.3 + k * 0.35)
# Park: Stimmen + Drehkreuz
a, b = seg_t('park'), seg['park']['end']; place(sfx, fx('crowd_fair', start=3.0, dur=b - a + 0.3, db=-14, fi=0.4, fo=0.5), a)
for k in range(6): place(sfx, fx('turnstile_click', dur=0.4, db=-10), wt('Über') - 0.2 + k * 0.4)
# Bruch: Glas, Blase, Vorschriften knallen, Stempel
b0 = seg_t('bruch'); place(sfx, fx('glass_hit', dur=2.0, db=-6, fo=0.5), b0 + 0.03); place(sfx, fx('bubble_pop', dur=0.8, db=-8), b0 + 0.12)
place(sfx, fx('desk_slam', dur=1.0, db=-7), wt('klagte') - 0.15); place(sfx, fx('stamp_thud', dur=0.8, db=-7), wt('Gewerkschaften.') - 0.05)
# Abriss: Birne prallt ab (Metallschlag + Boing), Säge, Flügel bricht ab
ti = wt('prallt') + 0.05; place(sfx, fx('metal_hit', dur=1.6, db=-8), ti); place(sfx, fx('boing', dur=1.2, db=-15), ti + 0.05)
ts, tc = wt('Zwei') - 0.1, wt('Ketten') - 0.3; place(sfx, fx('saw', dur=tc - ts, db=-10, fi=0.05, fo=0.2), ts); place(sfx, fx('collapse', dur=2.0, db=-6, fo=0.5), tc)
# Heute: moderne Mikrowelle piept
place(sfx, fx('modern_beep', dur=1.5, db=-15), wt('Mikrowelle') + 0.4)
# Beet: Vögel, Wasser beim Gießen
a, b = seg_t('beet'), seg['beet']['end']; place(sfx, fx('birds', dur=b - a + 0.3, db=-14, fi=0.4, fo=0.8), a)
place(sfx, fx('sprinkler', dur=wt('Würdest') - a, db=-20, fi=0.2, fo=0.3), a)

# ---------- Musik: normal -> Tape-Stop -> traurig -> wieder normal ----------
m = load(MUSIC)
SAD_START = 43.0   # Sekunde im Song, ab der die traurige Version im Bruch läuft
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
src = SAD_START * SR                            # Ian: der traurige Teil startet IMMER an der Song-Stelle ab 0:43
# 2) Danach läuft genau diese Stelle weiter: erst langsam/tief/dumpf, beim Verkauf zurück auf normal
r0 = seg['heute']['start']; t1 = b0 + TS - 0.05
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
mix = vo + music * duck[:, None] + gain(sfx, -8)   # Ian: SFX insgesamt leiser (vorher -2)
save(f'{D}/mix_raw.wav', mix)
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', f'{D}/mix_raw.wav', '-af', 'loudnorm=I=-14:TP=-2:LRA=11,alimiter=limit=0.8:level=disabled', '-ar', '48000', f'{D}/mix.wav'], check=True)
print('Mix fertig', 'mit VO' if VO else 'ohne VO', round(DUR, 2), 's')
