import sys, glob, numpy as np
from PIL import Image
d = sys.argv[1]; ts = sorted({f.rsplit('_', 2)[-2] for f in glob.glob(d + '/z_*_0.jpg')}, key=float); res = []
for t in ts:
    a, b, c = [np.asarray(Image.open(f'{d}/z_{t}_{k}.jpg').convert('L'), dtype=np.int16) for k in range(3)]
    m = (np.abs(a - c) < 10) & (np.abs(a - b) > 45) & (np.abs(c - b) > 45)
    n = int(m.sum());
    if n > 150:
        ys, xs = np.nonzero(m); res.append((t, n, int(xs.mean()), int(ys.mean())))
        rgb = np.stack([a] * 3, -1).astype(np.uint8); rgb[m] = [255, 0, 255]; Image.fromarray(rgb).resize((360, 640)).save(f'{d}/mask_{t}.jpg')
print('Verdachtsbilder:', len(res)); [print(r) for r in res]
