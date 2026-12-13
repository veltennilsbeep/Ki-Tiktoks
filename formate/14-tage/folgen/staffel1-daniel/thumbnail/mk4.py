import math, sys
exec(open('/tmp/claude-0/thn/mk2.py').read().split("im=B.copy(); schilder(im); save2")[0])
# schärfere Schilder: dunkler Außenrand um den weißen Rand, kräftigere Textkontur
def badge3(im,t,cx,cy,c1,c2,rot=0,size=118):
    f=F(AN,size); d0=ImageDraw.Draw(Image.new('RGBA',(1,1))); bb=d0.textbbox((0,0),t,font=f); tw,th=bb[2]-bb[0],bb[3]-bb[1]
    pad=34*S; pw,ph=int(tw+2*pad+20*S),int(th+2*pad*0.85); M_=34*S; l=Image.new('RGBA',(pw+2*M_,ph+2*M_+14*S),(0,0,0,0)); d=ImageDraw.Draw(l)
    d.rounded_rectangle((M_-3*S,M_-3*S,M_+pw+3*S,M_+ph+15*S),radius=31*S,fill=(18,16,24,150))
    d.rounded_rectangle((M_,M_+12*S,M_+pw,M_+ph+12*S),radius=28*S,fill=tuple(int(v*0.5) for v in c2)+(255,))
    mask=Image.new('L',l.size,0); ImageDraw.Draw(mask).rounded_rectangle((M_,M_,M_+pw,M_+ph),radius=28*S,fill=255)
    l.paste(grad(l.width,l.height,c1,c2),(0,0),mask)
    hl=Image.new('L',l.size,0); ImageDraw.Draw(hl).rounded_rectangle((M_+10*S,M_+8*S,M_+pw-10*S,M_+ph*0.42),radius=20*S,fill=60); l.paste((255,255,255,255),(0,0),ImageChops.multiply(hl,mask))
    d=ImageDraw.Draw(l); d.rounded_rectangle((M_,M_,M_+pw,M_+ph),radius=28*S,outline=(255,255,255,255),width=8*S)
    d.text((M_+pw/2,M_+ph/2+7*S),t,font=f,fill=(18,16,24,160),anchor='mm')
    d.text((M_+pw/2,M_+ph/2+3*S),t,font=f,fill='white',anchor='mm',stroke_width=6*S,stroke_fill=tuple(int(v*0.42) for v in c2)+(255,))
    l=l.rotate(rot,resample=Image.BICUBIC,expand=True); L=layer(); L.paste(l,(int(cx*S-l.width/2),int(cy*S-l.height/2)),l); shadow(im,L,r=16,off=(0,10),a=190)
# sauberer Pfeil: eine geschlossene Form (spitz zulaufender Schaft + Kopf), 4-fach gezeichnet und heruntergerechnet
def pfeil3(im,x0,y0,x1,y1,bend=80,w0=14,w1=30,head_w=88,head_l=78,col=(255,255,255)):
    Q=4; K=S*Q; big=Image.new('RGBA',(Wd*Q,Hd*Q),(0,0,0,0)); d=ImageDraw.Draw(big)
    mx,my=(x0+x1)/2,(y0+y1)/2-bend
    def P(t): return ((1-t)**2*x0+2*(1-t)*t*mx+t*t*x1, (1-t)**2*y0+2*(1-t)*t*my+t*t*y1)
    def D(t): dx=2*(1-t)*(mx-x0)+2*t*(x1-mx); dy=2*(1-t)*(my-y0)+2*t*(y1-my); n=math.hypot(dx,dy); return dx/n,dy/n
    L_=sum(math.hypot(P((i+1)/200)[0]-P(i/200)[0],P((i+1)/200)[1]-P(i/200)[1]) for i in range(200)); te=1-head_l/L_
    left,right=[],[]
    for i in range(61):
        t=te*i/60; x,y=P(t); dx,dy=D(t); w=(w0+(w1-w0)*(t/te))/2; left.append(((x-dy*w)*K,(y+dx*w)*K)); right.append(((x+dy*w)*K,(y-dx*w)*K))
    bx,by=P(te); dx,dy=D(te); tx,ty=x1+dx*4,y1+dy*4
    hl_=((bx-dy*head_w/2)*K,(by+dx*head_w/2)*K); hr_=((bx+dy*head_w/2)*K,(by-dx*head_w/2)*K)
    # Kopf mit leicht nach hinten gezogenen Flügeln
    back=6; hl2=((bx-dy*head_w/2-dx*back)*K,(by+dx*head_w/2-dy*back)*K); hr2=((bx+dy*head_w/2-dx*back)*K,(by-dx*head_w/2-dy*back)*K)
    # runder Schwanz
    cap=[]; x,y=P(0); dx0,dy0=D(0)
    for k in range(13):
        a=math.pi/2+math.pi*k/12; r=w0/2; ca,sa=math.cos(a),math.sin(a); cap.append(((x+(dx0*ca - dy0*sa)*r)*K,(y+(dy0*ca + dx0*sa)*r)*K))
    poly=left+[left[-1],hl2,(tx*K,ty*K),hr2,right[-1]]+right[::-1]+cap
    o=5.5*K; d.line(poly+[poly[0]],fill=(18,16,24,255),width=int(2*o),joint='curve'); d.polygon(poly,fill=(18,16,24,255))
    # Füllung mit leichtem Verlauf (oben hell, unten etwas grauer)
    mask=Image.new('L',big.size,0); ImageDraw.Draw(mask).polygon(poly,fill=255)
    ys=[p[1] for p in poly]; gy0,gy1=int(min(ys)),int(max(ys)); g=Image.new('RGBA',big.size,col+(255,)); dg=ImageDraw.Draw(g)
    for yy in range(gy0,gy1+1): t=(yy-gy0)/max(1,gy1-gy0); dg.line((0,yy,big.width,yy),fill=tuple(int(c*(1-0.16*t)) for c in col)+(255,))
    big.paste(g,(0,0),mask)
    # feiner Glanzstreif auf dem Schaft
    hi=[((P(t)[0]-D(t)[1]*(-(w0+(w1-w0)*(t/te))/2*0.45))*K,(P(t)[1]+D(t)[0]*(-(w0+(w1-w0)*(t/te))/2*0.45))*K) for t in [te*i/40 for i in range(4,37)]]
    d=ImageDraw.Draw(big); d.line(hi,fill=(255,255,255,200),width=int(3*K),joint='curve')
    L=big.resize((Wd,Hd),Image.LANCZOS); shadow(im,L,r=10,off=(0,8),a=180)
im=B.copy(); badge3(im,'TAG 1',205,655,R1,R2,rot=4); badge3(im,'TAG 14',1170,655,G1,G2,rot=-4)
pfeil3(im,515,565,860,525,bend=70)

im2=B.copy(); badge3(im2,'TAG 1',185,672,R1,R2,rot=4,size=100); badge3(im2,'TAG 14',1190,672,G1,G2,rot=-4,size=100)
pfeil3(im2,500,585,880,565,bend=95,w0=16,w1=34,head_w=96,head_l=84)
save2(im2,'4d_final'); im2.convert('RGB').resize((1280,720),Image.LANCZOS).save('/tmp/claude-0/-home-claude/7bf0aaff-4c90-5437-9f90-675997689d5f/scratchpad/Thumbnail_final.png')
print('ok')
