# python3 scripts/sheet.py <ordner> <ausgabe> [spalten] [breite]  – Kontaktblatt aller PNGs mit Dateinamen
import sys, glob, os
from PIL import Image, ImageDraw, ImageFont
d, outp = sys.argv[1], sys.argv[2]; cols = int(sys.argv[3]) if len(sys.argv) > 3 else 4; tw = int(sys.argv[4]) if len(sys.argv) > 4 else 270
fs = sorted(glob.glob(f'{d}/*.png')); th = int(tw * 16 / 9); rows = (len(fs) + cols - 1) // cols
sh = Image.new('RGB', (cols * tw, rows * th), (20, 20, 20)); dr = ImageDraw.Draw(sh); f = ImageFont.truetype('/usr/share/fonts/truetype/google-fonts/Poppins-Bold.ttf', 16)
for i, p in enumerate(fs):
    x, y = (i % cols) * tw, (i // cols) * th; sh.paste(Image.open(p).convert('RGB').resize((tw, th)), (x, y)); dr.text((x + 4, y + th - 22), os.path.basename(p)[:-4], fill=(255, 230, 0), font=f, stroke_width=2, stroke_fill=(0, 0, 0))
sh.save(outp); print(len(fs), sh.size)
