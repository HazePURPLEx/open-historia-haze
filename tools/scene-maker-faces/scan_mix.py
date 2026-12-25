"""How much of each of the face scan's own shapes (scan.py) goes into the three women's faces: worked out from proportions, all as shares of the width of her face. BASE is a grown woman's face;
W says what is this one's own. The mix is the smallest that comes near them all. python3 scan_mix.py prints the lines for family_best.py"""
import numpy as np; import lab; from scan import LAND as L,kit,EYES
N,F,I=kit(); n=lab.vn(N,F[F.max(1)<11248]); a=np.where((np.arange(len(N))<9409)&(abs(N[:,1]-.41)<1.5)&(n[:,0]>.86)&(N[:,2]>9.8)&(abs(N[:,0])<2.4))[0]; WG=a[N[a,0].argmax()]   # the wing of the nose
mid=np.where((abs(N[:,0])<1e-3)&(np.arange(len(N))<9409)&(N[:,2]>8))[0]; 
POG=mid[(N[mid,1]>-7.4)&(N[mid,1]<-5.4)]; POG=POG[N[POG,2].argmax()]; SUL=mid[(N[mid,1]>-6.2)&(N[mid,1]<-4.5)]; SUL=SUL[N[SUL,2].argmin()]
FOR=mid[abs(N[mid,1]-7.2).argmin()]; GLA=mid[(N[mid,1]>4.3)&(N[mid,1]<6.2)]; GLA=GLA[N[GLA,2].argmax()]
def m(V):
    p=lambda i:V[L[i]]; w=lambda a,b:abs(V[L[a],0]-V[L[b],0]); W=w(2,14); y=lambda i:V[L[i],1]; z=lambda i:V[L[i],2]; e=V[EYES[0][0]:EYES[0][1]]; ey=(e[:,1].max()+e[:,1].min())/2
    d=dict(face=(y(27)-y(8))/W,nose=(y(27)-y(33))/W,philt=(y(33)-(y(62)+y(66))/2)/W,chin=((y(62)+y(66))/2-y(8))/W,cheek=w(1,15)/W,jaw3=w(3,13)/W,jaw=w(4,12)/W,jaw5=w(5,11)/W,chinw=w(6,10)/W,
     wing=2*V[WG,0]/W,eyew=(w(42,45)+w(36,39))/2/W,inter=w(39,42)/W,open=((y(43)+y(44))-(y(46)+y(47)))/2/W,tilt=(y(45)-y(42)+y(36)-y(39))/2/W,mouth=w(48,54)/W,upper=((y(50)+y(52))/2-y(62))/W,lower=(y(66)-y(57))/W,
     tip=(z(30)-z(33))/W,bridge=(z(27)-ey*0-(e[:,2].max()+e[:,2].min())/2)/W,pog=(V[POG,2]-z(33))/W,lipz=(z(51)-z(33))/W,lowz=(z(57)-z(33))/W,sul=(V[SUL,2]-z(33))/W,glab=(V[GLA,2]-z(27))/W,browz=(z(19)-z(37))/W,tipy=(y(30)-y(33))/W,brow=((y(19)+y(24))/2-ey)/W,cheekz=(z(2)-z(33))/W,noseline=(z(28)-(z(27)*2+z(30))/3)/W,eyez=(z(27)-z(37))/W,corner=((y(48)+y(54))/2-(y(62)+y(66))/2)/W)
    return d
BASE=dict(face=.875,nose=.380,philt=.142,chin=.338,cheek=1.055,jaw3=.93,jaw=.81,jaw5=.60,chinw=.41,wing=.238,eyew=.225,inter=.262,open=.070,tilt=.025,mouth=.405,upper=.070,lower=.088,tip=.110,bridge=.205,pog=-.032,lipz=.022,lowz=.003,sul=-.046,glab=-.004,browz=.030,tipy=.120,brow=.195,cheekz=-.50,noseline=.0,eyez=.10,corner=-.003)
W=dict(
 bestFine=dict(face=.900,nose=.402,philt=.142,chin=.350,jaw=.828,jaw5=.622,chinw=.43,inter=.256,eyew=.212,open=.060,tilt=.017,brow=.176,mouth=.390,upper=.060,lower=.078,tip=.112,bridge=.215,wing=.230,pog=-.020),
 bestWarm=dict(face=.858,nose=.362,philt=.144,chin=.338,jaw=.815,jaw5=.605,chinw=.42,wing=.246,tip=.104,tipy=.127,eyew=.236,open=.081,inter=.272,tilt=.018,mouth=.440,upper=.070,lower=.092,brow=.206,pog=-.036,corner=.004),
 bestDark=dict(face=.882,nose=.385,philt=.138,chin=.342,cheek=1.07,jaw=.788,jaw5=.572,chinw=.392,tilt=.040,eyew=.232,open=.067,inter=.258,wing=.220,tip=.124,mouth=.408,upper=.078,lower=.095,brow=.205,browz=.034,cheekz=-.485))
def solve(t,lam=.14,rounds=6,sharp=.35,first=()):
    # first: the measures that matter most for this one
    t={**BASE,**t}; ks=list(t); sd=dict(zip(m(N),np.sqrt(((np.array([list(m(N+I[i]).values()) for i in range(40)])-np.array(list(m(N).values())))**2).sum(0)))); s=np.array([sd[k]*sharp*(.4 if k in first else 1) for k in ks]); T_=np.array([t[k] for k in ks]); w=np.zeros(40)
    f=lambda w:(lambda d:np.array([d[k] for k in ks]))(m(N+np.tensordot(w,I,1)))
    for _ in range(rounds):
        r=f(w); J=np.array([(f(w+.3*np.eye(40)[i])-r)/.3 for i in range(40)]).T/s[:,None]; w=np.linalg.solve(J.T@J+lam*4*np.eye(40),J.T@((T_-r)/s+J@w))
    return w,dict(zip(ks,f(w)))
if __name__=='__main__':
    for k,t in W.items():
        w,d=solve(t,lam=.26 if k=='bestDark' else .14,first=dict(bestDark=('wing','tip','open'),bestWarm=('mouth','wing')).get(k,())); print(" '%s':dict(mix=[%s]),"%(k,','.join('%g'%round(float(v),2) for v in w))); print('   #',' '.join('%s %.3f/%.3f'%(a,d[a],{**BASE,**t}[a]) for a in d))
