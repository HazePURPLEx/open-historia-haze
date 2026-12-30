"""What the model hasn't got: smooth cloth over all the places where our body has no skin, a back and a band behind, in the shape of the game's own two-piece"""
import os,sys; _h=os.path.dirname(os.path.abspath(__file__)); sys.path[:0]=[_h,os.path.dirname(_h)]
os.environ.setdefault('CLOTHES_CACHE','/tmp/cl')
from swim import *; from fitv import Solid; import scipy.sparse as sp
s=fit('her'); g=s.torso(); g=np.where(s.Y>s.waisty+.02,ndi.gaussian_filter(g,[.014/H,.008/H,.012/H])-.0015,g); g=span(s,g,.010); g=np.minimum(g,ndi.gaussian_filter(g,.013/H)-.0022); g=cupped(s,g); g=bridge(g,[.018,.008,.018],.0005)-.0030; g=np.minimum(g,ndi.gaussian_filter(g,.004/H)+.0005)
V0,F0=surface(g); print('whole',len(F0),V0.min(0).round(2),V0.max(0).round(2))
def even_seat(X,F_,n=160):
    """behind, below the waist: one smooth curve, still clear of the body"""
    e=np.r_[F_[:,:2],F_[:,1:],F_[:,[2,0]]]; A=sp.coo_matrix((np.ones(len(e)),(e[:,0],e[:,1])),(len(X),)*2).tocsr(); A=((A+A.T)>0)*1.; A=sp.diags(1/np.asarray(A.sum(1)).ravel())@A; B=body('her'); S_=Solid((B.V,B.T),(B.uV,B.uT)); sm_=lambda v:np.clip(v,0,1)
    k=(sm_((X[:,1]-.856)/.03)*sm_((.01-X[:,2])/.03)*sm_((s.waisty-X[:,1])/.03))[:,None]; Y=X.copy(); ed=np.zeros(len(X),bool); ed[np.concatenate(loops(F_))]=True; k[ed]*=.0
    for i in range(n):
        Y=Y+k*.6*(A@Y-Y); Y=Y-k*.62*(A@Y-Y) if i%2 else Y
        if i%20==19: d,m,_=S_.at(Y); Y=Y+m*np.maximum(0,.0030-d)[:,None]*(k>0)
    return Y
def want(s,P): return np.maximum(low(s,P,brief(s,P,.060,.98,.70)+np.where(P[:,1]<s.crotch+.09,.0045,.0)*np.clip((s.crotch+.09-P[:,1])/.03,0,1)),high(s,P,cups(s,P,low_=.074,mid=.008,peak=.080,at=-.010,side=.024,edge=.014,back=.012)))
V,F_=split(V0,F0,want(s,V0),'pos')[:2]; V,F_=biggest(V,F_,2); V=evenloop(V,F_,20); X=round_bust(s,soften(V,F_,2),F_,60,.115); X=even_seat(X,F_); swim_check.whole('her','siren',X,F_)
W0=round_bust(s,soften(V0,F0,2),F0,60,.115)
np.savez('base.npz',P=X,T=F_,all_P=W0,all_T=F0); print(len(F_),'triangles')
