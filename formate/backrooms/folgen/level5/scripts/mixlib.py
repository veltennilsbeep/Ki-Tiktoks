import numpy as np, subprocess
SR = 48000
A = '/home/claude/br5/audio/'
def dec(path, ch=2, af=None):
    cmd = ['ffmpeg', '-v', 'error', '-i', path]
    if af: cmd += ['-af', af]
    cmd += ['-f', 'f32le', '-ac', str(ch), '-ar', str(SR), '-']
    raw = subprocess.run(cmd, capture_output=True).stdout
    return np.frombuffer(raw, np.float32).reshape(-1, ch).copy()
s = lambda t: int(round(t * SR))
def fade(x, a=0.005, b=0.03):
    x = x.copy(); n1, n2 = s(a), s(b)
    if n1 and len(x) > n1: x[:n1] *= np.linspace(0, 1, n1)[:, None]
    if n2 and len(x) > n2: x[-n2:] *= np.linspace(1, 0, n2)[:, None]
    return x
def norm(x, rms_db=-20, peak_db=-6):
    w = s(0.3); e = np.convolve((x ** 2).mean(1), np.ones(w) / w, 'same'); r = np.sqrt(e.max() + 1e-12)
    x = x * (10 ** (rms_db / 20) / r); pk = np.abs(x).max(); return x * min(1, 10 ** (peak_db / 20) / pk) if pk > 0 else x
class Bus:
    def __init__(self, dur): self.N = s(dur); self.x = np.zeros((self.N, 2), np.float32)
    def put(self, x, t, gain=1.0, fin=0.0, fout=0.05, dur=None, offset=0.0, pan=0.0):
        x = x[s(offset):]
        if dur: x = x[:s(dur)]
        if len(x) == 0: return
        x = fade(x, fin, fout) * gain
        if pan: x = x * np.array([1 - max(0, pan), 1 + min(0, pan)])[None, :]
        i = s(t); j = 0
        if i < 0: j = -i; i = 0
        if i >= self.N: return
        n = min(len(x) - j, self.N - i)
        if n > 0: self.x[i:i + n] += x[j:j + n]
def sfx(name, **kw): return norm(dec(A + 'sfx/' + name), **kw)
def tapestop(x, dur=0.6):
    n = s(dur); seg = x[-n:]; out = []; pos = 0.0; r = 1.0
    while pos < len(seg) - 1 and r > 0.05:
        out.append(seg[int(pos)]); pos += r; r = max(0.0, 1 - (pos / len(seg)) * 1.05)
    out = np.array(out); out *= np.linspace(1, 0, len(out))[:, None]
    return np.concatenate([x[:-n], out])
def master(voice, bus_sfx, music, out, voice_db=-16):
    act = voice[np.abs(voice).max(1) > 1e-4]
    if len(act): voice = voice * 10 ** ((voice_db - 3.5 - 20 * np.log10(np.sqrt(np.mean(act ** 2)) + 1e-9)) / 20)
    env = np.convolve(np.abs(voice).max(1), np.ones(s(0.05)) / s(0.05), 'same'); env = np.minimum(1, env / 0.03)
    duck = np.convolve(1 - 0.55 * env, np.ones(s(0.12)) / s(0.12), 'same')[:, None]
    lim = 10 ** (-12 / 20); fx = np.tanh(bus_sfx * 10 ** (-5 / 20) / lim) * lim * 1.6
    mix = voice * 1.15 + fx * duck + music * (0.45 + 0.55 * duck)
    open(A + 'tmp_mix.f32', 'wb').write(mix.astype(np.float32).tobytes())
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ac', '2', '-ar', str(SR), '-i', A + 'tmp_mix.f32', '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11', '-ar', '48000', out], check=True)
