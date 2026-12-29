import sys, glob
from PIL import Image
d, out = sys.argv[1], sys.argv[2]; fs = sorted(glob.glob(d + '/*.png')); w, h = 270, 480; cols = 5; rows = (len(fs) + cols - 1) // cols
S = Image.new('RGB', (cols * w, rows * h), 'white')
for i, f in enumerate(fs): S.paste(Image.open(f).resize((w, h)), ((i % cols) * w, (i // cols) * h))
S.save(out)
