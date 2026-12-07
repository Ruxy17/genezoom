import sys; sys.path.insert(0,__import__('os').path.dirname(__import__('os').path.abspath(__file__)))
import bpy, bmesh, math
from mathutils import Vector, Matrix
from gzlib import *
s = reset()
SEQ='ATGGTGCACCTGACTCCTGAGGAGAAGTCTGCCGTTACTGCCCTGTGG'
PAIR={'A':'T','T':'A','C':'G','G':'C'}
N=len(SEQ); RISE=.34; TW=math.radians(34.3); R=1.0; OFF=math.radians(150)
z0=-N*RISE/2
def P(i, strand, r=R):
    a=i*TW+(OFF if strand else 0); return Vector((r*math.cos(a), r*math.sin(a), z0+i*RISE+(0.0)))
mats={b:mat('base'+b, COL[b], rough=.3, coat=.5) for b in 'ATCG'}
mback=[mat('bb1',(.62,.70,.92),rough=.3,coat=.8,sss=.3), mat('bb2',(.70,.62,.92),rough=.3,coat=.8,sss=.3)]
mphos=mat('phos',(.95,.97,1.0),rough=.2,coat=1.)
objs=[]
# esqueleto açúcar-fosfato: curva suave
for st in (0,1):
    cu=bpy.data.curves.new('bb','CURVE'); cu.dimensions='3D'; cu.bevel_depth=.11; cu.bevel_resolution=4; cu.resolution_u=8; cu.use_fill_caps=True
    sp=cu.splines.new('NURBS'); pts=[P(i,st) for i in range(-1,N+1)]
    sp.points.add(len(pts)-1)
    for p,v in zip(sp.points,pts): p.co=(*v,1)
    sp.use_endpoint_u=True; sp.order_u=4
    o=link(bpy.data.objects.new('backbone%d'%st,cu)); o.data.materials.append(mback[st]); objs.append(o)
# fosfatos e bases
bm_p=bmesh.new(); bmb={b:bmesh.new() for b in 'ATCG'}
for i,b in enumerate(SEQ):
    for st,base in ((0,b),(1,PAIR[b])):
        p=P(i,st); bmesh.ops.create_icosphere(bm_p,subdivisions=2,radius=.15,matrix=Matrix.Translation(p))
    a=P(i,0,.92); c=P(i,1,.92); mid=(a+c)/2
    for st,(p0,base) in enumerate(((a,b),(c,PAIR[b]))):
        d=mid-p0; L=d.length-.03; ctr=p0+d.normalized()*L/2
        rot=d.to_track_quat('X','Z').to_matrix().to_4x4()
        g=bmesh.ops.create_cube(bmb[base],size=1,matrix=Matrix.Translation(ctr)@rot@Matrix.Diagonal((L,.34,.11,1)))
for b,bmx in bmb.items():
    me=bpy.data.meshes.new('b'+b); bmx.to_mesh(me); o=link(bpy.data.objects.new('base_'+b,me)); o.data.materials.append(mats[b])
    md=o.modifiers.new('bev','BEVEL'); md.width=.025; md.segments=3; objs.append(o)
me=bpy.data.meshes.new('ph'); bm_p.to_mesh(me); o=link(bpy.data.objects.new('fosfatos',me)); o.data.materials.append(mphos); objs.append(o)
for o in objs:
    if o.type=='MESH':
        for p in o.data.polygons: p.use_smooth=True
# composição: hélice inclinada na diagonal
root=bpy.data.objects.new('helix',None); link(root)
for o in objs: o.parent=root
root.rotation_euler=(math.radians(12),math.radians(62),0)
camera((0,-13,1.5),(0,0,0),lens=50,dof=(13,2.8))
bg=bpy.data.meshes.new('bg'); bm=bmesh.new(); bmesh.ops.create_circle(bm,cap_ends=True,segments=64,radius=14); bm.to_mesh(bg)
bo=link(bpy.data.objects.new('glow',bg)); bo.location=(2,25,-2); bo.rotation_euler=(math.radians(90),0,0)
gm=bpy.data.materials.new('glow'); gm.use_nodes=True; nt=gm.node_tree; nt.nodes.remove(nt.nodes['Principled BSDF'])
em=nt.nodes.new('ShaderNodeEmission'); tc=nt.nodes.new('ShaderNodeTexCoord'); gr=nt.nodes.new('ShaderNodeTexGradient'); gr.gradient_type='SPHERICAL'
cr=nt.nodes.new('ShaderNodeValToRGB'); cr.color_ramp.elements[0].color=(0,0,0,1); cr.color_ramp.elements[1].color=(*srgb((.16,.22,.45)),1)
mp=nt.nodes.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value=(1/14,1/14,1)
nt.links.new(tc.outputs['Object'],mp.inputs[0]); nt.links.new(mp.outputs[0],gr.inputs[0]); nt.links.new(gr.outputs[1] if len(gr.outputs)>1 else gr.outputs[0],cr.inputs[0]); nt.links.new(cr.outputs[0],em.inputs[0])
nt.links.new(em.outputs[0],nt.nodes['Material Output'].inputs[0]); bo.data.materials.append(gm); bo.visible_shadow=False
three_point(1.4)
import os
if not os.environ.get('NORENDER'): render('helix')
# GLB: modelo leve, com eixo vertical
root.rotation_euler=(0,0,0)
for o in objs:
    if o.type=='CURVE': o.data.resolution_u=4; o.data.bevel_resolution=2
export_glb('dna_helix', objs)
