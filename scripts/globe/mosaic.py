# mosaic.py name lon0 lat0 lon1 lat1 step dates  -> data/name.npy uint8 (r,g,b,nir) by square root of reflectance, 0 = nothing there
import sys,numpy as np,rasterio,warnings
from rasterio.vrt import WarpedVRT
from rasterio.transform import from_origin
from rasterio.windows import from_bounds
from concurrent.futures import ThreadPoolExecutor
warnings.filterwarnings('ignore')
name,x0,y0,x1,y1,step=sys.argv[1],*map(float,sys.argv[2:7]); dates=sys.argv[7].split(',')
W=round((x1-x0)/step); H=round((y1-y0)/step); T=from_origin(x0,y1,step,step)
bands='CDEFGHJKLMNPQRSTUVWX'; jobs=[]
for z in range(1,61):
    for i,b in enumerate(bands):
        a=-180+(z-1)*6; s=-80+8*i; n=s+(12 if b=='X' else 8); w,e=a,a+6
        if b=='V' and z==32: w=3
        if b in 'VWX': w-=3; e+=3
        w-=.9;e+=.9
        if e<=x0 or w>=x1 or n<=y0 or s>=y1: continue
        jobs.append((f'{z:02d}{b}',max(w,x0),max(s-.4,y0),min(e,x1),min(n+.4,y1)))
out=np.zeros((len(dates),H,W,4),np.uint8) if H*W<6e7 else None
def one(j):
    (tile,w,s,e,n),d,b,di,bi=j
    u=f'/vsicurl/https://sentinel-s2-l2a-mosaic-120.s3.eu-central-1.amazonaws.com/2019/{d}/{tile}/{b}.tif'
    c0=int(np.floor((w-x0)/step)); c1=int(np.ceil((e-x0)/step)); r0=int(np.floor((y1-n)/step)); r1=int(np.ceil((y1-s)/step)); c0=max(c0,0);r0=max(r0,0);c1=min(c1,W);r1=min(r1,H)
    if c1<=c0 or r1<=r0: return
    for t in range(4):
        try:
            with rasterio.open(u,**({'OVERVIEW_LEVEL':3-t} if t<3 else {})) as f, WarpedVRT(f,crs='EPSG:4326',transform=from_origin(x0+c0*step,y1-r0*step,step,step),width=c1-c0,height=r1-r0,resampling=rasterio.enums.Resampling.average if step>.0015 else rasterio.enums.Resampling.bilinear,src_nodata=0,nodata=0) as v: a=v.read(1)
            break
        except Exception as x:
            if '404' in str(x) or 'not exist' in str(x) or 'not recognized' in str(x): return
            if t==3: print(tile,d,b,str(x)[:90],flush=True); return
    q=np.where(a>0,np.clip(np.sqrt(a/10000)*255,1,255),0).astype(np.uint8); o=out[di,r0:r1,c0:c1,bi]; np.maximum(o,q,out=o)
all_=[(j,d,b,di,bi) for j in jobs for di,d in enumerate(dates) for bi,b in enumerate(('B04','B03','B02','B08'))]
print(len(jobs),'tiles',len(all_),'reads',W,H,flush=True)
with rasterio.Env(GDAL_CACHEMAX=512):
    with ThreadPoolExecutor(48) as p: list(p.map(one,all_))
if len(dates)>1:
    f=out.astype(np.uint8); br=np.where(f[...,2]>0,f[...,2],255); k=np.argsort(br,0)  # by blue: clouds are bright
    have=(f[...,2]>0).sum(0); pick=np.where(have>=3,1,0); idx=np.take_along_axis(k,pick[None],0); res=np.take_along_axis(f,idx[...,None],0)[0]
else: res=out[0]
np.save(f'data/{name}.npy',res); print(name,res.shape,(res[...,2]>0).mean())
from PIL import Image
Image.fromarray(res[...,:3]).resize((1600,round(1600*H/W))).save(f'data/{name}.jpg')
