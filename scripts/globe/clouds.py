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
def clouds():  # worked out on the ball itself, so that nothing is drawn out towards the poles: weather in belts, storms that wind it up, and small cloud broken over both
    from scipy.ndimage import map_coordinates
    W,H=4096,2048; lat=np.radians(90-(np.arange(H)+.5)/H*180)[:,None]; lon=np.radians((np.arange(W)+.5)/W*360-180)[None]
    P=np.stack([np.cos(lat)*np.cos(lon),np.cos(lat)*np.sin(lon),np.sin(lat)*np.ones((1,W))]).astype(np.float32)
    def noise(p,n,seed,oct=5,gain=.55):  # n: how many lumps to a radius
        q=np.random.default_rng(seed); o=0; a=1; t=0
        for k in range(oct):
            g=q.random((64,64,64),dtype=np.float32); f=n*2**k; c=p*f+q.random(3)[:,None,None].astype(np.float32)*64; i=np.floor(c); c=i+(c-i)**2*(3-2*(c-i))
            o=o+a*map_coordinates(g,c.reshape(3,-1),order=1,mode='grid-wrap').reshape(H,W); t+=a; a*=gain
        return o/t
    at=lambda lo,la:np.array([np.cos(np.radians(la))*np.cos(np.radians(lo)),np.cos(np.radians(la))*np.sin(np.radians(lo)),np.sin(np.radians(la))],np.float32)
    storms=[(-34,55,12,1.9),(-170,47,13,1.8),(162,50,11,1.7),(-58,-54,13,-1.8),(25,-52,12,-1.7),(95,-55,13,-1.8),(155,-52,11,-1.6),(-125,-51,13,-1.8),(68,66,8,1.4),(-45,18,3.6,3.2),(135,20,4,3.4),(75,-14,3.6,-3)]
    p=P.copy(); near=np.zeros((H,W),np.float32); eye=np.ones((H,W),np.float32)
    for lo,la,rad,tw in storms:  # turned round the storm's middle, the more the nearer to it
        c=at(lo,la)[:,None,None]; d=np.degrees(np.arccos(np.clip((p*c).sum(0),-1,1)))/rad; a=(tw*np.exp(-d*d*.9)*1.5)[None]; dot=(p*c).sum(0)[None]; p=p*np.cos(a)+np.cross(np.broadcast_to(c,p.shape),p,axis=0)*np.sin(a)+c*dot*(1-np.cos(a))
        near+=np.exp(-(d*1.05)**2); 
        if rad<5: eye*=1-np.exp(-(d*9)**2)
    push=np.stack([noise(p,2.2,s,3)-.5 for s in (31,32,33)]); p=p+push*.35
    la=np.degrees(lat); lo=np.degrees(lon); al=np.abs(la)
    wet=.09*np.exp(-((la-6)/7)**2)+.13*np.exp(-((al-54)/13)**2)-.12*np.exp(-((al-24)/10)**2)+.13*np.minimum(1,near)
    # clear over the middle of Europe and the Mediterranean, so that the map is read
    wet=wet-.17*np.exp(-(((lo-14)/22)**2+((la-46)/11)**2))-.2*np.exp(-(((lo+1)/7)**2+((la-52.5)/4.5)**2))-.12*np.exp(-(((lo-40)/14)**2+((la-36)/13)**2))
    big=noise(p,1.7,2,6,.6); mid=noise(p,9,3,5,.62); small=noise(P+push*.12,42,21,5,.68)
    v=(big-.5)*1.15+(mid-.5)*.75+(small-.5)*.62+wet; k=np.clip((v-.045)/.24,0,1)*np.clip((84-al)/14,.3,1)*eye; k=k*k*(3-2*k)
    k*=.5+.8*np.clip((noise(P+push*.12,26,9,5,.66)-.28)*1.9,0,1); k=np.clip(k,0,1)
    np.dstack([k*255,k*0]).astype(np.uint8).tofile('tex/clouds.rg'); cv2.imwrite('tex/clouds.jpg',cv2.resize((k*255).astype(np.uint8),(1600,800),interpolation=cv2.INTER_AREA)); print('clouds')
def lights():
    r=np.load('data/lights.npy'); sm=cv2.resize(r,(1000,625),interpolation=cv2.INTER_AREA); bg=cv2.GaussianBlur(cv2.erode(cv2.medianBlur(np.minimum(sm,200).astype(np.float32),5),np.ones((9,9))),(0,0),5); r=np.clip(r-cv2.resize(bg,(8000,5000))*1.25-.1,0,None); np.clip(np.sqrt(np.clip(r-.45,0,80)/80)*255,0,255).astype(np.uint8).tofile('tex/lights.r')
for a in sys.argv[1:]: {'tint':tint,'clouds':clouds,'lights':lights}.get(a,lambda:slopes(a))()
