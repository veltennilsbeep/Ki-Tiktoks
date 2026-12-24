# Schilder „TAG 1“ / „ABIBALL“ + großer Pfeil auf Nils' KI-Thumbnail (Stil wie thumb_lena.js, Pfeil größer wie bei Daniel)
import sys, math
from PIL import Image, ImageDraw, ImageFont, ImageFilter
src, out = sys.argv[1], sys.argv[2]
S = 2; W, H = 1920 * S, 1080 * S
ZOOM = 1.1   # Nils 24.12.: Bild etwas größer (Zoom um die Mitte, Trennlinie bleibt mittig)
im = Image.open(src).convert('RGB'); sc = max(W / im.width, H / im.height) * ZOOM
im = im.resize((round(im.width * sc), round(im.height * sc)), Image.LANCZOS); l = (im.width - W) // 2; t = (im.height - H) // 2; im = im.crop((l, t, l + W, t + H)).convert('RGBA')
FONT = '/usr/share/fonts/truetype/google-fonts/Poppins-Bold.ttf'
def shadow(base, layer, r=24, off=(0, 16), a=235):
    al = layer.split()[3].filter(ImageFilter.GaussianBlur(r * S)); sh = Image.new('RGBA', base.size, (0, 0, 0, 0)); sh.putalpha(al.point(lambda v: v * a // 255))
    base.alpha_composite(sh, (off[0] * S, off[1] * S)); base.alpha_composite(layer)
def grad(w, h, c1, c2):
    g = Image.new('RGBA', (w, h)); d = ImageDraw.Draw(g)
    for y in range(h): f = y / max(1, h - 1); d.line((0, y, w, y), fill=tuple(int(c1[i] + (c2[i] - c1[i]) * f) for i in range(3)) + (255,))
    return g
def badge(base, text, cx, cy, c1, c2, rot, size=104):
    f = ImageFont.truetype(FONT, size * S); bb = f.getbbox(text); tw, th = bb[2] - bb[0], bb[3] - bb[1]
    pw, ph = tw + 110 * S, th + 82 * S; M = 40 * S; L = Image.new('RGBA', (pw + 2 * M, ph + 2 * M + 14 * S), (0, 0, 0, 0)); d = ImageDraw.Draw(L); R = 32 * S
    d.rounded_rectangle((M, M + 12 * S, M + pw, M + ph + 12 * S), radius=R, fill=tuple(int(v * 0.5) for v in c2) + (255,))   # Unterkante (3D)
    mask = Image.new('L', L.size, 0); ImageDraw.Draw(mask).rounded_rectangle((M, M, M + pw, M + ph), radius=R, fill=255); L.paste(grad(L.width, L.height, c1, c2), (0, 0), mask)
    hl = Image.new('L', L.size, 0); ImageDraw.Draw(hl).rounded_rectangle((M + 12 * S, M + 10 * S, M + pw - 12 * S, M + int(ph * 0.42)), radius=24 * S, fill=58)
    L.paste((255, 255, 255, 255), (0, 0), Image.composite(hl, Image.new('L', L.size, 0), mask))
    d = ImageDraw.Draw(L); d.rounded_rectangle((M, M, M + pw, M + ph), radius=R, outline=(255, 255, 255, 255), width=9 * S)
    cxL, cyL = M + pw / 2, M + ph / 2
    d.text((cxL, cyL + 6 * S), text, font=f, fill=(18, 16, 24, 150), anchor='mm')
    d.text((cxL, cyL + 2 * S), text, font=f, fill='white', anchor='mm', stroke_width=7 * S, stroke_fill=tuple(int(v * 0.42) for v in c2) + (255,))
    L = L.rotate(rot, resample=Image.BICUBIC, expand=True); lay = Image.new('RGBA', base.size, (0, 0, 0, 0)); lay.paste(L, (int(cx * S - L.width / 2), int(cy * S - L.height / 2)), L); shadow(base, lay)
def pfeil(base, x0, y0, x1, y1, bend, w0=17, w1=38, hw=108, hl=98):
    Q = 2; K = S * Q; big = Image.new('RGBA', (W * Q, H * Q), (0, 0, 0, 0)); d = ImageDraw.Draw(big)
    mx, my = (x0 + x1) / 2, (y0 + y1) / 2 - bend
    P = lambda t: ((1 - t) ** 2 * x0 + 2 * (1 - t) * t * mx + t * t * x1, (1 - t) ** 2 * y0 + 2 * (1 - t) * t * my + t * t * y1)
    def D(t): dx = 2 * (1 - t) * (mx - x0) + 2 * t * (x1 - mx); dy = 2 * (1 - t) * (my - y0) + 2 * t * (y1 - my); n = math.hypot(dx, dy); return dx / n, dy / n
    Lg = sum(math.hypot(P((i + 1) / 300)[0] - P(i / 300)[0], P((i + 1) / 300)[1] - P(i / 300)[1]) for i in range(300)); te = 1 - hl / Lg
    def shape(grow):
        left, right = [], []
        for i in range(81):
            t = te * i / 80; x, y = P(t); dx, dy = D(t); w = (w0 + (w1 - w0) * (t / te)) / 2 + grow; left.append(((x - dy * w) * K, (y + dx * w) * K)); right.append(((x + dy * w) * K, (y - dx * w) * K))
        bx, by = P(te); dx, dy = D(te); hwg, ex = hw / 2 + grow * 1.6, grow * 1.8
        head = [((bx - dy * hwg - dx * grow) * K, (by + dx * hwg - dy * grow) * K), ((x1 + dx * ex) * K, (y1 + dy * ex) * K), ((bx + dy * hwg - dx * grow) * K, (by - dx * hwg - dy * grow) * K)]
        x, y = P(0); w = w0 / 2 + grow; tail = [((x - dx2 * w) * K, (y - dy2 * w) * K) for dx2, dy2 in [D(0)]]
        return left + head[:1] + head[1:2] + head[2:] + right[::-1], (x * K, y * K, w * K)
    for grow, col in [(9, (20, 20, 28, 255)), (0, (255, 255, 255, 255))]:
        poly, (cx, cy, r) = shape(grow); d.polygon(poly, fill=col); d.ellipse((cx - r, cy - r, cx + r, cy + r), fill=col)
    lay = big.resize((W, H), Image.LANCZOS); shadow(base, lay, r=22, off=(0, 14), a=230)
badge(im, 'TAG 1', 340, 935, (255, 92, 92), (200, 30, 58), 3)
badge(im, 'ABIBALL', 1585, 935, (255, 216, 74), (240, 138, 30), -2.5)
pfeil(im, 640, 850, 1260, 825, 215)
im.convert('RGB').resize((1920, 1080), Image.LANCZOS).save(out, quality=94, optimize=True)
