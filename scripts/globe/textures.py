# textures.py name... : what the page reads. data/<n>.npy (sqrt reflectance r,g,b,nir) + <n>-h.npy -> tex/<n>.webp? raw files: <n>.rgba (rgb sqrt-linear, a = water), <n>.h (int16 metres)
import sys,json,numpy as np,cv2,os,zipfile,io,struct
os.makedirs('tex',exist_ok=True)
BOX=dict(world=(-180,-90,180,90),europe=(-14,34,34,64),britain=(-4,49.5,4,53.2),alps=(4,43,14,48.4),london10=(-0.55,51.28,0.32,51.70))
import shapely, shapely.geometry as sg
def shp(z):  # polygons of a shapefile, as rings
    f=zipfile.ZipFile(z); n=[x for x in f.namelist() if x.endswith('.shp')][0]; b=f.read(n); at=100; out=[]
    while at<len(b):
        L=struct.unpack('>i',b[at+4:at+8])[0]*2; r=b[at+8:at+8+L]; at+=8+L
        if struct.unpack('<i',r[:4])[0]!=5: continue
        np_,nt=struct.unpack('<2i',r[36:44]); ps=list(struct.unpack(f'<{np_}i',r[44:44+4*np_]))+[nt]; pts=np.frombuffer(r[44+4*np_:44+4*np_+16*nt],'<f8').reshape(-1,2)
        out.append([pts[ps[i]:ps[i+1]] for i in range(np_)])
    return out
def mask(polys,box,W,H,ss=2):
    m=np.zeros((H*ss,W*ss),np.uint8); sx=W*ss/(box[2]-box[0]); sy=H*ss/(box[3]-box[1])
    for rings in polys:
        q=[np.stack([(r[:,0]-box[0])*sx,(box[3]-r[:,1])*sy],1) for r in rings]
        a=np.concatenate(q); 
        if a[:,0].max()<0 or a[:,1].max()<0 or a[:,0].min()>W*ss or a[:,1].min()>H*ss: continue
        t=np.zeros_like(m) if False else m
        cv2.fillPoly(t,[np.round(r*16).astype(np.int32) for r in q],255,cv2.LINE_8,4)
    return cv2.resize(m,(W,H),interpolation=cv2.INTER_AREA)
land=shp('data/ne_10m_land.zip'); lakes=shp('data/ne_10m_lakes.zip'); ice=shp('data/ne_10m_glaciated_areas.zip')
lin=lambda h:np.array([int(h[i:i+2],16) for i in (1,3,5)],np.float32)/255
for n in sys.argv[1:]:
    c=np.load(f'data/{n}.npy').astype(np.float32)/255; H,W=c.shape[:2]; box=BOX[n]
    h=np.load(f'data/{n}-h.npy') if os.path.exists(f'data/{n}-h.npy') else np.zeros((H,W),np.float32)
    have=c[...,2]>0; rgb=c[...,:3].copy(); 
    if n in('world','europe'):
        la=mask(land,box,W,H).astype(np.float32)/255; lk=mask(lakes,box,W,H).astype(np.float32)/255; wet=1-la*(1-lk); inland=lk*la
    else:
        g,ni=c[...,1]**2,c[...,3]**2; nd=(g-ni)/(g+ni+1e-4); wet=np.clip((nd-0.02)/.12,0,1)*np.clip((.11-ni)/.04,0,1); wet=cv2.GaussianBlur(cv2.medianBlur((wet*255).astype(np.uint8),3 if n=='london10' else 5),(0,0),.7).astype(np.float32)/255; wet[~have]=1; inland=wet*(h>1.5)
    # holes on land: from nearest colours
    hole=(~have)&(wet<.5)
    if n=='world':
        gl=mask(ice,box,W,H).astype(np.float32)/255; lat=(90-(np.arange(H)+.5)/H*180)[:,None]
        gl=np.maximum(gl,((lat<-61)*(la)).astype(np.float32)); white=np.array([.93,.95,.97],np.float32); k=(gl*(~have)|0 if False else gl)[...,None]; rgb=np.where((~have)[...,None],rgb*(1-k)+white*k,rgb); hole&=gl<.5
    if hole.any():
        ok=((have)&(wet<.5)).astype(np.float32); acc=np.zeros_like(rgb); w=np.zeros((H,W),np.float32)
        for s in (4,16,64):
            b=cv2.GaussianBlur(cv2.resize(rgb*ok[...,None],(W//4,H//4),interpolation=cv2.INTER_AREA),(0,0),s/4); bw=cv2.GaussianBlur(cv2.resize(ok,(W//4,H//4),interpolation=cv2.INTER_AREA),(0,0),s/4)
            b=cv2.resize(b/(bw[...,None]+1e-6),(W,H)); bw=cv2.resize(bw,(W,H)); t=(w<=0)&(bw>.02); acc[t]=b[t]; w[t]=1
        rgb[hole]=acc[hole]; print(n,'holes',hole.mean())
    # the sea by its depth; near the shore greener
    if n!='london10':
        d=np.clip(-cv2.GaussianBlur(h,(0,0),1.5),0,None); s1=np.exp(-d/14)[...,None]; s2=np.exp(-d/90)[...,None]; s3=np.exp(-d/1800)[...,None]
        deep=np.array([.004,.014,.040],np.float32); mid=np.array([.007,.026,.060],np.float32); sh=np.array([.014,.052,.078],np.float32); sho=np.array([.034,.092,.098],np.float32)
        sea=deep+(mid-deep)*s3+(sh-mid)*s2+(sho-sh)*s1; lake=np.array([.012,.032,.045],np.float32); sea=sea*(1-inland[...,None])+lake*inland[...,None]
        if n in('britain','alps'):
            real=cv2.GaussianBlur(rgb,(0,0),2.5)**2; sea=np.where(have[...,None],sea*.8+np.clip(real-.012,0,1)*np.array([.35,.42,.38])*.6,sea)
        rgb=np.sqrt(rgb**2*(1-wet[...,None])+sea*wet[...,None])
    out=np.dstack([np.clip(rgb*255,0,255),wet*255]).astype(np.uint8)
    if n=='london10': out=out[:int(H*(51.70-51.345)/(51.70-51.28))]; box=(box[0],51.345,box[2],51.70); h=h[:out.shape[0]]
    H,W=out.shape[:2]
    hh=cv2.resize(h,(W//2,H//2),interpolation=cv2.INTER_AREA) if n!='world' else h
    out.tofile(f'tex/{n}.rgba'); hh.astype(np.int16).tofile(f'tex/{n}.h16'); json.dump(dict(w=W,h=H,hw=hh.shape[1],hh=hh.shape[0],box=box),open(f'tex/{n}.json','w'))
    p=np.clip((rgb**2*3)**(1/2.2)*255,0,255).astype(np.uint8); cv2.imwrite(f'tex/{n}.jpg',cv2.resize(p[...,::-1],(1600,round(1600*p.shape[0]/p.shape[1])),interpolation=cv2.INTER_AREA)); print(n,W,H,flush=True)
