# python cut.py in.blend part out.blend [flip]: one ship out of an armada, in the middle, its nose along -x still
import bpy,sys,numpy as np,bmesh
src,part,out=sys.argv[1],[int(q) for q in sys.argv[2].split(",")],sys.argv[3]
bpy.ops.wm.open_mainfile(filepath=src); o=next(o for o in bpy.data.objects if o.type=='MESH'); me=o.data
n=len(me.vertices); f=np.empty(len(me.loops),int); me.loops.foreach_get("vertex_index",f); f=f.reshape(-1,3)
from scipy.sparse import coo_matrix; from scipy.sparse.csgraph import connected_components
g=coo_matrix((np.ones(len(f)*2),(np.r_[f[:,0],f[:,1]],np.r_[f[:,1],f[:,2]])),(n,n)); k,l=connected_components(g,False)
b=bmesh.new(); b.from_mesh(me); b.verts.ensure_lookup_table(); bmesh.ops.delete(b,geom=[v for v in b.verts if l[v.index] not in part],context='VERTS')
c=np.array([v.co for v in b.verts]); m=(c.max(0)+c.min(0))/2
for v in b.verts: v.co-=type(v.co)(m)
b.to_mesh(me); b.free(); print("CUT",len(me.polygons),c.max(0)-c.min(0)); bpy.ops.wm.save_as_mainfile(filepath=out)
