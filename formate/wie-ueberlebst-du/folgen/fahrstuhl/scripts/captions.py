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

# --- 1) Gefahren-Titel: Warndreieck + ACHTUNG + FAHRSTUHL STÜRZT AB! (bis "Wie überlebst du?")
img = Image.new('RGBA', (W, H), (0,0,0,0)); d = ImageDraw.Draw(img)
cx, ty = W//2, 560; s = 150
tri = [(cx, ty-s*0.95), (cx-s*1.1, ty+s*0.95), (cx+s*1.1, ty+s*0.95)]
sh = Image.new('RGBA', (W, H), (0,0,0,0)); ImageDraw.Draw(sh).polygon([(x+6, y+10) for x, y in tri], fill=(0,0,0,160)); img.alpha_composite(sh.filter(ImageFilter.GaussianBlur(8)))
d.polygon(tri, fill=(255,205,0,255), outline=(20,20,20,255), width=12)
f = ImageFont.truetype(FB, 200); w = d.textlength('!', font=f); d.text((cx-w/2, ty-150), '!', font=f, fill=(20,20,20,255))
draw_lines(img, ['ACHTUNG'], ImageFont.truetype(FB, 190), 880, (230,20,20,255), (255,255,255,255), 12)
draw_lines(img, ['FAHRSTUHL', 'STÜRZT AB!'], ImageFont.truetype(FB, 120), 1110, (255,255,255,255), (200,15,15,255), 10)
save(img, 'titel', 0.0, S[1])

# --- 2) OPTION-Pillen ganz oben
for n, si in ((1, 5), (2, 9), (3, 12)):
    img = Image.new('RGBA', (W, H), (0,0,0,0)); d = ImageDraw.Draw(img); f = ImageFont.truetype(FB, 96)
    txt = f'OPTION {n}'; tw = d.textlength(txt, font=f); pw, ph = tw+120, 150; x0, y0 = (W-pw)/2, 150-ph/2
    sh = Image.new('RGBA', (W, H), (0,0,0,0)); ImageDraw.Draw(sh).rounded_rectangle((x0+6, y0+10, x0+pw+6, y0+ph+10), 75, fill=(0,0,0,150)); img.alpha_composite(sh.filter(ImageFilter.GaussianBlur(8)))
    d.rounded_rectangle((x0, y0, x0+pw, y0+ph), 75, fill=(255,205,0,255))
    d.text(((W-tw)/2, y0+ph/2-62), txt, font=f, fill=(15,15,15,255))
    save(img, f'option{n}', S[si], S[si]+2.4)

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
f = ImageFont.truetype(FB, 118)
for gi, g in enumerate(groups):
    t0 = g[0]['s']; t1 = groups[gi+1][0]['s'] if gi+1 < len(groups) else g[-1]['e']+0.6
    t1 = min(t1, g[-1]['e']+0.5)
    txt = ' '.join(x['w'] for x in g).upper().replace('–', '').replace('.', '').replace(',', '').replace(':', '').strip()
    # in max. 2 Zeilen umbrechen
    ws = txt.split(); lines = [txt]
    if ImageDraw.Draw(Image.new('L', (1, 1))).textlength(txt, font=f) > 900 and len(ws) > 1:
        best = None
        for k in range(1, len(ws)):
            a, b = ' '.join(ws[:k]), ' '.join(ws[k:]); m = max(f.getlength(a), f.getlength(b))
            if best is None or m < best[0]: best = (m, [a, b])
        lines = best[1]
    img = Image.new('RGBA', (W, H), (0,0,0,0)); draw_lines(img, lines, f, 1250, (255,255,255,255), (0,0,0,255), 11)
    save(img, f'sub{gi:03d}', t0, t1)

json.dump(items, open('out/ovl/items.json', 'w'))
print(len(items), 'Einblendungen')
