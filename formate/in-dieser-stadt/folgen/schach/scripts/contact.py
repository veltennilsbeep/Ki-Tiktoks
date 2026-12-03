# python3 scripts/contact.py <ordner> <ausgabe.png> [spalten]  -> Kontaktblatt mit Zeitstempeln
import sys, glob, os
from PIL import Image, ImageDraw, ImageFont
d, out = sys.argv[1], sys.argv[2]; cols = int(sys.argv[3]) if len(sys.argv) > 3 else 6
fs = sorted(glob.glob(d + '/*.png')); ims = [Image.open(f) for f in fs]
w, h = 270, 480; rows = (len(ims) + cols - 1) // cols
sheet = Image.new('RGB', (cols * w, rows * h), (20, 20, 20)); dr = ImageDraw.Draw(sheet)
font = ImageFont.truetype('/usr/share/fonts/truetype/google-fonts/Poppins-Bold.ttf', 22)
for i, (f, im) in enumerate(zip(fs, ims)):
    x, y = (i % cols) * w, (i // cols) * h; sheet.paste(im.resize((w, h)), (x, y))
    n = int(os.path.basename(f).split('_')[-1].split('.')[0]); dr.text((x + 6, y + 4), f'{n/30:.1f}s', fill=(255, 255, 0), font=font, stroke_width=2, stroke_fill=(0, 0, 0))
sheet.save(out); print(out, len(ims))
