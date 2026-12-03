import bpy,sys,math
from mathutils import Vector
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.fbx(filepath=sys.argv[1])
sc=bpy.context.scene
m=[o for o in bpy.data.objects if o.type=='MESH']
pts=[o.matrix_world@Vector(c) for o in m for c in o.bound_box]
mn=Vector([min(p[i] for p in pts) for i in range(3)]);mx=Vector([max(p[i] for p in pts) for i in range(3)])
c=(mn+mx)/2;h=max(mx-mn)
print(mn,mx)
cam=bpy.data.objects.new('cam',bpy.data.cameras.new('c'));sc.collection.objects.link(cam);sc.camera=cam
cam.data.type='ORTHO';cam.data.ortho_scale=h*1.15
sc.render.engine='BLENDER_WORKBENCH';sc.display.shading.light='STUDIO';sc.display.shading.color_type='MATERIAL'
sc.render.resolution_x=600;sc.render.resolution_y=800
up=2 if (mx-mn).z==h else 1
for name,ang in [('front',0),('side',90),('q',35),('back',180)]:
    a=math.radians(ang)
    if up==2:
        cam.location=c+Vector((math.sin(a)*-20,-math.cos(a)*20,0)) if True else 0
    else:
        cam.location=c+Vector((math.sin(a)*20,0,math.cos(a)*20))
    d=c-cam.location;cam.rotation_euler=d.to_track_quat('-Z','Y').to_euler()
    sc.render.filepath=f'{sys.argv[2]}_{name}.png';bpy.ops.render.render(write_still=True)
