"""MB-Lab's two people out of the .blend, once: faces, uv, materials, weights, bones."""
import bpy,json,numpy as np
R='/home/claude/maker/src3d/dl/MB-Lab/data/'
with bpy.data.libraries.load(R+'humanoid_library.blend') as (a,b): print([o for o in a.objects]); b.objects=[o for o in a.objects if o in('MBLab_human_female','MBLab_human_male') or 'skeleton' in o.lower() or 'armature' in o.lower() or 'human' in o.lower()]
for o in b.objects:
    if o is None: continue
    print(o.name,o.type,len(o.data.vertices) if o.type=='MESH' else [ (x.name) for x in o.data.bones][:80])
for who,g in(('her','female'),('him','male')):
    o=bpy.data.objects['MBLab_human_'+g]; me=o.data; n=len(me.vertices); V=np.zeros(n*3,np.float32); me.vertices.foreach_get('co',V)
    F=[];U=[];M=[]; uv=me.uv_layers.active.data
    print(who,n,[l.name for l in me.uv_layers],[m.name if m else None for m in me.materials],[v.name for v in o.vertex_groups][:200])
    for p in me.polygons:
        q=list(p.vertices); u=[tuple(uv[i].uv) for i in p.loop_indices]
        if len(q)==3: q.append(q[0]); u.append(u[0])
        if len(q)>4: print('big',len(q)); continue
        F.append(q);U.append(u);M.append(p.material_index)
    G=[(v.index,g_.group,g_.weight) for v in me.vertices for g_ in v.groups]
    np.savez(f'/home/claude/maker/work/a1/mb/{who}.npz',V=V.reshape(-1,3),F=np.array(F),U=np.array(U),M=np.array(M),mats=np.array([m.name if m else '' for m in me.materials]),groups=np.array([v.name for v in o.vertex_groups]),G=np.array(G))
