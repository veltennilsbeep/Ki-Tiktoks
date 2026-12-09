"""Mix Level 33 Tag 4 (Rolltreppe): python3 scripts/mix.py -> audio/mix.wav
Stimme -16 LUFS (klar, nie gefiltert). Musik -27 LUFS (>= 10 dB darunter, leichtes Ducken), aus vom Ruck bis unten und in der Stille nach dem Sturz.
SFX einzeln unter der Stimme, am Anfang nur Raumton + leises Neon-Flackern (keine schrillen Effekte), harte Stellen dumpf (Tiefpass)."""
import json, subprocess, numpy as np, pyloudnorm as pyln
SR = 48000; A = 'audio/'; FX = A + 'sfx/'
T = json.load(open('plan/timeline.json')); S = [x['t0'] for x in T['sentences']]
W = lambda i, k: T['sentences'][i]['words'][k][1]
DUR = T['dur'] + 0.2
meter = pyln.Meter(SR); s = lambda t: int(round(t * SR))
def dec(p, af=None):
    cmd = ['ffmpeg', '-v', 'error', '-i', p] + (['-af', af] if af else []) + ['-f', 'f32le', '-ac', '2', '-ar', str(SR), '-']
    return np.frombuffer(subprocess.run(cmd, capture_output=True).stdout, np.float32).reshape(-1, 2).copy()
def lufs(x): return meter.integrated_loudness(x.astype(np.float64)) if len(x) > SR * 0.4 else 20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-9) - 0.7
def at(x, target): return x * 10 ** ((target - lufs(x)) / 20)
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
def loop(x, dur): n = s(dur); return np.concatenate([x] * (n // len(x) + 1))[:n]
def fx(n, target, af=None): return at(dec(FX + n, af), target)
vo = np.zeros((s(DUR), 2), np.float32); v = at(dec(A + 'vo_final.wav'), -16); vo[:min(len(v), len(vo))] = v[:len(vo)]
B = Bus(); MUS = Bus()
RUCK = W(14, 2) - 0.05; REV = W(16, 1); E2REV = W(20, 4); RUN = S[22] + 0.15; FAST = S[25]; STUM = W(27, 1) + 0.1; PULL = W(27, 4); GONE = S[29]
JUMP0 = W(31, 1) - 0.15; TOP = S[35]; BOT = S[18]
# Musik: leise ab 0, aus beim Ruck (nur Stille + Mechanik), wieder ab „Unten steigen die Puppen aus“, aus bei „Dann ist es still“, wieder ab dem Sprung
mm = at(dec(A + 'music_main.mp3'), -27)
MUS.put(mm, 0, fin=0.4, fout=0.25, dur=RUCK + 0.1, off=30.0)
MUS.put(mm, BOT, fin=0.5, fout=0.3, dur=GONE - BOT, off=75.0)
MUS.put(mm, JUMP0, fin=0.4, fout=0.25, dur=DUR - JUMP0, off=110.0)
# Raumton: Neon-Summen + Mall-Brummen (dumpf)
B.put(loop(fx('room_tone.mp3', -40, 'lowpass=f=1500'), DUR), 0, fin=0.5, fout=0.3)
B.put(loop(fx('mixkit_2297.mp3', -43, 'lowpass=f=900'), DUR), 0, fin=0.8, fout=0.3)
# Rolltreppen-Motor: tiefes Brummen, dumpf. Läuft bis zum Ruck, steht still, läuft rückwärts, wird schneller (höher), oben hört es auf
hum = lambda rate, db: fx('mixkit_2745.mp3', db, f'asetrate=48000*{rate},aresample=48000,lowpass=f=1200')
B.put(hum(1.0, -35), 0, fin=0.6, fout=0.12, dur=RUCK + 0.1, off=5)
B.put(hum(0.92, -35), REV, fin=0.5, fout=0.3, dur=FAST - REV, off=20)
B.put(hum(1.15, -33), FAST, fin=0.3, fout=0.3, dur=STUM - FAST, off=30)
B.put(hum(1.35, -32), STUM, fin=0.1, fout=0.6, dur=GONE + 0.4 - STUM, off=40)
B.put(hum(0.95, -37), GONE + 0.2, fin=1.0, fout=0.4, dur=TOP + 1.2 - GONE - 0.2, off=50)
# Stufen-Klackern (Mechanik) leise, dumpf
clk = fx('mixkit_3117.mp3', -38, 'lowpass=f=2200')
for t in np.arange(0.6, RUCK - 0.5, 2.4): B.put(clk, float(t), fin=0.2, fout=0.3, db=-2)
for t in np.arange(FAST, STUM, 0.9): B.put(clk, float(t), fin=0.05, fout=0.2, db=-1, dur=1.0)
# Hook: leise Plastik-Klicks der Puppe (keine schrillen Effekte am Anfang)
plas = fx('mixkit_1124.mp3', -31, 'asetrate=48000*0.55,aresample=48000,lowpass=f=2500')
B.put(plas, 0.35, db=-6, dur=0.4); B.put(plas, 1.1, db=-8, dur=0.4)
# Regel-Schild flackert leise
B.put(fx('mixkit_1455.mp3', -34, 'lowpass=f=2500'), S[4] + 0.2, fout=0.15, dur=0.5)
# Köpfe drehen sich mit (Plastik-Knacken)
for k in range(3): B.put(plas, W(13, 5) + 0.25 * k, db=-3, dur=0.4)
B.put(fx('mixkit_1495.mp3', -31, 'lowpass=f=1400'), S[13] - 0.05, fout=0.4, dur=1.2)
# Ruck: dumpfer Metallschlag + Rumpeln (Tiefpass, nicht lauter als die Stimme)
B.put(fx('mixkit_2980.mp3', -27, 'lowpass=f=900'), RUCK, fout=0.5, dur=1.6)
B.put(fx('mixkit_565.mp3', -28, 'lowpass=f=700'), RUCK + 0.02, fout=0.6, dur=1.3)
# Rückwärts: Maschine läuft wieder an (dumpf)
B.put(fx('mixkit_2689.mp3', -33, 'lowpass=f=1500'), REV - 0.3, fin=0.2, fout=0.5, dur=2.0)
# Unten: Puppen steigen aus (Plastikschritte)
for t in np.arange(BOT + 0.1, BOT + 1.8, 0.4): B.put(plas, float(t), db=-4, dur=0.4)
B.put(fx('mixkit_1495.mp3', -32, 'lowpass=f=1200'), S[19], fout=0.4, dur=1.2)
# Andere Treppe läuft an
B.put(fx('mixkit_2650.mp3', -35, 'lowpass=f=1500'), E2REV - 0.2, fin=0.3, fout=0.5, dur=2.2)
# Maskenatmen: Spannung ab dem Ruck bis zur Frage
br = fx('mixkit_2232.mp3', -34, 'lowpass=f=4000')
B.put(loop(br, S[21] + 1.0 - RUCK - 1.0), RUCK + 1.0, fin=0.4, fout=0.4, db=-1)
# Kollege rennt: Laufschritte auf Metall + Angst-Atmen
B.put(fx('run_indoor.mp3', -30, 'lowpass=f=3000'), RUN, fin=0.05, fout=0.3, dur=STUM - RUN)
B.put(fx('mixkit_379.mp3', -31, 'lowpass=f=4000'), RUN + 0.1, fin=0.1, fout=0.4, dur=STUM + 0.5 - RUN)
# Sturz + Schleifen nach unten (dumpf)
B.put(fx('bodyfall.mp3', -27, 'lowpass=f=1500'), STUM + 0.1, fout=0.4, dur=1.2)
B.put(fx('mixkit_2799.mp3', -31, 'lowpass=f=1800'), PULL, fin=0.05, fout=0.4, dur=1.2)
for k in range(4): B.put(plas, S[28] + 0.15 * k, db=-2, dur=0.4)
# Stille: nur Taschenlampen-Summen? → leises Funk-Rauschen bleibt weg; nur Raumton + Atmen
B.put(loop(br, S[31] - GONE), GONE + 0.3, fin=0.6, fout=0.3, db=-3)
# Sprung: Luft + Landung auf Metall (dumpf)
B.put(fx('whoosh_air.mp3', -32, 'lowpass=f=3000'), JUMP0, fout=0.3, dur=0.9)
B.put(fx('bodyfall.mp3', -30, 'lowpass=f=1200'), JUMP0 + 0.7, fout=0.3, dur=0.8)
# Puppe dreht den Kopf (Plastik-Knarzen, langsam)
for k in range(5): B.put(plas, S[33] + 0.8 + 0.35 * k, db=-4, dur=0.4)
B.put(loop(br, TOP - S[33]), S[33], fin=0.3, fout=0.4, db=-2)
# Summe
env = np.convolve(np.abs(vo).max(1), np.ones(s(0.05)) / s(0.05), 'same'); env = np.minimum(1, env / 0.02)
duck = np.convolve(1 - 0.3 * env, np.ones(s(0.15)) / s(0.15), 'same')[:, None]
mix = vo + B.x + MUS.x * duck
mix[-s(0.25):] *= np.linspace(1, 0.0, s(0.25))[:, None]
g = -14.0 - lufs(mix); mix = mix * 10 ** (g / 20); pk = np.abs(mix).max(); lim = 10 ** (-1.2 / 20)
if pk > lim: mix = np.tanh(mix / lim * 0.98) * lim
open('/tmp/claude-0/l33t4mix.f32', 'wb').write(mix.astype(np.float32).tobytes())
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ac', '2', '-ar', str(SR), '-i', '/tmp/claude-0/l33t4mix.f32', A + 'mix.wav'], check=True)
act = np.abs(MUS.x).max(1) > 1e-5; mv = (MUS.x * duck)[act]; vv = vo[act]
print('gesamt LUFS', round(lufs(mix), 1), 'peak dBFS', round(20 * np.log10(np.abs(mix).max()), 1), '| Stimme', round(lufs(vo) + g, 1), 'Musik', round(lufs(mv) + g, 1), 'Abstand', round(lufs(vv) - lufs(mv), 1))
def st(x):
    w = s(0.4); n = len(x) // w; return 20 * np.log10(np.sqrt((x[:n * w].mean(1).reshape(n, w) ** 2).mean(1)) + 1e-9)
sv, sb = st(vo), st(B.x); print('SFX max (400ms) dB', round(sb.max(), 1), 'Stimme max', round(sv.max(), 1), 'SFX lauter als Stimm-Median an', int((sb > np.median(sv[sv > -40])).sum()), 'Fenstern')
print('erste 2 s: SFX max', round(st(B.x[:s(2)]).max(), 1), 'dB, Stimme', round(st(vo[:s(2)]).max(), 1))
