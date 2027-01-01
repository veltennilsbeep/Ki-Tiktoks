import sys
from PIL import Image, ImageDraw
name=sys.argv[1]; ts=[float(x) for x in sys.argv[2].split(',')]
w,h=180,320
for part in range(0,len(ts),24):
  sub=ts[part:part+24]; cols=8; rows=(len(sub)+cols-1)//cols
  sh=Image.new('RGB',(cols*(w+4),rows*(h+4)),'white'); d=ImageDraw.Draw(sh)
  for i,t in enumerate(sub):
    f=min(1524,round(t*30)); im=Image.open(f"prev/f_{f:05d}.jpg").resize((w,h)); x,y=(i%cols)*(w+4),(i//cols)*(h+4); sh.paste(im,(x,y)); d.text((x+4,y+4),f"{t}",fill='red')
  sh.save(f'stills/{name}_{part//24}.jpg',quality=88)
