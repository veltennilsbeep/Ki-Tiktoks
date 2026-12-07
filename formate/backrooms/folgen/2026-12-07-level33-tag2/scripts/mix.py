"""Mix Level 33 Tag 2 (Kino): python3 scripts/mix.py -> audio/mix.wav
Stimme -16 LUFS (klar, ungefiltert). Musik -27 LUFS (11 dB darunter, + leichtes Ducken), im Dunkeln (Film reißt -> Kollege rennt) aus.
SFX einzeln unter der Stimme, am Anfang nur leiser Projektor + Raumton (keine schrillen Effekte), harte Stellen dumpf (Tiefpass)."""
import json, subprocess, numpy as np, pyloudnorm as pyln
SR = 48000; A = 'audio/'; FX = A + 'sfx/'
T = json.load(open('plan/timeline.json')); DUR = T['dur']; S = [x['t0'] for x in T['sentences']]
W = lambda i, k: T['sentences'][i]['words'][k][1]
P0, P1 = T['pause']
meter = pyln.Meter(SR)
s = lambda t: int(round(t * SR))
def dec(p, af=None):
    cmd = ['ffmpeg', '-v', 'error', '-i', p] + (['-af', af] if af else []) + ['-f', 'f32le', '-ac', '2', '-ar', str(SR), '-']
    return np.frombuffer(subprocess.run(cmd, capture_output=True).stdout, np.float32).reshape(-1, 2).copy()
def lufs(x): return meter.integrated_loudness(x.astype(np.float64)) if len(x) > SR * 0.4 else 20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-9) - 0.7
def at(x, target): l = lufs(x); return x * 10 ** ((target - l) / 20)
def fade(x, a, b):
    x = x.copy(); n1, n2 = s(a), s(b)
    if n1 and len(x) > n1: x[:n1] *= np.linspace(0, 1, n1)[:, None]
    if n2 and len(x) > n2: x[-n2:] *= np.linspace(1, 0, n2)[:, None]
    return x
class Bus:
    def __init__(self): self.x = np.zeros((s(DUR), 2), np.float32)
    def put(self, x, t, db=0.0, fin=0.0, fout=0.05, dur=None, off=0.0):
        x = x[s(off):]; x = x[:s(dur)] if dur else x
        x = fade(x, fin, fout) * 10 ** (db / 20); i = s(t); n = min(len(x), len(self.x) - i)
        if n > 0: self.x[i:i + n] += x[:n]
def loop(x, dur):
    n = s(dur); return np.concatenate([x] * (n // len(x) + 1))[:n]
def fx(n, target, af=None): return at(dec(FX + n, af), target)

vo = dec(A + 'vo_final.wav')[:s(DUR)]; vo = np.vstack([vo, np.zeros((s(DUR) - len(vo), 2), np.float32)]); vo = at(vo, -16)
B = Bus(); MUS = Bus()
DARK = S[12]; TEAR = W(11, 1); RUN = S[14]
# --- Musik: von Anfang an leise (Fade 0,4 s), aus beim Filmriss, wieder ab „Dein Kollege rennt los“
mm = at(dec(A + 'music_main.mp3'), -27)
MUS.put(mm, 0.0, fin=0.4, fout=0.25, dur=TEAR - 0.05, off=20.0)
MUS.put(mm, RUN, fin=0.3, fout=0.25, dur=DUR - RUN, off=90.0)
# --- Raumton + Projektor (leise, dumpf) bis zum Filmriss
hum = fx('mixkit_2297.mp3', -40, 'lowpass=f=1200'); B.put(loop(hum, DUR), 0.0, fin=0.6, fout=0.3)
proj = fx('mixkit_2504.mp3', -36, 'lowpass=f=1800,highpass=f=80')
B.put(proj, 0.0, fin=0.6, fout=0.08, dur=TEAR + 0.1)
rat = fx('mixkit_2556.mp3', -37, 'lowpass=f=3000')
B.put(loop(rat, TEAR + 0.1), 0.0, fin=0.8, fout=0.08)
# Filmriss: Knistern + Glitch dumpf
B.put(fx('mixkit_1457.mp3', -27, 'lowpass=f=2500'), TEAR, fout=0.2, dur=0.7)
B.put(fx('mixkit_1455.mp3', -28, 'lowpass=f=2200'), W(11, 3), fout=0.2, dur=0.5)
# Es wird dunkel: tiefer Swish
B.put(fx('mixkit_1495.mp3', -27, 'lowpass=f=1500'), DARK - 0.05, fout=0.4, dur=1.4)
# Taschenlampen klicken
clk = fx('mixkit_2585.mp3', -25, 'lowpass=f=5000')
B.put(clk, W(12, 2) + 0.12, dur=0.35, fout=0.1); B.put(clk, W(12, 2) + 0.35, db=-2, dur=0.35, fout=0.1)
# Puppen tauchen hinter euch auf / drehen Köpfe: Plastik-Klicks + tiefer Schlag (dumpf)
B.put(fx('mixkit_1143.mp3', -25, 'lowpass=f=1500'), W(6, 4) - 0.05, fout=0.6, dur=2.0)
plas = fx('mixkit_1124.mp3', -27, 'asetrate=48000*0.55,aresample=48000,lowpass=f=2500')
for t in [S[9] + d for d in (0.0, 0.18, 0.31, 0.5, 0.62, 0.85, 1.1)]: B.put(plas, t, db=-2, dur=0.4)
for t in [S[6] + d for d in (0.55, 0.7, 0.92)]: B.put(plas, t, db=-3, dur=0.4)
# Atmen in der Maske (Spannung)
br = fx('mixkit_2232.mp3', -33, 'lowpass=f=4000')
B.put(br, S[13], fin=0.3, fout=0.5, dur=P0 - S[13] + 0.3)
B.put(br, S[18], fin=0.3, fout=0.5, dur=S[21] - S[18])
# Countdown: Herzschlag + Ticken
hb = fx('heartbeat.mp3', -28)
B.put(loop(hb, P1 - (S[13] + 1.5)), S[13] + 1.5, fin=1.0, fout=0.2)
B.put(fx('mixkit_1047.mp3', -24), P0 + 0.02, fin=0.05, fout=0.15, dur=P1 - P0)
# Kollege rennt: angestrengtes Atmen, Plastikfüße
B.put(fx('mixkit_379.mp3', -29, 'lowpass=f=4000'), RUN + 0.1, fin=0.1, fout=0.3, dur=2.3)
for t in [31.85, 32.05, 32.3, 32.45, 32.7, 32.95, 33.2, 33.35, 33.6, 33.9]: B.put(plas, t, db=-1, dur=0.4)
GRAB = 32.86
B.put(fx('mixkit_773.mp3', -24, 'lowpass=f=1200'), GRAB, fout=0.5, dur=1.6)
B.put(fx('mixkit_3158.mp3', -26, 'lowpass=f=4000'), GRAB + 0.08, fout=0.2, dur=1.0)
B.put(fx('mixkit_2561.mp3', -31, 'lowpass=f=3000'), GRAB + 0.25, fin=0.05, fout=0.3, dur=1.0)
# Lampe rollt
B.put(fx('mixkit_2819.mp3', -29, 'asetrate=48000*0.7,aresample=48000,lowpass=f=2500'), S[17], fin=0.05, fout=0.3, dur=1.5)
# erstarren / die Letzte (dumpfer Schlag, nicht lauter als die Stimme)
for t in [S[19] + 0.05, W(19, 3)]: B.put(plas, t, db=0, dur=0.4)
B.put(fx('mixkit_565.mp3', -24, 'lowpass=f=900'), S[20] - 0.03, fout=0.6, dur=1.8)
hb2 = loop(hb, S[21] - S[20]); B.put(hb2, S[20], db=-2, fin=0.4, fout=0.3)
# Tür (Metall, dumpf)
B.put(fx('mixkit_1534.mp3', -26, 'lowpass=f=2500'), W(21, 2), fout=0.4, dur=1.6)

# --- Summe: Musik leicht unter der Stimme ducken, SFX nie über der Stimme ---
env = np.convolve(np.abs(vo).max(1), np.ones(s(0.05)) / s(0.05), 'same'); env = np.minimum(1, env / 0.02)
duck = np.convolve(1 - 0.3 * env, np.ones(s(0.15)) / s(0.15), 'same')[:, None]
mix = vo + B.x + MUS.x * duck
mix[-s(0.25):] *= np.linspace(1, 0.0, s(0.25))[:, None]
g = -14.0 - lufs(mix); mix = mix * 10 ** (g / 20); pk = np.abs(mix).max(); lim = 10 ** (-1.2 / 20)
if pk > lim: mix = np.tanh(mix / lim * 0.98) * lim
open('/tmp/l33t2mix.f32', 'wb').write(mix.astype(np.float32).tobytes())
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ac', '2', '-ar', str(SR), '-i', '/tmp/l33t2mix.f32', A + 'mix.wav'], check=True)
mv = MUS.x[:s(TEAR)] * duck[:s(TEAR)]; vv = vo[:s(TEAR)]
print('gesamt LUFS', round(lufs(mix), 1), 'peak dBFS', round(20 * np.log10(np.abs(mix).max()), 1), '| Stimme', round(lufs(vo) + g, 1), 'Musik', round(lufs(mv) + g, 1), 'Abstand', round(lufs(vv) - lufs(mv), 1))
# SFX-Spitzen gegen Stimme (kurzzeitig, 400 ms)
def st(x):
    w = s(0.4); n = len(x) // w; return 20 * np.log10(np.sqrt((x[:n * w].mean(1).reshape(n, w) ** 2).mean(1)) + 1e-9)
sv, sb = st(vo), st(B.x); print('SFX max (400ms) dB', round(sb.max(), 1), 'Stimme max', round(sv.max(), 1), 'SFX lauter als Stimm-Mittel an', int((sb > np.median(sv[sv > -40])).sum()), 'Fenstern')
