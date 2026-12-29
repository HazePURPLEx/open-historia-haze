# earth_out.py world | <n> <many> : the globe's own files. World 8192x4096 (rgb square root of light, a = water), pieces of 1024 (1.2 km a point).
import sys,os,glob,numpy as np,cv2
from PIL import Image
sys.argv_=sys.argv[1:]; a=sys.argv_
OUT='/home/user/open-historia-haze/public/earth/globe'; os.makedirs(OUT+'/ground',exist_ok=True)
W,H=8192,4096
base=np.fromfile('tex/world.rgba',np.uint8).reshape(H,W,4)
def whole(b):  # land no picture had: snow in the far north and south, and on small islands the green and brown of others like them
    bad=(b[...,3]<200)&(b[...,:3].max(2)<24); lat=np.abs(90-(np.arange(H)+.5)/H*180)[:,None]*np.ones((1,W)); b=b.copy()
    b[bad&(lat>=70)]=np.array([225,229,236,0],np.uint8); m=bad&(lat<70); a=b[...,3][m]; b[m]=np.array([88,92,66,0],np.uint8); b[...,3][m]=a; return b
base=whole(base)
def shade():  # hills lit from the north-west, as maps have it: 1 on the flat
    if os.path.exists('tex/world.shade.npy'): return np.load('tex/world.shade.npy')
    h=np.fromfile('tex/world.h16',np.int16).reshape(H,W).astype(np.float32); h=np.maximum(h,0)
    lat=(90-(np.arange(H)+.5)/H*180); px=np.maximum(np.cos(np.radians(lat)),.12)[:,None]*4891.97
    he=np.hstack([h[:,-1:],h,h[:,:1]]); east=(he[:,2:]-he[:,:-2])/2/px; north=-np.gradient(h,axis=0)/4891.97
    z=9.; nx,ny=-east*z,-north*z; L=np.array([-.55,.55,.63]); s=(nx*L[0]+ny*L[1]+L[2])/np.sqrt(nx*nx+ny*ny+1)/L[2]
    s=np.clip(s,.35,1.6).astype(np.float32); np.save('tex/world.shade.npy',s); return s
sh=shade()
if a[0]=='world':
    c=base[...,:3].astype(np.float32)/255; wet=base[...,3:4].astype(np.float32)/255
    k=1+(sh[...,None]-1)*(1-wet)*.8; c=c*np.sqrt(np.clip(k,.3,1.7))
    # the ice of the far north, with a ragged edge
    rng=np.random.default_rng(4); n=np.zeros((H,W),np.float32)
    for g in (16,32,64,128,256): t=rng.random((g//2+1,g),np.float32); t=np.hstack([t,t[:,:1]]); n+=cv2.resize(t,(W,H),interpolation=cv2.INTER_CUBIC)/g*16
    n=(n-n.mean())/n.std(); lat=(90-(np.arange(H)+.5)/H*180)[:,None]; ice=np.clip((lat+n*1.6-79)/2.5,0,1); ice=(ice*ice*(3-2*ice))[...,None]*wet
    c=c*(1-ice)+np.array([.86,.89,.92],np.float32)*ice*(.94+.03*np.clip(n,-2,2)[...,None]); wet=wet*(1-ice)
    out=np.dstack([np.clip(c*255,0,255),wet*255]).astype(np.uint8)
    Image.fromarray(out[...,:3]).save(OUT+'/world.webp',quality=90,method=6); Image.fromarray(cv2.resize(out[...,3],(4096,2048),interpolation=cv2.INTER_AREA)).save('/tmp/water.png')
    cl=np.fromfile('tex/clouds.rg',np.uint8).reshape(H,W,2)[...,0]; tw=np.fromfile('tex/towns.r',np.uint8).reshape(2048,4096)
    m=np.dstack([cv2.resize(cl,(4096,2048),interpolation=cv2.INTER_AREA)]*3); 
    # one picture above the other two: clouds, water, the towns' lights
    Image.fromarray(np.vstack([m[...,0],cv2.resize(out[...,3],(4096,2048),interpolation=cv2.INTER_AREA),tw])).save(OUT+'/sky-water-lights.webp',quality=70,method=6)
else:
    sys.argv=['x']; src=open('textures.py').read().split('for n in sys.argv')[0]; exec(src)
    me,many=int(a[0]),int(a[1])
    for f in sorted(glob.glob('big/*.npy'))[me::many]:
        x,y=map(int,os.path.basename(f)[:-4].split('-'))
        box=(-180+x*22.5,90-(y+1)*22.5,-180+(x+1)*22.5,90-y*22.5)
        c=np.load(f).astype(np.float32)/255; N=2048; k=N//512
        la=mask(land,box,N,N).astype(np.float32)/255; lk=mask(lakes,box,N,N).astype(np.float32)/255; wet=1-la*(1-lk)
        # the base under it, from a little past its edges
        P=4; bx,by=x*512,y*512; xs=np.arange(bx-P,bx+512+P)%W; ys=np.clip(np.arange(by-P,by+512+P),0,H-1)
        up=lambda t: cv2.resize(t,None,fx=k,fy=k,interpolation=cv2.INTER_CUBIC)[P*k:-P*k,P*k:-P*k]
        b=base[np.ix_(ys,xs)].astype(np.float32)/255; bw=b[...,3]
        # sea and land each spread over the other, so that neither bleeds at a coast
        def fill(rgb,ok):
            o=rgb.copy(); w=ok.copy()
            for s in (1.5,4,12): 
                t=cv2.GaussianBlur(rgb*ok[...,None],(0,0),s); q=cv2.GaussianBlur(ok,(0,0),s); m=(w<.05)&(q>.004); o[m]=(t/(q[...,None]+1e-6))[m]; w[m]=1
            return o
        sea=up(fill(b[...,:3],(bw>.9).astype(np.float32))); ground=up(fill(b[...,:3],(bw<.1).astype(np.float32)))
        have=(c.max(2)>.02).astype(np.float32); have=cv2.erode(have,np.ones((3,3))); t=cv2.GaussianBlur(have,(0,0),4); have=np.clip((t-.55)/.4,0,1)*have
        g=ground*(1-have[...,None])+c*have[...,None]
        g=g*np.sqrt(np.clip(1+(up(sh[np.ix_(ys,xs)])-1)*.7,.3,1.7))[...,None]
        o=g*(1-wet[...,None])+sea*wet[...,None]; o=np.clip(o*255,0,255).astype(np.uint8)
        for i in (0,1):
            for j in (0,1):
                p=(slice(j*1024,j*1024+1024),slice(i*1024,i*1024+1024))
                if la[p].mean()<.002: continue
                Image.fromarray(o[p]).save(f'{OUT}/ground/{x*2+i}-{y*2+j}.webp',quality=88,method=4)
        print(x,y,flush=True)
