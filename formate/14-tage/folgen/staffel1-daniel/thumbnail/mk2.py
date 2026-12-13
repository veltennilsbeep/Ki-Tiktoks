import math, sys
sys.argv=['x']; exec(open('/tmp/claude-0/thn/mk.py').read().split('RED=(')[0])
from PIL import ImageChops
def grad(w,h,c1,c2):
    g=Image.new('RGBA',(w,h)); d=ImageDraw.Draw(g)
    for y in range(h):
        t=y/max(1,h-1); d.line((0,y,w,y),fill=tuple(int(c1[i]+(c2[i]-c1[i])*t) for i in range(3))+(255,))
    return g
def badge2(im,t,cx,cy,c1,c2,rot=0,size=110,style='box'):
    f=F(AN,size); d0=ImageDraw.Draw(Image.new('RGBA',(1,1))); bb=d0.textbbox((0,0),t,font=f); tw,th=bb[2]-bb[0],bb[3]-bb[1]
    pad=34*S; pw,ph=int(tw+2*pad+20*S),int(th+2*pad*0.85); M_=30*S; l=Image.new('RGBA',(pw+2*M_,ph+2*M_+14*S),(0,0,0,0)); d=ImageDraw.Draw(l)
    if style=='box':
        d.rounded_rectangle((M_,M_+12*S,M_+pw,M_+ph+12*S),radius=28*S,fill=tuple(int(v*0.55) for v in c2)+(255,))   # 3D-Unterkante
        mask=Image.new('L',l.size,0); ImageDraw.Draw(mask).rounded_rectangle((M_,M_,M_+pw,M_+ph),radius=28*S,fill=255)
        gg=grad(l.width,l.height,c1,c2); l.paste(gg,(0,0),mask)
        hl=Image.new('L',l.size,0); ImageDraw.Draw(hl).rounded_rectangle((M_+8*S,M_+6*S,M_+pw-8*S,M_+ph*0.45),radius=22*S,fill=70); l.paste((255,255,255,255),(0,0),ImageChops.multiply(hl,mask))
        d=ImageDraw.Draw(l); d.rounded_rectangle((M_,M_,M_+pw,M_+ph),radius=28*S,outline=(255,255,255,255),width=8*S)
        d.text((M_+pw/2,M_+ph/2+4*S),t,font=f,fill='white',anchor='mm',stroke_width=5*S,stroke_fill=tuple(int(v*0.45) for v in c2)+(255,))
    else:   # nur Schrift, dicke Kontur
        d.text((M_+pw/2,M_+ph/2+10*S),t,font=f,fill=(20,18,28,255),anchor='mm',stroke_width=16*S,stroke_fill=(20,18,28,255))
        d.text((M_+pw/2,M_+ph/2),t,font=f,fill=c1+(255,),anchor='mm',stroke_width=12*S,stroke_fill=(255,255,255,255))
    l=l.rotate(rot,resample=Image.BICUBIC,expand=True); L=layer(); L.paste(l,(int(cx*S-l.width/2),int(cy*S-l.height/2)),l); shadow(im,L,r=16,off=(0,10),a=190)
def kurve(x0,y0,x1,y1,bend=110,n=60):
    mx,my=(x0+x1)/2,(y0+y1)/2-bend; return [((1-t)**2*x0+2*(1-t)*t*mx+t*t*x1,(1-t)**2*y0+2*(1-t)*t*my+t*t*y1) for t in [i/n for i in range(n+1)]]
def pfeil2(im,pts,cols,w=34,head=95,outline=12,sketch=False):
    P=[(x*S,y*S) for x,y in pts]; w*=S; head*=S; o=outline*S
    a=math.atan2(P[-1][1]-P[-6][1],P[-1][0]-P[-6][0]); tip=P[-1]; base=(tip[0]-head*0.8*math.cos(a),tip[1]-head*0.8*math.sin(a))
    H=[(tip[0]+o*0.4*math.cos(a),tip[1]+o*0.4*math.sin(a)),(base[0]+head*0.62*math.cos(a+math.pi/2),base[1]+head*0.62*math.sin(a+math.pi/2)),(base[0]+head*0.62*math.cos(a-math.pi/2),base[1]+head*0.62*math.sin(a-math.pi/2))]
    body=[p for p in P if math.hypot(p[0]-tip[0],p[1]-tip[1])>head*0.7]
    def draw(d,col,ww,hh,extra=0):
        for k in range(len(body)-1): d.line((body[k],body[k+1]),fill=col,width=int(ww))
        for p in body[::3]: d.ellipse((p[0]-ww/2,p[1]-ww/2,p[0]+ww/2,p[1]+ww/2),fill=col)
        c=(sum(x for x,_ in hh)/3,sum(y for _,y in hh)/3); d.polygon([(c[0]+(x-c[0])*(1+extra),c[1]+(y-c[1])*(1+extra)) for x,y in hh],fill=col)
    L=layer(); d=ImageDraw.Draw(L); draw(d,(20,18,28,255),w+2*o,H,0.28)
    C=layer(); dc=ImageDraw.Draw(C); draw(dc,(255,255,255,255),w,H)
    if len(cols)==2:   # Verlauf entlang x
        x0=min(p[0] for p in P); x1=max(p[0] for p in P); gr=Image.new('RGBA',(Wd,Hd))
        dg=ImageDraw.Draw(gr)
        for x in range(int(x0)-10,int(x1)+10): t=min(1,max(0,(x-x0)/(x1-x0))); dg.line((x,0,x,Hd),fill=tuple(int(cols[0][i]+(cols[1][i]-cols[0][i])*t) for i in range(3))+(255,))
        C=Image.composite(gr,Image.new('RGBA',(Wd,Hd),(0,0,0,0)),C.split()[3])
    else: C=Image.composite(Image.new('RGBA',(Wd,Hd),cols[0]+(255,)),Image.new('RGBA',(Wd,Hd),(0,0,0,0)),C.split()[3])
    L.alpha_composite(C)
    # Glanz
    G=layer(); dg=ImageDraw.Draw(G); hb=[(x,y-w*0.18) for x,y in body]
    for k in range(len(hb)-1): dg.line((hb[k],hb[k+1]),fill=(255,255,255,90),width=int(w*0.25))
    L.alpha_composite(G); shadow(im,L,r=12,off=(0,8),a=170)
def kreis(im,cx,cy,r):
    L=layer(); d=ImageDraw.Draw(L); cx,cy,r=cx*S,cy*S,r*S
    d.ellipse((cx-r-8*S,cy-r-8*S,cx+r+8*S,cy+r+8*S),fill=(20,18,28,255)); d.ellipse((cx-r,cy-r,cx+r,cy+r),fill=(255,214,40,255)); d.ellipse((cx-r*0.86,cy-r*0.86,cx+r*0.86,cy+r*0.86),outline=(255,255,255,140),width=4*S)
    d.polygon([(cx-r*0.32,cy-r*0.48),(cx+r*0.5,cy),(cx-r*0.32,cy+r*0.48)],fill=(20,18,28,255)); shadow(im,L,r=12,off=(0,8))
def save2(im,n): im.convert('RGB').resize((1280,720),Image.LANCZOS).save('/tmp/claude-0/-home-claude/7bf0aaff-4c90-5437-9f90-675997689d5f/scratchpad/Thumbnail_%s.jpg'%n,quality=94)
R1,R2=(255,92,80),(198,24,30); G1,G2=(90,220,110),(20,150,60)
def schilder(im,size=118,style='box',y=655):
    badge2(im,'TAG 1',205,y,R1 if style=='box' else (255,70,60),R2,rot=4,size=size,style=style); badge2(im,'TAG 14',1170,y,G1 if style=='box' else (60,220,90),G2,rot=-4,size=size,style=style)
im=B.copy(); schilder(im); save2(im,'1_gross_ohne_Pfeil')
im=B.copy(); schilder(im); pfeil2(im,kurve(470,610,905,600,130),[(255,226,60)]); save2(im,'2_gelber_Pfeil')
im=B.copy(); schilder(im); pfeil2(im,kurve(470,610,905,600,130),[(255,80,70),(60,220,90)]); save2(im,'3_Pfeil_rot_gruen')
im=B.copy(); schilder(im); pfeil2(im,kurve(520,560,860,520,60),[(255,255,255)],w=30,head=88); save2(im,'4_weisser_Pfeil')
im=B.copy(); schilder(im); kreis(im,688,600,64); save2(im,'5_Pfeil_im_Kreis')
im=B.copy(); schilder(im,size=130,style='text',y=650); pfeil2(im,kurve(470,610,905,600,130),[(255,226,60)]); save2(im,'6_nur_Schrift_mit_Pfeil')
print('ok')
