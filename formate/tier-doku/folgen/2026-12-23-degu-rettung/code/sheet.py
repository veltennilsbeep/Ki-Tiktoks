import sys
from PIL import Image, ImageDraw
ts, name = sys.argv[1].split(','), (sys.argv[2] if len(sys.argv) > 2 else 'sheet'); w,h=180,320; cols=8
for part in range(0,len(ts),24):
  sub=ts[part:part+24]; s=Image.new('RGB',(cols*w,((len(sub)+cols-1)//cols)*h),'white'); d=ImageDraw.Draw(s)
  for i,t in enumerate(sub): s.paste(Image.open(f'stills/c_{float(t):g}.jpg').resize((w,h)),((i%cols)*w,(i//cols)*h)); d.text(((i%cols)*w+4,(i//cols)*h+4),t,fill='red')
  s.save(f'stills/{name}_{part//24}.jpg',quality=88)
