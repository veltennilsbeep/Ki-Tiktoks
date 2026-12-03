# Polygonmensch winterfest machen (Skill polygonmensch): Strickmütze mit Bommel, Handschuhe, Winterstiefel-Schaft,
# Rucksack mit Trägern + Funkgerät, optional Stirnlampe. Alles echte 3D-Teile, an Knochen gebunden.
# Aufruf: python3 -I winterize.py <in.fbx> <out.fbx> '<json spec>'
import bpy,bmesh,math,sys,json
from mathutils import Vector
from mathutils.bvhtree import BVHTree
IN,OUT,SP=sys.argv[-3],sys.argv[-2],json.loads(sys.argv[-1])
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.fbx(filepath=IN)
arm=[o for o in bpy.data.objects if o.type=='ARMATURE'][0]
meshes=[o for o in bpy.data.objects if o.type=='MESH']
o=max(meshes,key=lambda m:len(m.data.vertices))
arm.data.pose_position='REST';bpy.context.view_layer.update()
print('MW',[list(map(lambda r:round(r,3),row)) for row in o.matrix_world],arm.matrix_world.to_scale())
me=o.data
BOOT=SP.get('bootZ',1.45)
_b=bmesh.new();_b.from_mesh(me)
bmesh.ops.bisect_plane(_b,geom=_b.verts[:]+_b.edges[:]+_b.faces[:],plane_co=(0,0,BOOT),plane_no=(0,0,1))
_b.to_mesh(me);_b.free();me.update()
gi={g.index:g.name for g in o.vertex_groups}
vd=[gi[max(v.groups,key=lambda g:g.weight).group] if v.groups else '' for v in me.vertices]
def mat(n,c,r=.6,emit=None):
    m=bpy.data.materials.new(n);m.use_nodes=True;b=m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value=(*c,1);b.inputs['Roughness'].default_value=r;m.diffuse_color=(*c,1)
    if emit: b.inputs['Emission Color'].default_value=(*emit,1);b.inputs['Emission Strength'].default_value=3
    return m
M={'hat':mat('Muetze',SP.get('hat',(.6,.05,.05)),.95),'hatrib':mat('Muetze_Bund',[c*.8 for c in SP.get('hat',(.6,.05,.05))],.95),
   'pom':mat('Muetze_Bommel',SP.get('pom',(.92,.92,.9)),.95),'glove':mat('Handschuhe',SP.get('glove',(.06,.06,.07)),.8),
   'pack':mat('Rucksack',SP.get('pack',(.12,.2,.32)),.85),'packD':mat('Rucksack_Dunkel',SP.get('packD',(.04,.05,.06)),.85),
   'radio':mat('Funkgeraet',(.03,.03,.035),.45),'led':mat('Funk_LED',(1,.15,.05),.3,(1,.15,.05)),
   'lampB':mat('Stirnlampe_Band',(.05,.05,.06),.8),'lampH':mat('Stirnlampe_Gehaeuse',(.15,.15,.17),.5),'lampG':mat('Stirnlampe_Glas',(1,.95,.8),.1,(1,.95,.8)),
   'buckle':mat('Rucksack_Schnalle',(.02,.02,.02),.5)}
names=[m.name for m in me.materials]
skin=[i for i,n in enumerate(names) if n in('Haut','Skin')][0]
shoe=[i for i,n in enumerate(names) if n.startswith('Schuhe')][0]
me.materials.append(M['glove']); gl=len(me.materials)-1
for p in me.polygons:
    ds=[vd[i] for i in p.vertices]; n=len(ds)
    if p.material_index==skin and sum(('hand' in d or 'finger' in d) for d in ds)>=n/2: p.material_index=gl
    elif 'lowerLeg' in ''.join(ds) and p.center.z<BOOT and sum('lowerLeg' in d or 'foot' in d.lower() for d in ds)>=n/2: p.material_index=shoe
me.update()
bm=bmesh.new();bm.from_mesh(me);bvh=BVHTree.FromBMesh(bm)
hairs=[m for m in meshes if m is not o]
def hairbvh():
    b2=bmesh.new()
    for m in hairs:
        t=bmesh.new();t.from_mesh(m.data);t.transform(m.matrix_world)
        for f in t.faces: f.select=True
        tm=bpy.data.meshes.new('t');t.to_mesh(tm);b2.from_mesh(tm);t.free()
    return BVHTree.FromBMesh(b2)
HB=hairbvh()
def ray(org,d):
    h=bvh.ray_cast(Vector(org),Vector(d).normalized()); return h[0] if h[0] else bvh.find_nearest(Vector(org))[0]
hv=[v.co for v,d in zip(me.vertices,vd) if d=='head']
z0,z1=min(p.z for p in hv),max(p.z for p in hv);H=z1-z0
ycen=sum(p.y for p in hv)/len(hv);xr=max(abs(p.x) for p in hv);yr=(max(p.y for p in hv)-min(p.y for p in hv))/2
ez=z0+.52*H
parts=[];chest=[]
def link(name,bmx,m,lst):
    mm=bpy.data.meshes.new(name);bmx.to_mesh(mm);ob=bpy.data.objects.new(name,mm);bpy.context.collection.objects.link(ob)
    if isinstance(m,list):
        for x in m: mm.materials.append(M[x])
    else: mm.materials.append(M[m])
    lst.append(ob);return ob
# ---------- Strickmütze: Kopf-Schale, um die Haare herum ----------
zc=ez+SP.get('rim',0.12); k=SP.get('k',0.25)
sb=bmesh.new();sb.from_mesh(me)
bmesh.ops.delete(sb,geom=[f for f in sb.faces if not all(vd[v.index]=='head' for v in f.verts)],context='FACES')
bmesh.ops.delete(sb,geom=[v for v in sb.verts if not v.link_faces],context='VERTS')
bmesh.ops.subdivide_edges(sb,edges=sb.edges[:],cuts=1,use_grid_fill=True,smooth=.6)
bmesh.ops.bisect_plane(sb,geom=sb.verts[:]+sb.edges[:]+sb.faces[:],plane_co=(0,ycen,zc),plane_no=Vector((0,k,1)).normalized(),clear_inner=True)
sb.normal_update()
pl_n=Vector((0,k,1)).normalized()
for v in sb.verts:
    nrm=v.normal.copy(); off=0.06
    hh=HB.ray_cast(v.co+nrm*0.6,-nrm,0.6)
    if hh[0] is not None:
        d=(hh[0]-v.co).dot(nrm); off=max(off,d+0.04)
    v.co+=nrm*off
# glätten der Offsets (Nachbarn mitteln) gegen Dellen
for it in range(3):
    new={v:sum((e.other_vert(v).co for e in v.link_edges),Vector())/max(1,len(v.link_edges)) for v in sb.verts}
    for v,c in new.items():
        if not v.is_boundary: v.co=v.co*0.5+c*0.5
# Krone etwas höher (Strickmützen-Form)
for v in sb.verts:
    h=(v.co-Vector((0,ycen,zc))).dot(pl_n)
    if h>0: v.co.z+=0.05*min(1,h/0.5)**1.5
# Bund: Material nach Höhe über der Randebene
hat=link('Muetze',sb,['hat','hatrib'],parts)
for f in hat.data.polygons:
    h=(Vector(f.center)-Vector((0,ycen,zc))).dot(pl_n)
    f.material_index=1 if h<0.17 else 0
# Bund dicker: Randverts nach außen
so=hat.modifiers.new('s','SOLIDIFY');so.thickness=0.05;so.offset=1
bpy.context.view_layer.objects.active=hat;bpy.ops.object.modifier_apply(modifier='s')
for v in hat.data.vertices:
    h=(v.co-Vector((0,ycen,zc))).dot(pl_n)
    if h<0.17:
        r=Vector((v.co.x,v.co.y-ycen,0));
        if r.length>1e-3: v.co+=r.normalized()*0.012
top=max(hat.data.vertices,key=lambda v:v.co.z).co.copy()
bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=2,radius=0.2,location=(0,top.y+0.03,top.z+0.12));pp=bpy.context.object;pp.data.materials.append(M['pom']);parts.append(pp)
for v in pp.data.vertices: v.co*=1+0.12*math.sin(v.co.x*40+v.co.z*31)
# ---------- Stirnlampe ----------
if SP.get('headlamp'):
    hz=zc+k*yr*0.0+0.22
    # Band als Ring um die Mütze (Ellipse aus Mützenoberfläche)
    hb=BVHTree.FromObject(hat,bpy.context.evaluated_depsgraph_get())
    bb=bmesh.new(); N=20; ring=[]
    for i in range(N):
        a=2*math.pi*i/N; d=Vector((math.sin(a),-math.cos(a),0)); zz=hz-k*(-math.cos(a))*yr*0.95
        org=Vector((0,ycen,zz))+d*2; h=hb.ray_cast(org,-d)
        p=(h[0] if h[0] else Vector((0,ycen,zz))+d*(xr+.15))+d*0.015
        ring.append((p,d))
    for p,d in ring:
        bb.verts.new(p+Vector((0,0,0.06)));bb.verts.new(p-Vector((0,0,0.06)))
    bb.verts.ensure_lookup_table()
    for i in range(N):
        j=(i+1)%N; bb.faces.new([bb.verts[2*i],bb.verts[2*j],bb.verts[2*j+1],bb.verts[2*i+1]])
    band=link('Stirnband',bb,'lampB',parts); s2=band.modifiers.new('s','SOLIDIFY');s2.thickness=0.03
    bpy.context.view_layer.objects.active=band;bpy.ops.object.modifier_apply(modifier='s')
    fp,fd=ring[0]
    bpy.ops.mesh.primitive_cube_add(size=1,location=fp+fd*0.06);lb=bpy.context.object;lb.scale=(.26,.12,.16);lb.data.materials.append(M['lampH']);parts.append(lb)
    bpy.ops.mesh.primitive_cylinder_add(vertices=12,radius=0.065,depth=0.03,location=fp+fd*0.125,rotation=(math.pi/2,0,0));lg=bpy.context.object;lg.data.materials.append(M['lampG']);parts.append(lg)
# ---------- Rucksack ----------
def surfY(x,z,side):  # side=+1: Rücken (+y), -1: Brust (-y)
    h=bvh.ray_cast(Vector((x,side*5,z)),Vector((0,-side,0)))[0]
    return h.y if h else side*0.5
back=max(surfY(x,z,1) for x in(-.3,0,.3) for z in(7.0,7.5,8.0))
PW,PH,PD,PZ=SP.get('packW',1.55),SP.get('packH',2.2),SP.get('packD',0.8),SP.get('packZ',6.95)
py=back+PD/2+0.03
def rbox(name,size,loc,m,lst,bev=0.12,seg=2):
    bpy.ops.mesh.primitive_cube_add(size=1,location=loc);b=bpy.context.object;b.name=name;b.scale=size
    bpy.ops.object.transform_apply(scale=True)
    bv=b.modifiers.new('b','BEVEL');bv.width=bev;bv.segments=seg;bpy.ops.object.modifier_apply(modifier='b')
    b.data.materials.append(M[m]);lst.append(b);return b
rbox('Rucksack',(PW,PD,PH),(0,py,PZ),'pack',chest,0.16,3)
rbox('Rucksack_Deckel',(PW*1.02,PD*1.04,0.5),(0,py+0.02,PZ+PH/2-0.12),'packD',chest,0.12,2)
rbox('Rucksack_Tasche',(PW*0.7,0.28,PH*0.42),(0,py+PD/2+0.08,PZ-PH*0.18),'pack',chest,0.08,2)
rbox('Rucksack_Boden',(PW*1.01,PD*1.02,0.22),(0,py,PZ-PH/2+0.1),'packD',chest,0.06,1)
for s in(-1,1): rbox('Schnalle',(0.16,0.06,0.12),(s*0.3,py+PD/2+0.05,PZ+PH/2-0.45),'buckle',chest,0.02,1)
# Funkgerät in der Seitentasche (links)
rx=PW/2+0.1
rbox('Funk',(0.2,0.14,0.48),(rx,py+0.05,PZ+0.05),'radio',chest,0.03,1)
bpy.ops.mesh.primitive_cylinder_add(vertices=6,radius=0.025,depth=0.5,location=(rx-0.04,py+0.06,PZ+0.53));a_=bpy.context.object;a_.data.materials.append(M['radio']);chest.append(a_)
bpy.ops.mesh.primitive_cube_add(size=1,location=(rx+0.1,py+0.05,PZ+0.22));led=bpy.context.object;led.scale=(.02,.05,.05);led.data.materials.append(M['led']);chest.append(led)
rbox('Funk_Tasche',(0.28,0.26,0.32),(rx-0.02,py+0.05,PZ-0.12),'packD',chest,0.05,1)
# Schultergurte: Punktfolge vorn -> über die Schulter -> Rucksack, als Kette flacher Quader
def strap(x):
    pts=[]
    for z in(6.55,6.9,7.3,7.7,8.0):
        h=ray((x,-5,z),(0,1,0)); pts.append(Vector((x*1.0,h.y-0.05,z)))
    for y in(-0.25,0.05,0.35):
        h=bvh.ray_cast(Vector((x*1.05,y,8.75)),Vector((0,0,-1)))[0]
        if h: pts.append(Vector((h.x,y,h.z+0.06)))
    pts.append(Vector((x*0.9,back+0.05,PZ+PH/2-0.35)))
    for i in range(len(pts)-1):
        a,b=pts[i],pts[i+1]; c=(a+b)/2; d=b-a; L=d.length
        bpy.ops.mesh.primitive_cube_add(size=1,location=c);s=bpy.context.object;s.scale=(0.2,0.06,L+0.05)
        s.rotation_mode='QUATERNION';s.rotation_quaternion=Vector((0,0,1)).rotation_difference(d.normalized())
        s.data.materials.append(M['packD']);chest.append(s)
for s in(-1,1): strap(s*0.42)
# Brustgurt
h=ray((0,-5,7.55),(0,1,0)); rbox('Brustgurt',(0.84,0.05,0.09),(0,h.y-0.07,7.55),'packD',chest,0.01,1)
# ---------- Binden ----------
def bind(objs,name,groupfn):
    bpy.ops.object.select_all(action='DESELECT')
    for ob in objs: ob.select_set(True)
    bpy.context.view_layer.objects.active=objs[0];bpy.ops.object.join()
    t=bpy.context.object;t.name=name;bpy.ops.object.transform_apply(location=True,rotation=True,scale=True)
    for g in list(t.vertex_groups): t.vertex_groups.remove(g)
    G={}
    for v in t.data.vertices:
        n=groupfn(v.co); G.setdefault(n,t.vertex_groups.new(name=n)).add([v.index],1,'REPLACE')
    t.parent=arm;t.matrix_parent_inverse=arm.matrix_world.inverted();t.modifiers.new('Armature','ARMATURE').object=arm
bind(parts,'Muetze_Details',lambda c:'head')
bind(chest,'Rucksack_Details',lambda c:'UpperChest')
arm.data.pose_position='POSE'
bpy.ops.object.select_all(action='SELECT')
bpy.ops.export_scene.fbx(filepath=OUT,add_leaf_bones=False,bake_anim=False)
bpy.ops.wm.save_as_mainfile(filepath=OUT.replace('.fbx','.blend'))
print('OK',OUT)
