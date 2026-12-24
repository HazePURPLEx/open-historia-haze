"""The page's own bending (part straight blend, part dual quaternion), here, for trying things without a browser."""
from persons import *
from fields import normals,tris
from soft import view
from scipy.spatial.transform import Rotation as Ro
import cv2
PAR=[BONES.index(parent(b)) if parent(b) else -1 for b in BONES]
def pose(V,W4,rot,rest=None,k=.72,joints=None):
    """rot: {bone:(x,y,z) degrees, turned YXZ as three does}"""
    J=np.array([bone_ht(V if joints is None else joints,b)[0] for b in BONES]); Rm=[];T=[]
    for i,b in enumerate(BONES):
        r=Ro.from_euler('YXZ',[rot.get(b,(0,0,0))[1],rot.get(b,(0,0,0))[0],rot.get(b,(0,0,0))[2]],degrees=True)
        if PAR[i]<0: Rm.append(r);T.append(J[i])
        else: p=PAR[i]; Rm.append(Rm[p]*r); T.append(T[p]+Rm[p].apply(J[i]-J[p]))
    I,Wt=W4; out=np.zeros_like(V); Q=np.array([r.as_quat() for r in Rm]); O=np.array([T[i]-Rm[i].apply(J[i]) for i in range(len(BONES))]); M=np.array([r.as_matrix() for r in Rm])
    for c in range(4): i=I[:,c]; out+=Wt[:,c:c+1]*(np.einsum('nij,nj->ni',M[i],V)+O[i])
    q0=Q[I[:,0]]; qr=np.zeros((len(V),4)); qd=np.zeros((len(V),4))
    for c in range(4):
        q=Q[I[:,c]]; s=np.where((q*q0).sum(1)<0,-1,1)[:,None]; q=q*s; t=O[I[:,c]]; d=.5*np.c_[q[:,3:]*t+np.cross(t,q[:,:3]),-(t*q[:,:3]).sum(1)]; qr+=Wt[:,c:c+1]*q; qd+=Wt[:,c:c+1]*d
    l=1/np.linalg.norm(qr,axis=1,keepdims=True); qr*=l; qd*=l; v=qr[:,:3]; w=qr[:,3:]; X=V+2*np.cross(v,np.cross(v,V)+w*V)+2*(w*qd[:,:3]-qd[:,3:]*v+np.cross(v,qd[:,:3])); return out*(1-k)+X*k
def four(W):
    o=np.argsort(-W,1)[:,:4]; w=np.take_along_axis(W,o,1); return o,w/np.maximum(w.sum(1,keepdims=True),1e-9)
BT=tris(F[gfaces('body')]); BT=BT[BT[:,0]!=BT[:,2]]
def mir(d): 
    o=dict(d)
    for k,(x,y,z) in d.items():
        if k.endswith('.L'): o[k[:-1]+'R']=(x,-y,-z)
    return o
if __name__=='__main__':
    W4=four(weights()); ims=[]
    P=[{}, mir({'upperarm01.L':(0,0,-30),'shoulder01.L':(0,0,-6),'lowerarm01.L':(-8,0,-6)}), mir({'clavicle.L':(0,0,-7),'shoulder01.L':(0,0,-12),'upperarm01.L':(0,0,-18),'lowerarm01.L':(-8,0,-6)}),mir({'upperarm01.L':(-70,0,-20),'lowerarm01.L':(-40,-30,0)}),mir({'clavicle.L':(0,0,10),'shoulder01.L':(0,0,25),'upperarm01.L':(0,0,75)})]
    for who in('him','her'):
        V=default_body(who); r=[]
        for p in P: X=pose(V,W4,p); r.append(view([dict(V=X,N=normals(X,BT),F=BT,col=[.75,.52,.4])],[.3,1.35,2.2],[0,1.25,0],W=330,H=330,fov=30))
        ims.append(np.concatenate(r,1))
    cv2.imwrite('out/pose.png',np.concatenate(ims))
