import json, math, numpy as np
from PIL import Image, ImageDraw
c=json.load(open('tex/city.json')); N=8192
near=np.fromfile('tex/ground-near.r',np.uint8).reshape(N,N); far=np.fromfile('tex/ground-far.r',np.uint8).reshape(N,N)
NX,NZ,NS=-1700,-1700,3400/N; FX,FZ,FS=-5200,-4300,8600/N
im=Image.new('L',(N,N)); d=ImageDraw.Draw(im)
for r in c['b']:
    if r[1]>4: continue
    f=r[3]; p=[((f[i]-FX)/FS,(f[i+1]-FZ)/FS) for i in range(0,len(f),2)]
    if len(p)>2: d.polygon(p,fill=1)
b=np.asarray(im); print('built',b.mean())
rng=np.random.default_rng(4)
def at(a,x,z):
    i=((x-FX)/FS).astype(int); j=((z-FZ)/FS).astype(int); ok=(i>=0)&(j>=0)&(i<N)&(j<N); return np.where(ok,a[np.clip(j,0,N-1),np.clip(i,0,N-1)],0)
taken=set(); trees=[]
def put(x,z,r,gap=1):
    k=(int(x//(r*gap)),int(z//(r*gap)))
    if k in taken: return
    taken.add(k); trees.append([round(float(x),1),round(float(z),1),round(float(r),1)])
# woods thick, grass here and there, yards a few
n=900000; x=rng.uniform(FX,FX+8600,n); z=rng.uniform(FZ,FZ+8600,n); v=at(far,x,z); q=at(b,x,z); u=rng.random(n)
pick=(q==0)&(((v==110)&(u<.8))|((v==90)&(u<.24))|((v==30)&(u<.05)))
for X,Z in zip(x[pick],z[pick]): put(X,Z,rng.uniform(3.6,7.2),1.4)
wide={'primary':9,'trunk':10,'secondary':8,'tertiary':7,'minor':6}
for row in c['roads']:
    k,pts=row[0],row[1]
    if k not in wide: continue
    for (x0,z0),(x1,z1) in zip(pts,pts[1:]):
        L=math.hypot(x1-x0,z1-z0)
        if L<14: continue
        lucky=(hash((int(x0)//160,int(z0)//160))%10)<6
        if not lucky: continue
        for s in (-1,1):
            for t in np.arange(7,L-5,13):
                X=x0+(x1-x0)*t/L-s*(z1-z0)/L*(wide[k]+1.2); Z=z0+(z1-z0)*t/L+s*(x1-x0)/L*(wide[k]+1.2); a=np.array([X]); e=np.array([Z])
                if at(b,a,e)[0]==0 and at(far,a,e)[0] in (30,35,90): put(X,Z,rng.uniform(3.2,5))
print('trees',len(trees))
from scipy import ndimage
import cv2
def rings(mask,x0,z0,s,least):
    cs,_=cv2.findContours(mask.astype(np.uint8),cv2.RETR_CCOMP,cv2.CHAIN_APPROX_NONE); return [[[x0+(q[0][0]+.5)*s,z0+(q[0][1]+.5)*s] for q in c] for c in cs if len(c)>least]
def thin(p,e):
    p=np.asarray(p); keep=np.zeros(len(p),bool); keep[[0,-1]]=1; st=[(0,len(p)-1)]
    if np.hypot(*(p[0]-p[-1]))<2: m=len(p)//2; keep[m]=1; st=[(0,m),(m,len(p)-1)]
    while st:
        a,z=st.pop()
        if z-a<2: continue
        v=p[z]-p[a]; L=np.hypot(*v) or 1; dd=np.abs(v[0]*(p[a+1:z,1]-p[a,1])-v[1]*(p[a+1:z,0]-p[a,0]))/L; i=dd.argmax()
        if dd[i]>e: keep[a+1+i]=1; st+=[(a,a+1+i),(a+1+i,z)]
    return [[round(float(q[0]),2),round(float(q[1]),2)] for q in p[keep]]
w0=(far==200)[::2,::2]; lab,m=ndimage.label(w0); size=np.bincount(lab.ravel()); ok=size>4500; ok[0]=False; river=ok[lab]
yy,xx=np.mgrid[0:N//2,0:N//2]; X_=FX+xx*FS*2; Z_=FZ+yy*FS*2; river&=~((X_<-600)&(Z_<1100))
river=cv2.morphologyEx(river.astype(np.uint8),cv2.MORPH_CLOSE,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(23,23)))>0; print('river share',river.mean())
banks=[thin(r,1.2) for r in rings(river,FX,FZ,FS*2,60)]
land=~np.isin(near,(20,22,60,200)); land=ndimage.binary_opening(land,iterations=3); lab,m=ndimage.label(land); plots={}
for name,X,Z in [('kean',658,-723),('south',980,560),('strand',330,-250),('soho',-420,-560),('holborn',1050,-900)]:
    i,j=int((X-NX)/NS),int((Z-NZ)/NS); w=lab[max(0,j-60):j+60,max(0,i-60):i+60]; ids=np.bincount(w.ravel()); ids[0]=0
    if not ids.sum(): print(name,'none'); continue
    M=lab==ids.argmax(); js,is_=np.where(M); M2=np.pad(M[js.min():js.max()+1,is_.min():is_.max()+1],4); rs=rings(M2,NX+(is_.min()-4)*NS,NZ+(js.min()-4)*NS,NS,20); r=max(rs,key=len); plots[name]=thin(r,1.0); print(name,round(M.sum()*NS*NS/1e4,2),'ha',len(plots[name]))
json.dump(dict(trees=trees,banks=banks,plots=plots),open('tex/more.json','w')); print(len(banks),sum(map(len,banks)))
