"""Mix Level 37 Tag 1 (Poolrooms): python3 scripts/mix.py -> audio/mix.wav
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
vo = np.zeros((s(DUR), 2), np.float32); v = dec(A + 'vo_final.wav'); v = v * 10 ** ((-16 - lufs(v[s(4.2):])) / 20); vo[:min(len(v), len(vo))] = v[:len(vo)]
B = Bus(); MUS = Bus()
# --- Intro: Original-Fahrstuhl-Intro, Stimme ungefiltert, Effekte dumpf (kit/README, Nils 06.12.)
KI = '/home/claude/ki-tiktoks/formate/backrooms/kit/intro/'
ivo = dec(KI + 'intro_vo_stem.mp3')[:s(4.2)]
g = np.ones(len(ivo)); g[s(2.62):] = 0; g[s(2.55):s(2.62)] = np.linspace(1, 0, s(2.62) - s(2.55)); ivo = ivo * g[:, None]
GV = 10 ** ((-16 - lufs(ivo[:s(2.6)])) / 20); ivo = ivo * GV; vo[:len(ivo)] += ivo
intro_fx = dec(KI + 'intro_sfx_stem.mp3', af="volume=enable='between(t,1.55,2.55)':volume=0.45,equalizer=f=740:t=q:w=3:g=-14,highshelf=f=3500:g=-7,lowpass=f=9000,volume=-4dB")
B.put(fade(intro_fx[:s(4.2)], 0, 0.12) * GV, 0.0)
STILL = S[16] + 0.35; SPLASH = W(24, 1); BACK = S[28]; STAIR = S[32]
# --- Musik: leise, ab dem Aussteigen; aus, wenn das Wasser still wird (Stille ist die Spannung); wieder ab „Du gehst zurück“
mm = at(dec(A + 'music_main.mp3'), -28)
MUS.put(mm, 4.3, fin=0.8, fout=0.6, dur=STILL - 4.3, off=20.0)
MUS.put(mm, BACK, fin=1.2, fout=0.25, dur=DUR - BACK, off=95.0)
# --- Raum: großer, gekachelter Hallraum. Leises Wasser-Ambiente (dumpf, mit Hall), verstummt beim Stillwerden
amb = loop(fx('mixkit_1179.mp3', -36, 'lowpass=f=1800,aecho=0.8:0.7:90|170:0.35|0.25'), DUR)
env = np.ones(len(amb)); i0, i1 = s(STILL), s(STILL + 1.0); env[i0:i1] = np.linspace(1, 0.08, i1 - i0); env[i1:] = 0.08
j0, j1 = s(BACK), s(BACK + 1.5); env[j0:j1] = np.linspace(0.08, 0.7, j1 - j0); env[j1:] = 0.7
B.put(amb * env[:, None], 0, fin=0.0, fout=0.3)
B.put(loop(fx('room_tone.mp3', -46, 'lowpass=f=900'), DUR - 4.2), 4.2, fin=0.8, fout=0.3)
# Fahrstuhl: Ding + Tür (vom Intro abgesetzt, dumpf)
B.put(fx('mixkit_112.mp3', -30, 'lowpass=f=3500'), 4.25, dur=1.4, fout=0.4)
B.put(fx('mixkit_1534.mp3', -32, 'lowpass=f=2500'), 4.35, dur=1.1, fout=0.3)
# Waten: Plätschern der Schritte (mit Hall), solange gelaufen wird und das Wasser nicht still ist
wade = fx('mixkit_1181.mp3', -33, 'lowpass=f=3000,aecho=0.8:0.6:110|230:0.35|0.2')
B.put(wade[s(0.5):s(0.5) + s(STILL - 5.0)], 5.0, fin=0.4, fout=0.5)
B.put(wade[s(1.0):s(1.0) + s(STAIR - BACK)] * 0.6, BACK + 0.2, fin=0.3, fout=0.3)
# Zettel: dumpfer Ton (Swish), Gestalt: tiefer, leiser Schlag; Stille: Atmen in der Maske
B.put(fx('mixkit_1495.mp3', -33, 'lowpass=f=1200'), S[5] - 0.05, fout=0.4, dur=1.2)
B.put(fx('mixkit_565.mp3', -29, 'lowpass=f=700'), S[15] + 0.05, fout=0.6, dur=1.6)
br = fx('mixkit_2232.mp3', -33, 'lowpass=f=4000')
B.put(loop(br, S[21] + 0.5 - S[17]), S[17], fin=0.4, fout=0.5)
# Ein Platschen (um die Ecke, mit Hall, dumpf) – dann nichts
B.put(fx('mixkit_1180.mp3', -26, 'lowpass=f=2500,aecho=0.8:0.7:140|300:0.4|0.25'), SPLASH - 0.05, fout=0.8, dur=2.2)
# Wellen hinter dir: leises Kräuseln
B.put(fx('mixkit_1198.mp3', -32, 'lowpass=f=2200,aecho=0.8:0.6:120:0.3'), S[30] + 0.1, fout=0.4, dur=1.7)
B.put(fx('mixkit_1198.mp3', -34, 'lowpass=f=1800,aecho=0.8:0.6:120:0.3'), S[31] + 0.2, fout=0.4, dur=1.7)
B.put(loop(br, S[34] - S[30]), S[30], fin=0.3, fout=0.5, db=-1)
# Treppe: nasse Schritte auf Kacheln (Tropfen) + am Ende: ein einzelner Tropfen
B.put(fx('mixkit_1317.mp3', -34, 'lowpass=f=4000,aecho=0.8:0.6:120:0.3'), STAIR + 0.6, fout=0.1)
B.put(fx('mixkit_1317.mp3', -35, 'lowpass=f=4000,aecho=0.8:0.6:120:0.3'), STAIR + 1.4, fout=0.1)
B.put(fx('mixkit_1495.mp3', -32, 'lowpass=f=1000'), S[37] - 0.05, fout=0.5, dur=1.2)
B.put(fx('mixkit_1317.mp3', -33, 'lowpass=f=4000,aecho=0.8:0.7:150|320:0.4|0.25'), S[39] + 0.1, fout=0.1)
# Summe
env = np.convolve(np.abs(vo).max(1), np.ones(s(0.05)) / s(0.05), 'same'); env = np.minimum(1, env / 0.02)
duck = np.convolve(1 - 0.3 * env, np.ones(s(0.15)) / s(0.15), 'same')[:, None]
mix = vo + B.x + MUS.x * duck
mix[-s(0.25):] *= np.linspace(1, 0.0, s(0.25))[:, None]
g = -14.0 - lufs(mix); mix = mix * 10 ** (g / 20); pk = np.abs(mix).max(); lim = 10 ** (-1.2 / 20)
if pk > lim: mix = np.tanh(mix / lim * 0.98) * lim
open('/tmp/claude-0/l37mix.f32', 'wb').write(mix.astype(np.float32).tobytes())
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ac', '2', '-ar', str(SR), '-i', '/tmp/claude-0/l37mix.f32', A + 'mix.wav'], check=True)
act = np.abs(MUS.x).max(1) > 1e-5; mv = (MUS.x * duck)[act]; vv = vo[act]
print('gesamt LUFS', round(lufs(mix), 1), 'peak dBFS', round(20 * np.log10(np.abs(mix).max()), 1), '| Stimme', round(lufs(vo) + g, 1), 'Musik', round(lufs(mv) + g, 1), 'Abstand', round(lufs(vv) - lufs(mv), 1))
def st(x):
    w = s(0.4); n = len(x) // w; return 20 * np.log10(np.sqrt((x[:n * w].mean(1).reshape(n, w) ** 2).mean(1)) + 1e-9)
sv, sb = st(vo), st(B.x); print('SFX max (400ms) dB', round(sb.max(), 1), 'Stimme max', round(sv.max(), 1), 'SFX lauter als Stimm-Median an', int((sb > np.median(sv[sv > -40])).sum()), 'Fenstern')
print('ab 4,2 s erste 2 s: SFX max', round(st(B.x[s(4.2):s(6.2)]).max(), 1), 'dB, Stimme', round(st(vo[s(4.2):s(6.2)]).max(), 1))
sv2 = st(vo); hot = [round(i * 0.4, 1) for i in np.where(sb > np.median(sv[sv > -40]))[0]]; print('laute SFX-Fenster bei s:', hot)
