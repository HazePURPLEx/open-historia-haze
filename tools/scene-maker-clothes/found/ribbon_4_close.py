"""The white cloth of the top closer to her: thin instead of quilted, the wide sleeves less padded, and the back one taut clean piece with a few folds at the arms, instead of every bump of her shoulder blades"""
from pv import *; from scipy.ndimage import gaussian_filter, grey_dilation, map_coordinates
B=body('her'); V=B.allV; bodyS=Solid((V,B.allT)); J=lambda b:B.heads[B.BONES.index(b)]; g=np.load('t1.npz'); P,T=g['P'].copy(),g['T']; c0=P.copy()
e=np.r_[T[:,:2],T[:,1:],T[:,[2,0]]]; A=sp.coo_matrix((np.ones(len(e)),(e[:,0],e[:,1])),(len(P),)*2).tocsr(); A=((A+A.T)>0).astype(float); dg=np.asarray(A.sum(1)).ravel()
def calm(v,n):
    for _ in range(n): v=.4*v+.6*(A@v)/(dg if v.ndim==1 else dg[:,None])
    return v
def least(h,q,r):
    l=cKDTree(q).query_ball_point(q,r,workers=-1); return np.minimum.reduceat(h[np.concatenate(l)],np.r_[0,np.cumsum([len(i) for i in l])[:-1]])
N0=calm(vnorm(P,T),2); N0/=np.maximum(np.linalg.norm(N0,axis=1,keepdims=True),1e-9); full=lambda m,v:np.where(m,v,0)
def broad(v,m,n):
    """evened along the cloth, only within m"""
    a,b=calm(np.where(m,v,0),n),calm(m*1.,n); return np.where(m,a/np.maximum(b,1e-6),0)
THIN=.0036
# 1. the sleeves: by how far they stand off the arm's line, and their thickness
for s,q_ in((1,'L'),(-1,'R')):
    a,b=J('upperarm01.L')*[s,1,1],J('lowerarm01.L')*[s,1,1]; d=(b-a)/np.linalg.norm(b-a); m=P[:,0]*s>.13; i=np.where(m)[0]; q=P[i]; t=(q-a)@d; o=q-a-t[:,None]*d; r=np.linalg.norm(o,axis=1); u=o/np.maximum(r,1e-6)[:,None]; lo=least(r,q,.010); L=np.zeros(len(P)); L[i]=lo; lo=broad(L,m,40)[i]; R_=np.zeros(len(P)); R_[i]=r; fine=(r-broad(R_,m,40)[i])*.6; arm=np.interp(t,[0,.05,.1,.2],[.050,.048,.045,.042]); w=soft((q[:,0]*s-.165)/.05); outer=soft((N0[i]*u).sum(1)+.5)
    new=arm+.004+np.maximum(0,lo-arm-.004)*.40+outer*THIN+np.clip(fine,-.002,.002); D=np.zeros(len(P)); D[i]=(np.minimum(new,r+.001)-r)*w; D=broad(D,m,10)[i]; P[i]=q+u*D[:,None]; print(q_,'sleeve in by mm',(-D.min()*1000).round(1))
# 2. shoulders and neck: thin, and lying on her
m=(P[:,1]>1.20)&(abs(P[:,0])<.225); i=np.where(m)[0]; q=P[i]; h,n,_=bodyS.at(q); n=np.asarray(n,float); G=np.zeros_like(P); G[i]=n; n=calm(G,6)[i]; n/=np.maximum(np.linalg.norm(n,axis=1,keepdims=True),1e-6); fr=soft((q[:,2]-.0)/.04); low=1.275+.027*fr; white=soft((q[:,1]-low)/(.03+.045*fr))*soft((.205-abs(q[:,0]))/.035)*soft((.042-h)/.028); outer=soft((N0[i]*n).sum(1)+.5); H_=np.zeros(len(P)); H_[i]=h; fine=np.clip(h-broad(H_,m,40)[i],-.002,.002)*.6
new=.0024+outer*THIN+fine; D=np.zeros(len(P)); D[i]=-np.clip(h-new,0,.014-.004*fr)*white; D=broad(D,m,26)[i]; P[i]=q+n*D[:,None]; print('shoulders in by mm',(-D.min()*1000).round(1))
# 3. the back
H=.004; gx=np.arange(-.24,.2401,H); gy=np.arange(1.12,1.46,H); Z=np.full((len(gy),len(gx)),np.nan); X,Y=np.meshgrid(gx,gy); O=np.c_[X.ravel(),Y.ravel(),np.full(X.size,-.4)]; f,d,_,_=Rays((V,B.allT)).run(O,np.tile([0,0,1.],(len(O),1))); Z=np.where(f>=0,.4-d,-9.).reshape(X.shape)   # (how far back she reaches)
Z=np.where(abs(X)>.21,-9,Z); k=Z>-5; low=np.where(k,Z,-.05); top=grey_dilation(low,size=(9,17)); top=gaussian_filter(top,(7,11),mode='nearest'); top+=max(0,np.percentile((low-top)[(abs(X)<.13)&(Y<1.39)&(Y>1.2)],99.5)); 
fold=0*X
for s in(1,-1):
    for (x0,y0),(x1,y1),am in(((.150,1.285),(.055,1.262),.0030),((.155,1.262),(.075,1.232),.0034),((.150,1.318),(.080,1.312),.0018)):
        u=np.array([x1-x0,y1-y0]); L=np.hypot(*u); u/=L; a=(X*s-x0)*u[0]+(Y-y0)*u[1]; b=-(X*s-x0)*u[1]+(Y-y0)*u[0]-.006*np.sin(np.clip(a/L,0,1)*np.pi); fold+=am*np.exp(-(b/.0052)**2)*soft((a+.015)/.03)*soft((L-a)/(L*.7))
nf=vnorm(P,T); back=(P[:,2]<-.01)&(abs(P[:,0])<.20); at_=lambda G:map_coordinates(G,[(P[:,1]-gy[0])/H,(P[:,0]-gx[0])/H],order=1,mode='nearest'); w=back*soft((.180-abs(P[:,0]))/.045)*soft((P[:,1]-1.196)/.03)*soft((1.402-P[:,1])/.05); outer=soft(-N0[:,2]+.5); goal=-(at_(top)+at_(fold)+.0015+outer*THIN); dz=(goal-P[:,2])*w; dz=calm(dz,6); P[:,2]+=dz; P=P+(calm(P,24)-P)*calm(w,6)[:,None]; print('back by mm',(dz.min()*1000).round(1),(dz.max()*1000).round(1))
# 4. the waist: the top's lower end thin and close, and the skirt's band closed round it
i=np.where(P[:,1]<1.135)[0]; q=P[i]; h,n,_=bodyS.at(q); n=np.asarray(n,float); G=np.zeros_like(P); G[i]=n; n=calm(G,8)[i]; n/=np.maximum(np.linalg.norm(n,axis=1,keepdims=True),1e-6); m=P[:,1]<1.135; outer=soft((N0[i]*n).sum(1)+.5); D=np.zeros(len(P)); D[i]=-np.clip(h-(.0012+outer*(.0010+.0014*soft((q[:,1]-1.078)/.02))),0,.03)*soft((1.128-q[:,1])/.04); D=broad(D,m,8)[i]; P[i]=q+n*D[:,None]; print('waist of the top in by mm',(-D.min()*1000).round(1))
z=np.load('s1.npz'); S,Ts=z['P'].copy(),z['T']; from scipy.ndimage import maximum_filter
c=np.array([0,.03]); M=180; ys=np.arange(1.0,1.0801,.004); U=(np.arange(M)+.5)/M*2*np.pi; O=np.array([[np.sin(u)*.4,y,.03+np.cos(u)*.4] for u in U for y in ys]); Dr=np.array([[-np.sin(u),0,-np.cos(u)] for u in U for y in ys]); keep=(abs(V[B.allT][:,:,0]).max(1)<.21); f,d,_,_=Rays((V,B.allT[keep])).run(O,Dr); R=np.where(f>=0,.4-d,np.nan).reshape(M,-1)
R=gaussian_filter(maximum_filter(R,(5,1),mode=('wrap','nearest')),(3,1),mode=('wrap','nearest')); a=np.arctan2(S[:,0],S[:,2]-.03)/(2*np.pi)%1*M; r=np.hypot(S[:,0],S[:,2]-.03); near=np.full((M,len(ys)),9.); k=S[:,1]>.998; np.minimum.at(near,(a[k].astype(int)%M,np.clip(np.round((S[k][:,1]-1.0)/.004).astype(int),0,len(ys)-1)),r[k])
g=near<9; want=np.where(g,R+.0072-near,0); w=gaussian_filter(g*1.,(2.5,2),mode=('wrap','nearest')); want=gaussian_filter(want,(2.5,2),mode=('wrap','nearest'))/np.maximum(w,1e-6); d=map_coordinates(np.r_[want[-1:],want,want[:1]],[a+.5,np.clip((S[:,1]-1.0)/.004,0,len(ys)-1)],order=1)*soft((S[:,1]-.985)/.06); S[:,0]+=S[:,0]/r*d; S[:,2]+=(S[:,2]-.03)/r*d; print('band by mm',(d.min()*1000).round(1),(d.max()*1000).round(1)); np.savez('s2.npz',P=S,T=Ts)
h,_,_=bodyS.at(P); print('under the skin',(h<0).sum(),(h.min()*1000).round(1)); np.savez('t2.npz',P=P,T=T); z=np.load('hem.npz'); write('f.glb',[dict(P=V,T=B.allT,C=(.62,.45,.36)),hi(P,T,z['top_UV'])],[open('small.jpg','rb').read()])
