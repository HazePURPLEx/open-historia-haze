"""Turns a shape round the body into a real garment: a fine even mesh, cut along hems and seams, laid out flat like a sewing pattern, dropped as cloth, thinned out, and its folds kept as pictures."""
from fields import *
import scipy.sparse as sp, scipy.sparse.linalg as sla, scipy.sparse.csgraph as cg, subprocess, cv2
from skimage.measure import marching_cubes
fj=nb.njit(cache=True,fastmath=True)

# ---------- meshes ----------
def edges(F_):
    e=np.sort(np.concatenate([F_[:,[0,1]],F_[:,[1,2]],F_[:,[2,0]]]),1); u,i,c=np.unique(e,axis=0,return_inverse=True,return_counts=True); return u,i.reshape(3,-1).T,c
def compact(V,F_,*more):
    u,i=np.unique(F_,return_inverse=True); return (V[u],i.reshape(-1,3))+tuple(m[u] for m in more)
def biggest(V,F_,n=1):
    e=edges(F_)[0]; c=cg.connected_components(sp.coo_matrix((np.ones(len(e)),(e[:,0],e[:,1])),shape=(len(V),len(V))),directed=False)[1]
    k=np.argsort(-np.bincount(c[F_[:,0]]))[:n]; return compact(V,F_[np.isin(c[F_[:,0]],k)])
def main_piece(T_):
    """of a garment's triangles: those of the cloth itself, without its belt loops and what else is sewn on"""
    e=edges(T_)[0]; n=int(T_.max())+1; c=cg.connected_components(sp.coo_matrix((np.ones(len(e)),(e[:,0],e[:,1])),shape=(n,n)),directed=False)[1][T_[:,0]]; return T_[c==np.bincount(c).argmax()]
def adj(n,F_):
    e=edges(F_)[0]; A=sp.coo_matrix((np.ones(len(e)*2),(np.r_[e[:,0],e[:,1]],np.r_[e[:,1],e[:,0]])),shape=(n,n)).tocsr(); return A
def grad(g,P,h=.003,lo=None):
    return np.stack([sample(g,P+d,lo)-sample(g,P-d,lo) for d in np.eye(3)*h],1)/(2*h)
def surface(g,step=1,relax=14,lo=None):
    """an even mesh of g=0"""
    V,F_,_,_=marching_cubes(g[::step,::step,::step],0.); V=V*H*step+(LO if lo is None else lo); V=V.astype(float); F_=F_[:,::-1].astype(int)
    # the winding is checked against the outward slope
    c=V[F_].mean(1)[:2000]; n=np.cross(V[F_[:2000,1]]-V[F_[:2000,0]],V[F_[:2000,2]]-V[F_[:2000,0]])
    if (n*grad(g,c,lo=lo)).sum()<0: F_=F_[:,::-1]
    A=adj(len(V),F_); D=sp.diags(1/np.maximum(np.asarray(A.sum(1)).ravel(),1)); L=D@A
    for i in range(relax):
        M=L@V; d=M-V; G_=grad(g,V,lo=lo); G_/=np.maximum(np.linalg.norm(G_,axis=1,keepdims=True),1e-6); d-=G_*(d*G_).sum(1,keepdims=True); V=V+.6*d
        if i%3==2 or i==relax-1: 
            G_=grad(g,V,lo=lo); l=np.maximum((G_**2).sum(1),.15); V-=.9*G_*(sample(g,V,lo)/l)[:,None]
    return V,F_
def split(V,F_,f,keep=None,attrs=()):
    """splits triangles along f=0 (points already close are moved onto the line). keep='pos' drops the f<0 side. Returns V,F,f"""
    V=V.copy(); f=f.copy(); e,_,_=edges(F_)
    # snap: move the nearer end of a crossing edge onto the line when it is close
    a,b=e[:,0],e[:,1]; cr=(f[a]*f[b]<0); a,b=a[cr],b[cr]; t=f[a]/(f[a]-f[b])
    for (p,q,s) in ((a,b,t),(b,a,1-t)):
        m=s<.32; o=np.argsort(-s[m]); pp,qq,ss=p[m][o],q[m][o],s[m][o]; V[pp]=V[pp]*(1-ss[:,None])+V[qq]*ss[:,None]; f[pp]=0
    f[np.abs(f)<1e-9]=0
    sg=np.sign(f).astype(int); S=sg[F_]; mixed=(S.min(1)<0)&(S.max(1)>0); out=[F_[~mixed]]; new={}; NVv=[V]; nf=[f]; cnt=len(V); av=[]
    def mid(i,j):
        nonlocal cnt
        k=(i,j) if i<j else (j,i)
        if k not in new:
            t=f[i]/(f[i]-f[j]); new[k]=cnt; av.append((i,j,t)); cnt+=1
        return new[k]
    add=[]
    for q in F_[mixed]:
        s=[sg[i] for i in q]
        if 0 in s:
            r=s.index(0); i,j,k=q[r],q[(r+1)%3],q[(r+2)%3]; m=mid(j,k); add+= [(i,j,m),(i,m,k)]
        else:
            r=[x for x in range(3) if s[x]!=s[(x+1)%3] and s[x]!=s[(x+2)%3]][0]; i,j,k=q[r],q[(r+1)%3],q[(r+2)%3]; m,n=mid(i,j),mid(i,k); add+=[(i,m,n),(m,j,k),(m,k,n)]
    if av:
        av=np.array(av); i,j,t=av[:,0].astype(int),av[:,1].astype(int),av[:,2:3]; V=np.concatenate([V,V[i]*(1-t)+V[j]*t]); f=np.concatenate([f,np.zeros(len(av))])
        attrs=tuple(np.concatenate([x,(x[i].T*(1-t[:,0])+x[j].T*t[:,0]).T]) for x in attrs)
    F2=np.concatenate(out+[np.array(add,int).reshape(-1,3)]); F2=F2[(F2[:,0]!=F2[:,1])&(F2[:,1]!=F2[:,2])&(F2[:,0]!=F2[:,2])]
    if keep: 
        m=f[F2].min(1)>=-1e-9; m&=f[F2].max(1)>0; r=compact(V,F2[m],f,*attrs); return r
    return (V,F2,f)+attrs
def loops(F_):
    """open edges chained into closed rings of points"""
    d=np.concatenate([F_[:,[0,1]],F_[:,[1,2]],F_[:,[2,0]]]); s=set(map(tuple,d.tolist())); nx={}
    for a,b in s:
        if (b,a) not in s: nx.setdefault(a,[]).append(b)
    out=[]
    while nx:
        a=next(iter(nx)); r=[a]; b=a
        while b in nx:
            l=nx[b]; c=l.pop(); 
            if not l: del nx[b]
            b=c
            if b==a: break
            r.append(b)
        if b==a and len(r)>5: out.append(np.array(r))
    return sorted(out,key=lambda r:-len(r))
def evenloop(V,F_,it=12):
    """smooths the open edges along themselves"""
    V=V.copy()
    for r in loops(F_):
        if len(r)<8: continue
        for _ in range(it): p=V[r]; V[r]=p*.5+.25*(np.roll(p,1,0)+np.roll(p,-1,0))
    return V

# ---------- cloth ----------
@fj
def _samp(g,x,y,z,lo,h):
    a=(x-lo[0])/h;b=(y-lo[1])/h;c=(z-lo[2])/h
    i=min(max(int(a),0),g.shape[0]-2);j=min(max(int(b),0),g.shape[1]-2);k=min(max(int(c),0),g.shape[2]-2); u=min(max(a-i,0),1);v=min(max(b-j,0),1);w=min(max(c-k,0),1)
    return ((g[i,j,k]*(1-u)+g[i+1,j,k]*u)*(1-v)+(g[i,j+1,k]*(1-u)+g[i+1,j+1,k]*u)*v)*(1-w)+((g[i,j,k+1]*(1-u)+g[i+1,j,k+1]*u)*(1-v)+(g[i,j+1,k+1]*(1-u)+g[i+1,j+1,k+1]*u)*v)*w
@fj
def _drop(V,X,E,L,K,B,BL,BK,g,lo,h,skin,inv,grav,steps,iters,damp,floor,hold,TA,TD):
    """X: points, V: speed (metres a step). E,L,K: stretch. B: bending. inv: 0 = pinned. hold: pull back to the start shape"""
    X0=X.copy(); n=len(X)
    for s in range(steps):
        P=X.copy()
        for i in range(n):
            if inv[i]>0:
                V[i,1]-=grav
                for c in range(3): X[i,c]+=V[i,c]*damp
        for it in range(iters):
            for e in range(len(E)):
                a,b=E[e,0],E[e,1]; w=inv[a]+inv[b]
                if w==0: continue
                dx=X[b,0]-X[a,0];dy=X[b,1]-X[a,1];dz=X[b,2]-X[a,2]; l=np.sqrt(dx*dx+dy*dy+dz*dz)+1e-12; k=K[e]*(1. if l>L[e] else .7); f=k*(l-L[e])/l/w
                X[a,0]+=dx*f*inv[a];X[a,1]+=dy*f*inv[a];X[a,2]+=dz*f*inv[a];X[b,0]-=dx*f*inv[b];X[b,1]-=dy*f*inv[b];X[b,2]-=dz*f*inv[b]
            for e in range(len(B)):
                a,b=B[e,0],B[e,1]; w=inv[a]+inv[b]
                if w==0: continue
                dx=X[b,0]-X[a,0];dy=X[b,1]-X[a,1];dz=X[b,2]-X[a,2]; l=np.sqrt(dx*dx+dy*dy+dz*dz)+1e-12; f=BK[e]*(l-BL[e])/l/w
                X[a,0]+=dx*f*inv[a];X[a,1]+=dy*f*inv[a];X[a,2]+=dz*f*inv[a];X[b,0]-=dx*f*inv[b];X[b,1]-=dy*f*inv[b];X[b,2]-=dz*f*inv[b]
            if it%2==1 or it==iters-1:
                for i in range(n):
                    if inv[i]==0: continue
                    d=_samp(g,X[i,0],X[i,1],X[i,2],lo,h)-skin[i]
                    if d<0:
                        q=.004; gx=_samp(g,X[i,0]+q,X[i,1],X[i,2],lo,h)-_samp(g,X[i,0]-q,X[i,1],X[i,2],lo,h);gy=_samp(g,X[i,0],X[i,1]+q,X[i,2],lo,h)-_samp(g,X[i,0],X[i,1]-q,X[i,2],lo,h);gz=_samp(g,X[i,0],X[i,1],X[i,2]+q,lo,h)-_samp(g,X[i,0],X[i,1],X[i,2]-q,lo,h)
                        l=np.sqrt(gx*gx+gy*gy+gz*gz)+1e-9; X[i,0]-=gx/l*d;X[i,1]-=gy/l*d;X[i,2]-=gz/l*d
                        # cloth on skin does not slide
                        for c in range(3): X[i,c]+= (P[i,c]-X[i,c])*.12
        for i in range(n):
            if TA[i]>=0:
                a=TA[i]; dx=X[i,0]-X[a,0];dy=X[i,1]-X[a,1];dz=X[i,2]-X[a,2]; l=np.sqrt(dx*dx+dy*dy+dz*dz)+1e-12
                if l>TD[i]: q=TD[i]/l; X[i,0]=X[a,0]+dx*q;X[i,1]=X[a,1]+dy*q;X[i,2]=X[a,2]+dz*q
        for i in range(n):
            if X[i,1]<floor: X[i,1]=floor
            for c in range(3):
                X[i,c]+=(X0[i,c]-X[i,c])*hold[i]; V[i,c]=X[i,c]-P[i,c]
            l=np.sqrt(V[i,0]**2+V[i,1]**2+V[i,2]**2)
            if l>.004:
                for c in range(3): V[i,c]*=.004/l
def bends(F_):
    """the far corners of every two triangles that share a side"""
    o=np.concatenate([F_[:,[0,1,2]],F_[:,[1,2,0]],F_[:,[2,0,1]]]); k=np.sort(o[:,:2],1); i=np.lexsort((k[:,1],k[:,0])); k=k[i];o=o[i]; m=np.where((k[1:]==k[:-1]).all(1))[0]; return np.stack([o[m,2],o[m+1,2]],1)
def drop(who,V,F_,extra,stiff=.12,grav=.00022,steps=120,iters=10,skin=.004,pin=None,hold=0.,noise=.0015,seed=1,stretch=.9,rest=None,g=None,far=0,push=None,tether=None,floor=-9.,wide=25):
    """extra: how much longer the cloth is than the shape it starts on: (n,) or (n,3) by direction"""
    E=edges(F_)[0]; B=bends(F_); rng=np.random.default_rng(seed); g=fld(who)['all'] if g is None else g
    def rl(E):
        d=V[E[:,1]]-V[E[:,0]]
        if isinstance(extra,tuple): # (along, across, axis): longer along the limb than round it
            al,ac,ax=extra; l=np.linalg.norm(d,axis=1)+1e-12; m=lambda q:(q[E[:,0]]+q[E[:,1]])/2; a=m(ax); a/=np.linalg.norm(a,axis=1,keepdims=True)+1e-9; c2=((d/l[:,None]*a).sum(1))**2; return l*(1+m(ac)+(m(al)-m(ac))*c2)
        x=np.asarray(extra,float)
        if x.ndim==0: return np.linalg.norm(d,axis=1)*(1+x)
        m=(x[E[:,0]]+x[E[:,1]])/2
        return np.linalg.norm(d,axis=1)*(1+m) if m.ndim==1 else np.linalg.norm(d*(1+m),axis=1)
    L=rl(E); BL=rl(B); inv=np.ones(len(V)) if pin is None else np.where(pin,0.,1.)
    # neighbouring constraints are shuffled so no direction wins
    i=rng.permutation(len(E)); E,L=E[i],L[i]; i=rng.permutation(len(B)); B,BL=B[i],BL[i]
    A=adj(len(V),F_); D=sp.diags(1/np.maximum(np.asarray(A.sum(1)).ravel(),1)); nz=rng.normal(size=V.shape)
    for _ in range(wide): nz=D@(A@nz)
    X=V+nz/ nz.std()*noise*inv[:,None]
    if push is not None: X=X+push*inv[:,None]
    s=np.full(len(V),skin) if np.isscalar(skin) else skin; st=np.asarray(stiff,float); st=np.full(len(B),st) if st.ndim==0 else (st[B[:,0]]+st[B[:,1]])/2
    h=np.full(len(V),hold) if np.isscalar(hold) else hold
    _drop(np.zeros_like(X),X,E,L,np.full(len(E),stretch),B,BL,st,g.astype(np.float32),LO,H,s,inv,grav,steps,iters,.96,floor,h,*(tether if tether is not None else (np.full(len(V),-1),np.zeros(len(V))))); return X
def soften(V,F_,it=2,k=.5,fix=None):
    A=adj(len(V),F_); D=sp.diags(1/np.maximum(np.asarray(A.sum(1)).ravel(),1)); L=D@A; b=np.unique(np.concatenate(loops(F_))) if len(loops(F_)) else np.array([],int); V=V.copy(); keep=V.copy()
    for i in range(it):
        for s in(k,-k*1.04): 
            V=V+s*(L@V-V); V[b]=keep[b]
    return V

def calm(V,F_,m,it=14):
    """takes the crumple out of a part (m from 0 to 1), edges included"""
    V=V.copy(); A=adj(len(V),F_); D=sp.diags(1/np.maximum(np.asarray(A.sum(1)).ravel(),1)); L=D@A; lp=loops(F_); e=np.unique(np.concatenate(lp)) if lp else np.array([],int); inn=np.ones(len(V)); inn[e]=0
    for _ in range(it):
        V=V+(m*inn*.6)[:,None]*(L@V-V)
        for r in lp: p=V[r]; V[r]=p+(m[r]*.6)[:,None]*((np.roll(p,1,0)+np.roll(p,-1,0))/2-p)
    return V
# ---------- flat patterns ----------
def flatten(V,F_):
    """one piece laid flat, true to size (least squares conformal, then evened towards true lengths)"""
    n=len(V); a,b,c=V[F_[:,0]],V[F_[:,1]],V[F_[:,2]]; e1=b-a; l=np.linalg.norm(e1,axis=1); x=e1/l[:,None]; nn=np.cross(e1,c-a); A2=np.linalg.norm(nn,axis=1); y=np.cross(nn/np.maximum(A2,1e-15)[:,None],x)
    p=np.zeros((len(F_),3,2)); p[:,1,0]=l; p[:,2,0]=((c-a)*x).sum(1); p[:,2,1]=((c-a)*y).sum(1); s=1/np.sqrt(np.maximum(A2,1e-12))
    W=np.stack([p[:,2]-p[:,1],p[:,0]-p[:,2],p[:,1]-p[:,0]],1)*s[:,None,None]; T=len(F_); r=np.repeat(np.arange(T),3); cc=F_.ravel(); re=W[:,:,0].ravel(); im=W[:,:,1].ravel()
    R=sp.csr_matrix((re,(r,cc)),shape=(T,n)); I=sp.csr_matrix((im,(r,cc)),shape=(T,n)); M=sp.bmat([[R,-I],[I,R]]).tocsc()
    i=int(np.argmax(V[:,1])); j=int(np.argmin(V[:,1])); d=np.linalg.norm(V[i]-V[j]); fix=np.array([i,j,n+i,n+j]); val=np.array([0,0,d,0.]); free=np.setdiff1d(np.arange(2*n),fix)
    rhs=-M[:,fix]@val; Mf=M[:,free]; q=sla.spsolve((Mf.T@Mf+1e-10*sp.eye(len(free))).tocsc(),Mf.T@rhs); u=np.zeros(2*n); u[free]=q; u[fix]=val; uv=np.stack([u[:n],u[n:]],1)
    if not np.isfinite(uv).all(): raise ValueError('flatten')
    # as rigid as possible: a few rounds
    cot=[]
    P3=p
    for k in range(3):
        o,i1,i2=p[:,k],p[:,(k+1)%3],p[:,(k+2)%3]; u1=i1-o; u2=i2-o; cot.append((u1*u2).sum(1)/np.maximum(np.abs(u1[:,0]*u2[:,1]-u1[:,1]*u2[:,0]),1e-12))
    cot=np.clip(np.stack(cot,1),.05,20)
    I_=[];J_=[];Wv=[]
    for k in range(3): i1,i2=F_[:,(k+1)%3],F_[:,(k+2)%3]; I_+=[i1,i2];J_+=[i2,i1];Wv+=[cot[:,k]]*2
    WW=sp.coo_matrix((np.concatenate(Wv),(np.concatenate(I_),np.concatenate(J_))),shape=(n,n)).tocsr(); Lp=sp.diags(np.asarray(WW.sum(1)).ravel())-WW; solve=sla.factorized((Lp+1e-8*sp.eye(n)).tocsc())
    for _ in range(12):
        S=np.zeros((T,2,2)); 
        for k in range(3):
            i1,i2=(k+1)%3,(k+2)%3; e0=p[:,i1]-p[:,i2]; e=uv[F_[:,i1]]-uv[F_[:,i2]]; S+=cot[:,k][:,None,None]*(e0[:,:,None]*e[:,None,:])
        # best turn of each triangle
        an=np.arctan2(S[:,0,1]-S[:,1,0],S[:,0,0]+S[:,1,1]); co,si=np.cos(an),np.sin(an); b_=np.zeros((n,2))
        for k in range(3):
            i1,i2=(k+1)%3,(k+2)%3; e0=p[:,i1]-p[:,i2]; e=np.stack([co*e0[:,0]-si*e0[:,1],si*e0[:,0]+co*e0[:,1]],1)*cot[:,k][:,None]; np.add.at(b_,F_[:,i1],e); np.add.at(b_,F_[:,i2],-e)
        uv=np.stack([solve(b_[:,0]),solve(b_[:,1])],1)
    return uv-uv.mean(0)
def upright(uv,V,up):
    """turns a piece so that `up` (a value at each point) goes up the picture"""
    c=np.polyfit(uv[:,0],up,1)[0] if False else None
    A=np.c_[uv,np.ones(len(uv))]; g=np.linalg.lstsq(A,up,rcond=None)[0][:2]; g/=np.linalg.norm(g); R=np.array([[g[1],-g[0]],[g[0],g[1]]]); q=uv@R.T
    return q-q.min(0)
def pack_charts(ch,gap=.012):
    """boxes on shelves in the smallest square; returns places and the square's side"""
    sz=[c.max(0)-c.min(0)+gap for c in ch]; o=sorted(range(len(ch)),key=lambda i:-sz[i][1]); best=None
    for S in np.geomspace(max(max(s) for s in sz),6,240):
        x=y=0; h=0; pos={}; ok=True
        for i in o:
            w,t=sz[i]
            if w>S: ok=False;break
            if x+w>S: x=0;y+=h;h=0
            pos[i]=(x,y); x+=w; h=max(h,t)
        if ok and y+h<=S: best=(S,pos); break
    S,pos=best; return [c-c.min(0)+np.array(pos[i])+gap/2 for i,c in enumerate(ch)],S
