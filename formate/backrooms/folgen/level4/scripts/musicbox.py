"""Spieluhr 'Happy Birthday' (gemeinfreie Melodie), leiernd, mit Hall. -> audio/musicbox.wav (stereo, 48k)"""
import numpy as np, subprocess
SR = 48000
N = {'C4': 261.63, 'D4': 293.66, 'E4': 329.63, 'F4': 349.23, 'G4': 392.0, 'A4': 440.0, 'B4': 493.88, 'C5': 523.25, 'D5': 587.33, 'E5': 659.25, 'F5': 698.46, 'G5': 783.99}
# (Note, Schläge) im 3/4-Takt, eine Oktave höher gespielt (Spieluhr)
mel = [('G4', .75), ('G4', .25), ('A4', 1), ('G4', 1), ('C5', 1), ('B4', 2),
       ('G4', .75), ('G4', .25), ('A4', 1), ('G4', 1), ('D5', 1), ('C5', 2),
       ('G4', .75), ('G4', .25), ('G5', 1), ('E5', 1), ('C5', 1), ('B4', 1), ('A4', 2),
       ('F5', .75), ('F5', .25), ('E5', 1), ('C5', 1), ('D5', 1), ('C5', 3)]
bass = {0: 'C4', 6: 'G4', 12: 'C4', 19: 'F4'}
beat = 0.62
def tine(f, dur, amp=1.0):
    n = int((dur + 2.5) * SR); t = np.arange(n) / SR
    env = np.exp(-t * 2.6) * (1 - np.exp(-t * 900))
    x = (np.sin(2 * np.pi * f * 2 * t) + 0.35 * np.sin(2 * np.pi * f * 2 * 2.76 * t) * np.exp(-t * 6) + 0.18 * np.sin(2 * np.pi * f * 2 * 5.4 * t) * np.exp(-t * 12))
    return x * env * amp
total = sum(d for _, d in mel) * beat
L = int((total + 4) * SR); out = np.zeros(L)
pos = 0.0
for i, (n, d) in enumerate(mel):
    w = tine(N[n], d * beat, 0.5); s = int(pos * SR); out[s:s + len(w)] += w[:L - s]
    if i in bass: w2 = tine(N[bass[i]] / 2, 2 * beat, 0.25); out[s:s + len(w2)] += w2[:L - s]
    pos += d * beat
loop = out[:int((total + 0.8) * SR)]
song = np.concatenate([loop] * 5)
# Leiern: langsame Tonhöhenschwankung über variable Wiedergaberate
t = np.arange(len(song)) / SR; rate = 1 + 0.012 * np.sin(2 * np.pi * 0.35 * t) + 0.006 * np.sin(2 * np.pi * 1.7 * t)
idx = np.cumsum(rate); idx = idx[idx < len(song) - 1]
y = np.interp(idx, np.arange(len(song)), song)
y = y / np.abs(y).max() * 0.6
open('/tmp/mb.f32', 'wb').write(y.astype(np.float32).tobytes())
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-i', '/tmp/mb.f32', '-af', 'aecho=0.8:0.55:70|140:0.35|0.22,highpass=f=200,pan=stereo|c0=c0|c1=c0', 'audio/musicbox.wav'], check=True)
print('len', len(y) / SR)
