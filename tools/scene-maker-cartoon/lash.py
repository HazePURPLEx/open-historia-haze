"""the line and the lashes on the upper lid: one dark shape that grows towards the outer corner and ends in a wing"""
import numpy as np; from scipy.interpolate import CubicSpline
z=np.load('head.npz'); V=z['V']; P=[];N=[];I=[]
def add(p,n,i): I.append(np.array(i)+sum(len(q) for q in P)); P.append(np.array(p)); N.append(np.array(n))
for k,sg in((0,1),(1,-1)):
    e=z['upL' if sg>0 else 'upR']; c,r=z['eye'][k][:3],z['eye'][k][3]; L=V[e]; s=np.r_[0,np.cumsum(np.linalg.norm(np.diff(L,axis=0),axis=1))]; s/=s[-1]; f=CubicSpline(s,L); T=np.linspace(0,1,60)
    def strip(T,w,lift,ext,thick):
        a=[];b=[]
        for t in T:
            p=f(min(t,1.)); d=f(min(t,1.),1); d/=np.linalg.norm(d); out=(p-c)/np.linalg.norm(p-c); up=np.cross(out,d)*(1 if sg>0 else -1); up=up if up[1]>0 or abs(d[0])<.3 else -up; up/=np.linalg.norm(up)
            if t>1: p=p+d*(t-1)*ext+np.array([0,.55,0])*(t-1)*ext-out*0
            p=p+out*.35; q=p+up*w(t)+out*lift(t)+d*.35*w(t); a.append(p-up*.25);b.append(q)
        m=len(T); a,b=np.array(a),np.array(b); mid=(a+b)/2; o=mid-c; o/=np.linalg.norm(o,axis=1)[:,None]; mid=mid+o*thick; X=np.concatenate([a,mid,b]); n=np.concatenate([o*.6+[0,-.6,0],o,o*.5+[0,.8,0]]); n/=np.linalg.norm(n,axis=1)[:,None]
        ix=[]; 
        for q in range(2):
            for i in range(m-1): u=q*m+i; ix+=[(u,u+1,u+m),(u+1,u+m+1,u+m)]
        add(X,n,ix)
    strip(np.linspace(.02,1.36,80),lambda t:np.interp(t,[0,.15,.5,.85,1.,1.36],[.4,1.3,2.8,4.0,3.7,.05]),lambda t:np.interp(t,[0,.5,1,1.3],[.3,1.6,1.8,.2]),22.,.5)
    # lashes: a few thick ones, longer outwards
    for t0 in np.linspace(.46,1.0,6):
        ln=np.interp(t0,[.3,.7,1],[5.5,8.5,11.5]); wd=.042; q=np.linspace(0,1,9); p=f(t0); d=f(t0,1); d/=np.linalg.norm(d); out=(p-c)/np.linalg.norm(p-c); up=np.array([0,1.,0]); lean=np.interp(t0,[.3,1],[.15,1.0]); base0,base1=f(max(t0-wd,0)),f(min(t0+wd,1))
        tip=lambda v:out*ln*(.95*v-.30*v*v)+up*ln*(.30*v+.62*v*v)+d*ln*lean*(.55*v+.25*v*v); a=[base0+(p-base0)*v**.8*1.+tip(v)+out*.4 for v in q]; b=[base1+(p-base1)*v**.8+tip(v)+out*.4 for v in q]; X=np.concatenate([a,b]); m=len(q); n=np.tile(out,(2*m,1)); add(X,n,[t for i in range(m-1) for t in((i,i+1,i+m),(i+1,i+m+1,i+m))])
np.savez('lash.npz',pos=np.concatenate(P)*1e-3,nor=np.concatenate(N),idx=np.concatenate(I))
