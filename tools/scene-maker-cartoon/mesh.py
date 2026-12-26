import bpy, numpy as np, json, struct, sys
z=np.load('head.npz'); V=z['V']; F=z['F']; used=np.unique(F); ix=np.full(len(V),-1); ix[used]=np.arange(len(used)); F=ix[F]
def cage(V,F,attrs,level):
    faces=[]; 
    for q in F.tolist():
        f=[q[0]]; [f.append(a) for a in q[1:] if a not in f]; 
        if len(f)>2: faces.append(f)
    me=bpy.data.meshes.new('m'); me.from_pydata((V*.01).tolist(),[],faces); 
    for k,a in attrs.items():
        a=np.asarray(a,np.float32)
        if a.ndim==2: at=me.attributes.new(k,'FLOAT_VECTOR','POINT'); at.data.foreach_set('vector',a.ravel())
        else: at=me.attributes.new(k,'FLOAT','POINT'); at.data.foreach_set('value',a)
    ob=bpy.data.objects.new('o',me); bpy.context.collection.objects.link(ob); m=ob.modifiers.new('s','SUBSURF'); m.levels=m.render_levels=level; m.boundary_smooth='PRESERVE_CORNERS'
    dg=bpy.context.evaluated_depsgraph_get(); e=ob.evaluated_get(dg).to_mesh(); n=len(e.vertices); X=np.zeros(n*3,np.float32); e.vertices.foreach_get('co',X); e.calc_loop_triangles(); T=np.zeros(len(e.loop_triangles)*3,np.int32); e.loop_triangles.foreach_get('vertices',T); N=np.zeros(n*3,np.float32); e.vertices.foreach_get('normal',N); out={}
    for k,a in attrs.items():
        w=3 if np.ndim(a)==2 else 1; b=np.zeros(n*w,np.float32); e.attributes[k].data.foreach_get('vector' if w==3 else 'value',b); out[k]=b.reshape(n,w) if w==3 else b
    ob.evaluated_get(dg).to_mesh_clear(); return X.reshape(-1,3)*100,N.reshape(-1,3),T.reshape(-1,3),out
if __name__=='__main__':
    X,N,T,A=cage(V[used],F,dict(rest=z['rest'][used],lip=np.clip(z['lip'][used],-3,3),lipu=z['lipu'][used],part=z['part'][used],fade=z['fade'][used],lidu=z['lidu'][used],lidl=z['lidl'][used],lidt=z['lidt'][used]),2)
    print(len(X),len(T)); np.savez('skin.npz',X=X,N=N,T=T,**A)
