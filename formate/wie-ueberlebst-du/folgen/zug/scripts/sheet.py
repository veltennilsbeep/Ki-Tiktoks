import sys,glob
from PIL import Image,ImageDraw
pre=sys.argv[1]; labels=sys.argv[2].split(','); w=int(sys.argv[3]) if len(sys.argv)>3 else 270
ims=[Image.open(f'{pre}_{i}.jpg') for i in range(len(labels))]
h=int(w*16/9); cols=min(6,len(ims)); rows=(len(ims)+cols-1)//cols
S=Image.new('RGB',(w*cols,(h+18)*rows),'white'); d=ImageDraw.Draw(S)
for i,im in enumerate(ims):
  x=(i%cols)*w; y=(i//cols)*(h+18); S.paste(im.resize((w,h)),(x,y+18)); d.text((x+4,y+3),labels[i],fill='black')
S.save(pre+'_sheet.jpg',quality=90)
