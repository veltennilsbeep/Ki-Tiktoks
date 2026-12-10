import sys
from PIL import Image, ImageDraw
ts=sys.argv[2].split(','); cols=int(sys.argv[3]) if len(sys.argv)>3 else 6
w,h=240,427
ims=[Image.open(f"stills/t_{t.rstrip('0').rstrip('.') if '.' in t else t}.jpg").resize((w,h)) for t in ts]
rows=(len(ims)+cols-1)//cols
sh=Image.new('RGB',(cols*(w+6),rows*(h+6)),'white')
d=ImageDraw.Draw(sh)
for i,im in enumerate(ims):
    x,y=(i%cols)*(w+6),(i//cols)*(h+6); sh.paste(im,(x,y)); d.text((x+4,y+4),ts[i],fill='red')
sh.save(sys.argv[1],quality=85)
