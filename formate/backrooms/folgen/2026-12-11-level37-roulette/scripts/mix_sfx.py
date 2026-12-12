# Soundmix ohne Voice-over: nur echte Aufnahmen aus Ians Bibliothek (audio/sfx), platziert nach plan/events.json
import json, subprocess, numpy as np
from scipy.signal import fftconvolve, butter, sosfilt

SR = 48000
E = json.load(open('plan/events.json')); EV = E['EV']; RL = E['RL']; DUR = E['DUR']
N = int((DUR + 0.5) * SR)
mix = np.zeros((N, 2), np.float32)
rng = np.random.default_rng(7)

def load(name, rate=None):
    f = name if '/' in name else f'audio/sfx/{name}.mp3'
    af = [] if rate is None else ['-af', f'asetrate={int(SR * rate)},aresample={SR}']
    b = subprocess.run(['ffmpeg', '-v', 'error', '-i', f, *af, '-ac', '2', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True).stdout
    return np.frombuffer(b, np.float32).reshape(-1, 2).copy()
CACHE = {}
def S(name, rate=None):
    k = (name, rate)
    if k not in CACHE: CACHE[k] = load(name, rate)
    return CACHE[k]
def db(x): return 10 ** (x / 20)
def cut(x, a, b=None, fi=0.005, fo=0.02):
    y = x[int(a * SR): None if b is None else int(b * SR)].copy(); n = len(y)
    fi, fo = min(int(fi * SR), n // 2), min(int(fo * SR), n // 2)
    if fi: y[:fi] *= np.linspace(0, 1, fi)[:, None]
    if fo: y[-fo:] *= np.linspace(1, 0, fo)[:, None]
    return y
def fade(y, fi=0.0, fo=0.0):
    y = y.copy(); n = len(y); a, b = min(int(fi * SR), n), min(int(fo * SR), n)
    if a: y[:a] *= np.linspace(0, 1, a)[:, None]
    if b: y[-b:] *= np.linspace(1, 0, b)[:, None]
    return y
def lp(y, hz):
    sos = butter(4, hz, 'low', fs=SR, output='sos'); return sosfilt(sos, y, axis=0).astype(np.float32)
def hp(y, hz):
    sos = butter(2, hz, 'high', fs=SR, output='sos'); return sosfilt(sos, y, axis=0).astype(np.float32)
def norm(y):  # auf RMS-Referenz bringen (aktive Teile)
    a = np.abs(y).mean(1); act = a > a.max() * 0.05
    r = np.sqrt((y[act] ** 2).mean()) if act.any() else 1e-6
    return y * (0.1 / max(r, 1e-6))
IRS = {}
def ir(sec, damp):
    k = (sec, damp)
    if k not in IRS:
        n = int(sec * SR); t = np.arange(n) / SR
        h = rng.standard_normal((n, 2)).astype(np.float32) * np.exp(-6.9 * t / sec)[:, None]
        h = lp(h, damp); h[:int(0.012 * SR)] *= np.linspace(0, 1, int(0.012 * SR))[:, None]
        IRS[k] = h / np.sqrt((h ** 2).sum(0))
    return IRS[k]
def verb(y, sec=2.5, wet=0.35, damp=5000):
    w = fftconvolve(y, ir(sec, damp), axes=0)[:len(y) + int(sec * SR)].astype(np.float32)
    d = np.zeros_like(w); d[:len(y)] = y
    return d * (1 - wet) + w * wet
def put(y, t, g=0.0, pan=0.0):
    i = int(t * SR); y = y * db(g)
    if pan: y = y * np.array([1 - max(0, pan), 1 + min(0, pan)], np.float32)
    if i < 0: y = y[-i:]; i = 0
    n = min(len(y), N - i)
    if n > 0: mix[i:i + n] += y[:n]
def bed(name, t0, t1, g, fi=1.0, fo=1.0, off=0.0, f=None):
    x = S(name); L = int((t1 - t0) * SR); o = int(off * SR)
    reps = int(np.ceil((L + o) / len(x))) + 1; y = np.concatenate([x] * reps)[o:o + L]
    y = norm(y)
    if f: y = f(y)
    put(fade(y, fi, fo), t0, g)

# ---------- Pfiff: Spielzeug-Pfeife höher + Triller wie eine Trillerpfeife ----------
def whistle(dur=0.95):
    w = cut(S('mixkit_1631', 1.62), 0.08, 0.08 + dur, 0.01, 0.12)
    t = np.arange(len(w)) / SR; am = 1 - 0.55 * (0.5 + 0.5 * np.sin(2 * np.pi * 36 * t))
    w = hp(w * am[:, None], 900); return norm(w)

# ---------- Intro ----------
tick = norm(hp(S('mixkit_1117'), 250))  # ein einzelner, sauberer Klick (ganze Aufnahme, nichts rausgeschnitten)
for i, t in enumerate(E['ticks']):
    put(tick, t, -6 + (2 if i > len(E['ticks']) - 5 else 0), pan=((i % 2) * 2 - 1) * 0.1)
bed('mixkit_3081', 0, RL['push1'], -24, 0.3, 0.3)
bed('mixkit_999', 0, RL['push1'] + 0.3, -16, 0.05, 0.2, f=lambda y: lp(y, 1800))   # Alarm läuft von Anfang an
put(norm(S('riser')), RL['sel'] - 2.5, -12)
put(norm(S('mixkit_2585')), RL['sel'], -6)
put(norm(S('mixkit_2917')), RL['sel'], -6)
put(norm(S('mixkit_565')), RL['sel'] + 0.02, -9)
put(norm(cut(S('mixkit_1464'), 0, 1.0)), RL['zoom0'] - 0.1, -14)
hum = norm(lp(cut(S('mixkit_2504'), 5, 6.2, 0.15, 0.3), 900)); put(hum, RL['rise0'], -10)
put(norm(cut(S('mixkit_2630'), 0, 3.0, 0.02, 0.6)), RL['rise0'], -11)
put(norm(cut(S('mixkit_773'), 0, 2.0)), RL['rise1'] - 0.05, -8)
put(verb(whistle(0.6), 2.2, 0.45), RL['rise0'] + 0.78, -12)
put(norm(S('whoosh_impact')), RL['push0'] - 0.1, -9)

# Intro-Bus: alles Unheimliche endet sauber beim Schnitt ins normale Bad
cutT = RL['push1'] + 0.05; ci = int(cutT * SR); fo = int(0.2 * SR)
mix[ci:ci + fo] *= np.linspace(1, 0, fo)[:, None]; mix[ci + fo:] = 0
# Intro-SFX weicher machen: Höhen deutlich absenken, etwas leiser (Nils: nicht unangenehm in den Ohren)
mix[:ci + fo] = lp(lp(mix[:ci + fo], 2800), 6000) * db(-3)
# ---------- Normales Hallenbad ----------
nb0, nb1 = RL['push1'] - 0.1, EV['aber']
bed('mixkit_2981', nb0, nb1 + 0.8, -18, 0.15, 0.9, off=8)
bed('mixkit_1193', nb0, nb1 + 0.6, -24, 0.15, 0.8, off=12, f=lambda y: lp(y, 4000))
bed('mixkit_1181', nb0, nb1 + 0.4, -23, 0.15, 0.6, f=lambda y: verb(y, 1.6, 0.3)[:len(y)])
put(verb(norm(S('mixkit_1311')), 1.8, 0.35), 8.4, -17, pan=0.3)
put(verb(norm(S('mixkit_1198')), 1.8, 0.35), 10.1, -19, pan=-0.3)
# Umkleide: Bad gedämpft hinter der Wand
bed('mixkit_2981', EV['aber'] - 0.2, EV['rein'] + 0.3, -24, 0.4, 0.4, off=14, f=lambda y: lp(y, 700))
put(norm(S('mixkit_192')), EV['aber'] + 0.5, -17, pan=0.4)
put(norm(cut(S('mixkit_195'), 0, 2.2)), EV['rein'] - 0.35, -12)

# ---------- Backrooms-Halle ----------
h0 = EV['rein'] - 0.05
bed('mixkit_3081', h0, EV['steg'] + 1.0, -17, 0.4, 1.0, off=10)
bed('mixkit_2504', h0, EV['q'] + 6, -27, 0.6, 1.5, f=lambda y: lp(y, 400))
bed('mixkit_3126', h0, EV['steg'] + 0.5, -27, 0.8, 1.0, f=lambda y: verb(lp(y, 2500), 3, 0.5)[:len(y)])
for t in np.arange(h0 + 1.3, EV['steg'], 3.7) + rng.uniform(-0.6, 0.6, 999)[:len(np.arange(h0 + 1.3, EV['steg'], 3.7))]:
    put(verb(norm(cut(S('mixkit_3179'), 0, 0.9)), 3.0, 0.5), t, -24, pan=rng.uniform(-0.6, 0.6))
# Tür fällt zu, Tür verschwindet
put(verb(norm(S('mixkit_196')), 2.8, 0.45), EV['slam'] - 0.02, -4)
put(verb(norm(cut(S('door_slam'), 0, 1.5)), 2.8, 0.4), EV['slam'] - 0.02, -9)
put(norm(S('mixkit_565')), EV['slam'], -13)
put(norm(S('mixkit_2940')), EV['vanish'] - 0.05, -10)
put(norm(cut(S('mixkit_2599'), 0, 3)), EV['vanish'], -12)
put(norm(cut(S('mixkit_2630'), 0, 4, 0.02, 1.0)), EV['vor'] - 0.2, -15)
# Zettel
put(norm(cut(S('mixkit_1464'), 0, 1.0)), EV['liegt'] + 0.05, -16)
put(norm(cut(S('mixkit_1464'), 0, 1.0)), EV['weiter'] - 0.35, -19)
# Plätschern
put(verb(norm(S('mixkit_1311')), 3.2, 0.6), EV['nur'] + 0.3, -20, pan=-0.4)
# Pfiff 1 – ganz hinten in der Halle (viel Hall)
put(verb(whistle(1.0), 3.6, 0.6, 4000), EV['pfiff1'] - 0.03, -6)
put(norm(cut(S('mixkit_2917'), 0, 5)), EV['pfiff1'] + 0.05, -12)
bed('heartbeat', EV['ganz'] - 0.2, EV['weg2'] + 0.4, -14, 0.5, 0.4)
put(norm(cut(S('mixkit_379'), 0, 7.5, 0.3, 1.0)), EV['pfiff1'] + 0.5, -19)
bed('mixkit_2746', EV['steht'] - 0.3, EV['ploetz'] + 0.2, -16, 0.8, 0.2)
put(norm(cut(S('mixkit_773'), 0, 2.2)), EV['starrt'], -11)
for t in np.arange(EV['licht'] + 0.05, EV['ploetz'] - 0.4, 0.23): put(norm(cut(S('mixkit_1455'), 0, 0.25)), t, -18 + rng.uniform(-3, 2))
put(norm(S('mixkit_2585')), EV['ploetz'] - 0.36, -10)
put(norm(cut(S('mixkit_2364'), 0, 0.6)), EV['ploetz'] - 0.05, -9)
put(norm(cut(S('mixkit_2599'), 0, 3)), EV['ploetz'] - 0.05, -14)
put(norm(cut(S('mixkit_2917'), 0, 4)), EV['weg2'], -10)
# Rennen
put(norm(cut(S('mixkit_2232'), 0, 5.0, 0.1, 0.8)), EV['renn'] + 0.1, -17)
put(norm(cut(S('mixkit_1492'), 0, 1.2)), EV['naechste'] - 0.3, -16)

# ---------- Raum 2 ----------
bed('mixkit_2135', EV['steg'] - 0.3, DUR + 0.4, -24, 1.0, 1.2, f=lambda y: lp(y, 1200))
bed('mixkit_3126', EV['steg'] - 0.3, DUR + 0.4, -28, 1.0, 1.2, off=20, f=lambda y: verb(lp(y, 2000), 3.5, 0.55)[:len(y)])
put(norm(cut(S('mixkit_1455'), 0, 0.8)), EV['notaus'] + 0.1, -22)
put(verb(norm(cut(S('mixkit_195'), 0, 1.6)), 2.0, 0.3), EV['fast'] + 0.1, -11)
put(norm(S('mixkit_192')), EV['zumachen'] + 0.35, -14)
bed('mixkit_559', EV['da'] - 0.1, EV['q'] + 1.0, -13, 0.3, 0.8)
put(norm(cut(S('mixkit_379'), 0, 6.0, 0.2, 1.0)), EV['da'] + 0.2, -19)
put(norm(S('riser')), EV['pfiff3'] - 2.55, -14)
put(verb(whistle(0.9), 2.6, 0.35, 6000), EV['pfiff3'] - 0.03, -3)
put(norm(cut(S('mixkit_2599'), 0, 3.5)), EV['pfiff3'] + 0.05, -11)
for t in np.arange(EV['pfiff3'] + 0.1, EV['rand'], 0.25): put(norm(cut(S('mixkit_1455'), 0, 0.2)), t, -21)
bed('mixkit_2749', EV['rand'] - 0.2, DUR + 0.4, -17, 0.8, 1.5, off=30)
put(verb(norm(S('mixkit_1306')), 2.5, 0.35), EV['krallen'] - 0.05, -7)
put(verb(norm(S('mixkit_1311')), 2.5, 0.35), EV['krallen'] - 0.02, -13)
put(norm(cut(S('mixkit_1321'), 0, 2.5, 0.05, 0.8)), EV['augen'] - 0.1, -16)
put(norm(cut(S('mixkit_2630'), 0, 3.0, 0.02, 0.8)), EV['augen'], -11)
put(norm(S('mixkit_565')), EV['starren'], -6)
put(norm(cut(S('mixkit_773'), 0, 2.5)), EV['starren'] + 0.02, -10)
put(norm(cut(S('mixkit_960'), 0, 1.5)), EV['q'], -14)
put(norm(S('mixkit_3005')), EV['q'] + 0.25, -16)
put(norm(S('mixkit_3005')), EV['oder'], -16)

# ---------- Schritte (synchron zu den Fußaufsetzern) ----------
slow = [cut(S('mixkit_543'), a - 0.02, a + 0.42, 0.003, 0.15) for a in (1.495, 2.465, 3.415, 4.365, 6.295)]
fast = [cut(S('steps_boots'), a - 0.02, a + 0.22, 0.003, 0.08) for a in (0.05, 0.305, 0.585, 0.84, 1.095, 1.35, 1.605)]
slow = [norm(hp(x, 120)) for x in slow]; fast = [norm(hp(x, 120)) for x in fast]
for i, (t, area, w, vis) in enumerate(E['steps']):
    running = EV['renn'] <= t < EV['fast']
    src = (fast if running else slow)[i % (len(fast) if running else len(slow))]
    g = -15 + 4 * min(1, w) + (2 if running else 0) - (5 if area == 'normal' else 0) - (0 if vis else 6) + rng.uniform(-1.5, 1.5)
    if area in ('hall', 'room2'): src = verb(src, 2.6, 0.38, 4500)
    elif area == 'corr': src = verb(src, 0.5, 0.15)
    put(src, t, g, pan=rng.uniform(-0.1, 0.1))

# Ganzer SFX-Bus: schrille Höhen sanft weg (Stimme bleibt unberührt)
mix = lp(mix, 6500)
# ---------- Voice-over + Musik ----------
import os
VO = 'audio/voiceover_level37.mp3'
vo = np.zeros_like(mix)
if os.path.exists(VO):
    seg = json.load(open('plan/vo_segments.json'))
    def piece(a, b, tempo, f=VO):
        bb = subprocess.run(['ffmpeg', '-v', 'error', '-ss', f'{a:.3f}', '-to', f'{b:.3f}', '-i', f, '-af', f'atempo={tempo}', '-ac', '2', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True).stdout
        return np.frombuffer(bb, np.float32).reshape(-1, 2).copy()
    def place(y, t):
        i = int(t * SR); n = min(len(y), N - i)
        if n > 0: vo[i:i + n] += y[:n]
    for g in seg['intro']: y = fade(piece(*g['src'], g['tempo'], g.get('file', VO)), 0.005, 0.03); y = y * (0.12 / np.sqrt((y[np.abs(y).mean(1) > np.abs(y).mean(1).max() * 0.05] ** 2).mean())) * db(1.5); place(y, g['at'])
    # Geschichte: Stücke ohne Pausen hart aneinander (5 ms Blende), dann atempo
    raw = load(VO); parts = []
    for a, b in seg['story']['keep']:
        parts.append(fade(raw[int(a * SR):int(b * SR)], 0.005, 0.008))
    cat = np.concatenate(parts); cat.astype(np.float32).tofile('/tmp/vo_cat.f32')
    bb = subprocess.run(['ffmpeg', '-v', 'error', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '/tmp/vo_cat.f32', '-af', f"atempo={seg['story']['tempo']}", '-f', 'f32le', '-'], capture_output=True).stdout
    place(np.frombuffer(bb, np.float32).reshape(-1, 2).copy(), seg['story']['at'])
    # Stimme vorne: SFX unter der Stimme leicht ducken
    env = np.abs(vo).mean(1); k = int(0.08 * SR); env = np.convolve(env, np.ones(k) / k, 'same')
    act = np.clip(env / (env.max() * 0.08 + 1e-9), 0, 1)
    vr = np.sqrt((vo[act > 0.5] ** 2).mean()); vo *= 0.12 / vr          # Stimme auf Referenz
    mix *= db(-5); mix *= (1 - act * (1 - db(-3)))[:, None]             # SFX-Bus -5 dB, unter Stimme weitere -3 dB
MUS = [f for f in sorted(os.listdir('audio/music')) if f.endswith(('.mp3', '.wav'))] if os.path.isdir('audio/music') else []
if MUS:
    spec = json.load(open('audio/music/plan.json')) if os.path.exists('audio/music/plan.json') else [{'file': MUS[0], 't0': RL['push1'], 't1': DUR, 'off': 0, 'db': -20}]
    for m in spec:
        y = norm(load('audio/music/' + m['file'])); L = int((m['t1'] - m['t0']) * SR); o = int(m['off'] * SR)
        y = fade(y[o:o + L], m.get('fi', 0.4), m.get('fo', 1.5)); before = mix.copy(); put(y, m['t0'], m['db']); st = (mix - before)
        st[int(m['t0'] * SR):int(m['t1'] * SR)].astype(np.float32).tofile('/tmp/mus_' + m['file'] + '.f32')
vo.astype(np.float32).tofile('/tmp/vo.f32')
mix = mix + vo
# ---------- Master ----------
peak = np.abs(mix).max(); mix = mix / max(peak, 1e-6) * 0.7
mix.astype(np.float32).tofile('audio/sfx_mix.f32')
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', 'audio/sfx_mix.f32',
                '-af', 'loudnorm=I=-14:TP=-1.5:LRA=14', '-ar', str(SR), '-c:a', 'pcm_s16le', 'audio/mix.wav'], check=True)
print('ok', DUR)
