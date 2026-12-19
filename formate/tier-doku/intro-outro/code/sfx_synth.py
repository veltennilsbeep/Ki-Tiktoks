# Synthetische SFX für das Tier-Doku-Intro/Outro (keine ElevenLabs-SFX): Trommelwirbel, Becken+Bumm, Loot-Glitzer, Telefonklingel
import numpy as np, soundfile as sf
SR = 48000; rng = np.random.default_rng(3)
def env(n, d): t = np.arange(n) / SR; return np.exp(-t / d)
def bp(x, lo, hi):
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR); X[(f < lo) | (f > hi)] = 0; return np.fft.irfft(X, len(x))
def save(name, x): x = x / (np.abs(x).max() + 1e-9) * 0.89; sf.write(f'../audio/sfx/{name}.wav', np.stack([x, x], 1).astype(np.float32), SR)
# Trommelwirbel 1,2 s, schneller + lauter werdend
L = 1.2; x = np.zeros(int(SR * (L + 0.3))); t = 0.0
while t < L:
    u = t / L; rate = 13 + 13 * u; amp = (0.35 + 0.65 * u ** 1.5) * (0.85 + 0.3 * rng.random())
    n = int(SR * 0.09); hit = bp(rng.standard_normal(n), 1800, 7000) * env(n, 0.028) * 0.9 + np.sin(2 * np.pi * 185 * np.arange(n) / SR) * env(n, 0.02) * 0.5
    i = int(t * SR); x[i:i + n] += hit * amp; t += 1 / rate
save('trommelwirbel', x)
# Knall beim Aufplatzen: Becken + tiefer Bumm
n = int(SR * 1.8); tt = np.arange(n) / SR
crash = bp(rng.standard_normal(n), 3500, 15000) * env(n, 0.55) * 0.6 + np.sin(2 * np.pi * 58 * tt) * env(n, 0.22) * 1.0 + bp(rng.standard_normal(n), 100, 900) * env(n, 0.06) * 0.8
save('knall', crash)
# Loot-Glitzer: aufsteigendes Arpeggio mit Glocken-Obertönen
n = int(SR * 1.4); y = np.zeros(n)
for k, f in enumerate([1046.5, 1318.5, 1568.0, 2093.0]):
    i = int(k * 0.08 * SR); m = n - i; tt = np.arange(m) / SR
    y[i:] += (np.sin(2 * np.pi * f * tt) + 0.4 * np.sin(2 * np.pi * f * 2.76 * tt) + 0.2 * np.sin(2 * np.pi * f * 5.4 * tt)) * np.exp(-tt / 0.35) * 0.5
save('glitzer', y)
# Telefonklingel (Glocke, 20 Hz Klöppel), 0,55 s je Klingeln
def bell(L):
    n = int(SR * L); y = np.zeros(n); f0 = 1180
    for k in range(int(L * 20)):
        i = int(k / 20 * SR); m = min(int(0.12 * SR), n - i); tt = np.arange(m) / SR; fo = f0 * (1.0 if k % 2 else 1.06)
        y[i:i + m] += (np.sin(2 * np.pi * fo * tt) + 0.6 * np.sin(2 * np.pi * fo * 2.76 * tt) + 0.35 * np.sin(2 * np.pi * fo * 5.4 * tt) + 0.2 * np.sin(2 * np.pi * fo * 8.9 * tt)) * np.exp(-tt / 0.045)
    tt = np.arange(n) / SR; return y * np.minimum(1, tt / 0.01) * np.minimum(1, (L - tt) / 0.04)
save('klingel', bell(0.55)); save('klingel_kurz', bell(0.4))
# --- Lootbox-Paket (Nils 19.12.: „wie bei einer Lootbox, richtig befriedigend“) ---
# loot_ticks: Glücksrad-Ticken, immer schneller + höher, endet genau nach L s (= auf den Knall legen: Start = Knall - L)
L = 1.5; n = int(SR * (L + 0.05)); y = np.zeros(n); t = 0.0; k = 0
while t < L - 0.02:
    u = t / L; m = int(0.05 * SR); tt = np.arange(m) / SR; f = 620 * 2 ** (1.35 * u ** 1.3)
    click = bp(rng.standard_normal(m), 2500, 9000) * np.exp(-tt / 0.004) * 0.5
    blip = (np.sin(2 * np.pi * f * tt) + 0.35 * np.sin(2 * np.pi * 2 * f * tt)) * np.exp(-tt / 0.022)
    i = int(t * SR); y[i:i + m] += (click + blip) * (0.45 + 0.55 * u); t += 0.155 * (1 - u) ** 1.25 + 0.034; k += 1
save('loot_ticks', y)
# loot_knall: satter Aufplatz-Knall – Sub-Drop 95->38 Hz, Kick-Klick, Luftstoß, kurzes Becken
n = int(SR * 1.6); tt = np.arange(n) / SR; ph = 2 * np.pi * np.cumsum(38 + 57 * np.exp(-tt / 0.07)) / SR
y = np.sin(ph) * np.exp(-tt / 0.32) * 1.0 + bp(rng.standard_normal(n), 60, 600) * np.exp(-tt / 0.05) * 0.7
y += bp(rng.standard_normal(n), 1500, 6000) * np.exp(-tt / 0.012) * 0.5 + bp(rng.standard_normal(n), 4000, 14000) * np.exp(-tt / 0.35) * 0.22
save('loot_knall', y)
print('ok')
