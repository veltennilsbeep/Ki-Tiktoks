import sys,os
from PIL import Image, ImageDraw
a,b,st,name=int(sys.argv[1]),int(sys.argv[2]),int(sys.argv[3]),sys.argv[4]
fs=[f for f in range(a,b,st) if os.path.exists(f'prev/f_{f:05d}.jpg')]
w,h=180,320; cols=10; rows=(len(fs)+cols-1)//cols
sh=Image.new('RGB',(cols*w,rows*h),'white'); d=ImageDraw.Draw(sh)
for i,f in enumerate(fs):
  im=Image.open(f'prev/f_{f:05d}.jpg').resize((w,h)); x,y=(i%cols)*w,(i//cols)*h; sh.paste(im,(x,y)); d.text((x+4,y+4),f'{f/30:.1f}',fill='red')
sh.save(f'stills/{name}.jpg',quality=85); print(len(fs))
