import sys; sys.path.insert(0,__import__('os').path.dirname(__import__('os').path.abspath(__file__)))
import bpy, bmesh, math, random
from mathutils import Vector, Matrix
from gzlib import *
s=reset(); rng=random.Random(4)
def cut(o, size=30):
    b=bpy.data.meshes.new('cutter'); bm=bmesh.new(); bmesh.ops.create_cube(bm,size=size); bm.to_mesh(b)
    c=link(bpy.data.objects.new('cutter',b)); c.location=(size/2-.0,-size/2,size/2); c.hide_render=True; c.hide_viewport=True
    m=o.modifiers.new('cut','BOOLEAN'); m.object=c; m.operation='DIFFERENCE'; m.solver='EXACT'
def sphere(name, r, loc=(0,0,0), sub=5, scale=(1,1,1), m=None):
    me=bpy.data.meshes.new(name); bm=bmesh.new(); bmesh.ops.create_icosphere(bm,subdivisions=sub,radius=r); bm.to_mesh(me)
    for p in me.polygons: p.use_smooth=True
    o=link(bpy.data.objects.new(name,me)); o.location=loc; o.scale=scale
    if m: o.data.materials.append(m)
    return o
def wobble(o, strength, scale):
    t=bpy.data.textures.new('n','CLOUDS'); t.noise_scale=scale
    d=o.modifiers.new('w','DISPLACE'); d.texture=t; d.strength=strength; d.texture_coords='GLOBAL'
def incut(p): return p.x>-.3 and p.y<.3 and p.z>-.3
# membrana plasmática (dupla camada sugerida por solidify)
mem=sphere('membrana',10,sub=5,m=mat('mem',(1.0,.70,.78),rough=.35,sss=.8,coat=.6))
wobble(mem,.6,4.); so=mem.modifiers.new('s','SOLIDIFY'); so.thickness=.35; cut(mem)
# citoplasma (interior visível no corte)
cyt=sphere('citoplasma',9.6,sub=5,m=mat('cyt',(.13,.10,.26),rough=.8,sss=.3)); wobble(cyt,.55,4.)
so=cyt.modifiers.new('s','SOLIDIFY'); so.thickness=.15; cut(cyt)
# núcleo: invólucro nuclear com poros, cromatina, nucléolo
nuc=sphere('nucleo',4.2,loc=(-.6,.6,-.4),sub=5,m=mat('nuc',(.55,.45,1.0),rough=.4,sss=.7,coat=.4)); so=nuc.modifiers.new('s','SOLIDIFY'); so.thickness=.3; cut(nuc)
crm=mat('cromatina',(.75,.55,1.0),rough=.5,sss=.5)
for k in range(140):
    v=Vector((rng.uniform(-1,1),rng.uniform(-1,1),rng.uniform(-1,1)))
    if v.length>1: continue
    p=Vector((-.6,.6,-.4))+v*3.4
    if p.x>-.6+.2 and p.y<.6-.2 and p.z>-.4+.2: continue
    o=sphere('crom',.38+rng.random()*.35,loc=p,sub=2,m=crm,scale=(1,1+rng.random(),1)); o.rotation_euler=(rng.random()*3,rng.random()*3,0)
sphere('nucleolo',1.25,loc=(.1,-.2,.15),sub=3,m=mat('nucleolo',(.95,.35,.65),rough=.5,sss=.6))
pm=mat('poro',(1.0,.85,.5),rough=.4)
for k in range(90):
    v=Vector((rng.gauss(0,1),rng.gauss(0,1),rng.gauss(0,1))).normalized(); p=Vector((-.6,.6,-.4))+v*4.25
    if incut(p+Vector((.6,-.6,.4))) : continue
    me=bpy.data.meshes.new('poro'); bm=bmesh.new(); bmesh.ops.create_cone(bm,cap_ends=True,segments=10,radius1=.22,radius2=.22,depth=.12); bm.to_mesh(me)
    o=link(bpy.data.objects.new('poro',me)); o.location=p; o.rotation_euler=v.to_track_quat('Z','Y').to_euler(); o.data.materials.append(pm)
# mitocôndrias
mm=mat('mito',(1.0,.55,.30),rough=.4,sss=.6,coat=.3)
nt=mm.node_tree; wv=nt.nodes.new('ShaderNodeTexWave'); wv.inputs['Scale'].default_value=2.5; wv.inputs['Distortion'].default_value=3
bp=nt.nodes.new('ShaderNodeBump'); bp.inputs['Strength'].default_value=.6
nt.links.new(wv.outputs['Fac'],bp.inputs['Height']); nt.links.new(bp.outputs[0],nt.nodes['Principled BSDF'].inputs['Normal'])
placed=0
while placed<9:
    p=Vector((rng.uniform(-8,8),rng.uniform(-8,8),rng.uniform(-8,8)))
    if p.length>8 or (p-Vector((-.6,.6,-.4))).length<6.5 : continue
    if incut(p): continue
    o=sphere('mitocondria',1,loc=p,sub=3,m=mm,scale=(1.9,.75,.75)); o.rotation_euler=(rng.random()*3,rng.random()*3,rng.random()*3); wobble(o,.12,.6); placed+=1; print('MITO',tuple(round(v,2) for v in p))
# retículo endoplasmático rugoso: folhas curvas à volta do núcleo, com ribossomas
erm=mat('re',(.45,.75,1.0),rough=.45,sss=.5); rib=mat('ribo',(1.0,.85,.45),rough=.5)
for k,R in enumerate((5.2,5.8,6.4)):
    me=bpy.data.meshes.new('re'); bm=bmesh.new(); bmesh.ops.create_uvsphere(bm,u_segments=48,v_segments=24,radius=R); 
    # manter só uma faixa
    rm=[v for v in bm.verts if not (-.35<v.co.z/R<.55 and (math.atan2(v.co.y,v.co.x)%(2*math.pi))<math.radians(250+k*20) and math.atan2(v.co.y,v.co.x)%(2*math.pi)>math.radians(80))]
    bmesh.ops.delete(bm,geom=rm,context='VERTS'); bm.to_mesh(me)
    o=link(bpy.data.objects.new('RE',me)); o.location=(-.6,.6,-.4); o.data.materials.append(erm)
    for p_ in me.polygons: p_.use_smooth=True
    o.modifiers.new('s','SOLIDIFY').thickness=.12; wobble(o,.35,1.2)
    bm2=bmesh.new()
    for v in me.vertices:
        if rng.random()<.3: bmesh.ops.create_icosphere(bm2,subdivisions=1,radius=.11,matrix=Matrix.Translation(v.co*(1+.03)))
    rm_=bpy.data.meshes.new('rib'); bm2.to_mesh(rm_); ro=link(bpy.data.objects.new('ribossomas',rm_)); ro.location=o.location; ro.data.materials.append(rib)
# complexo de Golgi: cisternas empilhadas
gm=mat('golgi',(.45,.95,.60),rough=.4,sss=.5)
for k in range(5):
    o=sphere('golgi',1,loc=(-5.2+k*.42,-3.6+k*.15,3.0),sub=4,m=gm,scale=(.18,2.4-k*.2,1.2-k*.08)); o.rotation_euler=(0,0,math.radians(30))
    b=o.modifiers.new('b','SIMPLE_DEFORM'); b.deform_method='BEND'; b.angle=math.radians(70); b.deform_axis='Z'
# lisossomas e vesículas
lm=mat('liso',(.95,.45,.95),rough=.3,sss=.5)
for k in range(40):
    p=Vector((rng.uniform(-8.5,8.5),rng.uniform(-8.5,8.5),rng.uniform(-8.5,8.5)))
    if p.length>8.7 or (p-Vector((-.6,.6,-.4))).length<5 or incut(p): continue
    sphere('vesicula',.25+rng.random()*.35,loc=p,sub=2,m=lm); print('VES',tuple(round(v,2) for v in p))
glow_backdrop((-20,60,-10),55,(.14,.10,.30))
camera((33,-38,29),(0,0,-.5),lens=50,dof=(58,6.))
three_point(4.5)
render('cell') if not os.environ.get('NORENDER') else None
export_glb('cell',[o for o in bpy.context.scene.objects if o.type in ('MESH','CURVE') and o.name.split('.')[0] not in ('cutter','glow')])
