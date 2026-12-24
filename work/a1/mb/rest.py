"""From their stance to ours: arms and legs lie at rest where last night's did, so every saved pose still means the same."""
from newbase import *
from scipy.spatial.transform import Rotation as Ro
PAR=[BONES.index(ML.parent(b)) if ML.parent(b) else -1 for b in BONES]
def top4(W): o=np.argsort(-W,1)[:,:4]; w=np.take_along_axis(W,o,1); return o,w/np.maximum(w.sum(1,keepdims=True),1e-9)
def turns(who,J,JT,Vh):
    """one turn for each bone, from the new body's own directions to last night's"""
    H={b:ML.bone_ht(Vh,b) for b in BONES}; A={b:(J[i],JT[i]) for i,b in enumerate(BONES)}; T=[np.eye(3) for _ in BONES]; up=np.array([0,1.,0]); fw=np.array([0,0,1.])
    def set_(names,pa,pb,hh,hn,share=1.):
        f0=frame(A[pa][0],A[pb][0] if isinstance(pb,str) else pb[0],hn); f1=frame(H[pa][0],H[pb][0] if isinstance(pb,str) else pb[1],hh); M=f1@f0.T
        for n in names: T[BONES.index(n)]=M
    for s in 'LR':
        ph=lambda D:np.cross(D['finger2-1.'+s][0]-D['wrist.'+s][0],D['finger5-1.'+s][0]-D['wrist.'+s][0]); pH,pN=ph(H),ph(A)
        set_([f'upperarm01.{s}',f'upperarm02.{s}'],'upperarm01.'+s,'lowerarm01.'+s,up,up); set_([f'lowerarm02.{s}'],'lowerarm01.'+s,'wrist.'+s,pH,pN); a=T[BONES.index('lowerarm02.'+s)].copy(); set_([f'lowerarm01.{s}'],'lowerarm01.'+s,'wrist.'+s,up,up); b=T[BONES.index('lowerarm01.'+s)]; T[BONES.index('lowerarm01.'+s)]=Ro.from_rotvec(Ro.from_matrix(a@b.T).as_rotvec()*.35).as_matrix()@b
        set_([f'wrist.{s}'],'wrist.'+s,'finger3-1.'+s,pH,pN)
        for f in range(1,6):
            for k in(1,2,3): n=f'finger{f}-{k}.{s}'; m=f'finger{f}-{k+1}.{s}' if k<3 else (A[n][1],H[n][1]); set_([n],n,m,pH,pN)
        set_([f'upperleg01.{s}',f'upperleg02.{s}'],'upperleg01.'+s,'lowerleg01.'+s,fw,fw); set_([f'lowerleg01.{s}',f'lowerleg02.{s}'],'lowerleg01.'+s,'foot.'+s,fw,fw)
        # the feet stay flat on the floor and only turn outwards or in
        g=lambda D:np.arctan2(*(D['toe.'+s][0]-D['foot.'+s][0])[[0,2]]); r=Ro.from_euler('y',g(H)-g(A)).as_matrix(); T[BONES.index('foot.'+s)]=r; T[BONES.index('toe.'+s)]=r
        # collar bones share a little of it
        q=(H['upperarm01.'+s][0]-H['clavicle.'+s][0]),(A['upperarm01.'+s][0]-A['clavicle.'+s][0])
    # the neck stands as upright as last night's did; the head stays level
    ln=lambda D:np.arctan2(*(D['head'][0]-D['neck01'][0])[[2,1]]); a=ln(H)-ln(A)
    for n,w in(('neck01',.6),('neck02',1.),('neck03',1.)): T[BONES.index(n)]=Ro.from_euler('x',a*w).as_matrix()
    return np.array(T)
def put(V,W4,T,J,k=.72):
    """the page's own bending, with a turn in the world given for each bone"""
    n=len(BONES); P=np.zeros((n,3)); 
    for i in range(n): P[i]=J[i] if PAR[i]<0 else P[PAR[i]]+T[PAR[i]]@(J[i]-J[PAR[i]])
    O=P-np.einsum('nij,nj->ni',T,J); I,w=W4; out=sum(w[:,c:c+1]*(np.einsum('nij,nj->ni',T[I[:,c]],V)+O[I[:,c]]) for c in range(4)); Q=Ro.from_matrix(T).as_quat(); q0=Q[I[:,0]]; qr=np.zeros((len(V),4)); qd=np.zeros((len(V),4))
    for c in range(4): q=Q[I[:,c]]; q=q*np.where((q*q0).sum(1)<0,-1,1)[:,None]; t=O[I[:,c]]; dd=.5*np.c_[q[:,3:]*t+np.cross(t,q[:,:3]),-(t*q[:,:3]).sum(1)]; qr+=w[:,c:c+1]*q; qd+=w[:,c:c+1]*dd
    l=1/np.linalg.norm(qr,axis=1,keepdims=True); qr*=l; qd*=l; v=qr[:,:3]; s=qr[:,3:]; X=V+2*np.cross(v,np.cross(v,V)+s*V)+2*(s*qd[:,:3]-qd[:,3:]*v+np.cross(v,qd[:,:3])); return out*(1-k)+X*k,P
class Body:
    """a person: V at rest, bones, weights; and how any change of shape in their own stance comes out in ours"""
    def __init__(s,who):
        d=np.load(HERE+f'base_{who}.npz',allow_pickle=True); s.who=who; s.V0=d['V']; s.W=d['W']; s.F=d['F']; s.fi=d['fi']; s.marks={k:int(v) for k,v in d['marks']}; s.J0,s.JT0=d['JH'],d['JT']; s.eyes0=d['eyes']; s.body=np.unique(s.F); s.W4=top4(s.W); s.Vh=np.load(HERE+f'reg_{who}.npz')['Vh']; s.T=turns(who,s.J0,s.JT0,s.Vh)
        s.mix=[[joint_mix(p,s.V0,s.body) for p in (s.J0[i],s.JT0[i])] for i in range(len(BONES))]; s.V,s.J,s.JT=s.rest(s.V0); s.drop=s.V[s.body,1].min(); s.V[:,1]-=s.drop; s.J[:,1]-=s.drop; s.JT[:,1]-=s.drop
    def joints(s,V): return np.array([w@V[o]+c for (o,w,c),_ in s.mix]),np.array([w@V[o]+c for _,(o,w,c) in s.mix])
    def rest(s,V):
        J,JT=s.joints(V); X,P=put(V,s.W4,s.T,J); return X,P,P+np.einsum('nij,nj->ni',s.T,JT-J)
    def moved(s,D):
        """what a change D in their stance is in ours: of the skin, of the bones"""
        X,P,Q=s.rest(s.V0+D); g=s.drop; return X-[0,g,0]-s.V,P-[0,g,0]-s.J,Q-[0,g,0]-s.JT
    def turn(s,D): 
        """small movements of the face: only turned with the head (which is not turned at all)"""
        return D
if __name__=='__main__':
    from soft import view; import cv2; o=[]
    for who in('her','him'):
        b=Body(who); T=tri(b.F); bt=tri(ML.F[ML.gfaces('body')]); bt=bt[bt[:,0]!=bt[:,2]]; row=[]
        for V_,t in((b.V,T),(b.Vh,bt)):
            m=dict(V=V_,N=vn(V_,t),F=t,col=[.75,.55,.45]); row+=[view([m],[.0,1.,4.6],[0,.9,0],fov=24,W=420,H=560),view([m],[4.6,1.,0],[0,.9,0],fov=24,W=300,H=560)]
        o.append(np.concatenate(row,1)); print(who,'hands off by',np.round((b.J-np.array([ML.bone_ht(b.Vh,x)[0] for x in BONES]))[[BONES.index(x) for x in('wrist.L','foot.L','head','lowerleg01.L')]],3).tolist())
    cv2.imwrite('/tmp/rest.png',np.concatenate(o))
