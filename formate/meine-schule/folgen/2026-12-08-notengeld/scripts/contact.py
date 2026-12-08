# python3 scripts/contact.py <ordner> <ausgabe> [spalten]  – Kontaktblatt mit Shot-Nummern
import sys, glob, json
from PIL import Image, ImageDraw, ImageFont
d, outp = sys.argv[1], sys.argv[2]; cols = int(sys.argv[3]) if len(sys.argv) > 3 else 10
fs = sorted(glob.glob(f'{d}/f_*.png')); tw, th = 216, 384; rows = (len(fs) + cols - 1) // cols
sh = Image.new('RGB', (cols * tw, rows * th), (20, 20, 20)); dr = ImageDraw.Draw(sh); f = ImageFont.truetype('/usr/share/fonts/truetype/google-fonts/Poppins-Bold.ttf', 22)
lab = sys.argv[4].split(',') if len(sys.argv) > 4 else [str(i) for i in range(len(fs))]
for i, p in enumerate(fs):
    x, y = (i % cols) * tw, (i // cols) * th; sh.paste(Image.open(p).resize((tw, th)), (x, y)); dr.text((x + 6, y + 4), lab[i], fill=(255, 230, 0), font=f, stroke_width=3, stroke_fill=(0, 0, 0))
sh.save(outp); print(len(fs), sh.size)
