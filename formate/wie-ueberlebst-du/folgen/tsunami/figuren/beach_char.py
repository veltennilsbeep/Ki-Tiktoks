# Polygonmensch für das Strand-Video (Tsunami): T-Shirt/Top, kurze Hose, barfuß, verschiedene Frisuren.
# Aufruf: python3 -I beach_char.py '<json spec>' <out_prefix>
# Spec-Felder: name, female, skin, shirt, sleeve ('short'|'tank'|'none'), shorts, shortsZ (Saumhöhe),
#              hair ('short'|'pony'|'bun'|'bald'|'cap'), hairCol, capCol, eyes, flowers (bool), apron (Farbe),
#              mustache (bool), glasses (Farbe), brows
import bpy,bmesh,math,sys,json,random
from mathutils import Vector
from mathutils.bvhtree import BVHTree
SP=json.loads(sys.argv[1]); OUT=sys.argv[2]
G=lambda k,d=None: SP.get(k,d)
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.fbx(filepath='/home/claude/pm/in/man.fbx')
arm=bpy.data.objects['ManArmature'];o=bpy.data.objects['Man']
arm.data.pose_position='REST';bpy.context.view_layer.update()
me=o.data
HEM=G('shortsZ',3.55); WAIST=5.45
# Arm-Saumhöhe: Anteil entlang des Oberarms
gi0={g.index:g.name for g in o.vertex_groups}
vd0=[gi0[max(v.groups,key=lambda g:g.weight).group] if v.groups else '' for v in me.vertices]
ua=[v.co for v,d in zip(me.vertices,vd0) if d=='L.upperArm']
uz0,uz1=min(p.z for p in ua),max(p.z for p in ua)
SLEEVE=uz1-(uz1-uz0)*0.52
cuts=[HEM,WAIST,WAIST+0.2]+([SLEEVE] if G('sleeve','short')=='short' else [])
_b=bmesh.new();_b.from_mesh(me)
for zc in cuts:
    bmesh.ops.bisect_plane(_b,geom=_b.verts[:]+_b.edges[:]+_b.faces[:],plane_co=(0,0,zc),plane_no=(0,0,1))
_b.to_mesh(me);_b.free();me.update()
gi={g.index:g.name for g in o.vertex_groups}
vd=[gi[max(v.groups,key=lambda g:g.weight).group] if v.groups else '' for v in me.vertices]
def bump(z,a,b): return 0 if z<=a or z>=b else math.sin((z-a)/(b-a)*math.pi)
if G('female'):
    for v,d in zip(me.vertices,vd):
        x,y,z=v.co
        if any(k in d for k in('Arm','hand','finger')): v.co.x*=.93; continue
        if d in('head','neck'): v.co.x*=.94; continue
        v.co.x*=(1-.10*bump(z,7.2,8.9))*(1-.10*bump(z,6.0,7.2))*(1+.13*bump(z,4.0,5.9))
        if d in('Chest','UpperChest') and y<-.05:
            for side in(-.42,.42):
                r=math.hypot(x-side,z-7.6)
                if r<.55: v.co.y-=.22*(1-r/.55)**1.2
        if d in('lowerBody','L.upperLeg','R.upperLeg') and y>.05:
            for side in(-.4,.4):
                r=math.hypot(x-side,z-5.0)
                if r<.6: v.co.y+=.15*(1-r/.6)
    me.update()
def lin(c): return tuple(c)
def mat(n,c,r=.5):
    m=bpy.data.materials.new(n);m.use_nodes=True;b=m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value=(*c,1);b.inputs['Roughness'].default_value=r;m.diffuse_color=(*c,1);return m
M={'skin':mat('Haut',G('skin',(.82,.58,.45)),.7),'shirt':mat('Shirt',G('shirt',(1,1,.98)),.9),
   'pants':mat('Hose',G('shorts',(.35,.62,.85)),.8),'hem':mat('Hose_Saum',[c*.82 for c in G('shorts',(.35,.62,.85))],.8),
   'w':mat('Augenweiss',(.95,.95,.95),.2),'iris':mat('Iris',G('eyes',(.25,.12,.04)),.3),'p':mat('Pupille',(.01,.01,.01),.1),
   'hair':mat('Haare',G('hairCol',(.05,.035,.025)),.8),'brow':mat('Brauen',G('brows',G('hairCol',(.05,.035,.025))),.8),
   'lip':mat('Lippen',(.75,.02,.06) if G('female') else (.6,.3,.27),.5),'cap':mat('Cappy',G('capCol',(.1,.3,.6)),.6),
   'fl':mat('Blume_Lila',(.42,.12,.62),.7),'fl2':mat('Blume_Violett',(.62,.25,.80),.7),'flc':mat('Blume_Mitte',(.95,.85,.25),.6),
   'apron':mat('Schuerze',G('apron',(.9,.9,.9)) if G('apron') else (.9,.9,.9),.9),'glass':mat('Brille',G('glasses',(.03,.03,.03)) if G('glasses') else (.03,.03,.03),.3),
   'nail':mat('Haut_Zehen',[c*.92 for c in G('skin',(.82,.58,.45))],.6)}
me.materials.clear()
for k in('skin','shirt','pants','hem'): me.materials.append(M[k])
sleeve=G('sleeve','short')
for p in me.polygons:
    ds=[vd[i] for i in p.vertices];n=len(ds);c=p.center
    has=lambda *k:sum(any(s in d for s in k) for d in ds)
    if has('foot','Foot')>=n/2 or c.z<.55: mi=0                     # barfuß
    elif has('head','neck','hand','finger')>=n/2: mi=1 if (has('neck')>=n/2 and c.z<8.5 and sleeve!='none') else 0
    elif has('lowerArm')>=n/2: mi=0
    elif has('upperArm','shoulder')>=n/2 and has('upperArm')>=1:
        mi=1 if (sleeve=='short' and c.z>SLEEVE) else 0
        if sleeve=='tank' and c.z<uz1-.05: mi=0
    elif c.z<HEM: mi=0                                               # Beine unter dem Saum
    elif c.z<WAIST: mi=2                                             # Hose
    else: mi=1                                                       # Oberteil
    if mi==2 and c.z<HEM+.14: mi=3                                   # Saum
    if sleeve=='none' and mi==1: mi=0
    if sleeve=='tank' and mi==1 and has('shoulder')>=1 and abs(c.x)>.55: mi=0
    p.material_index=mi
bm=bmesh.new();bm.from_mesh(me);bvh=BVHTree.FromBMesh(bm)
def surf(x,z,front=True):
    h=bvh.ray_cast(Vector((x,-5 if front else 5,z)),Vector((0,1 if front else -1,0)))[0]
    return h if h else bvh.find_nearest(Vector((x,0,z)))[0]
hv=[v.co for v,d in zip(me.vertices,vd) if d=='head']
z0,z1=min(p.z for p in hv),max(p.z for p in hv);H=z1-z0;ycen=sum(p.y for p in hv)/len(hv)
xr=max(abs(p.x) for p in hv);yr=(max(p.y for p in hv)-min(p.y for p in hv))/2
parts=[];body=[];legL=[];legR=[]
def sph(loc,sc,m,seg=12,rot=(0,0,0),lst=None):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=seg,ring_count=max(6,seg//2),radius=1,location=loc,rotation=rot)
    ob=bpy.context.object;ob.scale=sc;ob.data.materials.append(M[m]);(lst if lst is not None else parts).append(ob);return ob
# ---------- Gesicht ----------
F=G('female'); ez=z0+(.50 if F else .52)*H
for s in(-1,1):
    ex=s*.17;p=surf(ex,ez);r=.11 if F else .09;c=Vector((ex,p.y+.03,ez))
    sph(c,(r,r,r*1.05),'w',14);f=c.y-r*.97
    sph((ex,f+.01,ez),(.055,.015,.058),'iris',12);sph((ex,f-.002,ez),(.028,.01,.03),'p',8)
    sph((ex-.02,f-.01,ez+.025),(.013,.006,.013),'w',6)
    b=surf(s*.18,ez+.17);sph((s*.18,b.y-.01,ez+.17),(.1,.025,.025),'brow',8,(0,s*-.12,0))
    if F: sph((ex,c.y-.02,ez+.1),(.125,.07,.035),'brow',10,(.3,0,0))
nz=z0+.36*H;p=surf(0,nz);sph((0,p.y-.03,nz),(.04,.055,.05) if F else (.05,.065,.065),'skin',10)
mz=z0+.22*H;p=surf(0,mz)
if F:
    for s in(-1,1): sph((s*.055,p.y-.01,mz+.035),(.08,.05,.045),'lip',10,(0,s*.25,0))
    sph((0,p.y-.012,mz-.035),(.12,.055,.05),'lip',10)
else:
    sph((0,p.y-.008,mz+.012),(.09,.025,.018),'lip',8);sph((0,p.y-.006,mz-.02),(.08,.025,.022),'lip',8)
for s in(-1,1): sph((s*xr,ycen+.03,ez-.05),(.04,.08,.13),'skin',10)
if G('mustache'):
    for s in(-1,1): sph((s*.08,p.y-.03,mz+.06),(.11,.045,.04),'hair',10,(0,s*.35,0))
if G('glasses'):   # Sonnenbrille: zwei dunkle flache Gläser + Steg + Bügel
    for s in(-1,1):
        q=surf(s*.17,ez); sph((s*.17,q.y-.13,ez),(.13,.03,.1),'glass',12)
        bpy.ops.mesh.primitive_cylinder_add(vertices=6,radius=.014,depth=.75,location=(s*.31,q.y+.25,ez+.02),rotation=(math.pi/2,0,0))
        ob=bpy.context.object;ob.data.materials.append(M['glass']);parts.append(ob)
    q=surf(0,ez);bpy.ops.mesh.primitive_cylinder_add(vertices=6,radius=.016,depth=.12,location=(0,q.y-.14,ez+.03),rotation=(0,math.pi/2,0))
    ob=bpy.context.object;ob.data.materials.append(M['glass']);parts.append(ob)
# ---------- Haare / Kopfschale ----------
def shell(name,zc,k,off,thick,m,extra=None):
    sb=bmesh.new();sb.from_mesh(me)
    bmesh.ops.delete(sb,geom=[f for f in sb.faces if not all(vd[v.index]=='head' for v in f.verts)],context='FACES')
    bmesh.ops.delete(sb,geom=[v for v in sb.verts if not v.link_faces],context='VERTS')
    bmesh.ops.subdivide_edges(sb,edges=sb.edges[:],cuts=1,use_grid_fill=True,smooth=.6)
    bmesh.ops.bisect_plane(sb,geom=sb.verts[:]+sb.edges[:]+sb.faces[:],plane_co=(0,ycen,zc),plane_no=Vector((0,k,1)).normalized(),clear_inner=True)
    sb.normal_update()
    for v in sb.verts: v.co+=v.normal*off
    if extra: extra(sb)
    mm=bpy.data.meshes.new(name);sb.to_mesh(mm);ob=bpy.data.objects.new(name,mm);bpy.context.collection.objects.link(ob)
    so=ob.modifiers.new('s','SOLIDIFY');so.thickness=thick;so.offset=1
    bpy.context.view_layer.objects.active=ob;bpy.ops.object.modifier_apply(modifier='s')
    mm.materials.append(M[m]);parts.append(ob);return ob
def tufts(amp):
    def f(sb):
        bd=sorted({v for e in sb.edges if e.is_boundary for v in e.verts},key=lambda v:math.atan2(v.co.x,v.co.y-ycen))
        for i,v in enumerate(bd):
            if i%2: v.co.z-=amp
    return f
def volume(sb):   # Kurzhaar: oben etwas Volumen, vorne leicht hochgestellt
    for v in sb.verts:
        h=max(0,(v.co.z-(ez+.2))/(z1-ez))
        v.co.z+=.06*h**1.3; v.co.y-=.03*h
hs=G('hair','short')
if hs=='short': shell('Haare',ez+.13,.85,.035,.06,'hair',lambda sb:(volume(sb),tufts(.05)(sb)))
elif hs in('pony','bun'):
    shell('Haare',ez-.05,.9,.04,.06,'hair',tufts(.04))
    if hs=='pony':
        for i in range(5): sph((0,ycen+yr+.05+i*.03,ez+.1-i*.22),(.17-i*.015,.15-i*.01,.17),'hair',10)
    else: sph((0,ycen+.25,z1-.05),(.26,.24,.22),'hair',12)
elif hs=='cap':
    shell('Haare',ez-.06,.6,.03,.045,'hair',tufts(.07))
    capF=ez+.30
    def crown(sb):
        for v in sb.verts:
            h=max(0,(v.co.z-(capF-.03))/(z1-capF+.1)); v.co.z+=.04*h**1.5; v.co.y-=.03*h
    shell('Cappy',capF-.03-.12*yr,.12,.075,.045,'cap',crown)
    bb=bmesh.new();R=[];N=14;L=4
    for i in range(N+1):
        th=math.pi*i/N;row=[]
        for j in range(L+1):
            t=j/L;rx=(xr+.085)*(1-t*.08);ry=(yr+.09)+.40*t*math.sin(th)**.7
            row.append(bb.verts.new((math.cos(th)*rx,ycen-math.sin(th)*ry,capF-.03-.10*t*math.sin(th)-.07*t*math.cos(th)**2)))
        R.append(row)
    for i in range(N):
        for j in range(L): bb.faces.new((R[i][j],R[i+1][j],R[i+1][j+1],R[i][j+1]))
    mm=bpy.data.meshes.new('Schirm');bb.to_mesh(mm);br=bpy.data.objects.new('Schirm',mm);bpy.context.collection.objects.link(br)
    so=br.modifiers.new('s','SOLIDIFY');so.thickness=.05;so.offset=0
    bpy.context.view_layer.objects.active=br;bpy.ops.object.modifier_apply(modifier='s');mm.materials.append(M['cap']);parts.append(br)
    sph((0,ycen-.01,z1+.17),(.06,.06,.035),'cap',8)
# ---------- Kleidungsdetails ----------
if sleeve!='none':   # Rundhals-Kragen (abgesetzt, etwas dunkler)
    M['rib']=mat('Shirt_Kragen',[c*.86 for c in G('shirt',(1,1,.98))],.9)
    bpy.ops.mesh.primitive_torus_add(major_radius=.3,minor_radius=.035,major_segments=18,minor_segments=6,location=(0,ycen,8.6),rotation=(0.15,0,0))
    k=bpy.context.object;k.scale=(1,.85,1);k.data.materials.append(M['rib']);body.append(k)
# Kordel am Bund der Badehose
q=surf(0,WAIST-.12)
for s in(() if G('apron') else (-1,1)):
    bpy.ops.mesh.primitive_cylinder_add(vertices=6,radius=.022,depth=.32,location=(s*.05,q.y-.03,WAIST-.28),rotation=(0,s*.18,0))
    ob=bpy.context.object;ob.data.materials.append(M['hem']);body.append(ob)
if G('apron'):   # Schürze: Band aus Punkten auf der Vorderseite (Brust bis Oberschenkel)
    sb=bmesh.new();rows=[]
    for i in range(10):
        t=i/9;z=7.9-t*(7.9-4.5);w=.62+.22*t
        row=[]
        for j in range(7):
            x=-w+2*w*j/6;h=surf(x,z);yy=h.y
            if z<5.7: yy=min(yy,surf(x,5.7).y)-.02*(5.7-z)
            row.append(sb.verts.new((x,yy-.05,z)))
        rows.append(row)
    for i in range(9):
        for j in range(6): sb.faces.new((rows[i][j],rows[i][j+1],rows[i+1][j+1],rows[i+1][j]))
    mm=bpy.data.meshes.new('Schuerze');sb.to_mesh(mm);ob=bpy.data.objects.new('Schuerze',mm);bpy.context.collection.objects.link(ob)
    so=ob.modifiers.new('s','SOLIDIFY');so.thickness=.03;so.offset=-1
    bpy.context.view_layer.objects.active=ob;bpy.ops.object.modifier_apply(modifier='s');mm.materials.append(M['apron']);body.append(ob)
# ---------- 3D-Blumen auf der Badehose (Hauptfigur) ----------
if G('flowers'):
    rnd=random.Random(7)
    def flower(pt,nrm,sz,m):
        g=[]
        ax=nrm.normalized(); up=Vector((0,0,1)); t1=ax.cross(up)
        if t1.length<1e-3: t1=Vector((1,0,0))
        t1.normalize(); t2=ax.cross(t1)
        for k in range(5):
            a=k/5*math.tau+rnd.random()*.3; d=t1*math.cos(a)+t2*math.sin(a)
            ob=sph(pt+d*sz*.55+ax*.012,(sz*.42,sz*.42,sz*.42),m,8); ob.scale=(sz*.42,sz*.42,sz*.42)
            # flach entlang der Normalen
            ob.rotation_mode='QUATERNION'; ob.rotation_quaternion=ax.to_track_quat('Z','Y'); ob.scale=(sz*.45,sz*.3,sz*.09)
            ob.rotation_quaternion=ax.to_track_quat('Z','Y')@__import__('mathutils').Quaternion((0,0,1),a)
            g.append(ob)
        c=sph(pt+ax*.02,(sz*.2,sz*.2,sz*.07),'flc',8); c.rotation_mode='QUATERNION'; c.rotation_quaternion=ax.to_track_quat('Z','Y'); g.append(c)
        return g
    # Punkte auf den Hosenflächen (gleichmäßig über Fläche verteilt)
    pf=[p for p in me.polygons if p.material_index==2]
    area=sum(p.area for p in pf); N=46; pts=[]
    cum=[];s=0
    for p in pf: s+=p.area; cum.append(s)
    import bisect
    tries=0
    while len(pts)<N and tries<5000:
        tries+=1; r=rnd.random()*area; p=pf[bisect.bisect(cum,r)]
        vs=[me.vertices[i].co for i in p.vertices]; a,b=rnd.random(),rnd.random()
        if a+b>1: a,b=1-a,1-b
        pt=vs[0]+(vs[1]-vs[0])*a+(vs[2]-vs[0])*b
        if pt.z>WAIST-.2 or pt.z<HEM+.2: continue
        if any((pt-q).length<.36 for q in pts): continue
        pts.append(pt)
        lst=(legL if pt.x>0 else legR) if pt.z<5.05 else body
        for ob in flower(pt,p.normal,.15+rnd.random()*.05,'fl' if rnd.random()<.6 else 'fl2'):
            parts.remove(ob); lst.append(ob)
def bind(objs,name,groupfn):
    if not objs: return
    bpy.ops.object.select_all(action='DESELECT')
    for ob in objs: ob.select_set(True)
    bpy.context.view_layer.objects.active=objs[0];bpy.ops.object.join()
    t=bpy.context.object;t.name=name;bpy.ops.object.transform_apply(location=True,rotation=True,scale=True)
    for f in t.data.polygons: f.use_smooth=True
    for g in list(t.vertex_groups): t.vertex_groups.remove(g)
    Gp={}
    for v in t.data.vertices:
        n=groupfn(v.co); Gp.setdefault(n,t.vertex_groups.new(name=n)).add([v.index],1,'REPLACE')
    t.parent=arm;t.matrix_parent_inverse=arm.matrix_world.inverted();t.modifiers.new('Armature','ARMATURE').object=arm
bind(parts,'Kopf_Details',lambda c:'head')
bind(legL,'Bein_L_Details',lambda c:'L.upperLeg')
bind(legR,'Bein_R_Details',lambda c:'R.upperLeg')
bind(body,'Kleidung_Details',lambda c:'UpperChest' if c.z>7.5 else ('Chest' if c.z>6.4 else 'lowerBody'))
arm.data.pose_position='POSE';o.name=G('name','Figur');arm.name=G('name','Figur')+'Armature'
bpy.ops.wm.save_as_mainfile(filepath=OUT+'.blend')
bpy.ops.object.select_all(action='SELECT')
bpy.ops.export_scene.fbx(filepath=OUT+'.fbx',add_leaf_bones=False,bake_anim=False)
print('OK',OUT)
