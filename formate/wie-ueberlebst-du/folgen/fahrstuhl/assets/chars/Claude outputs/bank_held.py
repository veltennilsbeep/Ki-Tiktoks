import bpy,bmesh,math
from mathutils import Vector
from mathutils.bvhtree import BVHTree
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.fbx(filepath='/home/claude/pm/in/man.fbx')
arm=bpy.data.objects['ManArmature'];o=bpy.data.objects['Man']
arm.data.pose_position='REST';bpy.context.view_layer.update()
me=o.data
_b=bmesh.new();_b.from_mesh(me)
for zc in(5.28,5.50):
    bmesh.ops.bisect_plane(_b,geom=_b.verts[:]+_b.edges[:]+_b.faces[:],plane_co=(0,0,zc),plane_no=(0,0,1))
_b.to_mesh(me);_b.free();me.update()
gi={g.index:g.name for g in o.vertex_groups}
vd=[gi[max(v.groups,key=lambda g:g.weight).group] if v.groups else '' for v in me.vertices]
def mat(n,c,r=.5):
    m=bpy.data.materials.new(n);m.use_nodes=True;b=m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value=(*c,1);b.inputs['Roughness'].default_value=r;m.diffuse_color=(*c,1);return m
M={'skin':mat('Haut',(.82,.58,.45)),'sweat':mat('Pullover_Weiss',(1,1,.98),.9),'rib':mat('Pullover_Bund',(.72,.72,.70),.9),
 'jeans':mat('Jeans_Blau',(.08,.18,.42),.8),'shoe':mat('Schuhe_Braun',(.30,.15,.06),.4),'sole':mat('Sohle',(.85,.82,.75),.7),
 'w':mat('Augenweiss',(.95,.95,.95),.2),'iris':mat('Iris',(.15,.35,.12),.3),'p':mat('Pupille',(.01,.01,.01),.1),
 'hair':mat('Haare_Braun',(.25,.13,.05),.8),'cap':mat('Cappy_Rot',(.65,.02,.03),.6),'lip':mat('Lippen',(.6,.3,.27),.5)}
me.materials.clear()
for k in('skin','sweat','rib','jeans','shoe','sole'): me.materials.append(M[k])
for p in me.polygons:
    ds=[vd[i] for i in p.vertices];n=len(ds);c=p.center
    has=lambda *k:sum(any(s in d for s in k) for d in ds)
    if c.z<.07: mi=5
    elif has('foot','Foot')>=n/2 or c.z<.55: mi=4
    elif has('head','neck','hand','finger')>=n/2: mi=0
    elif c.z<5.28 and not has('hand','finger','Arm'): mi=3
    else: mi=1
    if mi==1 and (5.28<=c.z<5.50) and not has('Arm'): mi=2                      # Bund unten
    p.material_index=mi
bm=bmesh.new();bm.from_mesh(me);bvh=BVHTree.FromBMesh(bm)
def surf(x,z):
    h=bvh.ray_cast(Vector((x,-5,z)),Vector((0,1,0)))[0]
    return h if h else bvh.find_nearest(Vector((x,0,z)))[0]
hv=[v.co for v,d in zip(me.vertices,vd) if d=='head']
z0,z1=min(p.z for p in hv),max(p.z for p in hv);H=z1-z0;ycen=sum(p.y for p in hv)/len(hv)
xr=max(abs(p.x) for p in hv);yr=(max(p.y for p in hv)-min(p.y for p in hv))/2
parts=[];body=[]
def sph(loc,sc,m,seg=12,rot=(0,0,0),lst=None):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=seg,ring_count=max(6,seg//2),radius=1,location=loc,rotation=rot)
    ob=bpy.context.object;ob.scale=sc;ob.data.materials.append(M[m]);(lst if lst is not None else parts).append(ob);return ob
# Gesicht
ez=z0+.50*H
for s in(-1,1):
    ex=s*.17;p=surf(ex,ez);r=.09;c=Vector((ex,p.y+.03,ez))
    sph(c,(r,r,r*1.05),'w',14);f=c.y-r*.97
    sph((ex,f+.01,ez),(.055,.015,.058),'iris',12);sph((ex,f-.002,ez),(.028,.01,.03),'p',8)
    sph((ex-.02,f-.01,ez+.025),(.013,.006,.013),'w',6)
    b=surf(s*.18,ez+.17);sph((s*.18,b.y-.01,ez+.17),(.1,.025,.025),'hair',8,(0,s*-.12,0))
nz=z0+.36*H;p=surf(0,nz);sph((0,p.y-.03,nz),(.04,.055,.05),'skin',10)
mz=z0+.22*H;p=surf(0,mz);sph((0,p.y-.008,mz+.012),(.09,.025,.018),'lip',8);sph((0,p.y-.006,mz-.02),(.08,.025,.022),'lip',8)
# ---- Kopf-Schalen: Kopf-Flächen kopieren, schräg abschneiden, nach außen versetzen ----
def shell(name,zc,k,off,thick,m,extra=None):
    sb=bmesh.new();sb.from_mesh(me)
    bmesh.ops.delete(sb,geom=[f for f in sb.faces if not all(vd[v.index]=='head' for v in f.verts)],context='FACES')
    bmesh.ops.delete(sb,geom=[v for v in sb.verts if not v.link_faces],context='VERTS')
    for _ in range(1): bmesh.ops.subdivide_edges(sb,edges=sb.edges[:],cuts=1,use_grid_fill=True,smooth=.6)
    n=Vector((0,k,1)).normalized()
    bmesh.ops.bisect_plane(sb,geom=sb.verts[:]+sb.edges[:]+sb.faces[:],plane_co=(0,ycen,zc),plane_no=n,clear_inner=True)
    sb.normal_update()
    for v in sb.verts: v.co+=v.normal*off
    if extra: extra(sb)
    mm=bpy.data.meshes.new(name);sb.to_mesh(mm);ob=bpy.data.objects.new(name,mm);bpy.context.collection.objects.link(ob)
    so=ob.modifiers.new('s','SOLIDIFY');so.thickness=thick;so.offset=1
    bpy.context.view_layer.objects.active=ob;bpy.ops.object.modifier_apply(modifier='s')
    mm.materials.append(M[m]);parts.append(ob);return ob
capF=ez+.30   # Höhe Cappy-Rand vorne (über den Brauen)
def tufts(sb):
    bd=sorted({v for e in sb.edges if e.is_boundary for v in e.verts},key=lambda v:math.atan2(v.co.x,v.co.y-ycen))
    for i,v in enumerate(bd):
        if i%2: v.co.z-=.07; v.co+= (v.co-Vector((0,ycen,v.co.z))).normalized()*-.01
shell('Haare',ez-.06,.6,.03,.045,'hair',tufts)           # Haare: hinten tief, vorne Pony knapp unter Cappy
def crown(sb):
    for v in sb.verts:
        h=max(0,(v.co.z-(capF-.03))/(z1-capF+.1))
        v.co.z+=.04*h**1.5; v.co.y-=.03*h
shell('Cappy',capF-.03-.12*yr,.12,.075,.045,'cap',crown)           # Cappy: vorne höher, hinten tiefer
# Ohren
for s_ in(-1,1):
    sph((s_*(xr-.0),ycen+.03,ez-.05),(.04,.08,.13),'skin',10)
# Schirm (gebogen, leicht nach unten geneigt)
bb=bmesh.new();R=[];N=14;L=4
for i in range(N+1):
    th=math.pi*i/N;row=[]
    for j in range(L+1):
        t=j/L
        rx=(xr+.085)*(1-t*.08);ry=(yr+.09)+.40*t*math.sin(th)**.7
        x=math.cos(th)*rx;y=ycen-math.sin(th)*ry
        z=capF-.03-.10*t*math.sin(th)-.07*t*math.cos(th)**2
        row.append(bb.verts.new((x,y,z)))
    R.append(row)
for i in range(N):
    for j in range(L): bb.faces.new((R[i][j],R[i+1][j],R[i+1][j+1],R[i][j+1]))
mm=bpy.data.meshes.new('Schirm');bb.to_mesh(mm);br=bpy.data.objects.new('Schirm',mm);bpy.context.collection.objects.link(br)
so=br.modifiers.new('s','SOLIDIFY');so.thickness=.05;so.offset=0
bpy.context.view_layer.objects.active=br;bpy.ops.object.modifier_apply(modifier='s')
mm.materials.append(M['cap']);parts.append(br)
# Knopf oben
sph((0,ycen-.01,z1+.17),(.06,.06,.035),'cap',8)
# Bund an Ärmeln & Kragen
for sx in(-1,1):
    hv2=[v.co for v,d in zip(me.vertices,vd) if d==('L' if sx>0 else 'R')+'.lowerArm'];lo=min(hv2,key=lambda p:p.z)
    sph((lo.x,lo.y,lo.z+.1),(.13,.13,.08),'rib',10,lst=body)
bpy.ops.mesh.primitive_torus_add(major_radius=.3,minor_radius=.05,major_segments=16,minor_segments=6,location=(0,ycen+.0,8.62),rotation=(0.15,0,0))
k=bpy.context.object;k.scale=(1,.85,1);k.data.materials.append(M['rib']);body.append(k)
def bind(objs,name,groups):
    bpy.ops.object.select_all(action='DESELECT')
    for ob in objs: ob.select_set(True)
    bpy.context.view_layer.objects.active=objs[0];bpy.ops.object.join()
    t=bpy.context.object;t.name=name;bpy.ops.object.transform_apply(location=True,rotation=True,scale=True)
    for f in t.data.polygons: f.use_smooth=True
    for g in list(t.vertex_groups): t.vertex_groups.remove(g)
    G={n:t.vertex_groups.new(name=n) for n in set(groups(Vector()) for _ in [0]) | {'head','UpperChest','L.lowerArm','R.lowerArm'}}
    for v in t.data.vertices: G[groups(v.co)].add([v.index],1,'REPLACE')
    t.parent=arm;t.matrix_parent_inverse=arm.matrix_world.inverted();t.modifiers.new('Armature','ARMATURE').object=arm
bind(parts,'Kopf_Details',lambda c:'head')
bind(body,'Pulli_Details',lambda c:('L.lowerArm' if c.x>0 else 'R.lowerArm') if abs(c.x)>.6 else 'UpperChest')
arm.data.pose_position='POSE';o.name='Held';arm.name='HeldArmature'
exec(open('/home/claude/pm/scripts/export_tail.py').read())
bpy.ops.wm.save_as_mainfile(filepath='/home/claude/pm/out/held.blend')
bpy.ops.object.select_all(action='SELECT')
bpy.ops.export_scene.fbx(filepath='/home/claude/pm/out/held.fbx',add_leaf_bones=False,bake_anim=False)
export_glb('/home/claude/pm/out/held.glb')
