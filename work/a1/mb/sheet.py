"""Heads side by side, lit well: python3 sheet.py out.png  (tries come from tries.py)"""
import bpy,sys,numpy as np,cv2,time; sys.path.insert(0,'/home/claude/maker/work/a1/mb'); from mb import *
from mathutils import Vector
def setup(W,H,samples=40):
    bpy.ops.wm.read_factory_settings(use_empty=True); sc=bpy.context.scene; sc.render.engine='CYCLES'; sc.cycles.samples=samples; sc.cycles.use_denoising=True; sc.render.resolution_x=W; sc.render.resolution_y=H; sc.view_settings.view_transform='AgX'; sc.view_settings.look='AgX - Medium High Contrast'; sc.render.threads_mode='FIXED'; sc.render.threads=2; sc.render.use_persistent_data=True
    w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True; w.node_tree.nodes['Background'].inputs[0].default_value=(.16,.15,.16,1); w.node_tree.nodes['Background'].inputs[1].default_value=.9
    def area(loc,e,size,col):
        l=bpy.data.lights.new('a','AREA'); l.energy=e; l.size=size; l.color=col; q=bpy.data.objects.new('a',l); sc.collection.objects.link(q); q.location=loc; q.rotation_euler=(-Vector(loc)).to_track_quat('-Z','Y').to_euler()
    area((-.7,-1.2,.6),13,.9,(1,.90,.80)); area((1.1,-.9,.0),5,1.2,(.90,.93,1)); area((.6,1.1,.6),14,.5,(.8,.88,1)); area((-.9,.9,.3),6,.5,(1,.85,.7))
    cam=bpy.data.cameras.new('c'); cam.lens=150; co=bpy.data.objects.new('c',cam); sc.collection.objects.link(co); sc.camera=co; return sc,co
def img(p,c=True):
    i=bpy.data.images.load(p,check_existing=True); i.colorspace_settings.name='sRGB' if c else 'Non-Color'; return i
def material(name,color=None,tex=None,rough=.5,alpha=None,vcol=None,bump=None,**k):
    m=bpy.data.materials.new(name); m.use_nodes=True; n=m.node_tree; p=n.nodes['Principled BSDF']; p.inputs['Roughness'].default_value=rough
    if tex: t=n.nodes.new('ShaderNodeTexImage'); t.image=img(tex); n.links.new(t.outputs['Color'],p.inputs['Base Color'])
    if vcol: t=n.nodes.new('ShaderNodeVertexColor'); t.layer_name=vcol; n.links.new(t.outputs['Color'],p.inputs['Base Color'])
    if color is not None: p.inputs['Base Color'].default_value=(*color,1)
    if alpha: t=n.nodes.new('ShaderNodeTexImage'); t.image=img(alpha,False); iv=n.nodes.new('ShaderNodeInvert'); n.links.new(t.outputs['Color'],iv.inputs['Color']); n.links.new(iv.outputs['Color'],p.inputs['Alpha'])
    if bump: t=n.nodes.new('ShaderNodeTexImage'); t.image=img(bump,False); bm=n.nodes.new('ShaderNodeBump'); bm.inputs['Strength'].default_value=.35; bm.inputs['Distance'].default_value=.0015; n.links.new(t.outputs['Color'],bm.inputs['Height']); n.links.new(bm.outputs['Normal'],p.inputs['Normal'])
    for a,b in k.items(): p.inputs[a.replace('_',' ')].default_value=b
    return m
def mesh(V,F,mats=None,mi=None,uv=None,sub=1,col=None):
    """V in our space"""
    B=np.stack([V[:,0],-V[:,2],V[:,1]],1); me=bpy.data.meshes.new('m'); me.from_pydata(B.tolist(),[],[list(dict.fromkeys(q)) for q in F.tolist()]); o=bpy.data.objects.new('m',me); bpy.context.scene.collection.objects.link(o)
    for m in mats or []: me.materials.append(m)
    if mi is not None: me.polygons.foreach_set('material_index',mi.astype(np.int32))
    if uv is not None: l=me.uv_layers.new(name='UVMap'); l.data.foreach_set('uv',uv.reshape(-1).astype(np.float32))
    if col is not None: a=me.color_attributes.new('Col','FLOAT_COLOR','POINT'); a.data.foreach_set('color',np.c_[col,np.ones(len(col))].astype(np.float32).ravel())
    me.polygons.foreach_set('use_smooth',np.ones(len(me.polygons),bool)); 
    if sub: s=o.modifiers.new('s','SUBSURF'); s.render_levels=sub; s.levels=sub
    return o
def head(who,V,tex,yaws=(0,.6),W=300,H=360,lens=165,hair=None,below=.30,samples=40,col=(.30,.19,.12)):
    r=raw(who); mats=[str(m) for m in r['mats']]; g='female' if who=='her' else 'male'; T=R+'textures/'; sc,co=setup(W,H,samples); top=V[:,1].max(); keep=V[r['F']][:,:,1].min(1)>top-below; keep&=r['M']!=mats.index('MBlab_generic') if False else True; F=r['F'][keep]; u,i=np.unique(F,return_inverse=True)
    M=[]
    for m in mats:
        q=m.lower()
        if 'skin' in q or 'nails' in q or 'generic' in q: M.append(material(m,tex=T+tex,rough=.46,bump=T+f'human_{g}_bump.png',Subsurface_Weight=.10,Subsurface_Radius=(.010,.0035,.0015),Subsurface_Scale=1.))
        elif 'cornea' in q: M.append(material(m,(1,1,1),rough=.0,Transmission_Weight=1.,IOR=1.2))
        elif 'eyelash' in q: M.append(material(m,(.012,.009,.008),rough=.7,alpha=T+f'human_{g}_eyelash.png'))
        elif 'eyes' in q or 'iris' in q: M.append(material(m,tex=T+'eyes_albedo.png',rough=.35))
        elif 'pupil' in q: M.append(material(m,(.0,.0,.0)))
        elif 'teeth' in q: M.append(material(m,tex=T+f'human_{g}_teeth.png'))
        else: M.append(material(m,(.5,.2,.2)))
    c=(top-.115); X=V[u]-[0,c,.05]; o=mesh(X,i.reshape(-1,4),M,r['M'][keep],r['U'][keep]); ims=[]
    if hair: add_hair(who,hair,V,eyey(who,V),c,np.array([0,c,.05]),col)
    for y in yaws:
        d=1.5; co.data.lens=lens; co.location=(np.sin(y)*d,-np.cos(y)*d,.02); co.rotation_euler=(Vector((0,0,-.012))-co.location).to_track_quat('-Z','Y').to_euler(); sc.render.filepath='/tmp/_s.png'; bpy.ops.render.render(write_still=True); ims.append(cv2.imread('/tmp/_s.png'))
    return np.concatenate(ims,0)
def add_hair(who,key,V,eye,c,at,col=(.30,.19,.12)):
    import hairtry as H; X,F,uv,ha=H.fit(who,key,V,eye); H.coloured(col); m=bpy.data.materials.new('h'); m.use_nodes=True; n=m.node_tree; p=n.nodes['Principled BSDF']; p.inputs['Roughness'].default_value=.45; t=n.nodes.new('ShaderNodeTexImage'); t.image=bpy.data.images.load('/tmp/hair_c.png'); t.image.reload(); n.links.new(t.outputs['Color'],p.inputs['Base Color']); a=n.nodes.new('ShaderNodeTexImage'); a.image=bpy.data.images.load('/tmp/hair_a.png'); a.image.colorspace_settings.name='Non-Color'; mt=n.nodes.new('ShaderNodeMath'); mt.operation='GREATER_THAN'; mt.inputs[1].default_value=.4; n.links.new(a.outputs['Color'],mt.inputs[0]); n.links.new(mt.outputs[0],p.inputs['Alpha']); u=uv[F].copy(); u[...,1]=1-u[...,1]; return mesh(X-at,F,[m],None,u,0)
def eyey(who,V): r=raw(who); m=[str(x) for x in r['mats']].index('MBlab_human_eyes'); return V[np.unique(r['F'][r['M']==m]),1].mean()
