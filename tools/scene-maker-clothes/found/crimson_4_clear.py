import os,sys; _h=os.path.dirname(os.path.abspath(__file__)); sys.path[:0]=[_h,os.path.dirname(_h)]
from fitv import *
t0=time.time(); B=body('her'); z=np.load('raw.npz'); T,top=z['T'],z['top']; op=np.load('open.npy'); j=dict(np.load('jeans.npz')); j['P']=together(np.load('j0.npz')['P'],j['T'],j['P']); np.savez('jeans2.npz',**j); t=np.load('t0.npz')
# the hips of the jeans as one smooth round shape over belt, buckle and pockets: laid on those themselves, the top took their print
import scipy.ndimage as ndi
v=j['P'][np.unique(j['T'][op[~top]>.3])]; v=v[(v[:,1]>.84)]; z0=.02; na,ny=180,50; yy=np.linspace(.85,1.035,ny); a=np.arctan2(v[:,0],v[:,2]-z0); r=np.hypot(v[:,0],v[:,2]-z0); G=np.zeros((ny,na)); np.maximum.at(G,(np.clip(((v[:,1]-.85)/(1.035-.85)*(ny-1)).round().astype(int),0,ny-1),(a/(2*np.pi)*na).round().astype(int)%na),r)
G=ndi.maximum_filter(G,(5,7),mode=('nearest','wrap')); G=ndi.gaussian_filter(G,(2.5,4),mode=('nearest','wrap')); th=np.arange(na)/na*2*np.pi; X=np.stack([np.sin(th)*G,np.repeat(yy[:,None],na,1),z0+np.cos(th)*G],2).reshape(-1,3); q_=(np.arange(ny-1)[:,None]*na+np.arange(na)).ravel(); q2=(np.arange(ny-1)[:,None]*na+(np.arange(na)+1)%na).ravel(); F=np.r_[np.c_[q_,q2,q2+na],np.c_[q_,q2+na,q_+na]]
JS=Solid((X,F)); print('envelope faces out',(fnorm(X,F)*(X[F].mean(1)-[0,0,z0])*[1,0,1]).sum(1).mean()>0)
# (only what lies near the hips has to clear the jeans)
q=settle(t['P'],t['T'],[(Solid((B.allV,B.allT)),.0035),(JS,.0015)],0,rounds=16,wide=.035); q=together(t['P'],t['T'],q); np.savez('top.npz',P=q,T=t['T'])
def hi(P,Tn,sel): c=P[Tn].reshape(-1,3); return dict(P=c,T=np.arange(len(c)).reshape(-1,3),N=vnorm(P,Tn)[Tn].reshape(-1,3),U=z['U'][z['I'][sel]].reshape(-1,2),img=0)
write('fit.glb',[dict(P=B.allV,T=B.allT,C=(.55,.36,.27)),hi(j['P'],j['T'],~top),hi(q,t['T'],top)],[open('im0.jpg','rb').read()]); print(round(time.time()-t0,1))
