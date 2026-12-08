import bpy, bmesh, math, random, sys
from mathutils import Vector
random.seed(7)
OUT = sys.argv[1]; MODE = sys.argv[2]  # 'hero' or 'icon'
bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
sc.render.engine = 'CYCLES'
sc.cycles.device = 'CPU'
sc.cycles.samples = 96
sc.cycles.use_denoising = True
import os
SHOT=os.environ.get('SHOT','')
sc.render.resolution_x, sc.render.resolution_y = (1600, 900) if MODE=='hero' else ((1280,720) if MODE=='trailer' else (1024, 1024))
if MODE=='trailer': sc.cycles.samples=40
if MODE=='shot': sc.render.resolution_x, sc.render.resolution_y = 1920,1080; sc.cycles.samples=64
sc.view_settings.view_transform = 'AgX'
sc.view_settings.look = 'AgX - Punchy'

def mat(name, color, rough=0.5, metal=0.0, emit=None, es=0, trans=0):
    m = bpy.data.materials.new(name); m.use_nodes = True
    b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (*color,1)
    b.inputs['Roughness'].default_value = rough
    b.inputs['Metallic'].default_value = metal
    if trans: b.inputs['Transmission Weight'].default_value = trans
    if emit:
        b.inputs['Emission Color'].default_value = (*emit,1)
        b.inputs['Emission Strength'].default_value = es
    return m

def noise_disp(obj, scale, strength, sub=5):
    mod = obj.modifiers.new('sub','SUBSURF'); mod.levels=sub; mod.render_levels=sub; mod.subdivision_type='SIMPLE'
    t = bpy.data.textures.new('n'+obj.name,'CLOUDS'); t.noise_scale=scale; t.noise_depth=4
    d = obj.modifiers.new('d','DISPLACE'); d.texture=t; d.strength=strength; d.mid_level=0.5

# ---- world: dusk sky
w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes=True
nt = w.node_tree; nt.nodes.clear()
tc = nt.nodes.new('ShaderNodeTexCoord'); sep = nt.nodes.new('ShaderNodeSeparateXYZ')
ramp = nt.nodes.new('ShaderNodeValToRGB'); bg = nt.nodes.new('ShaderNodeBackground'); out = nt.nodes.new('ShaderNodeOutputWorld')
nt.links.new(tc.outputs['Generated'], sep.inputs[0]) if False else None
mp = nt.nodes.new('ShaderNodeMapRange'); mp.inputs[1].default_value=-0.05; mp.inputs[2].default_value=0.6
nt.links.new(tc.outputs['Window'] if False else tc.outputs['Object'], sep.inputs[0])
# use normal-like direction via Object coords of a sphere: Z of normalized vector
vn = nt.nodes.new('ShaderNodeVectorMath'); vn.operation='NORMALIZE'
nt.links.new(tc.outputs['Object'], vn.inputs[0]); nt.links.new(vn.outputs[0], sep.inputs[0])
nt.links.new(sep.outputs['Z'], mp.inputs[0]); nt.links.new(mp.outputs[0], ramp.inputs[0])
cr = ramp.color_ramp; cr.elements[0].position=0.0; cr.elements[0].color=(0.9,0.38,0.18,1)
e = cr.elements.new(0.35); e.color=(0.30,0.14,0.30,1)
e2 = cr.elements.new(0.7); e2.color=(0.03,0.05,0.14,1)
cr.elements[-1].position=1.0; cr.elements[-1].color=(0.006,0.01,0.04,1)
bg.inputs[1].default_value = 1.0
nt.links.new(ramp.outputs[0], bg.inputs[0]); nt.links.new(bg.outputs[0], out.inputs[0])
# stars
st = nt.nodes.new('ShaderNodeTexNoise'); st.inputs['Scale'].default_value=1500; st.inputs['Detail'].default_value=0
sr = nt.nodes.new('ShaderNodeValToRGB'); sr.color_ramp.elements[0].position=0.80; sr.color_ramp.elements[1].position=0.815
sr.color_ramp.elements[1].color=(6,6,7,1)
nt.links.new(vn.outputs[0], st.inputs['Vector'])
nt.links.new(st.outputs['Fac'], sr.inputs[0])
add = nt.nodes.new('ShaderNodeMix'); add.data_type='RGBA'; add.blend_type='ADD'; add.inputs[0].default_value=1
sm = nt.nodes.new('ShaderNodeMath'); sm.operation='MULTIPLY'
nt.links.new(sep.outputs['Z'], sm.inputs[0]); sm.inputs[1].default_value=2.0
nt.links.new(sr.outputs[0], add.inputs[7]); nt.links.new(ramp.outputs[0], add.inputs[6])
nt.links.new(add.outputs[2], bg.inputs[0])
# stars only upper: mask by ramp factor
mask = nt.nodes.new('ShaderNodeMapRange'); mask.inputs[1].default_value=0.25; mask.inputs[2].default_value=0.55
nt.links.new(sep.outputs['Z'], mask.inputs[0])
mul = nt.nodes.new('ShaderNodeMix'); mul.data_type='RGBA'; mul.blend_type='MULTIPLY'; mul.inputs[0].default_value=1
nt.links.new(sr.outputs[0], mul.inputs[6]); 
mk = nt.nodes.new('ShaderNodeCombineColor'); 
for i in range(3): nt.links.new(mask.outputs[0], mk.inputs[i])
nt.links.new(mk.outputs[0], mul.inputs[7]); nt.links.new(mul.outputs[2], add.inputs[7])

# ---- sea
bpy.ops.mesh.primitive_plane_add(size=400, location=(0,0,0)); sea=bpy.context.object; sea.name='Sea'
wm = mat('Sea',(0.012,0.05,0.085),0.04,0.0); sea.data.materials.append(wm)
b = wm.node_tree.nodes['Principled BSDF']; b.inputs['Coat Weight'].default_value=0.6
# bump ripples: two scales for swell + chop
nt_=wm.node_tree
def bump(scale,strength,prev=None,detail=6):
    tn=nt_.nodes.new('ShaderNodeTexNoise'); tn.inputs['Scale'].default_value=scale; tn.inputs['Detail'].default_value=detail
    mp=nt_.nodes.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value=(1,4,1)   # stretch along view for swell look
    tc=nt_.nodes.new('ShaderNodeTexCoord'); nt_.links.new(tc.outputs['Object'],mp.outputs[0].node.inputs[0]) if False else nt_.links.new(tc.outputs['Object'],mp.inputs[0])
    nt_.links.new(mp.outputs[0],tn.inputs['Vector'])
    bn=nt_.nodes.new('ShaderNodeBump'); bn.inputs['Strength'].default_value=strength; bn.inputs['Distance'].default_value=0.6
    nt_.links.new(tn.outputs['Fac'],bn.inputs['Height'])
    if prev: nt_.links.new(prev.outputs[0],bn.inputs['Normal'])
    return bn
b1=bump(0.35,0.9,None,3); b2=bump(2.2,0.45,b1,8)
nt_.links.new(b2.outputs[0], b.inputs['Normal'])
b.inputs['Roughness'].default_value=0.03

# ---- headland rock (displaced icosphere, flattened)
bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=6, radius=1, location=(0,0,-1.2)); rock=bpy.context.object; rock.name='Rock'
rock.scale=(8.5,7.5,4.6)
t = bpy.data.textures.new('rk','VORONOI'); t.noise_scale=0.9; t.noise_intensity=1.2
d = rock.modifiers.new('d','DISPLACE'); d.texture=t; d.strength=0.55; d.mid_level=0.3
t2 = bpy.data.textures.new('rk2','CLOUDS'); t2.noise_scale=0.5
d2 = rock.modifiers.new('d2','DISPLACE'); d2.texture=t2; d2.strength=1.2; d2.mid_level=0.5
rm = mat('Rock',(0.14,0.13,0.14),0.8); rock.data.materials.append(rm)
bpy.ops.object.shade_smooth()

# ---- lighthouse
H=14.0
def cone(name,r1,r2,h,z,verts=64,mt=None):
    bpy.ops.mesh.primitive_cone_add(vertices=verts,radius1=r1,radius2=r2,depth=h,location=(0,0,z)); o=bpy.context.object; o.name=name
    bpy.ops.object.shade_smooth()
    if mt: o.data.materials.append(mt)
    return o
white = mat('Tower',(0.72,0.7,0.66),0.55); red = mat('Band',(0.45,0.05,0.04),0.5)
bandz=[(0,3.6),(3.6,7.2),(7.2,10.8)]
base=3.2; top=2.0
def rad(z): return base+(top-base)*(z/10.8)
for i,(a,b_) in enumerate(bandz):
    cone(f'T{i}', rad(a), rad(b_), b_-a, 1.3+(a+b_)/2, mt=(red if i%2==0 else white))
# galley + gallery rail
cone('Gallery',2.9,2.9,0.35,1.3+10.9,mt=mat('Iron',(0.03,0.03,0.035),0.35,0.9))
for k in range(36):
    a=k/36*2*math.pi
    bpy.ops.mesh.primitive_cylinder_add(vertices=8,radius=0.03,depth=0.9,location=(2.8*math.cos(a),2.8*math.sin(a),1.3+11.55)); bpy.context.object.data.materials.append(bpy.data.materials['Iron'])
bpy.ops.mesh.primitive_torus_add(major_radius=2.8,minor_radius=0.05,major_segments=64,location=(0,0,1.3+12.0)); bpy.context.object.data.materials.append(bpy.data.materials['Iron'])
# lantern room: glass + glowing core
glass = mat('Glass',(0.8,0.9,1),0.0,0.0,trans=1.0); glass.node_tree.nodes['Principled BSDF'].inputs['IOR'].default_value=1.2
cone('Lantern',1.75,1.75,2.6,1.3+11.1+1.3+0.17,mt=glass)
beam_m = mat('Lamp',(1,0.8,0.35),0.2,0,emit=(1,0.72,0.2),es=60)
bpy.ops.mesh.primitive_uv_sphere_add(radius=0.7,location=(0,0,1.3+12.7)); lamp=bpy.context.object; lamp.data.materials.append(beam_m)
# roof
cone('Roof',2.1,0.0,1.4,1.3+14.7,mt=mat('Roof',(0.04,0.04,0.05),0.4,0.8))
bpy.ops.mesh.primitive_uv_sphere_add(radius=0.18,location=(0,0,1.3+15.5)); bpy.context.object.data.materials.append(bpy.data.materials['Iron'])
# door and windows
for z,r in [(5.5,1),(8.5,1),(11.0,1)]:
    bpy.ops.mesh.primitive_cube_add(size=1,location=(rad(z-1.3)*0.97,0,z)); wnd=bpy.context.object; wnd.scale=(0.12,0.3,0.55)
    wnd.data.materials.append(mat('Win',(1,0.7,0.3),0.3,emit=(1,0.65,0.2),es=8))
    wnd.location=(rad(z-1.3)*0.995,0,z)
    wnd.rotation_euler=(0,0,0)

# ---- merrowite crystals (cyan, emissive)
crm = mat('Merrowite',(0.2,0.9,1.0),0.15,0.0,emit=(0.2,0.85,1),es=5,trans=0.4)
def crystal(loc,h,r,tilt):
    bpy.ops.mesh.primitive_cone_add(vertices=6,radius1=r,radius2=r*0.15,depth=h,location=loc); o=bpy.context.object
    o.rotation_euler=tilt; o.data.materials.append(crm); return o
dg=bpy.context.evaluated_depsgraph_get(); dg.update()
def ground(x,y):
    hit,loc,n,_,_,_=bpy.context.scene.ray_cast(dg,(x,y,30),(0,0,-1))
    return (loc.z if hit else None), n
def place(x,y,h,r,spread=0.45):
    z,n=ground(x,y)
    if z is None or z<0.2: return
    o=crystal((x,y,z+h*0.3),h,r,(0,0,0))
    q=Vector((random.uniform(-spread,spread),random.uniform(-spread,spread),1)).normalized()+n*0.6
    o.rotation_euler=q.normalized().to_track_quat('Z','Y').to_euler()
for i in range(70):
    ang=random.uniform(0,2*math.pi); rr=random.uniform(3.6,8.5)
    place(rr*math.cos(ang),rr*math.sin(ang),random.uniform(0.5,1.8),random.uniform(0.1,0.28))
for ang,h in [(-1.2,3.0),(-1.0,2.1),(-1.4,1.8),(-0.6,2.4),(-1.7,2.2),(0.3,2.0)]:
    for k in range(3):
        a2=ang+random.uniform(-0.12,0.12); r2=random.uniform(4.8,6.0)
        place(r2*math.cos(a2),r2*math.sin(a2),h*random.uniform(0.6,1),random.uniform(0.28,0.45),0.35)
crystal_light=[]
for ang in (-1.2,-0.4,-1.9):
    bpy.ops.object.light_add(type='POINT',location=(5.2*math.cos(ang),5.2*math.sin(ang),4.0))
    L=bpy.context.object; L.data.color=(0.2,0.85,1); L.data.energy=5000; L.data.shadow_soft_size=0.5

# ---- lights
# lamp point light
bpy.ops.object.light_add(type='POINT',location=(0,0,1.3+12.7)); L=bpy.context.object; L.data.energy=90000; L.data.color=(1,0.78,0.4); L.data.shadow_soft_size=0.4
# rotating beam: two spot lights aimed to sea
for sgn in (1,-1):
    bpy.ops.object.light_add(type='SPOT',location=(0,0,1.3+12.7))
    S=bpy.context.object; S.data.energy=3.5e6; S.data.spot_size=math.radians(14); S.data.spot_blend=0.6; S.data.color=(1,0.82,0.5)
    S.rotation_euler=(math.radians(90-1.5),0,math.radians(sgn*90+ (-62 if sgn>0 else -62)))
    S.rotation_euler=(math.radians(88.3),0,math.radians(-62 if sgn>0 else 118)+0)
# moon fill
bpy.ops.object.light_add(type='SUN',rotation=(math.radians(60),0,math.radians(200))); S=bpy.context.object; S.data.energy=0.9; S.data.color=(0.55,0.65,1)

# ---- volumetric beam cone (emissive-ish, additive transparent)
def vol_beam(az, length=80, spread=0.10):
    bpy.ops.mesh.primitive_cone_add(vertices=48,radius1=0.15,radius2=length*spread,depth=length,location=(0,0,0))
    o=bpy.context.object; o.name='Beam'
    me=o.data
    for v in me.vertices: v.co.z += length/2
    o.rotation_euler=(math.radians(90-1.2),0,math.radians(az))
    o.location=(0,0,1.3+12.7)
    # cone axis is +z; rotate by x 88.8 deg tips it to -y... orient with az
    m = bpy.data.materials.new('BeamM'); m.use_nodes=True; nt=m.node_tree; nt.nodes.clear()
    em=nt.nodes.new('ShaderNodeEmission'); em.inputs['Color'].default_value=(1,0.78,0.38,1); em.inputs['Strength'].default_value=0.9
    tr=nt.nodes.new('ShaderNodeBsdfTransparent'); mx=nt.nodes.new('ShaderNodeMixShader'); mx.inputs[0].default_value=0.16
    # fade along length via object coords
    tc=nt.nodes.new('ShaderNodeTexCoord'); sp=nt.nodes.new('ShaderNodeSeparateXYZ'); rp=nt.nodes.new('ShaderNodeMapRange')
    rp.inputs[1].default_value=0; rp.inputs[2].default_value=length; rp.inputs[3].default_value=0.22; rp.inputs[4].default_value=0.0
    lw=nt.nodes.new('ShaderNodeLayerWeight'); lw.inputs['Blend'].default_value=0.5
    pw=nt.nodes.new('ShaderNodeMath'); pw.operation='POWER'; pw.inputs[1].default_value=2.2
    nt.links.new(lw.outputs['Facing'],pw.inputs[0])
    ml=nt.nodes.new('ShaderNodeMath'); ml.operation='MULTIPLY'
    nt.links.new(tc.outputs['Object'],sp.inputs[0]); nt.links.new(sp.outputs['Z'],rp.inputs[0])
    nt.links.new(rp.outputs[0],ml.inputs[0]); nt.links.new(pw.outputs[0],ml.inputs[1]); nt.links.new(ml.outputs[0],mx.inputs[0])
    o_=nt.nodes.new('ShaderNodeOutputMaterial')
    nt.links.new(tr.outputs[0],mx.inputs[1]); nt.links.new(em.outputs[0],mx.inputs[2]); nt.links.new(mx.outputs[0],o_.inputs[0])
    o.data.materials.append(m); o.visible_shadow=False
    return o
if MODE in ('hero','trailer','shot'):
    vol_beam(-62); vol_beam(118)
else:
    vol_beam(-62)

# ---- camera
bpy.ops.object.camera_add(); cam=bpy.context.object; sc.camera=cam
def aim(cam, target):
    d=Vector(target)-cam.location; cam.rotation_euler=d.to_track_quat('-Z','Y').to_euler()
SH={'crystals':((7,-13,2.2),(4.5,-3,3.2),45),'lamp':((5,-17,13.2),(0,0,13.6),55),'wide':((-34,-38,13),(0,0,7),24),'low':((-3,-19,1.0),(0,0,10.5),24),'beam':((-2,-12,14.2),(9,-30,13),28)}
if MODE=='shot':
    l,t,ln=SH[SHOT]; cam.location=l; cam.data.lens=ln; aim(cam,t)
elif MODE in ('hero','trailer'):
    cam.location=(-6,-46,6); cam.data.lens=30; aim(cam,(0.5,0,9.2))
else:
    cam.location=(-3,-36,5); cam.data.lens=34; aim(cam,(0,0,8.5))
cam.data.dof.use_dof=True; cam.data.dof.focus_distance=(Vector(SH[SHOT][1])-Vector(SH[SHOT][0])).length if MODE=='shot' else 44; cam.data.dof.aperture_fstop=8

# glow via compositor (Blender 5 API), best effort
try:
    ng = bpy.data.node_groups.new('comp','CompositorNodeTree'); sc.compositing_node_group = ng
    rl = ng.nodes.new('CompositorNodeRLayers'); gl = ng.nodes.new('CompositorNodeGlare')
    ng.interface.new_socket('Image', in_out='OUTPUT', socket_type='NodeSocketColor')
    go = ng.nodes.new('NodeGroupOutput')
    def si(n,v):
        try: gl.inputs[n].default_value=v
        except Exception as ex: print('glare input',n,ex)
    si('Type','Fog Glow'); si('Quality','High'); si('Threshold',0.8); si('Size',0.6); si('Strength',0.5)
    ng.links.new(rl.outputs[0],gl.inputs[0]); ng.links.new(gl.outputs[0],go.inputs[0])
    print('COMPOSITOR OK')
except Exception as ex:
    print('COMPOSITOR FAIL',ex)

if MODE=='trailer':
    N=168; sc.frame_start=1; sc.frame_end=N; sc.render.fps=24
    em=bpy.data.objects.new('Spin',None); sc.collection.objects.link(em); em.location=(0,0,1.3+12.7)
    for o in list(bpy.data.objects):
        if o.name.startswith('Beam') or (o.type=='LIGHT' and o.data.type=='SPOT'):
            mw=o.matrix_world.copy(); o.parent=em; o.matrix_parent_inverse=em.matrix_world.inverted()
    em.rotation_euler=(0,0,0); em.keyframe_insert('rotation_euler',frame=1)
    em.rotation_euler=(0,0,math.radians(-300)); em.keyframe_insert('rotation_euler',frame=N)
    for fc in em.animation_data.action.layers[0].strips[0].channelbags[0].fcurves if hasattr(em.animation_data.action,'layers') else em.animation_data.action.fcurves:
        for kp in fc.keyframe_points: kp.interpolation='LINEAR'
    # camera: slow push-in and rise with slight arc
    tgt=bpy.data.objects.new('Tgt',None); sc.collection.objects.link(tgt); tgt.location=(0.5,0,9.2)
    c=cam.constraints.new('TRACK_TO'); c.target=tgt; c.track_axis='TRACK_NEGATIVE_Z'; c.up_axis='UP_Y'
    cam.location=(-6,-46,6); cam.keyframe_insert('location',frame=1)
    cam.location=(8,-27,10); cam.keyframe_insert('location',frame=N)
    tgt.location=(0.5,0,9.2); tgt.keyframe_insert('location',frame=1)
    tgt.location=(0.3,0,11.2); tgt.keyframe_insert('location',frame=N)
    cam.data.dof.focus_distance=40
    sc.render.image_settings.file_format='PNG'
    sc.render.filepath=OUT+'/f_'
    bpy.ops.render.render(animation=True)
    sys.exit(0)

sc.render.filepath=OUT; sc.render.image_settings.file_format='PNG'
bpy.ops.render.render(write_still=True)
if MODE=='hero':
    bpy.ops.wm.save_as_mainfile(filepath=OUT.replace('.png','.blend'))
