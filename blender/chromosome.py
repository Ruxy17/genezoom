import sys; sys.path.insert(0,__import__('os').path.dirname(__import__('os').path.abspath(__file__)))
import bpy, math, random
from mathutils import Vector, Matrix, noise
from gzlib import *
s=reset()
def chrom_mat():
    m=bpy.data.materials.new('chrom'); m.use_nodes=True; nt=m.node_tree; b=nt.nodes['Principled BSDF']
    tc=nt.nodes.new('ShaderNodeTexCoord'); mp=nt.nodes.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value=(0,0,1.)
    nz=nt.nodes.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value=.75; nz.inputs['Detail'].default_value=1.
    cr=nt.nodes.new('ShaderNodeValToRGB'); cr.color_ramp.interpolation='EASE'
    e=cr.color_ramp.elements; e[0].position=.42; e[0].color=(*srgb((.90,.86,1.0)),1); e[1].position=.58; e[1].color=(*srgb((.48,.36,.88)),1)
    nt.links.new(tc.outputs['Object'],mp.inputs[0]); nt.links.new(mp.outputs[0],nz.inputs[0]); nt.links.new(nz.outputs[0],cr.inputs[0])
    nt.links.new(cr.outputs[0],b.inputs['Base Color'])
    b.inputs['Roughness'].default_value=.55; b.inputs['Subsurface Weight'].default_value=.5; b.inputs['Subsurface Scale'].default_value=.15
    b.inputs['Coat Weight'].default_value=.25
    # relevo fino de fibra enrolada
    bump=nt.nodes.new('ShaderNodeBump'); bump.inputs['Strength'].default_value=.35
    vz=nt.nodes.new('ShaderNodeTexNoise'); vz.inputs['Scale'].default_value=14; vz.inputs['Detail'].default_value=6
    nt.links.new(tc.outputs['Object'],vz.inputs[0]); nt.links.new(vz.outputs[0],bump.inputs['Height']); nt.links.new(bump.outputs[0],b.inputs['Normal'])
    return m
CM=chrom_mat()
def chromatid(side, name):
    cu=bpy.data.curves.new(name,'CURVE'); cu.dimensions='3D'; cu.bevel_depth=1.; cu.bevel_resolution=8; cu.resolution_u=24; cu.use_fill_caps=True
    sp=cu.splines.new('BEZIER')
    P=[(1.05,0,4.0,.55),(.85,0,3.1,.9),(.45,0,1.1,.82),(.33,0,0,.46),(.5,0,-1.4,.85),(1.0,0,-4.5,.92),(1.45,.0,-7.2,.86),(1.6,0,-8.0,.5)]
    sp.bezier_points.add(len(P)-1)
    for bp,(x,y,z,r) in zip(sp.bezier_points,P):
        bp.co=(side*x,y,z); bp.radius=r; bp.handle_left_type=bp.handle_right_type='AUTO'
    o=link(bpy.data.objects.new(name,cu))
    dg=bpy.context.evaluated_depsgraph_get(); me=bpy.data.meshes.new_from_object(o.evaluated_get(dg))
    bpy.data.objects.remove(o)
    o=link(bpy.data.objects.new(name,me))
    # superfície irregular, como cromatina muito compactada
    tex=bpy.data.textures.new('cl','CLOUDS'); tex.noise_scale=.35; tex.noise_depth=2
    sub=o.modifiers.new('sub','SUBSURF'); sub.levels=sub.render_levels=1
    d=o.modifiers.new('disp','DISPLACE'); d.texture=tex; d.strength=.22; d.mid_level=.5; d.texture_coords='LOCAL'
    for p in me.polygons: p.use_smooth=True
    o.data.materials.append(CM); return o
c1=chromatid(1,'cromatide_1'); c2=chromatid(-1,'cromatide_2')
# centrómero: cinetocoro discreto
cen=bpy.data.meshes.new('cen'); import bmesh; bm=bmesh.new(); bmesh.ops.create_uvsphere(bm,u_segments=32,v_segments=16,radius=.42); bm.to_mesh(cen)
co=link(bpy.data.objects.new('centromero',cen)); co.scale=(1.5,.9,.7)
for p in cen.polygons: p.use_smooth=True
co.data.materials.append(mat('cent',(1.0,.55,.7),rough=.4,sss=.4))
# fibra de cromatina a desenrolar-se da ponta do braço longo (solenoide → "contas num fio")
pts=[]; base0=Vector((-1.6,0,-8.05)); 
for i in range(900):
    t=i/899; L=t*9.
    axis=base0+Vector((-L*1.0,-L*.3,-L*.15+ math.sin(t*4)*.9))
    r=.42*(1-t)**.8+.05; a=i*.24
    # frame aproximado
    pts.append(axis+Vector((math.cos(a)*r,math.sin(a)*r*.6,math.sin(a)*r*.6)))
cu=bpy.data.curves.new('fibra','CURVE'); cu.dimensions='3D'; cu.bevel_depth=.075; cu.bevel_resolution=3; cu.use_fill_caps=True
sp=cu.splines.new('POLY'); sp.points.add(len(pts)-1)
for p,v in zip(sp.points,pts): p.co=(*v,1)
fo=link(bpy.data.objects.new('fibra',cu)); fo.data.materials.append(mat('fib',(.78,.72,1.0),rough=.35,sss=.3,coat=.6))
# nucleossomas ao longo da parte final da fibra
bm=bmesh.new()
for i in range(500,900,22):
    bmesh.ops.create_uvsphere(bm,u_segments=16,v_segments=10,radius=.16,matrix=Matrix.Translation(pts[i])@Matrix.Diagonal((1,1,.7,1)))
nm=bpy.data.meshes.new('nuc'); bm.to_mesh(nm); no=link(bpy.data.objects.new('nucleossomas',nm)); no.data.materials.append(mat('nucm',(1.0,.75,.4),rough=.45,sss=.4))
for p in nm.polygons: p.use_smooth=True
root=bpy.data.objects.new('cromossoma',None); link(root)
for o in (c1,c2,co,fo,no): o.parent=root
root.rotation_euler=(0,math.radians(-28),math.radians(-15)); root.location=(3.5,0,2.2)
glow_backdrop((3,60,0),40,(.10,.08,.26))
camera((0,-42,1.5),(0,0,-1.5),lens=50,dof=(42,4.))
three_point(2.8)
import os
if not os.environ.get('NORENDER'): render('chromosome')
root.rotation_euler=(0,0,0); root.location=(0,0,0)
export_glb('chromosome',[c1,c2,co,fo,no])
