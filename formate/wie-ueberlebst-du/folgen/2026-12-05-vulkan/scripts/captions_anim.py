# Einblendungen (Poppins Bold) mit Pop-Animation als transparente Ebene out/captions.mov
# Aufruf: python3 scripts/captions_anim.py plan/timeline.json <Dauer_s>
import json, sys, math, subprocess, re
from PIL import Image, ImageDraw, ImageFont, ImageFilter
TL = json.load(open(sys.argv[1])); DUR = float(sys.argv[2]); W, H, FPS = 1080, 1920, 30
FB = '/usr/share/fonts/truetype/google-fonts/Poppins-Bold.ttf'
F = ImageFont.truetype(FB, 100); SUBY = 1400; RED = (230,25,25,255); WHITE = (255,255,255,255); BLACK = (0,0,0,255)
words = [w for w in TL['words'] if re.search(r'\w', w['w'])]
def clean(s): return re.sub(r'[^\wÄÖÜäöüß]', '', s).upper()
def render_line(parts, font=F, sw=9, icon=False):
    """parts: [(text, color)] -> RGBA-Bild (zugeschnitten) mit Schatten"""
    d0 = ImageDraw.Draw(Image.new('RGBA', (10,10))); tw = sum(d0.textlength(t, font=font) for t,_ in parts)
    r = int(font.size*0.44); gap = int(font.size*0.24) if icon else 0; iw = (2*r+gap) if icon else 0
    w = int(tw+iw+2*sw+40); h = int(font.size*1.5+2*sw+30); img = Image.new('RGBA', (w,h), (0,0,0,0))
    x0 = 20+sw; y0 = 10+sw; cy = y0+font.size*0.72
    sh = Image.new('RGBA', (w,h), (0,0,0,0)); sd = ImageDraw.Draw(sh); x = x0+iw
    for t,_ in parts: sd.text((x+6, y0+10), t, font=font, fill=(0,0,0,170), stroke_width=sw, stroke_fill=(0,0,0,170)); x += sd.textlength(t, font=font)
    img.alpha_composite(sh.filter(ImageFilter.GaussianBlur(8))); d = ImageDraw.Draw(img)
    if icon:
        d.ellipse((x0, cy-r, x0+2*r, cy+r), fill=(225,25,25,255), outline=BLACK, width=7)
        fi = ImageFont.truetype(FB, int(r*1.55)); ww = d.textlength('!', font=fi); d.text((x0+r-ww/2, cy-r*1.08), '!', font=fi, fill=WHITE)
    x = x0+iw
    for t,c in parts: d.text((x, y0), t, font=font, fill=c, stroke_width=sw, stroke_fill=BLACK); x += d.textlength(t, font=font)
    return img.crop(img.getbbox())
items = []   # (img, t0, t1, cx, cy)
# 1) ACHTUNG! (rot, mit Symbol) + Gefahr in Häppchen à max. 2 Wörter
w0 = words[0]; items.append((render_line([('ACHTUNG!', RED)], icon=True), w0['s'], words[1]['s'], W/2, SUBY))
danger = [['ein','vulkan'], ['bricht','aus!']]
wi = 1
for grp in danger:
    ws = words[wi:wi+len(grp)]; wi += len(grp); txt = ' '.join(clean(w['w']) for w in ws)
    parts = [(txt, WHITE)] + ([('!', RED)] if grp[-1].endswith('!') else [])
    t1 = words[wi]['s'] if wi < len(words) else ws[-1]['e']+0.35
    items.append((render_line(parts), ws[0]['s'], min(t1, ws[-1]['e']+0.35), W/2, SUBY))
# 2) Untertitel: max. 2 Wörter (1 Wort bei Satzzeichen oder > 11 Zeichen)
i = wi; chunks = []
while i < len(words):
    a = words[i]; ta = clean(a['w'])
    if a['w'] == 'Option' and i+1 < len(words) and re.match(r'^\d:$', words[i+1]['w']): i += 2; continue
    if i+1 < len(words):
        b = words[i+1]; tb = clean(b['w'])
        if not re.search(r'[.,!?:]$', a['w']) and len(ta)+len(tb)+1 <= 11: chunks.append(([a,b], ta+' '+tb)); i += 2; continue
    chunks.append(([a], ta)); i += 1
for k,(ws,txt) in enumerate(chunks):
    nxt = chunks[k+1][0][0]['s'] if k+1 < len(chunks) else ws[-1]['e']+0.35
    items.append((render_line([(txt, WHITE)]), ws[0]['s'], min(nxt, ws[-1]['e']+0.35), W/2, SUBY))

# 2b) OPTION-Pillen (gelb, ganz oben) und Zeitsprung-Pille, ebenfalls mit Pop
def pill(txt, size, fill, clock=False):
    f = ImageFont.truetype(FB, size); d0 = ImageDraw.Draw(Image.new('RGBA',(10,10))); tw = d0.textlength(txt, font=f)
    r = int(size*0.42); ex = (2*r+30) if clock else 0; pw, ph = int(tw+120+ex), int(size*1.56); img = Image.new('RGBA', (pw+40, ph+40), (0,0,0,0))
    sh = Image.new('RGBA', img.size, (0,0,0,0)); ImageDraw.Draw(sh).rounded_rectangle((26, 30, 26+pw, 30+ph), ph//2, fill=(0,0,0,150)); img.alpha_composite(sh.filter(ImageFilter.GaussianBlur(8)))
    d = ImageDraw.Draw(img); d.rounded_rectangle((20, 20, 20+pw, 20+ph), ph//2, fill=fill)
    x = 20+60
    if clock:
        cx, cy = x+r, 20+ph/2; d.ellipse((cx-r, cy-r, cx+r, cy+r), outline=(20,20,20,255), width=7); d.line((cx, cy, cx, cy-r+10), fill=(20,20,20,255), width=7); d.line((cx, cy, cx+r-12, cy), fill=(20,20,20,255), width=7); x += ex
    d.text((x, 20+ph/2-size*0.64), txt, font=f, fill=(15,15,15,255)); return img
S = [s['s'] for s in TL['sentences']]
for n, si in ((1, 5), (2, 8), (3, 12)):
    items.append((pill(f'OPTION {n}', 96, (255,205,0,255)), S[si], S[si]+2.2, W/2, 150))
items.append((pill('3 TAGE SPÄTER', 80, (245,245,240,255), clock=True), S[14], S[14]+2.0, W/2, 330))
# 3) Hinweis am Ende (oben, klein)
FS = ImageFont.truetype(FB, 46); last = TL['sentences'][-1]['s']
items.append((render_line([('Nur Unterhaltung –', WHITE)], font=FS, sw=5), last, DUR, W/2, 235)); items.append((render_line([('keine echten Überlebenstipps.', WHITE)], font=FS, sw=5), last, DUR, W/2, 298))
# Pop-Animation, Frame für Frame in eine transparente Ebene
N = int(round(DUR*FPS))
ff = subprocess.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','rgba','-s',f'{W}x{H}','-r',str(FPS),'-i','-','-c:v','png','-pix_fmt','rgba','out/captions.mov'], stdin=subprocess.PIPE)
blank = Image.new('RGBA', (W,H), (0,0,0,0))
for f in range(N):
    t = f/FPS; fr = None
    for img,t0,t1,cx,cy in items:
        if not (t0 <= t < t1): continue
        u = t-t0; s = 1-0.5*math.exp(-8.5*u)*math.cos(27*u); rot = 5*math.exp(-7*u)*math.sin(31*u); a = min(1, u/0.05)
        im = img.resize((max(1,int(img.width*s)), max(1,int(img.height*s))), Image.BICUBIC).rotate(rot, Image.BICUBIC, expand=True)
        if a < 1: im.putalpha(im.getchannel('A').point(lambda v: int(v*a)))
        if fr is None: fr = blank.copy()
        fr.alpha_composite(im, (int(cx-im.width/2), int(cy-im.height/2)))
    ff.stdin.write((fr or blank).tobytes())
ff.stdin.close(); ff.wait(); print('captions ok', len(items), 'items', N, 'frames')
