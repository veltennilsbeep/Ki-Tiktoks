"""Untertitel (1 Wort pro Einblendung, Pop) + Level-Karte + Denkfrage als transparente Ebene.
python3 scripts/captions.py <part> <breite> <dauer> <vo_offset> <outdir>"""
import sys, json, math, os, subprocess, re
from PIL import Image, ImageDraw, ImageFont
part, W, DUR, OFF, outdir = int(sys.argv[1]), int(sys.argv[2]), float(sys.argv[3]), float(sys.argv[4]), sys.argv[5]
H = W * 16 // 9; FPS = 30; K = W / 1080
FONT = '/usr/share/fonts/truetype/google-fonts/Poppins-Bold.ttf'
YEL = (232, 197, 71); RED = (230, 70, 60); WHITE = (255, 255, 255)
T = json.load(open(f'plan/timeline_p{part}.json'))
KEY = {'BACKROOMS', 'ABANDONED', 'OFFICE', 'ABTEILUNGSLEITER', 'BLITZ', 'BLITZT', 'KAMERA', 'STEMPELKARTE', 'FEIERABEND', 'SPIEGELT', 'SPIEGELBILD', 'STAHLTÜREN', 'FAHRSTUHL', 'TAGESLICHT', 'TREPPENHAUS', 'SCHUHE', 'STAHLTRÄGER'}
RULES = ['Lasst den Mann', 'Schaut nicht', 'Jede volle Minute', 'Dann blitzt', 'Wenn das Licht ausgeht, blitzt']
cues = []
for si, sen in enumerate(T['sentences']):
    if part == 1 and si == 0: continue
    is_rule = any(sen['text'].startswith(r) for r in RULES)
    ws = sen['words']; i = 0
    while i < len(ws):
        grp = ws[i:i + 1]
        txt = ' '.join(g[0] for g in grp).upper()
        txt = txt.replace('„', '').replace('“', '').replace('"', '')
        clean = re.sub(r'[^\wÄÖÜß ]', '', txt)
        col = YEL if is_rule or any(w in KEY for w in clean.split()) else WHITE
        if 'KLACK' in clean or 'LAUF' in clean: col = RED
        cues.append([grp[0][1] - OFF, grp[-1][2] - OFF, txt.rstrip(',.'), col])
        i += len(grp)
for i in range(len(cues) - 1):
    cues[i][1] = min(cues[i + 1][0], cues[i][1] + 0.3)
def pop(u):
    s = 1 - 0.5 * math.exp(-8.5 * u) * math.cos(27 * u); r = 5 * math.exp(-7 * u) * math.sin(31 * u); return s, r
def text_img(txt, size, color, stroke):
    f = ImageFont.truetype(FONT, size); bb = f.getbbox(txt, stroke_width=stroke); w, h = bb[2] - bb[0] + 24, bb[3] - bb[1] + 24
    im = Image.new('RGBA', (w, h + 10), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    d.text((12 - bb[0] + 4, 12 - bb[1] + 6), txt, font=f, fill=(0, 0, 0, 150), stroke_width=stroke, stroke_fill=(0, 0, 0, 150))
    d.text((12 - bb[0], 12 - bb[1]), txt, font=f, fill=color + (255,), stroke_width=stroke, stroke_fill=(0, 0, 0, 255))
    return im
def card(l1, l2):
    cw, ch = int(720 * K), int(320 * K)
    im = Image.new('RGBA', (cw, ch), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    d.rounded_rectangle((0, 0, cw - 1, ch - 1), radius=int(28 * K), fill=(12, 14, 16, 175), outline=YEL + (200,), width=max(2, int(4 * K)))
    f0 = ImageFont.truetype(FONT, int(40 * K)); t0 = 'B A C K R O O M S'; bb0 = f0.getbbox(t0); d.text(((cw - bb0[2]) / 2, int(26 * K)), t0, font=f0, fill=WHITE)
    f1 = ImageFont.truetype(FONT, int(112 * K)); bb = f1.getbbox(l1); d.text(((cw - bb[2]) / 2, int(88 * K) - bb[1]), l1, font=f1, fill=YEL)
    f2 = ImageFont.truetype(FONT, int(56 * K)); bb2 = f2.getbbox(l2); d.text(((cw - bb2[2]) / 2, int(228 * K)), l2, font=f2, fill=WHITE)
    return im
def pill(txt, col=YEL, size=58):
    f = ImageFont.truetype(FONT, int(size * K)); bb = f.getbbox(txt); w, h = bb[2] - bb[0] + int(60 * K), bb[3] - bb[1] + int(36 * K)
    im = Image.new('RGBA', (w, h), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    d.rounded_rectangle((0, 0, w - 1, h - 1), radius=h // 2, fill=(12, 14, 16, 200), outline=col + (230,), width=max(2, int(4 * K)))
    d.text((int(30 * K) - bb[0], int(18 * K) - bb[1]), txt, font=f, fill=col); return im
if part == 1:
    CARD = (0.05, 2.9, 'LEVEL 4', 'ABANDONED OFFICE')
    s_q = next(x for x in T['sentences'] if x['text'].startswith('Was machst du'))
    s_f = next(x for x in T['sentences'] if x['text'].startswith('Folge'))
    QA = (s_q['t0'] - OFF, DUR, 'WAS MACHST DU?', None); TF = s_f['t0'] - OFF
else:
    CARD = (0.0, 2.3, 'LEVEL 4', 'T E I L   2')
    s_q = next(x for x in T['sentences'] if x['text'].startswith('Wohin schaust'))
    QA = (s_q['t0'] - OFF, s_q['t1'] - OFF + 0.06, 'WOHIN SCHAUST DU?', ['IHN', 'FAHRSTUHL'])
os.makedirs(outdir, exist_ok=True); cache = {}
for n in range(int(round(DUR * FPS))):
    t = n / FPS; fr = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    in_q = QA[0] <= t < QA[1]
    if not in_q:
        for (a, b, w, c) in cues:
            if a <= t < b:
                key = (w, c); im = cache.get(key) or cache.setdefault(key, text_img(w, int(96 * K), c, max(2, int(9 * K))))
                if im.width > W * 0.92: im = im.resize((int(W * 0.92), int(im.height * W * 0.92 / im.width)))
                sc, rot = pop(t - a); im2 = im.resize((max(1, int(im.width * sc)), max(1, int(im.height * sc)))).rotate(rot, expand=True, resample=Image.BICUBIC)
                fr.alpha_composite(im2, (W // 2 - im2.width // 2, int(1400 * K) - im2.height // 2))
    a, b, l1, l2 = CARD
    if a <= t < b:
        cd = cache.get('card') or cache.setdefault('card', card(l1, l2)); u = t - a; sc, rot = pop(u)
        out = max(0.0, (t - (b - 0.35)) / 0.35); sc *= (1 - out * 0.3)
        im2 = cd.resize((max(1, int(cd.width * sc)), max(1, int(cd.height * sc)))).rotate(rot * 0.5, expand=True, resample=Image.BICUBIC)
        if out > 0: im2.putalpha(im2.getchannel('A').point(lambda v: int(v * (1 - out))))
        fr.alpha_composite(im2, (W // 2 - im2.width // 2, int(300 * K) - im2.height // 2))
    if in_q:
        u = t - QA[0]; q = cache.get('q') or cache.setdefault('q', text_img(QA[2], int(104 * K), YEL, max(2, int(10 * K))))
        if part == 1 and t >= TF: u = t - TF; q = cache.get('qf') or cache.setdefault('qf', text_img('FOLGE FÜR PART 2', int(90 * K), WHITE, max(2, int(10 * K))))
        sc, rot = pop(u); im2 = q.resize((max(1, int(q.width * sc)), max(1, int(q.height * sc)))).rotate(rot, expand=True, resample=Image.BICUBIC)
        fr.alpha_composite(im2, (W // 2 - im2.width // 2, int(1330 * K) - im2.height // 2))
        if part == 1:
            pass
        else:
            for i, o in enumerate(QA[3]):
                if u > 0.25 + i * 0.18:
                    p = cache.get('o' + o) or cache.setdefault('o' + o, pill(o, YEL, 44)); s2, _ = pop(u - 0.25 - i * 0.18)
                    im3 = p.resize((max(1, int(p.width * s2)), max(1, int(p.height * s2)))); x = int(W * (0.3 + i * 0.4)) - im3.width // 2
                    fr.alpha_composite(im3, (x, int(330 * K) - im3.height // 2))
    fr.save(f'{outdir}/{n:05d}.png')
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-framerate', '30', '-i', f'{outdir}/%05d.png', '-c:v', 'png', outdir + '.mov'], check=True)
print('cues', len(cues))
