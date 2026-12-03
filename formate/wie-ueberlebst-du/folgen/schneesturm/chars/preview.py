import bpy,sys,math
from mathutils import Vector
bpy.ops.wm.open_mainfile(filepath=sys.argv[-2])
for a in bpy.data.armatures: a.pose_position='REST'
sc=bpy.context.scene
m=[o for o in bpy.data.objects if o.type=='MESH']
bpy.context.view_layer.update()
cam=bpy.data.objects.new('cam',bpy.data.cameras.new('c'));sc.collection.objects.link(cam);sc.camera=cam
cam.data.type='ORTHO'
sc.render.engine='BLENDER_WORKBENCH';sc.display.shading.light='STUDIO';sc.display.shading.color_type='MATERIAL'
sc.render.resolution_x=500;sc.render.resolution_y=800
for name,ang,c,os_ in [('front',0,Vector((0,0,5.2)),11.5),('q',35,Vector((0,0,5.2)),11.5),('side',90,Vector((0,0,5.2)),11.5),('back',180,Vector((0,0,5.2)),11.5),('head',25,Vector((0,0,9.6)),2.6),('headb',150,Vector((0,0,8.6)),4.0)]:
    a=math.radians(ang); cam.data.ortho_scale=os_
    cam.location=c+Vector((math.sin(a)*-20,-math.cos(a)*20,0))
    cam.rotation_euler=(c-cam.location).to_track_quat('-Z','Y').to_euler()
    sc.render.filepath=f'{sys.argv[-1]}_{name}.png';bpy.ops.render.render(write_still=True)
