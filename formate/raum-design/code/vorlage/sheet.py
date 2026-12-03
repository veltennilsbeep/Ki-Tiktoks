from PIL import Image;import glob,sys
fs=sorted(glob.glob(sys.argv[1]+'/*.jpg'),key=lambda s:float(s.split('/')[-1][:-4]))
ims=[Image.open(f).resize((360,640)) for f in fs];n=len(ims);c=5;r=(n+c-1)//c
W=Image.new('RGB',(360*c,640*r),'white')
for i,im in enumerate(ims):W.paste(im,((i%c)*360,(i//c)*640))
W.save(sys.argv[1]+'.jpg',quality=85)
