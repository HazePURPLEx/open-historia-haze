# slopes (r,g: east and north slope, b: how open it lies, a: height), the countries' colours, and clouds
import numpy as np,cv2,json,sys
def slopes(n):
    j=json.load(open(f'tex/{n}.json')); W,H,box=j['hw'],j['hh'],j['box']; h=np.fromfile(f'tex/{n}.h16',np.int16).reshape(H,W).astype(np.float32); h=np.maximum(h,0)
    lat=np.radians(box[3]-(np.arange(H)+.5)/H*(box[3]-box[1])); my=(box[3]-box[1])/H*111320; mx=(box[2]-box[0])/W*111320*np.maximum(.08,np.cos(lat))[:,None]
    if n!='world': h=cv2.GaussianBlur(h,(0,0),.8)
    dx=(np.roll(h,-1,1)-np.roll(h,1,1))/(2*mx); dy=(np.roll(h,1,0)-np.roll(h,-1,0))/(2*my); dy[0]=dy[-1]=0
    if n!='world': dx[:,0]=dx[:,-1]=0
    e=lambda s:np.clip(127.5+127*np.sign(s)*np.sqrt(np.minimum(1,np.abs(s)/1.2)),0,255)
    k=6 if n=='world' else 10; o=h-cv2.GaussianBlur(h,(0,0),k); open_=np.clip(.5+o/(k*my*.12),0,1)
    out=np.dstack([e(dx),e(dy),open_*255,np.sqrt(np.clip(h/9000,0,1))*255]).astype(np.uint8); out.tofile(f'tex/{n}.slope'); print(n,W,H,flush=True)
def tint():
    W,H=8192,4096; d=json.load(open('tex/countries.json')); img=np.zeros((H,W,3),np.uint8); idm=np.zeros((H,W),np.int32)
    for i,c in enumerate(d['countries']):
        q=[np.array(r).reshape(-1,2) for r in c['rings']]; q=[np.round(np.stack([(r[:,0]+180)/360*W,(90-r[:,1])/180*H],1)*16).astype(np.int32) for r in q if len(r)>2]
        if q:
            cv2.fillPoly(idm,q,i+1,cv2.LINE_8,4)
            w=[r-np.array([W*16,0]) for r in q if r[:,0].max()>W*16]
            if w: cv2.fillPoly(idm,[r.astype(np.int32) for r in w],i+1,cv2.LINE_8,4)
    pal=np.array([[0,0,0]]+[[int(c['colour'][k:k+2],16) for k in (1,3,5)] for c in d['countries']],np.uint8); img=pal[idm]
    e=np.ones((H,W),np.uint8); e[:,1:][idm[:,1:]!=idm[:,:-1]]=0; e[1:][idm[1:]!=idm[:-1]]=0; dist=cv2.distanceTransform(e,cv2.DIST_L2,5); g=np.exp(-dist/5.5); fill=(idm>0)
    img=cv2.GaussianBlur(img,(0,0),.6); a=np.where(fill,90+165*g,0); np.dstack([img,a]).astype(np.uint8).tofile('tex/tint.rgba'); print('tint')
def clouds():
    W,H=8192,4096; r=np.random.default_rng(11)
    def noise(n,seed,oct=6,gain=.55):
        q=np.random.default_rng(seed); o=np.zeros((H,W),np.float32); a=1;t=0
        for k in range(oct):
            nx=n*2**k; ny=max(2,nx//2)
            if nx>W: break
            c=q.random((ny+1,nx)).astype(np.float32); c=np.concatenate([c[:,-2:],c,c[:,:2]],1); s=cv2.resize(c,(int(W*(nx+4)/nx),H),interpolation=cv2.INTER_CUBIC); x=int(W*2/nx); o+=a*s[:,x:x+W]; t+=a; a*=gain
        return o/t
    lat=(90-(np.arange(H)+.5)/H*180)[:,None]*np.ones((1,W)); lon=((np.arange(W)+.5)/W*360-180)[None]*np.ones((H,1))
    # the wind: belts, and storms that wind it up
    psi=noise(10,1,3,.5)*60
    X,Y=np.meshgrid(np.arange(W,dtype=np.float32),np.arange(H,dtype=np.float32))
    mx,my=X.copy(),Y.copy(); storms=[(-32,56,13,3.2),(-18,41,7,-1.5),(5,67,8,2.6),(-52,44,11,2.8),(35,58,7,1.8),(-150,48,15,3),(165,45,13,2.8),(-60,-52,14,-3),(20,-50,14,-3),(90,-52,15,-3),(150,-55,13,-3),(-120,-50,15,-3),(-45,18,4,4.5),(135,20,4.5,4.5),(75,-14,4,-4)]
    for lo,la,rad,tw in storms:
        rad*=.62; c=np.cos(np.radians(la)); dx=((mx/W*360-180-lo+540)%360-180)*c; dy=(90-my/H*180)-la; d=np.hypot(dx,dy)/rad; a=tw*np.exp(-d*1.6)*1.9; ca,sa=np.cos(a),np.sin(a); nx=dx*ca-dy*sa; ny=dx*sa+dy*ca; mx=((nx/c+lo+180)/360*W).astype(np.float32); my=((90-(ny+la))/180*H).astype(np.float32)
    gx=cv2.Sobel(psi,cv2.CV_32F,1,0,ksize=5)/20; gy=cv2.Sobel(psi,cv2.CV_32F,0,1,ksize=5)/20; mx+=gy*150; my-=gx*150
    base=noise(20,2,8,.62); fine=noise(70,3,6,.66); pop=noise(420,21,4,.7); band=noise(6,5,4,.5)
    w=lambda a:cv2.remap(np.concatenate([a,a[:,:64]],1),np.mod(mx,W).astype(np.float32),np.clip(my,0,H-1).astype(np.float32),cv2.INTER_LINEAR)
    b=w(base); f=w(fine); g=w(band); al=np.abs(lat)
    wet=.10*np.exp(-((lat-6)/7)**2)+.16*np.exp(-((al-55)/14)**2)-.13*np.exp(-((al-25)/11)**2)
    for lo,la,rad,tw in storms:
        rad*=.62; c=np.cos(np.radians(la)); d=np.hypot(((lon-lo+540)%360-180)*c,lat-la)/rad; wet+=.17*np.exp(-(d*1.25)**2)
    # clear over the middle of Europe and the Mediterranean, so that the map is read
    wet-=.17*np.exp(-(((lon-14)/22)**2+((lat-46)/11)**2)); wet-=.2*np.exp(-(((lon+1)/7)**2+((lat-52.5)/4.5)**2))
    wet-=.12*np.exp(-(((lon-40)/14)**2+((lat-36)/13)**2)); v=b*.62+f*.38+(g-.5)*.35+wet; v+=(w(pop)-.5)*.20; k=np.clip((v-.515)/.17,0,1)*np.clip((82-al)/14,.25,1); k=k*k*(3-2*k); thin=np.clip((w(noise(9,8,7,.62))+(g-.5)*.4+wet*.5-.50)/.3,0,1)
    k*=.55+.75*np.clip((w(noise(90,9,5,.7))-.3)*1.7,0,1); k=np.clip(k,0,1)
    np.dstack([k*255,thin*255]).astype(np.uint8).tofile('tex/clouds.rg'); cv2.imwrite('tex/clouds.jpg',cv2.resize((k*255).astype(np.uint8),(1600,800))); print('clouds')
def lights():
    r=np.load('data/lights.npy'); sm=cv2.resize(r,(1000,625),interpolation=cv2.INTER_AREA); bg=cv2.GaussianBlur(cv2.erode(cv2.medianBlur(np.minimum(sm,200).astype(np.float32),5),np.ones((9,9))),(0,0),5); r=np.clip(r-cv2.resize(bg,(8000,5000))*1.25-.1,0,None); np.clip(np.sqrt(np.clip(r-.45,0,80)/80)*255,0,255).astype(np.uint8).tofile('tex/lights.r')
for a in sys.argv[1:]: {'tint':tint,'clouds':clouds,'lights':lights}.get(a,lambda:slopes(a))()
