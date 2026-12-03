# Einblendungen (Poppins Bold) mit Pop-Animation als transparente Ebene out/captions.mov
# Aufruf: python3 scripts/captions_anim.py plan/timeline.json
import json, sys, os, re, math, subprocess
from PIL import Image, ImageDraw, ImageFont, ImageFilter
TL = json.load(open(sys.argv[1])); W, H = 1080, 1920; FPS = 30
FB = '/usr/share/fonts/truetype/google-fonts/Poppins-Bold.ttf'
DUR = TL['duration']
words = TL['words']; S = [s['s'] for s in TL['sentences']]
SUBY = 1400; SUBF = ImageFont.truetype(FB, 100)
RED = (230, 25, 25, 255); WHITE = (255, 255, 255, 255); BLACK = (0, 0, 0, 255)
items = []   # (RGBA-Bild (zugeschnitten), x, y, t0, t1, pop)

def canvas(): return Image.new('RGBA', (W, H), (0, 0, 0, 0))
def shadowed(img_fn):
    img = canvas(); sh = canvas(); img_fn(ImageDraw.Draw(sh), True); img.alpha_composite(sh.filter(ImageFilter.GaussianBlur(8))); img_fn(ImageDraw.Draw(img), False); return img
def add(img, t0, t1, pop=True):
    bb = img.getbbox()
    if not bb: return
    x0, y0, x1, y1 = bb; x0 = max(0, x0-20); y0 = max(0, y0-20); x1 = min(W, x1+20); y1 = min(H, y1+20)
    items.append((img.crop((x0, y0, x1, y1)), x0, y0, t0, t1, pop))
def text_line(segs, cy, f=SUBF, sw=9):
    # segs: [(text, farbe)] nebeneinander, zentriert; zu breite Zeilen werden verkleinert
    tw = sum(f.getlength(s) for s, _ in segs)
    if tw > 960: f = ImageFont.truetype(FB, int(f.size*960/tw)); tw = sum(f.getlength(s) for s, _ in segs)
    def draw(d, sh):
        x = (W-tw)/2; y = cy-f.size*0.62
        for s, c in segs:
            if sh: d.text((x+6, y+10), s, font=f, fill=(0, 0, 0, 170), stroke_width=sw, stroke_fill=(0, 0, 0, 170))
            else: d.text((x, y), s, font=f, fill=c, stroke_width=sw, stroke_fill=BLACK)
            x += f.getlength(s)
    return shadowed(draw)
def clean(s): return re.sub(r'[.,:;?–]', '', s).upper()

# ---------- 1) Gefahren-Einblendung (Untertitel-Position): rotes "!" + ACHTUNG!, dann die Gefahr in Häppchen ----------
def ach_img():
    txt = 'ACHTUNG!'; tw = SUBF.getlength(txt); r = 46; gap = 26; x0 = (W-(tw+2*r+gap))/2
    def draw(d, sh):
        if sh: d.ellipse((x0+6, SUBY-r+10, x0+2*r+6, SUBY+r+10), fill=(0, 0, 0, 170)); d.text((x0+2*r+gap+6, SUBY-62+10), txt, font=SUBF, fill=(0, 0, 0, 170), stroke_width=10, stroke_fill=(0, 0, 0, 170)); return
        d.ellipse((x0, SUBY-r, x0+2*r, SUBY+r), fill=RED, outline=BLACK, width=7)
        fi = ImageFont.truetype(FB, int(r*1.6)); wi = d.textlength('!', font=fi); d.text((x0+r-wi/2, SUBY-r*1.08), '!', font=fi, fill=WHITE)
        d.text((x0+2*r+gap, SUBY-62), txt, font=SUBF, fill=RED, stroke_width=10, stroke_fill=BLACK)
    return shadowed(draw)
def chunks(ws):
    gs = []; cur = []
    for w in ws:
        if cur and (len(cur) >= 2 or len(clean(cur[0]['w'])+' '+clean(w['w'])) > 12 or cur[-1]['w'][-1] in '.,!?:'): gs.append(cur); cur = []
        cur.append(w)
    if cur: gs.append(cur)
    return gs
s0 = [w for w in words if w['s'] < S[1]-0.01]
add(ach_img(), s0[0]['s'], s0[1]['s'])
dg = chunks(s0[1:])
for i, g in enumerate(dg):
    t0 = g[0]['s']; t1 = dg[i+1][0]['s'] if i+1 < len(dg) else S[1]
    txt = clean(' '.join(x['w'] for x in g)); txt2 = re.sub(r'!', '', txt)
    segs = [(txt2, WHITE)] + ([('!', RED)] if '!' in ' '.join(x['w'] for x in g) else [])
    add(text_line(segs, SUBY), t0, t1)

# ---------- 2) OPTION-Pillen ganz oben ----------
opt = [(i, w) for i, w in enumerate(words) if w['w'].lower().startswith('option')]
for n, (i, w) in enumerate(opt, 1):
    f = ImageFont.truetype(FB, 96); txt = f'OPTION {n}'; tw = f.getlength(txt); pw, ph = tw+120, 150; x0, y0 = (W-pw)/2, 150-ph/2
    img = canvas(); sh = canvas(); ImageDraw.Draw(sh).rounded_rectangle((x0+6, y0+10, x0+pw+6, y0+ph+10), 75, fill=(0, 0, 0, 150)); img.alpha_composite(sh.filter(ImageFilter.GaussianBlur(8)))
    d = ImageDraw.Draw(img); d.rounded_rectangle((x0, y0, x0+pw, y0+ph), 75, fill=(255, 205, 0, 255)); d.text(((W-tw)/2, y0+ph/2-62), txt, font=f, fill=(15, 15, 15, 255))
    add(img, w['s'], w['s']+2.3)

# ---------- 3) Untertitel (max. 2 Wörter), nicht bei Gefahren-Einblendung, OPTION-Ansage und Schlusskarte ----------
sub = []
for i, w in enumerate(words):
    if w['s'] < S[1]-0.01 or w['s'] >= S[-1]-0.01: continue
    if w['w'].lower().startswith('option') or re.match(r'^\d:?$', w['w']) or w['w'] in ('eins:', 'zwei:', 'drei:'): continue
    sub.append(w)
# Gruppen nur innerhalb eines Satzes / ohne große Lücke
gs = []; cur = []
for w in sub:
    if cur and (len(cur) >= 2 or len(clean(cur[0]['w'])+' '+clean(w['w'])) > 12 or cur[-1]['w'][-1] in '.,!?:' or w['s']-cur[-1]['e'] > 0.25): gs.append(cur); cur = []
    cur.append(w)
if cur: gs.append(cur)
for i, g in enumerate(gs):
    t0 = g[0]['s']; t1 = min(gs[i+1][0]['s'] if i+1 < len(gs) else 1e9, g[-1]['e']+0.35)
    add(text_line([(clean(' '.join(x['w'] for x in g)), WHITE)], SUBY), t0, t1)

# ---------- 4) Schlusskarte "Folge, wenn du überlebt hättest." ----------
fe = ImageFont.truetype(FB, 90); fe2 = fe
def endcard():
    l1, l2, l3 = 'FOLGE,', 'WENN DU ÜBERLEBT', 'HÄTTEST'; cy = 560
    def draw(d, sh):
        for k, l in enumerate((l1, l2, l3)):
            w_ = fe.getlength(l); y = cy+(k-1)*104-56
            if sh: d.text(((W-w_)/2+6, y+10), l, font=fe, fill=(0, 0, 0, 170), stroke_width=10, stroke_fill=(0, 0, 0, 170))
            else: d.text(((W-w_)/2, y), l, font=fe, fill=(255, 205, 0, 255) if k == 0 else WHITE, stroke_width=10, stroke_fill=BLACK)
    img = shadowed(draw)
    # Folgen-Knopf (rotes Plus)
    d = ImageDraw.Draw(img); r = 52; cx, cyy = W/2, cy+260
    d.ellipse((cx-r, cyy-r, cx+r, cyy+r), fill=(254, 44, 85, 255), outline=WHITE, width=8); d.rectangle((cx-26, cyy-7, cx+26, cyy+7), fill=WHITE); d.rectangle((cx-7, cyy-26, cx+7, cyy+26), fill=WHITE)
    return img
add(endcard(), S[-1], DUR+1)

# ---------- 5) Hinweis (ganzes Video, klein, ohne Pop) ----------
fh = ImageFont.truetype(FB, 34)
def disc():
    txt = 'Nur Unterhaltung – keine echten Überlebenstipps.'; tw = fh.getlength(txt)
    def draw(d, sh):
        if sh: d.text(((W-tw)/2+3, 262+5), txt, font=fh, fill=(0, 0, 0, 150), stroke_width=4, stroke_fill=(0, 0, 0, 150))
        else: d.text(((W-tw)/2, 262), txt, font=fh, fill=(255, 255, 255, 235), stroke_width=4, stroke_fill=(0, 0, 0, 230))
    return shadowed(draw)
add(disc(), 0, DUR+1, pop=False)

# ---------- Rendern: Pop = halb groß -> Überschwingen ~1.18 -> Auswackeln mit Kippeln ----------
def popf(u):
    if u < 0: return 0, 0, 0
    s = 1-0.5*math.exp(-8.5*u)*math.cos(27*u); rot = 5*math.exp(-7*u)*math.sin(31*u); a = min(1, u/0.05); return s, rot, a
N = int(math.ceil(DUR*FPS))
os.makedirs('out', exist_ok=True)
ff = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgba', '-s', f'{W}x{H}', '-r', str(FPS), '-i', '-', '-c:v', 'png', '-pix_fmt', 'rgba', 'out/captions.mov'], stdin=subprocess.PIPE)
cache = {}
for fr in range(N):
    t = fr/FPS; img = canvas()
    for k, (im, x, y, t0, t1, pop) in enumerate(items):
        if not (t0 <= t < t1): continue
        if not pop: img.alpha_composite(im, (x, y)); continue
        s, rot, a = popf(t-t0)
        if abs(s-1) < 0.004 and abs(rot) < 0.05: img.alpha_composite(im, (x, y)); continue
        w_, h_ = im.size; nw, nh = max(1, int(w_*s)), max(1, int(h_*s))
        r = im.resize((nw, nh), Image.BILINEAR).rotate(rot, resample=Image.BILINEAR, expand=True)
        if a < 1: r.putalpha(r.getchannel('A').point(lambda v: int(v*a)))
        cx, cy = x+w_/2, y+h_/2; img.alpha_composite(r, (int(cx-r.size[0]/2), int(cy-r.size[1]/2))) if 0 <= int(cx-r.size[0]/2) and 0 <= int(cy-r.size[1]/2) else img.paste(r, (int(cx-r.size[0]/2), int(cy-r.size[1]/2)), r)
    ff.stdin.write(img.tobytes())
ff.stdin.close(); ff.wait()
json.dump([(x, y, t0, t1) for (_, x, y, t0, t1, _) in items], open('out/captions_items.json', 'w'))
print(len(items), 'Einblendungen,', N, 'Frames')
