import sys
from PIL import Image, ImageDraw, ImageFont
out, files = sys.argv[1], sys.argv[2:]
ims = [Image.open(f) for f in files]; w, h = ims[0].size; cols = 6; rows = (len(ims) + cols - 1) // cols
c = Image.new('RGB', (cols * w, rows * h), (20, 20, 20)); d = ImageDraw.Draw(c); f = ImageFont.truetype('/usr/share/fonts/truetype/google-fonts/Poppins-Bold.ttf', 16)
for i, (im, fn) in enumerate(zip(ims, files)):
    x, y = (i % cols) * w, (i // cols) * h; c.paste(im, (x, y)); lab = '_'.join(fn.split('_')[-2:])[:-4]; d.text((x + 5, y + 4), lab, fill=(255, 255, 0), font=f, stroke_width=2, stroke_fill=(0, 0, 0))
c.save(out, quality=88)
