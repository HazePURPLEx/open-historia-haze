"""The riding leathers over jeans as one pair of trousers: python3 leathers_2_make.py"""
import os,sys; _h=os.path.dirname(os.path.abspath(__file__)); sys.path[:0]=[_h,os.path.dirname(_h)]
from make import *
out='out/'; os.makedirs(out,exist_ok=True); im=[pic(f'im{k}.jpg') for k in range(3)]; B=body('her'); z=np.load('l1.npz'); P,T,UV,jP,jT=[z[k] for k in('P','T','UV','jP','jT')]
# of the jeans only what the leathers leave open, and a little more
n=vnorm(jP,jT); s=sees(jP+n*.0005,n,(P,T)); jT=jT[(cKDTree(jP[s>.03]).query(jP)[0]<.022)[jT].any(1)]; jP,jT,_=compact(jP,jT); jn=vnorm(jP,jT)
# their cloth: under each of the model's pictures a sheet of dark blue denim, W dots for 1.25 m of it, with the front, the back and the inner legs side by side
im=[cv2.resize(i,(2048,2048),interpolation=cv2.INTER_CUBIC) for i in im]; H,W=im[0].shape[:2]; m_=W/1.25; h=int(.72*m_); FRONT,BACK,LEG=.21,.625,1.04; y0=.34; rng=np.random.default_rng(5)
yy,xx=np.mgrid[:h,:W].astype(np.float32); X=xx/m_; Y=y0+(h-yy)/m_; g_=lambda sx,sy=None:(lambda a:a/a.std())(cv2.GaussianBlur(rng.normal(size=(h,W)).astype(np.float32),(0,0),sigmaX=sx,sigmaY=sy or sx))
warp=g_(.8,14)*np.clip(.6+.3*g_(30),0,1.3); twill=np.sin((xx+yy*1.7)*2*np.pi/5.2)*np.clip(1+.3*g_(3),0,2); light=.10*g_(1)+.035*warp+.05*twill+.05*g_(6)+.05*g_(45); worn=np.zeros((h,W),np.float32); dark=np.zeros((h,W),np.float32); up=np.zeros((h,W),np.float32); thread=np.zeros((h,W),np.float32)   # worn: how far it is rubbed pale; up: how high it stands, in dots
def line(pts,at,edge=True,rows=(-.0026,.0026),puck=1.):
    """A seam along these places (x,y in metres on her): a step in the cloth, its thread to one side or both, and the cloth beside it drawn together and rubbed pale in spots."""
    p=np.array(pts,float); d=np.full((h,W),9.,np.float32); sg=np.zeros((h,W),np.float32); al=np.zeros((h,W),np.float32); run=0.
    for q,r in zip(p[:-1],p[1:]):
        e=r-q; L=np.hypot(*e); e=e/L; x_=X-at-q[0]; y_=Y-q[1]; t=x_*e[0]+y_*e[1]; o=x_*-e[1]+y_*e[0]; dd=np.hypot(o,np.maximum(np.maximum(-t,t-L),0)); near=dd<d; d[near]=dd[near]; sg[near]=(np.sign(o)*dd)[near]; al[near]=(run+np.clip(t,0,L))[near]; run+=L
    spots=np.clip(.5+.5*np.sin(al*2*np.pi/.0085+1.5*g_(5)),0,1)**2; band=np.exp(-(d/.0055)**2); worn[:]=np.maximum(worn,.50*band*spots*puck); up[:]+=1.3*band*(spots-.4)*puck
    if edge: dark[:]=np.maximum(dark,.55*np.exp(-(d/.0009)**2)); up[:]+=1.6/(1+np.exp(np.clip(-sg/.0006,-30,30)))*np.exp(-(d/.02)**2)
    for o in rows: k=np.exp(-((sg-o)/.00062)**4)*(np.mod(al,.0034)<.0024)*(d<.02); thread[:]=np.maximum(thread,k); dark[:]=np.maximum(dark,.30*np.exp(-((sg-o)/.0016)**2)*(d<.02)); up[:]+=.8*k
arc=lambda x,y,r,a,b,n=9:[(x+r*np.cos(t),y+r*np.sin(t)) for t in np.radians(np.linspace(a,b,n))]
# in front: the fly's edge, the curved seam that holds it, the seam below it, the slanting pockets
line([(0,1.06),(0,.868)],FRONT,rows=(.0026,)); line([(.036,1.06)]+arc(.002,.900,.034,0,-88),FRONT,edge=False,rows=(-.0022,.0022),puck=.5); line([(0,.868),(0,.70)],FRONT)
for s_ in(1,-1): line([(s_*.070,1.03),(s_*.082,.965),(s_*.112,.915),(s_*.17,.895)],FRONT,rows=(-.0026*s_,-.0075*s_))
# behind: the seam in the middle, the yoke, two pockets
line([(0,1.06),(0,.70)],BACK); line([(-.19,.996),(0,.962),(.19,.996)],BACK)
for s_ in(1,-1): line([(s_*.150,.934),(s_*.034,.926),(s_*.040,.842),(s_*.092,.818),(s_*.146,.846),(s_*.150,.934)],BACK,rows=(.0024*-s_,.0072*-s_),puck=.7)
line([(0,.34),(0,1.06)],LEG)
# rubbed pale where jeans are: the thighs, the seat, and the creases that fan out from the top of the legs
blob=lambda at,x,y,a,b:np.exp(-(((X-at-x)/a)**2+((Y-y)/b)**2)); worn+=.24*sum(blob(FRONT,s_*.085,.80,.055,.10)+blob(BACK,s_*.075,.875,.055,.065) for s_ in(1,-1))+.12*blob(LEG,0,.52,.06,.10)
for s_ in(1,-1):
    for k in range(5): t=np.radians(8+13*k); x_=(X-FRONT)*s_-.012; y_=Y-.842-.006*k; al=x_*np.cos(t)+y_*np.sin(t); o=x_*-np.sin(t)+y_*np.cos(t)+.10*al*al; w_=np.exp(-(o/.0042)**2)*np.clip(al/.03,0,1)*np.clip((.125-al)/.05,0,1); worn+=.20*w_; up+=1.5*w_
worn=np.clip(worn*(1+.35*g_(4)+.25*g_(1.2)),0,.8)[...,None]; blue=np.array([52,63,88.])*(1-worn)+np.array([128,141,163.])*worn; blue=blue*(1+light[...,None])*(1-dark[...,None]); blue=blue*(1-thread[...,None])+np.array([158,112,62.])*(1+.15*g_(1))[...,None]*thread[...,None]
up=cv2.GaussianBlur(up+.10*twill,(0,0),.8); nx=-np.gradient(up,axis=1); ny=np.gradient(up,axis=0); n_=np.stack([nx,ny,np.ones_like(nx)],-1); n_/=np.linalg.norm(n_,axis=2,keepdims=True); r=np.zeros((h,W,3)); r[...,1]=215
im=[np.r_[i,np.clip(k,0,255).astype(np.uint8)] for i,k in zip(im,(blue,r,n_*127.5+127.5))]; tall=(H+h)/H; UV=UV.copy(); UV[...,1]/=tall
q=jP[jT]; fn=fnorm(jP,jT); side=abs(fn[:,0])>abs(fn[:,2]); u=np.where(side[:,None],LEG+q[...,2],np.where(fn[:,2:]>0,FRONT,BACK)+q[...,0])*m_/W; v=h/H-(q[...,1]-y0)*m_/H; jU=np.stack([np.clip(u,.002,.998),(1+np.clip(v,.002,h/H-.002))/tall],2)
Pa=np.r_[P,jP]; Ta=np.r_[T,jT+len(P)]; Ua=np.r_[UV,jU]; t_=cKDTree(jP)
def sure(c,n): d,i=t_.query(c); return np.where((d<.012)&(abs(((c-jP[i])*jn[i]).sum(1))<.0007)&((n*jn[i]).sum(1)>.6),1.,np.nan)
r=make('her','ridingleathers',Pa,Ta,Ua,im,'bottom',22000,8000,out,flared=.13,swing=.06,hide=lambda V:(V[:,1]>.105)&(V[:,1]<.62)&(abs(V[:,0])<.25),sure=sure,least=.4,dull=lambda V:t_.query(V)[0]<1e-4,meta=dict(fabric='leather',tile=40,detail=.2,belted=1,guards=1,straps=.30)); np.savez('low.npz',**r)
