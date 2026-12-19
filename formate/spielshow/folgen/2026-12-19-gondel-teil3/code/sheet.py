import sys, glob
from PIL import Image, ImageDraw
d=sys.argv[1]; cols=int(sys.argv[2]) if len(sys.argv)>2 else 8
fs=sorted(glob.glob(d+'/t*.jpg'),key=lambda f:float(f.split('/t')[-1][:-4]))
rows=(len(fs)+cols-1)//cols
c=Image.new('RGB',(270*cols,480*rows))
for i,f in enumerate(fs):
  im=Image.open(f).resize((270,480)); ImageDraw.Draw(im).text((5,5),f.split('/t')[-1][:-4],fill=(255,0,0)); c.paste(im,((i%cols)*270,(i//cols)*480))
c.save(d+'/s.jpg')
