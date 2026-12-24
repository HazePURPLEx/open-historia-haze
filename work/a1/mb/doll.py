"""The plain surface that stands where underwear lies: closed and softly rounded like a shop dummy's. Nothing of what MB-Lab has there is kept: those points are laid anew on a smooth sheet hung from the skin round about."""
from rest import *
from garment import occlusion
import scipy.sparse.linalg as sla
def zone(who):
    r=raw(who); mats=[str(m) for m in r['mats']]; F=r['F']; f=np.where(r['M']==mats.index('MBlab_generic'))[0]; skin=np.where(np.isin(r['M'],[mats.index('MBLab_skin3'),mats.index('MBLab_nails')]))[0]; v=np.setdiff1d(np.unique(F[f]),np.unique(F[skin])); return f,v
def sheet(b,V):
    """V in our stance -> the same with the zone laid smooth"""
    who=b.who; f=who=='her'; F=b.F; fz,vz=zone(who); n=len(V); T=tri(F); N=vn(V,T); J=lambda x:b.J[BONES.index(x)]; hip=J('upperleg01.L'); chest=J('spine02')[1] if 'spine02' in BONES else 1.2; up=V[:,1]>(hip[1]+J('upperarm01.L')[1])/2
    op=np.zeros(n); op[vz]=occlusion(V[vz],N[vz],[(V,T)],rays=96,reach=.10); w=np.zeros(n)
    # what the sheet still follows: the open round shape, never the front middle of the hips, a fold, or the point of a breast
    x,y,z=V.T; k=b.V[:,1].max()/1.75; mid=(~up)&(z>hip[2]-.03)&(np.abs(x)<.075*k)&(y<hip[1]+.045*k); low=(~up)&(y<hip[1]-.02*k)&(np.abs(x)<.055*k); cleft=(~up)&(z<hip[2]-.02)&(np.abs(x)<.026*k)
    keep=(op>.72)&~mid&~low&~cleft; w[vz]=keep[vz]
    for s in(1,-1):
        q=vz[up[vz]&(V[vz,0]*s>.02)&(N[vz,2]>.1)]; 
        if len(q): c=q[V[q,2].argmax()]; w[np.linalg.norm(V-V[c],axis=1)<(.034 if f else .028)]=0
    L=lap(n,F); e=np.zeros(n,bool); e[vz]=1; fix=~e; A=(L.T@(L.T@L)@L) if 0 else (L@L); A=A[vz]; W=sp.diags(np.where(w[vz]>0,.035 if f else .05,0.)); I=sp.identity(n).tocsr()[vz]
    M=sp.vstack([A[:,vz],W@I[:,vz]]).tocsc(); R=np.r_[-(A[:,np.where(fix)[0]]@V[fix]),W@V[vz]]; X=V.copy(); H=(M.T@M).tocsc(); lu=sla.splu(H); X[vz]=lu.solve(M.T@R); 
    # even it out along itself, so that no closer weave of the net shows as a mark
    for _ in range(25): X[vz]-=.5*(L@X)[vz]*(1-.9*(w[vz]>0))[:,None]
    b.sheetM=(vz,w); return X
def smooth_move(b,D):
    """a change of shape, evened out over the zone"""
    vz,_=b.sheetM; L=b.__dict__.setdefault('L_',lap(len(D),b.F)); D=D.copy()
    for _ in range(40): D[vz]-=.6*(L@D)[vz]
    return D
if __name__=='__main__':
    from soft import view; import cv2; o=[]
    for who in('her','him'):
        b=Body(who); fz,vz=zone(who); X=sheet(b,b.V); T=tri(b.F); c=(X[b.body].max(0)+X[b.body].min(0))/2; h=b.J[BONES.index('upperleg01.L')][1]; m=dict(V=X,N=vn(X,T),F=T,col=[.55,.62,.70]); row=[]
        for ey,at,fov in(([0,h+.25,3.2],[0,h+.22,0],15),([2.6,h+.25,1.9],[0,h+.22,0],15),([0,h+.25,-3.2],[0,h+.22,0],15),([.0,h-.5,3.0],[0,h,0],8)): row.append(view([m],ey,at,fov=fov,W=360,H=460))
        o.append(np.concatenate(row,1)); print(who,'zone faces',len(fz),'points',len(vz),'moved mm mean',np.linalg.norm(X-b.V,axis=1)[vz].mean()*1000)
    cv2.imwrite('/tmp/doll.png',np.concatenate(o))
