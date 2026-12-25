"""Small repeating pictures of cloth close up: slope x, slope y, light and dark."""
import numpy as np, sys; sys.path.insert(0,'.')
from garment import quads,OUT
A=1024; T=A//4; M=int(T*.02); C=T-2*M; K=4  # drawn four times finer
def pn(n,seed,b=1.6):
    """noise that repeats"""
    r=np.random.default_rng(seed); f=np.fft.fft2(r.normal(size=(n,n))); k=np.hypot(*np.meshgrid(np.fft.fftfreq(n)*n,np.fft.fftfreq(n)*n)); f*=np.where(k>0,1/np.maximum(k,1)**b,0); g=np.real(np.fft.ifft2(f)); return g/g.std()
n=C*2; y,x=np.mgrid[0:n,0:n]/n
def tile(h,alb,deep):
    gx=(np.roll(h,-1,1)-np.roll(h,1,1))*n/2*deep; gy=(np.roll(h,-1,0)-np.roll(h,1,0))*n/2*deep
    f=lambda a:a.reshape(C,2,C,2).mean((1,3)); im=np.stack([.5-f(gx)/2,.5-f(gy)/2,np.clip(f(alb),0,1)],2); return np.pad(im,((M,M),(M,M),(0,0)),mode='wrap')
def plain(k,seed): # over and under
    u,v=x*k,y*k; a=np.abs(np.sin(np.pi*u)); b=np.abs(np.sin(np.pi*v)); o=(np.floor(u)+np.floor(v))%2; h=np.where(o>0,a**.5*(.75+.25*b),b**.5*(.75+.25*a)); return h
def vknit(kx,ky,fat=.5): # columns of V stitches
    u=x*kx; c=np.abs((u%1)-.5)*2; v=(y*ky+ (1-c)*.55)%1; leg=np.sqrt(np.clip(1-((c-.5)/.5)**2,0,1)); st=np.sqrt(np.clip(1-((v-.5)/.5)**2,0,1)); return leg*(.45+.55*st)
def twill(k,m=1): u=(x*k+y*k*m)%1; return np.sqrt(np.clip(1-((u-.5)/.5)**2,0,1))
at=np.zeros((A,A,3)); at[...,:2]=.5; at[...,2]=.5
def put(i,t): at[(i//4)*T:(i//4+1)*T,(i%4)*T:(i%4+1)*T]=t
h=plain(26,0); put(0,tile(h+.12*pn(n,1),.5+.10*(h-h.mean())+.035*pn(n,2,1.2),.010))
h=vknit(22,30); put(1,tile(h+.1*pn(n,3),.5+.12*(h-h.mean())+.03*pn(n,4,1.2),.010))
h=vknit(10,14); put(2,tile(h+.10*pn(n,5,1.2),.5+.42*(h-h.mean())+.05*pn(n,6,1.),.034))
t=twill(24); sl=np.tile(np.random.default_rng(8).normal(size=n)[None],(n,1)); put(3,tile(t*.8+.15*pn(n,9),.5+.26*(t-t.mean())+.05*sl+.06*pn(n,10,.8),.012))
t=twill(30); put(4,tile(t*.6+.3*pn(n,11,1.),.5+.10*(t-t.mean())+.08*pn(n,12,.7),.012))
h=np.tile(np.sin(2*np.pi*x*40)[:1],(n,1)); put(5,tile(h*.3+.4*pn(n,13,1.4),.5+.02*pn(n,14),.004))
g=pn(n,15,.9); g=np.abs(g); put(6,tile(g,.5+.05*(g-g.mean()),.010))
g=pn(n,16,.5); put(7,tile(g*.5,.5+.03*g,.004))
print(quads([at[...,0],at[...,1],at[...,2],np.ones((A,A))],OUT+'weave.webp',70)//1024,'KB')
