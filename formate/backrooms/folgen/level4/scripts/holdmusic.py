"""Warteschleifen-Musik: „Für Elise“ (Beethoven, gemeinfrei) als blechernes Telefon-Piano. -> audio/holdmusic.wav"""
import numpy as np, subprocess
SR = 48000
f = lambda n: 440 * 2 ** ((n - 69) / 12)
E5, Ds5, B4, D5, C5, A4, C4, E4, Gs4, A3 = 76, 75, 71, 74, 72, 69, 60, 64, 68, 57
q = 0.21
mel = [(E5, 1), (Ds5, 1), (E5, 1), (Ds5, 1), (E5, 1), (B4, 1), (D5, 1), (C5, 1), (A4, 3), (C4, 1), (E4, 1), (A4, 1), (B4, 3), (E4, 1), (Gs4, 1), (B4, 1), (C5, 3), (E4, 1),
       (E5, 1), (Ds5, 1), (E5, 1), (Ds5, 1), (E5, 1), (B4, 1), (D5, 1), (C5, 1), (A4, 3), (C4, 1), (E4, 1), (A4, 1), (B4, 3), (E4, 1), (C5, 1), (B4, 1), (A4, 4)]
def note(fr, dur, amp):
    n = int((dur + 1.2) * SR); t = np.arange(n) / SR
    env = np.exp(-t * 3.2) * (1 - np.exp(-t * 600))
    x = np.sin(2 * np.pi * fr * t) + 0.5 * np.sin(2 * np.pi * 2 * fr * t) * np.exp(-t * 4) + 0.25 * np.sin(2 * np.pi * 3 * fr * t) * np.exp(-t * 7)
    return x * env * amp
tot = sum(d for _, d in mel) * q; L = int((tot + 2) * SR); out = np.zeros(L); pos = 0
for n, d in mel:
    w = note(f(n), d * q, 0.5); s = int(pos * SR); out[s:s + len(w)] += w[:L - s]
    if n in (A4, B4, C5) and d >= 3: w2 = note(f(A3 if n == A4 else n - 24), d * q, 0.2); out[s:s + len(w2)] += w2[:L - s]
    pos += d * q
loop = out[:int((tot + 0.3) * SR)]; song = np.concatenate([loop] * 4)
song = np.tanh(song * 1.8) / 1.5
open('/tmp/hm.f32', 'wb').write(song.astype(np.float32).tobytes())
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-i', '/tmp/hm.f32', '-af', 'highpass=f=450,lowpass=f=3200,acrusher=bits=10:mix=0.25,pan=stereo|c0=c0|c1=c0', 'audio/holdmusic.wav'], check=True)
print('len', len(song) / SR)
