"""What lies round a face that was cut out of a Meshy model with hair: worked out on the unrolled front (model.az), as two pictures: how far out the skin is, and its colour."""
from model import *; from scipy.sparse import diags,kron,identity; from scipy.sparse.linalg import spsolve; from scipy.interpolate import CubicSpline,PchipInterpolator
LIM=1.7; n=2048; PX=n/(2*LIM); X=(np.arange(n)+.5)/PX-LIM; xx,yy=np.meshgrid(X,-X); far=np.hypot(xx,yy)
half=lambda L: np.array(L+[(-x,y) for x,y in L[::-1] if x>1e-6],float)
OUTER=half([(0,1.15),(.4,1.08),(.75,.92),(1.0,.62),(1.2,.3),(1.36,0),(1.40,-.3),(1.35,-.55),(1.22,-.8),(1.1,-1.02),(.8,-1.22),(.4,-1.32),(0,-1.35)])   # from here on the other head
CUT=half([(0,.88),(.2,.85),(.31,.76),(.395,.655),(.48,.606),(.545,.585),(.583,.535),(.63,.475),(.68,.43),(.71,.385),(.755,.285),(.85,.13),(.98,-.03),(1.10,-.17),(1.17,-.31),(1.12,-.47),(1.0,-.62),(.93,-.80),(.88,-.96),(.70,-1.10),(.4,-1.19),(0,-1.21)]).tolist()   # where to begin: Celeste's
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components
def curve(q,m=2400): q=np.array(q,float); q=np.r_[q,q[:1]]; t=np.r_[0,np.cumsum(np.linalg.norm(np.diff(q,axis=0),axis=1)**.5)]; return CubicSpline(t,q,bc_type='periodic')(np.linspace(0,t[-1],m,endpoint=False))
at=lambda c: np.c_[(c[:,0]+LIM)*PX,(LIM-c[:,1])*PX]
def inside(c): m=np.zeros((n,n),np.uint8); cv2.fillPoly(m,[np.round(at(np.asarray(c))*256).astype(np.int32)],1,shift=8); return m>0
def unrolled(p,U,I,C):
    """The skin's colour and how far out it is, on the unrolled front."""
    q=az(p); s=np.c_[at(q),q[:,2]]; c=q[I]; J=I[(np.ptp(c[:,:,0],1)<.5)&(np.ptp(c[:,:,1],1)<.5)]; Z,T,B=ras(s,J,n,n); m=T>=0; t=J[T[m]]; l=np.c_[B[m],1-B[m].sum(1)]; o=np.zeros((n,n,3),np.uint8); o[m]=spot(C,(U[t]*l[:,:,None]).sum(1)); return o,Z
def under(p,I,over=.012,clear=.08):
    """Which triangles are left when glasses and loose locks are off: whatever hangs together, stands off the skin behind it and somewhere clears it well goes. The nose and mouth, which have skin behind skin of their own, stay."""
    q=az(p); c=q[I]; m=np.cross(p[I[:,1]]-p[I[:,0]],p[I[:,2]]-p[I[:,0]]); t=(((m*(p[I].mean(1)-CEN)).sum(1)>0)&(np.ptp(c[:,:,0],1)<.5)&(np.ptp(c[:,:,1],1)<.5)&(c[:,:,2].min(1)>1.9)); Z=-ras(np.c_[at(q),-q[:,2]],I[t],n,n)[0]; k=c.mean(1); a=at(k).astype(int); far_=((a<0)|(a>=n)).any(1); a=a.clip(0,n-1); up=np.where(far_,0,k[:,2]-Z[a[:,1],a[:,0]]); on=np.flatnonzero(up>over)
    w=np.unique(np.round(p*2e4).astype(np.int64),axis=0,return_inverse=True)[1].ravel(); J=w[I[on]]; l=connected_components(coo_matrix((np.ones(len(J)*2,np.int8),(np.r_[J[:,0],J[:,1]],np.r_[J[:,1],J[:,2]])),shape=(w.max()+1,)*2),directed=False)[1][J[:,0]]
    top=np.zeros(l.max()+1); np.maximum.at(top,l,up[on]); own=np.zeros(l.max()+1,bool); own[l[(abs(k[on,0])<.35)&(k[on,1]<.05)&(k[on,1]>-.65)]]=True; r=np.ones(len(I),bool); r[on[(top>clear)[l]&~own[l]]]=False; return r
g=lambda a,s: cv2.GaussianBlur(a.astype(np.float32),(0,0),s); wide=lambda m,k: cv2.dilate(m.astype(np.uint8),np.ones((k,k),np.uint8))>0; thin=lambda m,k: cv2.erode(m.astype(np.uint8),np.ones((k,k),np.uint8))>0; dist=lambda m: cv2.distanceTransform(m.astype(np.uint8),2,5); up=lambda m,a: m[...,None] if a.ndim==3 else m
blur=lambda a,w,s: g(a*up(w,a),s)/np.maximum(up(g(w,s),a),1e-4); mirror=lambda a: a[:,::-1]
def smooth(v,w,k,w0,to=0.):
    """The smoothest field through v where w is large, drawn to `to` by w0."""
    s=lambda a: cv2.resize(a.astype(np.float32),(k,k),interpolation=cv2.INTER_AREA); W=s(w); V=s(v*w)/np.maximum(W,1e-6); W=np.where(W>w.max()*1e-4,W,0).ravel(); V=np.where(W>0,V.ravel(),0); w0=s(np.broadcast_to(w0,(n,n))).ravel(); e=np.ones(k); D=diags([e[:-1],-2*e,e[:-1]],[-1,0,1]).tolil(); D[0,0]=D[-1,-1]=-1; L=(kron(identity(k),D)+kron(D,identity(k))).tocsr()
    return cv2.resize(spsolve((L.T@L+diags(W+w0)).tocsc(),W*V+w0*to).reshape(k,k).astype(np.float32),(n,n),interpolation=cv2.INTER_CUBIC)
def outwards(e,m,sizes,reach):
    """What stands in m, carried on past its edge and fading out."""
    w=m.astype(np.float32); o=0; k=1e-6   # (near the edge what stands beside it counts, further out the mean of more and more of it)
    for s in sizes: c=(sizes[0]/s)**2; a=g(w,s)**2; o=o+c*a[...,None]*g(e*up(w,e),s)/np.maximum(g(w,s),1e-5)[...,None] if e.ndim==3 else o+c*a*g(e*w,s)/np.maximum(g(w,s),1e-5); k=k+c*a
    return g(o/up(k,e),5)*up(np.exp(-np.minimum(dist(~m)/reach,9.)**2),e)
log=lambda c: np.log(np.maximum(c.astype(np.float32),3.))
def skin(C,cut):
    """Her clean skin outside the cut: near in colour to her cheeks, and no narrow strips between locks."""
    L=cv2.cvtColor(cv2.GaussianBlur(C,(0,0),1.5),cv2.COLOR_BGR2LAB).astype(float); m=np.median(L[cut&(abs(yy+.25)<.2)&(abs(abs(xx)-.6)<.2)],0); ok=(abs(L-m)<[42,11,13]).all(2); return thin(cv2.morphologyEx(ok.astype(np.uint8),cv2.MORPH_OPEN,cv2.getStructuringElement(2,(41,41))),47)
def fit(hC,hR,dC,dR,S):
    """hC, hR: her colour and how far out; dC, dR: the other head's; S: the settings. Gives LR, LC (logs of the two pictures), what the other head is moved by and what its colour is changed by."""
    cut,outer=inside(curve(S['cut'])),inside(curve(OUTER)); hid=np.zeros((n,n),bool)
    for q in S.get('hidden',[]): hid|=inside(q)&cut   # (a lock across the face)
    own=cut&~hid; bad=dR<=0; dR=np.where(bad,1.,dR); lh,ld=np.log(np.where(hR>0,hR,1.)),np.log(dR); s=skin(hC,cut)&(yy>np.where(abs(xx)>.55,-.85,-1.27))&~((abs(xx)<1.)&(yy>.2)&(yy<1.))&(abs(xx)<1.6); known=own|(s&~cut)
    hole=wide(bad|((dC[...,0].astype(int)>dC[...,2])&(yy<-1)),25); face=((abs(xx)>.40)&(abs(xx)<.98)&(yy>.24)&(yy<.80))|((abs(xx)<.5)&(yy>.25)&(yy<.72))|((abs(xx)<.45)&(yy<.3)&(yy>-.75)); off=hole|face   # (the other's own brows, eyes, nose and mouth are not wanted)
    f=g(wide(off,9),5); base=ld*(1-f)+g(smooth(ld,~off*50.,256,1e-9),9)*f; w=g(wide(outer,241)&((abs(xx)<1.4)|(yy>1.1)),14); base=base*(1-w)+g(base,30)*w   # (evenly up to the ears)
    e=np.where(own,g(np.where(own,lh-base,0),.8)/np.maximum(g(own,.8),1e-3),blur(lh-base,known.astype(np.float32),14)); move=g(smooth(np.where(known,e,0),np.where(own,4.,np.where(known,.004,0.)),340,np.where(yy<-1.3,3e-3,np.where((abs(xx)>1.5)|(yy>1.45),1e-3,1e-7))),9)
    r=base+move; r=r+outwards((lh-r)*own,own,(2,4,8,16,32),45); d=dist(~own); LR=np.where(own,lh,r)
    for reach,by in((6,2.5),(16,7)): k=np.exp(-(d/reach)**2)*~own; LR=LR*(1-k)+g(LR,by)*k
    turns=[(g((xx>t[0])&(xx<t[1])&(yy>t[2])&(yy<t[3]),S.get('soft',50)),int(round((t[4] if len(t)>4 else 0)*PX))) for t in S.get('turned',[])]
    def turned(F,o,m,up_): M=np.roll(mirror(F),-up_,0); return M+outwards((o-M)*up(m,o),m,(4,8,16,32,64)+((128,) if S.get('reach',110)>200 else ()),S.get('reach',110))
    for t,u in turns: k=t*~own; LR=LR*(1-k)+turned(LR,lh,wide(t>.02,3)&own,u)*k
    d=np.where(own,dist(own),dist(~own)); k=np.exp(-(d/15)**2)*(1-g(wide((abs(abs(xx)-.53)<.31)&(yy>.24)&(yy<.63),3),6)); before=LR; LR=LR*(1-k)+g(LR,9)*k; ease=np.where(own,LR-before,0)   # (no edge to be seen along the cut; the eyes and brows stay as they are)
    # colour
    A,B=log(hC),log(dC); f=g(wide(off,15),6)[...,None]; fine=B-g(B,6); B=B*(1-f)+(np.dstack([smooth(B[...,i],~off*5.,200,1e-9) for i in range(3)])+np.roll(fine,int(.62*PX),0)*.8*~wide(np.roll(off,int(.62*PX),0),15)[...,None])*f
    ok=thin(known&~((yy>.22)&(yy<.70)&(abs(xx)<.80))&~((yy<-.2)&(yy>-.75)&(abs(xx)<.42)),9); e=blur(A,ok.astype(np.float32),8)-blur(B,ok.astype(np.float32),8); G=np.dstack([smooth(np.where(ok,e[...,i],0),ok*1.,200,1e-6,float(np.median(e[ok][:,i]))) for i in range(3)]); mid=np.median(G[outer&~cut],0); k=np.clip((far-1.15)/.4,0,1); k=(k*k*(3-2*k))[...,None]; G=G*(1-k)+mid*k; B=B+G
    lum=A.mean(2); m=np.median(lum[own]); dark=lambda l,by,k: cv2.dilate((l<m-by).astype(np.uint8),cv2.getStructuringElement(2,(k,k)))>0; clean=own&~dark(np.where(own,lum,9),.16,27); B=B+outwards((A-B)*clean[...,None],clean,(5,10,20,40),70)
    edge=np.clip(g(thin(own,7),5)*2-1,0,1); k=np.clip(g(np.clip(dist(own)/45,0,1),5),0,1); k=k*k*(3-2*k); hair=np.clip(g(own&(lum<m-.22),4)*2.5,0,1); k=np.maximum(k,hair*edge)[...,None]; LC=B*(1-k)+A*k
    LC=brows(LC,A,own,S.get('brows',{}))
    for t,u in turns:
        zone=wide(t>.02,3)&own; T=turned(LC,A,zone&~dark(lum,.16,19)&~np.roll(mirror(dark(LC.mean(2),.16,19)),-u,0),u); k=np.clip(dist(own)/10,0,1)[...,None]; to=np.where(own[...,None],A*k+T*(1-k),T); k=(t*np.clip((dist(outer)-8)/70,0,1)**.7)[...,None]; LC=LC*(1-k)+to*k
    return LR,LC,move,G,ease
S_DARK=8   # (of the colours at the end of what one sees of the brow, how dark a one the drawn hairs get: in hundredths)
def brows(LC,A,own,ends):
    """The end of a brow that hair covered, drawn on hair by hair. ends: for `left` and `right` (hers), places along it: how far to the side, how high, half how broad."""
    rng=np.random.default_rng(3)
    for name,side in(('left',1),('right',-1)):
        if name not in ends: continue
        q=np.array(ends[name],float); cy,th=PchipInterpolator(q[:,0],q[:,1]),PchipInterpolator(q[:,0],q[:,2]); a,b=q[0,0],q[-1,0]; o=np.zeros((2*n,2*n),np.float32)
        for _ in range(int(1000*(b-a))):
            x=rng.uniform(a,b-.018); v=rng.uniform(-1,1); y=float(cy(x))+v*float(th(x)); l=rng.uniform(.03,.055)*(1-.4*(x-a)/(b-a)); s=float(cy(min(x+.03,b))-cy(x))/.03-np.sign(v)*.1; p=np.array([(side*x,y),(side*(x+l*.55),y+s*l*.45),(side*(x+l),y+s*l)]); t=np.zeros((2*n,2*n),np.uint8); cv2.polylines(t,[(at(p)*32).astype(np.int32)],False,255,1,cv2.LINE_AA,4); o+=t*float(rng.uniform(.4,.8)/255)
        o=cv2.resize(cv2.GaussianBlur(o,(0,0),1.3),(n,n),interpolation=cv2.INTER_AREA); u=side*xx; o=(1-np.exp(-o*(2.2+3.2*np.exp(-((u-a-.06)/.07)**2))))*np.clip((u-a-.015)/.04,0,1); near=own&(abs(u-a-.02)<.04)&(abs(yy-float(cy(a+.02)))<.015); c=np.percentile(A[near],S_DARK,axis=0); LC=LC*(1-o[...,None])+c*o[...,None]
    return LC
def shown(LR,LC):
    """The two pictures as one can judge them: the shape in grey, the shape in colour, the colour."""
    q=back(np.c_[xx.ravel(),yy.ravel(),np.exp(LR).ravel()]).reshape(n,n,3); m=np.cross(np.gradient(q,axis=1),-np.gradient(q,axis=0)); m/=np.linalg.norm(m,axis=2,keepdims=True)+1e-9; l=(.25+.8*np.clip(m@np.array([.45,.45,.77]),0,1))[...,None]; c=np.exp(LC); return [(np.full((n,n,3),200.)*l).clip(0,255).astype(np.uint8),(c*l).clip(0,255).astype(np.uint8),c.clip(0,255).astype(np.uint8)]
