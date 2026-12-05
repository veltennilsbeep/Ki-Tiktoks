# Einblendungen als PNG (Poppins Bold) + ffmpeg-Overlay-Kette.
# Aufruf: python3 scripts/captions.py plan/timeline.json  -> out/ovl/*.png, out/ovl/inputs.txt, out/ovl/filter.txt
import json, sys, os, re
from PIL import Image, ImageDraw, ImageFont, ImageFilter
TL = json.load(open(sys.argv[1])); W, H = 1080, 1920
FB = '/usr/share/fonts/truetype/google-fonts/Poppins-Bold.ttf'
os.makedirs('out/ovl', exist_ok=True)
for f in os.listdir('out/ovl'): os.remove('out/ovl/'+f)
items = []  # (png, t0, t1)

def text_img(lines, size, fill, stroke, sw, shadow=True, spacing=0.05):
    f = ImageFont.truetype(FB, size)
    img = Image.new('RGBA', (W, H), (0,0,0,0)); return img, f

def draw_lines(img, lines, f, cy, fill, stroke, sw, shadow=True, lh=1.05):
    d = ImageDraw.Draw(img); hs = [f.getbbox(l, stroke_width=sw) for l in lines]
    lh_px = int(f.size*lh); total = lh_px*len(lines); y = cy-total//2
    if shadow:
        sh = Image.new('RGBA', img.size, (0,0,0,0)); sd = ImageDraw.Draw(sh); yy = y
        for l in lines:
            w = sd.textlength(l, font=f); sd.text(((W-w)/2+6, yy+10), l, font=f, fill=(0,0,0,170), stroke_width=sw, stroke_fill=(0,0,0,170)); yy += lh_px
        img.alpha_composite(sh.filter(ImageFilter.GaussianBlur(8)))
    for l in lines:
        w = d.textlength(l, font=f); d.text(((W-w)/2, y), l, font=f, fill=fill, stroke_width=sw, stroke_fill=stroke); y += lh_px

def save(img, name, t0, t1):
    p = f'out/ovl/{name}.png'; bb = img.getbbox()
    if not bb: return
    # nur den belegten Bereich speichern (schneller beim Overlay)
    x0, y0, x1, y1 = bb; x0 -= x0 % 2; y0 -= y0 % 2
    img.crop((x0, y0, x1, y1)).save(p); items.append((p, t0, t1, x0, y0))

S = [s['s'] for s in TL['sentences']]; words = TL['words']

# --- 1) Gefahren-Einblendung (dezent, Untertitel-Position/-Größe): rotes "!" + ACHTUNG!, dann die Gefahr
SUBY = 1400; SUBF = ImageFont.truetype(FB, 90)
def warn_icon(img, x, cy, r):
    d = ImageDraw.Draw(img); d.ellipse((x, cy-r, x+2*r, cy+r), fill=(225,25,25,255), outline=(0,0,0,255), width=7)
    f = ImageFont.truetype(FB, int(r*1.55)); w = d.textlength('!', font=f); d.text((x+r-w/2, cy-r*1.02), '!', font=f, fill=(255,255,255,255))
def ach_img():
    img = Image.new('RGBA', (W, H), (0,0,0,0)); d = ImageDraw.Draw(img); txt = 'ACHTUNG!'; tw = d.textlength(txt, font=SUBF); r = 44
    x0 = (W-(tw+2*r+24))/2; warn_icon(img, x0, SUBY, r)
    sh = Image.new('RGBA', (W, H), (0,0,0,0)); ImageDraw.Draw(sh).text((x0+2*r+24+6, SUBY-58+10), txt, font=SUBF, fill=(0,0,0,170), stroke_width=9, stroke_fill=(0,0,0,170)); img.alpha_composite(sh.filter(ImageFilter.GaussianBlur(8)))
    d.text((x0+2*r+24, SUBY-58), txt, font=SUBF, fill=(230,25,25,255), stroke_width=10, stroke_fill=(0,0,0,255)); return img
wd = [w for w in words]
t_ach = wd[0]['s']; t_der = wd[1]['s']
save(ach_img(), 'achtung', t_ach, t_der)
img = Image.new('RGBA', (W, H), (0,0,0,0)); draw_lines(img, ['EIN TORNADO KOMMT', 'AUF DICH ZU!'], SUBF, SUBY, (255,255,255,255), (0,0,0,255), 9)
d = ImageDraw.Draw(img)   # Ausrufezeichen rot nachfärben
l2 = 'AUF DICH ZU!'; w2 = SUBF.getlength(l2); y2 = SUBY - int(90*1.05*2)//2 + int(90*1.05)
d.text(((W-w2)/2 + SUBF.getlength(l2[:-1]), y2), '!', font=SUBF, fill=(230,25,25,255), stroke_width=9, stroke_fill=(0,0,0,255))
save(img, 'gefahr', t_der, S[1])

# --- 2) OPTION-Pillen ganz oben
for n, si in ((1, 5), (2, 9), (3, 13)):
    img = Image.new('RGBA', (W, H), (0,0,0,0)); d = ImageDraw.Draw(img); f = ImageFont.truetype(FB, 96)
    txt = f'OPTION {n}'; tw = d.textlength(txt, font=f); pw, ph = tw+120, 150; x0, y0 = (W-pw)/2, 150-ph/2
    sh = Image.new('RGBA', (W, H), (0,0,0,0)); ImageDraw.Draw(sh).rounded_rectangle((x0+6, y0+10, x0+pw+6, y0+ph+10), 75, fill=(0,0,0,150)); img.alpha_composite(sh.filter(ImageFilter.GaussianBlur(8)))
    d.rounded_rectangle((x0, y0, x0+pw, y0+ph), 75, fill=(255,205,0,255))
    d.text(((W-tw)/2, y0+ph/2-62), txt, font=f, fill=(15,15,15,255))
    save(img, f'option{n}', S[si], S[si]+2.2)

# --- 3) Untertitel: Wortgruppen synchron zur Sprache (nicht während Titel/OPTION-Ansage)
skip_until = S[1]
groups = []; cur = []
def flush():
    global cur
    if cur: groups.append(cur); cur = []
for i, w in enumerate(words):
    if w['s'] < skip_until - 0.01: continue
    if re.match(r'^Option$', w['w']) or re.match(r'^\d:$', w['w']): flush(); continue
    if w['w'] in ('–',): continue
    cur.append(w)
    txt = ' '.join(x['w'] for x in cur)
    if w['w'][-1] in '.,!?:' or len(cur) >= 3 or len(txt) > 15: flush()
flush()
f = SUBF
for gi, g in enumerate(groups):
    t0 = g[0]['s']; t1 = groups[gi+1][0]['s'] if gi+1 < len(groups) else g[-1]['e']+0.6
    t1 = min(t1, g[-1]['e']+0.5)
    txt = ' '.join(x['w'] for x in g).upper().replace('–', '').replace('.', '').replace(',', '').replace(':', '').replace('!', '').replace('?', '').strip()
    # in max. 2 Zeilen umbrechen
    ws = txt.split(); lines = [txt]
    if ImageDraw.Draw(Image.new('L', (1, 1))).textlength(txt, font=f) > 900 and len(ws) > 1:
        best = None
        for k in range(1, len(ws)):
            a, b = ' '.join(ws[:k]), ' '.join(ws[k:]); m = max(f.getlength(a), f.getlength(b))
            if best is None or m < best[0]: best = (m, [a, b])
        lines = best[1]
    img = Image.new('RGBA', (W, H), (0,0,0,0)); draw_lines(img, lines, f, SUBY, (255,255,255,255), (0,0,0,255), 9)
    save(img, f'sub{gi:03d}', t0, t1)

# --- 4) Zeitsprung-Einblendung "2 STUNDEN SPÄTER" (weiße Pille oben, mit Uhr-Symbol)
img = Image.new('RGBA', (W, H), (0,0,0,0)); d = ImageDraw.Draw(img); f = ImageFont.truetype(FB, 80)
txt = '2 STUNDEN SPÄTER'; tw = d.textlength(txt, font=f); r = 34; pw, ph = tw+2*r+150, 140; x0, y0 = (W-pw)/2, 330-ph/2
sh = Image.new('RGBA', (W, H), (0,0,0,0)); ImageDraw.Draw(sh).rounded_rectangle((x0+6, y0+10, x0+pw+6, y0+ph+10), 70, fill=(0,0,0,150)); img.alpha_composite(sh.filter(ImageFilter.GaussianBlur(8)))
d.rounded_rectangle((x0, y0, x0+pw, y0+ph), 70, fill=(245,245,240,255))
cx, cy = x0+60+r, y0+ph/2; d.ellipse((cx-r, cy-r, cx+r, cy+r), outline=(20,20,20,255), width=7); d.line((cx, cy, cx, cy-r+10), fill=(20,20,20,255), width=7); d.line((cx, cy, cx+r-12, cy), fill=(20,20,20,255), width=7)
d.text((cx+r+30, y0+ph/2-52), txt, font=f, fill=(15,15,15,255))
save(img, 'zeitsprung', S[15], S[15]+2.0)

json.dump(items, open('out/ovl/items.json', 'w'))
print(len(items), 'Einblendungen')
