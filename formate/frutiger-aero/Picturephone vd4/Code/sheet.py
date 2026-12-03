import sys, glob
from PIL import Image
d = sys.argv[1]; out = sys.argv[2]; fs = sorted(glob.glob(d + '/*.jpg'))
w, h = 270, 480; cols = min(len(fs), 6); rows = (len(fs) + cols - 1) // cols
S = Image.new('RGB', (cols * w, rows * h), 'black')
for i, f in enumerate(fs): S.paste(Image.open(f).resize((w, h)), ((i % cols) * w, (i // cols) * h))
S.save(out, quality=88)
