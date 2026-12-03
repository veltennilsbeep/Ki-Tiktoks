# Untertitel als transparente Ebene out/captions.mov (Poppins Bold, max. 2 Wörter, Pop-Animation)
import json, math, re, subprocess
from PIL import Image, ImageDraw, ImageFont, ImageFilter
W, H, FPS = 1080, 1920, 30; CY = 1400
TL = json.load(open('plan/timeline.json')); DUR = TL['duration']
font = ImageFont.truetype('/usr/share/fonts/truetype/google-fonts/Poppins-Bold.ttf', 100)
YELLOW = (255, 214, 0); KEY = {'SIMON', 'BABYGESICHT', 'MEGAFON', 'BANK', 'IMMER', 'HÜPFEN', 'BAHNHOF', 'PAPA', 'DENKMAL', 'ZAPPELT', 'HEIMLICH', 'SPRING', 'EINFRIEREN', 'SCHLUCKAUF', 'HICKS', 'WORTEN', 'RUNTER'}
words = [w for s in TL['sentences'] for w in s['words']]
chunks = []; i = 0
while i < len(words):
    w = words[i]; clean = lambda x: re.sub(r"[^\wÄÖÜäöüß'-]", '', x['w']).upper()
    take = 1
    if not re.search(r'[.,:!?]$', w['w']) and len(clean(w)) <= 11 and i + 1 < len(words):
        n = words[i + 1]
        if len(clean(w)) + len(clean(n)) <= 14 and n['start'] - w['end'] < 0.25: take = 2
    grp = words[i:i + take]; chunks.append({'text': ' '.join(clean(x) for x in grp), 'start': grp[0]['start'], 'end': grp[-1]['end']}); i += take
for k, c in enumerate(chunks): c['hide'] = min(chunks[k + 1]['start'] if k + 1 < len(chunks) else DUR, c['end'] + 0.35)
def render(text):
    parts = text.split(' '); sp = 26
    ws = [font.getbbox(p)[2] - font.getbbox(p)[0] for p in parts]; tw = sum(ws) + sp * (len(parts) - 1)
    img = Image.new('RGBA', (tw + 80, 200), (0, 0, 0, 0)); sh = Image.new('RGBA', img.size, (0, 0, 0, 0))
    d = ImageDraw.Draw(img); ds = ImageDraw.Draw(sh); x = 40
    for p, w in zip(parts, ws):
        col = YELLOW if p in KEY else (255, 255, 255)
        ds.text((x + 4, 40 + 8), p, font=font, fill=(0, 0, 0, 160), stroke_width=9, stroke_fill=(0, 0, 0, 160))
        d.text((x, 40), p, font=font, fill=col, stroke_width=9, stroke_fill=(0, 0, 0)); x += w + sp
    sh = sh.filter(ImageFilter.GaussianBlur(6)); sh.alpha_composite(img)
    if sh.width > 1000: sh = sh.resize((1000, int(sh.height * 1000 / sh.width)), Image.LANCZOS)   # sehr lange Wörter (z. B. Jahreszahl) einpassen
    return sh
imgs = [render(c['text']) for c in chunks]
# ---- Sprechblasen oben: gold = mit „Simon sagt“ (zählt), weiß = ohne (zählt nicht) ----
SE = TL['sentences']
def wst(i, w):
    for x in SE[i]['words']:
        if re.sub(r'[^a-zäöüß]', '', w.lower()) in re.sub(r'[^a-zäöüß]', '', x['w'].lower()): return x['start']
    raise KeyError(w)
BUB = [(wst(7, 'Simon'), SE[7]['end'] + 0.35, 'SIMON SAGT:\nHÜPFEN!', True), (wst(10, 'Sie'), SE[10]['end'] + 0.25, 'SIE DÜRFEN DIE\nBRAUT KÜSSEN', False),
       (wst(20, 'Simon'), SE[20]['end'] + 0.25, 'SIMON SAGT:\nSPRING!', True), (wst(24, 'Simon'), SE[24]['end'] + 0.35, 'SIMON SAGT:\nEINFRIEREN!', True),
       (wst(32, 'Simon'), SE[32]['end'] + 0.2, 'SIMON SAGT: GIB MIR\nDAS MEGAFON!', True), (SE[34]['start'], SE[34]['end'] + 0.25, 'SIMON SAGT: ALLE AUF\nDER BANK, STEHT AUF!', True),
       (SE[36]['start'], SE[36]['end'] + 0.1, 'SIMON SAGT: SIMON,\nHÄNDE HOCH!', True), (SE[37]['start'], SE[37]['end'] + 0.35, 'HÄNDE\nRUNTER!', False)]
bfont = ImageFont.truetype('/usr/share/fonts/truetype/google-fonts/Poppins-Bold.ttf', 64)
def bubble(text, gold):
    lines = text.split('\n'); ws = [bfont.getbbox(l)[2] for l in lines]; tw = max(ws); lh = 78; pad = 46
    w, h = tw + pad * 2, lh * len(lines) + pad * 2 - 10; im = Image.new('RGBA', (w + 40, h + 90), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    fill = (246, 196, 40, 255) if gold else (255, 255, 255, 255)
    sh = Image.new('RGBA', im.size, (0, 0, 0, 0)); ds = ImageDraw.Draw(sh); ds.rounded_rectangle((26, 30, 26 + w, 30 + h), 44, fill=(0, 0, 0, 120)); sh = sh.filter(ImageFilter.GaussianBlur(8))
    d.rounded_rectangle((20, 20, 20 + w, 20 + h), 44, fill=fill, outline=(20, 20, 20, 255), width=8)
    tx = 20 + w * 0.32; d.polygon([(tx, 20 + h - 6), (tx + 70, 20 + h - 6), (tx - 10, 20 + h + 62)], fill=fill); d.line([(tx, 20 + h - 2), (tx - 10, 20 + h + 62), (tx + 70, 20 + h - 2)], fill=(20, 20, 20, 255), width=8)
    for k, l in enumerate(lines): d.text((20 + w / 2 - ws[k] / 2, 20 + pad - 12 + k * lh), l, font=bfont, fill=(20, 20, 20, 255))
    sh.alpha_composite(im); return sh
bimgs = [bubble(b[2], b[3]) for b in BUB]; BY = 330

p = subprocess.Popen(['ffmpeg', '-y', '-v', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgba', '-s', f'{W}x{H}', '-r', str(FPS), '-i', '-', '-c:v', 'png', 'out/captions.mov'], stdin=subprocess.PIPE)
blank = Image.new('RGBA', (W, H), (0, 0, 0, 0)).tobytes(); nf = int(round(DUR * FPS)); k = 0; cache = {}
for f in range(nf):
    t = f / FPS
    while k < len(chunks) and t >= chunks[k]['hide']: k += 1
    bi = next((j for j, b in enumerate(BUB) if b[0] - 0.03 <= t < b[1]), None)
    if bi is not None:
        u2 = t - BUB[bi][0] + 0.03; s2 = 1 - 0.5 * math.exp(-8.5 * u2) * math.cos(27 * u2); r2 = 4 * math.exp(-7 * u2) * math.sin(31 * u2)
        bim = bimgs[bi]; bb = bim.resize((max(1, int(bim.width * s2)), max(1, int(bim.height * s2))), Image.BICUBIC).rotate(r2, Image.BICUBIC, expand=True)
        layer = Image.new('RGBA', (W, H), (0, 0, 0, 0)); layer.alpha_composite(bb, (W // 2 - bb.width // 2 - 20, BY - bb.height // 2))
    else: layer = None
    if k >= len(chunks) or t < chunks[k]['start'] - 0.02:
        p.stdin.write(layer.tobytes() if layer else blank); continue
    c = chunks[k]; u = t - c['start'] + 0.02
    s = 1 - 0.5 * math.exp(-8.5 * u) * math.cos(27 * u); rot = 5 * math.exp(-7 * u) * math.sin(31 * u); a = min(1, u / 0.05)
    key = (k, round(s, 3), round(rot, 2), round(a, 2))
    if key not in cache:
        im = imgs[k]; im2 = im.resize((max(1, int(im.width * s)), max(1, int(im.height * s))), Image.BICUBIC).rotate(rot, Image.BICUBIC, expand=True)
        if a < 1: im2.putalpha(im2.getchannel('A').point(lambda v: int(v * a)))
        fr = Image.new('RGBA', (W, H), (0, 0, 0, 0)); fr.alpha_composite(im2, (W // 2 - im2.width // 2, CY - im2.height // 2)); cache = {key: fr.tobytes()}
    if layer: fr2 = Image.frombytes('RGBA', (W, H), cache[key]); layer.alpha_composite(fr2); p.stdin.write(layer.tobytes())
    else: p.stdin.write(cache[key])
p.stdin.close(); p.wait(); print(len(chunks), 'Einblendungen,', nf, 'Frames')
json.dump(chunks, open('plan/captions.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
