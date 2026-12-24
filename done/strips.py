"""The one picture of locks, 2048 x 2048: red = how much hair, green = light and dark, blue = which way it leans, alpha = how deep.
Eight columns of 256, root at the top:
0 one full lock, 1 lock in three parts, 2 loose lock in five parts, 3 slim lock, 4 a few fine hairs, 5 closed sheet with a straight end,
6 left half: eight short tufts one under another (0-3 thick, 4-7 baby hair), right half: a plait; 7 a ringlet."""
import numpy as np, ctypes as C, os, subprocess, cv2
from PIL import Image
HERE=os.path.dirname(os.path.abspath(__file__)); _so=os.path.join(HERE,'strands.so')
if not os.path.exists(_so) or os.path.getmtime(_so)<os.path.getmtime(os.path.join(HERE,'strands.c')): subprocess.check_call(['gcc','-O3','-march=native','-ffast-math','-shared','-fPIC',os.path.join(HERE,'strands.c'),'-o',_so,'-lm'])
L=C.CDLL(_so); fp=C.POINTER(C.c_float); Fp=lambda a:a.ctypes.data_as(fp)
S=2048; Q=2; W=S*Q; CW=256*Q
def st(a,b,x): t=np.clip((x-a)/(b-a),0,1); return t*t*(3-2*t)
class Sheet:
    def __init__(s): s.Z=np.full((W,W),-1e9,np.float32); s.G=np.full((W,W),.5,np.float32); s.B=np.full((W,W),.5,np.float32); s.D=np.zeros((W,W),np.float32)
    def draw(s,x,y,z,r,tone,bend,box):
        """x,y,z,r (hairs, points) in finished pixels inside the box (x0,y0,x1,y1)"""
        x0,y0,x1,y1=[int(b*Q) for b in box]; P=np.stack([x*Q+x0,y*Q+y0,z*Q,r*Q],2).astype(np.float32); t=np.ascontiguousarray(np.broadcast_to(tone,x.shape),np.float32); b=np.ascontiguousarray(np.broadcast_to(bend,x.shape),np.float32); m=1*Q
        L.paint(Fp(P),Fp(t),Fp(b),len(x),x.shape[1],W,W,x0+m,x1-m,y0,y1,Fp(s.Z),Fp(s.G),Fp(s.B)); z=s.Z[y0:y1,x0:x1]; k=z>-1e8
        if k.any(): lo,hi=np.quantile(z[k],[.02,.98]); s.D[y0:y1,x0:x1]=np.where(k,np.clip((z-lo)/(hi-lo+1e-6),0,1),0)
    def done(s):
        a=(s.Z>-1e8).astype(np.float32); dn=lambda m:cv2.resize(m,(S,S),interpolation=cv2.INTER_AREA); al=dn(a); w=np.maximum(al,1e-4); o=[al]
        for m in(s.G,s.B,.25+.75*s.D): c=dn(m*a)/w; o.append(c)
        # colour carried out past the hairs, so no light or dark rim shows
        k=(al>.02).astype(np.float32); im=np.stack(o[1:],2)*k[...,None]; ac,aw=im.copy(),k.copy(); out=im.copy(); have=k.copy()
        for r in(3,7,15,31,63):
            b=cv2.blur(ac,(r,r)); bw=cv2.blur(aw,(r,r)); f=(have<.5)&(bw>1e-3); out[f]=b[f]/bw[f][:,None]; have[f]=1
        out[have<.5]=(.5,.5,.25); return np.dstack([al,out[...,:2],np.clip(out[...,2],.25,1)])
def smooth_noise(rng,n,k,f):
    """n slow random curves of k points"""
    c=rng.normal(size=(n,int(f)+3)); t=np.linspace(0,f,k); i=t.astype(int); u=t-i; u=u*u*(3-2*u); return c[:,i]*(1-u)+c[:,i+1]*u
def lock(sh,col,seed,parts,width,conv,l0,l1,n,stray=.04,wob=5.,root=.02,rad=(1.0,1.7),taper=.8,gaps=0.):
    """parts = clumps in the lock; conv = how far each clump draws together at its end"""
    rng=np.random.default_rng(seed); k=90; H=S-6; X=[];Y=[];Zz=[];R=[];To=[];Be=[]
    edges=np.sort(rng.uniform(-1,1,parts-1))*.35+np.linspace(-1,1,parts+1)[1:-1] if parts>1 else np.array([]); e=np.r_[-1,edges,1]; hw=width/2
    for p in range(parts):
        m=max(4,int(n*(e[p+1]-e[p])/2)); c=(e[p]+e[p+1])/2*hw; w=(e[p+1]-e[p])/2*hw; Lp=rng.uniform(l0,l1) if parts>1 else l1; o=rng.uniform(-.80,.80,m); ed=rng.random(m)<.30; o=np.where(ed,np.sign(o)*(.72+.42*rng.random(m)**1.5),o); dz=rng.uniform(0,1,m); str_=rng.random(m)<stray
        ln=Lp*(1-.30*np.abs(o)**1.5*rng.random(m)-.24*rng.random(m)**2); ln=np.where(str_,rng.uniform(.5,1.,m)*l1,ln); r0=rng.random(m)**2*root; t=np.linspace(0,1,k)[None]; v=r0[:,None]+(ln-r0)[:,None]*t
        cc=c*(1-.22*v)+smooth_noise(rng,1,k,3)[0][None]*wob*1.3*v; pull=1-conv*st(.18,1.,v/Lp)**1.15; oo=o[:,None]*w*1.06*pull; oo=np.where(str_[:,None],o[:,None]*w*(1.05+.5*v),oo)
        x=128+cc+oo+smooth_noise(rng,m,k,5)*wob*.55*st(0,.25,v)+smooth_noise(rng,m,k,14)*.7
        rr=rng.uniform(*rad,m)[:,None]*(1-taper*st(.55,1.,t))*(.45+.55*st(0,.03,t)); z=(np.sqrt(np.clip(1-(o*.97)**2,0,1))*w*.45)[:,None]*np.ones(k)+dz[:,None]*9+rng.uniform(0,10)
        tone=.50+rng.normal(0,.055)+rng.normal(0,.10,m)[:,None]+.17*(rng.random(m)<.05)[:,None]+smooth_noise(rng,m,k,3)*.045+(dz[:,None]-.5)*.16-.16*(1-st(0,.05,v))
        X.append(x);Y.append(v*H+2);Zz.append(z);R.append(rr);To.append(tone);Be.append((o*.22)[:,None]*np.ones(k))
    sh.draw(*[np.concatenate(a) for a in(X,Y,Zz,R)],np.clip(np.concatenate(To),.08,.95),np.concatenate(Be),(col*256,0,col*256+256,S))
def sheet(sh,col,seed,n=1100):
    rng=np.random.default_rng(seed); k=80; m=n; o=rng.uniform(-.88,.88,m); ed=rng.random(m)<.10; o=np.where(ed,np.sign(o)*(.84+.20*rng.random(m)**1.4),o); r0=rng.random(m)**1.15*.062; ln=1-.05*rng.random(m)**1.5; far=rng.random(m)<.12; ln=np.where(far,1-.16*rng.random(m),ln); t=np.linspace(0,1,k)[None]; v=r0[:,None]+(ln-r0)[:,None]*t; dz=rng.random(m)
    g=smooth_noise(rng,1,400,26)[0]; band=np.interp(o,np.linspace(-1,1,400),g); x=128+o[:,None]*124+smooth_noise(rng,m,k,4)*2.6+smooth_noise(rng,m,k,12)*.5
    sh.draw(x,v*(S-6)+1,(dz*12+band*2)[:,None]*np.ones(k),rng.uniform(1.0,1.7,m)[:,None]*(1-.75*st(.82,1.,t))*(.4+.6*st(0,.03,t)),np.clip(.5+rng.normal(0,.075,m)[:,None]+band[:,None]*.03+(dz[:,None]-.5)*.2+smooth_noise(rng,m,k,3)*.03,.08,.95),(np.gradient(g)[np.clip(((o+1)*200).astype(int),0,399)]*.5)[:,None]*np.ones(k),(col*256,0,col*256+256,S))
def tufts(sh):
    for i in range(8):
        rng=np.random.default_rng(700+i); fine=i>=4; m=[170,155,180,135,34,26,40,20][i]; k=22; o=rng.uniform(-1,1,m); t=np.linspace(0,1,k)[None]; r0=rng.random(m)*(.35 if fine else .48); ln=r0+(1-r0)*rng.uniform(.5,1.,m)*(.98 if not fine else .95); v=r0[:,None]+(ln-r0)[:,None]*t
        cl=np.round(o*3)/3; x=64+o[:,None]*(54-8*fine)+((cl-o)*30*(1-fine))[:,None]*v**2+smooth_noise(rng,m,k,2)*(3+3*fine)*v+rng.normal(0,4,m)[:,None]*v
        sh.draw(x,v*248+4,rng.random(m)[:,None]*8*np.ones(k),rng.uniform(.9,1.5,m)[:,None]*(1.15-.35*fine)*(1-.85*st(.35,1.,t))*(.5+.5*st(0,.1,t)),np.clip(.5+rng.normal(0,.09,m)[:,None],.1,.9),0.,(1536,i*256,1536+128,i*256+256))
def plait(sh,turns=8):
    """three strands crossing; meets itself top and bottom"""
    rng=np.random.default_rng(31); k=900; ph=np.linspace(-.02,1.02,k)*turns*2*np.pi; m=46
    for s in range(3):
        p=ph+s*2*np.pi/3; cx=26*np.sin(p); cz=15*np.sin(2*p); a=rng.uniform(0,2*np.pi,m); q=np.sqrt(rng.random(m)); tw=.35*p[None]; ox=np.cos(a[:,None]+tw)*q[:,None]*19.5; oz=np.sin(a[:,None]+tw)*q[:,None]*12; y=np.linspace(-.02,1.02,k)*S; dx=np.gradient(cx,y); ox2=ox/np.sqrt(1+dx**2); oy=-ox*dx/np.sqrt(1+dx**2)
        X=64+cx[None]+ox2; Y=y[None]+oy; Zz=cz[None]+oz; sh.draw(X,Y,Zz,np.full(X.shape,1.35),np.clip(.46+rng.normal(0,.09,m)[:,None]+.012*oz+.006*cz[None],.08,.92),ox/19.5*.32,(1664,0,1792,S))
    f=30; b=rng.uniform(-1,1,(f,1)); y0=rng.uniform(0,.95,f)[:,None]; t=np.linspace(0,1,14)[None]; sh.draw(64+np.sign(b)*(34+20*t*np.abs(b)),(y0+t*.02)*S,np.full((f,14),5.),.8*(1-.8*t)*np.ones((f,14)),.5,0.,(1664,0,1792,S))
def ringlet(sh,col=7,turns=6.5):
    """a corkscrew of hair, seen from the side"""
    rng=np.random.default_rng(55); k=900; t=np.linspace(0,1,k)
    for b,(ph0,R0,m,lz) in enumerate(((0.,84,170,1.),(2.6,70,80,.95))):
        amp=R0*st(-.05,.12,t)*(1-.42*st(.6,1.,t)); p=ph0+2*np.pi*turns*(t+.02*np.sin(t*9+b)); cx=np.sin(p)*amp; cz=np.cos(p)*amp; o=rng.normal(0,.5,m).clip(-1.2,1.2); q=rng.uniform(-1,1,m); wd=(38-14*st(.55,1.,t))*(1.-.35*(b>0)); L_=lz*(1-.22*rng.random(m)**2); 
        s=t[None]*L_[:,None]; f=lambda c:np.stack([np.interp(s_,t,c) for s_ in s]); X=128+f(cx)*(1+.09*q[:,None])+smooth_noise(rng,m,k,8)*3; Y=(s*.985*S+o[:,None]*f(wd)+smooth_noise(rng,m,k,6)*4); Zz=f(cz)*(1+.12*q[:,None])
        rr=rng.uniform(1.,1.7,m)[:,None]*(1-.75*st(.75,1.,t))[None]*(.4+.6*st(0,.02,t)); tone=.50+rng.normal(0,.08,m)[:,None]+.17*f(np.cos(p))+.05*q[:,None]; sh.draw(X,Y,Zz,rr*np.ones((m,1)),np.clip(tone,.08,.95),f(np.sin(p))*.30,(col*256,0,col*256+256,S))
    m=16; o=rng.uniform(-1,1,m); s=rng.uniform(.0,.75,m)[:,None]+np.linspace(0,.22,60)[None]; p=2*np.pi*turns*s+rng.uniform(0,6,m)[:,None]; sh.draw(128+np.sin(p)*(88+20*o[:,None]),s*S,np.cos(p)*90,np.full((m,60),.9),.5,0.,(col*256,0,col*256+256,S))
def make():
    sh=Sheet(); lock(sh,0,1,1,212,.62,1.,1.,620,wob=4,root=.06); lock(sh,1,2,3,222,.66,.80,1.,620,root=.09); lock(sh,2,3,5,232,.72,.66,1.,520,stray=.06,wob=7,root=.14); lock(sh,3,4,2,150,.70,.86,1.,360,stray=.05,wob=6,root=.11); lock(sh,4,5,9,200,.35,.45,1.,34,stray=.5,wob=11,root=.10,rad=(.9,1.4)); sheet(sh,5,6); tufts(sh); plait(sh); ringlet(sh)
    return np.round(np.clip(sh.done(),0,1)*255).astype(np.uint8)
def save(t,f): Image.fromarray(t,'RGBA').save(f,lossless=True,exact=True,quality=60,method=4)
if __name__=='__main__': t=make(); save(t,os.path.join(HERE,'strips.webp')); np.save('/tmp/strips.npy',t)
