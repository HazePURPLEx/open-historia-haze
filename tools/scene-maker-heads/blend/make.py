"""A new face out of the heads there are, with no file from Meshy: python3 make.py KEY [KEY ...]   (what each is made of: recipes.json beside this; how to go about it: README.md)
Writes all the files of a finished head but its ears and its small picture. It needs its line in ../heads.json before."""
import time; from heads import *; import shared,nostrils,rims as RI,sight as SI; from lids import lids_lie,shut_eyes,ring; from head import bodyTone
import fast; fast.use()
RECIPES=json.load(open(HERE+'/recipes.json')); PARTS=('eyes','nose','mouth','jaw'); W3=np.array([.2126,.7152,.0722],np.float32); lum=lambda c:c@W3
def srgb(h): h=h.lstrip('#'); return lin(np.array([int(h[i:i+2],16) for i in(0,2,4)]))
def make(lb,L_,r,key):
    b=lb.b; base=r['base']; own=max(base,key=base.get); norm=lambda d:{k:v/sum(d.values()) for k,v in d.items()}; base=norm(base); parts={p:norm(r[p]) if p in r else base for p in PARTS}; G=lb.shape; w=b.part
    mixX=lambda d,f='X':sum(a*G(k)[f] for k,a in d.items()); XB=mixX(base); P_=XB.copy()
    for i,p in enumerate(PARTS):
        if parts[p] is base: continue
        P_+=w[:,i:i+1]*(mixX(parts[p])-XB)
        for k,a in parts[p].items():
            if G(k)['rest']: P_+=a*G(k)['rest'][p]
        for k,a in base.items():
            if G(k)['rest']: P_-=a*G(k)['rest'][p]
    # away from the mean of all (a mixture of several is nearer to it than any one of them), and by what is asked for
    if not hasattr(lb,'mean'): ks=RECIPES['from'][b.who]; lb.mean=sum(G(k)['X'] for k in ks)/len(ks)
    far_=r.get('own',1.5 if b.who=='her' else 1.3)-1; vx,vy,vz=b.V.T; kf=far_*soft(.2,1.6,vz)*soft(-4.3,-3.5,vy)*(1-.5*w[:,0]); P_=P_+kf[:,None]*(P_-lb.mean)
    D=np.zeros_like(P_)
    for n,v in r.get('by',{}).items(): i=list(L_['N']).index(n); D+=L_['E'][i]*L_['sd'][i]*v
    P_=P_+D
    if r.get('ear'): P_=eared(b,P_,**r['ear'])
    dn=mixX(base,'dn'); own_=1-w.sum(1); N=normals(P_,b.ok); d=own_[:,None]*dn
    for i,p in enumerate(PARTS): d=d+w[:,i:i+1]*mixX(parts[p],'dn')
    N=N+d*r.get('fine',1); N/=np.linalg.norm(N,axis=1,keepdims=True)+1e-9
    # its colours: the even skin of several, in its own tone; what stands on it (pores, brows, lips) of one head for each part
    t=r.get('skin',{}); tex={p:t.get(p,max(parts[p],key=parts[p].get)) for p in PARTS}; tex['base']=t.get('base',own); PIC=lb.picture; want=lin(np.array(r['tone'],float)); m=b.marks(); V=b.V; cheek=(abs(V[:,0])<1.9)&(V[:,2]>2)&(((V[:,1]>1.1)&(V[:,1]<1.7))|((V[:,1]<-.75)&(V[:,1]>-1.3)&(abs(V[:,0])>.95)))
    lows=norm(t.get('low',{tex['base']:1})); low=0
    for k,a in lows.items(): l=PIC(k)['low']; low=low+a*(l-np.median(l[cheek],0))
    low=np.clip(low,-1.2,.6)*r.get('blotch',.8); low=low+np.log(want+.004); T=b.up(low); g_=lambda k:(lambda h:1/(1+.35*max(0,float((np.log(want+.004)-h).mean()))))(np.median(PIC(k)['low'][cheek],0))
    share={'base':b.up(own_)}; share.update({p:b.up(w[:,i]) for i,p in enumerate(PARTS)}); H=np.zeros_like(T); S=np.zeros((len(T),3),np.float32); S0=np.array([0,127.5,127.5],np.float32)
    for p,k in tex.items(): q=PIC(k); hi=q['L']-b.up(q['low']); H+=share[p][:,None]*np.where(hi>0,hi*g_(k),hi*r.get('deep',1)); S+=share[p][:,None]*q['S']
    pos=b.up(P_); bx=b.up(V); x,y,z=bx.T; front=soft(1.9,2.3,z)
    # brows
    bw=front*soft(.30,.42,y)*soft(1.35,1.1,y)*soft(2.0,1.8,abs(x))*soft(.08,.25,abs(x)); dark=np.clip(-lum(H),0,None)*bw; br=r.get('brows',{})
    if br: o=soft(.12,.5,dark)[:,None]; H=H*(1-o)+o*(H*br.get('much',1)); H=H*(1-o)+o*(lum(H)[:,None]+np.log(srgb(br['tone'])/lum(srgb(br['tone']))+.02)*.0+ (np.log(srgb(br['tone'])+.004)-np.log(want+.004)-lum(np.log(srgb(br['tone'])+.004)-np.log(want+.004)))) if 'tone' in br else H
    C=T+H
    # lips
    lp=r.get('lips'); lm=np.clip(lb.lipT,0,1)
    if lp:
        l=lum(C); med=np.median(C[lm>.8],0); to=np.log(srgb(lp)+.004); C=C+lm[:,None]*((to-med))*1.0
    C=np.exp(C)-.004
    # the eyeball as it is on the head that the eyes are of; its iris in the colour asked for
    ek=tex['eyes']; q=PIC(ek); E_=np.exp(q['L'])-.004; ex=b.up(q['X']); rm,ra,_=unpack(P+ek+'.rims.bin'); ball=np.zeros(len(ex),np.float32)
    for s_i,s in((0,1),(1,-1)):   # (the opening of the eye, by its edges)
        R_=ra['rims'][s_i]/255.; gx=np.linspace(.36,1.68,48); xs=ex[:,0]*s; up_,lo_=(np.interp(xs,gx,R_[:,j]*.8-.35) for j in(0,1)); a_,b_=R_[0,2]*1.32+.36,R_[0,3]*1.32+.36; v=soft(-.004,.014,up_-ex[:,1])*soft(-.004,.012,ex[:,1]-lo_)*soft(-.005,.02,xs-a_)*soft(-.005,.02,b_-xs)*(ex[:,2]>2)*(xs>0); ball=np.maximum(ball,v)
    ir=rm['meta'].get('irises') or [q['meta']['iris'][:3]]*2; iris=[ [float(v) for v in ir[0]],[float(v) for v in ir[1]] ]
    if r.get('iris'):
        for s,(ix,iy,rr) in zip((1,-1),iris):
            d=np.hypot(ex[:,0]*s-ix,ex[:,1]-iy)/rr; on=soft(1.07,.95,d)*(ex[:,2]>2)*(ball>.05); l=lum(E_); med=np.median(l[(on>.9)&(d>.5)]); to=srgb(r['iris']); k=np.clip(l/med,0,3.2)**r.get('irisPow',.85); n=to[None]*k[:,None]; e_=E_/np.maximum(l,.004)[:,None]*(lum(to)*k)[:,None]; n=n*.8+e_*.2; ringd=1-.45*soft(.80,.98,d); n*=ringd[:,None]; glint=soft(5,9,l/med); o=(on*(1-glint))[:,None]*.95; E_=E_*(1-o)+n*o
    C=C*(1-ball[:,None])+np.clip(E_*r.get('white',1.08),0,1)*ball[:,None]
    skin=1-np.maximum(np.maximum(ball,lm),soft(.1,.4,dark))
    if r.get('freckles'): C=freckled(b,C,bx,skin,want,**r['freckles'])
    for mole in r.get('moles',[]): mx,my,ms=mole; d=np.hypot(bx[:,0]-mx,bx[:,1]-my)/ms; o=(soft(1.15,.6,d+.18*np.sin(3*np.arctan2(bx[:,1]-my,bx[:,0]-mx)+mx*9))*front*.8)[:,None]; C=C*(1-o)+o*want*np.array([.34,.22,.18])
    for lo_ in r.get('lines',[]):   # (the fine lines of an older head, laid over: whose, how strongly)
        q_=PIC(lo_[0]); hi=q_['L']-b.up(q_['low']); v_=b.down(hi); hi=hi-b.up(b.spread(v_,np.where(b.hit,1.,1e-4),14)) if r['who']=='her' else hi; wh=np.exp(np.clip(lum(hi),-.6,.25)*lo_[1])*1.; o=(front*(1-ball)*(1-lm)*(1-soft(.12,.35,dark))*soft(.62,.3,-lum(hi)))[:,None]; C=C*(1-o)+C*wh[:,None]*o; S=S*(1-o*lo_[2])+(S+(q_['S']-127.5)*np.array([0,1,1],np.float32))*o*lo_[2]
    if r.get('cheeks'): v=r['cheeks']; d=np.exp(-(((abs(x)-1.5)/.62)**2+((y+1.0)/.45)**2))*front*v; C=C*(1-(d[:,None]*np.array([.05,.30,.26])))
    if r.get('lid'): c,v=r['lid']; d=np.exp(-(((abs(x)-1.12)/.58)**2+((y-.26)/.17)**2))*front*v*(1-ball)*(1-soft(.1,.5,dark)); C=C*(1-d[:,None])+C*srgb(c)/want*d[:,None]*1.2
    img=np.zeros((SIZE,SIZE,3),np.uint8); img[b.on]=np.clip(back(C),0,255).round()[:, ::-1]; img=img[b.pad[0],b.pad[1]]
    sl=np.zeros((SIZE,SIZE,3),np.uint8); s_=S.copy(); s_[:,1:]=127.5+(s_[:,1:]-127.5)*r.get('relief',1); s_[:,0]*=r.get('gloss',1)*(1-ball*r.get('wet',0)); sl[b.on]=s_.clip(0,255).round(); sl=sl[b.pad[0],b.pad[1]]
    cv2.imwrite(P+key+'.head-c.webp',img,[cv2.IMWRITE_WEBP_QUALITY,90]); cv2.imwrite(P+key+'.head-n.webp',sl,[cv2.IMWRITE_WEBP_QUALITY,90])
    me=G(own)['meta']; mk=lambda f:(lambda v0:[round(float(v),3) for v in v0])
    ids=b.meta['marks']; at={}
    for n,v in ids.items(): at[n]=P_[v]
    fr=lambda x0,y0,wx=.25:next(float(v.max()) for e in(1,1.5,2,3,5) if len(v:=P_[(abs(P_[:,0]-x0)<wx*e)&(abs(P_[:,1]-y0)<.1*e)&(P_[:,2]>0),2])); f_=np.where((abs(P_[:,0])<.3)&(P_[:,1]<0)&(P_[:,1]>P_[lb.at['lipMid']][1]+.6))[0]; tip=P_[f_[P_[f_,2].argmax()]]; mL,mR=P_[lb.at['mL']],P_[lb.at['mR']]; cx=(mL[0]-mR[0])/2; cy=(mL[1]+mR[1])/2; ly=float(P_[lb.at['lipMid']][1]); chin=float(P_[lb.at['chin']][1])+.25; rd=lambda *v:[round(float(q),3) for q in v]
    k=Pack(); k.meta=dict(key=key,who=b.who,size=round(sum(a*G(h)['meta']['size'] for h,a in base.items())*r.get('size',1),3),bald=True,skin=bodyTone(r['tone']),corner=rd(cx,ly),low=me['low'],at=dict(lips=rd(0,ly,fr(0,ly)),chin=rd(0,chin,fr(0,chin)),nose=rd(*tip),forehead=rd(0,1.25,fr(0,1.25)),crown=rd(0,P_[:,1].max(),0),lobe=rd(*at['lobe']),eye=rd(1,0,fr(1,0))),slopes=b.meta['slopes'],lashes=1,iris=[*[round((iris[0][i]+iris[1][i])/2,3) for i in range(3)],round(float(np.median(lum(srgb(r['iris'])))) if r.get('iris') else q['meta']['iris'][3],4)],eyes=r.get('iris',q['meta'].get('eyes')),sides=.15)
    p3=P_[b.w]; k.add('dark',b.dark); k.add('pos',p3,'q16',4e-4); k.add('nor',np.round(N[b.w]*127).astype(np.int8)); k.add('uv',b.uv16); k.add('I',b.I,'tri'); k.add('lie',lids_lie(p3,b.uv,b.I,img)); k.add('shut',shut_eyes(p3,b.uv,b.I,img)); k.add('ring',ring(p3,b.uv,b.I,img,k.meta['low']-(.4 if b.who=='him' else 0))); n=k.save(P+key+'.head.bin')
    was=SI.irisOf; SI.irisOf=lambda *v:(lambda g:g if g[1][1]<=.106 else was(*v[:-1],(v[-1][0],.055,v[-1][2])))(was(*v))   # (no higher than the irises of the other heads are looked for)
    RI.hintOf=lambda q,*_:r.get('lipsAt'); RI.add(key); SI.add(key); SI.irisOf=was; nostrils.finished(key)
    # as it is mixed with others: it lies on the shared mesh already
    s=lb.shared=getattr(lb,'shared',None) or shared.Shared(b.who); was=shared.rebuilt; shared.rebuilt=lambda *_:dict(X=P_,nor=N[b.w],C=img,S=sl); s.head(key); shared.rebuilt=was; print(key,n,'bytes, the head')
def eared(b,X,size=1,out=0,turn=0,lobe=0):
    """its ears: how large, how far they stand out (radians, turned about their front edge), how far they lean back, how much longer the lobe is"""
    if not hasattr(b,'ear'):
        h,a,_=unpack(P+f'shared.{b.who}.ears.bin'); gone=np.unpackbits(a['gone'],bitorder='little')[:len(b.I)].astype(bool); w=np.zeros(b.n,np.float32); w[b.T[gone].ravel()]=1; w[a['ring']]=0; hard=w>0
        for _ in range(40): w=np.where(hard,1,.3*w+.7*(b.near@w))
        for _ in range(3): w=.5*w+.5*(b.near@w)
        b.ear=np.clip(w,0,1),hard,a['ring'],h['meta']['rings']
    w,hard,ring,n=b.ear; X=X.copy(); r0=0
    for m in n:
        c=X[ring[r0:r0+m]].mean(0); r0+=m; s=np.sign(c[0]); on=(w>0)&(np.sign(X[:,0])==s); Q=(X[on]-c)*[s,1,1]; k=w[on][:,None]; f=Q[hard[on]] ; front=np.quantile(f[:,2],.95); low=f[:,1].min(); high=f[:,1].max()
        Y=Q*size; Y[:,1]-=lobe*.35*soft(0,1,-Y[:,1]/abs(low*size))*1.; co,si=np.cos(turn),np.sin(turn); Y=np.c_[Y[:,0],Y[:,1]*co+Y[:,2]*si,-Y[:,1]*si+Y[:,2]*co]; z=Y[:,2]-front*size; co,si=np.cos(out),np.sin(out); Y=np.c_[Y[:,0]*co-z*si,Y[:,1],Y[:,0]*si+z*co+front*size]; X[on]=c+(Q*(1-k)+Y*k)*[s,1,1]
    return X
def freckled(b,C,bx,skin,want,much=1,seed=1,many=900,size=.017,wide=1.):
    from scipy.spatial import cKDTree; R=np.random.default_rng(seed); x,y,z=bx.T; V=b.V; f=np.where(V[:,2]>1.2)[0]; p=V[R.choice(f,many*8)]+R.normal(0,.02,(many*8,3)); a=abs(p[:,0]); dens=np.exp(-((p[:,1]+.75)/.50)**2)*np.exp(-(a/(1.45*wide))**4)+.16*wide*np.exp(-((p[:,1]-1.1)/.6)**2)+.025*wide*(p[:,1]<-1.4); p=p[R.random(len(p))<dens*.55][:many]; s=size*np.exp(R.normal(0,.42,len(p))); st=R.uniform(.25,1,len(p))**1.3; tr=cKDTree(p); o=np.zeros(len(bx),np.float32); on=np.where((skin>.2)&(z>1))[0]; d,j=tr.query(bx[on],k=3,distance_upper_bound=.07,workers=-1); n=.22*np.sin(bx[on,0]*160+bx[on,1]*90)+.22*np.sin(bx[on,1]*190-bx[on,2]*120)
    for c in range(3): g=np.isfinite(d[:,c]); jj=np.where(g,j[:,c],0); v=np.where(g,st[jj]*soft(1.25,.45,d[:,c]/s[jj]+n*.6),0); o[on]=np.maximum(o[on],v)
    o=(o*skin*.62*much)[:,None]; return C*(1-o)+C*np.array([.60,.40,.30])*o
if __name__=='__main__':
    libs={}
    for key in sys.argv[1:]:
        r=RECIPES['faces'][key]; w=r['who']
        if w not in libs: libs[w]=(Lib(w),learnt(w,RECIPES['from']))
        make(*libs[w],r,key)
