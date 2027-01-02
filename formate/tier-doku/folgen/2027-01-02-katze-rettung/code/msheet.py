import sys
from PIL import Image, ImageDraw
# python3 msheet.py out.jpg t1,t2,... [w]
out, ts = sys.argv[1], sys.argv[2].split(','); w = int(sys.argv[3]) if len(sys.argv) > 3 else 270; h = w * 16 // 9
cols = min(8, len(ts)); rows = (len(ts) + cols - 1) // cols
sh = Image.new('RGB', (cols * (w + 4), rows * (h + 4)), 'white'); d = ImageDraw.Draw(sh)
for i, t in enumerate(ts):
  k = str(float(t)); k = k[:-2] if k.endswith('.0') else k
  try: im = Image.open(f"stills/c_{k}.jpg").resize((w, h))
  except Exception: im = Image.new('RGB', (w, h), 'red')
  x, y = (i % cols) * (w + 4), (i // cols) * (h + 4); sh.paste(im, (x, y)); d.text((x + 4, y + 4), t, fill='red')
sh.save(out, quality=88)
