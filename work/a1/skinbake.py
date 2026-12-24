"""Paints the skin: colour that varies as real skin does, lips, brows, a little stubble, pores, how open to the light. python3 skinbake.py"""
from export_body import *
from garment import raster,grow,occlusion,quads,OUT
from fields import normals,tris
from uvs import head_uv
from hair import Head,smoothstep
import cv2, sys
TX='/home/claude/maker/src3d/mpfb2/src/mpfb/data/textures/'
def cubic(im,u):
    from scipy.ndimage import map_coordinates; H=im.shape[0]; return map_coordinates(im,[(1-u[:,1])*H-.5,u[:,0]*H-.5],order=1,mode='nearest')
def fbm(P,size,seed,octs=3):
    """soft noise in space"""
    from scipy.ndimage import map_coordinates; o=0; a=1; rng=np.random.default_rng(seed)
    for k in range(octs): g=rng.normal(size=(48,48,48)); o=o+a*map_coordinates(g,((P/size*2**k)%47).T,order=1,mode='wrap'); a*=.55
    return o
def nz(h,ok,px):
    gx=np.zeros_like(h);gy=np.zeros_like(h); gx[:,1:-1]=(h[:,2:]-h[:,:-2])/(2*px[:,1:-1]);gy[1:-1]=(h[2:]-h[:-2])/(2*px[1:-1]); er=cv2.erode(ok.astype(np.uint8),np.ones((3,3)))>0; return np.where(er,-gx,0),np.where(er,-gy,0)
def uvm(V,T3,uv,T4):
    """metres to one whole picture width, in the direction the picture is most stretched"""
    e1=V[T3[:,1]]-V[T3[:,0]];e2=V[T3[:,2]]-V[T3[:,0]];d1=uv[T4[:,1]]-uv[T4[:,0]];d2=uv[T4[:,2]]-uv[T4[:,0]];E=(e1*e1).sum(1);F0=(e1*e2).sum(1);G_=(e2*e2).sum(1);D=np.maximum(E*G_-F0*F0,1e-18)
    def gr(a,b): return np.sqrt(np.maximum((a*a*G_-2*a*b*F0+b*b*E)/D,1e-9))
    return 1/np.maximum(gr(d1[:,0],d2[:,0]),gr(d1[:,1],d2[:,1]))
def bump(x,c,w): return np.exp(-((x-c)/w)**2)
def muscles(who,V,P,N_):
    """how much each muscle stands out, in metres, over the body as it is; and which part is the stomach"""
    f=who=='her'; j=lambda b:bone_ht(V,b)[0]; hip=j('upperleg01.L'); sh=j('upperarm01.L'); k=stature(V)/1.8; x,y,z=P.T; ax=np.abs(x); sg=np.sign(x); H_=sh[1]-hip[1]
    fr=smoothstep(-.05,.35,N_[:,2]); bk=smoothstep(.05,-.35,N_[:,2]); W=weights(); from scipy.spatial import cKDTree as T; dom=W.argmax(1)[BODYV][T(V[BODYV]).query(P)[1]]; tor=np.isin(dom,[BONES.index(b) for b in BONES[:6]])
    xi=hip[1]+H_*.63; nav=hip[1]+H_*.285; pub=hip[1]-.045*k; h=np.zeros(len(P)); A=np.zeros(len(P))
    # stomach: two columns, crossed by three bands, narrowing to the bottom
    wob=fbm(P,.05,71,2)*.0035*k; half=np.interp(y,[pub,nav-.06*k,nav,nav+.07*k,xi],[.024,.046,.056,.064,.068])*k*(.90 if f else 1)*(1+.05*np.sin(y*55)); u=ax/half; col=smoothstep(1.18,.66,u)*smoothstep(xi+.030*k,xi-.012*k,y)*smoothstep(pub-.01,pub+.07*k,y)
    # the bands are neither level nor evenly spaced, and the two sides do not quite match
    sh_=np.where(x>0,.0035,-.0025)*k; blk=np.ones(len(P))
    for l,t_,w_,d_ in((nav+.000*k,.05,.0105,.62),(nav+.044*k,.16,.0100,.80),(nav+.094*k,.26,.0095,.72)): blk*=1-bump(y-t_*(ax-.03*k)-sh_-wob,l,w_*k)*d_
    low=smoothstep(nav-.02*k,nav+.02*k,y); mid=1-(.85*low+.25*(1-low))*bump(ax,0,.0095*k); round_=np.clip(1-(np.abs(u-.52)/.62)**2.4,0,1); ab=col*(.0027*round_*(.35+.65*blk*(.45+.55*low))*mid); h+=fr*tor*(ab-.0013*bump(u,1.12,.22)*smoothstep(xi+.01*k,xi-.05*k,y)*smoothstep(pub+.02*k,pub+.08*k,y)); A=np.maximum(A,fr*tor*smoothstep(1.9,1.2,u)*smoothstep(xi+.035*k,xi,y))
    # the V from the hip bones, the slips along the ribs, the flank
    a=np.array([.132*k,hip[1]+.080*k]); b=np.array([.036*k,pub+.010*k]); ab_=b-a; t=np.clip(((ax-a[0])*ab_[0]+(y-a[1])*ab_[1])/(ab_@ab_),0,1); d=(ax-a[0]-t*ab_[0])*ab_[1]/np.hypot(*ab_)-(y-a[1]-t*ab_[1])*ab_[0]/np.hypot(*ab_); h+=fr*tor*(-.0022*bump(d,0,.0095*k)+.0016*bump(d,-.016*k,.012*k))*np.sin(np.pi*np.clip(t*.85+.12,0,1)); A=np.maximum(A,fr*tor*bump(d,0,.03*k))
    for i in range(5): yy=xi+.050*k-i*.027*k; c=(.102+.0085*i)*k; m=.0017*bump(ax,c,.019*k)*bump(y-.62*(ax-c)+wob,yy,.0080*k)*smoothstep(-.03,.0,z); h+=tor*m; A=np.maximum(A,tor*np.clip(m*900,0,1))
    h+=fr*tor*.0012*bump(y-.9*(ax-.09*k),nav+.045*k,.045*k)*bump(ax,.100*k,.022*k)
    if not f: h-=fr*tor*.0010*bump(ax,0,.009*k)*smoothstep(xi,xi+.04*k,y)*smoothstep(sh[1]+.03*k,sh[1]-.02,y)
    # back: the furrow of the spine and the long muscles beside it, the shoulder blade's edge
    h+=bk*tor*(-.0030*bump(ax,0,.011*k)+.0022*bump(ax,.034*k,.020*k))*smoothstep(hip[1]+.02*k,hip[1]+.09*k,y)*smoothstep(sh[1]+.04*k,sh[1]-.05*k,y); h-=bk*tor*.0014*bump(ax-.55*(y-(sh[1]-.13*k)),.060*k,.010*k)*bump(y,sh[1]-.12*k,.05*k)
    # collarbones
    c0,c1=j('clavicle.L'),bone_ht(V,'clavicle.L')[1]; t=np.clip((ax-c0[0])/(c1[0]+.05*k-c0[0]),0,1); cy=c0[1]+.016*k+t*.016*k; h+=smoothstep(0.,.3,N_[:,2]+N_[:,1])*(z>c0[2]-.02)*bump(y,cy,.007*k)*smoothstep(-.1,.1,t)*smoothstep(1.,.8,t)*.0022*(ax<c1[0]+.05*k)*1.; h-=smoothstep(0.,.3,N_[:,2]+N_[:,1])*(z>c0[2]-.02)*bump(y,cy-.014*k,.008*k)*smoothstep(-.1,.1,t)*smoothstep(1.,.8,t)*.0012
    def limb(b0,b1,side):
        a,b=j(b0+side),j(b1+side); d=b-a; L=np.linalg.norm(d); d=d/L; q=P-a; t=(q@d)/L; r=q-np.outer(q@d,d); return t,r/np.maximum(np.linalg.norm(r,axis=1,keepdims=True),1e-6),d,np.linalg.norm(r,axis=1)
    for s,g in(('.L',1),('.R',-1)):
        arm=np.isin(dom,[BONES.index(b+s) for b in('upperarm01','upperarm02','shoulder01')]); t,r,d,_=limb('upperarm01','lowerarm01',s); fw=np.cross(d,[0,0,1.]); fw/=np.linalg.norm(fw); out=fw*np.sign(fw[0]*g); front=np.array([0,0,1.]); cf=r@front; co=r@out
        h+=arm*(.0022*bump(t,.58,.20)*smoothstep(.2,.9,cf)+.0018*bump(t,.52,.20)*smoothstep(.2,.9,-cf)-.0018*bump(cf+.12,0,.16)*bump(t,.60,.22)-.0016*bump(t+.10*cf*cf,.42,.035)*smoothstep(.1,.7,co))
        fa=np.isin(dom,[BONES.index(b+s) for b in('lowerarm01','lowerarm02')]); t,r,d,_=limb('lowerarm01','wrist',s); h+=fa*.0012*bump(t,.25,.2)*np.cos(3*np.arctan2(r@out,r@front))
        th=np.isin(dom,[BONES.index(b+s) for b in('upperleg01','upperleg02')]); t,r,d,_=limb('upperleg01','lowerleg01',s); o=np.array([g*1.,0,0]); cf=r[:,2]; co=r@o; h+=th*(.0024*bump(t,.84,.09)*bump(co,-.45,.35)*(cf>0)+.0020*bump(t,.74,.12)*bump(co,.50,.35)*(cf>0)-.0018*bump(co-.02,0,.12)*bump(t,.72,.16)*(cf>0)-.0020*bump(cf+.05,0,.14)*bump(t,.5,.28)*(co>0))
        ca=np.isin(dom,[BONES.index(b+s) for b in('lowerleg01','lowerleg02')]); t,r,d,_=limb('lowerleg01','foot',s); cf=-r[:,2]; co=r@o; h+=ca*(.0024*bump(t,.26,.13)*smoothstep(.1,.8,cf)*(1-.9*bump(co,0,.13))-.0020*bump(t+.03*co,.46,.035)*smoothstep(.3,.9,cf)+.0014*bump(co,0,.10)*(r[:,2]>.5)*bump(t,.5,.4))
        kn=j('lowerleg01'+s); q=P-kn; h+=.0022*np.exp(-(q[:,0]/.024)**2-((q[:,1]-.012)/.026)**2)*(q[:,2]>.02)*(N_[:,2]>.2)-.0010*np.exp(-(q[:,0]/.03)**2-((q[:,1]+.030)/.010)**2)*(q[:,2]>.02)
    return h,A
def paint(who):
    f=who=='her'; V=default_body(who); H=Head(who); h0=H.h; k=H.k; hf=[];kd=np.load(CACHE+'kd.npy')
    for kn,i in HK: hf.append(bf[isl==i])
    for g in HELP: hf.append(gfaces(g))
    hf=np.concatenate(hf); T3=tris(F[hf]); T4=tris(FT[hf]); ok=T3[:,0]!=T3[:,2]; T3,T4=T3[ok],T4[ok]; used=np.unique(T4); uv=np.zeros((len(VT),2)); uv[used]=head_uv(VT[used],kd[used]); v_of=np.zeros(len(VT),int); v_of[T4]=T3; Nn=normals(V,T3)
    S=1024; lipm=cv2.imread(TX+'mpfb_lips.jpg')[...,0].astype(np.float32)/255; lipm=cv2.GaussianBlur(lipm,(0,0),1.0); A=np.c_[V[v_of],Nn[v_of],VT,kd]; b,hh=raster(uv,T4,A,S); okm=hh>=0; ix=np.where(okm); P=b[ix][:,:3].astype(float); N_=nrm(b[ix][:,3:6]).astype(float); vt=b[ix][:,6:8].astype(float); kind=np.round(b[ix][:,8]); n=len(P)
    # metres a pixel covers here
    e1=uvm(V,T3,uv,T4)/S; pxm=np.full((S,S),1e-3,np.float32); pxm[ix]=e1[hh[ix]]; pxm=cv2.GaussianBlur(grow(pxm[...,None],okm,6)[...,0],(0,0),4)
    q=(P-h0)/k; x,y,z=q.T; ax=np.abs(x); lm=find(V); eye=(lm['left']-h0)/k; lips=(lm['lips']-h0)/k; nose=(lm['nose']-h0)/k; chin=(lm['chin']-h0)/k; skin=kind<=1; front=(N_[:,2]>-.1)&(kind==0)&(z>.03)
    lip=np.where(kind==0,smoothstep(.25,.75,cubic(lipm,vt)),0.); G_=lambda cx,cy,r,ry=None:np.exp(-((ax-cx)/r)**2-((y-cy)/(ry or r))**2)*front
    n1,n2,n3=fbm(P,.018,1),fbm(P,.05,2),fbm(P,.004,3,2)
    red=.045*n1*.35+.05*n2*.35+.02*n3*.3
    red+=.17*G_(.040,nose[1]-.004,.020,.017)+.16*G_(0,nose[1]+.002,.011,.012)+.09*G_(.012,nose[1]-.006,.007)+.10*G_(0,chin[1]+.012,.015)+.10*G_(eye[0],eye[1]+.010,.014,.006)+.07*G_(eye[0],eye[1]-.012,.014,.006)+np.where(kind==1,.20,0)-.06*G_(0,.095,.035,.025)
    sh=.50+.012*n1*.5+.010*n2*.6+.014*n3*.4; sh-=.045*G_(eye[0]-.006,eye[1]-.014,.012,.006)+.03*G_(eye[0],eye[1]+.012,.015,.005); sh+=.018*G_(.038,nose[1]+.012,.016,.010)+.012*G_(0,nose[1]+.022,.005,.016)
    # lash line and the wet inner corner
    # a few freckles and moles
    rng=np.random.default_rng(5 if f else 9); fr=np.where((kind==0)&(z>.06)&(y<eye[1]+.02)&(y>lips[1]-.03))[0]
    for i in rng.choice(fr,26 if f else 14): r=rng.uniform(.0004,.0010); d=np.linalg.norm(P-P[i],axis=1); sh-=rng.uniform(.03,.10)*np.exp(-(d/r)**2)
    # hair painted on: drawn as seen from the front, then laid on the face
    R=2400; W=.17; can=np.zeros((R,R),np.float32); X=lambda a,b:(int((a/W+.5)*R),int((.5-(b-.03)/W)*R)); rb=np.random.default_rng(11)
    ex,ey=eye[0],eye[1]; up=.0185 if f else .0165; th=.0030 if f else .0043
    for sg in(1,-1):
        tt=np.linspace(0,1,400 if f else 520); cx=np.interp(tt,[0,.15,.6,1],[ex-.0185,ex-.013,ex+.010,ex+.0255]); cy=ey+up+np.interp(tt,[0,.2,.62,.85,1],[-.0022,.0002,.0050,.0030,-.0022] if f else [-.0010,.0002,.0028,.0012,-.0030]); wd=th*np.interp(tt,[0,.14,.45,.8,1],[.34,.86,.95,.55,.12])
        for a,b,w,t in zip(cx,cy,wd,tt):
            for _ in range(3):
                o=rb.uniform(-1,1); x0,y0=a+rb.normal(0,.0006),b+o*w; an=np.interp(t,[0,.12,.4,1],[1.25,.85,.35,-.30])-o*.35+rb.normal(0,.12); L=rb.uniform(.0040,.0068)*(1 if t<.8 else .8); p0=X(sg*x0,y0); p1=X(sg*(x0+L*np.cos(an)),y0+L*np.sin(an)); cv2.line(can,p0,p1,float(rb.uniform(.45,1)*min(1,.45+t*4)),1 if f else rb.integers(1,3),cv2.LINE_AA)
    can=cv2.GaussianBlur(can,(0,0),.9); base=cv2.GaussianBlur(can,(0,0),9); can=np.clip(can*.80+base*.55,0,.95); u=((x/W+.5)*R); w=((.5-(y-.03)/W)*R); from scipy.ndimage import map_coordinates; hr=np.where(front&(y>eye[1]+.004),map_coordinates(can,[w,u],order=1,mode='constant'),0)
    if not f: # an evening's shadow
        jaw=smoothstep(lips[1]+.012,lips[1]-.004,y+.35*np.clip(.05-z,0,.1)-.18*np.clip(ax-.028,0,.05))*smoothstep(-.115,-.085,y)*(z>-.012); mou=G_(0,lips[1]+.0125,.022,.0045); a=np.clip(jaw*smoothstep(.012,.022,ax+np.clip(lips[1]-.012-y,0,1)*2)+.85*mou,0,1)*(1-lip); dots=smoothstep(.2,1.6,fbm(P,.0016,21,1)); fine=fbm(P,.0011,22,1); hr=np.maximum(hr,np.clip(a*(.62+.30*smoothstep(-.6,1.2,fine)),0,.95)*(kind==0))
    ln=H.line(P); edge=ln+.0035*fbm(P,.006,41,2)+.0025*fbm(P,.0016,42,1); sc=smoothstep(-.006,.009,edge)*(kind==0)*(y>-.05)*(ax<.0785); sc*=(.72+.28*smoothstep(-.8,.6,fbm(P,.0013,43,1)))*(1-.0*sc); hr=np.where((ln>-.012)&(y>eye[1]+(.036 if f else .034))|((ln>-.012)&(z<.03)),np.maximum(sc,0),hr)
    # the dark line at the roots of the lashes
    for gi in LASH:
        lv=np.unique(F[gfaces(gi)]); t_=cKDTree(P); ey_=np.concatenate([V[np.unique(F[gfaces('helper-l-eye')])],V[np.unique(F[gfaces('helper-r-eye')])]]); de,_=cKDTree(ey_).query(V[lv]); root=V[lv][de<np.quantile(de,.30)]; dr,_=cKDTree(root).query(P); upr=gi.endswith('-2'); hr=np.maximum(hr,np.where(kind==0,np.exp(-(dr/(.0016 if upr else .0011))**2)*((.95 if f else .70) if upr else (.38 if f else .22)),0))
    # pores and lines
    por=fbm(P,.0022,31,2); t=G_(0,nose[1],.016,.02)+.7*G_(.03,nose[1],.02,.02)+.5*G_(0,.08,.04,.03); hgt=np.zeros((S,S),np.float32); hv=por*.000035*(.45+t); ll=np.sin(x*2*np.pi/.0021+1.3*np.sin(y*600)+n1*1.2); hv+=lip*ll*.00006; hv-=np.where(kind==0,1,0)*.0; hgt[ix]=hv; hgt[~okm]=0; sx,sy=nz(hgt,okm,pxm)
    gl=np.where(kind==1,.25,.30)+.28*G_(0,nose[1]+.004,.010,.022)+.22*G_(0,.082,.035,.02)+.10*G_(.036,nose[1]+.016,.014,.010)+.30*lip+.10*G_(eye[0],eye[1]+.010,.012,.005); gl=np.clip(gl+.03*n3,0,1); gl=np.where(kind>=2,.9,gl)
    sh=np.where(kind==0,sh-lip*(.02+.05*np.clip(lips[1]-y,-.004,.004)/.004*-1)+lip*.03*n1*.4,sh); sh=np.where(kind==3,.5-.18*smoothstep(.06,.03,np.abs(z-.06)),sh)
    # openness: the room's light in folds, nostrils, under the brow
    To=tris(F[bf]); To=To[To[:,0]!=To[:,2]]; st=(ix[0]%2==0)&(ix[1]%2==0); a=occlusion(P[st],N_[st],[(V,To)],rays=40,reach=.05); g=np.ones((S//2,S//2,1),np.float32); gk=np.zeros((S//2,S//2),bool); g[ix[0][st]//2,ix[1][st]//2,0]=a; gk[ix[0][st]//2,ix[1][st]//2]=True; g=cv2.GaussianBlur(grow(g,gk,8)[...,0],(0,0),1.2); ao=np.clip(cv2.resize(g,(S,S))/.97,0,1)
    def full(v,d): m=np.full((S,S,1),d,np.float32); m[ix[0],ix[1],0]=v; return grow(m,okm,10)[...,0]
    a_=[full(sh,.5),full(.5+red,.5),full(hr,0),full(lip,0)]; b_=[full(np.clip(.5+sx[ix]/2,0,1),.5),full(np.clip(.5+sy[ix]/2,0,1),.5),np.where(okm,ao,1),full(gl,.3)]
    print(who,'head',quads(a_,OUT+f'{who}.face.webp',74)//1024,quads(b_,OUT+f'{who}.face2.webp',74)//1024,'KB')
    # body
    B=np.array([i for i in bf if i not in set(hf.tolist())]); T3=tris(F[B]);T4=tris(FT[B]); S=512; Nn=normals(V,tris(F[bf])); nail=cv2.GaussianBlur(cv2.imread(TX+'mpfb_fingernails.jpg')[...,0].astype(np.float32)/255,(0,0),1.); v_of[T4]=T3; b,hh=raster(VT,T4,np.c_[V[v_of],Nn[v_of],VT],S); okm=hh>=0; ix=np.where(okm); P=b[ix][:,:3].astype(float); N_=nrm(b[ix][:,3:6]).astype(float); nl=smoothstep(.3,.7,cubic(nail,b[ix][:,6:8].astype(float)))
    n1,n2=fbm(P,.03,1),fbm(P,.12,2); red=.05*n1*.4+.05*n2*.4; sh=.5+.012*n1*.5+.012*n2*.5
    for s in 'LR':
        for bn,r,am in(('lowerarm01',.045,.10),('wrist',.03,.02),('lowerleg01',.06,.10),('foot',.05,.05))+tuple((f'finger{i}-{j}',.010,.16) for i in range(1,6) for j in(2,3))+tuple((f'finger{i}-1',.013,.18) for i in range(2,6)): red+=am*np.exp(-(np.linalg.norm(P-bone_ht(V,f'{bn}.{s}')[0],axis=1)/r)**2)
        red+=.10*np.exp(-(np.linalg.norm(P-bone_ht(V,f'toe.{s}')[1],axis=1)/.03)**2)
    red+=.10*nl; sh+=.035*nl; gl=.22+.55*nl
    h,A=muscles(who,V,P,N_); hm=np.zeros((S,S),np.float32); hm[ix]=h; hm=cv2.GaussianBlur(grow(hm[...,None],okm,8)[...,0],(0,0),1.25); pm=np.full((S,S),3e-3,np.float32); pm[ix]=(uvm(V,T3,VT,T4)/S)[hh[ix]]; pm=cv2.GaussianBlur(grow(pm[...,None],okm,6)[...,0],(0,0),3); sx,sy=nz(hm,okm,pm); cav=cv2.GaussianBlur(hm,(0,0),5)-hm
    G2=lambda v,d:grow(np.where(okm,v,d)[...,None].astype(np.float32),okm,6)[...,0]; Am=np.zeros((S,S),np.float32); Am[ix]=A
    print(who,'muscle',quads([G2(np.clip(.5+sx/1.2,0,1),.5),G2(np.clip(.5+sy/1.2,0,1),.5),G2(np.clip(1-np.clip(cav,0,1)*170,0,1),1),G2(Am,0)],OUT+f'{who}.muscle.webp',76)//1024,'KB')
    a=occlusion(P,N_,[(V,To)],rays=32,reach=.09); ao=np.ones((S,S),np.float32); ao[ix]=np.clip(a/.95,0,1); ao=grow(ao[...,None],okm,6)[...,0]; ao=cv2.GaussianBlur(ao,(0,0),.8)
    print(who,'body',quads([full(sh,.5),full(.5+red,.5),ao,full(gl,.2)],OUT+f'{who}.skin.webp',74)//1024,'KB'); return a_,b_
def nrm(a): return a/np.maximum(np.linalg.norm(a,axis=-1,keepdims=True),1e-9)
if __name__=='__main__':
    for w in sys.argv[1:] or('him','her'):
        a,b=paint(w); cv2.imwrite(f'out/face-{w}.png',(np.concatenate(a[:4]+b[:4],1)*255)[::2,::2])
