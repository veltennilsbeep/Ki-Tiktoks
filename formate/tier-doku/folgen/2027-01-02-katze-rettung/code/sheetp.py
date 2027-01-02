import sys, os
from PIL import Image, ImageDraw
a,b,st,name=int(sys.argv[1]),int(sys.argv[2]),int(sys.argv[3]),sys.argv[4]
fr=list(range(a,b,st)); w,h=180,320; cols=12
sh=Image.new('RGB',(cols*w,((len(fr)+cols-1)//cols)*h),'white'); d=ImageDraw.Draw(sh)
for i,f in enumerate(fr):
    p=f'prev/f_{f:05d}.jpg'
    if not os.path.exists(p): continue
    sh.paste(Image.open(p).resize((w,h)),((i%cols)*w,(i//cols)*h)); d.text(((i%cols)*w+3,(i//cols)*h+3),f'{f} {f/30:.1f}',fill='red')
sh.save(f'stills/{name}.jpg',quality=85)
