# python3 psheet.py <name> <step> [from] [to] -> stills/<name>_N.jpg aus prev/ (24 pro Blatt)
import sys, os
from PIL import Image, ImageDraw
name, step = sys.argv[1], int(sys.argv[2]); a = int(sys.argv[3]) if len(sys.argv) > 3 else 0; b = int(sys.argv[4]) if len(sys.argv) > 4 else 99999
fs = [f for f in range(a, b, step) if os.path.exists(f'prev/f_{f:05d}.jpg')]
w, h = 180, 320; os.makedirs('stills', exist_ok=True)
for part in range(0, len(fs), 24):
  sub = fs[part:part + 24]; cols = 8; rows = (len(sub) + cols - 1) // cols
  sh = Image.new('RGB', (cols * (w + 4), rows * (h + 4)), 'white'); d = ImageDraw.Draw(sh)
  for i, f in enumerate(sub):
    im = Image.open(f'prev/f_{f:05d}.jpg').resize((w, h)); x, y = (i % cols) * (w + 4), (i // cols) * (h + 4); sh.paste(im, (x, y)); d.text((x + 4, y + 4), f'{f/30:.1f}', fill='red')
  sh.save(f'stills/{name}_{part // 24}.jpg', quality=88)
print(len(fs))
