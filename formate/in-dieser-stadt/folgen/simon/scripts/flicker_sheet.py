# Differenzbilder (Heatmap) aller Flimmertest-Paare -> out/flicker.png, plus Kennzahl "Flächenrauschen"
import glob, numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter
fs = sorted(glob.glob('out/flick/*_a.png')); tiles = []; font = ImageFont.truetype('/usr/share/fonts/truetype/google-fonts/Poppins-Bold.ttf', 20)
for a in fs:
    A = np.asarray(Image.open(a).convert('L'), np.float32); B = np.asarray(Image.open(a.replace('_a', '_b')).convert('L'), np.float32)
    d = np.abs(A - B)
    # Kanten (normal) rausrechnen: Gradient des Originals
    gx = np.abs(np.diff(A, axis=1, prepend=A[:, :1])); gy = np.abs(np.diff(A, axis=0, prepend=A[:1])); edge = (gx + gy) > 25
    flat = d * (~edge); score = (flat > 30).mean() * 1000
    im = Image.fromarray(np.clip(d * 4, 0, 255).astype(np.uint8)).convert('RGB').resize((216, 384))
    ImageDraw.Draw(im).text((4, 4), f"{int(a.split('/')[-1][:5])/30:.1f}s {score:.1f}", fill=(255, 255, 0), font=font); tiles.append((score, im))
cols = 10; rows = (len(tiles) + cols - 1) // cols; sheet = Image.new('RGB', (cols * 216, rows * 384))
for i, (_, im) in enumerate(tiles): sheet.paste(im, ((i % cols) * 216, (i // cols) * 384))
sheet.save('out/flicker.png'); print('max', max(s for s, _ in tiles), [round(s, 1) for s, _ in tiles])
