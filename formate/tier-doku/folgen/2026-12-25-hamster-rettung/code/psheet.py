import sys
from PIL import Image, ImageDraw
fr=[int(x) for x in sys.argv[1].split(',')]; name=sys.argv[2]; w,h=180,320; cols=10
for part in range(0,len(fr),30):
  sub=fr[part:part+30]; s=Image.new('RGB',(cols*w,((len(sub)+cols-1)//cols)*h)); d=ImageDraw.Draw(s)
  for i,f in enumerate(sub): s.paste(Image.open(f'prev/f_{f:05d}.jpg').resize((w,h)),((i%cols)*w,(i//cols)*h)); d.text(((i%cols)*w+3,(i//cols)*h+3),f'{f/30:.1f}',fill='red')
  s.save(f'stills/{name}_{part//30}.jpg',quality=86)
