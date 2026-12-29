"""How near the hands come to the coat, in each clip: python clear.py x.glb"""
import json,struct,sys,numpy as np
from scipy.spatial.transform import Rotation as Q
from scipy.spatial import cKDTree
raw=open(sys.argv[1],'rb').read();n=struct.unpack('<I',raw[12:16])[0];j=json.loads(raw[20:20+n]);B=raw[28+n:]
def acc(i):
    a=j['accessors'][i];v=j['bufferViews'][a['bufferView']];c={'VEC3':3,'VEC4':4,'VEC2':2,'SCALAR':1,'MAT4':16}[a['type']];t=np.dtype({5126:'<f4',5122:'<i2',5121:'u1',5123:'<u2',5125:'<u4',5120:'i1'}[a['componentType']]);st=v.get('byteStride',0) or t.itemsize*c;o=v.get('byteOffset',0)+a.get('byteOffset',0);x=np.frombuffer(B,np.uint8,(a['count']-1)*st+t.itemsize*c,o);x=np.lib.stride_tricks.as_strided(x,(a['count'],t.itemsize*c),(st,1)).copy().view(t).reshape(-1,c).astype(float);m={5122:32767,5121:255,5120:127,5123:65535}.get(a['componentType'],1);return x/m if a.get('normalized') else x
nodes=j['nodes'];par={c:i for i,x in enumerate(nodes) for c in x.get('children',[])};skin=j['skins'][0];inv=acc(skin['inverseBindMatrices']).reshape(-1,4,4).transpose(0,2,1)
def world(A,t):
    r={};p={}
    for c in A['channels']:
        s=A['samplers'][c['sampler']];T=acc(s['input'])[:,0];o=acc(s['output']);k=min(np.searchsorted(T,t),len(T)-1);(r if c['target']['path']=='rotation' else p)[c['target']['node']]=o[k]
    M={}
    def g(i):
        if i in M:return M[i]
        m=np.eye(4);m[:3,:3]=Q.from_quat(r.get(i,nodes[i].get('rotation',[0,0,0,1]))).as_matrix();m[:3,3]=p.get(i,nodes[i].get('translation',[0,0,0]));M[i]=(g(par[i])@m) if i in par else m;return M[i]
    return np.array([g(b)@inv[k] for k,b in enumerate(skin['joints'])])
P=[];J=[];W=[];F=[];b=0;mt=[]
for m in j['meshes']:
    for q in m['primitives']:
        a=q['attributes'];v=acc(a['POSITION']);P.append(v);jj=acc(a['JOINTS_0']);J.append(jj.astype(int));w=acc(a['WEIGHTS_0']);W.append(w/w.sum(1,keepdims=True));f=acc(q['indices']).astype(int).reshape(-1,3);F.append(f+b);b+=len(v);mt.append(np.full(len(v),q['material']))
P,J,W,F,mt=map(np.concatenate,(P,J,W,F,mt));nm=[nodes[i]['name'] for i in skin['joints']]
# where the coat is: what hangs on hips and legs, out from the middle, between knee and belt
isc=np.isin(J[:,0],[k for k,x in enumerate(nm) if x.startswith(('hips','leg','shin'))])&(P[:,1]>.6)&(P[:,1]<1.02)&(np.hypot(P[:,0],P[:,2])>.12)
FC=F[isc[F].all(1)]
for A in j['animations']:
    T=max(acc(s['input']).max() for s in A['samplers'])
    for h in 'LR':
        k=nm.index('hand'+h);mine=np.flatnonzero((J[:,0]==k)&(W[:,0]>.9));o=[]
        for t in np.linspace(0,T,13 if A['name']!='talk' else 25):
            M=world(A,t);S=np.einsum('nk,nkij,nj->ni',W,M[J],np.c_[P,np.ones(len(P))])[:,:3];c=S[FC].mean(1);nn=np.cross(S[FC[:,1]]-S[FC[:,0]],S[FC[:,2]]-S[FC[:,0]]);nn/=np.linalg.norm(nn,axis=1)[:,None]+1e-12;rad=c-np.c_[np.sign(c[:,0])*.09,c[:,1],0*c[:,0]];nn*=np.sign((nn*rad).sum(1))[:,None]
            out=np.hypot(c[:,0],c[:,2]);d,i=cKDTree(c).query(S[mine]);o.append(((S[mine]-c[i])*nn[i]).sum(1)[d<.05].min(initial=.05))
        print(A['name'],h,'nearest mm',(np.array(o)*1000).round(0).astype(int).tolist())
