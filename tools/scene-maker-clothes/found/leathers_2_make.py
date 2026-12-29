"""The riding leathers over jeans as one pair of trousers: python3 leathers_2_make.py"""
import os,sys; _h=os.path.dirname(os.path.abspath(__file__)); sys.path[:0]=[_h,os.path.dirname(_h)]
from make import *
out='out/'; os.makedirs(out,exist_ok=True); im=[pic(f'im{k}.jpg') for k in range(3)]; B=body('her'); z=np.load('l1.npz'); P,T,UV,jP,jT=[z[k] for k in('P','T','UV','jP','jT')]
# of the jeans only what the leathers leave open, and a little more
n=vnorm(jP,jT); s=sees(jP+n*.0005,n,(P,T)); jT=jT[(cKDTree(jP[s>.03]).query(jP)[0]<.022)[jT].any(1)]; jP,jT,_=compact(jP,jT); jn=vnorm(jP,jT)
# their cloth: a strip of dark blue denim under each of the model's pictures, its threads upright, a little uneven
H,W=im[0].shape[:2]; h=W//4; rng=np.random.default_rng(5); y,x=np.mgrid[:h,:W]; soft_=lambda s:cv2.GaussianBlur(rng.normal(size=(h,W)).astype(np.float32),(0,0),s); a=soft_(40); a/=a.std(); b=cv2.GaussianBlur(rng.normal(size=(h,W)).astype(np.float32),(0,0),sigmaX=.7,sigmaY=9); b/=b.std(); f=1+.06*a+.09*b+.05*np.sin((x+y)*2*np.pi/3.5); blue=np.clip(np.array([66,75,97])[None,None]*f[...,None],0,255)

def seam(x0,y0,y1,double=True):   # a dark line with a thread to one side or both, over so much of the strip
    m=(y/h>y0)&(y/h<y1); mm=(x/W-x0)/.8*1000; blue[m&(abs(mm)<.9)]*=.45
    for o in((-3.2,3.2) if double else (3.2,)): blue[m&(abs(mm-o)<.45)&((y//max(1,W//330))%3>0)]=[150,112,62]
seam(.5,0,1); r=np.full((h,W,3),0.); r[...,1]=215; nm=np.full((h,W,3),[128.,128,255]); im=[np.r_[i,np.clip(k,0,255).astype(np.uint8)] for i,k in zip(im,(blue,r,nm))]; tall=(H+h)/H; UV=UV.copy(); UV[...,1]/=tall
q=jP[jT]; ax=np.abs(fnorm(jP,jT)); side=ax[:,0]>ax[:,2]; u=np.where(side[:,None],q[...,2],q[...,0])*.8+.5; v=(q[...,1]-.30)/.80*.23+.01; jU=np.stack([np.clip(u,.02,.98),(1+np.clip(v,.004,.24))/tall],2)   # (as wide as it is high, for a picture as wide as it is high)
Pa=np.r_[P,jP]; Ta=np.r_[T,jT+len(P)]; Ua=np.r_[UV,jU]; t_=cKDTree(jP)
def sure(c,n): d,i=t_.query(c); return np.where((d<.012)&(abs(((c-jP[i])*jn[i]).sum(1))<.0007)&((n*jn[i]).sum(1)>.6),1.,np.nan)
r=make('her','ridingleathers',Pa,Ta,Ua,im,'bottom',22000,8000,out,flared=.13,swing=.06,hide=lambda V:(V[:,1]>.105)&(V[:,1]<.62)&(abs(V[:,0])<.25),sure=sure,least=.4,dull=lambda V:t_.query(V)[0]<1e-4,meta=dict(fabric='leather',tile=40,detail=.2,belted=1,guards=1,straps=.30)); np.savez('low.npz',**r)
