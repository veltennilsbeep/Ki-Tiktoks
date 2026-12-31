import sys
from PIL import Image
out=sys.argv[1]; fs=sys.argv[2:]
ims=[Image.open(f).resize((540,960)) for f in fs]
s=Image.new('RGB',(540*len(ims),960))
for i,im in enumerate(ims): s.paste(im,(540*i,0))
s.save(out,quality=88)
