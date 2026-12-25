"""The lines that come with age -> {who}.lines.webp: slopes, how dark, and spots, on the head's own picture. python3 age.py her him"""
from lab import *; from scipy.ndimage import map_coordinates
def fbm(P,size,seed,octs=3,g=.55):
    o=0;a=1;rng=np.random.default_rng(seed)
    for k in range(octs): n=rng.normal(size=(40,40,40)); o=o+a*map_coordinates(n,(((P+[.37,.11,.53])/size*2**k)%39).T,order=1,mode='nearest'); a*=g
    return o/np.sqrt(sum(g**(2*k) for k in range(octs)))
def curve(P,pts,w,fade=.25):
    """a groove along a line through points (x,y,z): deepest in the middle, thinning out at its ends"""
    pts=np.array(pts,float); t=np.r_[0,np.cumsum(np.linalg.norm(np.diff(pts,axis=0),axis=1))]; T=t[-1]; from scipy.interpolate import PchipInterpolator as PI; u=np.linspace(0,T,48); q=np.stack([PI(t,pts[:,i])(u) for i in range(pts.shape[1])],1); best=np.full(len(P),9.); at=np.zeros(len(P))
    for i in range(47):
        a,b=q[i],q[i+1]; d=b-a; s=np.clip(((P-a)@d)/(d@d),0,1); e=np.linalg.norm(P-a-s[:,None]*d,axis=1); k=e<best; best[k]=e[k]; at[k]=(i+s[k])/47
    f=ss(0,fade,at)*ss(1,1-fade,at); return f*np.exp(-(best/(w*(.45+.55*f)))**2)
def run(who,S=1024):
    h=Head(who); f=who=='her'; V=h.pos; T=h.hv[h.hi]; uv=h.uv; ok3=(h.part[h.hi]==0).all(1); T=T[ok3]; U=uv[h.hi[ok3]]; n=len(T)*3; X=V[T].reshape(-1,3); Q=np.c_[U.reshape(-1,2)*S,np.zeros(n)]; F=np.arange(n,dtype=np.int32).reshape(-1,3); zb=np.full(S*S,1e9);ids=np.full(S*S,-1,np.int32);bw=np.zeros((S*S,3),np.float32); P_=ctypes.c_void_p; Q=np.ascontiguousarray(Q); F=np.ascontiguousarray(F); lib=ctypes.CDLL('/home/claude/w/facework/ras.so'); lib.ras(Q.ctypes.data_as(P_),F.ctypes.data_as(P_),len(F),S,S,zb.ctypes.data_as(P_),ids.ctypes.data_as(P_),bw.ctypes.data_as(P_))
    ok=ids>=0; P=(X[F[ids[ok]]]*bw[ok][...,None]).sum(1); m=h.d['meta']; e=np.array(m['eyes']['left']['at'])
    # metres to a dot of the picture
    G=np.zeros((S*S,3),np.float32); G[ok]=P; G=G.reshape(S,S,3); okk=ok.reshape(S,S); px=np.full((S,S),4e-4,np.float32); a=np.linalg.norm(G[:,1:]-G[:,:-1],axis=2); good=okk[:,1:]&okk[:,:-1]&(a<.004); px[:,1:][good]=a[good]; py=np.full((S,S),4e-4,np.float32); a=np.linalg.norm(G[1:]-G[:-1],axis=2); good=okk[1:]&okk[:-1]&(a<.004); py[1:][good]=a[good]
    L={k:h.pos[h.g[v]] for k,v in h.marks.items()}; A=np.c_[np.abs(P[:,0]),P[:,1],P[:,2]]; A2=A[:,:2]; H=np.zeros(len(P)); rng=np.random.default_rng(5); front=P[:,2]>e[2]-.055
    put=lambda pts,w,d,fade=.25,flat=True: H.__iadd__(d*curve(A2 if flat else A,pts,w,fade)*front)
    brow=e[1]+(.021 if f else .019); W=P.copy(); W[:,1]+=.0012*np.sin(P[:,0]*150+1)+.0009*np.sin(P[:,0]*310+P[:,1]*90)   # forehead, not quite level
    for i,(y,d,x) in enumerate(((.0150,.25,.030),(.0215,.50,.036),(.029,.62,.034),(.0365,.42,.026))):
        dip=.0022*np.cos(P[:,0]/.04*2.2); H+=d*np.exp(-((W[:,1]-brow-y+dip)/.0008)**2)*ss(x+.006,x-.012,np.abs(P[:,0]+.002*(i-1)))*front*(.65+.35*np.sin(P[:,0]*220+i*2))
    for s,d in((1,1.),(-1,.75)): H+=.22*d*curve(P[:,:2],[[s*.0048,brow-.007],[s*.0060,brow+.001],[s*.0052,brow+.010]],.0009)*front   # between the brows
    lo=lids(h); oc=h.pos[lo['lidUL']]; oc=oc[oc[:,0].argmax()]
    # crow's feet: laid in the skin's own plane beside the eye
    side=np.hypot(A[:,0]-oc[0],np.minimum(0,A[:,2]-oc[2]))*np.sign(A[:,0]-oc[0]); K=np.stack([side,A[:,1]-oc[1]],1); near=front*(A[:,0]>oc[0]-.004)
    for an,l,d in((34,.013,.6),(16,.018,.9),(-3,.020,1.),(-22,.018,.85),(-40,.014,.6)):
        r=np.radians(an); c,s_=np.cos(r),np.sin(r); H+=d*curve(K,[[.0045*c,.0045*s_],[(.0045+l*.5)*c,(.0045+l*.5)*s_-.0004],[(.0045+l)*c,(.0045+l)*s_-.0022]],.00065)*near
    # under the eye
    for dy,d,w in((.0125,.75,.0009),(.0165,.55,.0010)): put([[e[0]-.0125,e[1]-dy+.0030],[e[0]-.004,e[1]-dy-.0014],[e[0]+.006,e[1]-dy-.0008],[e[0]+.0145,e[1]-dy+.0045]],w,d)
    w_,co=L['wingL'],L['cornerL']; put([[abs(w_[0])+.002,w_[1]+.003],[abs(w_[0])+.0075,w_[1]-.006],[abs(co[0])+.0065,co[1]+.006],[abs(co[0])+.0075,co[1]-.006]],.0015,1.15,.3); put([[abs(co[0])+.001,co[1]-.001],[abs(co[0])+.0038,co[1]-.007],[abs(co[0])+.0040,co[1]-.014]],.0010,.75,.3)
    for x,d in((.0035,.5),(.008,.6),(.0125,.55),(.0165,.45)): put([[x,L['lipTop'][1]+.0008],[x*1.08,L['lipTop'][1]+.0065]],.0006,d*(.75 if f else .45),.35)
    # fine lines everywhere, crossed, faint; and spots
    fine=np.clip(fbm(P*[1,.35,1],.0024,8,2),0,3)*.10+np.clip(fbm(P*[.35,1,1],.0024,9,2),0,3)*.08; H+=fine*front
    # freckles: small and uneven, over the nose and cheeks, thinning out towards the edges (look.marks.freckles)
    from scipy.spatial import cKDTree; r2=np.random.default_rng(21); c=P[r2.choice(len(P),4200,replace=False)]; nose=L['nose']; q=np.hypot((np.abs(c[:,0])-.018)/.036,(c[:,1]-nose[1]-.012)/.022); keep=(r2.uniform(size=len(c))<np.exp(-q**2*1.1)+.035)&(c[:,2]>e[2]-.05)&(np.abs(np.hypot(np.abs(c[:,0])-e[0],(c[:,1]-e[1])*1.25))>.0135)&(c[:,1]<brow+.045); c=c[keep]; rad=r2.uniform(.00042,.00105,len(c))*r2.uniform(.8,1.15,len(c)); much=r2.uniform(.35,1.,len(c)); d,j=cKDTree(c).query(P,k=3); spot=(np.exp(-(d/rad[j])**2)*much[j]).max(1)
    D=np.zeros(S*S,np.float32); D[ok]=H*.00042; D=cv2.GaussianBlur(D.reshape(S,S),(0,0),.8); sm=np.zeros(S*S,np.float32); sm[ok]=spot; er=cv2.erode(okk.astype(np.uint8),np.ones((3,3)))>0
    gx=np.zeros((S,S));gy=np.zeros((S,S)); gx[:,1:-1]=(D[:,2:]-D[:,:-2])/(2*px[:,1:-1]); gy[1:-1]=(D[2:]-D[:-2])/(2*py[1:-1]); gx*=er; gy*=er   # (D is a groove: the skin is -D high)
    dark=np.clip(D/.00042,0,1); q=[np.clip(.5+gx*.5,0,1),np.clip(.5+gy*.5,0,1),dark,sm.reshape(S,S)]; q=[cv2.resize(x.astype(np.float32),(S//2,S//2),interpolation=cv2.INTER_AREA) for x in q]; im=np.block([[q[0],q[1]],[q[2],q[3]]]); im=(np.clip(im,0,1)*255+.5).astype(np.uint8)
    cv2.imwrite(GAME+f'{who}.lines.webp',cv2.merge([im]*3),[cv2.IMWRITE_WEBP_QUALITY,88]); cv2.imwrite(f'out/lines-{who}.png',im); import os; print(who,os.path.getsize(GAME+f'{who}.lines.webp')//1024,'KB slopes',np.abs(gx).max(),np.abs(gy).max())
for w in sys.argv[1:] or('her','him'): run(w)
