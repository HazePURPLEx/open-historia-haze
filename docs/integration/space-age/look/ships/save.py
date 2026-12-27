# The six ships, saved small for the game: `python save.py <out.bin>` (Blender's own python: `pip install bpy`). Read by src/Game/Space/ships/model.js.
# The same models as in ships.webp with their finest edges left out: at the size the game shows them nobody can see those. The plates' joints are
# worked out in the game from where a point is, as they are in kit.py, so no picture is saved with them; the flames are drawn by the game as well.
import sys,os,json,struct; OUT=os.path.abspath(sys.argv[1]); sys.argv=sys.argv[:1]; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import bpy,bmesh,numpy as np
from mathutils import Matrix
import kit, ships
# Of each paint: its colour, how rough, how metal, how much it shines of itself, how large its plates are, how solid.
PAINT={'hull':('#dbe1e8',.38,.05,0,1.5,1),'low':('#6f7b88',.45,.2,0,1.1,1),'dark':('#2a313a',.5,.3,0,0,1),'mid':('#97a3b0',.42,.15,0,.9,1),'gold':('#d9a441',.3,.6,0,0,1),'glow':('#ffdf9e',.4,0,1,0,1),'glass':('#123a4c',.06,.2,0,0,1),'teal':('#63dbe2',.4,0,1,0,1),'hot':('#ffe2ab',.4,0,1,0,1),'navy':('#3a4a60',.34,.12,0,1.7,1),'yellow':('#e3ab3a',.4,.05,0,1.2,1),'grass':('#6fae57',.9,0,0,0,1),'g1':('#3f8a4a',.8,0,0,0,1),'g2':('#5aa552',.8,0,0,0,1),'g3':('#2f6e42',.8,0,0,0,1),
 **{'c%d'%n:(c,.55,.1,0,0,1) for n,c in enumerate(['#c9703a','#4f8294','#d8a348','#7c8894','#4f8294','#c9703a','#8a5a44','#d8a348'])},'dome':('#bfe9ea',.04,0,0,0,.2)}
NAMES=list(PAINT); flames=[]
def ball(name,c,r,m,squash=1,cut=None,sub=4,long=1):
    bm=bmesh.new(); n=8 if name=='tr' else 12 if r<.3 else 24; bmesh.ops.create_uvsphere(bm,u_segments=n,v_segments=max(5,n*5//8),radius=r)
    if cut is not None: bmesh.ops.bisect_plane(bm,geom=bm.verts[:]+bm.edges[:]+bm.faces[:],plane_co=(0,0,cut),plane_no=(0,0,1),clear_inner=True)
    for v in bm.verts: v.co.z*=squash; v.co.x*=long
    bm.transform(Matrix.Translation(c)); return kit.obj(name,bm,[m],0)
def flame(c,r,l,col=''): flames.append([round(float(x),3) for x in (*c,r,l)])
whole=kit.obj; FINE={'win','rib','hz','rod','soil','br','fr'}
def obj(name,bm,mats,bevel=.05,smooth=True,seg=3): return whole(name,bm,mats,0 if name in FINE else bevel,smooth,1)
_tube=kit.tube
def tube(name,secs,mats,cy=0,cz=0,n=32,bevel=.03,pick=None,sy=1): return _tube(name,secs,mats,cy,cz,min(n,18) if n>12 else 6,0,pick,sy)
for at in (kit,ships): at.ball=ball; at.flame=flame; at.obj=obj; at.tube=tube
blob=b''; told={'paint':[list(PAINT[n]) for n in NAMES],'ships':{}}
for key,(make,scale) in ships.SHIPS.items():
    kit.reset(); flames.clear(); make(); dg=bpy.context.evaluated_depsgraph_get(); P=[];N=[];K=[]
    for o in bpy.context.scene.objects:
        if o.type=='CURVE': o.data.bevel_resolution=0; o.data.splines[0].resolution_u=1
    dg.update()
    for o in bpy.context.scene.objects:
        e=o.evaluated_get(dg); me=e.to_mesh(); me.calc_loop_triangles(); t=len(me.loop_triangles)
        if not t: continue
        li=np.empty(t*3,int); me.loop_triangles.foreach_get('loops',li); mi=np.empty(t,int); me.loop_triangles.foreach_get('material_index',mi)
        vi=np.empty(len(me.loops),int); me.loops.foreach_get('vertex_index',vi); co=np.empty(len(me.vertices)*3); me.vertices.foreach_get('co',co); co=co.reshape(-1,3); no=np.empty(len(me.loops)*3); me.corner_normals.foreach_get('vector',no); no=no.reshape(-1,3)
        w=np.array(o.matrix_world); names=[NAMES.index(m.name) for m in me.materials] or [0]
        P.append(co[vi[li]]@w[:3,:3].T+w[:3,3]); N.append(no[li]); K.append(np.repeat(np.array(names)[np.minimum(mi,len(names)-1)],3))
    P=np.concatenate(P);N=np.concatenate(N);K=np.concatenate(K); big=float(np.abs(P).max())
    row=np.zeros(len(P),dtype=[('p','<i2',3),('k','u1'),('s','u1'),('n','i1',3),('z','u1')]); row['p']=np.round(P/big*32767); row['k']=K; row['n']=np.round(N*20)*6
    # (What is seen through goes last, so that it is laid over what is inside it.)
    f=row.reshape(-1,3); f=np.concatenate([f[f['k'][:,0]!=NAMES.index('dome')],f[f['k'][:,0]==NAMES.index('dome')]]); solid=int((f['k'][:,0]!=NAMES.index('dome')).sum())*3
    v,i=np.unique(f.reshape(-1),return_inverse=True); order=np.full(len(v),-1); seen=np.zeros(len(v),bool)
    _,first=np.unique(i,return_index=True); rank=np.argsort(first); back=np.empty_like(rank); back[rank]=np.arange(len(rank)); v=v[rank]; i=back[i]
    wide=len(v)>65535; a=v.tobytes(); c=i.astype('<u4' if wide else '<u2').tobytes(); c+=b'\0'*(-len(c)%4)
    told['ships'][key]={'size':scale,'big':round(big,4),'at':len(blob),'points':len(v),'corners':len(i),'solid':solid,'wide':wide,'flames':list(flames)}; blob+=a+c; print(key,len(v),len(i)//3)
head=json.dumps(told,separators=(',',':')).encode(); head+=b' '*(-(len(head)+4)%4); open(OUT,'wb').write(struct.pack('<I',len(head))+head+blob)
import gzip; print(os.path.getsize(OUT)//1024,'KB,',len(gzip.compress(open(OUT,'rb').read()))//1024,'KB sent')
