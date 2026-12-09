"""Overlay Level 37 Tag 1 (Frames ab 4,2 s, Index = Videoframe): Untertitel (1 Wort, Pop, synchron aus Wortzeiten), Hook-Karte (Gefahr groß, TAG 4 klein), Regel-Plakette, Optionen A/B.
python3 scripts/captions.py <breite> <outdir>   (ab Frame 0)"""
import sys, json, math, os, subprocess, re
from PIL import Image, ImageDraw, ImageFont
W = int(sys.argv[1]); outdir = sys.argv[2]; H = W * 16 // 9; FPS = 30; K = W / 1080
FONT = '/usr/share/fonts/truetype/google-fonts/Poppins-Bold.ttf'
YEL = (232, 197, 71); RED = (232, 72, 60); WHITE = (255, 255, 255)
T = json.load(open('plan/timeline.json')); DUR = T['dur'] + 0.2; S = T['sentences']
P0 = P1 = -1
KEY = {'LEVEL', '37', 'POOLROOMS', 'GERÄUSCH', 'BLAUEN', 'ENDE', 'ZETTEL', 'STILL', 'ALLEIN', 'FUSSABDRÜCKE', 'BARFUSS', 'ECKE', 'ETWAS', 'ATEM', 'SPUREN', 'LEEREN', 'HALLEN', 'PLATSCHEN', 'NICHTS', 'LEER', 'BAND', 'ZURÜCK', 'LANGSAM', 'KRÄUSELT', 'MITLAUFEN', 'TREPPE', 'RUHIG', 'NICHT', 'KOMMENTIERE', 'ÜBERLEBT', 'TAG', '2'}
cues = []
for si, sen in enumerate(S):
    rule = si == 7
    for w in sen['words']:
        txt = w[0].upper().replace('„', '').replace('“', '').rstrip(',.:?!')
        clean = re.sub(r'[^\wÄÖÜß]', '', txt)
        col = YEL if rule or clean in KEY else WHITE
        cues.append([max(0.0, w[1] - 0.005), w[2], txt, col])  # Tag 3: Wortzeiten über die Schnitt-Map exakt (gemessen: Einsatz = Scribe ±1 Frame)
for i in range(len(cues) - 1): cues[i][1] = min(cues[i + 1][0], cues[i][1] + 0.3)
cues[-1][1] = DUR
def pop(u): return 1 - 0.5 * math.exp(-8.5 * u) * math.cos(27 * u), 5 * math.exp(-7 * u) * math.sin(31 * u)
def text_img(txt, size, color, stroke):
    f = ImageFont.truetype(FONT, size); bb = f.getbbox(txt, stroke_width=stroke); w, h = bb[2] - bb[0] + 24, bb[3] - bb[1] + 24
    im = Image.new('RGBA', (w, h + 10), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    d.text((12 - bb[0] + 4, 12 - bb[1] + 6), txt, font=f, fill=(0, 0, 0, 150), stroke_width=stroke, stroke_fill=(0, 0, 0, 150))
    d.text((12 - bb[0], 12 - bb[1]), txt, font=f, fill=color + (255,), stroke_width=stroke, stroke_fill=(0, 0, 0, 255)); return im
def card(l1, l2, top='B A C K R O O M S   ·   T A G   4'):
    cw, ch = int(900 * K), int(330 * K); im = Image.new('RGBA', (cw, ch), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    d.rounded_rectangle((0, 0, cw - 1, ch - 1), radius=int(28 * K), fill=(12, 14, 16, 185), outline=YEL + (210,), width=max(2, int(4 * K)))
    f0 = ImageFont.truetype(FONT, int(38 * K)); bb0 = f0.getbbox(top); d.text(((cw - bb0[2]) / 2, int(24 * K)), top, font=f0, fill=WHITE)
    for k, l in enumerate((l1, l2)):
        f1 = ImageFont.truetype(FONT, int(96 * K)); bb = f1.getbbox(l)
        while bb[2] > cw * 0.92: f1 = ImageFont.truetype(FONT, f1.size - 2); bb = f1.getbbox(l)
        d.text(((cw - bb[2]) / 2, int((92 + k * 112) * K) - bb[1]), l, font=f1, fill=YEL)
    return im
def pill(txt, col=YEL, size=44, lead=None):
    f = ImageFont.truetype(FONT, int(size * K)); bb = f.getbbox(txt); pad = int(30 * K); lw = 0
    if lead: fl = ImageFont.truetype(FONT, int(size * K)); lb = fl.getbbox(lead); lw = lb[2] + int(20 * K)
    w, h = bb[2] - bb[0] + 2 * pad + lw, bb[3] - bb[1] + int(36 * K)
    im = Image.new('RGBA', (w, h), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    d.rounded_rectangle((0, 0, w - 1, h - 1), radius=h // 2, fill=(12, 14, 16, 205), outline=col + (230,), width=max(2, int(4 * K)))
    if lead: d.text((pad - lb[0], int(18 * K) - bb[1]), lead, font=fl, fill=col)
    d.text((pad + lw - bb[0], int(18 * K) - bb[1]), txt, font=f, fill=WHITE if lead else col); return im
def paste(fr, im, cx, cy, u=None, fade=1.0):
    if u is not None:
        sc, rot = pop(u); im = im.resize((max(1, int(im.width * sc)), max(1, int(im.height * sc)))).rotate(rot * 0.5, expand=True, resample=Image.BICUBIC)
    if fade < 1: im = im.copy(); im.putalpha(im.getchannel('A').point(lambda v: int(v * fade)))
    fr.alpha_composite(im, (int(cx - im.width / 2), int(cy - im.height / 2)))
RULE0 = 999; A0, B0 = S[20]['words'][3][1], S[20]['words'][6][1]; AB1 = S[21]['t0'] + 0.5
C = {}
def c(key, fn): return C.get(key) or C.setdefault(key, fn())
os.makedirs(outdir, exist_ok=True)
for n in range(int(round(4.2 * FPS)), int(round(DUR * FPS))):
    t = n / FPS; fr = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    in_cd = P0 <= t < P1
    if not in_cd:
        for (a, b, w, col) in cues:
            if a <= t < b:
                im = c(('w', w, col), lambda: text_img(w, int(96 * K), col, max(2, int(9 * K))))
                if im.width > W * 0.92: im = im.resize((int(W * 0.92), int(im.height * W * 0.92 / im.width)))
                paste(fr, im, W / 2, 1400 * K, t - a)
    if 4.25 <= t < 7.3:
        out = max(0.0, (t - 6.95) / 0.35); paste(fr, c('card', lambda: card('LEVEL 37', 'DIE POOLROOMS', 'B A C K R O O M S')), W / 2, 330 * K, t - 4.25, 1 - out)
    if False and S[2]['t0'] <= t < S[3]['t0'] + 0.25:
        out = max(0.0, (t - S[3]['t0']) / 0.25); paste(fr, c('tag', lambda: text_img('TAG 1', int(190 * K), YEL, max(3, int(14 * K)))), W / 2, 760 * K, t - S[2]['t0'], 1 - out)
    if RULE0 <= t < S[36]['t0'] and not in_cd:
        paste(fr, c('rule', lambda: pill('NIE GEGEN DIE FAHRTRICHTUNG', YEL, 40, 'REGEL:')), W / 2, 215 * K, (t - RULE0) if t - RULE0 < 1 else None)
    if A0 <= t < AB1:
        paste(fr, c('A', lambda: pill('DEN SPUREN FOLGEN', YEL, 54, 'A')), W / 2, 350 * K, (t - A0) if t - A0 < 1 else None)
    if B0 <= t < AB1:
        paste(fr, c('B', lambda: pill('ZURÜCK IN DIE HALLEN', YEL, 54, 'B')), W / 2, 490 * K, (t - B0) if t - B0 < 1 else None)
    if in_cd:
        k = int((t - P0) / ((P1 - P0) / 3)); k = min(k, 2); num = '321'[k]; u = t - P0 - k * (P1 - P0) / 3
        paste(fr, c(('n', num), lambda: text_img(num, int(300 * K), YEL, max(3, int(16 * K)))), W / 2, 1300 * K, u)
        paste(fr, c('q', lambda: text_img('A ODER B?', int(96 * K), WHITE, max(2, int(9 * K)))), W / 2, 1530 * K, None)
    fr.save(f'{outdir}/{n:05d}.png', compress_level=1)
print('cues', len(cues))
