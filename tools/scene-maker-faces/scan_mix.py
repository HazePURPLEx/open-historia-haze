"""How much of each of the face scan's own shapes (scan.py) goes into the three women's faces: worked out from proportions, all as shares of the width of her face. BASE is a grown woman's face;
W says what is this one's own. The mix is the smallest that comes near them all. python3 scan_mix.py prints the lines for family_best.py"""
import numpy as np; import lab; from scan import LAND as L,kit,EYES
N,F,I=kit(); n=lab.vn(N,F[F.max(1)<11248]); a=np.where((np.arange(len(N))<9409)&(abs(N[:,1]-.41)<1.5)&(n[:,0]>.86)&(N[:,2]>9.8)&(abs(N[:,0])<2.4))[0]; WG=a[N[a,0].argmax()]   # the wing of the nose
mid=np.where((abs(N[:,0])<1e-3)&(np.arange(len(N))<9409)&(N[:,2]>8))[0]; 
POG=mid[(N[mid,1]>-7.4)&(N[mid,1]<-5.4)]; POG=POG[N[POG,2].argmax()]; SUL=mid[(N[mid,1]>-6.2)&(N[mid,1]<-4.5)]; SUL=SUL[N[SUL,2].argmin()]
FOR=mid[abs(N[mid,1]-7.2).argmin()]; GLA=mid[(N[mid,1]>4.3)&(N[mid,1]<6.2)]; GLA=GLA[N[GLA,2].argmax()]
def front(x,y): c=np.where((np.arange(len(N))<9409)&(N[:,2]>4))[0]; return c[np.hypot(N[c,0]-x,N[c,1]-y).argmin()]
MAL,SIDE,SOCK=front(3.3,.9),front(5.2,1.6),front(1.75,4.9)   # the cheek under the eye, the cheekbone further out, the hollow between the brow and the inner corner of the eye
def m(V):
    p=lambda i:V[L[i]]; w=lambda a,b:abs(V[L[a],0]-V[L[b],0]); W=w(2,14); y=lambda i:V[L[i],1]; z=lambda i:V[L[i],2]; e=V[EYES[0][0]:EYES[0][1]]; ey=(e[:,1].max()+e[:,1].min())/2
    d=dict(face=(y(27)-y(8))/W,nose=(y(27)-y(33))/W,philt=(y(33)-(y(62)+y(66))/2)/W,chin=((y(62)+y(66))/2-y(8))/W,cheek=w(1,15)/W,jaw3=w(3,13)/W,jaw=w(4,12)/W,jaw5=w(5,11)/W,chinw=w(6,10)/W,
     wing=2*V[WG,0]/W,eyew=(w(42,45)+w(36,39))/2/W,inter=w(39,42)/W,open=((y(43)+y(44))-(y(46)+y(47)))/2/W,tilt=(y(45)-y(42)+y(36)-y(39))/2/W,mouth=w(48,54)/W,upper=((y(50)+y(52))/2-y(62))/W,lower=(y(66)-y(57))/W,
     tip=(z(30)-z(33))/W,bridge=(z(27)-ey*0-(e[:,2].max()+e[:,2].min())/2)/W,pog=(V[POG,2]-z(33))/W,lipz=(z(51)-z(33))/W,lowz=(z(57)-z(33))/W,sul=(V[SUL,2]-z(33))/W,glab=(V[GLA,2]-z(27))/W,browz=(z(19)-z(37))/W,tipy=(y(30)-y(33))/W,brow=((y(19)+y(24))/2-ey)/W,cheekz=(z(2)-z(33))/W,noseline=(z(28)-(z(27)*2+z(30))/3)/W,eyez=(z(27)-z(37))/W,malar=(V[MAL,2]-z(27))/W,side=(V[SIDE,2]-z(27))/W,sock=(V[SOCK,2]-z(27))/W,corner=((y(48)+y(54))/2-(y(62)+y(66))/2)/W)
    return d
BASE=dict(face=.900,nose=.392,philt=.140,chin=.352,cheek=1.045,jaw3=.93,jaw=.805,jaw5=.595,chinw=.405,wing=.222,eyew=.222,inter=.250,open=.070,tilt=.008,mouth=.400,upper=.068,lower=.086,tip=.118,bridge=.238,pog=-.018,lipz=.018,lowz=.004,sul=-.042,glab=-.002,browz=.046,tipy=.112,brow=.180,cheekz=-.51,noseline=.0,eyez=.132,corner=-.003,malar=-.130,side=-.215,sock=-.072)
W=dict(   # (all of them grown women: long in the nose and the lower face, no wide-open eyes and no short turned-up nose)
 bestFine=dict(face=.920,nose=.404,philt=.142,chin=.362,jaw=.825,jaw5=.615,chinw=.412,inter=.246,eyew=.218,open=.064,tilt=.002,brow=.166,mouth=.390,upper=.062,lower=.080,tip=.118,tipy=.106,bridge=.255,wing=.200,pog=-.008,noseline=.005,browz=.052,eyez=.144),
 bestWarm=dict(face=.900,nose=.382,philt=.142,chin=.364,cheek=1.065,jaw=.800,jaw5=.592,chinw=.395,wing=.232,tip=.112,tipy=.120,noseline=-.003,bridge=.228,eyew=.222,open=.072,inter=.256,tilt=.0,mouth=.428,upper=.070,lower=.092,brow=.190,pog=-.022,corner=.004,browz=.042,eyez=.126),
 bestDark=dict(face=.905,nose=.398,philt=.132,chin=.352,cheek=1.070,jaw=.770,jaw5=.545,chinw=.372,tilt=.022,eyew=.230,open=.068,inter=.248,wing=.208,tip=.130,tipy=.112,bridge=.245,mouth=.402,upper=.082,lower=.098,brow=.182,browz=.048,eyez=.138))
SEED=dict(bestFine=3,bestWarm=211,bestDark=107)   # (chosen by eye out of 16 each: grown, European, and not each other's sisters)
USED=np.unique(np.r_[L,WG,POG,SUL,GLA,MAL,SIDE,SOCK,np.arange(*EYES[0])]); I_=I[:,USED]; SD=np.sqrt(((np.array([list(m(N+I[i]).values()) for i in range(40)])-np.array(list(m(N).values())))**2).sum(0))
def somebody(seed,much=1.1): return np.random.default_rng(seed).normal(0,much,40) if seed else np.zeros(40)
def solve(t,lam=.30,rounds=7,sharp=.60,first=(),near=None):
    """near: somebody's mix that this one stays as close to as her proportions let her. Without it everybody comes out as the same average woman's sister"""
    t={**BASE,**t}; ks=list(t); at=list(m(N)); s=np.array([SD[at.index(k)]*sharp*(.4 if k in first else 1) for k in ks]); T_=np.array([t[k] for k in ks]); w0=np.zeros(40) if near is None else near; w=w0.copy(); V=N.copy()
    def f(w): V[USED]=N[USED]+np.tensordot(w,I_,1); d=m(V); return np.array([d[k] for k in ks])
    for _ in range(rounds):
        r=f(w); J=np.array([(f(w+.3*np.eye(40)[i])-r)/.3 for i in range(40)]).T/s[:,None]; w=np.linalg.solve(J.T@J+lam*4*np.eye(40),J.T@((T_-r)/s+J@w)+lam*4*w0)
    return w,dict(zip(ks,f(w)))
if __name__=='__main__':
    for k,t in W.items():
        w,d=solve(t,near=somebody(SEED[k]),first=('wing','pog','mouth','face','chin','philt','tilt')); print(" '%s':dict(mix=[%s]),"%(k,','.join('%g'%round(float(v),2) for v in w))); print('   #',' '.join('%s %.3f/%.3f'%(a,d[a],{**BASE,**t}[a]) for a in d))
