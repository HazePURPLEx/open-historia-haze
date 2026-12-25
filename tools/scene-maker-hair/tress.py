"""The locks of the picture, as thick shaped ones: each column is a lock made of a few round ridges of hair with dark gaps between them (locks.py puts the picture together)."""
from strips import *
def tress(sh,col,seed,ridges=6,per=120,width=246,root=.03,l0=.90,l1=1.,split=1,conv=.55,end=.62,wander=7.,cross=14.,rad=(1.3,2.5),base=420,basel=.80,open_=0.,stray=10,deep=1.):
    """ridges of hair side by side, wandering a little over one another, drawn together into `split` points at the end; under them a floor of darker hair, so that nothing shows through"""
    rng=np.random.default_rng(seed); k=100; H=S-6; hw=width/2; t=np.linspace(0,1,k)[None]; A=[[] for _ in range(6)]
    def put(*a):
        for l,x in zip(A,a): l.append(x)
    if base: # the floor
        o=rng.uniform(-1,1,base); ln=basel*(1-.16*rng.random(base))*(1-.10*np.abs(o)**3); r0=rng.random(base)**1.4*root*1.5; v=r0[:,None]+(ln-r0)[:,None]*t; ce=np.zeros(base); g=np.clip(v/np.maximum(ln[:,None],1e-6),0,1); x=128+o[:,None]*hw*(1-.45*conv*st(end,1.,v))+smooth_noise(rng,base,k,5)*2.5; put(x,v*H+2,rng.uniform(-26,-14,base)[:,None]*np.ones((base,k)),rng.uniform(1.4,2.4,base)[:,None]*(1-.8*st(.8,1.,t))*(.5+.5*st(0,.03,t)),(.36+rng.normal(0,.05,base))[:,None]*np.ones((base,k)),np.zeros((base,k)))
    pc=(np.arange(split)+.5)/split*2-1+rng.normal(0,.08,split)*(split>1); pl=np.r_[l1,rng.uniform(l0,l1,max(0,split-1))][rng.permutation(split)]; wo=(np.arange(ridges)+.5)/ridges*2-1; wo=wo+rng.normal(0,.22/ridges,ridges); order=rng.permutation(ridges); wide=rng.uniform(.78,1.30,ridges); wide=wide/wide.mean()
    for w in range(ridges):
        p=np.abs(pc-wo[w]).argmin(); c=pc[p]; far=np.abs(wo[w]-c)*split; Lw=pl[p]*(1-.05*rng.random()-.13*min(1.,far)*(1 if split>1 or conv>.3 else .2)); m=int(per*wide[w]); ww=hw/ridges*1.10*wide[w]; tone=rng.normal(0,.045); dz=order[w]/max(1,ridges-1)*9
        o=np.clip(rng.normal(0,.60,m),-1.12,1.12); ln=Lw*(1-.20*rng.random(m)**1.7*(.35+.65*np.abs(o))); r0=(.55*rng.random()+.45*rng.random(m))**1.5*root; v=r0[:,None]+(ln-r0)[:,None]*t; q=st(end,1.,v/Lw)
        ce=(wo[w]*(1-conv*q)+c*conv*q)*hw*.985+smooth_noise(rng,1,k,3.5)[0]*wander*st(0,.10,t[0]); wd=ww*(1-.78*q**1.2)*(1-open_*st(.2,.6,v)); x=128+ce+o[:,None]*wd+smooth_noise(rng,m,k,7)*1.5*(.3+v)+smooth_noise(rng,m,k,18)*.45; dome=np.sqrt(np.clip(1-(o*.86)**2,0,1))
        z=dz+smooth_noise(rng,1,k,3)[0][None]*cross*.5+dome[:,None]*ww*1.45+rng.random(m)[:,None]*3.5; rr=rng.uniform(*rad,m)[:,None]*(1-.82*st(.62,1.,t))*(.45+.55*st(0,.03,t)); g=.50+tone+rng.normal(0,.062,m)[:,None]+(dome-.8)[:,None]*.34*deep+smooth_noise(rng,m,k,3)*.025+.13*(rng.random(m)<.06)[:,None]
        put(x,v*H+2,z*np.ones((m,k)),rr,g*np.ones((m,k)),(o*.38)[:,None]*np.ones((1,k)))
    m=stray
    if m: o=rng.uniform(-1.0,1.0,m); ln=rng.uniform(.5,.98,m); r0=rng.random(m)*.25; v=r0[:,None]+(ln-r0)[:,None]*t; put(128+o[:,None]*hw*(1-.3*v*conv)+smooth_noise(rng,m,k,4)*10*v,v*H+2,np.full((m,k),30.),rng.uniform(.9,1.5,m)[:,None]*(1-.8*st(.5,1.,t)),np.full((m,k),.58)+rng.normal(0,.05,m)[:,None],np.zeros((m,k)))
    X,Y,Z,R,G,B=[np.concatenate(a) for a in A]; sh.draw(np.clip(X,3,253),Y,Z,R,np.clip(G,.06,.96),B,(col*256,0,col*256+256,S))
