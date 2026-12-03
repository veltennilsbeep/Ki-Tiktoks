import sys,glob
from PIL import Image
pre=sys.argv[1]; fs=sorted(glob.glob(pre+'_*.jpg'),key=lambda f:float(f.rsplit('_',1)[1][:-4]))
n=len(fs); cols=min(n,6); rows=(n+cols-1)//cols
W=Image.new('RGB',(300*cols,533*rows))
for i,f in enumerate(fs): W.paste(Image.open(f).resize((300,533)),(300*(i%cols),533*(i//cols)))
W.save(sys.argv[2]); print([f.rsplit('_',1)[1][:-4] for f in fs])
