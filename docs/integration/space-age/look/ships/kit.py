import bpy,bmesh,math,random
from mathutils import Vector,Matrix
def lin(h): 
    c=[int(h[i:i+2],16)/255 for i in(1,3,5)]; return tuple(x/12.92 if x<.04045 else ((x+.055)/1.055)**2.4 for x in c)+(1,)
def reset(): bpy.ops.wm.read_factory_settings(use_empty=True); M.clear()
M={}
def mat(name,col,rough=.42,metal=.0,emit=0,panel=0,gap=.012,alpha=1,coat=.0,vary=.06):
    if name in M: return M[name]
    m=bpy.data.materials.new(name); m.use_nodes=True; nt=m.node_tree; b=next(n for n in nt.nodes if n.type=='BSDF_PRINCIPLED'); b.inputs['Base Color'].default_value=lin(col); b.inputs['Roughness'].default_value=rough; b.inputs['Metallic'].default_value=metal; b.inputs['Coat Weight'].default_value=coat
    if emit: b.inputs['Emission Color'].default_value=lin(col); b.inputs['Emission Strength'].default_value=emit
    if alpha<1: b.inputs['Alpha'].default_value=alpha
    if panel: # plates: thin dark joints along and across, each plate a shade of its own
        tc=nt.nodes.new('ShaderNodeTexCoord'); br=nt.nodes.new('ShaderNodeTexBrick'); br.offset=.37; br.inputs['Scale'].default_value=1; br.inputs['Brick Width'].default_value=panel; br.inputs['Row Height'].default_value=panel*.55; br.inputs['Mortar Size'].default_value=gap; br.inputs['Mortar Smooth'].default_value=.2
        c=lin(col); k=1-vary*2.2; br.inputs['Color1'].default_value=c; br.inputs['Color2'].default_value=(c[0]*k,c[1]*k,c[2]*k,1); br.inputs['Mortar'].default_value=(c[0]*.22,c[1]*.24,c[2]*.28,1)
        sep=nt.nodes.new('ShaderNodeSeparateXYZ'); ge=nt.nodes.new('ShaderNodeNewGeometry'); sn=nt.nodes.new('ShaderNodeSeparateXYZ'); ab=nt.nodes.new('ShaderNodeMath'); ab.operation='ABSOLUTE'; gt=nt.nodes.new('ShaderNodeMath'); gt.operation='GREATER_THAN'; gt.inputs[1].default_value=.6; mx=nt.nodes.new('ShaderNodeMix'); mx.data_type='FLOAT'; co=nt.nodes.new('ShaderNodeCombineXYZ'); L=nt.links.new
        L(tc.outputs['Object'],sep.inputs[0]); L(ge.outputs['True Normal'],sn.inputs[0]); L(sn.outputs['Z'],ab.inputs[0]); L(ab.outputs[0],gt.inputs[0]); L(gt.outputs[0],mx.inputs[0]); L(sep.outputs['Z'],mx.inputs[2]); L(sep.outputs['Y'],mx.inputs[3]); L(sep.outputs['X'],co.inputs[0]); L(mx.outputs[0],co.inputs[1]); L(co.outputs[0],br.inputs['Vector']); L(br.outputs['Color'],b.inputs['Base Color'])
    M[name]=m; return m
def obj(name,bm,mats,bevel=.05,smooth=True,seg=3):
    me=bpy.data.meshes.new(name); bmesh.ops.recalc_face_normals(bm,faces=bm.faces); bm.to_mesh(me); bm.free(); o=bpy.data.objects.new(name,me); bpy.context.scene.collection.objects.link(o)
    for m in mats: me.materials.append(m)
    if smooth:
        for p in me.polygons: p.use_smooth=True
    if bevel:
        d=o.modifiers.new('b','BEVEL'); d.width=bevel; d.segments=seg; d.limit_method='ANGLE'; d.angle_limit=math.radians(28); d.harden_normals=True
    return o
def ring8(hw,up,dn,c,cz,cy=0): # a rectangle with its corners off, widest at the middle
    return [(cy+hw,cz+up*(1-c)*.55),(cy+hw*(1-c),cz+up),(cy-hw*(1-c),cz+up),(cy-hw,cz+up*(1-c)*.55),(cy-hw,cz-dn*(1-c)*.55),(cy-hw*(1-c),cz-dn),(cy+hw*(1-c),cz-dn),(cy+hw,cz-dn*(1-c)*.55)]
def loft(name,secs,mats,bevel=.05,pick=None,ringf=None,seg=3):
    bm=bmesh.new(); rs=[]
    for s in secs:
        pts=ringf(s) if ringf else ring8(*s[1:]); rs.append([bm.verts.new((s[0],y,z)) for y,z in pts])
    n=len(rs[0])
    for a,b in zip(rs,rs[1:]):
        for i in range(n):
            f=bm.faces.new((a[i],a[(i+1)%n],b[(i+1)%n],b[i])); f.material_index=pick(i) if pick else 0
    for r in (rs[0],rs[-1]): bm.faces.new(r)
    return obj(name,bm,mats,bevel,seg=seg)
def tube(name,secs,mats,cy=0,cz=0,n=32,bevel=.03,pick=None,sy=1): # secs: (x, radius[, material])
    bm=bmesh.new(); rs=[[bm.verts.new((s[0],cy+sy*s[1]*math.cos(i*2*math.pi/n),cz+s[1]*math.sin(i*2*math.pi/n))) for i in range(n)] for s in secs]
    for k,(a,b) in enumerate(zip(rs,rs[1:])):
        for i in range(n): f=bm.faces.new((a[i],a[(i+1)%n],b[(i+1)%n],b[i])); f.material_index=secs[k][2] if len(secs[k])>2 else 0
    for r,s in((rs[0],secs[0]),(rs[-1],secs[-2])): f=bm.faces.new(r); f.material_index=s[2] if len(s)>2 else 0
    return obj(name,bm,mats,bevel)
def box(name,c,s,m,bevel=.04,rot=None,taper=1):
    bm=bmesh.new(); bmesh.ops.create_cube(bm,size=1)
    for v in bm.verts:
        k=taper if v.co.z>0 else 1; v.co=Vector((v.co.x*s[0]*k,v.co.y*s[1]*k,v.co.z*s[2]))
    if rot: bm.transform(Matrix.Rotation(math.radians(rot[1]),4,rot[0]))
    bm.transform(Matrix.Translation(c)); return obj(name,bm,[m],bevel)
def ball(name,c,r,m,squash=1,cut=None,sub=4,long=1):
    bm=bmesh.new(); bmesh.ops.create_uvsphere(bm,u_segments=40,v_segments=24,radius=r)
    if cut is not None: bmesh.ops.bisect_plane(bm,geom=bm.verts[:]+bm.edges[:]+bm.faces[:],plane_co=(0,0,cut),plane_no=(0,0,1),clear_inner=True)
    for v in bm.verts: v.co.z*=squash; v.co.x*=long
    bm.transform(Matrix.Translation(c)); return obj(name,bm,[m],0)
def fin(name,pts,y0,y1,th,m,bevel=.03,flat=False): # a wing or a fin: pts (x,s) from root to tip, laid from y0 to y1, or stood up
    bm=bmesh.new(); 
    def at(x,s,t): return (x,y0+(y1-y0)*s,t) if flat else (x,t,y0+(y1-y0)*s)
    a=[bm.verts.new(at(x,s,th*(1-.6*s))) for x,s in pts]; b=[bm.verts.new(at(x,s,-th*(1-.6*s))) for x,s in pts]; n=len(pts); bm.faces.new(a); bm.faces.new(b[::-1])
    for i in range(n): bm.faces.new((a[i],a[(i+1)%n],b[(i+1)%n],b[i]))
    return obj(name,bm,[m],bevel)
def flame(c,r,l,col='#ffa63c'):
    m=bpy.data.materials.new('flame'); m.use_nodes=True; nt=m.node_tree; nt.nodes.clear(); N=nt.nodes.new; L=nt.links.new; out=N('ShaderNodeOutputMaterial'); mix=N('ShaderNodeMixShader'); tr=N('ShaderNodeBsdfTransparent'); em=N('ShaderNodeEmission'); em.inputs[1].default_value=1.7; tc=N('ShaderNodeTexCoord'); sp=N('ShaderNodeSeparateXYZ'); mr=N('ShaderNodeMapRange'); mr.inputs[1].default_value=c[0]-l; mr.inputs[2].default_value=c[0]; pw=N('ShaderNodeMath'); pw.operation='POWER'; pw.inputs[1].default_value=1.25; lw=N('ShaderNodeLayerWeight'); lw.inputs[0].default_value=.35; inv=N('ShaderNodeMath'); inv.operation='SUBTRACT'; inv.inputs[0].default_value=1; mu=N('ShaderNodeMath'); mu.operation='MULTIPLY'; ra=N('ShaderNodeValToRGB'); ra.color_ramp.elements[0].color=lin('#ff5a14'); ra.color_ramp.elements[1].color=lin('#fff0cc'); ra.color_ramp.elements.new(.6).color=lin(col)
    L(tc.outputs['Object'],sp.inputs[0]); L(sp.outputs[0],mr.inputs[0]); L(mr.outputs[0],pw.inputs[0]); L(lw.outputs['Facing'],inv.inputs[1]); L(pw.outputs[0],mu.inputs[0]); L(inv.outputs[0],mu.inputs[1]); L(mr.outputs[0],ra.inputs[0]); L(ra.outputs[0],em.inputs[0]); L(mu.outputs[0],mix.inputs[0]); L(tr.outputs[0],mix.inputs[1]); L(em.outputs[0],mix.inputs[2]); L(mix.outputs[0],out.inputs[0])
    bm=bmesh.new(); n=24; secs=[(0,.92),(-.12*l,1.0),(-.4*l,.72),(-.75*l,.34),(-l,.02)]; rs=[[bm.verts.new((c[0]+x,c[1]+r*k*math.cos(i*2*math.pi/n),c[2]+r*k*math.sin(i*2*math.pi/n))) for i in range(n)] for x,k in secs]
    for a,b in zip(rs,rs[1:]):
        for i in range(n): bm.faces.new((a[i],a[(i+1)%n],b[(i+1)%n],b[i]))
    o=obj('flame',bm,[m],0); o.visible_shadow=False; return o
def engine(x,y,z,r,l=1.6,fl=4.2,n=32):
    dark=mat('dark','#2a313a',.5,.3); gold=mat('gold','#d9a441',.3,.6); hot=mat('hot','#ffe2ab',emit=9)
    tube('eng',[(x+l,r*.86,0),(x+l*.45,r,0),(x+l*.34,r*1.04,1),(x+l*.22,r*1.04,0),(x,r*.92,0),(x+.02,r*.76,0),(x+l*.3,r*.55,0)],[dark,gold],y,z,n); tube('hot',[(x+l*.12,r*.70),(x+l*.13,r*.70)],[hot],y,z,n,0); flame((x+.05,y,z),r*.78,fl*r)
def windows(x0,x1,z,y,n,m,w=.12,h=.07,skip=0,seed=1):
    r=random.Random(seed)
    for i in range(n):
        if r.random()<skip: continue
        x=x0+(x1-x0)*i/max(1,n-1)
        for s in(1,-1): box('win',(x,s*y,z),(w,.05,h),m,.012)
def scene(w,h,res,cam,look,lens=52,samples=48):
    s=bpy.context.scene; s.render.engine='CYCLES'; s.cycles.device='CPU'; s.cycles.samples=samples; s.cycles.use_denoising=True; s.cycles.max_bounces=6; s.cycles.transparent_max_bounces=16; s.render.resolution_x=w; s.render.resolution_y=h; s.render.resolution_percentage=res; s.render.film_transparent=True; s.render.image_settings.file_format='PNG'; s.render.image_settings.color_mode='RGBA'; s.view_settings.view_transform='Standard'
    wd=bpy.data.worlds.new('w'); s.world=wd; wd.use_nodes=True; bg=next(n for n in wd.node_tree.nodes if n.type=='BACKGROUND'); bg.inputs[0].default_value=lin('#5a7390'); bg.inputs[1].default_value=.34
    def sun(d,e,c,a=3):
        l=bpy.data.lights.new('s','SUN'); l.energy=e; l.color=lin(c)[:3]; l.angle=math.radians(a); o=bpy.data.objects.new('s',l); s.collection.objects.link(o); o.rotation_euler=Vector(d).to_track_quat('-Z','Y').to_euler()
    sun((-.55,.75,-.85),3.6,'#fff2dc'); sun((.75,-.95,.35),2.0,'#7fb4e8',8); sun((.2,.5,1),.8,'#8fb8e0',20)
    c=bpy.data.cameras.new('c'); c.lens=lens; o=bpy.data.objects.new('c',c); s.collection.objects.link(o); d=Vector(cam)-Vector(look); o.location=cam; o.rotation_euler=(-d).to_track_quat('-Z','Y').to_euler(); s.camera=o; bpy.context.view_layer.update()
    P=[q.matrix_world@v.co for q in s.objects if q.type=='MESH' for v in q.data.vertices]; m=sum(P,Vector())/len(P); lo=Vector([min(p[i] for p in P) for i in range(3)]); hi=Vector([max(p[i] for p in P) for i in range(3)]); mid=(lo+hi)/2; f=[x for p in P for x in (mid+(p-mid)*1.09)]
    o.location=o.camera_fit_coords(bpy.context.evaluated_depsgraph_get(),f)[0]
def shoot(path): bpy.context.scene.render.filepath=path; bpy.ops.render.render(write_still=True)
