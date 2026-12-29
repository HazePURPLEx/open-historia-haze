import os,sys; _h=os.path.dirname(os.path.abspath(__file__)); sys.path[:0]=[_h,os.path.dirname(_h)]
import os; os.environ.setdefault('CLOTHES_CACHE','/tmp/cl')
from glb import *; from wglb import write; from body import *
B=body('her'); 
for b,h,t in zip(B.BONES,B.heads,B.tails):
    pass
print('height',B.height,B.V.min(0),B.V.max(0),'bust',B.bust.round(3))
j,ms,im=read(sys.argv[1]); P,N,U,I=ms[0]
from scipy.sparse import coo_matrix; from scipy.sparse.csgraph import connected_components
u,inv=np.unique(np.round(P,6),axis=0,return_inverse=True); T=inv.ravel()[I]; e=np.r_[T[:,:2],T[:,1:]]; l=connected_components(coo_matrix((np.ones(len(e)),(e[:,0],e[:,1])),shape=(len(u),)*2),False)[1]; lt=l[T[:,0]]
top=lt==l[np.argmax(u[:,1])]
np.savez('raw.npz',P=u,T=T,U=U,I=I,top=top)
for k,(a,b) in enumerate(im): open(f'im{k}.jpg','wb').write(b)
# widths by height
for nm,m in(('top',top),('jeans',~top)):
    v=u[np.unique(T[m])]
    for y in np.linspace(v[:,1].min(),v[:,1].max(),13)[1:-1]:
        s=v[abs(v[:,1]-y)<.006]; c=s[abs(s[:,0])<.26]; len(c) and print(nm,round(y,3),'x',c[:,0].min().round(3),c[:,0].max().round(3),'z',c[:,2].min().round(3),c[:,2].max().round(3))
V=B.allV
for y in np.arange(.05,1.5,.075):
    s=V[abs(V[:,1]-y)<.006]; c=s[abs(s[:,0])<.21]; print('body',round(y,3),'x',c[:,0].min().round(3),c[:,0].max().round(3),'z',c[:,2].min().round(3),c[:,2].max().round(3))
write('body.glb',[dict(P=B.allV,T=B.allT,C=(.7,.7,.72))])
