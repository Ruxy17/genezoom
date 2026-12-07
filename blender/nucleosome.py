import sys; sys.path.insert(0,__import__('os').path.dirname(__import__('os').path.abspath(__file__)))
import bpy, math, random
from mathutils import Vector, Matrix
from gzlib import *
s=reset(); random.seed(7)
M=dna_mats()
HC={'H3':(.36,.55,1.0),'H4':(.35,.85,.55),'H2A':(1.0,.80,.35),'H2B':(1.0,.42,.45)}
HM={k:mat(k,c,rough=.55,coat=.2,sss=.6) for k,c in HC.items()}
def octamer(M4, tag):
    """Octâmero de histonas: tetrâmero (H3-H4)2 ao centro + 2 dímeros H2A-H2B, em metaballs."""
    objs=[]; rng=random.Random(hash(tag)&0xffff)
    layout=[]  # (histona, ângulo, z)
    for side,z in ((0,.95),(1,-.95)):
        base=side*math.pi
        layout+= [('H3',base+0.0,z*.55),('H4',base+.9,z*.8),('H2A',base+1.9,z),('H2B',base+2.7,z*.9)]
    for h,a,z in layout:
        mb=bpy.data.metaballs.new(f'{tag}{h}{a:.1f}'); mb.resolution=.22; mb.render_resolution=.12; mb.threshold=.6
        cx,cy=2.15*math.cos(a),2.15*math.sin(a)
        for k in range(7):
            e=mb.elements.new(); e.radius=1.25+rng.random()*.35
            f=1. if k<5 else .35   # dois lóbulos voltados para o centro: disco compacto
            e.co=(cx*f+rng.uniform(-.75,.75),cy*f+rng.uniform(-.75,.75),z+rng.uniform(-.45,.45))
        o=link(bpy.data.objects.new(f'{tag}_{h}',mb)); o.matrix_world=M4; o.data.materials.append(HM[h]); objs.append(o)
        # cauda N-terminal flexível (local de marcas epigenéticas)
        if h in ('H3','H4') :
            cu=bpy.data.curves.new('tail','CURVE'); cu.dimensions='3D'; cu.bevel_depth=.09; cu.bevel_resolution=2; cu.use_fill_caps=True
            sp=cu.splines.new('BEZIER'); n=5; sp.bezier_points.add(n-1)
            p=Vector((cx*1.35,cy*1.35,z*1.6)); d=Vector((cx,cy,z*2)).normalized()
            for i,bp in enumerate(sp.bezier_points):
                bp.co=p; bp.handle_left_type=bp.handle_right_type='AUTO'
                d=(d+Vector((rng.uniform(-.7,.7),rng.uniform(-.7,.7),rng.uniform(-.7,.7)))).normalized(); p=p+d*1.1
            t=link(bpy.data.objects.new(f'{tag}_{h}_cauda',cu)); t.matrix_world=M4; t.data.materials.append(HM[h]); objs.append(t)
    return objs
def nucleosome(M4, tag, linker=6., seed=1):
    turns=1.65; R=4.2; pitch=2.5; n=400
    pts=[]
    for i in range(n+1):
        t=i/n; a=-2*math.pi*turns*t+math.pi*.82; z=-pitch*turns/2+pitch*turns*t
        pts.append(Vector((R*math.cos(a),R*math.sin(a),z)))
    t0=(pts[0]-pts[1]).normalized(); t1=(pts[-1]-pts[-2]).normalized()
    pre=[pts[0]+t0*linker*(k/20) for k in range(20,0,-1)]; post=[pts[-1]+t1*linker*(k/20) for k in range(1,21)]
    center=[M4@p for p in pre+pts+post]
    rr=random.Random(seed)
    objs=dna_along(center, rr.random, name=tag, mats=M, bb_r=.2, base=(.3,.09), phos=False)
    return objs+octamer(M4,tag)
allobjs=nucleosome(Matrix.Identity(4),'n0',linker=14.)
# nucleossomas vizinhos desfocados ao fundo
for k,(loc,rot) in enumerate([]):  # sem vizinhos: deixa espaço para texto
    Mk=Matrix.Translation(loc)@Matrix.Rotation(rot[0],4,'X')@Matrix.Rotation(rot[1],4,'Y')@Matrix.Rotation(rot[2],4,'Z')
    nucleosome(Mk,f'n{k+1}',linker=7.,seed=k+3)
glow_backdrop((3,60,-4),45,(.12,.18,.40))
cam=camera((12,-22,27),(.3,1,0),lens=55,dof=(37.,1.8))
three_point(3.)
import os
if not os.environ.get('NORENDER'): render('nucleosome')
# metaballs não passam para glTF: converter cada família em malha
dg=bpy.context.evaluated_depsgraph_get(); out=[]
for o in allobjs:
    if o.type=='META':
        me=bpy.data.meshes.new_from_object(o.evaluated_get(dg))
        if len(me.vertices)==0: continue
        n=link(bpy.data.objects.new(o.name+'_malha',me)); n.matrix_world=o.matrix_world; n.data.materials.append(o.data.materials[0]); out.append(n)
        for p in me.polygons: p.use_smooth=True
    else: out.append(o)
export_glb('nucleosome', out)
