import sys
from PIL import Image, ImageDraw
part, ts = sys.argv[1], sys.argv[2].split(','); w,h=270,480; cols=min(8,len(ts))
s=Image.new('RGB',(cols*w,((len(ts)+cols-1)//cols)*h),'white'); d=ImageDraw.Draw(s)
for i,t in enumerate(ts): im=Image.open(f'stills/{part}_{float(t):g}.jpg').resize((w,h)); s.paste(im,((i%cols)*w,(i//cols)*h)); d.text(((i%cols)*w+4,(i//cols)*h+4),t,fill='red')
s.save(f'stills/{part}_sheet.jpg',quality=88)
