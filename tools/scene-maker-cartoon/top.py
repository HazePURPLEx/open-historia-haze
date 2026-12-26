"""a plain high-necked sleeveless top: the skin of the body itself, a little further out"""
import numpy as np
s=np.load('skin.npz'); X,N,T=s['X'],s['N'],s['T']; R=s['rest']; ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
x,y,z=np.abs(R[:,0]),R[:,1],R[:,2]
# kept: under the collar's edge, inside the arm holes
collar=1352+np.interp(z,[-40,40,90],[10,2,-4]); arm=np.interp(y,[1180,1230,1290,1340,1375],[134,122,112,108,104]); m=np.minimum(collar-y,(arm-x)*1.0); keep=m>-7
f=keep[T].all(1); T2=T[f]; u=np.unique(T2); ix=np.full(len(X),-1); ix[u]=np.arange(len(u)); off=2.4*ss(-.5,2.2,m[u])+.9+.9*ss(4.6,3.6,m[u])*ss(-.5,.6,m[u]); P=X[u]+N[u]*off[:,None]; np.savez('top.npz',pos=P*1e-3,nor=N[u],idx=ix[T2],edge=m[u]); print('top',len(u))
