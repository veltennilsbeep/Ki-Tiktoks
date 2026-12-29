# python3 framecheck.py video.mp4 -> Schwarzbilder + Einzelbild-Ausreißer (Flackern)
import subprocess, sys, numpy as np
v = sys.argv[1]; W, H = 90, 160
raw = subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', v, '-vf', f'scale={W}:{H}', '-f', 'rawvideo', '-pix_fmt', 'gray', '-'], capture_output=True, check=True).stdout
F = np.frombuffer(raw, np.uint8).reshape(-1, H, W).astype(np.float32)
mean = F.mean(axis=(1, 2)); print('frames', len(F), 'min mean', mean.min().round(1))
black = np.where(mean < 20)[0]; print('black frames:', black[:20].tolist())
d = np.abs(np.diff(F, axis=0)).mean(axis=(1, 2))
flick = [i for i in range(1, len(F) - 1) if d[i - 1] > 12 and d[i] > 12 and np.abs(F[i + 1] - F[i - 1]).mean() < 4]
print('single-frame spikes (flicker):', flick[:30])
