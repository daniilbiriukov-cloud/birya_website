import bpy, math, random, sys, os
from mathutils import Vector, Matrix
S=os.environ["S"]
def reset(w=1800,h=1200,samples=220,pct=100):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc=bpy.context.scene
    sc.render.engine="CYCLES"
    pr=bpy.context.preferences.addons["cycles"].preferences
    pr.compute_device_type="METAL"; pr.get_devices()
    for d in pr.devices: d.use=(d.type=="METAL")
    sc.cycles.device="GPU"; sc.cycles.samples=samples; sc.cycles.use_adaptive_sampling=True; sc.cycles.adaptive_threshold=0.015
    sc.cycles.use_denoising=True; sc.cycles.denoiser="OPENIMAGEDENOISE"
    sc.cycles.max_bounces=12; sc.cycles.transmission_bounces=10; sc.cycles.caustics_reflective=False; sc.cycles.caustics_refractive=False
    sc.cycles.sample_clamp_indirect=6
    sc.render.resolution_x=w; sc.render.resolution_y=h; sc.render.resolution_percentage=pct
    sc.view_settings.view_transform="AgX"; sc.view_settings.look="AgX - Medium High Contrast"; sc.view_settings.exposure=0.0
    sc.render.image_settings.file_format="PNG"
    wd=bpy.data.worlds.new("w"); sc.world=wd; wd.use_nodes=True
    bg=wd.node_tree.nodes["Background"]; bg.inputs[0].default_value=(0.012,0.013,0.013,1); bg.inputs[1].default_value=1
    MATS.clear()
    return sc
MATS={}
def mat(name,color=(.02,.02,.02),rough=.5,metal=0,trans=0,ior=1.45,coat=0,emit=None,strength=0,sheen=0,aniso=0,bump=0):
    if name in MATS: return MATS[name]
    m=bpy.data.materials.new(name); m.use_nodes=True; nt=m.node_tree; b=nt.nodes["Principled BSDF"]
    def st(k,v):
        if k in b.inputs: b.inputs[k].default_value=v
    st("Base Color",(*color,1)); st("Roughness",rough); st("Metallic",metal); st("Transmission Weight",trans); st("IOR",ior); st("Coat Weight",coat); st("Coat Roughness",.12); st("Anisotropic",aniso)
    if emit: st("Emission Color",(*emit,1)); st("Emission Strength",strength)
    if bump:
        n=nt.nodes.new("ShaderNodeTexNoise"); n.inputs["Scale"].default_value=260; n.inputs["Detail"].default_value=4
        bp=nt.nodes.new("ShaderNodeBump"); bp.inputs["Strength"].default_value=bump; bp.inputs["Distance"].default_value=.004
        nt.links.new(n.outputs[0],bp.inputs["Height"]); nt.links.new(bp.outputs[0],b.inputs["Normal"])
    MATS[name]=m; return m
def graphite(): return mat("graphite",(.022,.023,.023),.42,bump=.25)
def graphite2(): return mat("graphite2",(.05,.052,.051),.38,bump=.2)
def coal(): return mat("coal",(.009,.0095,.0095),.3)
def steel(): return mat("steel",(.62,.64,.63),.26,1,aniso=.4)
def dark_steel(): return mat("dsteel",(.17,.18,.175),.3,1)
def chalk(): return mat("chalk",(.62,.63,.62),.55,bump=.12)
def green(): return mat("green",(.005,.115,.057),.3,coat=.6)
def glass(): return mat("gglass",(.04,.5,.27),.08,0,1,1.45)
def clear(): return mat("clear",(.8,.86,.83),.05,0,1,1.45)
def glow(k=2): return mat("glow%s"%k,(.006,.12,.06),.35,emit=(.002,.34,.13),strength=k)
def link(o,m=None):
    bpy.context.scene.collection.objects.link(o)
    if m: o.data.materials.append(m)
    return o
def smooth(o,ang=40):
    for p in o.data.polygons: p.use_smooth=True
    md=o.modifiers.new("wn","WEIGHTED_NORMAL"); md.keep_sharp=True
    return o
def box(size,loc=(0,0,0),m=None,bev=.04,rot=(0,0,0),seg=4):
    x,y,z=[v/2 for v in size]
    me=bpy.data.meshes.new("box")
    v=[(-x,-y,-z),(x,-y,-z),(x,y,-z),(-x,y,-z),(-x,-y,z),(x,-y,z),(x,y,z),(-x,y,z)]
    me.from_pydata(v,[],[(0,3,2,1),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)]); me.update()
    o=link(bpy.data.objects.new("box",me),m); o.location=loc; o.rotation_euler=rot
    if bev:
        b=o.modifiers.new("b","BEVEL"); b.width=bev; b.segments=seg; b.limit_method="NONE"; b.harden_normals=False
        for p in me.polygons: p.use_smooth=True
        o.modifiers.new("wn","WEIGHTED_NORMAL")
    return o
def plate(size,r,loc=(0,0,0),m=None,rot=(0,0,0),bev=.012):
    """Flat rounded-rectangle: size x,y,thickness; corner radius r"""
    import bmesh
    x,y,t=size; pts=[]
    for cx,cy,a0 in [(x/2-r,y/2-r,0),(-x/2+r,y/2-r,90),(-x/2+r,-y/2+r,180),(x/2-r,-y/2+r,270)]:
        for k in range(11):
            a=math.radians(a0+k*9); pts.append((cx+r*math.cos(a),cy+r*math.sin(a)))
    return prism(pts,t,loc,m,rot,bev)
def prism(pts,t,loc=(0,0,0),m=None,rot=(0,0,0),bev=.012,holes=()):
    cu=bpy.data.curves.new("c","CURVE"); cu.dimensions="2D"; cu.fill_mode="BOTH"; cu.extrude=max(0,t/2-bev); cu.bevel_depth=bev; cu.bevel_resolution=3
    if bev: cu.offset=-bev
    for poly in (pts,*holes):
        sp=cu.splines.new("POLY"); sp.points.add(len(poly)-1); sp.use_cyclic_u=True
        for i,(a,b) in enumerate(poly): sp.points[i].co=(a,b,0,1)
    o=link(bpy.data.objects.new("prism",cu),m); o.location=loc; o.rotation_euler=rot
    return o
def cyl(r,h,loc=(0,0,0),m=None,rot=(0,0,0),bev=.03,n=128):
    pts=[(r*math.cos(2*math.pi*i/n),r*math.sin(2*math.pi*i/n)) for i in range(n)]
    o=prism(pts,h,loc,m,rot,bev)
    for sp in o.data.splines: sp.use_smooth=True
    return o
def ring(r,r2,h,loc=(0,0,0),m=None,rot=(0,0,0),bev=.02,n=160):
    P=lambda q:[(q*math.cos(2*math.pi*i/n),q*math.sin(2*math.pi*i/n)) for i in range(n)]
    return prism(P(r),h,loc,m,rot,bev,[P(r2)])
def ball(r,loc,m,sub=5):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=r,location=loc,segments=96,ring_count=48); o=bpy.context.object
    for p in o.data.polygons: p.use_smooth=True
    o.data.materials.append(m); return o
def tube(pts,r,m,smoothp=True,res=16):
    cu=bpy.data.curves.new("t","CURVE"); cu.dimensions="3D"; cu.bevel_depth=r; cu.bevel_resolution=10; cu.resolution_u=res; cu.use_fill_caps=True
    if smoothp:
        sp=cu.splines.new("NURBS"); sp.points.add(len(pts)-1)
        for i,p in enumerate(pts): sp.points[i].co=(*p,1)
        sp.use_endpoint_u=True; sp.order_u=min(4,len(pts))
    else:
        sp=cu.splines.new("POLY"); sp.points.add(len(pts)-1)
        for i,p in enumerate(pts): sp.points[i].co=(*p,1)
    return link(bpy.data.objects.new("tube",cu),m)
def look(o,t): o.rotation_euler=(Vector(t)-Vector(o.location)).to_track_quat("-Z","Y").to_euler()
def area(loc,target,size,power,color=(1,1,1),sizey=None):
    l=bpy.data.lights.new("a","AREA"); l.energy=power; l.color=color; l.shape="RECTANGLE"; l.size=size; l.size_y=sizey or size
    o=bpy.data.objects.new("a",l); bpy.context.scene.collection.objects.link(o); o.location=loc; look(o,target); return o
def camera(loc,target,lens=60,f=4,focus=None):
    c=bpy.data.cameras.new("c"); c.lens=lens; c.dof.use_dof=True; c.dof.aperture_fstop=f
    o=bpy.data.objects.new("c",c); bpy.context.scene.collection.objects.link(o); o.location=loc; look(o,target)
    c.dof.focus_distance=(Vector(focus or target)-Vector(loc)).length
    bpy.context.scene.camera=o; return o
def stage(rough=.34,floor=True,color=(.014,.0147,.0145)):
    """Floor that turns up into the wall in one curve."""
    n=24; prof=[(-14,0),(4,0)]+[(4+4*math.sin(a),4-4*math.cos(a)) for a in [math.pi/2*i/n for i in range(1,n+1)]]+[(8,16)]
    v=[];f=[]
    for (y,z) in prof: v+= [(-26,y,z),(26,y,z)]
    for i in range(len(prof)-1): f.append((2*i,2*i+1,2*i+3,2*i+2))
    me=bpy.data.meshes.new("stage"); me.from_pydata(v,[],f); me.update()
    for p in me.polygons: p.use_smooth=True
    link(bpy.data.objects.new("stage",me),mat("stage",color,rough,bump=.12))
def lights(key=900,rim=560,ribbon=260,k=1):
    """Same light for the whole series: a long soft strip low on the left (the ribbon of the backdrop), a cool-free rim from the right, a faint top."""
    area((-6.5,-2.5,3.2),(0,0,.6),1.0,key*k,(1,.99,.97),6.5)
    area((5.5,3.2,4.6),(0,0,.5),.7,rim*k,(.94,1,.97),5)
    area((0,-1,8),(0,0,0),6,ribbon*k)
    # glow on the wall behind, rising from the left like the gradient
    area((-7,3.0,.6),(-2.5,8,4.2),2.2,260*k)
def render(name):
    sc=bpy.context.scene; sc.render.filepath=f"{S}/bl/out/{name}.png"; bpy.ops.render.render(write_still=True)
