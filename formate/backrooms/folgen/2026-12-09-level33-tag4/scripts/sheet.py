import sys
from PIL import Image, ImageDraw, ImageFont
out, files = sys.argv[1], sys.argv[2:]
ims = [Image.open(f) for f in files]; w, h = ims[0].size; cols = min(5, len(ims)); rows = (len(ims) + cols - 1) // cols
s = 270 / w; tw, th = int(w * s), int(h * s)
c = Image.new('RGB', (cols * tw, rows * th), (20, 20, 20)); d = ImageDraw.Draw(c)
try: f = ImageFont.truetype('/usr/share/fonts/truetype/google-fonts/Poppins-Bold.ttf', 16)
except Exception: f = ImageFont.load_default()
for i, (im, fn) in enumerate(zip(ims, files)):
    x, y = (i % cols) * tw, (i // cols) * th; c.paste(im.resize((tw, th)), (x, y)); d.text((x + 6, y + 4), fn.split('_')[-1][:-4], fill=(255, 255, 0), font=f, stroke_width=2, stroke_fill=(0, 0, 0))
c.save(out, quality=88)
