import sys,glob
from PIL import Image,ImageDraw
pre,step,t0=sys.argv[1],float(sys.argv[2]),float(sys.argv[3] if len(sys.argv)>3 else 0)
fs=sorted(glob.glob(pre+'_*.jpg'),key=lambda f:int(f.rsplit('_',1)[1][:-4]))
w,h=180,320; cols=10
for part in range(0,len(fs),30):
  sub=fs[part:part+30]; rows=(len(sub)+cols-1)//cols
  S=Image.new('RGB',(w*cols,(h+16)*rows),'white'); d=ImageDraw.Draw(S)
  for i,f in enumerate(sub):
    x=(i%cols)*w; y=(i//cols)*(h+16); S.paste(Image.open(f).resize((w,h)),(x,y+16)); d.text((x+3,y+2),f'{t0+(part+i)*step:.2f}',fill='black')
  S.save(f'{pre}_sheet{part//30}.jpg',quality=88)
print('ok')
