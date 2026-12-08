import bpy, math, random, sys
from mathutils import Vector
random.seed(3); OUT=sys.argv[1]
bpy.ops.wm.read_factory_settings(use_empty=True)
sc=bpy.context.scene; sc.render.engine='CYCLES'; sc.cycles.device='CPU'; sc.cycles.samples=110; sc.cycles.use_denoising=True
sc.render.resolution_x,sc.render.resolution_y=1600,900
sc.view_settings.view_transform='AgX'; sc.view_settings.look='AgX - Punchy'
def mat(n,c,r=0.6,m=0,emit=None,es=0,tr=0):
    x=bpy.data.materials.new(n); x.use_nodes=True; b=x.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value=(*c,1); b.inputs['Roughness'].default_value=r; b.inputs['Metallic'].default_value=m
    if tr: b.inputs['Transmission Weight'].default_value=tr
    if emit: b.inputs['Emission Color'].default_value=(*emit,1); b.inputs['Emission Strength'].default_value=es
    return x
def add(op,mt,**k):
    op(**k); o=bpy.context.object; o.data.materials.append(mt); return o
w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True
bg=w.node_tree.nodes['Background']; bg.inputs[0].default_value=(0.02,0.04,0.1,1); bg.inputs[1].default_value=0.6
stone=mat('stone',(0.28,0.25,0.22),0.9); wood=mat('wood',(0.42,0.24,0.11),0.45); iron=mat('iron',(0.03,0.03,0.035),0.35,0.9)
brass=mat('brass',(0.8,0.55,0.2),0.25,1.0); paper=mat('paper',(0.8,0.75,0.6),0.9)
# room: cylinder wall seen from inside
wall=add(bpy.ops.mesh.primitive_cylinder_add,stone,vertices=64,radius=4.2,depth=4.5,end_fill_type='NOTHING',location=(0,0,2.25))
bpy.context.view_layer.objects.active=wall
import bmesh
bm=bmesh.new(); bm.from_mesh(wall.data); bmesh.ops.reverse_faces(bm,faces=bm.faces); bm.to_mesh(wall.data); bm.free()
floor=add(bpy.ops.mesh.primitive_circle_add,mat('floor',(0.30,0.16,0.07),0.5),vertices=64,radius=4.2,fill_type='NGON',location=(0,0,0))
ceil=add(bpy.ops.mesh.primitive_circle_add,stone,vertices=64,radius=4.2,fill_type='NGON',location=(0,0,4.5)); ceil.rotation_euler=(math.pi,0,0)
# floor planks via bump
bn=wood.node_tree.nodes.new('ShaderNodeBump'); wv=wood.node_tree.nodes.new('ShaderNodeTexWave'); wv.inputs['Scale'].default_value=9; wv.bands_direction='X'
wood.node_tree.links.new(wv.outputs[0],bn.inputs['Height']); wood.node_tree.links.new(bn.outputs[0],wood.node_tree.nodes['Principled BSDF'].inputs['Normal'])
# window with night sky (emissive pane) set into the wall at +y
win=add(bpy.ops.mesh.primitive_cube_add,mat('sky',(0.05,0.1,0.3),1,emit=(0.12,0.2,0.5),es=1.4),size=1,location=(0,4.05,2.3)); win.scale=(1.3,0.08,1.7)
for dx in (-0.65,0,0.65):
    add(bpy.ops.mesh.primitive_cube_add,iron,size=1,location=(dx,3.97,2.3)).scale=(0.05,0.06,1.7)
for dz in (1.45,2.3,3.15):
    add(bpy.ops.mesh.primitive_cube_add,iron,size=1,location=(0,3.97,dz)).scale=(1.3,0.06,0.05)
# desk + chair-less setup
desk=add(bpy.ops.mesh.primitive_cube_add,wood,size=1,location=(0.4,2.6,0.8)); desk.scale=(2.2,1.0,0.12); desk.location.z=0.95
for sx in (-1,1):
    for sy in (-1,1):
        add(bpy.ops.mesh.primitive_cube_add,wood,size=1,location=(0.4+sx*0.95,2.6+sy*0.4,0.47)).scale=(0.1,0.1,0.95)
# notebook, brass lamp, merrowite crystal cluster
add(bpy.ops.mesh.primitive_cube_add,paper,size=1,location=(-0.2,2.45,1.04)).scale=(0.5,0.36,0.04)
add(bpy.ops.mesh.primitive_cylinder_add,brass,vertices=32,radius=0.14,depth=0.35,location=(-0.45,2.75,1.2))
lamp=add(bpy.ops.mesh.primitive_uv_sphere_add,mat('flame',(1,.7,.3),.2,emit=(1,.7,.25),es=40),radius=0.1,location=(-0.45,2.75,1.45))
bpy.ops.object.light_add(type='POINT',location=(-0.45,2.75,1.5)); L=bpy.context.object; L.data.energy=450; L.data.color=(1,.7,.35); L.data.shadow_soft_size=0.1
cr=mat('mer',(0.2,0.9,1),0.12,emit=(0.2,0.85,1),es=9,tr=0.4)
for i,(dx,dy,h,t) in enumerate([(0,0,0.5,0),(0.12,0.05,0.34,0.4),(-0.1,0.06,0.28,-0.45),(0.04,-0.1,0.22,0.2)]):
    o=add(bpy.ops.mesh.primitive_cone_add,cr,vertices=6,radius1=0.07,radius2=0.01,depth=h,location=(1.0+dx,2.55+dy,1.01+h/2)); o.rotation_euler=(t,t*0.5,0)
bpy.ops.object.light_add(type='POINT',location=(1.0,2.55,1.4)); L=bpy.context.object; L.data.energy=250; L.data.color=(0.2,0.85,1)
# a ghostly "afterimage" figure: translucent cyan standing silhouette near centre
gh=mat('ghost',(0.4,0.9,1),0.2,emit=(0.3,0.8,1),es=1.5,tr=1.0); gh.node_tree.nodes['Principled BSDF'].inputs['Alpha'].default_value=0.25
add(bpy.ops.mesh.primitive_cone_add,gh,vertices=32,radius1=0.38,radius2=0.16,depth=1.2,location=(-1.6,1.2,0.6))
add(bpy.ops.mesh.primitive_uv_sphere_add,gh,radius=0.17,location=(-1.6,1.2,1.38))
# ceiling beam hint + brass pipe
for a in (0,60,120): 
    b_=add(bpy.ops.mesh.primitive_cube_add,wood,size=1,location=(0,0,4.35)); b_.scale=(8,0.25,0.25); b_.rotation_euler=(0,0,math.radians(a))
bpy.ops.object.light_add(type='AREA',location=(0,3.6,2.4)); A=bpy.context.object; A.data.energy=1500; A.data.size=3; A.data.color=(0.4,0.55,1); A.rotation_euler=(math.radians(90),0,math.radians(180)); 
bpy.ops.object.light_add(type='POINT',location=(0,-1,3.8)); bpy.context.object.data.energy=500; bpy.context.object.data.color=(0.6,0.7,1)
bpy.ops.object.camera_add(location=(0,-3.2,1.7)); cam=bpy.context.object; sc.camera=cam; cam.data.lens=22
cam.rotation_euler=(Vector((0.2,3,1.4))-cam.location).to_track_quat('-Z','Y').to_euler()
cam.data.dof.use_dof=True; cam.data.dof.focus_distance=6.2; cam.data.dof.aperture_fstop=5.6
ng=bpy.data.node_groups.new('c','CompositorNodeTree'); sc.compositing_node_group=ng
rl=ng.nodes.new('CompositorNodeRLayers'); gl=ng.nodes.new('CompositorNodeGlare'); ng.interface.new_socket('Image',in_out='OUTPUT',socket_type='NodeSocketColor'); go=ng.nodes.new('NodeGroupOutput')
gl.inputs['Type'].default_value='Fog Glow'; gl.inputs['Threshold'].default_value=0.8; gl.inputs['Strength'].default_value=0.5
ng.links.new(rl.outputs[0],gl.inputs[0]); ng.links.new(gl.outputs[0],go.inputs[0])
sc.render.filepath=OUT; bpy.ops.render.render(write_still=True)
