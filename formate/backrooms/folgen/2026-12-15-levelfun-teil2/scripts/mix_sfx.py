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
bed('mixkit_999', 0, RL['push1'] + 0.3, -16, 0.05, 0.2, f=lambda y: lp(lp(y, 1600), 3000))   # Alarm dumpf + leiser, damit er nicht in den Ohren sticht   # Alarm läuft von Anfang an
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

# Intro-Bus: alles Unheimliche endet sauber beim Schnitt in die normale Welt
cutT = RL['push1'] + 0.05; ci = int(cutT * SR); fo = int(0.2 * SR)
mix[ci:ci + fo] *= np.linspace(1, 0, fo)[:, None]; mix[ci + fo:] = 0
P0 = RL['push1']
# ---------- Raumton Level Fun ----------
bed('mixkit_2504', P0 - 0.05, DUR + 0.3, -26, 0.2, 0.3, f=lambda y: lp(y, 500))
bed('mixkit_3199', P0 - 0.05, DUR + 0.3, -20, 0.2, 0.3)
bed('mixkit_3081', P0 - 0.05, DUR + 0.3, -22, 0.2, 0.3, off=14)
put(norm(cut(S('mixkit_773'), 0, 2.0)), P0 + 0.03, -10)
bed('mixkit_559', P0 - 0.05, EV['tuer'] + 0.3, -14, 0.1, 0.4)
# Kuchen weggeschlagen
put(norm(cut(S('mixkit_2182'), 0, 0.6)) if False else norm(cut(S('mixkit_565'), 0, 1.0)), EV['weg'] - 0.04, -9)
put(norm(cut(S('mixkit_1236'), 0, 2.2, 0.02, 0.4)), EV['und'] + 0.05, -14)
put(norm(cut(S('mixkit_1492'), 0, 1.2)), EV['durch'] - 0.1, -15)
# Kichern + Schritte hinter dir
put(verb(norm(cut(S('mixkit_2885', 0.82), 0, 2.4)), 2.6, 0.5), EV['hinter'] + 0.35, -8, pan=-0.2)
put(verb(norm(cut(S('mixkit_413', 0.9), 0, 2.0)), 2.6, 0.5), EV['hinter'] + 0.8, -16, pan=0.3)
heavy = [norm(hp(cut(S('mixkit_534'), a, a + 0.32, 0.003, 0.12), 60)) for a in (1.0, 1.55, 2.1, 2.62)]
for k in range(5): put(verb(heavy[k % 4], 1.6, 0.35), EV['schritte'] - 0.05 + k * 0.27, -9)
# Ballons platzen
for dt, g in [(0.05, -5), (0.3, -7), (0.55, -6)]: put(verb(norm(cut(S('mixkit_2364'), 0, 0.6)), 1.8, 0.35), EV['platzen'] + dt, g, pan=rng.uniform(-0.4, 0.4))
put(norm(cut(S('mixkit_2359'), 0, 1.0, 0.005, 0.3)), EV['platzen'] + 0.1, -15)
# Rutschen über Konfetti
put(norm(cut(S('mixkit_1222') if False else S('mixkit_1274'), 0, 0.9, 0.01, 0.4)), EV['rutschst'] + 0.05, -14)
put(norm(cut(S('mixkit_2885'), 0, 2.1)), EV['gang'] + 0.3, -24, pan=0.5)
# Geschenk wackelt
for k in range(4): put(norm(cut(S('mixkit_2182'), 0, 0.25, 0.002, 0.08)), EV['eins'] + 0.05 + k * 0.17, -13)
put(norm(cut(S('mixkit_2873'), 0, 1.6)), EV['eins'] + 0.4, -17)
# Bällebad
put(norm(cut(S('mixkit_2630'), 0, 3.0, 0.02, 0.8)), EV['riesiges'] - 0.1, -16)
balls = norm(cut(S('mixkit_1555'), 0, 1.2, 0.01, 0.5))
put(verb(norm(cut(S('mixkit_1236'), 0, 0.6)), 1.2, 0.2), EV['springst'] + 0.05, -14)
put(balls, EV['tauchst'] - 0.2, -8); put(norm(cut(S('mixkit_2819'), 0, 1.5, 0.01, 0.5)), EV['tauchst'] - 0.1, -12)
# Stille: alles fällt weg, nur dumpfer Herzschlag
bed('heartbeat', EV['stille'], EV['kletterst'], -13, 0.4, 0.4, f=lambda y: lp(y, 700))
bed('mixkit_2749', EV['ueber'] - 0.2, EV['kletterst'], -18, 0.6, 0.5)
for k in range(7): put(lp(verb(heavy[k % 4], 1.4, 0.3), 1200), EV['ueber'] + k * 0.38, -11)
put(verb(norm(cut(S('mixkit_2234'), 0, 1.6, 0.05, 0.5)), 1.5, 0.3), EV['er'] + 0.05, -9)
put(norm(cut(S('mixkit_2240'), 0, 1.4, 0.05, 0.4)), EV['er'] + 0.7, -15)
put(norm(cut(S('mixkit_1464'), 0, 1.0)), EV['steckt'] - 0.1, -15)
put(norm(cut(S('mixkit_677'), 0, 2.5)), EV['immer'] + 0.05, -12)
for k in range(4): put(lp(verb(heavy[k % 4], 1.4, 0.3), 1500), EV['der'] + 0.2 + k * 0.4, -14 - k * 2)
put(balls, EV['kletterst'] + 0.05, -11)
# Ballon-Raum: Gummi quietscht, zwei platzen
for k in range(4): put(norm(cut(S('mixkit_1010'), 0, 0.6, 0.01, 0.2)), EV['schiebst'] + 0.2 + k * 0.55, -22, pan=rng.uniform(-0.5, 0.5))
put(verb(norm(cut(S('mixkit_2364'), 0, 0.6)), 1.8, 0.35), EV['platzt'] + 0.05, -3)
put(verb(norm(cut(S('mixkit_2364'), 0, 0.6)), 1.8, 0.35), EV['einer3'] + 0.02, -3)
put(norm(S('mixkit_565')), EV['platzt'] + 0.05, -12)
for k in range(3): put(norm(cut(S('mixkit_2585'), 0, 0.4)), EV['sie'] - 0.05 + k * 0.17, -15)
put(norm(cut(S('mixkit_773'), 0, 2.0)), EV['sie'], -10)
put(verb(norm(cut(S('mixkit_2885', 0.78), 0, 2.4)), 2.6, 0.5), EV['sie'] + 0.4, -12)
put(norm(cut(S('mixkit_1236'), 0, 1.6, 0.02, 0.4)), EV['rennst2'] + 0.05, -14)
# Ausgang
bed('mixkit_559', EV['am'], DUR + 0.3, -15, 0.3, 0.3)
put(norm(cut(S('mixkit_2917'), 0, 5)), EV['zwei'] - 0.1, -13)
bed('mixkit_2504', EV['ueber2'], EV['rechte'], -24, 0.2, 0.2, f=lambda y: hp(y, 200))
put(norm(cut(S('mixkit_190'), 0, 2.0, 0.02, 0.6)), EV['dahinter'] - 0.1, -15)
bed('mixkit_2482', EV['dahinter'], EV['kichern2'] + 0.3, -16, 0.5, 0.4)
put(verb(norm(cut(S('mixkit_2885', 0.75), 0, 2.4)), 2.8, 0.55), EV['kichern2'] - 0.1, -8, pan=0.2)
put(verb(norm(cut(S('mixkit_413', 0.85), 0, 2.0)), 2.8, 0.55), EV['kichern2'] + 0.5, -13, pan=-0.2)
for k in range(5): put(verb(heavy[k % 4], 1.6, 0.35), EV['kichern2'] + 0.1 + k * 0.3, -12 + k)
put(norm(S('riser')), EV['q'] - 2.3, -15)
put(norm(cut(S('mixkit_773'), 0, 2.2)), EV['q'] + 0.02, -9)
put(norm(S('mixkit_3005')), EV['smileyQ'], -16)
put(norm(S('mixkit_3005')), EV['oder'], -16)
# ---------- Schritte ----------
stepS = [norm(hp(cut(S('mixkit_534'), a, a + 0.32, 0.003, 0.12), 90)) for a in (1.0, 1.55, 2.1, 2.62, 3.15, 3.7)]
for t, area, w, vis in E['steps']:
    if EV['springst'] < t < EV['raum']: continue
    put(verb(stepS[int(t * 13) % len(stepS)], 1.2, 0.25, 4000), t, -14 + rng.uniform(-1.5, 1.0))

# ---------- Voice-over + Musik ----------
import os
VO = 'audio/voiceover.mp3'
vo = np.zeros_like(mix)
if os.path.exists(VO):
    seg = json.load(open('plan/vo_segments.json'))
    def piece(a, b, tempo, f=VO):
        bb = subprocess.run(['ffmpeg', '-v', 'error', '-ss', f'{a:.3f}', '-to', f'{b:.3f}', '-i', f, '-af', f'atempo={tempo}', '-ac', '2', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True).stdout
        return np.frombuffer(bb, np.float32).reshape(-1, 2).copy()
    def place(y, t):
        i = int(t * SR); n = min(len(y), N - i)
        if n > 0: vo[i:i + n] += y[:n]
    for g in seg['intro']: y = fade(piece(*g['src'], g['tempo'], g.get('file', VO)), 0.005, 0.03); y = y * (0.12 / np.sqrt((y[np.abs(y).mean(1) > np.abs(y).mean(1).max() * 0.05] ** 2).mean())) * db(-3.5); place(y, g['at'])  # Intro-Stimme 5 dB leiser (Nils 15.12.)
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
np.save('audio/premaster.npy', mix.astype(np.float32))
# ---------- Master ----------
peak = np.abs(mix).max(); mix = mix / max(peak, 1e-6) * 0.7
mix.astype(np.float32).tofile('audio/sfx_mix.f32')
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', 'audio/sfx_mix.f32',
                '-af', 'loudnorm=I=-14:TP=-1.5:LRA=14', '-ar', str(SR), '-c:a', 'pcm_s16le', 'audio/mix.wav'], check=True)
print('ok', DUR)
