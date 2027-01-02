import sys, os
from PIL import Image, ImageDraw
# python3 hqsheet2.py out.jpg step [von bis]
out, step = sys.argv[1], int(sys.argv[2]); a = int(sys.argv[3]) if len(sys.argv) > 3 else 0; b = int(sys.argv[4]) if len(sys.argv) > 4 else 1473
fr = [f for f in range(a, b, step) if os.path.exists(f'out/frames/f_{f:05d}.png')]
w, h = 180, 320; cols = 10; rows = (len(fr) + cols - 1) // cols
s = Image.new('RGB', (cols * w, max(1, rows) * h), 'white'); d = ImageDraw.Draw(s)
for i, f in enumerate(fr):
    s.paste(Image.open(f'out/frames/f_{f:05d}.png').convert('RGB').resize((w, h)), ((i % cols) * w, (i // cols) * h)); d.text(((i % cols) * w + 3, (i // cols) * h + 3), f'{f/30:.1f}', fill='red')
s.save(out, quality=85); print(len(fr))
