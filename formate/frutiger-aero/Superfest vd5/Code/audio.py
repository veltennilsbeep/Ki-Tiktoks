# Ton für Folge 5 (Superfest): Voiceover (Pausen gekürzt + Tempo), Mii-Musik mit Tape-Stop, echte Soundeffekte (Mixkit), Mix
import json, os, subprocess, sys
import numpy as np
SR = 48000
D = '/home/claude/sf/code/audio'; os.makedirs(D, exist_ok=True)
TL = json.load(open('/home/claude/sf/code/timeline.json'))
DUR = TL['duration']; N = int(DUR * SR)
seg = {s['name']: s for s in TL['segments']}
MUSIC = '/home/claude/sf/code/assets/music.mp3'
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
SFXDIR = '/home/claude/sf/code/sfx'
_cache = {}
def fx(name, start=0.0, dur=None, db=0.0, fi=0.0, fo=0.05, norm=-18):
    if not os.path.exists(f'{SFXDIR}/{name}.mp3'): print('fehlt', name); return np.zeros((1, 2), np.float32)
    if name not in _cache:
        x = load(f'{SFXDIR}/{name}.mp3'); m = np.abs(x).max(1); nz = np.where(m > 0.003)[0]
        x = x[nz[0]:] if len(nz) else x
        x = gain(x, norm - rms_db(x[np.abs(x).max(1) > 0.01]))
        sp = np.abs(np.fft.rfft(x[:SR * 4].mean(1))); fr = np.fft.rfftfreq(min(len(x), SR * 4), 1 / SR); cen = (sp * fr).sum() / (sp.sum() + 1e-9)
        if cen > 2500: x = gain(x, -4)
        _cache[name] = x
    x = _cache[name][int(start * SR):]
    if dur and len(x) < int(dur * SR):
        reps = [x] + [fade(x, 0.15, 0) for _ in range(int(dur * SR) // len(x) + 1)]; x = np.concatenate(reps)
    if dur: x = x[:int(dur * SR)]
    return gain(fade(x, fi, min(fo, len(x) / SR / 2)), db)
def ws(w, segname, n=1):   # Wortzeit innerhalb eines Segments
    s0, s1 = seg[segname]['start'] - 0.2, seg[segname]['end']; k = 0
    for x in RAWW:
        if x['w'] == w and s0 <= x['t'] < s1:
            k += 1
            if k == n: return x['t']
    return wt(w, n)
seg_t = lambda n: seg[n]['start']
sl = lambda n, k: seg[n]['start'] + k * 1.5
order = [s['name'] for s in TL['segments']]
for k, name in enumerate(order):
    if k > 0: place(sfx, fx('whoosh', dur=0.9, db=-6), max(0, seg_t(name) - 0.3))
G = 9.81
def bounces(t0, h0, e, timescale=None, n=5, vmin=0.25):
    """Aufprallzeiten eines fallenden Glases (wie dropState in superfest.js); timescale: Funktion Simzeit -> Echtzeit"""
    out = []; tf = (2 * h0 / G) ** 0.5; v = G * tf; s = tf
    out.append((s, 1.0))
    for i in range(n):
        v *= e
        if v < vmin: break
        s += 2 * v / G; out.append((s, v / (G * tf)))
    return [((timescale(t0 + x) if timescale else t0 + x), a) for x, a in out]
def clinks(times, db0=-6):
    for t, a in times: place(sfx, fx('wine_clink', dur=0.6, db=db0 + 20 * np.log10(max(a, 0.08)), fo=0.2), t)
# HOOK: Glas fällt in Zeitlupe (Simzeit 0,3x), prallt auf, rollt aus – leere Kneipe
def hook_real(s):  # Umkehrung von sim(t) in superfest.js
    a, b = 2.3, 3.3; sa = a * 0.3; sb = sa + (b - a) * 0.65
    if s < sa: return s / 0.3
    if s < sb:
        lo, hi = a, b
        for _ in range(40):
            mid = (lo + hi) / 2; u = (mid - a) / (b - a); val = sa + (mid - a) * (0.3 + 0.7 * u / 2)
            lo, hi = (mid, hi) if val < s else (lo, mid)
        return lo
    return b + (s - sb)
place(sfx, fx('whoosh', dur=1.4, db=-12, fi=0.3), 0.0)
clinks(bounces(-0.05, 1.0, 0.45, hook_real), -4)
place(sfx, fx('bubble_pop', dur=0.6, db=-14), ws('aufgegeben.', 'hook'))
# VISION: Kneipen-Atmo, Glas rutscht, fällt, springt, Professor fängt; Vergleich; Bruchgeld
place(sfx, fx('pub_crowd', start=3.0, dur=seg['vision']['end'] - seg_t('vision') + 0.4, db=-17, fi=0.4, fo=0.6), seg_t('vision') - 0.2)
place(sfx, fx('glass_slide', dur=0.5, db=-12, fo=0.15), ws('Glas', 'vision') - 0.05)
tF = ws('fällt', 'vision') - 0.02; tCatch = ws('einfach', 'vision') + 0.1
clinks([x for x in bounces(tF, 1.12, 0.5) if x[0] < tCatch], -5)
place(sfx, fx('boing', dur=0.5, db=-16), tCatch + 0.2)
tCmp = sl('vision', 3) + 0.12; imp = tCmp + (2 * 0.9 / G) ** 0.5
place(sfx, fx('glass_break', dur=1.2, db=-8, fo=0.4), imp - 0.02); clinks(bounces(tCmp, 0.9, 0.55), -6)
place(sfx, fx('paper_slide', dur=0.5, db=-10), ws('Bruchgeld.', 'vision') + 0.05); place(sfx, fx('bubble_pop', dur=0.5, db=-12), ws('Bruchgeld.', 'vision') + 0.6)
# TRICK: Salzregen zischt, Halle brummt, Ionen ploppen, Rüstung glitzert, Glas trifft Stahl
place(sfx, fx('industrial_hum', dur=sl('trick', 2) - seg_t('trick') + 0.2, db=-19, fi=0.2, fo=0.3), seg_t('trick'))
place(sfx, fx('frying', dur=sl('trick', 2) - seg_t('trick'), db=-14, fi=0.2, fo=0.3), seg_t('trick'))
for k in range(6): place(sfx, fx('bubble_pop', dur=0.4, db=-15 - k), ws('Natrium-Teilchen', 'trick') + 0.4 + k * 0.22)
for k in range(5): place(sfx, fx('pop_alert', dur=0.4, db=-17 - k), ws('größere', 'trick') + k * 0.24)
place(sfx, fx('sparkle', dur=1.4, db=-12, fo=0.4), ws('spannen', 'trick') - 0.1)
tD = sl('trick', 5) + 0.15; place(sfx, fx('glass_metal', dur=1.0, db=-8, fo=0.3), tD + (2 * 0.42 / G) ** 0.5 - 0.01)
place(sfx, fx('glitter', dur=1.0, db=-14, fo=0.3), tD + 0.35)
# LABOR 1977: Funken, Stempel, Jubel-Glitzer
place(sfx, fx('sparks', dur=1.4, db=-13, fi=0.05, fo=0.3), seg_t('labor') + 0.05)
place(sfx, fx('stamp_thud', dur=0.8, db=-6), ws('Team', 'labor') + 0.15)
place(sfx, fx('glitter', dur=1.0, db=-15), ws('Patent', 'labor'))
# WERK 1980: Knopf, Anlage startet, Vögel draußen, Förderband
tS = ws('startet', 'werk') + 0.1
place(sfx, fx('latch_click', dur=0.4, db=-6), tS); place(sfx, fx('machine_start', dur=1.4, db=-12, fo=0.4), tS + 0.05)
place(sfx, fx('birds', dur=1.6, db=-15, fi=0.2, fo=0.3), sl('werk', 1))
place(sfx, fx('machine_loop', dur=seg['werk']['end'] - sl('werk', 2) + 0.3, db=-15, fi=0.2, fo=0.3), sl('werk', 2))
# KNEIPEN: Lkw, Anstoßen, Zähler, Stapel
place(sfx, fx('truck_drive', dur=1.6, db=-11, fi=0.2, fo=0.3), seg_t('kneipen'))
place(sfx, fx('pub_crowd', start=10.0, dur=1.6, db=-17, fi=0.2, fo=0.3), sl('kneipen', 1))
place(sfx, fx('glasses_clink', dur=1.0, db=-9, fo=0.3), ws('DDR', 'kneipen') + 0.25)
place(sfx, fx('ticking', dur=ws('Gläser,', 'kneipen') - ws('hundert', 'kneipen') + 0.6, db=-15, fo=0.2), ws('hundert', 'kneipen') - 0.6)
tFz = ws('fünfzehnmal', 'kneipen') - 0.3
for s_ in range(1, 15): place(sfx, fx('wine_clink', dur=0.25, db=-20, fo=0.1), tFz + s_ * 0.07 + 0.15)
place(sfx, fx('pop_alert', dur=0.5, db=-14), tFz + 0.9)
# BRUCH: Bild reißt (Glas), Glas springt, Uhr tickt, staubige Stille
b0 = seg_t('bruch'); place(sfx, fx('glass_break', dur=1.0, db=-9, fo=0.4), b0 + 0.02); place(sfx, fx('bubble_pop', dur=0.8, db=-9), b0 + 0.1)
place(sfx, fx('ticking', dur=seg['bruch']['end'] - sl('bruch', 1), db=-15, fi=0.1, fo=0.3), sl('bruch', 1))
# MESSE: Halle, Gläser-Wand klirrt, Händler „Nein danke“, Säge
place(sfx, fx('crowd_fair', dur=sl('messe', 4) - seg_t('messe'), db=-18, fi=0.3, fo=0.4), seg_t('messe'))
tW0 = ws('stapelte', 'messe') - 0.1; tW1 = ws('Wand', 'messe') + 0.2
for k in range(9): place(sfx, fx('wine_clink', dur=0.3, db=-19, fo=0.1), tW0 + k * (tW1 - tW0) / 9)
place(sfx, fx('pop_alert', dur=0.5, db=-13), ws('winkten', 'messe') - 0.05)
place(sfx, fx('birds', start=3.0, dur=seg['messe']['end'] - sl('messe', 4) + 0.2, db=-19, fi=0.2, fo=0.3), sl('messe', 4))
place(sfx, fx('saw', dur=ws('auf', 'messe') - 0.1 - sl('messe', 4), db=-12, fo=0.15), sl('messe', 4) - 0.1)
# ENDE: Karton, Kiste wird weggeschoben, Anlage fährt herunter, Licht aus, letztes Glas
place(sfx, fx('glass_slide', dur=0.5, db=-12), seg_t('ende') + 0.6); place(sfx, fx('glass_slide', dur=0.8, db=-11, fo=0.3), ws('lieber', 'ende') - 0.15)
tR = ws('Juli', 'ende') - 0.2; tStop = ws('steht', 'ende') - 0.3
place(sfx, fx('industrial_hum', dur=tStop - sl('ende', 2) + 0.8, db=-16, fi=0.1, fo=0.8), sl('ende', 2))
place(sfx, fx('frying', dur=tR - sl('ende', 2) + 0.8, db=-16, fo=0.8), sl('ende', 2))
place(sfx, fx('system_down', dur=1.6, db=-12, fo=0.5), tStop - 0.1)
for k in range(4): place(sfx, fx('latch_click', dur=0.3, db=-14), tStop + k * 0.36)
place(sfx, fx('wine_clink', dur=0.6, db=-12), ws('Anlage', 'ende') + 0.4)
# HEUTE: Handy, Display-Ionen, Glitzer
place(sfx, fx('pop_alert', dur=0.6, db=-12), seg_t('heute') + 0.2)
place(sfx, fx('sparkle', dur=1.3, db=-14, fo=0.4), sl('heute', 1))
place(sfx, fx('glitter', dur=1.0, db=-16), ws('Handys.', 'heute'))
# REGAL: alte Kneipe, Glas ins Regal, Anstoßen, Glas dreht sich
place(sfx, fx('restaurant', dur=seg['regal']['end'] - seg_t('regal'), db=-20, fi=0.6, fo=1.5), seg_t('regal'))
place(sfx, fx('wine_clink', dur=0.6, db=-10), ws('stehen', 'regal') + 0.9)
place(sfx, fx('glasses_couple', dur=1.0, db=-11, fo=0.3), sl('regal', 2) + 0.3)
place(sfx, fx('bubble_pop', dur=0.5, db=-13), ws('kaputtgeht?', 'regal') + 0.1)
place(sfx, fx('sparkle', dur=1.5, db=-16, fo=0.5), ws('Folge', 'regal'))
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
mix = vo + music * duck[:, None] + gain(sfx, -2)
save(f'{D}/mix_raw.wav', mix)
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', f'{D}/mix_raw.wav', '-af', 'loudnorm=I=-14:TP=-2:LRA=11,alimiter=limit=0.8:level=disabled', '-ar', '48000', f'{D}/mix.wav'], check=True)
print('Mix fertig', 'mit VO' if VO else 'ohne VO', round(DUR, 2), 's')
