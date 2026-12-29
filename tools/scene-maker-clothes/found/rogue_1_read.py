"""rogue_1_read.py model.glb, in an empty folder: the model and its pictures, welded, each piece known"""
import os,sys; _h=os.path.dirname(os.path.abspath(__file__)); sys.path[:0]=[_h,os.path.dirname(_h)]
from glb import *; from scipy.sparse import coo_matrix; from scipy.sparse.csgraph import connected_components
j,ms,im=read(sys.argv[1]); P,N,U,I=ms[0]; u,inv=np.unique(np.round(P,6),axis=0,return_inverse=True); T=inv.ravel()[I]; e=np.r_[T[:,:2],T[:,1:]]; l=connected_components(coo_matrix((np.ones(len(e)),(e[:,0],e[:,1])),shape=(len(u),)*2),False)[1]
np.savez('raw.npz',P=u,T=T,U=U,I=I,part=l[T[:,0]])
for k,(a,b) in enumerate(im): q=Image.open(io.BytesIO(b)).convert('RGB'); q=q if q.size[0]<=4096 else q.resize((4096,4096),Image.LANCZOS); q.save(f'im{k}.jpg',quality=96)
q=Image.open('im0.jpg').resize((2048,2048)); q.save('small.jpg',quality=92)
