# Einblendungen (Poppins Bold) als animierte Alpha-Ebene: out/captions.mov (PNG-Codec mit Alpha)
# Pop-Animation: s(u)=1-0.5*e^(-8.5u)*cos(27u), Kippeln 5°*e^(-7u)*sin(31u), 0.05 s Einblenden.
# Aufruf: python3 scripts/captions_anim.py plan/timeline.json <dauer_s>
import json, sys, os, re, math, subprocess
from PIL import Image, ImageDraw, ImageFont, ImageFilter
TL = json.load(open(sys.argv[1])); DUR = float(sys.argv[2]); W, H, FPS = 1080, 1920, 30
FB = '/usr/share/fonts/truetype/google-fonts/Poppins-Bold.ttf'
os.makedirs('out/ovl', exist_ok=True)
for f in os.listdir('out/ovl'): os.remove('out/ovl/'+f)
S = [s['s'] for s in TL['sentences']]; E = [s['e'] for s in TL['sentences']]; WD = TL['words']
def Wt(i, prefix, end=False):
    s = TL['sentences'][i]
    for w in WD:
        if w['s'] >= s['s']-1e-3 and w['e'] <= s['e']+1e-3 and w['w'].lower().startswith(prefix.lower()): return w['e'] if end else w['s']
    raise KeyError((i, prefix))
items = []   # dict(img, t0, t1, cx, cy, pop)
SUBY = 1400; SUBF = ImageFont.truetype(FB, 100); SW = 9
RED = (230, 25, 25, 255); WHITE = (255, 255, 255, 255); BLACK = (0, 0, 0, 255)

def text_layer(segments, font, sw=SW, shadow=True):
    """segments: [(text, fill)] in einer Zeile -> RGBA-Bild, eng beschnitten"""
    d0 = ImageDraw.Draw(Image.new('L', (1, 1)))
    tw = sum(d0.textlength(t, font=font) for t, _ in segments); asc, desc = font.getmetrics(); th = asc + desc
    pad = sw + 24; img = Image.new('RGBA', (int(tw) + 2*pad, th + 2*pad), (0, 0, 0, 0))
    if shadow:
        sh = Image.new('RGBA', img.size, (0, 0, 0, 0)); sd = ImageDraw.Draw(sh); x = pad
        for t, _ in segments: sd.text((x+6, pad+10), t, font=font, fill=(0, 0, 0, 170), stroke_width=sw, stroke_fill=(0, 0, 0, 170)); x += d0.textlength(t, font=font)
        img.alpha_composite(sh.filter(ImageFilter.GaussianBlur(8)))
    d = ImageDraw.Draw(img); x = pad
    for t, fill in segments: d.text((x, pad), t, font=font, fill=fill, stroke_width=sw, stroke_fill=BLACK); x += d0.textlength(t, font=font)
    return img
def add(img, t0, t1, cx, cy, pop=True): items.append(dict(img=img, t0=t0, t1=t1, cx=cx, cy=cy, pop=pop))

# ---- 1) Gefahr (dezent, Untertitelgröße): rotes ! + ACHTUNG!, dann "DEIN HOTEL" / "BRENNT!"
def warn_icon(r):
    img = Image.new('RGBA', (2*r+20, 2*r+20), (0, 0, 0, 0)); d = ImageDraw.Draw(img)
    d.ellipse((10, 10, 10+2*r, 10+2*r), fill=(225, 25, 25, 255), outline=BLACK, width=7)
    f = ImageFont.truetype(FB, int(r*1.55)); w = d.textlength('!', font=f); d.text((10+r-w/2, 10+r-r*1.02), '!', font=f, fill=WHITE); return img
ach = text_layer([('ACHTUNG!', RED)], SUBF, sw=10); ic = warn_icon(46)
comb = Image.new('RGBA', (ic.width + 10 + ach.width, max(ic.height, ach.height)), (0, 0, 0, 0))
comb.alpha_composite(ic, (0, (comb.height-ic.height)//2 + 4)); comb.alpha_composite(ach, (ic.width+10, (comb.height-ach.height)//2))
t_dein = Wt(0, 'dein'); t_brennt = Wt(0, 'brennt')
add(comb, 0.0, t_dein, W/2, SUBY)
add(text_layer([('DEIN HOTEL', WHITE)], SUBF), t_dein, t_brennt, W/2, SUBY)
add(text_layer([('BRENNT', WHITE), ('!', RED)], SUBF), t_brennt, S[1], W/2, SUBY)

# ---- 2) OPTION-Pillen ganz oben (gelb, schwarze Schrift)
def pill(txt, fill=(255, 205, 0, 255), size=96, icon=False):
    f = ImageFont.truetype(FB, size); d0 = ImageDraw.Draw(Image.new('L', (1, 1))); tw = d0.textlength(txt, font=f)
    ph = int(size*1.56); extra = (ph if icon else 0); pw = int(tw + 120 + extra); pad = 30
    img = Image.new('RGBA', (pw + 2*pad, ph + 2*pad), (0, 0, 0, 0))
    sh = Image.new('RGBA', img.size, (0, 0, 0, 0)); ImageDraw.Draw(sh).rounded_rectangle((pad+6, pad+10, pad+pw+6, pad+ph+10), ph//2, fill=(0, 0, 0, 150)); img.alpha_composite(sh.filter(ImageFilter.GaussianBlur(8)))
    d = ImageDraw.Draw(img); d.rounded_rectangle((pad, pad, pad+pw, pad+ph), ph//2, fill=fill)
    x = pad + 60
    if icon:
        r = int(ph*0.27); cx, cy = x + r, pad + ph/2; d.ellipse((cx-r, cy-r, cx+r, cy+r), outline=(20, 20, 20, 255), width=7)
        d.line((cx, cy, cx, cy-r+10), fill=(20, 20, 20, 255), width=7); d.line((cx, cy, cx+r-12, cy), fill=(20, 20, 20, 255), width=7); x += 2*r + 30
    asc, desc = f.getmetrics(); d.text((x, pad + ph/2 - (asc+desc)/2 + 4), txt, font=f, fill=(15, 15, 15, 255)); return img
for n, si in ((1, 4), (2, 9), (3, 13)): add(pill(f'OPTION {n}'), S[si], S[si] + 2.2, W/2, 150)
# ---- 3) Zeitsprung "30 MINUTEN SPÄTER" (weiße Pille mit Uhr-Symbol)
add(pill('30 MINUTEN SPÄTER', fill=(245, 245, 240, 255), size=76, icon=True), S[15], Wt(15, 'kommt') + 0.25, W/2, 360)

# ---- 4) Untertitel: max. 2 Wörter (1 Wort bei Satzzeichen oder > 11 Zeichen); nicht für Option-Ansagen und den Zeitsprung
skip = set()
for i, w in enumerate(WD):
    if w['s'] < S[1] - 0.01: skip.add(i)
    if re.match(r'^Option$', w['w']) or re.match(r'^\d:$', w['w']): skip.add(i)
for nm in ('Dreißig', 'Minuten', 'später'):
    for i, w in enumerate(WD):
        if w['w'].startswith(nm) and abs(w['s'] - S[15]) < 1.5: skip.add(i)
clean = lambda s: re.sub(r'[.,:!?–]', '', s).upper()
groups = []; cur = []
def flush():
    global cur
    if cur: groups.append(cur); cur = []
for i, w in enumerate(WD):
    if i in skip: flush(); continue
    single = bool(re.search(r'[.,!?:]$', w['w'])) or len(clean(w['w'])) > 11
    if cur and (len(clean(' '.join(x['w'] for x in cur + [w]))) > 11 or single): flush()
    cur.append(w)
    if len(cur) >= 2 or re.search(r'[.,!?:]$', w['w']): flush()
flush()
for gi, g in enumerate(groups):
    t0 = g[0]['s']; nxt = groups[gi+1][0]['s'] if gi+1 < len(groups) else 1e9
    t1 = min(nxt, g[-1]['e'] + 0.35)
    add(text_layer([(clean(' '.join(x['w'] for x in g)), WHITE)], SUBF), t0, t1, W/2, SUBY)

# ---- 5) Hinweis (dauerhaft, klein, unter der OPTION-Zone)
DF = ImageFont.truetype(FB, 38)
disc = text_layer([('Nur Unterhaltung – keine echten Überlebenstipps.', (255, 255, 255, 225))], DF, sw=4)
add(disc, 0.0, DUR, W/2, 262, pop=False)

# ---- Rendern: transparente Ebene Frame für Frame -> PNG-Codec .mov
def pop_tf(u):
    s = 1 - 0.5*math.exp(-8.5*u)*math.cos(27*u); r = 5*math.exp(-7*u)*math.sin(31*u); a = min(1, u/0.05); return s, r, a
N = int(round(DUR*FPS))
ff = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgba', '-s', f'{W}x{H}', '-r', str(FPS), '-i', '-',
                       '-c:v', 'png', '-pix_fmt', 'rgba', 'out/captions.mov'], stdin=subprocess.PIPE)
blank = Image.new('RGBA', (W, H), (0, 0, 0, 0)); cache = {}
for fr in range(N):
    t = fr / FPS; act = [it for it in items if it['t0'] <= t < it['t1']]
    if not act: ff.stdin.write(blank.tobytes()); continue
    canvas = blank.copy()
    for it in act:
        u = t - it['t0']; img = it['img']
        if it['pop']:
            s, r, a = pop_tf(u)
            if abs(s - 1) > 0.002 or abs(r) > 0.05:
                im = img.resize((max(1, int(img.width*s)), max(1, int(img.height*s))), Image.BICUBIC).rotate(r, resample=Image.BICUBIC, expand=True)
            else: im = img
            if a < 1: im = im.copy(); im.putalpha(im.getchannel('A').point(lambda v: int(v*a)))
        else:
            a = min(1, u/0.3); im = img if a >= 1 else img.copy()
            if a < 1: im.putalpha(img.getchannel('A').point(lambda v: int(v*a)))
        canvas.alpha_composite(im, (int(it['cx'] - im.width/2), int(it['cy'] - im.height/2)))
    ff.stdin.write(canvas.tobytes())
ff.stdin.close(); ff.wait()
json.dump([(round(it['t0'], 3), round(it['t1'], 3)) for it in items], open('out/ovl/items_times.json', 'w'))
print(len(items), 'Einblendungen,', N, 'Frames')
