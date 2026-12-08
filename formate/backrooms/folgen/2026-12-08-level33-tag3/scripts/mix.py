"""Mix Level 33 Tag 3 (Food-Court): python3 scripts/mix.py -> audio/mix.wav
Stimme -16 LUFS (klar, nie gefiltert). Musik -27 LUFS (>= 10 dB darunter, leichtes Ducken), aus vom Topf-Scheppern bis zum Kühlraum.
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
FORK = W(10, 3) + 0.05 + 0.28; BELL = W(11, 1) + 0.05; DOORS = W(12, 1); SNIFF = S[15]; SMELL = S[17]; HIDE = S[18]; RUN = S[21] + 0.12
POT = W(24, 1) + 0.12; GONE = S[25]; COLD = S[26]; SNIFF2 = S[28]; STOP = S[22]
# Musik: leise ab 0 (Fade 0,4 s), aus beim Topf (Stille + Funkrauschen), wieder ab der Kühlraumtür
mm = at(dec(A + 'music_main.mp3'), -27)
MUS.put(mm, 0, fin=0.4, fout=0.3, dur=POT - 0.05, off=45.0)
MUS.put(mm, COLD + 0.9, fin=0.6, fout=0.25, dur=DUR - COLD - 0.9, off=120.0)
# Raumton: Neon-Summen + tiefes Brummen (dumpf)
B.put(loop(fx('room_tone.mp3', -40, 'lowpass=f=1500'), DUR), 0, fin=0.5, fout=0.3)
B.put(loop(fx('mixkit_2297.mp3', -42, 'lowpass=f=900'), DUR), 0, fin=0.8, fout=0.3)
# Hook: Neon flackert leise (0,9 s)
B.put(fx('mixkit_1455.mp3', -33, 'lowpass=f=2500'), 0.9, fout=0.2, dur=0.6)
# „Doch.“ – tiefer Swish, dumpf
B.put(fx('mixkit_1495.mp3', -30, 'lowpass=f=1400'), S[4] - 0.05, fout=0.4, dur=1.2)
# Er isst: Besteck auf Teller (leise)
B.put(fx('mixkit_2835.mp3', -33, 'lowpass=f=5000'), S[7], fout=0.2, dur=0.9)
# Regel geht flackernd an
B.put(fx('mixkit_1455.mp3', -31, 'lowpass=f=2500'), W(8, 3) - 0.05, fout=0.15, dur=0.5)
# Gabel fällt (Besteck-Klirren kurz)
B.put(fx('mixkit_2835.mp3', -28, 'lowpass=f=6000'), FORK - 0.02, fout=0.15, dur=0.35, off=1.2)
# Küchenglocke (gedämpft, nicht schrill)
B.put(fx('mixkit_1609.mp3', -27, 'lowpass=f=5000,highshelf=f=3000:g=-6'), BELL - 0.02, fout=0.5, dur=1.4)
# Schwingtüren
B.put(fx('mixkit_195.mp3', -29, 'lowpass=f=2500'), DOORS - 0.1, fout=0.4, dur=1.4)
# Köche: steife Plastik-Schritte (tief, leise)
plas = fx('mixkit_1124.mp3', -30, 'asetrate=48000*0.55,aresample=48000,lowpass=f=2500')
for t in np.arange(DOORS + 0.2, 24.6, 0.42): B.put(plas, float(t), db=-3, dur=0.4)
# Schnüffeln: kreatürliches Atmen sehr leise, dumpf
B.put(fx('mixkit_2240.mp3', -32, 'lowpass=f=2000'), SNIFF, fin=0.2, fout=0.4, dur=SMELL + 1.5 - SNIFF)
# Köpfe schnappen zum Grünen: dumpfer Schlag
B.put(fx('mixkit_565.mp3', -26, 'lowpass=f=800'), SMELL - 0.02, fout=0.6, dur=1.5)
# Atmen in der Maske (Verstecken, Frage)
br = fx('mixkit_2232.mp3', -33, 'lowpass=f=4000')
B.put(loop(br, RUN - HIDE), HIDE, fin=0.3, fout=0.3)
# Grüner rennt: Laufschritte + Angst-Atmen
B.put(fx('run_indoor.mp3', -30, 'lowpass=f=3000'), RUN + 0.2, fin=0.05, fout=0.3, dur=3.2)
B.put(fx('mixkit_379.mp3', -31, 'lowpass=f=4000'), RUN + 0.1, fin=0.1, fout=0.4, dur=3.4)
# Köche bleiben stehen / drehen sich: Plastik-Klicks einzeln
for k in range(4): B.put(plas, W(23, 0) + 0.2 + 0.5 * k, db=-1, dur=0.4)
B.put(fx('mixkit_565.mp3', -28, 'lowpass=f=700'), STOP - 0.02, fout=0.6, dur=1.3)
# Topf scheppert (dumpf, nicht lauter als die Stimme)
B.put(fx('mixkit_3158.mp3', -24, 'lowpass=f=3500'), POT + 0.38, fout=0.3, dur=1.2)
# Funkgerät rauscht (Bandpass, leise)
B.put(loop(fx('mixkit_2561.mp3', -31, 'highpass=f=400,lowpass=f=3500'), 2.4), GONE, fin=0.05, fout=0.5)
# Kühlraumtür: auf (Metall gleitend), zu (Metalltür, dumpf)
B.put(fx('mixkit_1534.mp3', -30, 'lowpass=f=2500'), 43.4, fout=0.4, dur=1.4)
B.put(fx('mixkit_201.mp3', -25, 'lowpass=f=1500'), COLD + 0.85, fout=0.4, dur=1.3)
# Kälte: Wind im Innenraum leise, Atmen
B.put(fx('mixkit_1172.mp3', -36, 'lowpass=f=2500'), COLD + 0.9, fin=0.6, fout=0.25, dur=DUR - COLD - 0.9)
B.put(loop(br, DUR - S[27]), S[27], fin=0.3, fout=0.25, db=-1)
# Koch schnüffelt am Türspalt (dumpf, hinter der Tür)
B.put(fx('mixkit_2240.mp3', -31, 'lowpass=f=900'), SNIFF2, fin=0.1, fout=0.4, dur=S[29] + 0.6 - SNIFF2)
for k in range(4): B.put(plas, S[29] + 0.3 + 0.45 * k, db=-6, dur=0.4)
# Summe
env = np.convolve(np.abs(vo).max(1), np.ones(s(0.05)) / s(0.05), 'same'); env = np.minimum(1, env / 0.02)
duck = np.convolve(1 - 0.3 * env, np.ones(s(0.15)) / s(0.15), 'same')[:, None]
mix = vo + B.x + MUS.x * duck
mix[-s(0.25):] *= np.linspace(1, 0.0, s(0.25))[:, None]
g = -14.0 - lufs(mix); mix = mix * 10 ** (g / 20); pk = np.abs(mix).max(); lim = 10 ** (-1.2 / 20)
if pk > lim: mix = np.tanh(mix / lim * 0.98) * lim
open('/tmp/l33t3mix.f32', 'wb').write(mix.astype(np.float32).tobytes())
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ac', '2', '-ar', str(SR), '-i', '/tmp/l33t3mix.f32', A + 'mix.wav'], check=True)
mv = MUS.x[:s(POT)] * duck[:s(POT)]; vv = vo[:s(POT)]
print('gesamt LUFS', round(lufs(mix), 1), 'peak dBFS', round(20 * np.log10(np.abs(mix).max()), 1), '| Stimme', round(lufs(vo) + g, 1), 'Musik', round(lufs(mv) + g, 1), 'Abstand', round(lufs(vv) - lufs(mv), 1))
def st(x):
    w = s(0.4); n = len(x) // w; return 20 * np.log10(np.sqrt((x[:n * w].mean(1).reshape(n, w) ** 2).mean(1)) + 1e-9)
sv, sb = st(vo), st(B.x); print('SFX max (400ms) dB', round(sb.max(), 1), 'Stimme max', round(sv.max(), 1), 'SFX lauter als Stimm-Median an', int((sb > np.median(sv[sv > -40])).sum()), 'Fenstern')
print('erste 2 s: SFX max', round(st(B.x[:s(2)]).max(), 1), 'dB, Stimme', round(st(vo[:s(2)]).max(), 1))
