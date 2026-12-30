"""The evening top round our bust and waist, height by height; its two straps, which end in the air on the model, as one ribbon round the back of the neck"""
import os,sys; _h=os.path.dirname(os.path.abspath(__file__)); sys.path[:0]=[_h,os.path.dirname(_h)]
from pv import *; import swim; from swim import tape; from scipy.ndimage import gaussian_filter1d as gf
B=body('her'); V=B.allV; S=Solid((V,B.allT)); z=np.load('parts.npz'); P,T,UV=z['top_P'],z['top_T'],z['top_UV']; K=.42; Y=lambda y:1.332+(y-.74)*K
keep=P[T][...,1].max(1)<.775; T,UV=T[keep],UV[keep]; use,i=np.unique(T,return_inverse=True); P,T=P[use],i.reshape(-1,3); y=Y(P[:,1])
# as wide as she is and a little more, the front laid to her front, the back (which only goes up to the waist) to her back
hs=np.array([1.06,1.09,1.12,1.15,1.18,1.21,1.24,1.27,1.30,1.33]); body_=np.array([(lambda q:[q[:,0].max(),q[:,2].min(),q[:,2].max()])(V[(abs(V[:,1]-h)<.006)&(abs(V[:,0])<np.interp(h,[1.2,1.22,1.3],[.21,.135,.14]))]) for h in hs])
own=[]
for h in hs: q=P[abs(y-h)<.010]; own.append([np.percentile(q[:,0],1),np.percentile(q[:,0],99),np.percentile(q[:,2],2),np.percentile(q[:,2],97)])
own=np.array(own); half=(own[:,1]-own[:,0])/2; mid=(own[:,1]+own[:,0])/2; loose=np.interp(hs,[1.06,1.13,1.20,1.26,1.33],[.004,.006,.006,.004,.0]); kx=np.clip((body_[:,0]+loose+.006)/half,.33,.44); kx=gf(kx,1,mode='nearest'); print('across',kx.round(3))
low=hs<1.14; kz=np.where(low,(body_[:,2]-body_[:,1]+.012)/(own[:,3]-own[:,2]),K); kz=gf(np.clip(kz,.30,.44),1,mode='nearest'); print('deep',kz.round(3)); front=body_[:,2]+np.interp(hs,[1.06,1.15,1.21,1.27,1.33],[.018,.014,.010,.012,.006]); c=lambda a:PC(hs,a)(np.clip(y,hs[0],hs[-1]))
Q=np.c_[(P[:,0]-c(gf(mid,1.5)))*c(kx),y,c(gf(front,1,mode='nearest'))+(P[:,2]-c(gf(own[:,3],1,mode='nearest')))*c(kz)]
def even(A,C,H=.008,wide=2.5):
    from scipy.ndimage import gaussian_filter as gauss, map_coordinates as read
    lo=A.min(0)-10*H; g=(A-lo)/H; n=np.ceil(g.max(0)).astype(int)+11; i=np.ravel_multi_index(np.round(g).astype(int).T,n); w=gauss(np.bincount(i,minlength=n.prod()).reshape(n).astype(float),wide)
    return A+np.stack([read(gauss(np.bincount(i,(C-A)[:,k],n.prod()).reshape(n),wide)/np.maximum(w,1e-9),g.T,order=1) for k in range(3)],1)
# the model's back ends at the waist; our bodies have no skin where a bra's back lies, so its upper edge goes up to just over that, less and less towards the front
an=lambda q:np.degrees(np.arctan2(q[:,0],q[:,2]-.03)); ks=np.arange(-180,181,10); ak=an(Q); edge=np.array([Q[(abs((ak-k+180)%360-180)<7)][:,1].max() for k in ks]); want=np.maximum(edge,np.interp(abs(ks),[70,85,100],[1.0,1.262,1.248])); BASE=1.072
E_,W_=gf(edge,.7,mode='wrap'),gf(want,.7,mode='wrap'); EE,WW=np.interp(ak,ks,E_),np.interp(ak,ks,W_); y2=Q[:,1]+(WW-EE)*np.clip((Q[:,1]-BASE)/np.maximum(EE-.022-BASE,.01),0,1);   # (the hem and the silver edge stay as they are, the plain cloth between them grows)
lo=np.interp(Q[:,1],hs,gf(body_[:,1],1,mode='nearest')); hi_=np.interp(y2,hs,gf(body_[:,1],1,mode='nearest')); sd=np.interp(y2,hs,gf(body_[:,0],1,mode='nearest'))/np.interp(Q[:,1],hs,gf(body_[:,0],1,mode='nearest')); back=soft((abs(ak)-70)/50); Q=np.c_[Q[:,0]*(1+(sd-1)*back),y2,Q[:,2]+(hi_-lo)*back]
d,_,_=S.at(Q); print('before',(d.min()*1000).round(1),(d<0).sum()); X=Q
for k in range(3): X=even(Q,settle(X,T,S,.0055,rounds=14,wide=.045),wide=[2.6,2,1.4][k])
# what stands off the skin at the upper edge (beside the bust, under the arm) is drawn in to it
def closer(X):
    d,n,_=S.at(X); tr=cKDTree(X); near=np.array([d[j].min() for j in tr.query_ball_point(X,.014)]); w=np.maximum(soft((X[:,1]-1.24)/.05),soft((abs(an(X))-75)/30)*soft((X[:,1]-1.10)/.05)); C=X-n*(np.clip(near-.0050,0,.03)*w)[:,None]; return even(X,C,wide=1.8)
X=closer(closer(X)); X=even(X,settle(X,T,S,.0045,rounds=14,wide=.04),wide=1.4)
# no corner of the body through the middle of a face either
for k in range(6):
    q=np.r_[X[T].mean(1),(X[T]+X[T[:,[1,2,0]]]).reshape(-1,3)/2]; v=np.r_[T,np.c_[T.reshape(-1),T[:,[1,2,0]].reshape(-1),T.reshape(-1)]]; d,n,_=S.at(q); g=np.maximum(0,.003-d); print('faces short by mm',(g.max()*1000).round(2),(g>0).sum()); 
    if g.max()<2e-4: break
    need=np.zeros(len(X)); dr=np.zeros_like(X)
    for a in range(3): np.maximum.at(need,v[:,a],g); np.add.at(dr,v[:,a],n*g[:,None])
    dr/=np.maximum(np.linalg.norm(dr,axis=1,keepdims=True),1e-9); X=even(X,X+dr*need[:,None]*1.3,H=.006,wide=1.3)
# its chains hang down over the skirt's band, not into it
sk=np.load('s2.npz'); sh=np.load('sheet.npz'); K_=Solid((sh['P'],sh['T'][sh['side']]),step=.003); top_=sh['P'][:,1].max()
from scipy.spatial import cKDTree as Tr
for k in range(5):
    m=X[:,1]<top_+.020; d,n,far=K_.at(X[m]); st=Tr(sk['P']).query(X[m])[0]; g=np.where(far<.05,np.maximum(0,.0075-d),0); print('over the band by mm',(g.max()*1000).round(1),(g>0).sum()); 
    if g.max()<3e-4: break
    n=n*[1,0,1]; n/=np.maximum(np.linalg.norm(n,axis=1,keepdims=True),1e-9); C=X.copy(); C[m]+=n*g[:,None]; X=even(X,C,H=.006,wide=1.6)
def behind(X,T,name):
    '''the cloth has two sides, and where it is thin the inner one came out through the outer: looked at from all round, what shows its back goes in behind the outer'''
    an_=np.linspace(-np.pi,np.pi,1200,endpoint=False)
    for k in range(12):
        ys=np.arange(X[:,1].min(),X[:,1].max(),.0027)+.0027*(k%3)/3; O=np.array([[np.sin(a)*.6,h,.03+np.cos(a)*.6] for h in ys for a in an_]); D=np.array([[-np.sin(a),0,-np.cos(a)] for h in ys for a in an_]); R=Rays((X,T)); nf=fnorm(X,T); vn=vnorm(X,T); inw=(vn*((X-[0,0,.03])*[1,0,1])).sum(1)<0; t_,d_,_,_=R.run(O,D); b=(t_>=0)&(d_<.56); b[b]&=(nf[t_[b]]*D[b]).sum(1)>.05; b=np.where(b)[0]; 
        if k%3==0: print(name,'inner side seen from outside at',len(b))
        if not len(b): break
        t2,d2,_,_=R.run(O[b]+D[b]*(d_[b][:,None]+2e-5),D[b]); g=(t2>=0)&(d2<.02); need=np.zeros(len(X)); dr=np.zeros_like(X); v=T[t_[b[g]]]; q=np.minimum(d2[g]+.0012,.010)
        for a in range(3): np.maximum.at(need,v[:,a],q); np.add.at(dr,v[:,a],D[b[g]])
        dr/=np.maximum(np.linalg.norm(dr,axis=1,keepdims=True),1e-9); X=X+dr*(need*inw*(S.at(X)[0]>.0015))[:,None]
    return X
X=behind(X,T,'top'); np.savez('s3.npz',P=behind(sk['P'],sk['T'],'skirt'),T=sk['T'],UV=sk['UV'])
s=swim.fit('her'); ny=s.neck[1]; ends=[]
for sg in(1,-1): m=(P[:,0]*sg>.14)&(P[:,1]>.735); ends.append(X[m].mean(0)); print('strap from',ends[-1].round(3),m.sum())
a,b=ends; mean=(a+b*[-1,1,1])/2
pts=[a,[.088,ny-.020,.040],[.076,ny+.000,.008],[.058,ny+.012,-.026],[.032,ny+.018,-.052],[0,ny+.020,-.062],[-.032,ny+.018,-.052],[-.058,ny+.012,-.026],[-.076,ny,.008],[-.088,ny-.020,.040],b]
o=tape(s,pts,.0085,off=.0030,n=90,thick=.0018,ends=(a-[0,.010,0],b-[0,.010,0])); d,_,_=S.at(X); print('gap mm least',(d.min()*1000).round(1),'low',X[:,1].min().round(3))
np.savez('t1.npz',P=X,T=T,UV=UV,sP=o['V'],sT=o['F'])
write('v.glb',[dict(P=V,T=B.allT,C=(.62,.45,.36)),hi(X,T,UV),hi(sk['P'],sk['T'],sk['UV']),dict(P=o['V'],T=o['F'],C=(.03,.03,.035))],[open('small.jpg','rb').read()])
