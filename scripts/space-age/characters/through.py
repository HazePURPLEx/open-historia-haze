# where do hands and bracers go through the coat? every 3rd frame of every clip
import sys,json,struct,numpy as np
import bpy
from mathutils.bvhtree import BVHTree
f=open(sys.argv[1],'rb').read();n=struct.unpack('<I',f[12:16])[0];g=json.loads(f[20:20+n]);B=f[28+n:]
def acc(i):
    a=g['accessors'][i];v=g['bufferViews'][a['bufferView']];d={5121:'u1',5123:'<u2',5125:'<u4',5126:'<f4',5120:'i1',5122:'<i2'}[a['componentType']];k={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4,'MAT4':16}[a['type']];s=v.get('byteStride',0);o=v.get('byteOffset',0)+a.get('byteOffset',0);w=np.dtype(d).itemsize*k
    x=np.frombuffer(B,d,a['count']*k,o).reshape(-1,k) if s in(0,w) else np.stack([np.frombuffer(B,d,k,o+s*j) for j in range(a['count'])])
    if a.get('normalized'): x=x/np.iinfo(d).max
    return x
N=g['nodes'];par={c:i for i,q in enumerate(N) for c in q.get('children',[])}
def mat(t,r,s):
    x,y,z,w=r;R=np.array([[1-2*(y*y+z*z),2*(x*y-z*w),2*(x*z+y*w)],[2*(x*y+z*w),1-2*(x*x+z*z),2*(y*z-x*w)],[2*(x*z-y*w),2*(y*z+x*w),1-2*(x*x+y*y)]]);M=np.eye(4);M[:3,:3]=R*np.array(s);M[:3,3]=t;return M
sk=g['skins'][0];J=sk['joints'];nm=[N[j]['name'] for j in J];IB=acc(sk['inverseBindMatrices']).reshape(-1,4,4).transpose(0,2,1)
D={}
for q in N:
    if 'mesh' not in q: continue
    m=g['meshes'][q['mesh']];p=m['primitives'][0]
    if m['name'] in('skin','wear'): a=p['attributes'];w=acc(a['WEIGHTS_0']).astype(float);w/=w.sum(1,keepdims=True);D[m['name']]=(acc(a['POSITION']).astype(float),acc(a['JOINTS_0']).astype(int),w,acc(p['indices']).reshape(-1,3).astype(int))
def dom(k): P,j,w,F=D[k];return np.array(nm)[j[np.arange(len(P)),w.argmax(1)]]
dw,ds=dom('wear'),dom('skin');coat=D['wear'][3][np.array([x.startswith('skirt') for x in dw])[D['wear'][3]].all(1)]
for A in g['animations']:
    ch={}
    for c in A['channels']: s=A['samplers'][c['sampler']];ch[(c['target']['node'],c['target']['path'])]=(acc(s['input'])[:,0],acc(s['output']).astype(float))
    T=max(x[0][-1] for x in ch.values());bad={}
    for t in np.arange(0,T,0.1):
        def val(i,k,d):
            if (i,k) in ch: a,b=ch[(i,k)];h=min(np.searchsorted(a,t),len(a)-1);v=b[h];return v/np.linalg.norm(v) if k=='rotation' else v
            return N[i].get(k,d)
        G={}
        def gl(i):
            if i not in G: M=mat(val(i,'translation',[0,0,0]),val(i,'rotation',[0,0,0,1]),val(i,'scale',[1,1,1]));G[i]=gl(par[i])@M if i in par else M
            return G[i]
        S=np.stack([gl(j) for j in J])@IB
        def pos(k): P,j,w,F=D[k];return np.einsum('nk,nkab,nb->na',w,S[j],np.c_[P,np.ones(len(P))])[:,:3]
        W,H=pos('wear'),pos('skin');c=BVHTree.FromPolygons(W.tolist(),coat.tolist())
        for q in 'LR':
            for part,V,dd,F in(('leg',W,dw,D['wear'][3]),('hand',H,ds,D['skin'][3]),('bracer',W,dw,D['wear'][3])):
                k=np.array([x in((f'hand{q}',) if part=='hand' else (f'fore{q}',) if part=='bracer' else (f'leg{q}',)) for x in dd]);f_=F[k[F].any(1)]
                if len(f_):
                    o=c.overlap(BVHTree.FromPolygons(V.tolist(),f_.tolist()))
                    if o: bad.setdefault((q,part),[]).append((round(float(t),1),len({b for a,b in o})))
    print(A['name'],{k:(len(v),max(v,key=lambda x:x[1])) for k,v in bad.items()} or 'nothing goes through')
