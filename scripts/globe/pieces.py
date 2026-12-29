# pieces.py i n : the world at 32768 x 16384 in 128 pieces of 2048, land only; three dates, the clearest of them -> big/<x>-<y>.npy (sqrt reflectance r,g,b)
import sys,os,numpy as np,rasterio,warnings,time,cv2
from rasterio.vrt import WarpedVRT
from rasterio.transform import from_origin
from concurrent.futures import ThreadPoolExecutor
warnings.filterwarnings('ignore'); os.makedirs('big',exist_ok=True)
me,many=int(sys.argv[1]),int(sys.argv[2]); S=360/32768; bands='CDEFGHJKLMNPQRSTUVWX'; dates=None; NORTH=['7/10','7/30','8/29']; SOUTH=['4/21','7/20','8/9','9/8']
wet=np.fromfile('tex/world.rgba',np.uint8).reshape(4096,8192,4)[...,3]
todo=[(x,y) for y in range(8) for x in range(16) if (wet[y*512:y*512+512,x*512:x*512+512]<128).mean()>.0005 and y<7]
todo.sort(key=lambda t:(abs(t[1]-1.4),abs(t[0]-8)))
def one(j):
    out,x0,y1,tile,w,s,e,n,d,b,di,bi=j; W=H=2048
    c0=max(0,int((w-x0)/S)); c1=min(W,int(np.ceil((e-x0)/S))); r0=max(0,int((y1-n)/S)); r1=min(H,int(np.ceil((y1-s)/S)))
    if c1<=c0 or r1<=r0: return
    u=f'/vsicurl/https://sentinel-s2-l2a-mosaic-120.s3.eu-central-1.amazonaws.com/2019/{d}/{tile}/{b}.tif'
    for t in range(3):
        try:
            with rasterio.open(u,**({'OVERVIEW_LEVEL':1} if t<2 else {})) as f, WarpedVRT(f,crs='EPSG:4326',transform=from_origin(x0+c0*S,y1-r0*S,S,S),width=c1-c0,height=r1-r0,resampling=rasterio.enums.Resampling.bilinear,src_nodata=0,nodata=0) as v: a=v.read(1).astype(np.float32)
            break
        except Exception as x:
            if '404' in str(x) or 'not exist' in str(x) or 'not recognized' in str(x): return
            if t==2: print(tile,d,b,str(x)[:90],flush=True); return
    q=np.where(a>0,np.clip(np.sqrt(a/10000)*255,1,255),0).astype(np.uint8); o=out[di,r0:r1,c0:c1,bi]; np.maximum(o,q,out=o)
with rasterio.Env(GDAL_CACHEMAX=256), ThreadPoolExecutor(24) as p:
    for k,(x,y) in enumerate(todo):
        if k%many!=me or os.path.exists(f'big/{x}-{y}.npy'): continue
        dates=NORTH if y<3 else SOUTH; t=time.time(); x0=-180+x*22.5; y1=90-y*22.5; x1=x0+22.5; y0=y1-22.5; out=np.zeros((len(dates),2048,2048,3),np.uint8); jobs=[]
        for z in range(1,61):
            for i,b in enumerate(bands):
                a=-180+(z-1)*6; s=-80+8*i; n=s+(12 if b=='X' else 8); w,e=a-.9,a+6.9
                if b in 'VWX': w-=3; e+=3
                if e<=x0 or w>=x1 or n<=y0 or s>=y1: continue
                jobs+=[(out,x0,y1,f'{z:02d}{b}',max(w,x0),max(s-.4,y0),min(e,x1),min(n+.4,y1),d,c,di,bi) for di,d in enumerate(dates) for bi,c in enumerate(('B04','B03','B02'))]
        list(p.map(one,jobs)); br=np.where(out[...,2]>0,out[...,2],255); o=np.argsort(br,0); have=(out[...,2]>0).sum(0); pick=np.where(have>=3,1,0)
        res=np.take_along_axis(out,np.take_along_axis(o,pick[None],0)[...,None],0)[0]; np.save(f'big/{x}-{y}.npy',res); print(k,len(todo),x,y,round((res[...,2]>0).mean(),2),round(time.time()-t),'s',flush=True)
