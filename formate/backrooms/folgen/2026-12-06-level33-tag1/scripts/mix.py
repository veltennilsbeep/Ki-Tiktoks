"""Mix Level 33 Tag 1 (ganzes Video inkl. Intro-Ton): python3 scripts/mix.py -> audio/mix.wav
Stimme -16 LUFS, Musik -27 LUFS (11 dB darunter, + leichtes Ducken), SFX einzeln unter der Stimme. Intro-Ton gezähmt (kein schriller Ton)."""
import json, subprocess, numpy as np, pyloudnorm as pyln
SR = 48000; A = 'audio/'; FX = A + 'sfx/'
T = json.load(open('plan/timeline.json')); DUR = T['dur']; S = [x['t0'] for x in T['sentences']]
W = lambda i, k: T['sentences'][i]['words'][k][1]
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

# --- Stimme ---
vo = dec(A + 'vo_final.wav'); vo = vo[:s(DUR)]; act = vo[s(4.2):]; vo = vo * 10 ** ((-16 - lufs(act)) / 20)
# --- Intro: Stimme neu und klar (Daniel), Effekte getrennt und dumpf (Nils 06.12.: Stimme nie dumpf) ---
ivo = dec('/home/claude/ki-tiktoks/formate/backrooms/kit/intro/intro_vo_daniel.mp3', 'silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse,atempo=1.12')
ivo = ivo * 10 ** ((-16 - lufs(ivo)) / 20)
vo[s(0.12):s(0.12) + len(ivo)] += ivo[:s(4.1) - s(0.12)]
B = Bus(); MUS = Bus()
def fx(n, target, af=None): return at(dec(FX + n, af), target)
DUMPF = 'lowpass=f=1600,highshelf=f=1200:g=-6'
B.put(loop(fx('mixkit_2504.mp3', -31, DUMPF), 3.0), 0.0, fin=0.05, fout=0.3)
B.put(fx('mixkit_112.mp3', -27, 'lowpass=f=2200'), 0.08, dur=1.2, fout=0.4)
for t in [1.1, 1.45, 1.8, 2.15, 2.5, 2.8]: B.put(fx('mixkit_1124.mp3', -27, 'asetrate=48000*0.6,aresample=48000,' + DUMPF), t, dur=0.3)
B.put(fx('mixkit_1143.mp3', -23, DUMPF), 2.95, dur=1.3, fout=0.3)
B.put(fx('impact_big.mp3', -19, 'lowpass=f=1200'), 3.38, dur=1.0, fout=0.3)
B.put(loop(fx('mixkit_2297.mp3', -29), 1.3), 3.0, fin=0.1, fout=0.25)
# --- Musik ---
mm = dec(A + 'music_main.mp3'); mm = at(mm, -27)
P0, P1 = T['pause']
MUS.put(mm, 4.2, fin=0.4, fout=0.25, dur=P0 - 4.2)                 # bis zur Denkpause
MUS.put(mm, P1, fin=0.05, fout=0.3, dur=44.6 - P1, off=P0 - 4.2 + 2)  # Rot rennt
MUS.put(mm, 45.25, fin=0.6, fout=0.25, dur=DUR - 45.25, off=60.0)   # ab der Haube
# --- SFX ---
def fx(n, target, af=None): return at(dec(FX + n, af), target)
hum = fx('mixkit_2297.mp3', -36); B.put(loop(hum, DUR - 4.2), 4.2, fin=0.5, fout=0.3)
B.put(fx('mixkit_112.mp3', -24), 4.3, dur=1.5, fout=0.4); B.put(fx('mixkit_1534.mp3', -27), 4.3, dur=1.1, fout=0.3)
esc = fx('mixkit_2504.mp3', -31, 'lowpass=f=2500')
for a, b in [(9.53, 10.74), (29.46, 31.75), (P1, 45.2)]: B.put(loop(esc, b - a), a, fin=0.15, fout=0.15)
klong = fx('mixkit_2177.mp3', -18, 'asetrate=48000*0.62,aresample=48000,lowpass=f=4000,aecho=0.8:0.6:120|260:0.45|0.3,highshelf=f=3000:g=-6')
B.put(klong, W(14, 0) - 0.02, fout=0.6, dur=1.6)
B.put(fx('mixkit_1143.mp3', -26, 'lowpass=f=1500'), W(14, 0), fout=0.6, dur=2.0)
for i in (24, 25, 26): B.put(klong, W(i, 0) - 0.02, db=-1.0, fout=0.3, dur=0.9)
plas = fx('mixkit_1124.mp3', -27, 'asetrate=48000*0.55,aresample=48000,lowpass=f=2500')
for t in [25.0, 25.25, 25.55, 25.8, 26.1, 26.4, 26.9, 27.3]: B.put(plas, t, db=-2, dur=0.4)
hb = fx('heartbeat.mp3', -29)
B.put(loop(hb, P1 - 26.8), 26.8, fin=1.2, fout=0.2)
B.put(fx('mixkit_1047.mp3', -23), P0 + 0.02, fin=0.05, fout=0.15, dur=P1 - P0)
B.put(fx('mixkit_1455.mp3', -26), 44.6, dur=0.65, fout=0.1)
B.put(fx('mixkit_1306.mp3', -27, 'lowpass=f=2000'), 46.25, dur=1.0, fout=0.4)
B.put(loop(hb, 51.4 - 48.0), 48.0, db=-2, fin=0.6, fout=0.4)
B.put(fx('mixkit_2232.mp3', -30, 'lowpass=f=3000'), 49.3, dur=2.0, fin=0.2, fout=0.5)

# --- Summe: Musik leicht unter der Stimme ducken, SFX nie über der Stimme ---
env = np.convolve(np.abs(vo).max(1), np.ones(s(0.05)) / s(0.05), 'same'); env = np.minimum(1, env / 0.02)
duck = np.convolve(1 - 0.3 * env, np.ones(s(0.15)) / s(0.15), 'same')[:, None]
mix = vo * 1.0 + B.x + MUS.x * duck
end = s(DUR); mix = mix[:end]; mix[-s(0.25):] *= np.linspace(1, 0.0, s(0.25))[:, None]
g = -14.0 - lufs(mix); mix = mix * 10 ** (g / 20); pk = np.abs(mix).max(); lim = 10 ** (-1.2 / 20)
if pk > lim: mix = np.tanh(mix / lim * 0.98) * lim
CUT = (7.0567, 7.7567)  # „Tag 1.“ raus (Nils 06.12.)
a, b = s(CUT[0]), s(CUT[1]); xf = s(0.01); tail = mix[a - xf:a] * np.linspace(1, 0, xf)[:, None] + mix[b - xf:b] * np.linspace(0, 1, xf)[:, None]
mix = np.concatenate([mix[:a - xf], tail, mix[b:]])
open('/tmp/l33mix.f32', 'wb').write(mix.astype(np.float32).tobytes())
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ac', '2', '-ar', str(SR), '-i', '/tmp/l33mix.f32', A + 'mix.wav'], check=True)
mv = MUS.x[s(4.2):s(P0)]
print('gesamt LUFS', round(lufs(mix), 1), 'peak dBFS', round(20 * np.log10(np.abs(mix).max()), 1), '| Stimme', round(lufs(vo[s(4.2):]) + g, 1), 'Musik', round(lufs(mv) + g, 1), 'Abstand', round(lufs(vo[s(4.2):]) - lufs(mv), 1))
