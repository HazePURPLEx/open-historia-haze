# heights.py name lon0 lat0 lon1 lat1 step zoom -> data/name-h.npy float32 metres (sea floor below 0)
import sys,io,numpy as np,cv2,urllib.request,math
from PIL import Image
from concurrent.futures import ThreadPoolExecutor
name=sys.argv[1]; x0,y0,x1,y1,step=map(float,sys.argv[2:7]); z=int(sys.argv[7]); N=2**z
def my(lat): lat=np.clip(lat,-85.05,85.05); return (1-np.arcsinh(np.tan(np.radians(lat)))/np.pi)/2*N
a,b=int((x0+180)/360*N),min(N-1,int((x1+180)/360*N)); c,d=max(0,int(my(y1))),min(N-1,int(my(y0)))
S=np.zeros(((d-c+1)*256,(b-a+1)*256),np.float32)
def one(t):
    x,y=t
    for k in range(4):
        try: r=urllib.request.urlopen(f'https://elevation-tiles-prod.s3.amazonaws.com/terrarium/{z}/{x}/{y}.png',timeout=30).read(); break
        except Exception as e:
            if k==3: print(t,e); return
    i=np.asarray(Image.open(io.BytesIO(r)).convert('RGB')).astype(np.float32); S[(y-c)*256:(y-c+1)*256,(x-a)*256:(x-a+1)*256]=i[...,0]*256+i[...,1]+i[...,2]/256-32768
ts=[(x,y) for x in range(a,b+1) for y in range(c,d+1)]; print(len(ts),'tiles')
with ThreadPoolExecutor(32) as p: list(p.map(one,ts))
W=round((x1-x0)/step); H=round((y1-y0)/step); lon=x0+(np.arange(W)+.5)*step; lat=y1-(np.arange(H)+.5)*step
px=((lon+180)/360*N-a)*256-.5; py=(my(lat)-c)*256-.5
k=max(1,(step/360*N*256)); 
if k>1.5: S=cv2.GaussianBlur(S,(0,0),k/2.5)
mx=np.tile(px.astype(np.float32),(H,1)); mY=np.tile(py.astype(np.float32)[:,None],(1,W))
o=np.zeros((H,W),np.float32)
for r in range(0,H,2000): o[r:r+2000]=cv2.remap(S,mx[r:r+2000],mY[r:r+2000],cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE) if max(S.shape)<32767 else 0
np.save(f'data/{name}-h.npy',o); print(name,o.shape,o.min(),o.max())
