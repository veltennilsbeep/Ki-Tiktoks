import sys,glob
from PIL import Image,ImageDraw
pre,step,t0=sys.argv[1],float(sys.argv[2]),float(sys.argv[3] if len(sys.argv)>3 else 0)
fs=sorted(glob.glob(pre+'_*.jpg'),key=lambda f:int(f.rsplit('_',1)[1][:-4]))
w,h=150,267; cols=15
for part in range(0,len(fs),45):
  sub=fs[part:part+45]; rows=(len(sub)+cols-1)//cols
  S=Image.new('RGB',(w*cols,(h+14)*rows),'white'); d=ImageDraw.Draw(S)
  for i,f in enumerate(sub):
    x=(i%cols)*w; y=(i//cols)*(h+14); S.paste(Image.open(f).resize((w,h)),(x,y+14)); d.text((x+3,y+1),f'{t0+(part+i)*step:.1f}',fill='black')
  S.save(f'{pre}_sheet{part//45}.jpg',quality=88)
