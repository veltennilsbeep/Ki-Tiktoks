"""Mix: Voice-over (Pausen raus, atempo 1.12), Musik (eine Spur), SFX an Ereignissen, Master -14 LUFS."""
import numpy as np, subprocess, json, math, os, sys
SR = 48000; A = '/home/claude/pool/audio/'; S = lambda t: int(round(t * SR))
J = json.load(open('/home/claude/pool/plan/timeline.json')); VO_OFF = 0.5
W = [dict(w=x['w'], s=x['s'] + VO_OFF, e=x['e'] + VO_OFF) for x in J['words']]
DUR = round(W[-1]['e'] + 1.6, 2); N = S(DUR)
def dec(path, ch=2):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', path, '-f', 'f32le', '-ac', str(ch), '-ar', str(SR), '-'], capture_output=True).stdout
    return np.frombuffer(raw, np.float32).reshape(-1, ch).copy()
def ff(x, af, ch=1):
    p = subprocess.run(['ffmpeg', '-v', 'error', '-f', 'f32le', '-ac', str(ch), '-ar', str(SR), '-i', '-', '-af', af, '-f', 'f32le', '-ac', str(ch), '-'], input=x.astype(np.float32).tobytes(), capture_output=True).stdout
    return np.frombuffer(p, np.float32).reshape(-1, ch).copy() if ch > 1 else np.frombuffer(p, np.float32).copy()
def wt(word, n=1):
    k = 0
    for x in W:
        if x['w'].strip('.,:?!') == word:
            k += 1
            if k == n: return x['s']
    raise KeyError(word)
# ---- Voice-over: Pausen schneiden (5 ms Blenden), dann atempo ----
vo = dec(A + 'vo_raw.mp3', 1)[:, 0]
keep, t0 = [], 0.0
for s, e in J['cuts']: keep.append((t0, s)); t0 = e
keep.append((t0, len(vo) / SR))
fd = S(0.005); parts = []
for a, b in keep:
    seg = vo[S(a):S(b)].copy()
    if len(seg) > 2 * fd: seg[:fd] *= np.linspace(0, 1, fd); seg[-fd:] *= np.linspace(1, 0, fd)
    parts.append(seg)
vo = ff(np.concatenate(parts), f"atempo={J['tempo']}")
voice = np.zeros(N, np.float32); i0 = S(VO_OFF); voice[i0:i0 + len(vo)] = vo[:N - i0]
act = voice[np.abs(voice) > 1e-3]; voice *= 10 ** ((-18.0 - 20 * np.log10(np.sqrt(np.mean(act ** 2)) + 1e-9)) / 20)
voice2 = np.stack([voice, voice], 1)
# ---- Musik ----
mus = np.zeros((N, 2), np.float32)
MF = A + 'music.mp3'
if os.path.exists(MF):
    m = dec(MF)
    def place(src_t, dst_t, dur, gain_db, lp=None, fin=0.3, fout=0.4):
        seg = m[S(src_t):S(src_t + dur)].copy()
        if lp: seg = ff(seg, f'lowpass=f={lp}', 2)
        n = len(seg); fi, fo = S(fin), S(fout)
        seg[:fi] *= np.linspace(0, 1, fi)[:, None]; seg[-fo:] *= np.linspace(1, 0, fo)[:, None]
        r = np.sqrt(np.mean(seg ** 2)) + 1e-9; seg *= 10 ** ((-18 + gain_db) / 20) / r
        j = S(dst_t); mus[j:j + n] += seg[:N - j]
    t_hall = wt('Und', 1); t_flack = wt('Das'); t_renn = wt('Du', 7)
    place(20.0, 4.7, t_hall - 4.7 + 0.3, -9, lp=900)               # gedämpft im normalen Bad
    place(60.0, t_hall, t_flack - t_hall + 0.6, -6, fin=0.6, fout=0.9)  # Backrooms
    place(95.0, t_renn, DUR - t_renn, -6, fin=0.4, fout=1.2)
# ---- SFX ----
sfx = np.zeros((N, 2), np.float32)
def norm(x):
    w = S(0.3); e = np.convolve((x ** 2).mean(1), np.ones(w) / w, 'same'); r = np.sqrt(e.max() + 1e-12); x = x * (10 ** (-20 / 20) / r)
    pk = np.abs(x).max(); return x * min(1, 10 ** (-6 / 20) / pk) if pk > 0 else x
CACHE = {}
def put(name, t, gain, dur=None, fin=0.0, fout=0.03, offset=0.0, rate=None):
    f = A + 'sfx/' + name
    if not os.path.exists(f): print('FEHLT', name); return
    if (name, rate) not in CACHE:
        x = dec(f)
        if rate: x = ff(x, f'asetrate={int(SR * rate)},aresample={SR}', 2)
        CACHE[(name, rate)] = norm(x)
    x = CACHE[(name, rate)][S(offset):]
    if dur: x = x[:S(dur)]
    x = x.copy(); fi, fo = S(fin), S(fout)
    if fi: x[:fi] *= np.linspace(0, 1, fi)[:, None]
    if fo and len(x) > fo: x[-fo:] *= np.linspace(1, 0, fo)[:, None]
    x *= gain; i = S(t)
    if i >= N: return
    sfx[i:i + len(x)] += x[:N - i]
CUES = json.load(open('/home/claude/pool/plan/sfx_cues.json'))
for c in CUES: put(**c)
# Bus, ducken unter der Stimme
sfx *= 10 ** (-5 / 20); lim = 10 ** (-10 / 20); sfx = np.tanh(sfx / lim) * lim
env = np.convolve(np.abs(voice), np.ones(S(0.05)) / S(0.05), 'same'); env = np.minimum(1, env / 0.03)
duck = 1 - 0.25 * env; duck = np.convolve(duck, np.ones(S(0.08)) / S(0.08), 'same')
mix = voice2 * 1.1 + sfx * duck[:, None] + mus * (1 - 0.2 * env)[:, None]
open(A + 'mix_raw.f32', 'wb').write(mix.astype(np.float32).tobytes())
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ac', '2', '-ar', str(SR), '-i', A + 'mix_raw.f32', '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11', '-ar', '48000', A + 'mix.wav'], check=True)
print('DUR', DUR)
