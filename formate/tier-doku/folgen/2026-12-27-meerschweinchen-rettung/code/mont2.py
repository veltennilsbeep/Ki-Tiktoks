import sys
from PIL import Image
out=sys.argv[1]; fs=sys.argv[2:]
ims=[Image.open(f).resize((360,640)) for f in fs]
s=Image.new('RGB',(360*len(ims),640));[s.paste(im,(i*360,0)) for i,im in enumerate(ims)];s.save(out)
