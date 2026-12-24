"""Paints the two of them: skin that varies as skin does, lips, brows, lash line, a beard's shadow, pores and creases, shine, shade. python3 paint.py her him"""
from layout import *; import cv2; from garment import raster,grow,occlusion,quads as put_quads
from scipy.ndimage import map_coordinates
OUT='/home/claude/maker/work/a1/new/assets/people/'; os.makedirs(OUT,exist_ok=True); TX=R+'textures/'
def ss(a,b,x): t=np.clip((x-a)/(b-a),0,1); return t*t*(3-2*t)
def fbm(P,size,seed,octs=3,g=.55):
    o=0; a=1; rng=np.random.default_rng(seed)
    for k in range(octs): n=rng.normal(size=(40,40,40)); n[39]=n[0]; n[:,39]=n[:,0]; n[:,:,39]=n[:,:,0]; o=o+a*map_coordinates(n,(((P+[.37,.11,.53])/size*2**k)%39).T,order=1,mode='nearest'); a*=g
    return o/np.sqrt(sum(g**(2*k) for k in range(octs)))
def bl(d,r): return np.exp(-(d/r)**2)
def tex(name,uv): im=cv2.imread(TX+name,cv2.IMREAD_UNCHANGED); im=(im if im.ndim==2 else im[...,0]).astype(np.float32); im/=im.max(); H=im.shape[0]; return map_coordinates(im,[(1-uv[:,1])*H-.5,uv[:,0]*H-.5],order=1,mode='nearest')
def uvm(V,T3,uv,T4):
    e1=V[T3[:,1]]-V[T3[:,0]];e2=V[T3[:,2]]-V[T3[:,0]];d1=uv[T4[:,1]]-uv[T4[:,0]];d2=uv[T4[:,2]]-uv[T4[:,0]];E=(e1*e1).sum(1);F0=(e1*e2).sum(1);G_=(e2*e2).sum(1);D=np.maximum(E*G_-F0*F0,1e-18); gr=lambda a,b:np.sqrt(np.maximum((a*a*G_-2*a*b*F0+b*b*E)/D,1e-9)); return 1/np.maximum(gr(d1[:,0],d2[:,0]),gr(d1[:,1],d2[:,1]))
def slopes(h,ok,px): gx=np.zeros_like(h);gy=np.zeros_like(h); gx[:,1:-1]=(h[:,2:]-h[:,:-2])/(2*px[:,1:-1]);gy[1:-1]=(h[2:]-h[:-2])/(2*px[1:-1]); er=cv2.erode(ok.astype(np.uint8),np.ones((3,3)))>0; return np.where(er,-gx,0),np.where(er,-gy,0)
def broad(b,P):
    """what the whole skin has, from the hairline to the heels, so that no edge shows where head and body meet: melanin, blood"""
    return .012*fbm(P,.012,1)+.016*fbm(P,.05,2)+.010*fbm(P,.003,3,2),.050*fbm(P,.016,4)+.055*fbm(P,.045,5)+.03*fbm(P,.004,6,2)
def brows(f,e,R_=3000,W=.17):
    """hair by hair, on a sheet in front of the face; e: middle of the eye (x,y)"""
    can=np.zeros((R_,R_),np.float32); X=lambda a,y:(int((a/W+.5)*R_*16),int((.5-(y-e[1])/W)*R_*16)); rb=np.random.default_rng(11)
    if f: xs=[-.0165,-.0115,-.002,.0105,.0205,.0275]; ys=[.0168,.0178,.0202,.0232,.0214,.0176]; ws=[.0021,.0028,.0028,.0021,.0012,.0004]; n=620
    else: xs=[-.0185,-.0130,-.002,.0120,.0220,.0290]; ys=[.0142,.0150,.0166,.0190,.0178,.0146]; ws=[.0028,.0039,.0040,.0033,.0019,.0006]; n=1000
    from scipy.interpolate import PchipInterpolator as PI; t0=np.linspace(0,1,6); fx,fy,fw=PI(t0,xs),PI(t0,ys),PI(t0,ws)
    for sg in(1,-1):
        for i in range(n):
            t=rb.beta(1.05,1.15); o=np.clip(rb.normal(0,.5),-1,1); x,y,w=fx(t),fy(t),fw(t); x0=e[0]+x+rb.normal(0,.0004); y0=e[1]+y+o*w; an=np.interp(t,[0,.10,.30,.6,1],[1.35,1.05,.55,.10,-.45])-o*np.interp(t,[0,.3,1],[.1,.35,.3])+rb.normal(0,.10); L=rb.uniform(.0040,.0066)*np.interp(t,[0,.2,.8,1],[.75,1,.95,.7]); a=rb.uniform(.55,1.)*np.interp(t,[0,.12,.30,1],[.45,.80,1,1]); q=[]
            for s in np.linspace(0,1,5): q.append(X(sg*(x0+L*s*np.cos(an-.5*s)),y0+L*s*np.sin(an-.5*s)))
            for k in range(4): cv2.line(can,q[k],q[k+1],float(a*(1-.18*k)),2 if k<2 else 1,cv2.LINE_AA,4)
    can=cv2.GaussianBlur(can,(0,0),1.3); soft=cv2.GaussianBlur(can,(0,0),16); return np.clip(can*.85+soft*(.70 if f else 1.05),0,.94),R_,W
def eyes_of(b):
    r=raw(b.who); m=[str(x) for x in r['mats']]; v=np.unique(r['F'][r['M']==m.index('MBlab_human_eyes')]); return np.array([((lambda q:(q.min(0)+q.max(0))/2)(b.V[v][b.V[v,0]*s>0])) for s in(1,-1)])
def lids(b,k=4):
    """the two lids' edges. The skin's own opening lies hidden behind them; the edge one sees is the fourth ring out from it"""
    if not hasattr(b,'rings'):
        e=eyes_of(b); lo=[l for l in open_loops(b.F) if len(l)<30 and min(np.linalg.norm(b.V[l].mean(0)-x) for x in e)<.03]; vf={}; F=b.F
        for i,q in enumerate(F):
            for v in q: vf.setdefault(int(v),[]).append(i)
        def nb(v,fs): o=set(); [o.update((int(F[f][(list(F[f]).index(v)+1)%4]),int(F[f][(list(F[f]).index(v)-1)%4]))) for f in fs]; return o
        b.rings=[]
        for l in lo:
            L=set(map(int,l)); P=[]
            for v in map(int,l):
                a=[n for n in nb(v,vf[v]) if n not in L]; p=[v,a[0] if a else v]
                for _ in range(5):
                    c=p[-1]; fs=[f for f in vf[c] if p[-2] in F[f]]; o=[n for n in nb(c,vf[c])-nb(c,fs) if n!=p[-2]]; p.append(o[0] if len(o)==1 else c)
                P.append(p)
            b.rings.append(np.array(P))
    return [r[:,k] for r in b.rings]
def mouth_inside(b):
    """points of the skin that lie behind the closed lips"""
    V=b.V; m=b.marks; c=V[m['cornerL']]; mid=(V[m['lipU']]+V[m['lipL']])/2; v=b.body; q=V[v]; k=(np.abs(q[:,0])<abs(c[0])+.014)&(np.abs(q[:,1]-mid[1])<.030)&(q[:,2]<mid[2]-.004-.018*(np.abs(q[:,0])/abs(c[0]))**2)&(q[:,2]>mid[2]-.085)
    A=lap(len(V),b.F); A=(A!=0).astype(int); ins=np.zeros(len(V),bool); ins[v[k]]=1; seed=np.zeros(len(V),bool); seed[v[k][np.argmin(np.linalg.norm(q[k]-(mid-[0,0,.050]),axis=1))]]=1
    for _ in range(60): seed=((A@seed.astype(int))>0)&ins
    return np.where(seed)[0]
def hairline(b,P):
    """above 0 where hair grows"""
    f=b.who=='her'; V=b.V; m=b.marks; e=eyes_of(b)[0]; ear=V[m['earOutL']]; brow=e[1]+(.021 if f else .019); third=brow-V[m['sub'],1]; top=brow+third*(.62 if f else .70); q=P-[0,0,ear[2]-.012]; az=np.degrees(np.arctan2(np.abs(q[:,0]),q[:,2])); E=e[1]
    ys=[top,top,top+(.001 if f else .004),top-(.006 if f else .001),E+.040,E+.020,E+.002,E-.010 if f else E-.004,E+.028,E+.030,E+.004,E-.030,E-.062,E-.068]; return P[:,1]-np.interp(az,[0,16,30,42,52,60,68,76,86,98,112,126,150,180],ys)
def head(b,lay,S=1024):
    who=b.who; f=who=='her'; V=b.V; F=raw(who)['F'][lay.head]; T3=tri(F); T4=tri(lay.FT[lay.head]); Nn=vn(V,tri(b.F)); vt=lay.TV; im,hh=raster(lay.UV,T4,np.c_[V[vt],Nn[vt],lay.VT],S); ok=hh>=0; ix=np.where(ok); P=im[ix][:,:3].astype(float); N=nrm(im[ix][:,3:6].astype(float)); uv=im[ix][:,6:8].astype(float); m={k:V[v] for k,v in b.marks.items()}; e=eyes_of(b)
    px=np.full((S,S),4e-4,np.float32); px[ix]=(uvm(V,T3,lay.UV,T4)/S)[hh[ix]]; px=cv2.GaussianBlur(grow(px[...,None],ok,6)[...,0],(0,0),3)
    x,y,z=P.T; ax=np.abs(x); eL=e[0].copy(); lo=lids(b); near=lambda A:cKDTree(A).query(P)[0]
    front=(N[:,2]>-.15)&(z>eL[2]-.045); G=lambda p,r,ry=None,rz=None:np.exp(-((ax-abs(p[0]))/r)**2-((y-p[1])/(ry or r))**2-((z-p[2])/(rz or 9))**2)*front
    mid=(m['lipU']+m['lipL'])/2; cor=m['cornerL']; mi=np.zeros(len(V)); mi[mouth_inside(b)]=1; inmouth=ss(.4,.8,raster(lay.UV,T4,mi[vt][:,None],S)[0][ix][:,0])
    lip=ss(.36,.64,tex(f"human_{'female' if f else 'male'}_lipmap.png",uv))*(z>cor[2]-.012); mel,blood=broad(b,P)
    # blood: cheeks, nose, ears, chin, lids; paler at the forehead and round the mouth
    ck=np.array([eL[0]+.010,m['nose'][1]+.010,0]); blood+=.20*G(ck,.021,.015)+.10*G(ck+[.010,.008,0],.018,.014)+.17*G(m['nose'],.012,.010)+.10*G(m['wingL'],.007)+.09*G(m['chin'],.016,.012)-.09*G([0,eL[1]+.050,0],.045,.022)-.05*G(cor+[.008,0,0],.010,.014)
    ed=np.minimum(near(np.concatenate([V[l] for l in lo])),.05); lidz=bl(ed,.0085)*front; blood+=(.07 if f else .015)*lidz+(.10 if f else .05)*bl(ed,.0022)*front; under=G([eL[0],eL[1]-.0135,0],.013,.0050); blood+=(.07 if f else .03)*under; mel-=.022*under+.018*lidz
    ear=np.minimum(near(V[[b.marks['earOutL'],b.marks['earLowL'],b.marks['earOutR'],b.marks['earLowR']]]),.2); earz=bl(ear,.030)*(ax>abs(m['earOutL'][0])-.022); blood+=.20*earz
    mel+=.020*G([0,m['nose'][1]+.020,0],.005,.022)+.018*G([eL[0]+.004,ck[1]+.010,0],.014,.007)
    if f: up=np.concatenate([V[l][V[l][:,1]>V[l][:,1].mean()] for l in lo]); mel-=.055*bl(near(up),.0062)*(y>eL[1]-.001)*front; blood+=.05*G([eL[0]+.022,ck[1]-.004,0],.016,.010)
    rg=np.random.default_rng(5 if f else 9); fr=np.where(front&(ax<.055)&(y<eL[1]+.05)&(y>m['chin'][1])&(ed>.012)&(lip<.1))[0]
    for i in rg.choice(fr,34 if f else 22): r=rg.uniform(.00035,.0009); mel-=rg.uniform(.02,.075)*bl(np.linalg.norm(P-P[i],axis=1),r)
    can,RR,W=brows(f,eL); hair=np.where((N[:,2]>.05)&(z>eL[2]-.01),map_coordinates(can,[(.5-(y-eL[1])/W)*RR,(x/W+.5)*RR],order=1,mode='constant'),0)
    # redder cheeks, yellower forehead, cooler jaw; light on the cheekbone; shade under the brow and where the hair meets the skin
    blood-=.10*ss(eL[1]+.022,eL[1]+.045,y)*front*(1-hair); mel+=.022*G(ck+[.010,.015,0],.015,.007); mel-=(.050 if not f else .022)*G([eL[0]-.004,eL[1]+.0095,0],.016,.0045)
    # the line of the lashes: dark on fair and dark alike
    upl=[];lwl=[]
    for l in lo: q=V[l]; s=np.sign(q[:,0].mean()); a=q[:,1]>np.interp(q[:,0]*s,np.sort([q[:,0].min()*s if s>0 else q[:,0].max()*s,q[:,0].max()*s if s>0 else q[:,0].min()*s]),[q[(q[:,0]*s).argmin(),1],q[(q[:,0]*s).argmax(),1]]); upl.append(q[a]); lwl.append(q[~a])
    dense_=lambda A:np.concatenate([np.stack([np.interp(np.linspace(0,1,160),np.linspace(0,1,len(q)),q[np.argsort(q[:,0])][:,k]) for k in range(3)],1) for q in A]); du,dl=near(dense_(upl)),near(dense_(lwl)); line=np.clip(bl(du,.0017 if f else .0012)*(1.0 if f else .72)+.30*bl(du,.0042)*(1. if f else .5)+bl(dl,.0010)*(.42 if f else .25),0,1); mel=mel*(1-line)-.42*line; blood=blood*(1-line)
    if not f: # a beard, drawn full; shown as much as wanted
        jaw=ss(m['sub'][1]+.004,m['cornerL'][1]-.012,y+.30*np.clip(eL[2]-.02-z,0,.05)-.20*np.clip(ax-.030,0,.05))*(y>m['chin'][1]-.045)*(z>m['earOutL'][2]+.004)*ss(-.075,-.04,y-m['chin'][1]); side=ss(.013,.006,np.abs(z-m['earOutL'][2]-.022))*(y<eL[1]+.004)*(y>m['chin'][1])*(ax>.05); mst=np.exp(-((y-(m['sub'][1]*.45+m['lipTop'][1]*.55))/.0052)**2)*ss(.031,.022,ax)*front; soul=bl(np.hypot(ax,(y-m['sulcus'][1])),.006); bare=ss(.004,.012,np.hypot(ax-.019,(y-m['sulcus'][1]))); a=np.clip(np.maximum.reduce([jaw*bare,side*.8,mst,soul*.8]),0,1)*(1-lip)*(1-inmouth); dots=ss(-.3,1.3,fbm(P,.0006,22,1)); hair=np.maximum(hair,a*(.44+.44*dots)); blood-=.10*a
    ln=hairline(b,P); sc=ss(-.004,.010,ln+.0035*fbm(P,.006,41,2)+.0025*fbm(P,.0016,42,1))*(earz<.35); hair=np.where(ln>-.010,np.maximum(sc*(.72+.28*ss(-.8,.6,fbm(P,.0013,43,1))),0),hair)
    # make-up, each kind apart: a line along the upper lid with a small wing, shade on the lid, blush, contour
    q=lambda p,c,ang,a,b_:(lambda u,v:np.exp(-(u/a)**2-(v/b_)**2))((ax-c[0])*np.cos(ang)+(y-c[1])*np.sin(ang),-(ax-c[0])*np.sin(ang)+(y-c[1])*np.cos(ang))*front
    fr_=np.where(front&(z>eL[2]-.03))[0]; tf=cKDTree(P[fr_][:,:2]); lines=[]
    for u_ in dense_(upl).reshape(-1,160,3):
        sg=np.sign(u_[:,0].mean()); u_=u_[np.argsort(u_[:,0]*sg)]; end=u_[-1]; w_=np.array([[end[0]+sg*.0072*k,end[1]+.0040*k**1.1] for k in np.linspace(.08,1,14)]); w_=np.c_[w_,P[fr_][tf.query(w_)[1],2]]; lines.append((np.r_[u_,w_],np.r_[np.linspace(.12,1,160)**.8,np.linspace(.95,.12,14)]))
    LP=np.concatenate([a for a,_ in lines]); LW=np.concatenate([b_ for _,b_ in lines]); dd,jj=cKDTree(LP).query(P,k=6); wd_=.0024*LW[jj]; liner=np.clip(((wd_-dd)/.0006+.5),0,1).max(1)*front*(y>LP[jj[:,0],1]-.0009)
    du0,ju=cKDTree(LP).query(P); up_=(y>LP[ju,1]-.0006)&front; t_=LW[ju]; shade=up_*ss(.0150,.0035,du0/(.62+.50*t_))*(.55+.45*t_)*(ax>eL[0]-.0175); shade=np.clip(shade+.35*bl(dl,.0022)*front*(ax>eL[0]),0,1)
    blush=np.clip(q(P,ck+[.017,.004,0],.62,.026,.0125)+.10*G(m['nose']+[0,.012,0],.010,.010),0,1); cont=np.clip(q(P,ck+[.022,-.020,0],.60,.024,.0075)*.9+.55*bl(np.abs(ax-.0105),.0028)*(y>m['nose'][1]+.006)*(y<eL[1]+.004)*front*(z>m['wingL'][2]-.02),0,1)
    # small relief: MB-Lab's own creases, pores, the grain of the lips
    bmp=tex(f"human_{'female' if f else 'male'}_bump.png",uv)-.5; por=np.minimum(fbm(P,.0013,31,2),.4); tz=.45+.9*G(m['nose'],.020,.022)+.7*G(ck,.024,.020)+.5*G([0,eL[1]+.045,0],.05,.025); h=np.zeros((S,S),np.float32); lx=np.arcsin(np.clip(x/max(abs(cor[0])*1.15,1e-3),-1,1)); crease=np.sin(lx*34+1.6*fbm(P,.006,33,2)); h[ix]=bmp*(.0016 if f else .0021)*(1-lip)*(1-inmouth)+por*.000075*tz*(1-lip)*(1-inmouth)+lip*(crease*.00006+.00003*fbm(P,.0011,35,2)); sx,sy=slopes(h,ok,px)
    gl=.25+.30*G([0,m['nose'][1]+.004,0],.010,.020)+.10*G([0,eL[1]+.042,0],.038,.020)+.16*G(ck+[-.002,.012,0],.015,.008)+.10*G(m['chin'],.012)+.44*lip+.20*G(ck+[.010,.015,0],.013,.006)+.20*bl(ed,.0030)*front-.10*G([eL[0]+.020,m['cornerL'][1]+.006,0],.02,.02)+.05*fbm(P,.004,51,2); gl=np.where(inmouth>.5,.9,np.clip(gl,.05,1))*(1-.6*ss(.2,.6,hair)); blood=blood*1.45; sh=np.clip(.5+mel*1.15,0.02,.98)
    st=(ix[0]%2==0)&(ix[1]%2==0); a=occlusion(P[st],N[st],[(V,tri(b.F))],rays=48,reach=.045); g=np.ones((S//2,S//2,1),np.float32); gk=np.zeros((S//2,S//2),bool); g[ix[0][st]//2,ix[1][st]//2,0]=a; gk[ix[0][st]//2,ix[1][st]//2]=1; g=cv2.GaussianBlur(grow(g,gk,8)[...,0],(0,0),1.); ao=np.clip(cv2.resize(g,(S,S))/.96,0,1)
    def fu(v,d): q=np.full((S,S,1),d,np.float32); q[ix[0],ix[1],0]=v; return grow(q,ok,10)[...,0]
    dk=ss(.74,.26,ao[ix])*(1-inmouth)*(earz<.3); sh=sh*(1-.66*dk); blood=blood+.15*dk; mb=mouth_inside(b); A_=lap(len(V),b.F); eg=np.setdiff1d(np.unique((A_[mb]!=0).nonzero()[1]),mb); sh=sh*(1-.50*bl(near(V[eg]),.0016)*(ax<abs(cor[0])+.002)*(1-inmouth)); hs=ss(-.013,.003,ln)*(earz<.35); sh=sh*(1-.16*hs); ao[ix]*=1-.30*hs
    A=[fu(sh,.5),fu(np.clip(.5+blood,0,1),.5),fu(hair,0),fu(lip,0)]; B=[fu(np.clip(.5+sx[ix]/2,0,1),.5),fu(np.clip(.5+sy[ix]/2,0,1),.5),np.where(ok,ao,1),fu(gl,.3)]; C=[fu(liner,0),fu(shade,0),fu(blush,0),fu(cont,0)]; put_quads([cv2.resize(np.asarray(c_,np.float32),(1024,1024),interpolation=cv2.INTER_AREA) if S!=1024 else c_ for c_ in C],OUT+f'{who}.face3.webp',82); print(who,'face',put_quads(A,OUT+f'{who}.face.webp',82)//1024,put_quads([cv2.resize(np.asarray(q,np.float32),(1024,1024),interpolation=cv2.INTER_AREA) if q.shape[0]!=1024 else q for q in B],OUT+f'{who}.face2.webp',80)//1024,'KB'); return A,B+C[:0]
def body(b,lay,S=1024):
    """The body's two pictures. What last night's skin had (knuckles, palms, elbows, knees, nails, plain where underwear is) is carried over point by point; muscles are worked out anew"""
    import skinbake as SB; from uvs import head_uv
    who=b.who; r=np.load(HERE+f'reg_{who}.npz'); Vm,Rr=r['Vm'],r['R']; F=raw(who)['F'][lay.bodyf]; T3=tri(F); T4=tri(lay.FT[lay.bodyf]); vt=lay.TV; Nn=vn(Vm,tri(b.F)); im,hh=raster(lay.UV,T4,np.c_[Vm[vt],Nn[vt],b.V[vt]],S); ok=hh>=0; ix=np.where(ok); P=im[ix][:,:3].astype(float); N=nrm(im[ix][:,3:6].astype(float)); X=im[ix][:,6:9].astype(float)
    gf=ML.gfaces('body'); BF=ML.F[gf]; BT=ML.FT[gf]; t3=tri(BF); t4=tri(BT); k=t3[:,0]!=t3[:,2]; t3,t4=t3[k],t4[k]; D,Q,I,W=dense(Rr,t3,.0024); tr=cKDTree(D); d,j=tr.query(P,k=6); c=(Q[j]*N[:,None]).sum(2); g=j[np.arange(len(P)),(d+.01*(1-c)).argmin(1)]; V1=MH.default_body(who); N1=vn(V1,t3); ii=I[g]; w=W[g][...,None]; Po=(V1[t3[ii]]*w).sum(1); No=nrm((N1[t3[ii]]*w).sum(1)); uv=(ML.VT[t4[ii]]*w).sum(1)
    f=who=='her'; J=lambda n:b.J[BONES.index(n)]; JT=lambda n:b.JT[BONES.index(n)]; mats=[str(m) for m in raw(who)['mats']]; nail=(raw(who)['M'][lay.bodyf]==mats.index('MBLab_nails')); nl=np.r_[nail,nail][hh[ix]].astype(float)
    bm,bb=broad(b,X); red=.5+bb*1.30; mel=.5+bm*1.0; gl=.24+.05*fbm(X,.02,61,2)+.5*nl; dom=b.W.argmax(1); near_=cKDTree(b.V[b.body]).query(X)[1]; DM=dom[b.body[near_]]; up=nrm(vn(b.V,tri(b.F))[b.body[near_]])
    for s_ in 'LR':
        for bn,r_,am in(('lowerarm01',.040,.15),('wrist',.03,.03),('lowerleg01',.055,.13),('foot',.05,.07))+tuple((f'finger{i}-{k}',.0085,.20) for i in range(1,6) for k in(2,3))+tuple((f'finger{i}-1',.012,.22) for i in range(2,6)):
            d_=np.linalg.norm(X-J(f'{bn}.{s_}'),axis=1); red+=am*bl(d_,r_)
            if bn.startswith('finger') and bn[-1]!='1': mel-=.035*bl(d_,.0075)*(up@nrm(np.cross(J('finger2-1.'+s_)-J('wrist.'+s_),J('finger5-1.'+s_)-J('wrist.'+s_)))*(1 if s_=='L' else 1)>-.2)
        for i in range(1,6): red+=.14*bl(np.linalg.norm(X-JT(f'finger{i}-3.{s_}'),axis=1),.012)
        red+=.16*bl(np.linalg.norm(X-JT('toe.'+s_),axis=1),.03); c0,c1=J('clavicle.'+s_),J('upperarm01.'+s_); t_=np.clip(((X-c0)@(c1-c0))/((c1-c0)@(c1-c0)),0,1); red+=.05*bl(np.linalg.norm(X-(c0+t_[:,None]*(c1-c0)),axis=1),.045); gl+=.14*bl(np.linalg.norm(X-c1-[0,.03,0],axis=1),.05)
        a_,b_=J('lowerleg01.'+s_),J('foot.'+s_); t_=np.clip(((X-a_)@(b_-a_))/((b_-a_)@(b_-a_)),0,1); gl+=.16*bl(np.abs(t_-.45),.35)*np.isin(DM,[BONES.index(z+s_) for z in('lowerleg01.','lowerleg02.')])*np.clip(up[:,2],0,1)
    red+=.12*nl; mel+=.05*nl
    st=(ix[0]%2==0)&(ix[1]%2==0); a=occlusion(X[st],up[st],[(b.V,tri(b.F))],rays=48,reach=.09); g_=np.ones((S//2,S//2,1),np.float32); gk=np.zeros((S//2,S//2),bool); g_[ix[0][st]//2,ix[1][st]//2,0]=a; gk[ix[0][st]//2,ix[1][st]//2]=1; ao=np.clip(cv2.resize(cv2.GaussianBlur(grow(g_,gk,8)[...,0],(0,0),1.),(S,S))/.95,0,1)[ix]
    e=np.intersect1d(np.unique(raw(who)['F'][lay.head]),np.unique(F)); w=ss(.075,.0,cKDTree(b.V[e]).query(X)[0]); red=red*(1-w)+w*(.5+bb*1.45); mel=mel*(1-w)+w*(.5+bm*1.15); gl=gl*(1-w)+w*.25
    def fu(v,d0): a=np.full((S,S,1),d0,np.float32); a[ix[0],ix[1],0]=v; return grow(a,ok,10)[...,0]
    A=[fu(np.clip(mel,0,1),.5),fu(np.clip(red,0,1),.5),fu(ao,1),fu(gl,.2)]
    hm,Am=SB.muscles(who,V1,Po,No); H=cv2.GaussianBlur(fu(hm,0),(0,0),1.25); px=np.full((S,S),3e-3,np.float32); px[ix]=(uvm(b.V,T3,lay.UV,T4)/S)[hh[ix]]; px=cv2.GaussianBlur(grow(px[...,None],ok,6)[...,0],(0,0),3); sx,sy=slopes(H,ok,px); cav=np.clip(cv2.GaussianBlur(H,(0,0),9)-H,0,1); G2=lambda a:grow(np.where(ok,a,0)[...,None].astype(np.float32),ok,8)[...,0]
    M=[np.where(ok,np.clip(.5+sx/1.2,0,1),.5),np.where(ok,np.clip(.5+sy/1.2,0,1),.5),np.clip(1-cav*170,0,1),fu(Am,0)]
    print(who,'body',put_quads([np.asarray(a,np.float32) for a in A],OUT+f'{who}.skin.webp',78)//1024,put_quads([np.asarray(a,np.float32) for a in M],OUT+f'{who}.muscle.webp',78)//1024,'KB'); return A,M
if __name__=='__main__':
    for who in [a for a in sys.argv[1:] if a in('her','him')]:
        b=Body(who); L_=Lay(b)
        if 'body' not in sys.argv: head(b,L_,1536)
        A,M=body(b,L_); cv2.imwrite(f'/tmp/paintb-{who}.png',(np.concatenate([np.concatenate(A,1),np.concatenate(M,1)])*255).astype(np.uint8)[::2,::2])
