"""How skin is coloured, on the pictures that are there: blood and coolness, where it shines, soft lips, the shadow of a beard -> {who}.face.webp and {who}.face2.webp;
hair by hair, the brows of both -> brows.webp; and one small picture that repeats: mottle, blood, short hairs, freckles -> grain.webp.
python3 skin.py <folder with the pictures as they were before> her him small      (small: only the two that belong to nobody; what it painted is shown in /tmp/scene-maker-skin)"""
from head import *; from scipy.ndimage import map_coordinates; from scipy.spatial import cKDTree; import os
OUT=GAME
def save(q,path,ql,size=None):
    if size: q=[cv2.resize(np.asarray(x,np.float32),(size,size),interpolation=cv2.INTER_AREA) for x in q]
    im=(np.clip(np.block([[q[0],q[1]],[q[2],q[3]]]),0,1)*255+.5).astype(np.uint8); cv2.imwrite(path,cv2.merge([im]*3),[cv2.IMWRITE_WEBP_QUALITY,ql]); print(os.path.basename(path),im.shape[0]//2,os.path.getsize(path)//1024,'KB'); return im
def fbm(P,size,seed,octs=3,g=.55):
    o=0;a=1;rng=np.random.default_rng(seed)
    for k in range(octs): n=rng.normal(size=(40,40,40)); o=o+a*map_coordinates(n,(((P+[.37,.11,.53])/size*2**k)%39).T,order=1,mode='nearest'); a*=g
    return o/np.sqrt(sum(g**(2*k) for k in range(octs)))
def where(h,S):
    """what bit of the head each dot of its picture is: place, facing, inside the mouth or not"""
    T=h.hv[h.hi]; n=len(T)*3; F=np.arange(n,dtype=np.int32).reshape(-1,3); N=vn(h.pos,T); X=np.c_[h.pos[T].reshape(-1,3),N[T].reshape(-1,3),h.part[h.hi].reshape(-1,1)]; Q=np.ascontiguousarray(np.c_[h.uv[h.hi].reshape(-1,2)*S,np.zeros(n)]); zb=np.full(S*S,1e9);ids=np.full(S*S,-1,np.int32);bw=np.zeros((S*S,3),np.float32); P_=ctypes.c_void_p
    rasteriser().ras(Q.ctypes.data_as(P_),F.ctypes.data_as(P_),len(F),S,S,zb.ctypes.data_as(P_),ids.ctypes.data_as(P_),bw.ctypes.data_as(P_)); ok=ids>=0; a=(X[F[ids[ok]]]*bw[ok][...,None]).sum(1); return ok,a[:,:3],nrm(a[:,3:6]),a[:,6]
def spread(v,ok,S,d,n=10):
    """painted a little past its edge, so that nothing shows where the picture was cut"""
    a=np.full(S*S,d,np.float32); a[ok]=v; a=a.reshape(S,S); k=ok.reshape(S,S).astype(np.float32); f=cv2.blur(a*k,(2*n+1,)*2)/np.maximum(cv2.blur(k,(2*n+1,)*2),1e-6); return np.where(k>0,a,np.where(cv2.blur(k,(2*n+1,)*2)>1e-4,f,d))
def head(who,old,S=1536):
    h=Head(who); f=who=='her'; A=quads4(old+f'{who}.face.webp'); B=quads4(old+f'{who}.face2.webp'); B=np.stack([cv2.resize(B[...,i],(S,S),interpolation=cv2.INTER_LINEAR) for i in range(4)],-1); ok,P,N,part=where(h,S); a=A.reshape(-1,4)[ok]; b=B.reshape(-1,4)[ok]; m=h.at; e=np.array(h.d['meta']['eyes']['left']['at']); x,y,z=P.T; ax=np.abs(x); front=ss(-.25,.15,N[:,2])*ss(e[2]-.062,e[2]-.040,z)
    G=lambda p,r,ry=None,rz=None:np.exp(-((ax-abs(p[0]))/r)**2-((y-p[1])/(ry or r))**2-((z-p[2])/(rz or 9))**2)*front; lo=h.lids; dn=lambda ids:cKDTree(h.pos[ids]).query(P)[0]; ed=np.minimum(dn(np.concatenate(list(lo.values()))),.05); face=ss(m['chin'][1]-.016,m['chin'][1]+.004,y)*ss(m['earOutL'][2]-.030,m['earOutL'][2]+.004,z)
    ear=(ax>abs(m['earLowL'][0])-.004)*ss(-.030,-.010,z)*ss(.046,.030,np.hypot(y-m['earOutL'][1]+.012,z-m['earOutL'][2])); nose=m['nose']; co=m['cornerL']; ck=np.array([e[0]+.011,nose[1]+.008,0]); inm=ss(.3,.7,part)
    # the lips' edge fades out over two or three millimetres
    on=a[:,3]>.5; near=(np.abs(ax)<abs(co[0])+.02)&(np.abs(y-co[1])<.03)&(front>.1); q=np.where(near)[0]; open_=np.ones(S*S,np.uint8); open_[np.where(ok)[0][on]]=0; c_=cv2.connectedComponents(open_.reshape(S,S),connectivity=4)[1].ravel(); outside=(c_==c_[0])[ok]; ins,out=q[on[q]],q[outside[q]]; hole=np.zeros(len(P),bool); hole[q]=~on[q]&~outside[q]; sd=np.full(len(P),-9.); sd[ins]=cKDTree(P[out]).query(P[ins])[0]; sd[out]=-cKDTree(P[ins]).query(P[out])[0]; sd[hole]=.01; wob=.0005*fbm(P,.0022,71,2); lip=ss(-.0011 if f else -.0010,.0021 if f else .0030,sd+wob)*(1-inm); lip=np.where(near,lip,0)
    # blood under the skin, and where there is little of it. In the middle: as much as the whole face
    wide=fbm(P,.021,4,2); mid=fbm(P,.0085,5,2); fine=fbm(P,.0030,6,2); red=.34*G(nose,.0135,.011)+.22*G(m['wingL'],.0085)+.10*G([0,nose[1]+.016,0],.0075,.014)+.27*G(ck,.021,.0155)+.20*G(ck+[.015,.006,0],.020,.016)+.15*G(m['chin'],.017,.011)+.20*ear+.16*np.exp(-(ed/.0075)**2)*front+.16*np.exp(-(ed/.0022)**2)*front+.10*G([e[0]-.014,e[1]-.002,0],.007,.008)+.05*G([0,e[1]+.033,0],.022,.012)
    red-=.20*G([0,e[1]+.050,0],.050,.018)+.22*G(co+[.011,-.006,0],.013,.020)+.10*G([0,(m['sub'][1]+m['lipTop'][1])/2,0],.018,.006)+.13*ss(.046,.070,ax)*(1-ear)*front+(.10 if f else .22)*ss(co[1]+.004,m['chin'][1]-.004,y)*ss(.018,.040,ax)*front
    spare=1+.9*np.clip(red,0,1); red+=(.075*wide+.075*mid+.035*fine)*spare; red+=.10*np.clip(fbm(P*[1,.55,1],.0042,77,3)-1.0,0,1.5)*G([ck[0],ck[1],0],.030,.018)   # (fine veins, only where cheeks flush)
    blood=np.clip(.5+red*.62,.03,.97); blood=a[:,1]*(1-face)+blood*face; blood=blood*(1-lip)+.5*lip
    # how light: the shade there was, a little more of it in the folds and where the lips meet; a violet dark under the eye; small marks
    sh=a[:,0]; line=np.clip((.485-sh)/.4,0,1)*np.exp(-(np.minimum(np.abs(sd),9)/.006)**2)*near*(y<co[1]+.012)*(y>co[1]-.012); mel=sh-.10*line; mel+=(.010*wide+.013*mid+.010*fine)*face; mel-=.030*G([e[0]-.003,e[1]-.0125,0],.0125,.0042)+.022*G([e[0]-.0135,e[1]-.006,0],.006,.007)
    mel+=.018*G([0,e[1]+.045,0],.040,.018)-.008*ss(.046,.070,ax)*(1-ear)*front; mel=np.where((ed<.012)&(mel<.47),.47-(.47-mel)*(.50 if f else .72),mel); mel=mel+lip*(-.030*ss(.35,1.,ax/abs(co[0]))+.020*G([0,m['lipL'][1]-.003,0],.009,.0035))
    if not f: w=m['wingL']; q=(P-w)*1e3; k=ss(17.5,14.5,ax*1e3)*ss(-19,-14,q[:,1])*ss(-1.6,-3.4,q[:,1])*ss(-7,-4,q[:,2])*ss(13,9,q[:,2]); mel=np.where(mel<.485,mel+(.485-mel)*k,mel)   # (no black painted in the crease under his nostrils: finish.py has smoothed it out)
    # hair: what grows on the scalp stays; brows have a picture of their own; a beard is a soft shadow, and its hairs are drawn by the shader
    bd=np.zeros(S*S,np.float32); vb=h.d['headBeard']; Tb=h.hi; hb=a[:,2].copy(); brow=(y>e[1]+.006)&(y<e[1]+.036)&(ax<e[0]+.042)&(z>e[2]-.035)&(N[:,2]>.0); hb[brow]=0
    if not f:
        zone=(y<m['sub'][1]+.030)&(z>m['earOutL'][2]+.002)&(ear<.4); bd[ok]=a[:,2]*zone; q=cv2.GaussianBlur(bd.reshape(S,S),(0,0),7)/np.maximum(cv2.GaussianBlur(ok.reshape(S,S).astype(np.float32),(0,0),7),.2); hb=np.where(zone,np.clip(q.ravel()[ok]*1.45,0,1)*(1-ss(-.0006,.0008,np.where(near,sd,-9)))*(1-inm),hb)
    # behind the ear and at the nape the shadow of short hair runs out into skin over two centimetres, and with it the shade under it: it ended in one straight line
    back=ss(.012,-.004,z-m['earOutL'][2])*ss(m['earOutL'][1]+.050,m['earOutL'][1]+.020,y); bare_=a[:,2]<.12; i_=np.where((a[:,2]>.05)&(back>0))[0]; run=np.ones(len(P)); run[i_]=ss(.0,.021,cKDTree(P[bare_&(z<m['earOutL'][2]+.03)][::4]).query(P[i_])[0]+.0012*fbm(P[i_],.004,93,2)); n_=np.where((a[:,2]<=.05)&(back>0))[0]; run[n_]=ss(.006,.013,cKDTree(P[i_][::4]).query(P[n_])[0]); k_=1-(1-run)*back; hb=hb*k_; mel=mel+(np.maximum(mel,.505)-mel)*(1-k_); ao_=1-k_   # (and the skin just past it, which was shaded too)
    # shine: the nose, the brow, the lids and the lower lip; nearly none on the cheeks and jaw. Broken up by the skin's own grain
    gl=.10+.44*G([0,nose[1]+.002,0],.0085,.0085)+.30*G([0,nose[1]+.020,0],.0050,.018)+.20*G([0,e[1]+.040,0],.030,.016)+.15*G(ck+[.006,.013,0],.017,.0075)+.10*G(m['chin'],.010,.008)+.16*np.exp(-(ed/.0045)**2)*front+.06*ear+lip*(.22+.20*G([0,m['lipL'][1]-.003,0],.014,.005))+.10*(sd>-.0025)*(sd<0)*(y>co[1])*near
    gl+=.035*fbm(P,.0045,51,2)+.035*mid; gl=np.where(inm>.5,.9,np.clip(gl,.03,1)); gl=b[:,3]*(1-face)*(1-lip)+gl*np.maximum(face,lip); gl*=1-.7*ss(.2,.6,np.where(h.pos[:1,0]*0+y>e[1]+.036,hb,0))
    # the skin's relief stays, without the hard pleats round the mouth; upright lines on the lips
    k=np.clip(1-.75*G([0,co[1],0],.036,.024)*(1-lip),0,1) if f else np.clip(1-.65*G([0,co[1],0],.040,.024)*(1-lip),0,1); sx=.5+(b[:,0]-.5)*k; sy=.5+(b[:,1]-.5)*k; ao=b[:,2]+(1-b[:,2])*ao_
    Q=[spread(np.clip(mel,.02,.98),ok,S,.5),spread(blood,ok,S,.5),spread(hb,ok,S,0),spread(lip,ok,S,0)]; im=save(Q,OUT+f'{who}.face.webp',86); im2=save([spread(sx,ok,S,.5),spread(sy,ok,S,.5),spread(ao,ok,S,1),spread(gl,ok,S,.2)],OUT+f'{who}.face2.webp',84,1024); cv2.imwrite(f'{PEEK}/new-{who}.png',np.concatenate([cv2.resize(i,(1000,1000),interpolation=cv2.INTER_AREA) for i in(im,im2)],1))
def brows(S=768,U=6):
    """[-.026,.040] along from the middle of the eye, [.004,.036] above it. How much hair, and how light each hair is; hers, then his"""
    from scipy.interpolate import PchipInterpolator as PI; R=S*U; Wx,Wy=.066,.032; out=[]
    for f in(True,False):
        can=np.zeros((R//2,R),np.float32); lt=np.full((R//2,R),.5,np.float32); H,W=can.shape; pt=lambda x,y:(int((x+.026)/Wx*W*16),int((y-.004)/Wy*H*16)); r=np.random.default_rng(12 if f else 31); t0=np.linspace(0,1,6)
        if f: xs=[-.0168,-.0118,-.0035,.0075,.0155,.0212]; ys=[.0148,.0157,.0177,.0199,.0188,.0154]; ws=[.0023,.0032,.0034,.0026,.0016,.0005]; n=620
        else: xs=[-.0190,-.0135,-.0035,.0080,.0165,.0222]; ys=[.0141,.0150,.0167,.0190,.0179,.0144]; ws=[.0031,.0042,.0044,.0036,.0022,.0008]; n=800
        fx,fy,fw=PI(t0,xs),PI(t0,ys),PI(t0,ws)
        for i in range(n):
            t=np.clip(r.beta(.95,1.05),0,1); o=r.uniform(-1,1)*abs(r.uniform(.4,1)); x=fx(t)+r.normal(0,.0005); y=fy(t)+o*fw(t); an=np.interp(t,[0,.10,.28,.6,1],[1.42,1.12,.62,.10,-.42])-o*np.interp(t,[0,.25,1],[.05,.42,.30])+r.normal(0,.12); L=r.uniform(.0040,.0074)*np.interp(t,[0,.15,.7,1],[.62,1,.80,.42]); bend=r.normal(.55,.18); w=r.uniform(.00010,.00017 if f else .00020)/Wx*W; v=r.uniform(.35,1)*np.interp(t,[0,.10,.28,.85,1],[.50,.78,1,1,.75]); k=r.uniform(.15,.95); p=[]
            for s in np.linspace(0,1,8): p.append(pt(x,y)); x+=L/7*np.cos(an-bend*s); y+=L/7*np.sin(an-bend*s)
            for j in range(7): c=np.zeros(1); th=max(1,int(round(w*(1-.8*j/7)*1.0))); cv2.line(can,p[j],p[j+1],float(v*(1-.10*j)),th,cv2.LINE_AA,4); cv2.line(lt,p[j],p[j+1],float(k),th+1,cv2.LINE_AA,4)
        soft=cv2.GaussianBlur(can,(0,0),W*.0011/Wx,sigmaY=H*.0009/Wy); q=np.clip(can*.95+np.clip(soft*(1.0 if f else 1.15),0,.62),0,1); out+=[cv2.resize(q,(S,S),interpolation=cv2.INTER_AREA),cv2.resize(cv2.GaussianBlur(lt,(0,0),1.5),(S,S),interpolation=cv2.INTER_AREA)]
    return out
def tile(S,size,seed,octs=4,g=.6):
    """noise that repeats"""
    r=np.random.default_rng(seed); F=np.fft.fft2(r.normal(size=(S,S))); k=np.hypot(*np.meshgrid(np.fft.fftfreq(S)*S,np.fft.fftfreq(S)*S)); o=0
    for i in range(octs): c=S/(size*S)*2**i; o=o+g**i*(lambda q:q/q.std())(np.fft.ifft2(F*np.exp(-((k-c)/(.45*c))**2)).real)
    return o/o.std()
def grain(S=512):
    """mottle; blood in it; short hairs (24 mm across); freckles (80 mm across)"""
    r=np.random.default_rng(3); st=np.zeros((S*3,S*3),np.float32); px=S/.024
    for i in range(620):
        x,y=r.uniform(0,S,2); an=-np.pi/2+r.normal(0,.34); L=r.uniform(.0005,.0014)*px; v=r.uniform(.45,1.); b=r.normal(0,.28); p=[(x+L*s*np.cos(an+b*s),y+L*s*np.sin(an+b*s)) for s in np.linspace(0,1,5)]
        for ox in(0,S,2*S):
            for oy in(0,S,2*S):
                for j in range(4): cv2.line(st,tuple(int((q+o)*16) for q,o in zip(p[j],(ox,oy))),tuple(int((q+o)*16) for q,o in zip(p[j+1],(ox,oy))),float(v*(1-.18*j)),2 if j<2 else 1,cv2.LINE_AA,4)
    st=cv2.GaussianBlur(st,(0,0),.8)[S:2*S,S:2*S]; fr=np.zeros((S,S)); px=S/.080; g=np.arange(S)+.5; w1,w2=tile(S,.02,8,2),tile(S,.02,9,2); den=np.clip(.75+.45*tile(S,.35,10,2),.15,1.4)
    for i in range(620):
        x,y=r.uniform(0,S,2)
        if r.uniform()>den[int(y),int(x)]/1.4: continue
        rad=r.gamma(3.2,.00012)*px+.8; dx=(g-x+S/2)%S-S/2; dy=(g-y+S/2)%S-S/2; e=np.sqrt((dx[None]*r.uniform(.8,1.2))**2+(dy[:,None])**2)/rad+.16*w1; fr=np.maximum(fr,r.uniform(.18,1.)**1.4*np.exp(-np.clip(e,0,9)**2.4))
    return [np.clip(.5+.17*tile(S,.055,1,4,.72),0,1),np.clip(.5+.17*tile(S,.22,2,4,.62),0,1),np.clip(st,0,1),fr]
if __name__=='__main__':
    old=sys.argv[1].rstrip('/')+'/'
    for w in sys.argv[2:]:
        if w=='small': cv2.imwrite(PEEK+'/brows.png',save(brows(),OUT+'brows.webp',84)); cv2.imwrite(PEEK+'/grain.png',save(grain(),OUT+'grain.webp',88))
        else: head(w,old)
