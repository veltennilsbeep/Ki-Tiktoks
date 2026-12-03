# Ton für Folge 4 (Picturephone): Voiceover (Pausen gekürzt + Tempo), Mii-Musik mit Tape-Stop, echte Soundeffekte (Mixkit), Mix
import json, os, subprocess, sys
import numpy as np
SR = 48000
D = '/home/claude/pp/audio'; os.makedirs(D, exist_ok=True)
TL = json.load(open('/home/claude/pp/timeline.json'))
DUR = TL['duration']; N = int(DUR * SR)
seg = {s['name']: s for s in TL['segments']}
MUSIC = '/home/claude/pp/assets/music.mp3'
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
SFXDIR = '/home/claude/pp/sfx'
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
    if k > 0: place(sfx, fx('whoosh', dur=0.9, db=-5), max(0, seg_t(name) - 0.3))
# Hook: Bild läuft (leises Einschalten), Stadt
place(sfx, fx('power_up', dur=1.0, db=-14, fo=0.4), 0.0)
place(sfx, fx('city', start=2.0, dur=1.4, db=-14, fi=0.3, fo=0.4), sl('hook', 2) - 0.1)
# Vision: Tastentöne, Bildschirm geht an, Gegenüber erscheint
for k in range(7): place(sfx, fx('keypad', dur=0.18, db=-9, fo=0.05), ws('Du', 'vision') + [0, 0.17, 0.42, 0.57, 0.72, 0.87, 1.0][k] - 0.03)
place(sfx, fx('power_up', dur=1.2, db=-9, fo=0.4), ws('Bildschirm', 'vision') - 0.1)
place(sfx, fx('pop_alert', dur=0.8, db=-10), ws('Gegenüber', 'vision') - 0.05)
# Spiegel: Klappe rastet ein, Papier
place(sfx, fx('latch_click', dur=0.5, db=-6), ws('umklappen,', 'spiegel') + 0.2)
place(sfx, fx('page_turn', dur=0.6, db=-10), ws('Zeichnung', 'spiegel') - 0.1)
# Trick: Zeilen springen, Bild schlüpft ins Kabel, Drähte surren
place(sfx, fx('glitch', dur=0.7, db=-10), ws('zweihundertfünfzig', 'trick') - 0.1)
place(sfx, fx('elec_whoosh', dur=1.2, db=-9), ws('So', 'trick') - 0.1)
place(sfx, fx('city', start=6.0, dur=seg['trick']['end'] - ws('durch', 'trick') + 0.6, db=-16, fi=0.2, fo=0.4), ws('durch', 'trick') - 0.3)
place(sfx, fx('elec_whoosh', dur=1.2, db=-12), ws('durch', 'trick'))
# Labor 1964: Funken, Bild flackert an, Weltausstellung, Linie über die Karte
place(sfx, fx('sparks', dur=ws('AT&T', 'labor') - seg_t('labor'), db=-12, fi=0.05, fo=0.2), seg_t('labor') + 0.05)
place(sfx, fx('glitch', dur=0.6, db=-9), ws('AT&T', 'labor') - 0.1); place(sfx, fx('chime', dur=1.2, db=-14), ws('AT&T', 'labor') + 0.35)
place(sfx, fx('crowd_fair', start=2.0, dur=3.0, db=-14, fi=0.3, fo=0.5), sl('labor', 3))
place(sfx, fx('pop_alert', dur=0.8, db=-11), ws('Besucher', 'labor') + 0.1)
place(sfx, fx('elec_whoosh', dur=1.3, db=-10), ws('mit', 'labor') - 0.1)
# Pittsburgh: Stadt, Wählen, Bild an, Signal über die Straße, Leuchtfeuer
place(sfx, fx('city', start=10.0, dur=1.6, db=-14, fi=0.3, fo=0.3), seg_t('pitt'))
for k in range(4): place(sfx, fx('keypad', dur=0.18, db=-9), ws('Bürgermeister', 'pitt') + k * 0.12)
place(sfx, fx('power_up', dur=1.0, db=-11, fo=0.3), ws('Bürgermeister', 'pitt') + 0.4)
place(sfx, fx('elec_whoosh', dur=1.2, db=-9), ws('der', 'pitt') - 0.15)
place(sfx, fx('city', start=20.0, dur=1.6, db=-13, fi=0.2, fo=0.3), sl('pitt', 4))
for k in range(8): place(sfx, fx('bubble_pop', dur=0.5, db=-14), ws('Achtunddreißig', 'pitt') + 0.15 + k * 0.16)
# Bruch: Glas + Blase, Rechnung druckt, Uhr tickt, kein Bildanschluss, altes Telefon klingelt, Kamerascheu
b0 = seg_t('bruch'); place(sfx, fx('glass_hit', dur=2.0, db=-6, fo=0.5), b0 + 0.03); place(sfx, fx('bubble_pop', dur=0.8, db=-8), b0 + 0.12)
place(sfx, fx('printer', dur=1.3, db=-12, fo=0.3), b0 + 0.15)
place(sfx, fx('ticking', dur=1.4, db=-12, fo=0.3), ws('Monat', 'bruch') - 0.2)
place(sfx, fx('dial_tone', dur=1.3, db=-17, fi=0.05, fo=0.2), sl('bruch', 2))
place(sfx, fx('old_ring', dur=1.45, db=-12, fo=0.15), sl('bruch', 3))
place(sfx, fx('glitch', dur=0.5, db=-12), ws('gar', 'bruch') + 0.1); place(sfx, fx('latch_click', dur=0.4, db=-8), ws('gesehen', 'bruch') + 0.25)
# Ende: Zähler fällt, Stempel, Karte, Geld kippt
for k in range(5): place(sfx, fx('turnstile_click', dur=0.3, db=-14), ws('dreiunddreißig', 'ende') + k * 0.2)
place(sfx, fx('stamp_thud', dur=0.8, db=-5), ws('stoppt', 'ende') + 0.13)
place(sfx, fx('page_turn', dur=0.6, db=-12), ws('landesweiten', 'ende'))
place(sfx, fx('money_drop', dur=1.2, db=-9), ws('fünfhundert', 'ende') + 0.35); place(sfx, fx('coins', dur=1.2, db=-14, fo=0.4), ws('fünfhundert', 'ende') + 0.45)
# Heute: Handy klingelt, Anruf nimmt an
place(sfx, fx('ringtone', dur=1.3, db=-12, fo=0.3), seg_t('heute') + 0.05); place(sfx, fx('pop_alert', dur=0.8, db=-10), ws('Videoanruf', 'heute') + 0.2)
# Ironie: Videocall-Pling, Vitrine, Schilder, Applaus zum Schluss
place(sfx, fx('pop_alert', dur=0.8, db=-11), seg_t('ironie') + 0.1); place(sfx, fx('modern_beep', dur=1.0, db=-16), ws('Zoom.', 'ironie') - 0.1)
place(sfx, fx('bubble_pop', dur=0.6, db=-10), ws('Telefonierst', 'ironie') - 0.1)
place(sfx, fx('clapping', dur=2.6, db=-18, fi=0.3, fo=1.0), ws('Folge', 'ironie') - 0.1)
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
