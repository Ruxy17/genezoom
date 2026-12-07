import bpy, math, os
from mathutils import Vector
OUT = os.environ.get('GZ_OUT', '/home/user/blender/out')
os.makedirs(OUT, exist_ok=True)
COL = dict(A=(1.0,.78,.35), T=(1.0,.36,.62), C=(.23,.89,.82), G=(.48,.64,1.0))
def srgb(c): return tuple(x**2.2 for x in c)
def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    s = bpy.context.scene
    s.render.engine = 'CYCLES'; s.cycles.device = 'CPU'
    s.cycles.samples = int(os.environ.get('GZ_SAMPLES', 96)); s.cycles.use_denoising = True
    s.render.resolution_x, s.render.resolution_y = 1600, 1000
    s.view_settings.view_transform = 'AgX'; s.view_settings.look = 'AgX - Medium High Contrast'
    w = bpy.data.worlds.new('W'); s.world = w; w.use_nodes = True
    nt = w.node_tree; bg = nt.nodes['Background']
    bg.inputs[0].default_value = (*srgb((.03,.05,.09)),1); bg.inputs[1].default_value = 1.0
    return s
def mat(name, color, rough=.35, metal=0., sss=0., emit=0., alpha=1., coat=.3):
    m = bpy.data.materials.new(name); m.use_nodes = True
    b = m.node_tree.nodes['Principled BSDF']
    c = (*srgb(color),1)
    b.inputs['Base Color'].default_value = c
    b.inputs['Roughness'].default_value = rough
    b.inputs['Metallic'].default_value = metal
    b.inputs['Coat Weight'].default_value = coat
    if sss:
        b.inputs['Subsurface Weight'].default_value = sss
        b.inputs['Subsurface Radius'].default_value = (1,.6,.4)
        b.inputs['Subsurface Scale'].default_value = .2
    if emit:
        b.inputs['Emission Color'].default_value = c; b.inputs['Emission Strength'].default_value = emit
    if alpha < 1:
        b.inputs['Alpha'].default_value = alpha
        m.blend_method = 'BLEND' if hasattr(m,'blend_method') else None
    return m
def link(ob, col=None):
    (col or bpy.context.scene.collection).objects.link(ob); return ob
def area(loc, energy, size=5, color=(1,1,1), rot=(0,0,0)):
    l = bpy.data.lights.new('L','AREA'); l.energy = energy; l.size = size; l.color = color
    o = bpy.data.objects.new('L', l); o.location = loc
    link(o); look_at(o, Vector((0,0,0)) if rot==(0,0,0) else Vector(rot)); return o
def look_at(o, target):
    d = (Vector(target) - o.location); o.rotation_euler = d.to_track_quat('-Z','Y').to_euler()
def camera(loc, target=(0,0,0), lens=50, dof=None):
    c = bpy.data.cameras.new('C'); c.lens = lens
    o = bpy.data.objects.new('C', c); o.location = loc; link(o); look_at(o, Vector(target))
    if dof: c.dof.use_dof = True; c.dof.focus_distance = dof[0]; c.dof.aperture_fstop = dof[1]
    bpy.context.scene.camera = o; return o
def three_point(scale=1.):
    area((6*scale,-6*scale,8*scale), 900*scale**2, 6*scale, (1,.95,.9))
    area((-8*scale,-2*scale,3*scale), 350*scale**2, 8*scale, (.6,.75,1))
    area((0,9*scale,5*scale), 700*scale**2, 6*scale, (.7,.5,1))   # contraluz
def render(name):
    s = bpy.context.scene; s.render.filepath = f'{OUT}/{name}.png'
    s.render.image_settings.file_format = 'PNG'
    bpy.ops.render.render(write_still=True); print('render', s.render.filepath)
def export_glb(name, objs=None):
    if objs is not None:
        bpy.ops.object.select_all(action='DESELECT')
        for o in objs: o.select_set(True)
    bpy.ops.export_scene.gltf(filepath=f'{OUT}/{name}.glb', export_format='GLB',
        use_selection=objs is not None, export_apply=True, export_cameras=False, export_lights=False,
        export_draco_mesh_compression_enable=True, export_draco_mesh_compression_level=7)
    print('glb', os.path.getsize(f'{OUT}/{name}.glb')//1024, 'KB')

# ---------- ADN ao longo de uma linha central qualquer ----------
import bmesh
from mathutils import Matrix
PAIR={'A':'T','T':'A','C':'G','G':'C'}
def resample(pts, step):
    out=[pts[0]]; acc=0.; i=1; prev=pts[0]
    seg=[(pts[k+1]-pts[k]).length for k in range(len(pts)-1)]
    total=sum(seg); n=int(total/step)
    k=0; d=0.
    for j in range(1,n+1):
        target=j*step
        while k<len(seg) and d+seg[k]<target: d+=seg[k]; k+=1
        if k>=len(seg): break
        f=(target-d)/seg[k]; out.append(pts[k].lerp(pts[k+1],f))
    return out
def frames(pts):
    T=[(pts[min(i+1,len(pts)-1)]-pts[max(i-1,0)]).normalized() for i in range(len(pts))]
    n=T[0].orthogonal().normalized(); Ns=[]
    for i,t in enumerate(T):
        if i: 
            q=T[i-1].rotation_difference(t); n=(q@n); n=(n-t*n.dot(t)).normalized()
        Ns.append(n)
    return T,Ns,[t.cross(n) for t,n in zip(T,Ns)]
def dna_along(center, seq_rng, name='dna', R=1.0, bb_r=.13, base=(.34,.11), mats=None, phos=True, caps=True):
    """center: lista de Vector densa. Cria 1 par de bases por 0,34 nm."""
    pts=resample(center,.34); T,N,B=frames(pts)
    TW=math.radians(34.3); OFF=math.radians(150)
    def sp(i,st,r):
        a=i*TW+(OFF if st else 0); return pts[i]+r*(math.cos(a)*N[i]+math.sin(a)*B[i])
    objs=[]
    for st in (0,1):
        cu=bpy.data.curves.new(name+'bb','CURVE'); cu.dimensions='3D'; cu.bevel_depth=bb_r; cu.bevel_resolution=3; cu.resolution_u=4; cu.use_fill_caps=caps
        s_=cu.splines.new('NURBS'); P=[sp(i,st,R) for i in range(len(pts))]; s_.points.add(len(P)-1)
        for p,v in zip(s_.points,P): p.co=(*v,1)
        s_.use_endpoint_u=True; s_.order_u=4
        o=link(bpy.data.objects.new(f'{name}_backbone{st}',cu)); o.data.materials.append(mats['bb'][st]); objs.append(o)
    bmb={b:bmesh.new() for b in 'ATCG'}; bmp=bmesh.new()
    for i in range(len(pts)):
        b='ATCG'[int(seq_rng()*4)]
        a=sp(i,0,R*.92); c=sp(i,1,R*.92); mid=(a+c)/2
        for p0,bs in ((a,b),(c,PAIR[b])):
            d=mid-p0; L=d.length-.03; ctr=p0+d.normalized()*L/2
            rot=d.to_track_quat('X','Z').to_matrix().to_4x4()
            # orientar a face plana da base perpendicular ao eixo
            m=Matrix.Translation(ctr)@rot
            y=(m.to_3x3()@Vector((0,1,0))); 
            bmesh.ops.create_cube(bmb[bs],size=1,matrix=m@Matrix.Diagonal((L,base[0],base[1],1)))
        if phos:
            for st in (0,1): bmesh.ops.create_icosphere(bmp,subdivisions=1,radius=bb_r*1.25,matrix=Matrix.Translation(sp(i,st,R)))
    for b,bmx in bmb.items():
        me=bpy.data.meshes.new(name+b); bmx.to_mesh(me); o=link(bpy.data.objects.new(f'{name}_base{b}',me)); o.data.materials.append(mats[b])
        objs.append(o)
    if phos:
        me=bpy.data.meshes.new(name+'P'); bmp.to_mesh(me); o=link(bpy.data.objects.new(f'{name}_P',me)); o.data.materials.append(mats['P']); objs.append(o)
        for p in me.polygons: p.use_smooth=True
    return objs
def dna_mats():
    m={b:mat('base'+b, COL[b], rough=.3, coat=.5) for b in 'ATCG'}
    m['bb']=[mat('bb1',(.62,.70,.92),rough=.3,coat=.8,sss=.3), mat('bb2',(.70,.62,.92),rough=.3,coat=.8,sss=.3)]
    m['P']=mat('phos',(.95,.97,1.0),rough=.2,coat=1.)
    return m
def glow_backdrop(loc=(2,25,-2), radius=14, color=(.16,.22,.45)):
    bg=bpy.data.meshes.new('bg'); bm=bmesh.new(); bmesh.ops.create_circle(bm,cap_ends=True,segments=64,radius=radius); bm.to_mesh(bg)
    bo=link(bpy.data.objects.new('glow',bg)); bo.location=loc; look_at(bo, Vector((0,0,0))); bo.rotation_euler.rotate_axis('X', math.pi)
    gm=bpy.data.materials.new('glow'); gm.use_nodes=True; nt=gm.node_tree; nt.nodes.remove(nt.nodes['Principled BSDF'])
    em=nt.nodes.new('ShaderNodeEmission'); tc=nt.nodes.new('ShaderNodeTexCoord'); gr=nt.nodes.new('ShaderNodeTexGradient'); gr.gradient_type='SPHERICAL'
    cr=nt.nodes.new('ShaderNodeValToRGB'); cr.color_ramp.elements[0].color=(0,0,0,1); cr.color_ramp.elements[1].color=(*srgb(color),1)
    mp=nt.nodes.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value=(1/radius,1/radius,1)
    nt.links.new(tc.outputs['Object'],mp.inputs[0]); nt.links.new(mp.outputs[0],gr.inputs[0]); nt.links.new(gr.outputs[0],cr.inputs[0]); nt.links.new(cr.outputs[0],em.inputs[0])
    nt.links.new(em.outputs[0],nt.nodes['Material Output'].inputs[0]); bo.data.materials.append(gm); bo.visible_shadow=False; bo.visible_diffuse=False
    return bo
