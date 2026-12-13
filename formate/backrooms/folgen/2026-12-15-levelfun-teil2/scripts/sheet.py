import sys
from PIL import Image, ImageDraw, ImageFont
out, files = sys.argv[1], sys.argv[2:]
ims = [Image.open(f) for f in files]; w, h = ims[0].size; cols = min(4, len(ims)); rows = (len(ims) + cols - 1) // cols
s = 0.5 if w >= 540 else 1; tw, th = int(w * s), int(h * s)
c = Image.new('RGB', (cols * tw, rows * th), (20, 20, 20)); d = ImageDraw.Draw(c); f = ImageFont.truetype('/usr/share/fonts/truetype/google-fonts/Poppins-Bold.ttf', 16)
for i, (im, fn) in enumerate(zip(ims, files)):
    x, y = (i % cols) * tw, (i // cols) * th; c.paste(im.resize((tw, th)), (x, y)); d.text((x + 4, y + 2), fn.split('_')[-1][:-4], fill=(255, 255, 0), font=f, stroke_width=2, stroke_fill=(0, 0, 0))
c.save(out, quality=88)
