import sys, os
from PIL import Image, ImageDraw
name, step, a, b = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), int(sys.argv[4])
fs = [f for f in range(a, b, step) if os.path.exists(f'out/frames/f_{f:05d}.png')]
w, h = 270, 480; cols = 8; rows = (len(fs) + cols - 1) // cols
sh = Image.new('RGB', (cols * (w + 4), rows * (h + 4)), 'white'); d = ImageDraw.Draw(sh)
for i, f in enumerate(fs):
  im = Image.open(f'out/frames/f_{f:05d}.png').convert('RGB').resize((w, h)); x, y = (i % cols) * (w + 4), (i // cols) * (h + 4); sh.paste(im, (x, y)); d.text((x + 4, y + 4), f'{f/30:.1f}', fill='red')
sh.save(f'stills/{name}.jpg', quality=85); print(len(fs))
