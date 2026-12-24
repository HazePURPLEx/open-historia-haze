"""Everything of a person that the page loads, but for clothes and pictures. python3 export2.py her him"""
from paint import *; from pack import Pack; import skeleton as SK; from garment import simplify
from sliders import ends_of
def lash_strips(b):
    """real lashes: thin curved blades from the front edge of each lid, sweeping outwards. Points, faces, the lid point each hangs on, which eye"""
    f=b.who=='her'; V=b.V; e=eyes_of(b); out=[]; rng=np.random.default_rng(3)
    for l in lids(b):
        s=1 if V[l,0].mean()>0 else -1; c=e[0 if s>0 else 1]; q=V[l]; xi=q[:,0]*s; a,z_=xi.argmin(),xi.argmax(); line=np.interp(xi,[xi[a],xi[z_]],[q[a,1],q[z_,1]])
        for upper in((True,False) if f else (True,)):
            U=np.unique(np.r_[l[(q[:,1]>=line) if upper else (q[:,1]<line)],l[a],l[z_]]); U=U[np.argsort(V[U,0]*s)]; P=V[U]; d=np.r_[0,np.cumsum(np.linalg.norm(np.diff(P,axis=0),axis=1))]; n=(150 if f else 76) if upper else 44
            for i in range(n):
                t=np.clip((i+.5)/n+rng.normal(0,.45/n),.10 if upper else .30,.985); x=t*d[-1]; k=np.clip(np.searchsorted(d,x)-1,0,len(U)-2); u=(x-d[k])/(d[k+1]-d[k]); r=P[k]*(1-u)+P[k+1]*u; o=nrm(r-c); r=r+o*.0001
                fan=((t-.34)*1.55+rng.normal(0,.09))*s
                if upper: D=nrm(np.array([np.sin(fan),-.16,np.cos(fan)])+o*.15); L=(.0074 if f else .0056)*np.interp(t,[0,.2,.5,.80,1],[.35,.60,.86,1.08,.92])*rng.uniform(.70,1.10); lift=.52 if f else .34; w=.00015 if f else .00016
                else: D=nrm(np.array([np.sin(fan),-.55,np.cos(fan)])+o*.2); L=.0032*np.interp(t,[0,.5,1],[.5,.85,1.])*rng.uniform(.6,1.1); lift=.10; w=.00009
                side=nrm(np.cross(D,[0,1,0])); m=4 if upper else 2; pts=[r+D*L*(v-.12*v*v)+np.array([0,1.,0])*L*lift*v**2 for v in np.linspace(0,1,m+1)]; pt2=[r+D*L*1.32*(v-.12*v*v)+np.array([0,1.,0])*L*1.32*lift*1.1*v**2 for v in np.linspace(0,1,m+1)]; ring=[]; big=[]
                for g in range(m): wd=w*(1-.72*(g/m)**1.2); ring+=[pts[g]-side*wd,pts[g]+side*wd]; big+=[pt2[g]-side*wd*1.7,pt2[g]+side*wd*1.7]
                ring.append(pts[m]); big.append(pt2[m]); F=[]
                for g in range(m-1): a_=2*g; F+=[(a_,a_+1,a_+2),(a_+1,a_+3,a_+2)]
                F.append((2*m-2,2*m-1,2*m)); out.append((np.array(ring),np.array(F),U[k] if u<.5 else U[k+1],s,np.array(big)-np.array(ring),np.r_[np.repeat(np.arange(m)/m,2),1.]))
    V_=np.concatenate([o[0] for o in out]); n=0; F=[]
    for o in out: F.append(o[1]+n); n+=len(o[0])
    return V_,np.concatenate(F),np.concatenate([np.full(len(o[0]),o[2]) for o in out]),np.concatenate([np.full(len(o[0]),o[3]) for o in out]),np.concatenate([o[4] for o in out]),np.concatenate([o[5] for o in out])
def lid_turn(b,P,s,close=1.):
    """where points near an eye go when it shuts: turned about the eyeball, the upper lid down to the lower"""
    V=b.V; c=eyes_of(b)[0 if s>0 else 1]; l=[x for x in lids(b) if V[x,0].mean()*s>0][0]; q=V[l]-c; xi=q[:,0]*s; a,z_=xi.argmin(),xi.argmax(); ln=np.interp(xi,[xi[a],xi[z_]],[q[a,1],q[z_,1]]); up=q[:,1]>=ln; th=np.arctan2(q[:,1],q[:,2]); o=np.argsort(xi); U=o[up[o]|(o==a)|(o==z_)]; D=o[~up[o]|(o==a)|(o==z_)]
    p=P-c; x=p[:,0]*s; r=np.hypot(p[:,1],p[:,2]); t=np.arctan2(p[:,1],p[:,2]); tu=np.interp(x,xi[U],th[U]); tl=np.interp(x,xi[D],th[D]); tm=tl+.10*(tu-tl); top=tu+.95; bot=tl-.55; near=ss(.026,.017,np.abs(x-(xi[a]+xi[z_])/2))*(p[:,2]>-.002)*ss(.034,.024,r)
    nt=np.where(t>=(tu+tl)/2,tm+(t-tu)*(top-tm)/(top-tu),tm-(tl-t)*(tm-bot)/(tl-bot)); nt=np.where(t>top,t,np.where(t<bot,t,nt)); d=(nt-t)*near*close; k=ss(top,tu,t); r2=r+.0009*np.sin(np.pi*np.clip((t-tu)/(top-tu),0,1))*0; Q=P.copy(); Q[:,1]=c[1]+np.sin(t+d)*r2; Q[:,2]=c[2]+np.cos(t+d)*r2; return Q-P,d
def expressions(b,V,nb):
    """movements of the face for all the points: the first nb are skin"""
    who=b.who; B=sp.load_npz(HERE+f'B_{who}.npz'); d=np.load(HERE+f'reg_{who}.npz'); X=lambda n:np.asarray(B@ML.target('expression/units/caucasian/'+n).astype(float))*1.0; m={k:V[v] for k,v in b.marks.items()}; n=len(b.V); E={}
    skin=np.zeros(n,bool); skin[b.body]=1; N=np.zeros((n,3)); N[b.body]=vn(b.V,tri(b.F))[b.body]
    low=slit_class(b.V,N,b.marks)
    # the jaw: a hinge just before the ears; what lies below the lips goes with it, less and less towards the cheeks
    h=np.array([0,(m['earLowL'][1]+m['earOutL'][1])/2,m['earOutL'][2]+.012]); p=b.V-h; mid=(m['lipU']+m['lipL'])/2; c=m['cornerL']; ax=np.abs(p[:,0]); y=b.V[:,1]; z=b.V[:,2]
    jw=ss(mid[1]+.004,mid[1]-.012,y+np.clip(c[2]-z,0,.09)*-.42+0*ax)*ss(h[2]-.012,h[2]+.022,z)*ss(m['chin'][1]-.055,m['chin'][1]-.012,y-.35*np.clip(z-h[2],0,.1)+.035); nearlip=np.exp(-(np.maximum(np.linalg.norm((b.V-mid)*[.55,1,.8],axis=1)-.004,0)/.017)**2)*skin; jw=jw*(1-nearlip)+low*nearlip; ins=np.zeros(n,bool); ins[mouth_inside(b)]=1; jw=np.where(ins,ss(mid[1]+.002,mid[1]-.006,y),jw)*(skin)
    L=lap(n,b.F); fix=(nearlip>.75)|ins
    for _ in range(14): jw=np.where(fix,jw,jw-.6*(L@jw))
    for _ in range(2): jw=jw-.35*(L@jw)*np.where(low|(nearlip<.3),1,1)*(~ins)
    # corners go half way
    cr=np.exp(-(np.linalg.norm(np.c_[ax-abs(c[0]),y-c[1],(z-c[2])*.7],axis=1)/.0045)**2); jw=jw*(1-cr)+.42*cr; a=np.radians(12.5); co,si=np.cos(a),np.sin(a); O=lambda q,w:np.stack([q[:,0],co*q[:,1]-si*q[:,2],si*q[:,1]+co*q[:,2]],1)
    J=np.zeros((n,3)); J=(O(p,1)-p)*np.clip(jw,0,1)[:,None]; b.jaw=np.clip(jw,0,1); b.hinge=(h,a); r=raw(who); mats=[str(x) for x in r['mats']]; to=np.unique(r['F'][r['M']==mats.index('MBLab_tongue')]); te=np.unique(r['F'][r['M']==mats.index('MBlab_human_teeth')]); J[to]=(O(p,1)-p)[to]*.9; bite=np.median(V[te,1]); b.teeth=te; b.tongue=to; b.lowteeth=te[V[te,1]<mid[1]-.0005*0] ; J[b.lowteeth]=(O(p,1)-p)[b.lowteeth]
    E['open']=J
    E['wide']=.95*X('mouth-retraction')+.35*X('mouth-corner-puller'); E['round']=.72*X('mouth-pursing')+.40*X('mouth-protusion'); E['smile']=1.05*X('mouth-corner-puller')+.25*X('mouth-elevation')+.20*(X('eye-left-slit')+X('eye-right-slit')); E['press']=.9*X('mouth-compression')+.25*X('mouth-pursing')
    P=V[to]; z0,z1=P[:,2].min(),P[:,2].max(); t=np.clip((P[:,2]-z0)/(z1-z0),0,1); reach=max(mid[2]+.013-z1,.012); D=np.zeros((n,3)); my=P[:,1].mean(); D[to]=np.stack([P[:,0]*(-.25*t),.0030*t+(P[:,1]-my)*(-.25*t),reach*t**1.1],1); E['tongue']=D
    E['browUp']=.9*(X('eyebrows-left-up')+X('eyebrows-right-up')); E['frown']=.85*(X('eyebrows-left-down')+X('eyebrows-right-down'))+.2*X('nose-compression')
    for k,s in(('blinkL',1),('blinkR',-1)): D,_=lid_turn(b,b.V,s); D[~skin]=0; E[k]=D
    for k in E:
        if k not in('open','tongue'): E[k][~skin]=0
    return E
REG=['head','ear.L','ear.R','eye.L','eye.R','nose','mouth','neck','torso','upperarm.L','upperarm.R','forearm.L','forearm.R','hand.L','hand.R','thigh.L','thigh.R','lowerleg.L','lowerleg.R','foot.L','foot.R']
def regions(b,V):
    """which part of the body each point belongs to"""
    dom=b.W.argmax(1); r=np.zeros(len(V),int); R_=REG.index; B=BONES
    for i,n in enumerate(B):
        m=dom==i; s=n[-2:] if n[-2:] in('.L','.R') else ''
        r[m]=R_('head') if n=='head' else R_('neck') if n.startswith('neck') else R_('upperarm'+s) if n.startswith('upperarm') else R_('forearm'+s) if n.startswith('lowerarm') else R_('hand'+s) if n.startswith(('wrist','finger')) else R_('thigh'+s) if n.startswith('upperleg') else R_('lowerleg'+s) if n.startswith('lowerleg') else R_('foot'+s) if n.startswith(('foot','toe')) else R_('torso')
    e=eyes_of(b); m={k:V[v] for k,v in b.marks.items()}; h=r==0
    for i,n in((0,'eye.L'),(1,'eye.R')): d=(V-e[i])*[.80,1.15,.8]; r[h&(np.linalg.norm(d,axis=1)<.0205)&(V[:,2]>e[i][2]-.004)]=R_(n)
    for n in 'LR':
        o=m['earOut'+n]; s=np.sign(o[0]); d=np.hypot((V[:,1]-(o[1]+m['earLow'+n][1])/2-.012)/.036,(V[:,2]-o[2]-.002)/.024); r[h&(d<1)&(V[:,0]*s>abs(m['earLow'+n][0])*.90)]=R_('ear.'+n)
    t=m['nose']; r[(r==0)&(np.hypot(V[:,0]/.0195,(V[:,1]-t[1]-.010)/np.where(V[:,1]>t[1],.034,.026))<1)&(V[:,2]>m['wingL'][2]-.006)]=R_('nose'); c=(m['lipU']+m['lipL'])/2; r[(r==0)&(np.hypot(V[:,0]/.032,(V[:,1]-c[1])/.0165)<1)&(V[:,2]>c[2]-.10)]=R_('mouth'); r[b.teeth]=r[b.tongue]=R_('mouth'); return r
def run(who):
    b=Body(who); lay=Lay(b); V=b.V.copy(); n=len(V); E=expressions(b,V,n); S=ends_of(b)   # {slider: (minus, plus)} each (skin, heads, tails)
    lv,lf,lr,ls,lg,lt=lash_strips(b); VA=np.r_[V,lv]; WA=np.r_[b.W,np.eye(len(BONES))[np.full(len(lv),BONES.index('head'))]]; EA={}
    for k,D in E.items():
        x=D[lr]
        if k in('blinkL','blinkR'):
            s=1 if k=='blinkL' else -1; q,_=lid_turn(b,lv,s); rd,ang=lid_turn(b,V[lr],s); c=eyes_of(b)[0 if s>0 else 1]; m=ls==s; p=lv-c; a=ang+(.30*(ang!=0)); y=p[:,1]*np.cos(a)+p[:,2]*np.sin(a); z=-p[:,1]*np.sin(a)+p[:,2]*np.cos(a); w=np.stack([p[:,0],y,z],1)+c-lv; w[~m]=0; x=w
        EA[k]=np.r_[D,x]
    r=raw(who); F=r['F']; mats=[str(m) for m in r['mats']]; M=r['M']
    P=Pack(); hq=lay.head; bq=lay.bodyf; kd=np.zeros(len(VA)); 
    # teeth and tongue: thinned, in the head's mesh
    tf=np.where(M==mats.index('MBlab_human_teeth'))[0]; gf=np.where(M==mats.index('MBLab_tongue'))[0]
    tt=tri(F[tf]); tt=tt[(tt[:,0]!=tt[:,1])&(tt[:,1]!=tt[:,2])&(tt[:,0]!=tt[:,2])]; u,i=np.unique(tt,return_inverse=True); i=i.reshape(-1,3); tl=simplify(V[u],V[u][:,:2]*5,i,vn(V[u],i),np.zeros(len(u),bool),[1500],wn=.004,wuv=.0)[0]; tl=u[tl]
    gt=tri(F[gf]); ht=tri(F[hq]); hu=tri(lay.FT[hq]); used=np.unique(np.concatenate([ht.ravel(),tl.ravel(),gt.ravel(),tri(F[bq]).ravel()])); allp=np.r_[used,np.arange(len(lv))+n]; g=np.full(len(VA),-1); g[allp]=np.arange(len(allp)); P.add('pos',VA[allp],'q16',6e-5)
    ends=[]
    for k,(a,c) in S.items():
        for sg,d in((-1,a),(1,c)):
            if d is None: continue
            D=np.r_[d[0],d[0][lr]][allp]; q=np.round(D/1e-4).astype(int); nz=np.where(np.abs(q).max(1)>0)[0]
            if len(nz)==0: continue
            nm=f'm{len(ends)}'; ends.append(dict(k=k,s=sg,d=d)); 
            if len(nz)>.8*len(allp): P.add(nm+'d',q,'d16')
            else: P.add(nm+'i',nz[:,None],'d16'); P.add(nm+'d',q[nz],'d16')
    P.add('joints',np.c_[b.J,b.JT].astype(np.float32)); P.add('jointEnds',np.stack([np.c_[e['d'][1],e['d'][2]] for e in ends]).astype(np.float32) if ends else np.zeros((0,len(BONES),6),np.float32))
    o,w=top4(WA[allp]); q=np.floor(w*255+.5).astype(int); q[:,0]+=255-q.sum(1); P.add('si',o.astype(np.uint8)); P.add('sw',q.astype(np.uint8)); reg=regions(b,V); reg=np.r_[reg,np.where(ls>0,REG.index('eye.L'),REG.index('eye.R'))]
    def part(T_,U_,name,lite=0,uvs=None):
        """T_: triangles over points, U_: over picture corners"""
        c=np.stack([T_,U_],2).reshape(-1,2); u,inv=np.unique(c,axis=0,return_inverse=True); tr=inv.reshape(-1,3); _,first=np.unique(tr.ravel(),return_index=True); od=tr.ravel()[np.sort(first)]; mp=np.zeros(len(u),int); mp[od]=np.arange(len(od)); u=u[od]; tr=mp[tr]; P.add(name+'V',g[u[:,0]][:,None],'d16'); P.add(name+'I',tr,'tri')
        if lite: X=VA[u[:,0]]; P.add(name+'L',simplify(X,uvs[u[:,1]],tr,vn(X,tr),np.zeros(len(u),bool),[lite],wn=.006,wuv=.05)[0],'tri')
        P.add(name+'R',reg[u[:,0]].astype(np.uint8)); return u
    nv=len(lay.UV); UV=np.r_[lay.UV,np.tile([[.01,.99]],(2,1))]; Th=np.r_[ht,tl,gt]; Uh=np.r_[hu,np.full(tl.shape,nv),np.full(gt.shape,nv+1)]; u=part(Th,Uh,'head',4200,UV); ins=np.zeros(len(VA),bool); ins[mouth_inside(b)]=1; pc=np.where(u[:,1]==nv,2,np.where(u[:,1]==nv+1,3,np.where(ins[u[:,0]],1,0))); P.add('headPart',pc.astype(np.uint8)); P.add('headUv',np.round(np.clip(UV[u[:,1]],0,1)*65535).astype(np.uint16)); m={k:V[v] for k,v in b.marks.items()}
    P.add('headScalp',np.round(ss(-.022,-.012,hairline(b,VA[u[:,0]]))*(pc==0)*(reg[u[:,0]]!=1)*(reg[u[:,0]]!=2)*255).astype(np.uint8)); ns=(m['nose']+m['lipU'])/2; X=VA[u[:,0]]; P.add('headBeard',np.round(ss(.012,-.004,X[:,1]-ns[1]-np.clip((np.abs(X[:,0])-.045)*2.2,0,.06))*255).astype(np.uint8))
    u2=part(tri(F[bq]),tri(lay.FT[bq]),'body',5200,UV); P.add('bodyUv',np.round(np.clip(UV[u2[:,1]],0,1)*65535).astype(np.uint16)); Nb=vn(V,tri(b.F)); pal=np.zeros(len(VA)); dm=b.W.argmax(1); J=lambda x:b.J[BONES.index(x)]
    for s_ in('.L','.R'):
        kn=np.mean([J(f'finger{i}-1{s_}') for i in(2,3,4,5)],0); wr=J('wrist'+s_); th=J(f'finger1-2{s_}'); pn=np.cross(nrm(kn-wr),nrm(J('finger2-1'+s_)-J('finger5-1'+s_))); pn/=np.linalg.norm(pn); pn*=np.sign((th-kn)@pn) or 1; hd=np.isin(dm,[i for i,x in enumerate(BONES) if x.endswith(s_) and x.startswith(('wrist','finger'))]); ft=np.isin(dm,[i for i,x in enumerate(BONES) if x.endswith(s_) and x.startswith(('foot','toe'))]); pal[:n]=np.maximum(pal[:n],hd*ss(-.05,.45,Nb@pn)); pal[:n]=np.maximum(pal[:n],ft*ss(.35,.8,-Nb[:,1]))
    P.add('bodyPalm',np.round(pal[u2[:,0]]*255).astype(np.uint8)); u3=part(lf+n,lf+n,'lash'); P.add('lashUv',np.c_[np.zeros(len(u3)),np.round(lt[u3[:,0]-n]*65535)].astype(np.uint16)); P.add('lashGrow',np.round(lg[u3[:,0]-n]*1e6/50).astype(np.int8 if np.abs(lg).max()*1e6/50<127 else np.int16))
    for k,D in EA.items(): q=np.round(D[allp]/5e-5).astype(int); nz=np.where(np.abs(q).max(1)>0)[0]; P.add('x_'+k+'i',nz[:,None],'d16'); P.add('x_'+k+'d',q[nz],'d16')
    ey=eyes_of(b); ev=np.unique(F[M==mats.index('MBlab_human_eyes')]); er=[(V[ev][V[ev,0]*s>0].max(0)-V[ev][V[ev,0]*s>0].min(0))[:2].mean()/2 for s in(1,-1)]; EY={}
    for i,(nm,s) in enumerate((('left',1),('right',-1))):
        v=ev[V[ev,0]*s>0]; f=[]
        for e in ends: A=V[v]+e['d'][0][v]; f.append([*(((A.min(0)+A.max(0))/2-ey[i]).tolist()),float((A.max(0)-A.min(0))[:2].mean()/2-er[i])])
        EY[nm]=dict(at=ey[i].tolist(),r=float(er[i]),ends=f)
    mk=b.marks; land={}; crown=int(b.body[V[b.body,1].argmax()]); foot=b.body[V[b.body,1].argmin()]; top_e=mk['earOutL']; fore=[i for i in b.body if abs(V[i,0])<.003 and V[i,2]>ey[0][2]-.02]; fore=min(fore,key=lambda i:abs(V[i,1]-ey[0][1]-.045))
    for nm,ids in dict(lips=[mk['lipU'],mk['lipL']],chin=[mk['chin']],forehead=[fore],nose=[mk['nose']],crown=[crown],lobeL=[mk['earLowL']],lobeR=[mk['earLowR']],earL=[mk['earOutL']],earR=[mk['earOutR']]).items(): land[nm]=dict(at=V[ids].mean(0).tolist(),ends=[e['d'][0][ids].mean(0).tolist() for e in ends])
    for nm,s in(('earL',1),('earR',-1)): land[nm]['at']=[land[nm]['at'][0]*.90,land[nm]['at'][1]+.018,land[nm]['at'][2]+.006]
    rest,rad,gi=measure(b,V,b.J,b.JT); re=[];ge=[]
    for e in ends: _,r1,g1=measure(b,V+e['d'][0],b.J+e['d'][1],b.JT+e['d'][2]); re.append([round(r1[x]-rad[x],4) for x in BONES]); ge.append([[round(p-q,4) for p,q in zip(g1[x],gi[x])] for x in gi])
    P.meta=dict(who=who,height=float(V[b.body,1].max()-V[b.body,1].min()),bones=BONES,parents=PAR,ends=[dict(k=e['k'],s=e['s']) for e in ends],expr=list(EA),eyes=EY,land=land,sole=int(g[foot]),crown=int(g[crown]),radii=[rad[x] for x in BONES],radiiEnds=re,girth=gi,girthEnds=ge,regions=REG)
    np.savez(HERE+f'out_{who}.npz',allp=allp,bodyq=bq,headq=hq); print(who,'points',len(allp),'head',len(Th),'body',len(bq)*2,'lash',len(lf),P.save(OUT+f'{who}.bin')//1024,'KB',flush=True)
def measure(b,V,J,JT):
    """as skeleton.py did, for this body"""
    keep=(SK.W,SK.DOM,SK.BV,SK.bone_ht); SK.DOM=b.W.argmax(1); SK.BV=b.body; SK.bone_ht=lambda _,x:(J[BONES.index(x)],JT[BONES.index(x)])
    try: return SK.measure(V,SK.cloth)
    finally: SK.W,SK.DOM,SK.BV,SK.bone_ht=keep
if __name__=='__main__':
    for w_ in sys.argv[1:]: run(w_)
