"""The skirt as one clean sheet of cloth: what is seen of the model's pleats from outside, without the cloth folded in behind them. Folded double and treble it came out through itself when she sat; its picture is still taken from the model"""
import sys; from pv import *; from scipy.ndimage import gaussian_filter1d as g1, median_filter, gaussian_filter, map_coordinates
s=np.load('s2.npz'); P,T=s['P'],s['T']; M=360; top=P[:,1].max()-next((float(a) for a in sys.argv[1:] if a!='narrow'),.0015); ys=np.linspace(top,P[:,1].min()+.001,130); th=(np.arange(M)+.5)/M*2*np.pi; U=np.c_[np.sin(th),np.cos(th)]
cy=np.array([[P[m][:,0].min()/2+P[m][:,0].max()/2,P[m][:,2].min()/2+P[m][:,2].max()/2] for m in(abs(P[:,1]-y)<.012 for y in ys)]); cx,cz=g1(cy[:,0],8),g1(cy[:,1],8)
O=np.array([[cx[j]+u[0]*.6,ys[j],cz[j]+u[1]*.6] for u in U for j in range(len(ys))]); D=np.array([[-u[0],0,-u[1]] for u in U for j in range(len(ys))]); f,d,_,_=Rays((P,T)).run(O,D); r=np.where(f>=0,.6-d,np.nan).reshape(M,-1)
# only the near side: a ray that slips past the hem goes on to the far wall
r[r<.07]=np.nan; hem=np.array([ys[np.where(~np.isnan(q))[0].max()] for q in r]); hem=g1(np.array([np.median(np.take(hem,range(k-9,k+10),mode='wrap')) for k in range(M)]),9,mode='wrap')+.0015; print('hem',hem.min().round(3),hem.max().round(3),'holes',np.isnan(r[:,ys>hem.max()]).sum())
for k in range(M): q=r[k]; i=np.where(~np.isnan(q))[0]; r[k]=np.interp(np.arange(len(q)),i,q[i])
r=median_filter(np.r_[r[-3:],r,r[:3]],(3,3))[3:-3]; r=gaussian_filter(r,(1.7,2.6),mode=('wrap','nearest'))
# at the sides it stands out no further than this at each height, or her whole hand goes into it at every step; in front and behind it stays as wide as it was (only asked for with the word `narrow`)
most=np.interp(ys,[.72,.80,.86,.92,.98,1.03,1.06],[.232,.222,.211,.200,.189,.180,9])
def in_(th): far=np.array([[r[sn_*np.sin(th)>.96,j].max()/(most[j]-sn_*cx[j]) for j in range(len(ys))] for sn_ in(1,-1)]); less=1-g1(np.maximum(0,1-1/far),4,axis=1); return lambda a_,y: 1-abs(np.sin(a_))**1.5*(1-np.where(np.sin(a_)>0,np.interp(-y,-ys,less[0]),np.interp(-y,-ys,less[1])))
closer=in_(th) if 'narrow' in sys.argv else lambda a_,y: np.ones(np.broadcast(a_,y).shape); r=r*np.array([closer(t,ys) for t in th])
R=64; N=300; tt=np.linspace(0,1,R); a=np.arange(N)/N*M; V=[]
def at(a_,y,back=0.): j=np.interp(-y,-ys,np.arange(len(ys))); q=map_coordinates(np.r_[r[-2:],r,r[:2]],[a_+1.5,j],order=1)-back; t=a_/M*2*np.pi; return np.c_[np.interp(-y,-ys,cx)+np.sin(t)*q,y,np.interp(-y,-ys,cz)+np.cos(t)*q]
h=np.interp((a-.5)%M,np.arange(M),hem,period=M); rows=[at(a,top-(top-h)*t) for t in tt]; h2=h.mean()+(h-h.mean())*.3   # (its hem was up to 7 cm higher on the one side than on the other)
for q,t in zip(rows,tt): q[:,1]=top-(top-h2)*t
X=P.copy(); w=closer(np.arctan2(P[:,0]-np.interp(-P[:,1],-ys,cx),P[:,2]-np.interp(-P[:,1],-ys,cz)),P[:,1]); c_=np.c_[np.interp(-P[:,1],-ys,cx),np.interp(-P[:,1],-ys,cz)]; X[:,[0,2]]=c_+(P[:,[0,2]]-c_)*w[:,None]; b=np.arctan2(P[:,0]-np.interp(-P[:,1],-ys,cx),P[:,2]-np.interp(-P[:,1],-ys,cz))/(2*np.pi)%1*N; X[:,1]=top-(top-P[:,1])*np.interp(b,np.arange(N),(top-h2)/(top-h),period=N)
i=np.arange(N); j=(i+1)%N; A=np.concatenate(rows); F1=np.concatenate([np.r_[np.c_[k*N+i,(k+1)*N+j,(k+1)*N+i],np.c_[k*N+i,k*N+j,(k+1)*N+j]] for k in range(R-1)]); W=vnorm(A,F1).reshape(R,N,3); A=A.reshape(R,N,3); W*=np.sign((W*np.c_[np.sin(a/M*2*np.pi),0*a,np.cos(a/M*2*np.pi)]).sum(2).mean())
def behind(t,b): f=t*(R-1); k=int(f); u=f-k; k1=min(k+1,R-1); return A[k]*(1-u)+A[k1]*u-(W[k]*(1-u)+W[k1]*u)*b
low=[behind(1-t,b) for t,b in((.002,.0018),(.02,.0028),(.045,.0032))]; up=[behind(t,b) for t,b in((.002,.0018),(.03,.0026),(.06,.0028))]
G_=[*up[::-1],*rows,*low]; V=np.concatenate(G_); K=len(G_); i=np.arange(N); j=(i+1)%N; F_=np.concatenate([np.r_[np.c_[k*N+i,(k+1)*N+i,(k+1)*N+j],np.c_[k*N+i,(k+1)*N+j,k*N+j]] for k in range(K-1)]); side=np.concatenate([np.full(2*N,(k>=len(up)) and (k<len(up)+R-1)) for k in range(K-1)])
n=fnorm(V,F_); c=V[F_].mean(1); out_=(n[side]*np.c_[c[side][:,0],0*c[side][:,0],c[side][:,2]-.02]).sum(1).mean(); print('faces out',out_>0); F_=F_ if out_>0 else F_[:,::-1]
np.savez('sheet.npz',P=V,T=F_,side=side,fine=X); print(len(F_)); write('sh.glb',[dict(P=V,T=F_[side],C=(.5,.5,.5)),dict(P=V,T=F_[~side],C=(.8,.2,.2))])
