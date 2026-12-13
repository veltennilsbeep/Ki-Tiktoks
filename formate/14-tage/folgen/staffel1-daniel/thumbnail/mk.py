from PIL import Image, ImageDraw, ImageFont, ImageFilter
import math
S=2; B=Image.open('/tmp/claude-0/thn/base.png').convert('RGBA'); B=B.resize((B.width*S,B.height*S),Image.LANCZOS); Wd,Hd=B.size
PB='/usr/share/fonts/truetype/google-fonts/Poppins-Bold.ttf'; AN='/usr/share/fonts/truetype/google-fonts/ofl/anton/Anton-Regular.ttf'
def F(p,s): return ImageFont.truetype(p,s*S)
def layer(): return Image.new('RGBA',(Wd,Hd),(0,0,0,0))
def shadow(im,l,r=14,off=(6,8),a=170):
    sh=Image.new('RGBA',(Wd,Hd),(0,0,0,0)); m=l.split()[3].filter(ImageFilter.GaussianBlur(r*S)); sh.paste((0,0,0,a),(off[0]*S,off[1]*S),m); im.alpha_composite(sh); im.alpha_composite(l)
def badge(im,t,cx,cy,bg,rot=0,size=70):
    f=F(AN,size); tmp=Image.new('RGBA',(1,1)); d=ImageDraw.Draw(tmp); bb=d.textbbox((0,0),t,font=f); tw,th=bb[2]-bb[0],bb[3]-bb[1]
    pw,ph=tw+56*S,th+40*S; l=Image.new('RGBA',(pw+40*S,ph+40*S),(0,0,0,0)); d=ImageDraw.Draw(l)
    d.rounded_rectangle((20*S,20*S,20*S+pw,20*S+ph),radius=22*S,fill=bg,outline=(255,255,255,255),width=6*S)
    d.text((20*S+pw/2,20*S+ph/2),t,font=f,fill='white',anchor='mm',stroke_width=3*S,stroke_fill=(0,0,0,90))
    l=l.rotate(rot,resample=Image.BICUBIC,expand=True); L=layer(); L.paste(l,(int(cx*S-l.width/2),int(cy*S-l.height/2)),l); shadow(im,L)
def star(d,cx,cy,r,col,pts=4):
    P=[]
    for i in range(pts*2):
        a=math.pi*i/pts-math.pi/2; rr=r if i%2==0 else r*0.32; P.append((cx+rr*math.cos(a),cy+rr*math.sin(a)))
    d.polygon(P,fill=col)
def headline(im,parts,cx,cy,size=92,glowcol=(255,220,90)):
    # parts: list of (text,color)
    f=F(AN,size); tmp=ImageDraw.Draw(Image.new('RGBA',(1,1))); ws=[tmp.textlength(t,font=f) for t,_ in parts]; sp=18*S; tot=sum(ws)+sp*(len(parts)-1)
    L=layer(); d=ImageDraw.Draw(L); x=cx*S-tot/2
    G=layer(); dg=ImageDraw.Draw(G)
    for (t,c),w in zip(parts,ws):
        if c=='glow': dg.text((x,cy*S),t,font=f,fill=glowcol+(255,),anchor='lm')
        d.text((x,cy*S),t,font=f,fill=(255,236,90,255) if c=='glow' else c,anchor='lm',stroke_width=7*S,stroke_fill=(20,18,28,255)); x+=w+sp
    G=G.filter(ImageFilter.GaussianBlur(16*S)); im.alpha_composite(G); im.alpha_composite(G); shadow(im,L,r=10)
    return cx*S-tot/2, cx*S-tot/2+ws[0], cx*S+tot/2
def uhr(im,cx,cy,r):
    L=layer(); d=ImageDraw.Draw(L); cx,cy,r=cx*S,cy*S,r*S
    d.ellipse((cx-r,cy-r,cx+r,cy+r),fill=(255,255,255,255),outline=(20,18,28,255),width=int(r*0.16))
    for i in range(12):
        a=i*math.pi/6; d.line((cx+r*0.72*math.cos(a),cy+r*0.72*math.sin(a),cx+r*0.82*math.cos(a),cy+r*0.82*math.sin(a)),fill=(20,18,28,255),width=int(r*0.06))
    d.line((cx,cy,cx,cy-r*0.55),fill=(20,18,28,255),width=int(r*0.1)); d.line((cx,cy,cx+r*0.42,cy+r*0.1),fill=(224,50,47,255),width=int(r*0.08))
    d.ellipse((cx-r*0.08,cy-r*0.08,cx+r*0.08,cy+r*0.08),fill=(20,18,28,255)); shadow(im,L,r=8)
def pfeil(im,x0,y0,x1,y1,col=(255,236,90,255),w=26):
    L=layer(); d=ImageDraw.Draw(L); x0,y0,x1,y1=x0*S,y0*S,x1*S,y1*S; w*=S
    # leicht gebogener Pfeil
    pts=[]; 
    for i in range(41):
        t=i/40; mx,my=(x0+x1)/2,(y0+y1)/2-90*S; px=(1-t)**2*x0+2*(1-t)*t*mx+t*t*x1; py=(1-t)**2*y0+2*(1-t)*t*my+t*t*y1; pts.append((px,py))
    for k in range(len(pts)-1): d.line((pts[k],pts[k+1]),fill=(20,18,28,255),width=int(w+14*S))
    a=math.atan2(pts[-1][1]-pts[-4][1],pts[-1][0]-pts[-4][0]); hl=70*S
    head=[(x1+20*S*math.cos(a),y1+20*S*math.sin(a)),(x1-hl*math.cos(a-0.55),y1-hl*math.sin(a-0.55)),(x1-hl*math.cos(a+0.55),y1-hl*math.sin(a+0.55))]
    d.polygon([(px+ (8*S)*math.cos(a), py+(8*S)*math.sin(a)) for px,py in head],fill=(20,18,28,255))
    for k in range(len(pts)-4): d.line((pts[k],pts[k+1]),fill=col,width=int(w))
    d.polygon(head,fill=col); shadow(im,L,r=8)
def save(im,n): im.convert('RGB').resize((1280,720),Image.LANCZOS).save('/tmp/claude-0/-home-claude/7bf0aaff-4c90-5437-9f90-675997689d5f/scratchpad/Thumbnail_Text_%s.jpg'%n,quality=93)
RED=(226,44,44,255); GRN=(30,176,74,255)
# A: nur TAG 1 / TAG 14 unten
im=B.copy(); badge(im,'TAG 1',190,670,RED,rot=4); badge(im,'TAG 14',1200,670,GRN,rot=-4); save(im,'A_Tag1_Tag14')
# B: TAG 1 / TAG 14 + Pfeil über die Linie
im=B.copy(); badge(im,'TAG 1',190,670,RED,rot=4); badge(im,'TAG 14',1200,670,GRN,rot=-4); pfeil(im,560,640,830,630); save(im,'B_mit_Pfeil')
# C: Headline GLOW-UP IN 14 TAGEN + Sterne + Uhr
im=B.copy(); x0,x1,xe=headline(im,[('GLOW-UP','glow'),('IN 14 TAGEN',(255,255,255,255))],688,690,96)
L=layer(); d=ImageDraw.Draw(L)
for (dx,dy,r) in [(-40,-70,30),(10,-105,18),(-95,-20,16),(60,-60,12)]: star(d,x0+dx*S+(x1-x0)*0.05,690*S+dy*S,r*S,(255,240,140,255))
shadow(im,L,r=6,a=120); uhr(im,xe/S+60,690,44); save(im,'C_GlowUp_Headline')
# D: Kombi – TAG 1 / TAG 14 oben klein + Headline unten
im=B.copy(); badge(im,'TAG 1',150,70,RED,rot=-3,size=54); badge(im,'TAG 14',1230,70,GRN,rot=3,size=54)
x0,x1,xe=headline(im,[('GLOW-UP','glow'),('IN 14 TAGEN',(255,255,255,255))],688,690,96)
L=layer(); d=ImageDraw.Draw(L)
for (dx,dy,r) in [(-40,-70,30),(10,-105,18),(-95,-20,16),(60,-60,12)]: star(d,x0+dx*S+(x1-x0)*0.05,690*S+dy*S,r*S,(255,240,140,255))
shadow(im,L,r=6,a=120); uhr(im,xe/S+60,690,44); save(im,'D_Kombi')
print('ok')
