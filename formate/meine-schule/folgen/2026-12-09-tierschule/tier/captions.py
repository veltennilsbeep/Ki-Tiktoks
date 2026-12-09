# Untertitel als transparente Ebene captions.mov (Poppins Bold, 1 Wort, Pop-Animation) – Stil wie „In dieser Stadt“
import json, math, re, subprocess
from PIL import Image, ImageDraw, ImageFont, ImageFilter
W, H, FPS = 1080, 1920, 30; CY = 1400
TL = json.load(open('plan/timeline.json')); DUR = TL['duration']
font = ImageFont.truetype('/usr/share/fonts/truetype/google-fonts/Poppins-Bold.ttf', 100)
YELLOW = (255, 214, 0); KEY = {'TIERE', 'POKAL', 'GEKLAUT', 'WASCHBÄR', 'MASKE', 'HUGO', 'FAULTIER', 'VORMITTAG', 'WAND', 'ZEIT', 'EULE', 'DIEB', 'FLIEGT', 'ERMITTELN', 'EINS', 'ZWEI', 'DREI', 'ELSA', 'ELSTER', 'GLÄNZT', 'SPIND', 'LÖFFEL', 'SCHLÜSSEL', 'BRILLE', 'SCHWER', 'MORITZ', 'MAULWURF', 'LOCH', 'MENSA', 'PUDDING', 'CLEO', 'CHAMÄLEON', 'KLASSENSPRECHERIN', 'KEINER', "WAR'S", 'KOMMENTARE', 'VITRINE', 'STARRT', 'TAPETE', 'GEWONNEN', 'HALTEN', 'SCHULFOTO', 'DANKE'}
# Ian 01.12.: genau ein Wort pro Einblendung, jedes Wort bleibt bis zum nächsten stehen
words = [w for s in TL['sentences'] for w in s['words']]
clean = lambda x: re.sub(r"[^\wÄÖÜäöüß'-]", '', x['w']).upper()
chunks = [{'text': clean(w), 'start': w['start'], 'end': w['end']} for w in words]
for k, c in enumerate(chunks): c['hide'] = chunks[k + 1]['start'] if k + 1 < len(chunks) else min(DUR, c['end'] + 0.6)
def render(text):
    parts = text.split(' '); sp = 26
    ws = [font.getbbox(p)[2] - font.getbbox(p)[0] for p in parts]; tw = sum(ws) + sp * (len(parts) - 1)
    img = Image.new('RGBA', (tw + 80, 200), (0, 0, 0, 0)); sh = Image.new('RGBA', img.size, (0, 0, 0, 0))
    d = ImageDraw.Draw(img); ds = ImageDraw.Draw(sh); x = 40
    for p, w in zip(parts, ws):
        col = YELLOW if p in KEY else (255, 255, 255)
        ds.text((x + 4, 48), p, font=font, fill=(0, 0, 0, 160), stroke_width=9, stroke_fill=(0, 0, 0, 160))
        d.text((x, 40), p, font=font, fill=col, stroke_width=9, stroke_fill=(0, 0, 0)); x += w + sp
    sh = sh.filter(ImageFilter.GaussianBlur(6)); sh.alpha_composite(img)
    if sh.width > 1000: sh = sh.resize((1000, int(sh.height * 1000 / sh.width)), Image.LANCZOS)
    return sh
imgs = [render(c['text']) for c in chunks]
tfont = ImageFont.truetype('/usr/share/fonts/truetype/google-fonts/Poppins-Bold.ttf', 92)
def title_img():
    im = Image.new('RGBA', (W, 420), (0, 0, 0, 0)); d = ImageDraw.Draw(im); sh = Image.new('RGBA', im.size, (0, 0, 0, 0)); ds = ImageDraw.Draw(sh)
    for txt, y, col in [('MEINE SCHULE LIEGT', 60, (255, 255, 255)), ('TIERSCHULE', 190, YELLOW)]:
        w = tfont.getbbox(txt)[2]; x = (W - w) // 2
        ds.text((x + 5, y + 8), txt, font=tfont, fill=(0, 0, 0, 160), stroke_width=10, stroke_fill=(0, 0, 0, 160)); d.text((x, y), txt, font=tfont, fill=col, stroke_width=10, stroke_fill=(0, 0, 0))
    sh = sh.filter(ImageFilter.GaussianBlur(6)); sh.alpha_composite(im); return sh
TITLE = title_img(); T_END = 0.0   # kein Titel-Schriftzug (Ian 02.12.)
p = subprocess.Popen(['ffmpeg', '-y', '-v', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgba', '-s', f'{W}x{H}', '-r', str(FPS), '-i', '-', '-c:v', 'png', 'captions.mov'], stdin=subprocess.PIPE)
blank = Image.new('RGBA', (W, H), (0, 0, 0, 0)).tobytes(); nf = int(round(DUR * FPS)); k = 0; cache = {}
for f in range(nf):
    t = f / FPS
    while k < len(chunks) and t >= chunks[k]['hide']: k += 1
    tA = 0 if t > T_END else min(1, t / 0.15, (T_END - t) / 0.25)
    if k >= len(chunks) or t < chunks[k]['start'] - 0.02:
        if tA > 0: fr = Image.new('RGBA', (W, H), (0, 0, 0, 0)); ti = TITLE.copy(); ti.putalpha(ti.getchannel('A').point(lambda v: int(v * tA))); fr.alpha_composite(ti, (0, 230)); p.stdin.write(fr.tobytes())
        else: p.stdin.write(blank)
        continue
    c = chunks[k]; u = t - c['start'] + 0.02
    # Nils 09.12.: Plop deutlich subtiler – startet bei 84 %, federt sanft mit ~1,5 % Überschwinger auf 100 %, kaum Wackeln (< 0,6°), weiches Einblenden
    s = 1 - 0.16 * math.exp(-13 * u) * math.cos(17 * u); rot = 1.0 * math.exp(-11 * u) * math.sin(19 * u); a = min(1, u / 0.07)
    key = (k, round(s, 3), round(rot, 2), round(a, 2))
    if key not in cache:
        im = imgs[k]; im2 = im.resize((max(1, int(im.width * s)), max(1, int(im.height * s))), Image.BICUBIC).rotate(rot, Image.BICUBIC, expand=True)
        if a < 1: im2.putalpha(im2.getchannel('A').point(lambda v: int(v * a)))
        fr = Image.new('RGBA', (W, H), (0, 0, 0, 0)); fr.alpha_composite(im2, (W // 2 - im2.width // 2, CY - im2.height // 2)); cache = {key: fr}
    if tA > 0: fr = cache[key].copy(); ti = TITLE.copy(); ti.putalpha(ti.getchannel('A').point(lambda v: int(v * tA))); fr.alpha_composite(ti, (0, 230)); p.stdin.write(fr.tobytes()); continue
    p.stdin.write(cache[key].tobytes())
p.stdin.close(); p.wait(); print(len(chunks), 'Einblendungen,', nf, 'Frames')
