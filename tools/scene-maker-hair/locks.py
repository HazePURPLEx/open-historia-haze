"""The picture of locks (hair.webp): 1024 x 1024 of how much hair, light and dark, lean, depth. Eight columns, root at the top, as in strips.py; here the locks are made of wisps that wander over
one another, so that hair shows its strands from as far as a whole head is looked at."""
from strips import *
from tress import tress
import sys
GAME=os.environ.get('GAME') or os.path.join(HERE,'../../public/scene-maker/assets/people/')
def lock2(sh,col,seed,parts,width,conv,l0,l1,wisps,per,stray=26,wander=9.,root=.02,rad=(1.1,2.0),thin=0.,end=.45):
    rng=np.random.default_rng(seed); k=90; H=S-6; hw=width/2; t=np.linspace(0,1,k)[None]; A=[[] for _ in range(6)]
    pc=(np.arange(parts)+.5)/parts*2-1+rng.normal(0,.10,parts); pl=np.r_[l1,rng.uniform(l0,l1,max(0,parts-1))][rng.permutation(parts)]
    wo=np.linspace(-1,1,wisps)+rng.normal(0,.35/wisps,wisps); order=rng.permutation(wisps)
    for w in range(wisps):
        p=np.abs(pc-wo[w]).argmin(); c=pc[p]; Lw=pl[p]*(1-(.22*rng.random()+.18*np.abs(wo[w]-c)*parts/2)); m=int(per*rng.uniform(.6,1.4)); ww=hw*1.25/wisps*rng.uniform(.8,1.7); tone=rng.normal(0,.085); dz=order[w]/wisps*34
        o=np.clip(rng.normal(0,.55,m),-1.25,1.25); ln=Lw*(1-.42*rng.random(m)**1.3*(.35+.65*np.abs(o))); r0=(.35*rng.random()+.65*rng.random(m))**1.6*root; v=r0[:,None]+(ln-r0)[:,None]*t
        q=st(end*.35,1.,v/Lw)**1.1; ce=(wo[w]*(1-conv*q)+c*conv*q)*hw+(smooth_noise(rng,1,k,4)[0]*wander*(.35+.65*v)); wd=ww*(1-.72*st(end,1.,v/Lw)); x=128+ce+o[:,None]*wd+smooth_noise(rng,m,k,6)*2.0*(.3+v)+smooth_noise(rng,m,k,16)*.6
        rr=rng.uniform(*rad,m)[:,None]*(1-.85*st(.55,1.,t))*(.45+.55*st(0,.03,t)); z=dz+smooth_noise(rng,1,k,3)[0][None]*9+(np.sqrt(np.clip(1-(o*.75)**2,0,1))*ww*.8)[:,None]+rng.random(m)[:,None]*4
        g=.50+tone+rng.normal(0,.075,m)[:,None]+(np.sqrt(np.clip(1-(o*.78)**2,0,1))[:,None]-.8)*.26+smooth_noise(rng,m,k,3)*.03+(order[w]/wisps-.5)*.12+.20*(rng.random(m)<.05)[:,None]
        for a,b in zip(A,(x,v*H+2,z*np.ones((m,k)),rr,g*np.ones((m,k)),(o*.30)[:,None]*np.ones(k))): a.append(b)
    m=stray; o=rng.uniform(-1.04,1.04,m); ln=rng.uniform(.4,1.,m)*l1; r0=rng.random(m)*.2; v=r0[:,None]+(ln-r0)[:,None]*t; x=128+o[:,None]*hw*(1-.25*v)+smooth_noise(rng,m,k,4)*9*v
    for a,b in zip(A,(x,v*H+2,np.full((m,k),40.),rng.uniform(.8,1.3,m)[:,None]*(1-.8*st(.5,1.,t))*np.ones((m,k)),np.full((m,k),.56)+rng.normal(0,.07,m)[:,None],np.zeros((m,k)))): a.append(b)
    X,Y,Z,R,G,B=[np.concatenate(a) for a in A]; sh.draw(X,Y,Z,R,np.clip(G,.06,.96),B,(col*256,0,col*256+256,S))
def sheet2(sh,col,seed,wisps=17,per=95):
    rng=np.random.default_rng(seed); k=80; t=np.linspace(0,1,k)[None]; order=rng.permutation(wisps); wo=np.linspace(-.93,.93,wisps)
    sheet(sh,col,seed,700)
    A=[[] for _ in range(6)]
    for w in range(wisps):
        m=int(per*rng.uniform(.6,1.4)); ww=124*1.35/wisps*rng.uniform(.8,1.5); o=np.clip(rng.normal(0,.55,m),-1.2,1.2); r0=rng.random(m)**1.2*.07; ln=1-.05*rng.random(m)**1.5-.05*rng.random(); v=r0[:,None]+(ln-r0)[:,None]*t; tone=rng.normal(0,.08); dz=order[w]/wisps*30+14
        x=128+wo[w]*122+smooth_noise(rng,1,k,3)[0]*5+o[:,None]*ww+smooth_noise(rng,m,k,6)*1.8; z=dz+smooth_noise(rng,1,k,3)[0][None]*8+(np.sqrt(np.clip(1-(o*.75)**2,0,1))*ww*.8)[:,None]
        g=.5+tone+rng.normal(0,.07,m)[:,None]+(np.sqrt(np.clip(1-(o*.78)**2,0,1))[:,None]-.8)*.24+smooth_noise(rng,m,k,3)*.03+(order[w]/wisps-.5)*.10
        for a,b in zip(A,(x,v*(S-6)+1,z*np.ones((m,k)),rng.uniform(1.1,1.9,m)[:,None]*(1-.75*st(.84,1.,t))*(.4+.6*st(0,.03,t)),g*np.ones((m,k)),(o*.30)[:,None]*np.ones(k))): a.append(b)
    X,Y,Z,R,G,B=[np.concatenate(a) for a in A]; sh.draw(np.clip(X,4,252),Y,Z,R,np.clip(G,.06,.96),B,(col*256,0,col*256+256,S))
def coils(sh):
    """tiles 2 and 3 of the short ones: a ragged tuft of small curls (2) and of tight coils (3), every hair winding its own way"""
    for i,(n,step,r0,sw) in enumerate(((560,2.0,10.,.45),(1200,1.5,5.2,.45))):
        i+=2; rng=np.random.default_rng(40+i); x0,y0=1536*Q,i*256*Q; sh.Z[y0:y0+256*Q,x0:x0+128*Q]=-1e9; k=64; a=rng.uniform(0,6.28,n); q=np.sqrt(rng.random(n)); cx=64+np.cos(a)*q*44; cy=128+np.sin(a)*q*108; g=n//11; lead=rng.integers(0,g,n); GX=np.cos(rng.uniform(0,6.28,g)); gp=rng.uniform(0,6.28,g); gs=np.sign(rng.normal(size=g)); gr=r0*rng.uniform(.75,1.35,g); ga=rng.uniform(0,6.28,g); gq=rng.random(g)**.6; gx=64+np.cos(ga)*gq*42; gy=128+np.sin(ga)*gq*102; gt=rng.normal(0,.09,g); gz=rng.uniform(0,16,g)-gq*8; dr=rng.uniform(0,6.28,g)
        t=np.arange(k)[None]*step; w=t/gr[lead][:,None]*gs[lead][:,None]+gp[lead][:,None]+rng.normal(0,.10,(n,1)); R=gr[lead][:,None]*(1+rng.normal(0,.07,(n,1))); s=np.linspace(-.5,.5,k)[None]*step*k*.36; X=gx[lead][:,None]+np.cos(w)*R+np.cos(dr[lead])[:,None]*s+rng.normal(0,1.1,(n,1)); Y=gy[lead][:,None]+np.sin(w)*R+np.sin(dr[lead])[:,None]*s+rng.normal(0,1.1,(n,1)); z=gz[lead][:,None]+np.cos(w*1.+.8)*R*.5
        T=.50+gt[lead][:,None]+rng.normal(0,.05,(n,1))+.13*np.cos(w+.8); sh.draw(np.clip(X,3,125),np.clip(Y,3,253),z,np.full((n,k),1.35)*(1-.6*st(.8,1.,np.linspace(0,1,k)))[None],np.clip(T,.08,.95),np.sin(w)*.16,(1536,i*256,1536+128,i*256+256))
def ringlet2(sh,col=7):
    """a lock of curls: a dozen small corkscrews side by side and over one another, each of its own width, drawn together a little to the tip"""
    rng=np.random.default_rng(57); n=12; k=900; t=np.linspace(0,1,k); order=rng.permutation(n); w0=np.linspace(-1,1,n)
    for b in range(n):
        r0=rng.uniform(21,40); pitch=rng.uniform(105,230); L=rng.uniform(.72,1.) if b%4 else 1.; m=int(rng.uniform(46,72)); th=rng.uniform(8.,14.); s0=rng.uniform(0,.05); v=s0+(L-s0)*t; y=v*(S-20)+4
        amp=r0*st(-.02,.12,t)*(1-.35*st(.75,1.,t)); p=rng.uniform(0,6.28)+2*np.pi*y/pitch*(1+.10*np.sin(t*7+b)); wind=1 if order[b]%2 else -1; ce=128+w0[b]*80*(1-.35*v)+smooth_noise(rng,1,k,5)[0]*9; o=rng.normal(0,.55,m).clip(-1.3,1.3)[:,None]; u=rng.normal(0,.5,(m,1)); q=1+rng.normal(0,.05,(m,1)); ln=(1-.22*rng.random(m)**1.8)[:,None]; e=(t[None]<=ln)
        X=ce+wind*np.sin(p)*amp*q+u*2.5+smooth_noise(rng,m,k,10)*2.; Y=y+o*th*(1-.4*st(.7,1.,t))+u*2; Zz=np.cos(p)*amp*q+order[b]*5.+np.sqrt(np.clip(1-(o*.72)**2,0,1))*7
        T=.44+rng.normal(0,.06)+rng.normal(0,.05,(m,1))+.17*np.cos(p)+.10*np.sqrt(np.clip(1-(o*.72)**2,0,1)); rr=rng.uniform(1.,1.7,(m,1))*(1-.75*st(.70,1.,t/ln))*(.4+.6*st(0,.02,t))*e; sh.draw(np.clip(X,6,250),Y,Zz*np.ones((m,k)),rr,np.clip(T,.08,.95)*np.ones((m,k)),wind*np.sin(p)*.26*np.ones((m,k))+o*.12,(col*256,0,col*256+256,S))
def make2():
    """0 a thick lock with one point, 1 one in two or three points, 2 a loose one in four, 3 a slim one of three ridges, 4 a few fine hairs, 5 a closed sheet with a straight end, 6 tufts, coils and a plait, 7 a smooth lock of many fine ridges"""
    sh=Sheet(); tress(sh,0,1,ridges=6,split=1,conv=.50,end=.60); tress(sh,1,2,ridges=7,split=3,conv=.80,end=.50,l0=.80,basel=.70); tress(sh,2,3,ridges=8,per=70,split=4,conv=.88,end=.35,l0=.62,base=150,basel=.45,wander=11,open_=.35,stray=22); tress(sh,3,4,ridges=4,per=150,split=1,conv=.45,end=.65,wander=9,rad=(1.6,3.0))
    lock(sh,4,5,9,200,.35,.45,1.,34,stray=.5,wob=11,root=.10,rad=(1.0,1.6)); tress(sh,5,6,ridges=9,per=95,conv=.05,end=.95,l0=.97,wander=5,basel=.97,base=520,stray=4,root=.02); tufts(sh); coils(sh); plait(sh); tress(sh,7,8,ridges=10,per=85,split=2,conv=.40,end=.70,wander=5,cross=12,rad=(1.2,2.2),deep=.7,l0=.92); return sh.done()
def game(im,path,q=80):
    """as the game wants it: every lock about as light as the next, no wrong colour where there is no hair, four grey pictures in one"""
    im=cv2.resize(im.astype(np.float32),(1024,1024),interpolation=cv2.INTER_AREA); n=128
    for c in range(8):
        for (x0,x1,y0,y1) in ([(0,64,i*128,i*128+128) for i in range(8)]+[(64,128,0,1024)] if c==6 else [(0,128,0,1024)]):
            q_=im[y0:y1,c*n+x0:c*n+x1]; a=q_[...,0]+1e-4
            for k,to in((1,.50),(2,.5),(3,.72)):
                f=lambda z:cv2.blur(np.repeat(z.sum(1,keepdims=True),4,1).astype(np.float32),(1,301),borderType=cv2.BORDER_REPLICATE)[:,:1]; q_[...,k]=np.clip(q_[...,k]+(to-f(q_[...,k]*a)/f(a))*(1. if k!=3 else .8),0,1)
    a=im[...,0].copy(); keep=np.clip((a-.25)/.35,0,1); B=lambda z,s:cv2.GaussianBlur(z,(0,0),s)
    for k in(1,2,3): num=im[...,k]*keep; im[...,k]=np.where(keep>=1,im[...,k],num+(1-keep)*((B(num,2)+.02*B(num,9)+5e-5)/(B(keep,2)+.02*B(keep,9)+1e-4)))
    o=np.zeros((2048,2048),np.uint8)
    for k in range(4): o[k//2*1024:k//2*1024+1024,k%2*1024:k%2*1024+1024]=np.clip(np.round(im[...,k]*255),0,255)
    Image.fromarray(o).convert('RGB').save(path,quality=q,method=6); return os.path.getsize(path)
if __name__=='__main__':
    im=make2(); print(game(im,'/home/claude/w/more-hair/public/scene-maker/assets/people/hair.webp')//1024,'KB'); save(np.round(np.clip(im,0,1)*255).astype(np.uint8),os.path.join(HERE,'strips.webp'))
    v=Image.open('/home/claude/w/more-hair/public/scene-maker/assets/people/hair.webp').convert('L'); v.save('/tmp/h/strips.png')
