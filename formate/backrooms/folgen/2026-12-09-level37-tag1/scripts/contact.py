"""Kontaktblatt aus Render-Frames + Overlay: python3 scripts/contact.py out.jpg from to step"""
import sys, os
from PIL import Image, ImageDraw, ImageFont
out, a, b, st = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), int(sys.argv[4])
ims = []
for n in range(a, b, st):
    f = f'{os.environ.get('FR','out/frames')}/{n:05d}.jpg'
    if not os.path.exists(f): continue
    im = Image.open(f).convert('RGBA'); c = f'out/cap/{n:05d}.png'
    if os.path.exists(c): im.alpha_composite(Image.open(c))
    ims.append((n, im.convert('RGB').resize((216, 384))))
cols = 8; rows = (len(ims) + cols - 1) // cols; S = Image.new('RGB', (cols * 216, rows * 384)); d = ImageDraw.Draw(S)
f = ImageFont.truetype('/usr/share/fonts/truetype/google-fonts/Poppins-Bold.ttf', 18)
for i, (n, im) in enumerate(ims): x, y = (i % cols) * 216, (i // cols) * 384; S.paste(im, (x, y)); d.text((x + 4, y + 2), f'{n / 30:.1f}', fill=(255, 255, 0), font=f, stroke_width=2, stroke_fill=(0, 0, 0))
S.save(out, quality=85)
