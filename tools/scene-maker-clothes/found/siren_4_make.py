"""The blue halter swimsuit, Cobalt Siren: python3 siren_4_make.py"""
import os,sys; _h=os.path.dirname(os.path.abspath(__file__)); sys.path[:0]=[_h,os.path.dirname(_h)]
from make import *; from cloth import loops
out='out/'; os.makedirs(out,exist_ok=True); im=[pic(f'im{k}.jpg') for k in range(3)]; z=np.load('f0.npz'); raw=np.load('raw.npz'); b=np.load('base.npz'); pl=z['pl']
P,T,UV=z['P'],z['T'],z['UV']
# the smooth cloth under and behind: a sheet with an inner side, joined at its edges, in the suit's own blue
X,F=b['P'],b['T']
# (under the model's own front it lies a little deeper, or it came through)
Nx=vnorm(X,F); t_,d_,_,_=Rays((P,T[(pl[T]==0).all(1)])).run(X-Nx*.004,Nx); under=(t_>=0)&(d_<.022); X=X-Nx*np.interp(cKDTree(X[~under]).query(X)[0],[.0,.004,.02],[0,.0012,.0025])[:,None]
N=vnorm(X,F); n=len(X); rim=[np.c_[l,np.roll(l,-1)] for l in loops(F)]; f0=set(map(tuple,np.r_[F[:,:2],F[:,1:],F[:,[2,0]]])); R=[]
for a,b_ in np.concatenate(rim): a,b_=(a,b_) if (a,b_) in f0 else (b_,a); R+=[(b_,a,a+n),(b_,a+n,b_+n)]
bP=np.r_[X,X-N*.0016]; rm=cKDTree(X[np.unique(np.concatenate(rim))]).query(X)[0]<.016; bT=np.r_[F,F[rm[F].all(1)][:,::-1]+n,R]   # (its inner side only along its edges)
c=UV.mean(1); col=look_at(im[0],c); nm=look_at(im[2],c)/127.5-1; blue=(col[:,2]>col[:,0]*1.6); med=np.median(col[blue],0); i=np.argmin(abs(col-med).sum(1)+60*np.linalg.norm(nm[:,:2],axis=1)+1e3*~blue)
# the front has no inner side where it lies on the smooth cloth: so thin, the one came through the other as she moved
def on_it(c): d,i=S0.t.query(c); return (c[:,1]<1.074)&(c[:,2]>0)&(abs(c[:,0])<.12)&(d<.02),S0.M[i],((c-S0.Q[i])*S0.M[i]).sum(1)
S0=Solid((X,F),step=.0025); q_,m_,v_=on_it(P[T].mean(1)); f_=(fnorm(P,T)*m_).sum(1); own=(pl[T]==0).all(1); off=q_&own&(f_<-.15)&(P[T][...,1].min(1)>.842); T,UV=T[~off],UV[~off]; print('inner side left out',off.sum())
Pa=np.r_[P,bP]; Ta=np.r_[T,bT+len(P)]; Ua=np.r_[UV,np.broadcast_to(c[i],(len(bT),3,2))]; Pa,Ta,u=compact(Pa,Ta); rP=raw['P']; pk=pl.copy(); pk[np.isin(pl,(2,3))&(abs(rP[:,0])>.293)]+=10; pk[(pl==0)&(abs(rP[:,0])<.146)&(rP[:,1]<-.040)&(rP[:,1]>-.158)]=14; kind=np.r_[pk,np.full(len(bP),9)][u]
tree=cKDTree(Pa)
def sure(c,n):
    """of the smooth cloth it is known which side is out"""
    d,i=S0.t.query(c); v=((c-S0.Q[i])*S0.M[i]).sum(1); f=(n*S0.M[i]).sum(1); q_,m_,v_=on_it(c); own=np.isin(kind[tree.query(c)[1]],(0,14)); return np.where(q_&own&((n*m_).sum(1)>.0),1.,np.where((d<.003)&(abs(v)<.0006)&(f>.5),1.,np.where((d<.003)&(abs(v+.0016)<.0006)&(f<-.5),0.,np.nan)))
is_=lambda k:lambda V:(lambda d,i:(kind[i]==k)&(d<.003))(*tree.query(V))
# the bows and the plate, each one stiff thing that hangs from one place
pins=[(is_(12),[.158,.968,.085]),(is_(13),[-.158,.968,.085]),(is_(14),Pa[kind==14].mean(0)*[0,1,1]+[0,-.030,-.004])]
r=make('her','sirensuit',Pa,Ta,Ua,im,'under',21000,8000,out,margin=.012,least=.72,sure=sure,pinned=pins,folded=lambda V:np.ones(len(V)),meta=dict(pieces=1,fabric='jersey',tile=40,detail=.2,tie=dict(reach=.010,keep=8)))
np.savez('low.npz',**r)
