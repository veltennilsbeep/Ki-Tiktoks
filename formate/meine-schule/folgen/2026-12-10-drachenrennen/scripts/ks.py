# python3 scripts/ks.py <ordner> <shots.json> <prefix> [nur=idx,idx]  – Kontaktblätter mit Shot-Nummer:Satz.Index
import json, glob, sys
from PIL import Image, ImageDraw, ImageFont
d, sj, pre = sys.argv[1], sys.argv[2], sys.argv[3]; I = json.load(open(sj)); fs = sorted(glob.glob(f'{d}/f_*.png'))
frames = [int(f.split('_')[-1][:5]) for f in fs]
def shot_of(fr):
    t = fr / 30
    for i, s in enumerate(I):
        if s[0] <= t < s[1]: return i
    return len(I) - 1
f = ImageFont.truetype('/usr/share/fonts/truetype/google-fonts/Poppins-Bold.ttf', 20)
per = 32
for part in range((len(fs) + per - 1) // per):
    sub = list(range(part * per, min(len(fs), (part + 1) * per))); cols = 8; rows = (len(sub) + cols - 1) // cols; tw, th = 216, 384
    sh = Image.new('RGB', (cols * tw, rows * th)); dr = ImageDraw.Draw(sh)
    for j, i in enumerate(sub):
        x, y = (j % cols) * tw, (j // cols) * th; sh.paste(Image.open(fs[i]).resize((tw, th)), (x, y)); si = shot_of(frames[i])
        dr.text((x + 5, y + 3), f"{si}:{I[si][2]}.{I[si][3]}", fill=(255, 230, 0), font=f, stroke_width=3, stroke_fill=(0, 0, 0))
    sh.save(f'{pre}{part}.png'); print(f'{pre}{part}.png')
