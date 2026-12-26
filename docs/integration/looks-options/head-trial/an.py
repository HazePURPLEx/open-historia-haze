import numpy as np, scipy.sparse as sp
from scipy.sparse.csgraph import connected_components
from scipy.spatial import cKDTree
from PIL import Image,ImageDraw
m=np.load("/tmp/meshy/m.npz"); P,I,N,U=m["P"],m["I"],m["N"],m["U"]
key=np.unique(np.round(P,5),axis=0,return_inverse=True)[1].ravel(); J=key[I]; n=key.max()+1; Q=np.zeros((n,3)); Q[key]=P; NN=np.zeros((n,3)); np.add.at(NN,key,N); NN/=np.linalg.norm(NN,axis=1,keepdims=True)+1e-9
g=sp.coo_matrix((np.ones(len(J)*3),(np.r_[J[:,0],J[:,1],J[:,2]],np.r_[J[:,1],J[:,2],J[:,0]])),shape=(n,n)); c,l=connected_components(g,False); cnt=np.bincount(l)
for i in np.argsort(-cnt)[:12]: q=Q[l==i]; print(cnt[i],q.min(0).round(3),q.max(0).round(3))
T=Image.open("/tmp/meshy/t1").convert("RGB"); tex=np.asarray(T); uv=(np.c_[U[:,0]%1,U[:,1]%1]*4095).astype(int); col=np.zeros((n,3)); col[key]=tex[uv[:,1],uv[:,0]]
np.savez("weld.npz",Q=Q,J=J,NN=NN,col=col,l=l,key=key)
def view(ax,s,name,flip=1):   # simple painter: dots
    h=Q[:,1]>1.36; q=Q[h];k=col[h]; z=q[:,2] if ax=="f" else -q[:,0]*flip if ax=="l" else q[:,0]; nz=NN[h][:,2] if ax=="f" else -NN[h][:,0]
    o=np.argsort(z); im=Image.new("RGB",(700,760)); d=ImageDraw.Draw(im); u=q[:,0] if ax=="f" else q[:,2]
    for i in o:
        if nz[i]>-.1: x=350+u[i]*2100; y=740-(q[i,1]-1.36)*2150; d.ellipse((x-3.2,y-3.2,x+3.2,y+3.2),fill=tuple(int(v) for v in k[i]))
    for y in np.arange(1.38,1.69,.02): yy=740-(y-1.36)*2150; d.line((0,yy,12,yy),fill=(255,255,0)); d.text((14,yy-6),f"{y:.2f}",fill=(255,255,0))
    for x in np.arange(-.16,.161,.02): xx=350+x*2100; d.line((xx,748,xx,760),fill=(255,255,0))
    im.save(name)
view("f",1,"vf.png"); view("l",1,"vl.png"); a=Image.new("RGB",(1400,760)); a.paste(Image.open("vf.png"),(0,0)); a.paste(Image.open("vl.png"),(700,0)); a.save("v.png")
