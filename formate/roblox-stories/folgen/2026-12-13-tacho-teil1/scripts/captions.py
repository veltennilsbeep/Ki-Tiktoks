# Untertitel als transparente Ebene out/captions.mov (Poppins Bold, max. 2 Wörter, Pop-Animation)
import json, math, re, subprocess
from PIL import Image, ImageDraw, ImageFont, ImageFilter
W, H, FPS = 1080, 1920, 30; CY = 1400
TL = json.load(open('plan/timeline.json')); DUR = TL['duration']
font = ImageFont.truetype('/usr/share/fonts/truetype/google-fonts/Poppins-Bold.ttf', 100)
YELLOW = (255, 214, 0); KEY = {'SCHLÜSSEL', 'VIERZIGTAUSEND', 'DIAGNOSEGERÄT', 'WAHRHEIT', 'MECHANIKER', 'ALLES', 'LACKIERT', 'ZURÜCKGEDREHT', 'OMA', 'AUTOBAHN', 'MOTORSCHADEN', 'GELACHT', 'GEHALT', 'NEUERÖFFNUNG', 'LÄCHELN', 'ECHTE', 'ZWEIHUNDERTVIERZIGTAUSEND', 'REPORTERIN', 'KOMMENTARE', 'AUFFLIEGEN'}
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
p = subprocess.Popen(['ffmpeg', '-y', '-v', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgba', '-s', f'{W}x{H}', '-r', str(FPS), '-i', '-', '-c:v', 'png', 'out/captions.mov'], stdin=subprocess.PIPE)
blank = Image.new('RGBA', (W, H), (0, 0, 0, 0)).tobytes(); nf = int(round(DUR * FPS)); k = 0; cache = {}
for f in range(nf):
    t = f / FPS
    while k < len(chunks) and t >= chunks[k]['hide']: k += 1
    if k >= len(chunks) or t < chunks[k]['start'] - 0.02: p.stdin.write(blank); continue
    c = chunks[k]; u = t - c['start'] + 0.02
    s = 1 - 0.16 * math.exp(-13 * u) * math.cos(17 * u); rot = 1.0 * math.exp(-11 * u) * math.sin(19 * u); a = min(1, u / 0.07)
    key = (k, round(s, 3), round(rot, 2), round(a, 2))
    if key not in cache:
        im = imgs[k]; im2 = im.resize((max(1, int(im.width * s)), max(1, int(im.height * s))), Image.BICUBIC).rotate(rot, Image.BICUBIC, expand=True)
        if a < 1: im2.putalpha(im2.getchannel('A').point(lambda v: int(v * a)))
        fr = Image.new('RGBA', (W, H), (0, 0, 0, 0)); fr.alpha_composite(im2, (W // 2 - im2.width // 2, CY - im2.height // 2)); cache = {key: fr.tobytes()}
    p.stdin.write(cache[key])
p.stdin.close(); p.wait(); print(len(chunks), 'Einblendungen,', nf, 'Frames')
json.dump(chunks, open('plan/captions.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
