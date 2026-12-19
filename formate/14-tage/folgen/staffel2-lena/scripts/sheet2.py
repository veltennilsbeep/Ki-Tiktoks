import sys, glob
from PIL import Image, ImageDraw
d, out, a, b = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4])
fs = sorted(glob.glob(d + '/*.png'))[a:b]; ims = [Image.open(f).resize((360, 640)) for f in fs]
cols = 5; rows = (len(ims) + cols - 1) // cols; S = Image.new('RGB', (360 * cols, 640 * rows), 'black'); dr = ImageDraw.Draw(S)
for i, (f, im) in enumerate(zip(fs, ims)): S.paste(im, ((i % cols) * 360, (i // cols) * 640)); dr.text(((i % cols) * 360 + 6, (i // cols) * 640 + 6), f.split('/')[-1][:12], fill='yellow')
S.save(out)
