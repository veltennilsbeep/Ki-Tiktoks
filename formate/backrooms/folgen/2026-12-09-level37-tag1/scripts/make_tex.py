"""Prozedurale Kachel-Texturen (Poolrooms): 1 m = 10 Kacheln. Farbe, Normal, Rauheit + Fußabdruck-Maske."""
import numpy as np, random
from PIL import Image, ImageDraw, ImageFilter
random.seed(37); np.random.seed(37)
N = 1024; T = N // 10; G = 5  # Fuge 5 px
def tiles(base, var, grout, name):
    col = np.zeros((N, N, 3), np.float32); h = np.zeros((N, N), np.float32); r = np.zeros((N, N), np.float32)
    for i in range(10):
        for j in range(10):
            c = np.array(base) + np.random.uniform(-var, var) + np.random.uniform(-var * 0.4, var * 0.4, 3)
            y0, x0 = i * T, j * T
            col[y0:y0 + T, x0:x0 + T] = c
            # leichte Wölbung pro Kachel
            yy, xx = np.mgrid[0:T, 0:T] / T - 0.5
            h[y0:y0 + T, x0:x0 + T] = 1 - 0.15 * (xx ** 2 + yy ** 2) * 4
            r[y0:y0 + T, x0:x0 + T] = np.random.uniform(0.06, 0.14)
    m = np.zeros((N, N), bool)
    for k in range(11):
        p = k * T
        m[max(0, p - G // 2):p + G - G // 2, :] = True; m[:, max(0, p - G // 2):p + G - G // 2] = True
    col[m] = grout; h[m] = 0.0; r[m] = 0.75
    noise = np.asarray(Image.fromarray((np.random.rand(N // 8, N // 8) * 255).astype(np.uint8)).resize((N, N), Image.BICUBIC), np.float32) / 255
    col *= (0.985 + 0.03 * noise)[..., None]
    Image.fromarray(np.clip(col, 0, 255).astype(np.uint8)).save(f'assets/tex/{name}_diff.jpg', quality=93)
    hs = np.asarray(Image.fromarray((h * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(1.6)), np.float32) / 255
    dy, dx = np.gradient(hs); s = 6.0
    n = np.dstack([-dx * s, -dy * s, np.ones_like(hs)]); n /= np.linalg.norm(n, axis=2, keepdims=True)
    Image.fromarray(((n * 0.5 + 0.5) * 255).astype(np.uint8)).save(f'assets/tex/{name}_nor.png')
    arm = np.dstack([np.ones_like(r) * 255, r * 255, np.zeros_like(r)]).astype(np.uint8)  # AO, Rauheit, Metall
    Image.fromarray(arm).save(f'assets/tex/{name}_arm.png')
tiles([236, 238, 234], 4, [196, 200, 198], 'tile_white')
tiles([150, 214, 218], 6, [178, 214, 214], 'tile_pool')
# Fußabdruck (barfuß), Alphamaske 256x512
im = Image.new('L', (256, 512), 0); d = ImageDraw.Draw(im)
d.ellipse((70, 150, 190, 420), fill=255); d.ellipse((80, 380, 180, 500), fill=255)
for k, (x, y, rr) in enumerate([(78, 120, 30), (118, 96, 22), (150, 98, 19), (176, 110, 16), (196, 130, 13)]): d.ellipse((x - rr, y - rr, x + rr, y + rr), fill=255)
d.rectangle((60, 250, 95, 360), fill=0)
im = im.filter(ImageFilter.GaussianBlur(6)); im.save('assets/tex/foot.png')
print('ok')
