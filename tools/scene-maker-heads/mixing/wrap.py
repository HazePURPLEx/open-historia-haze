"""One mesh wrapped onto another head, and that head's colours and slopes laid out in the mesh's own picture layout. python3 wrap.py template target -> w-target.npz"""
import sys,time,numpy as np,cv2; from scipy.spatial import cKDTree; from scipy.sparse import coo_matrix,diags,identity; from scipy.sparse.linalg import splu,factorized; from scipy.interpolate import RBFInterpolator
from marks import load
from matplotlib.path import Path; from scipy.spatial import ConvexHull
def weld(p): u,i=np.unique(np.round(p,4),axis=0,return_inverse=True); return u,i.ravel()
def normals(V,T):
    c=V[T]; f=np.cross(c[:,1]-c[:,0],c[:,2]-c[:,0]); N=np.stack([sum(np.bincount(T[:,k],f[:,a],len(V)) for k in range(3)) for a in range(3)],1); return N/(np.linalg.norm(N,axis=1,keepdims=True)+1e-12)
def samples(V,N,T,step=.02):
    """Points all over a surface, closer together than `step`, with the triangle and place each is at."""
    c=V[T]; side=np.sqrt(np.max([((c[:,a]-c[:,b])**2).sum(1) for a,b in((0,1),(1,2),(2,0))],0)); k=np.clip(np.ceil(side/step),1,12).astype(int); t=[];b=[]
    for m in np.unique(k):
        on=np.where(k==m)[0]; g=np.array([(i+1/3,j+1/3,m-i-j-2/3) for i in range(m) for j in range(m-i)]+[(i+2/3,j+2/3,m-i-j-4/3) for i in range(m-1) for j in range(m-1-i)])/m; t.append(np.repeat(on,len(g))); b.append(np.tile(g,(len(on),1)))
    t=np.concatenate(t); b=np.concatenate(b); p=(c[t]*b[...,None]).sum(1); n=(N[T[t]]*b[...,None]).sum(1); return p,n/(np.linalg.norm(n,axis=1,keepdims=True)+1e-12),t,b
def onto(p,t,V,T):
    """Where p falls on triangle t (kept inside it)."""
    A,B,C=(V[T[t][:,k]] for k in range(3)); u,v,w=B-A,C-A,p-A; d=lambda x,y:(x*y).sum(1); uu,vv,uv,wu,wv=d(u,u),d(v,v),d(u,v),d(w,u),d(w,v); D=uu*vv-uv*uv+1e-20; b=np.c_[(vv*wu-uv*wv)/D,(uu*wv-uv*wu)/D]; b=np.c_[1-b.sum(1),b].clip(0,None); return b/b.sum(1,keepdims=True)
def ears(V):
    """Three marks on each ear: its top, its outermost and its lowest place."""
    out=[]
    for s in (1,-1):
        x=V[:,0]*s; e=V[(x>2.05)&(abs(V[:,1]+.3)<1.6)&(V[:,2]>-.9)&(V[:,2]<1.9)]; w=x[(V[:,1]>.9)&(V[:,1]<1.1)&(abs(V[:,2]-.6)<.8)].max(); e=e[e[:,0]*s>w+.10 if w<2.6 else slice(None)]; out+=[e[e[:,1].argmax()],e[(e[:,0]*s).argmax()],e[e[:,1].argmin()]]
    return np.array(out)
def crease(V,N):
    """Where the underside of the chin goes over into the neck, in the middle and to the sides."""
    out=[]
    for g in np.radians([-75,-50,-25,0,25,50,75]):   # (each way round the neck: the place under the jaw that lies highest and furthest in)
        d=np.array([np.sin(g),np.cos(g)]); r=V[:,[0,2]]@d; o=abs(V[:,[0,2]]@[d[1],-d[0]]); k=np.where((o<.07)&(r>.5)&(V[:,1]<-1.6)&(V[:,1]>-4.4)&((N[:,[0,2]]@d>.15)|(N[:,1]<-.25)))[0]; chin=V[k][:,1]; e=(V[k,1]*.8-r[k]); low=V[k,1]<np.interp(abs(g),np.radians([0,25,50,75]),[-3.0,-2.95,-2.6,-2.1]); i=k[low][e[low].argmax()]; out.append(V[i])
    return np.array(out)
def mine(A,V,T,wa):
    """What every head takes from the shared mesh as it is, and only put in its place: the ears, and the inside of the nostrils (0 to 1 for each place)."""
    n=len(V); m=np.zeros(n); m[wa[A['dark']>70]]=1; w=np.array([V[(V[:,0]*s>0)&(abs(V[:,1]-.95)<.1)&(abs(V[:,2]-.6)<.8)][:,0].__abs__().max() for s in (1,-1)]).min(); ear=(abs(V[:,0])>w+.02)&(V[:,1]<.7)&(V[:,1]>-1.45)&(V[:,2]<1.9)&(V[:,2]>-1.2)
    E=np.unique(np.sort(np.r_[T[:,[0,1]],T[:,[1,2]],T[:,[2,0]]],1),axis=0); G=coo_matrix((np.ones(2*len(E)),(np.r_[E[:,0],E[:,1]],np.r_[E[:,1],E[:,0]])),shape=(n,n)).tocsr()
    from scipy.sparse.csgraph import connected_components as cc; k=np.where(ear)[0]; l=cc(G[k][:,k],directed=False)[1]; big=np.argsort(-np.bincount(l))[:2]; ear[:]=False; ear[k[np.isin(l,big)]]=True; G=diags(1/np.maximum(np.asarray(G.sum(1)).ravel(),1))@G
    def soften(m,hops): 
        for i in range(hops): m=np.maximum(m,(G@m)*.97)
        return m
    from matplotlib.path import Path; from scipy.spatial import ConvexHull; e_=np.zeros(n)
    for s in (1,-1):
        o=np.where(ear&(V[:,0]*s>0))[0]; h=V[o][:,1:]; h=h[ConvexHull(h).vertices]; h=np.concatenate([np.linspace(h[i],h[(i+1)%len(h)],12) for i in range(len(h))]); k=np.where((V[:,0]*s>1.3)&(abs(V[:,1]+.35)<1.9)&(abs(V[:,2]-.4)<2.2))[0]; d=cKDTree(h).query(V[k][:,1:])[0]; d[Path(h).contains_points(V[k][:,1:])]=0; e_[k]=np.clip(1-d/.60,0,1)
    print('ear places',int(ear.sum()),'nostril places',int(m.sum())); return soften(m,3).clip(0,1),e_*e_*(3-2*e_)
def lift(q,V,N):
    """Marks of the picture straight ahead, put on the head."""
    f=N[:,2]>.05; t=cKDTree(V[f][:,:2]); d,j=t.query(q,k=8); z=V[f][j][...,2]; w=1/(d+.01); front=z.max(1,keepdims=True); w=w*(z>front-.25); return np.c_[q,(z*w).sum(1)/w.sum(1)]
def wrap(a,b,log=print):
    A,B=load(a),load(b); VA,wa=weld(A['p']); VB,wb=weld(B['p']); TA,TB=wa[A['I']],wb[B['I']]; TA0=TA; TA=TA[(TA[:,0]!=TA[:,1])&(TA[:,1]!=TA[:,2])&(TA[:,0]!=TA[:,2])]; NA,NB=normals(VA,TA),normals(VB,TB)
    if (NA*A['n'][np.unique(wa,return_index=True)[1]]).sum(1).mean()<0: raise SystemExit('inside out')
    qa,qb=np.load(f'marks-{a}.npy'),np.load(f'marks-{b}.npy'); keep=np.ones(478,bool); keep[[10,109,338,67,297,103,332]]=True; La,Lb=lift(qa,VA,NA),lift(qb,VB,NB); ok=(NA[cKDTree(VA).query(La)[1],2]>.35)&(NB[cKDTree(VB).query(Lb)[1],2]>.35); La,Lb=La[ok],Lb[ok]; Ea,Eb=ears(VA),ears(VB); log('ears',Ea.round(2).tolist(),Eb.round(2).tolist())
    ex=lambda V:np.array([V[V[:,1].argmax()],V[np.where(abs(V[:,0])<.4,V[:,2],9).argmin()],[0,V[:,1].min()+.3,V[(abs(V[:,1]-V[:,1].min()-.3)<.1)][:,2].min()],[0,V[:,1].min()+.3,V[(abs(V[:,1]-V[:,1].min()-.3)<.1)][:,2].max()]])
    Ka,Kb=crease(VA,NA),crease(VB,NB); log('under the chin\n',np.c_[Ka,Kb].round(2)); nos,ear=mine(A,VA,TA,wa); own=np.maximum(nos,ear); Pa,Pb=np.r_[La,Ea,Ka,ex(VA)],np.r_[Lb,Eb,Kb,ex(VB)]; _,i=np.unique(np.round(Pa/.06),axis=0,return_index=True); X=VA+RBFInterpolator(Pa[i],(Pb-Pa)[i],kernel='linear',smoothing=.02,degree=1)(VA)
    n=len(VA); E=np.unique(np.sort(np.r_[TA[:,[0,1]],TA[:,[1,2]],TA[:,[2,0]]],1),axis=0); ln=np.linalg.norm(VA[E[:,0]]-VA[E[:,1]],axis=1)+.004; w=.02/ln; W=coo_matrix((np.r_[w,w],(np.r_[E[:,0],E[:,1]],np.r_[E[:,1],E[:,0]])),shape=(n,n)).tocsr(); deg=np.asarray(W.sum(1)).ravel(); L=diags(1/deg)@(diags(deg)-W); LL=(L.T@L).tocsc()
    sp,sn,st,sb=samples(VB,NB,TB,.025); tree=cKDTree(np.c_[sp,sn*.25]); be=np.sort(np.r_[TB[:,[0,1]],TB[:,[1,2]],TB[:,[2,0]]],1); u,c=np.unique(be,axis=0,return_counts=True); rim=np.zeros(len(VB),bool); rim[u[c==1].ravel()]=True; rim&=VB[:,1]<-3.8; log('samples',len(sp)); ma=cKDTree(VA).query(np.r_[La,Ka])[1]; Lb=np.r_[Lb,Kb]
    trust=(1-own)*np.clip(np.linalg.norm(VA-[-.87,-2.92,1.45],axis=1)/.25-.6,0,1); tie=diags(1/deg)@W; eyes=np.clip(1.5-np.hypot((abs(VA[:,0])-1.05)/.55,(VA[:,1]-.05)/.33),0,1)*(VA[:,2]>2); eyes=np.maximum(eyes,1.2*np.clip((-2.4-VA[:,1])/.3,0,1)*np.clip((-.05-NA[:,1])/.3,0,1)*(VA[:,2]>.6))   # (and the hollow under the jaw)
    # each ear is laid as a whole where hers is: turned, moved and made larger, not kneaded
    laid=VA.copy()
    laid=VA.copy(); la,lb=(np.array(h['meta']['at']['lobe']) for h in(A,B))   # (by the lobe, which is marked on every head, the top, and how far it stands out)
    for o,s in ((0,1),(3,-1)):
        ta,tb=Ea[o][1:],Eb[o][1:]; va,vb=ta-la[1:],tb-lb[1:]; sc=np.linalg.norm(vb)/np.linalg.norm(va); an=np.arctan2(vb[1],vb[0])-np.arctan2(va[1],va[0]); Ro=np.array([[np.cos(an),-np.sin(an)],[np.sin(an),np.cos(an)]]); side=VA[:,0]*s>0; laid[side]=np.c_[(VA[side][:,0]-(Ea[o][0]+s*la[0])/2)*sc+(Eb[o][0]+s*lb[0])/2,(VA[side][:,1:]-(ta+la[1:])/2)@Ro.T*sc+(tb+lb[1:])/2]; print('ear larger by',round(sc,3),'turned',round(np.degrees(an),1))
    # and each nostril: as a whole, as wide and as deep as hers, a hair further in, so that it never comes through the skin round it
    fast=np.clip((ear-.9)/.1,0,1); inA=np.zeros(n,bool); inA[wa[A['dark']>110]]=True; dB=np.zeros(len(VB)); np.maximum.at(dB,wb,B['dark'] if B['dark'] is not None else 0); inB=dB>(110 if (dB>110).sum()>200 else np.quantile(dB[dB>0],.7))
    both=[]
    for s in (1,-1): p,q=VA[inA&(VA[:,0]*s>0)],VB[inB&(VB[:,0]*s>0)]; k_=np.clip(q.std(0)/p.std(0),.8,1.45); k_=1+(k_-1)*.8; both.append((VA-p.mean(0))*k_+q.mean(0)+[0,.01,0]); print('nostril wider, higher, deeper by',k_.round(2))
    m_=np.clip(VA[:,0]/.30+.5,0,1)[:,None]; m_=m_*m_*(3-2*m_); to=both[0]*m_+both[1]*(1-m_); ins=inA*1.; full=np.zeros(n)
    for i in range(14): ins=np.where(tie@ins<.999,0,ins)*ins; ins=(ins>.5)*1.; full+=ins/14   # (how deep inside: at its rim the nostril goes with the skin of the nose)
    k=inA; laid[k]=to[k]; fast=np.maximum(fast,.12*full*(ear<.5)); print('deep',round(float(full.max()),2))
    hers=np.zeros(len(VB),bool)   # (nothing is drawn to her own ears)
    for s in (1,-1): o=(ear>.999)&(abs(VA[:,0])>2.05)&(VA[:,0]*s>0); h=laid[o][:,1:]; h=h[ConvexHull(h).vertices]; m_=h.mean(0); hers|=(VB[:,0]*s>1.3)&Path((h-m_)*1.10+m_).contains_points(VB[:,1:])
    deep=hers.copy(); deep[wb[(B['dark'] if B['dark'] is not None else np.zeros(len(B['p'])))>70]]=True
    for r,(stiff,times,mark) in enumerate(((3000,4,.3),(300,4,.1),(40,5,.02),(6,4,0),(2,4,0))):
        for _ in range(times):
            N=normals(X,TA); d,j=tree.query(np.c_[X,N*.25],workers=-1); b=onto(X,st[j],VB,TB); t=(VB[TB[st[j]]]*b[...,None]).sum(1); m=(NB[TB[st[j]]]*b[...,None]).sum(1); m/=np.linalg.norm(m,axis=1,keepdims=True)+1e-9
            g=np.clip(((N*m).sum(1)-.2)/.4,0,1)*np.exp(-(np.linalg.norm(t-X,axis=1)/(.5 if r<2 else .25))**2)*~rim[TB[st[j]]].any(1); goal=X+m*((t-X)*m).sum(1)[:,None]*.9+(t-X)*.1
            g=g*trust*(1-.8*np.minimum(eyes,1.2)*(r>=3))*(~deep[TB[st[j]]].any(1))
            Q=diags(g+1e-7); rhs=LL*0; S=(LL*stiff+Q).tolil() if mark else LL*stiff+Q; 
            if mark: M=coo_matrix((np.full(len(ma),mark),(ma,ma)),shape=(n,n)); S=LL*stiff+Q+M; rh=g[:,None]*(goal-X); np.add.at(rh,ma,mark*(Lb-X[ma]))
            else: rh=g[:,None]*(goal-X)
            # (the bend that has been taken stays counted: the whole way from where the first plate laid it)
            rh+=(fast*3)[:,None]*(laid-X); S=S+diags(fast*3); rh=rh-stiff*(LL@(X-X0)) if r or _ else rh; X0=X if not(r or _) else X0; X=X+splu(S.tocsc()).solve(rh)
        N=normals(X,TA); d,j=tree.query(np.c_[X,N*.25],workers=-1); b=onto(X,st[j],VB,TB); t=(VB[TB[st[j]]]*b[...,None]).sum(1); far=np.linalg.norm(t-X,axis=1); face=(X[:,2]>1.5)&(X[:,1]>-3.8); log('round',r,'off by (eye-halves): face median %.4f 99%% %.4f; all median %.4f 99%% %.4f'%(np.median(far[face]),np.quantile(far[face],.99),np.median(far),np.quantile(far,.99)),round(time.time()-T0,1),'s')
    return A,B,VA,wa,TA0,X,VB,wb,TB,(sp,sn,st),nos,ear
T0=time.time()
def raster(uv,T,W):
    """For every point of a picture: which triangle covers it, and where in it."""
    tri=np.full((W,W),-1,np.int32); bar=np.zeros((W,W,3),np.float32); a=uv[T]*W-.5
    for o in (.6,1e-4):   # (first a little past each edge, then exactly)
        for i in range(len(T)):
            q=a[i]; x0,y0=np.maximum(np.floor(q.min(0)).astype(int),0); x1,y1=np.minimum(np.ceil(q.max(0)).astype(int)+1,W); D=(q[1,1]-q[2,1])*(q[0,0]-q[2,0])+(q[2,0]-q[1,0])*(q[0,1]-q[2,1])
            if abs(D)<1e-9 or x1<=x0 or y1<=y0: continue
            Y,X=np.ogrid[y0:y1,x0:x1]; l0=((q[1,1]-q[2,1])*(X-q[2,0])+(q[2,0]-q[1,0])*(Y-q[2,1]))/D; l1=((q[2,1]-q[0,1])*(X-q[2,0])+(q[0,0]-q[2,0])*(Y-q[2,1]))/D; l2=1-l0-l1; e=-min(.8,o*2/max(1,abs(D)**.5)); m=(l0>=e)&(l1>=e)&(l2>=e)
            if m.any(): tri[y0:y1,x0:x1][m]=i; bar[y0:y1,x0:x1][m]=np.stack([l0[m],l1[m],l2[m]],1)
    return tri,bar
def slant(V,T,uv,I):
    """How the picture's two directions lie on each triangle, as the scene maker reckons them."""
    c=V[T]; e1,e2=c[:,1]-c[:,0],c[:,2]-c[:,0]; t=uv[I]; d1,d2=t[:,1]-t[:,0],t[:,2]-t[:,0]; N=np.cross(e1,e2); A=(N**2).sum(1,keepdims=True)+1e-18; p,q=np.cross(e2,N)/A,np.cross(N,e1)/A; gu=p*d1[:,:1]+q*d2[:,:1]; gv=p*d1[:,1:]+q*d2[:,1:]; s=1/np.sqrt(np.maximum((gu**2).sum(1),(gv**2).sum(1))+1e-18)[:,None]; return gu*s,gv*s
if __name__=='__main__':
    a,b=sys.argv[1:3]; A,B,VA,wa,TA,X,VB,wb,TB,(sp,sn,st),nos,ear=wrap(a,b)
    # one spot under the jaw where the shared mesh is creased: evened out (the shared mesh wants mending there itself)
    spot=np.clip(1.6-np.linalg.norm(VA-[-.87,-2.92,1.45],axis=1)/.32,0,1)[:,None]; T_=TA[(TA[:,0]!=TA[:,1])&(TA[:,1]!=TA[:,2])&(TA[:,0]!=TA[:,2])]; E_=np.unique(np.sort(np.r_[T_[:,[0,1]],T_[:,[1,2]],T_[:,[2,0]]],1),axis=0); G_=coo_matrix((np.ones(2*len(E_)),(np.r_[E_[:,0],E_[:,1]],np.r_[E_[:,1],E_[:,0]])),shape=(len(X),)*2).tocsr(); G_=diags(1/np.asarray(G_.sum(1)).ravel())@G_
    for i in range(80): X=X+(G_@X-X)*spot*.7

    import os; f=f'raster-{a}.npz'
    if os.path.exists(f): z=np.load(f); tri,bar=z['tri'],z['bar']
    else: tri,bar=raster(A['uv'],A['I'],2048); np.savez(f,tri=tri,bar=bar)
    print('raster',round(time.time()-T0,1)); on=tri>=0; ti=tri[on]; ba=bar[on].clip(0,1); ba/=ba.sum(1,keepdims=True); N=normals(X,TA[(TA[:,0]!=TA[:,1])&(TA[:,1]!=TA[:,2])&(TA[:,0]!=TA[:,2])]); p=(X[TA[ti]]*ba[...,None]).sum(1); n=(N[TA[ti]]*ba[...,None]).sum(1); n/=np.linalg.norm(n,axis=1,keepdims=True)+1e-9
    d,j=cKDTree(np.c_[sp,sn*.12]).query(np.c_[p,n*.12],workers=-1); t=st[j]; bb=onto(p,t,VB,TB); uv=(B['uv'][B['I'][t]]*bb[...,None]).sum(1)*2048-.5; print('colours found',round(time.time()-T0,1)); m1,m2=(np.zeros((2048,2048),np.float32) for _ in range(2)); m1[on],m2[on]=uv[:,0],uv[:,1]
    C=cv2.remap(B['C'],m1,m2,cv2.INTER_CUBIC); S=cv2.remap(B['S'],m1,m2,cv2.INTER_LINEAR).astype(np.float32)
    gu,gv=slant(VB,TB,B['uv'],B['I']); hu,hv=slant(X,TA,A['uv'],A['I']); s=S[on]; qx,qy=s[:,2]/127.5-1,s[:,1]/127.5-1; ap=np.linalg.norm(p-(VB[TB[t]]*bb[...,None]).sum(1),axis=1); hold=np.exp(-(ap/.035)**2); qx,qy=qx*hold,qy*hold; D=gu[t]*qx[:,None]-gv[t]*qy[:,None]; dot=lambda x,y:(x*y).sum(1); U,Vv=hu[ti],hv[ti]; uu,vv,uvv=dot(U,U),dot(Vv,Vv),dot(U,Vv); det=np.maximum(uu*vv-uvv**2,.05); x_=(vv*dot(D,U)-uvv*dot(D,Vv))/det; y_=(uu*dot(D,Vv)-uvv*dot(D,U))/det; S[on]=np.c_[s[:,0],((1-y_)*127.5).clip(0,255),((x_+1)*127.5).clip(0,255)]; fl=(spot[:,0][TA[ti]]*ba).sum(1)[:,None]; S[on]=np.c_[S[on][:,:1],S[on][:,1:]*(1-fl)+127.5*fl]; S=S.round().astype(np.uint8)
    lin=lambda c:(c/255.)**2.2; near=(ear>.03)&(ear<.6); mv=near[TA].all(1)[ti]; mv[::1]&=True; ca,cb=lin(A['C'][on][mv].astype(float)),lin(C[on][mv].astype(float)); by=np.median(cb,0)/np.median(ca,0); print('skin beside the ears, times',by.round(2)); near=(nos>.03)&(nos<.5); mv=near[TA].all(1)[ti]; by2=np.median(lin(C[on][mv].astype(float)),0)/np.median(lin(A['C'][on][mv].astype(float)),0); print('and beside the nostrils',by2.round(2)); f_=(ear[TA[ti]]*ba).sum(1)[:,None]>0; e=(np.maximum(ear,np.clip((nos-.6)/.4,0,1))[TA[ti]]*ba).sum(1)[:,None]; own=(255*(lin(A['C'][on].astype(float))*np.where(f_,by,by2)).clip(0,1)**(1/2.2)); C[on]=(C[on]*(1-e)+own*e).round().clip(0,255).astype(np.uint8); S[on]=(S[on]*(1-e)+A['S'][on]*e).round().astype(np.uint8)
    # how each corner faces on the original, and its dark nostrils
    k=(np.linalg.norm(A['p'],axis=1)>-1); q=X[wa]; nn=N[wa]; _,j=cKDTree(np.c_[sp,sn*.12]).query(np.c_[q,nn*.12],workers=-1); t=st[j]; bb=onto(q,t,VB,TB); nor=(B['n'][B['I'][t]]*bb[...,None]).sum(1); nor/=np.linalg.norm(nor,axis=1,keepdims=True)+1e-9; h=np.exp(-(np.linalg.norm(q-(VB[TB[t]]*bb[...,None]).sum(1),axis=1)/.025)**2)[:,None]; h*=(1-np.maximum(np.maximum(ear,nos),spot[:,0])[wa])[:,None]; nor=nor*h+nn*(1-h); nor/=np.linalg.norm(nor,axis=1,keepdims=True)+1e-9; dark=A['dark'].astype(float)
    from scipy.ndimage import distance_transform_edt as far; g=far(~on,return_distances=False,return_indices=True); C=C[g[0],g[1]]; S=S[g[0],g[1]]
    np.savez(f'w-{b}.npz',q=q,nor=nor,dark=dark); cv2.imwrite(f'w-{b}.c.png',C); cv2.imwrite(f'w-{b}.n.png',S); print('done',round(time.time()-T0,1))
