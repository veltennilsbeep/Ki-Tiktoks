# python3 level.py in.wav out.wav target_lufs  -> mono, loudness-levelled music bed (K-weighted short-term rider)
import sys, subprocess, numpy as np
from scipy.signal import lfilter, bilinear
inp, outp, target = sys.argv[1], sys.argv[2], float(sys.argv[3])
sr = 48000
raw = subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', inp, '-ac', '2', '-ar', str(sr), '-f', 'f32le', '-'], capture_output=True, check=True).stdout
x = np.frombuffer(raw, dtype=np.float32).reshape(-1, 2).astype(np.float64)
m = x.mean(axis=1)                                   # mono: same on both ears
# K-weighting (ITU-R BS.1770) at 48 kHz
b1, a1 = [1.53512485958697, -2.69169618940638, 1.19839281085285], [1.0, -1.69065929318241, 0.73248077421585]
b2, a2 = [1.0, -2.0, 1.0], [1.0, -1.99004745483398, 0.99007225036621]
k = lfilter(b2, a2, lfilter(b1, a1, m))
hop, win = int(0.05 * sr), int(1.2 * sr)             # 1.2 s window, 50 ms hop
p = np.convolve(k ** 2, np.ones(win) / win, mode='same')[::hop]
L = -0.691 + 10 * np.log10(p + 1e-12)
gate = L > -45
ref = np.median(L[gate])
g = np.where(gate, np.clip(ref - L, -12, 6), 0.0)   # pull every part to the median level
# smooth the gain (≈0.6 s) so the rider never pumps
from scipy.ndimage import uniform_filter1d
for _ in range(3): g = uniform_filter1d(g, size=12, mode='nearest')
gs = np.interp(np.arange(len(m)), np.arange(len(g)) * hop, g)
y = m * 10 ** (gs / 20)
y = y / max(1e-9, np.abs(y).max()) * 0.9
st = np.stack([y, y], axis=1).astype(np.float32)
subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-f', 'f32le', '-ar', str(sr), '-ac', '2', '-i', '-', '-af', f'highpass=f=70,treble=g=-2.5:f=4000,loudnorm=I={target}:TP=-8:LRA=5', '-ar', str(sr), outp], input=st.tobytes(), check=True)
print('ref', round(ref, 1), 'gain range', round(g[gate].min(), 1), round(g[gate].max(), 1))
