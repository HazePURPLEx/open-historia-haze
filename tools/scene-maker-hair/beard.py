"""A short full beard for him: small tufts rooted in the skin of the face (which three points of it each is on, and how much of each), so that it goes with every face and every look on it."""
from cuts import *; from pack import *; import cv2
from build import GAME
from PIL import Image
H=head('him'); j=json.load(open('him.json')) if 'json' in globals() else __import__('json').load(open('him.json')); h=H.d['h']; P=np.fromfile('him.pos','<f4').reshape(-1,3)-h; N=np.fromfile('him.rest','<f4').reshape(-1,3); hv=np.fromfile('him.headV','<u4').astype(int); I=np.fromfile('him.headI','<u4').reshape(-1,3).astype(int); uv=np.fromfile('him.headUv','<u4').reshape(-1,2)/65535
im=np.asarray(Image.open(GAME+'him.face.webp').convert('L')).astype(np.float32)/255; S=im.shape[0]//2; mask=cv2.GaussianBlur(im[S:,:S],(0,0),7)
rng=np.random.default_rng(4); T=hv[I]; A,B,C=P[T[:,0]],P[T[:,1]],P[T[:,2]]; ok=(P[T][:,:,1].max(1)<.036)&(P[T][:,:,2].min(1)>-.03)&(P[T][:,:,1].min(1)>-.082); ar=np.linalg.norm(np.cross(B-A,C-A),axis=1)*ok; n=60000; t=rng.choice(len(T),n,p=ar/ar.sum()); w=rng.random((n,2)); k=w.sum(1)>1; w[k]=1-w[k]; w=np.c_[1-w.sum(1),w]
X=(P[T[t]]*w[...,None]).sum(1); Q=nrm((N[T[t]]*w[...,None]).sum(1)); q=(uv[I[t]]*w[...,None]).sum(1); den=mask[np.clip((q[:,1]*S).astype(int),0,S-1),np.clip((q[:,0]*S).astype(int),0,S-1)]*2.1
lips=np.array(j['land']['lips']['at'])-h; ear=(np.abs(X[:,0])>.0645)&(X[:,2]<.012); m=(den>.16)&(X[:,1]<.030)&~ear; X,Q,t,w,den=X[m],Q[m],t[m],w[m],np.clip(den[m],0,1)
gap=.0031; tr=cKDTree(X); live=np.ones(len(X),bool); keep=[]
for i in range(len(X)):
    if live[i]: keep.append(i); live[tr.query_ball_point(X[i],gap*(1.25-.35*den[i]))]=False
X,Q,t,w,den=X[keep],Q[keep],t[keep],w[keep],den[keep]; n=len(X); a=np.abs(X[:,0]); stache=st(lips[1]+.002,lips[1]+.008,X[:,1])*st(.034,.024,a)*(X[:,2]>.05); chin=st(-.020,-.045,X[:,1])*st(.045,.015,a)*st(.02,.05,X[:,2])
way=np.stack([np.sign(X[:,0])*(.10+.9*stache),-1.+.0*a,.10*np.ones(n)+.35*chin],1); D=nrm(flat(way+rng.normal(0,.13,(n,3)),Q)); L=(.0068+.0055*chin+.0012*stache-.0018*st(.045,.075,a))*(.55+.45*den)*rng.uniform(.85,1.2,n); W=.0088*rng.uniform(.8,1.25,n); tt=np.array([0,.5,1.]); base=.0004
side=nrm(np.cross(D,Q)); path=D[:,None]*(L[:,None]*tt)[...,None]*.93+Q[:,None]*(base+L[:,None]*(.34*tt-.10*tt**2))[...,None]; O=np.stack([path-side[:,None]*(W/2)[:,None,None],path+side[:,None]*(W/2)[:,None,None]],2) # tuft, along, side
tile=rng.choice((4,5,6,7),n); U=np.stack([np.broadcast_to((6+np.array([.02,.48]))/8,(n,3,2)),np.broadcast_to(((tile[:,None]+.03+.95*tt)/8)[...,None],(n,3,2))],3); Nn=np.broadcast_to(nrm(Q[:,None,None]*1.+side[:,None,None]*np.array([-.25,.25])[None,None,:,None]),O.shape); Tt=np.broadcast_to(D[:,None,None],O.shape)
near=np.clip(1-den*1.35,0,.75); ha=np.stack([np.broadcast_to(x,(n,3,2)) for x in(0*near[:,None,None],np.linspace(.62,1.,3)[None,:,None],(.42+.16*rng.random(n))[:,None,None],near[:,None,None])],3); i=np.arange(n*6).reshape(n,3,2); F=np.concatenate([np.stack([i[:,s_,0],i[:,s_+1,0],i[:,s_,1],i[:,s_,1],i[:,s_+1,0],i[:,s_+1,1]],1).reshape(-1,3) for s_ in(0,1)])
o=np.lexsort((X[:,0].round(2),X[:,1].round(2))); # (neighbours together pack smaller)
def by(a): return a[o].reshape(-1,a.shape[-1])
i=np.arange(n*6).reshape(n,3,2); F=np.stack([i[:,0,0],i[:,1,0],i[:,0,1],i[:,0,1],i[:,1,0],i[:,1,1],i[:,1,0],i[:,2,0],i[:,1,1],i[:,1,1],i[:,2,0],i[:,2,1]],1).reshape(-1,3)
K=Pack(); K.add('on',T[t][o],'d16'); K.add('by',np.round(w[o]*255).astype(int),'d16'); K.add('off',by(O),'q16',2e-5); q3=lambda a:(np.round(nrm(a)*127/4)*4).astype(int); K.add('nor',np.clip(q3(by(Nn)),-127,127),'d16'); K.add('tan',np.clip(q3(by(Tt)),-127,127),'d16'); K.add('uv',np.round(by(U)*2047).astype(int)*16,'d16'); K.add('ha',np.clip(np.round(by(ha)*255/5)*5,0,255).astype(int),'d16'); K.add('I',F,'tri'); K.meta=dict(kind='beard'); z=K.save(GAME+'him.beard.bin'); print(n,'tufts',n*6,'points',len(F),'triangles',z/1000,'KB')
