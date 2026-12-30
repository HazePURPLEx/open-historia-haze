"""From a dropped cloth to the files the page loads: seams, thinning, hems, pictures of folds."""
from cloth import *
from bones import follow, four
from pack import Pack
import struct, io
from PIL import Image
from rays import Rays
UNDER={'her':['bra','croptop'],'him':['trunks','boxers']}

def pieces(f):
    """which piece every triangle belongs to, where nothing joins them"""
    from scipy.sparse import coo_matrix
    from scipy.sparse.csgraph import connected_components
    u,i=np.unique(f,return_inverse=True); i=i.reshape(-1,3); a=np.concatenate([i[:,0],i[:,1]]); b=np.concatenate([i[:,1],i[:,2]]); return connected_components(coo_matrix((np.ones(len(a)),(a,b)),shape=(len(u),)*2),False)[1][i[:,0]]
def unlapped(q,V,T,bin=.01,gap=.006):
    """A front that is open at the top but shut lower down (a long coat's) is one piece, and laid flat its two edges can swing over each other: what is painted along the one then shows on the other as well. They are moved aside by as much as they lap. q: the piece laid flat, V: where it is on the body"""
    x=V[:,0]; e=np.sort(np.r_[T[:,:2],T[:,1:],T[:,[2,0]]],1); shut=e[(x[e[:,0]]*x[e[:,1]]<=0)]
    if not len(shut) or min((x>.01).sum(),(x<-.01).sum())<.2*len(x): return q
    side=np.where(x>=0,1.,-1.)*np.sign(np.corrcoef(x,q[:,0])[0,1]); y=q[:,1]; ends=(np.quantile(y[shut],.002),np.quantile(y[shut],.998)); q=q.copy()
    for at,way in((ends[1],1),(ends[0],-1)):
        up=(y-at)*way; m=(up>0)&(np.abs(x)<.12); n=int(up.max()/bin)+1
        if up.max()<.03: continue
        b=np.minimum((up[m]/bin).astype(int),n-1); l=np.full(n,-9.); r=np.full(n,9.); np.maximum.at(l,b[side[m]<0],q[m,0][side[m]<0]); np.minimum.at(r,b[side[m]>0],q[m,0][side[m]>0]); lap=np.where((l>-9)&(r<9),l-r,-9)
        if lap.max()<=.002: continue
        go=np.maximum.accumulate(np.maximum(lap+gap,0)/2); go=np.convolve(np.r_[0,0,go,go[-1],go[-1]],[.2]*5,'valid') if n>4 else go; go=np.maximum(go,np.maximum(lap+.002,0)/2); print(f'   its edges lapped by {lap.max()*1000:.0f} mm laid flat: moved aside'); q[:,0]+=np.where(up>0,side*np.interp(up,np.r_[0,(np.arange(n)+.5)*bin],np.r_[0,go]),0)
    return q
def cut_charts(V,F_,lab,up,more=()):
    """lab: which pattern piece each triangle is. Gives drawn corners: src point, uv (metres, packed), triangles"""
    src=[];uv=[];tri=[];off=0;ch=[]
    whole=[]   # (the two fronts of an open jacket hang on to nothing of each other: each is a piece of its own, or they would be painted one over the other)
    for k in np.unique(lab):
        f=F_[lab==k]; w=pieces(f); n=np.bincount(w); whole+=[(k,f[w==j]) for j in range(len(n))] if len(n)==2 and n.min()>.3*n.sum() else [(k,f)]
    for k,f in whole:
        u,i=np.unique(f,return_inverse=True); i=i.reshape(-1,3); q=flatten(V[u],i); 
        # keep the picture the right way round
        a=q[i[:,1]]-q[i[:,0]]; b=q[i[:,2]]-q[i[:,0]]
        if (a[:,0]*b[:,1]-a[:,1]*b[:,0]).sum()<0: q[:,0]*=-1
        q=upright(q,V[u],up[k][u] if isinstance(up,dict) and k in up else V[u,1]); q=unlapped(q,V[u],i); ch.append(q); src.append(u); tri.append(i+off); off+=len(u)
    k=len(ch); ch,S=pack_charts(ch+list(more)); return np.concatenate(src),np.concatenate(ch[:k]),np.concatenate(tri),S,ch[k:]

@fj
def _raster(uv,tri,A,S,out,hit):
    for t in range(len(tri)):
        a,b,c=tri[t,0],tri[t,1],tri[t,2]; x0,y0,x1,y1,x2,y2=uv[a,0],uv[a,1],uv[b,0],uv[b,1],uv[c,0],uv[c,1]; d=(x1-x0)*(y2-y0)-(x2-x0)*(y1-y0)
        if abs(d)<1e-14: continue
        for y in range(max(int(np.floor(min(y0,y1,y2)-.5)),0),min(int(np.ceil(max(y0,y1,y2)+.5)),S-1)+1):
            for x in range(max(int(np.floor(min(x0,x1,x2)-.5)),0),min(int(np.ceil(max(x0,x1,x2)+.5)),S-1)+1):
                px,py=x+.5,y+.5; u=((px-x0)*(y2-y0)-(x2-x0)*(py-y0))/d; v=((x1-x0)*(py-y0)-(px-x0)*(y1-y0))/d; e=-.02
                if u>=e and v>=e and u+v<=1-e:
                    w=1-u-v; hit[y,x]=t
                    for k in range(A.shape[1]): out[y,x,k]=A[a,k]*w+A[b,k]*u+A[c,k]*v
def raster(uv,tri,A,S):
    out=np.zeros((S,S,A.shape[1]),np.float32); hit=np.full((S,S),-1,np.int32); _raster((uv*S).astype(np.float64),tri.astype(np.int64),A.astype(np.float64),S,out,hit); return out,hit
def grow(im,ok,n=10):
    """spreads colours past the edges of the pieces so seams never show"""
    im=im.copy(); ok=ok.copy(); K=np.ones((3,3),np.float32)
    for _ in range(n):
        w=cv2.filter2D(ok.astype(np.float32),-1,K,borderType=cv2.BORDER_CONSTANT); s=cv2.filter2D(im*ok[...,None],-1,K,borderType=cv2.BORDER_CONSTANT); s=s.reshape(im.shape); m=(~ok)&(w>0); im[m]=s[m]/w[m][:,None]; ok|=m
    return im
def occlusion(P,Nn,meshes,rays=48,reach=.12,seed=0):
    """how open to the light each point is"""
    sc=Rays(*meshes)
    rng=np.random.default_rng(seed); a=np.zeros(len(P)); t=np.where(np.abs(Nn[:,:1])>.8,np.array([[0,1.,0]]),np.array([[1.,0,0]])); T=np.cross(Nn,t); T/=np.linalg.norm(T,axis=1,keepdims=True); B=np.cross(Nn,T)
    for k in range(rays):
        r=np.sqrt((k+rng.random(len(P)))/rays); ph=2*np.pi*(k*.618+rng.random(len(P))); d=T*(r*np.cos(ph))[:,None]+B*(r*np.sin(ph))[:,None]+Nn*np.sqrt(1-r*r)[:,None]
        h=sc.run(P+Nn*.0012,d)[1]; a+=np.clip(h/reach,0,1)**.5
    return a/rays
def quads(maps,path,q=82):
    S=maps[0].shape[0]; im=np.zeros((2*S,2*S),np.uint8)
    for k,m in enumerate(maps): im[(k//2)*S:(k//2+1)*S,(k%2)*S:(k%2+1)*S]=np.clip(np.round(m*255),0,255)
    Image.fromarray(im).convert('RGB').save(path,quality=q,method=6); return os.path.getsize(path)
def simplify(V,uv,tri,extra,lock,targets,wn=.012,wuv=.25):
    Nn=extra; A=np.c_[Nn*1.,uv*1.].astype(np.float32); W=np.array([wn]*3+[wuv]*2,np.float32)
    lk=lock.astype(np.uint8).tobytes(); lk+=b'\0'*((4-len(lk)%4)%4)
    open(CACHE+f's{os.getpid()}.in','wb').write(struct.pack('<4I',len(V),tri.size,5,len(targets))+np.array([t*3 for t in targets],'<u4').tobytes()+W.tobytes()+V.astype('<f4').tobytes()+A.tobytes()+lk+tri.astype('<u4').tobytes())
    print(subprocess.run(['node',HERE+'/simp.mjs',CACHE+f's{os.getpid()}.in',CACHE+f's{os.getpid()}.out'],capture_output=True,text=True,check=True).stdout.strip())
    b=np.frombuffer(open(CACHE+f's{os.getpid()}.out','rb').read(),'<u4'); n=b[:len(targets)]; o=len(targets); r=[]
    for k in n: r.append(b[o:o+k].reshape(-1,3).astype(int)); o+=k
    return r
def skin_faces(who):
    """the drawn body: its points, and the four corners of every face that is in the files"""
    B=body(who); return B.V,B.Q
def body_low(who):
    """the skin, with the underwear where there is none"""
    B=body(who); return B.allV,B.allT
def inside_of(V,F_,P,N_,back,far):
    """does a line outwards from each point leave through the inner side of this cloth? (An arm beside a shirt is not inside it.)"""
    t,d,_,_=Rays((V,F_)).run(P-N_*back,N_); ok=t>=0; fn=np.cross(V[F_[:,1]]-V[F_[:,0]],V[F_[:,2]]-V[F_[:,0]]); fn/=np.maximum(np.linalg.norm(fn,axis=1,keepdims=True),1e-15); return ok&(d<far)&((fn[np.maximum(t,0)]*N_).sum(1)>.05)
def clear_of_skin(who,P,T_,gap=.0022,rounds=7,pin_rim=True,over=False,bra=True):
    """the thinned cloth is pushed out wherever a point of the body would stand through it"""
    B,Bf=body_low(who); N_=normals(B,Bf); vv=np.unique(skin_faces(who)[1]); u_=len(body(who).V); own=lambda i,y:bra|(i<u_)|(y<1.); vv=vv[own(vv,B[vv,1])]; Bf=Bf[own(Bf.min(1),B[Bf][...,1].min(1))]; Q=np.r_[B[vv],(B[Bf].mean(1))]; M=np.r_[N_[vv],N_[Bf].mean(1)]; M/=np.linalg.norm(M,axis=1,keepdims=True); 
    if over:   # and clear of the underwear that is worn beneath it
        for u in [x for x in UNDER[who] if x!='boxers']+(['jeans','trousers'] if over=='top' else []):   # (boxer shorts are loose: they fold up under trousers and are not drawn there)
            uf=PEOPLE+f'{who}.{u}.bin'
            if os.path.exists(uf): g=load(uf); tr=g['V'][:,0][g['I']]; tr=main_piece(tr[g['part'][g['I']].max(1)==0] if 'part' in g else tr); un=normals(g['pos'],tr); e=np.unique(tr); d_,j_=cKDTree(B[np.unique(Bf)]).query(g['pos'][e]); k_=(un[e]*N_[np.unique(Bf)][j_]).sum(1)>.4; Q=np.r_[Q,g['pos'][e][k_]-un[e][k_]*.0006]; M=np.r_[M,un[e][k_]]
    m=cKDTree(P).query(Q)[0]<.05; Q,M=Q[m],M[m]; P=P.copy(); P0=P.copy()
    for k in range(rounds):
        t,tf,_,_=Rays((P,T_)).run(Q-M*.014,M); ok=t>=0; fn=np.cross(P[T_[:,1]]-P[T_[:,0]],P[T_[:,2]]-P[T_[:,0]]); fn/=np.maximum(np.linalg.norm(fn,axis=1,keepdims=True),1e-15); need=.014+gap-tf; b=ok&(need>0)&(tf<.014+gap)&((fn[np.maximum(t,0)]*M).sum(1)>.2)
        if not b.any(): break
        mv=np.zeros_like(P); w=np.zeros(len(P))
        for c in range(3): i=T_[t[b],c]; d=need[b]+.0004; big=d>w[i]; np.maximum.at(w,i,d)
        acc=np.zeros_like(P); cnt=np.zeros(len(P))
        for c in range(3): np.add.at(acc,T_[t[b],c],M[b]); np.add.at(cnt,T_[t[b],c],1)
        n=acc/np.maximum(np.linalg.norm(acc,axis=1,keepdims=True),1e-9); P=P+n*np.minimum(w,.006)[:,None]
    A=adj(len(P),T_); L=sp.diags(1/np.maximum(np.asarray(A.sum(1)).ravel(),1))@A   # one point alone is never pushed out: that would be a thorn
    for _ in range(2): D=P-P0; l=np.linalg.norm(D,axis=1); P=P0+D*np.minimum(1,(1.6*(L@l)+.0015)/np.maximum(l,1e-9))[:,None]
    return P
def within(V,F_,P,n=42):
    """what share of all directions from a point ends on the inner side of the cloth: 1 well inside a jumper, a half on its edge"""
    i=np.arange(n)+.5; ph=np.arccos(1-2*i/n); th=np.pi*(1+5**.5)*i; D=np.stack([np.cos(th)*np.sin(ph),np.cos(ph),np.sin(th)*np.sin(ph)],1); s=np.zeros(len(P))
    sc=Rays((V,F_)); fn=np.cross(V[F_[:,1]]-V[F_[:,0]],V[F_[:,2]]-V[F_[:,0]])
    for d in D: t=sc.run(P,np.tile(d,(len(P),1)))[0]; s+=(t>=0)&((fn[np.maximum(t,0)]@d)>0)
    return s/n
def fill_in(hit,T_,free,rounds=4):
    """a point missed by its own line but with nearly all its neighbours under the cloth is under it too (not near an edge: `free`)"""
    e=np.concatenate([T_[:,[0,1]],T_[:,[1,2]],T_[:,[2,0]]]); e=np.r_[e,e[:,::-1]]; h=hit.copy(); n=np.bincount(e[:,0],minlength=len(h))
    for _ in range(rounds): c=np.bincount(e[:,0],weights=h[e[:,1]],minlength=len(h)); h|=free&(n>0)&(c>=.6*n)
    return h
def covered(who,V,F_,margin=.024,far=.14,arms=.024):
    """for every face of the body: is it well under this cloth? arms: how much further in from a cuff that begins (a wide sleeve is looked into)"""
    B,T3=body_low(who); Q4=skin_faces(who)[1]; Nn=normals(B,T3)
    vv=np.unique(Q4); P=B[vv]; hit=np.ones(len(vv),bool)
    dr=np.full(len(P),9.)   # (an arm comes a long way out of its hole or its sleeve when it is raised, and one looks up a wide trouser leg when they sit: more of it stays drawn)
    for l in loops(F_): e=arms if (margin>.01 or arms>.03) and abs(V[l,0].mean())>.09 and V[l,1].mean()>.95 else .085 if margin>.01 and V[l,1].mean()<.35 else 0; dr=np.minimum(dr,cKDTree(V[l]).query(P)[0]-e)
    hit=inside_of(V,F_,P,Nn[vv],.004,far)&(dr>margin)
    m=np.zeros(len(B),bool); m[vv]=hit; 
    if NEW: w_=np.where((dr>margin)&~hit)[0]; m[vv[w_]]|=(within(V,F_,P[w_])>.80) if far>.1 and len(w_) else False; fr=np.zeros(len(B),bool); fr[vv]=(dr>margin)&(cKDTree(V).query(P)[0]<.05); m=fill_in(m,T3,fr)
    return m[Q4].all(1)

def on_faces(P,T,Q,k=48):
    """the triangle nearest to each point, and how much of each of its corners. (The three nearest corners will not do: on thinned cloth those of a collar's edge are all at the neck, and it stays up when the shoulder goes down)"""
    A,B,C=P[T[:,0]],P[T[:,1]],P[T[:,2]]; c=(A+B+C)/3; k=min(k,len(T)); i=cKDTree(c).query(Q,k=k)[1].reshape(len(Q),k); best=np.full(len(Q),9.); at=np.zeros(len(Q),int); W=np.zeros((len(Q),3))
    for n in range(k):
        t=i[:,n]; a,b,c_=A[t],B[t],C[t]; u,v,q=b-a,c_-a,Q-a; uu,vv,uv=(u*u).sum(1),(v*v).sum(1),(u*v).sum(1); d=np.maximum(uu*vv-uv*uv,1e-16); x=(vv*(q*u).sum(1)-uv*(q*v).sum(1))/d; y=(uu*(q*v).sum(1)-uv*(q*u).sum(1))/d
        w=np.maximum(np.stack([1-x-y,x,y],1),0); w/=w.sum(1,keepdims=True); r=np.linalg.norm(Q-(a*w[:,:1]+b*w[:,1:2]+c_*w[:,2:]),axis=1); m=r<best-1e-7; best[m]=r[m]; at[m]=t[m]; W[m]=w[m]
    return T[at],W
def unsliver(P,uv,T,flat=.998,rounds=6):
    """On flat cloth the thinning leaves triangles with no height, whose corners lie in one row: over a belly they open as creases. The side two of them share is laid the other way, wherever that makes them rounder and the cloth stays as flat. P, uv: of every corner."""
    T=T.copy()
    def area(a,b,c): return np.cross(P[b]-P[a],P[c]-P[a])
    def least(a,b,c):   # the smallest angle, as its cosine: less is rounder
        e=[P[b]-P[a],P[c]-P[b],P[a]-P[c]]; l=[max(np.linalg.norm(v),1e-9) for v in e]; return max(-(e[i]@e[i-1])/(l[i]*l[i-1]) for i in range(3))
    for _ in range(rounds):
        E={}; done=0; used=set(); e=[P[T[:,(k+1)%3]]-P[T[:,k]] for k in range(3)]; l=[np.maximum(np.linalg.norm(v,axis=1),1e-9) for v in e]; thin=np.max([-(e[k]*e[k-1]).sum(1)/(l[k]*l[k-1]) for k in range(3)],0)>.95   # (only where one of the two is a sliver)
        for t,f in enumerate(T):
            for k in range(3): E.setdefault((min(f[k],f[(k+1)%3]),max(f[k],f[(k+1)%3])),[]).append((t,k))
        for (a,b),w in E.items():
            if len(w)!=2 or not(thin[w[0][0]] or thin[w[1][0]]) or w[0][0] in used or w[1][0] in used: continue
            (t,k),(q,j)=w; a,b,c,d=T[t][k],T[t][(k+1)%3],T[t][(k+2)%3],T[q][(j+2)%3]
            if c==d or (min(c,d),max(c,d)) in E or T[q][j]!=b: continue
            n1,n2,m1,m2=area(a,b,c),area(b,a,d),area(c,d,b),area(d,c,a); s=n1+n2; s=s/max(np.linalg.norm(s),1e-15); L=[np.linalg.norm(v) for v in(n1,n2,m1,m2)]
            if min(L[2:])<1e-8 or m1@s<flat*L[2] or m2@s<flat*L[3] or n1@s<flat*L[0]-1e-9 or n2@s<flat*L[1]-1e-9: continue
            u=lambda x,y,z:(uv[y]-uv[x])[0]*(uv[z]-uv[x])[1]-(uv[y]-uv[x])[1]*(uv[z]-uv[x])[0]
            if u(c,d,b)*u(d,c,a)<=0 or u(c,d,b)*(u(a,b,c)+u(b,a,d))<=0: continue
            if max(least(c,d,b),least(d,c,a))<max(least(a,b,c),least(b,a,d))-1e-4: T[t]=(c,d,b); T[q]=(d,c,a); used|={t,q}; done+=1
        if not done: break
    return T
def finish(who,key,V,F_,lab,up=None,target=9000,light=3000,size=1024,fabric='cotton',tiles=None,hem=.010,thick=.0012,shade=None,part=None,relief=None,meta=None,cover=True,occl=(),q=80,detail=.6,extra_parts=(),flat_from=None,save=True,cover2=None,follows=None,sleeve=None,bare=None,part_of=None,margin=.024,every=.045,dense=None,arms=.024,on_skin=False):
    """on_skin: it lies on the skin at its upper edge, and is not held clear of underwear there (which is not drawn under it). V,F_: dropped cloth, fine. lab: pattern piece of each triangle. relief(P,uv,chart..) not used yet"""
    lies_=on_skin; on_skin=on_skin is not False
    tiles=tiles or dict(cotton=.018,jersey=.022,knit=.05,denim=.020,wool=.022,satin=.02,crepe=.012,leather=.05,rubber=.04)[fabric]; t0=time.time(); up=up or {}; flats=[e for e in extra_parts if 'flat' in e]; src,uvm,tri,S,fl_=cut_charts(V if flat_from is None else flat_from,F_,lab,up,[e['flat'] for e in flats])
    for e,fq in zip(flats,fl_): e['uv']=fq/S
    uv=uvm/S
    X=V[src]; Nf=normals(V,F_); N3=Nf[src]; pt=np.zeros(len(src)) if part is None else part[src]
    if part_of: ls=lab_of(tri,lab,F_,src); pt[np.unique(tri[np.isin(ls,list(part_of))])]=1   # whole pattern pieces in the second colour: {label: 1}
    # open edges and seams stay put
    lock=np.zeros(len(src),bool)
    if (meta or {}).get('slot') not in('shoes','under'):   # a point every few centimetres (`every`) always stays: on flat cloth the thinning would leave slivers as long as a hand, and the light breaks on them
        one=np.bincount(src)[src]==1; b_=np.floor(uvm/every); q_=np.linalg.norm(uvm-(b_+.5)*every,axis=1); o_=np.where(one&(q_<.008))[0]; o_=o_[np.argsort(q_[o_])]; lock[o_[np.unique(b_[o_]@[1.,1e4],return_index=True)[1]]]=True
        if dense: f_,w_=dense; b_=np.floor(uvm/w_); q_=np.linalg.norm(uvm-(b_+.5)*w_,axis=1); o_=np.where(one&f_(X)&(q_<w_*.6))[0]; o_=o_[np.argsort(q_[o_])]; lock[o_[np.unique(b_[o_]@[1.,1e4],return_index=True)[1]]]=True   # (more of them where it bends sharply: dense=(which places, how far apart))
    low,lo2=simplify(X,uv,tri,N3,lock,[target,light])
    if NEW: lo2,=simplify(X,uv,low,N3,lock,[int(light*1.5)],wuv=1.)   # the light one is thinned from the drawn one, and may not fold its pattern
    use=np.unique(np.concatenate([low.ravel(),lo2.ravel()])); mp=np.full(len(src),-1); mp[use]=np.arange(len(use)); low,lo2=mp[low],mp[lo2]; cs=src[use]; cuv=uv[use]; cpt=pt[use]
    gsrc,gi=np.unique(cs,return_inverse=True); P=V[gsrc]
    if cover is not False and not (NEW and (meta or {}).get('slot')=='shoes'): P=clear_of_skin(who,P,gi[low],pin_rim=True,over=NEW and not on_skin and (meta or {}).get('slot')!='under' and ((meta or {}).get('slot') or True),rounds=14 if NEW else 7,bra=not on_skin)
    low,lo2=unsliver(P[gi],cuv,low),unsliver(P[gi],cuv,lo2)
    # pictures: the fine cloth against the thin mesh, piece by piece
    gn=normals(P,gi[low]); hi,hh=raster(uv,tri,np.c_[N3,X],size)
    A=np.c_[gn[gi],P[gi]]; lo_,lh=raster(cuv,low,A,size); ok=(hh>=0)&(lh>=0)
    qh,ql=hi[...,:3],lo_[...,:3]; ok&=(qh*ql).sum(2)>.35*np.maximum(np.linalg.norm(qh,axis=2)*np.linalg.norm(ql,axis=2),1e-9)   # (where the thin mesh cuts across a fold there is nothing to say: filled from round it)
    nh=hi[...,:3]; nh/=np.maximum(np.linalg.norm(nh,axis=2,keepdims=True),1e-9); nl=lo_[...,:3]; nl/=np.maximum(np.linalg.norm(nl,axis=2,keepdims=True),1e-9)
    T3=low; e1=P[gi[T3[:,1]]]-P[gi[T3[:,0]]]; e2=P[gi[T3[:,2]]]-P[gi[T3[:,0]]]; d1=cuv[T3[:,1]]-cuv[T3[:,0]]; d2=cuv[T3[:,2]]-cuv[T3[:,0]]; det=d1[:,0]*d2[:,1]-d1[:,1]*d2[:,0]; det=np.where(np.abs(det)<1e-14,1e-14,det)
    Tt=(e1*d2[:,1:2]-e2*d1[:,1:2])/det[:,None]; Bt=(e2*d1[:,0:1]-e1*d2[:,0:1])/det[:,None]; h=np.maximum(lh,0); T_=Tt[h];B_=Bt[h]
    T_-=nl*(T_*nl).sum(2,keepdims=True); B_-=nl*(B_*nl).sum(2,keepdims=True); m=np.maximum(np.linalg.norm(T_,axis=2),np.linalg.norm(B_,axis=2))[...,None]+1e-12; T_/=m; B_/=m
    z=np.maximum((nh*nl).sum(2),.25); sx=(nh*T_).sum(2)/z; sy=(nh*B_).sum(2)/z
    # openness
    pix=np.where(ok); Pp=hi[pix][:,3:6].astype(float); Np=nh[pix].astype(float); step=2 if size>=1024 else 1
    sel=((pix[0]%step==0)&(pix[1]%step==0)); Bv,Bf=body_low(who); ao=np.ones((size,size),np.float32); a=occlusion(Pp[sel],Np[sel],[(V,F_),(Bv,Bf)]+list(occl)); g=np.zeros((size//step,size//step,1),np.float32); gk=np.zeros((size//step,size//step),bool); g[pix[0][sel]//step,pix[1][sel]//step,0]=a; gk[pix[0][sel]//step,pix[1][sel]//step]=True
    g=grow(g,gk,8); g=cv2.GaussianBlur(g[...,0],(0,0),1.1); ao=cv2.resize(g,(size,size),interpolation=cv2.INTER_LINEAR); ao=np.clip(ao/np.quantile(a,.93),0,1)
    ctx=dict(uv=uv,uvm=uvm,S=S,size=size,pos=hi[...,3:6],nor=nh,ok=ok,ao=ao,sx=sx,sy=sy,lab=np.where(hh>=0,lab_of(tri,lab,F_,src)[np.maximum(hh,0)],-1),px=S/size)
    sh=np.full((size,size),.5,np.float32)
    if shade is not None: r=shade(ctx); sh=r[0] if isinstance(r,tuple) else r; 
    if shade is not None and isinstance(r,tuple): sx=sx+r[1]; sy=sy+r[2]
    M=np.stack([np.clip(sx/3+.5,0,1),np.clip(sy/3+.5,0,1),ao,sh],2); M[~ok]=(.5,.5,1,.5)
    for e in flats:   # their own light and dark: how open they are, and what was painted on them (sh, one number a point)
        Ne=normals(e['V'],e['F']); ae=np.clip(occlusion(e['V'],Ne,[(V,F_),body_low(who)]+[(q['V'],q['F']) for q in extra_parts])/np.quantile(a,.93),0,1); r_,h_=raster(e['uv'],e['F'],np.c_[ae,e.get('sh',np.zeros(len(ae)))+.5],size); k_=(h_>=0)&~ok; M[k_,0]=M[k_,1]=.5; M[k_,2]=r_[k_,0]; M[k_,3]=r_[k_,1]
        if e.get('paint'): q_=raster(e['uv'],e['F'],e['flat'],size)[0][k_]; a_,b_,c_=e['paint'](q_[:,0],q_[:,1]); M[k_,3]=np.clip(M[k_,3]+a_,0,1); M[k_,0]=np.clip(.5+b_,0,1); M[k_,1]=np.clip(.5+c_,0,1)
        ok=ok|k_
    M=grow(M,ok,12)
    M=M[::1]; mn=f'{who}.{key}.webp'; nb_=quads([M[...,i] for i in range(4)],OUT+mn,q) if save else 0
    # hems: the edge is turned in, so cloth has a thickness
    hid=[np.zeros(len(low),bool),np.zeros(len(lo2),bool)]
    for e in extra_parts:   # what is right under a pocket is never seen, and came through it wherever something pressed on both: the page leaves it out (`hid`, `hidL`: a bit for every triangle)
        if e.get('hides') is not None: near_=cKDTree(e['V'][e['hides']]).query(P[gi])[0]<.014; hid=[a_|near_[t_].all(1) for a_,t_ in zip(hid,(low,lo2))]
    I=low.copy(); pos=P.copy(); V_=gi.copy(); U=cuv.copy(); PT=cpt.copy(); I2=lo2.copy()
    if hem:
        gt=gi[low]; ad=[]; behind=[]
        cor={}  # an edge's two corners, for its uv
        for t in low:
            for k in range(3): cor[(gi[t[k]],gi[t[(k+1)%3]])]=(t[k],t[(k+1)%3])
        full=normals(P,gt); hr=[]; ft=cKDTree(V); fn=normals(V,F_)
        for r in loops(gt):
            n=len(r); p=P[r]; nn=np.where(np.array([[full[r[k]]@(full[r[k-1]]+full[r[(k+1)%n]])] for k in range(n)])<1.2,np.roll(full[r],1,0)+np.roll(full[r],-1,0),full[r]); nn/=np.maximum(np.linalg.norm(nn,axis=1,keepdims=True),1e-9); tg=np.roll(p,-1,0)-np.roll(p,1,0); tg/=np.maximum(np.linalg.norm(tg,axis=1,keepdims=True),1e-9); inw=np.cross(nn,tg); inw/=np.maximum(np.linalg.norm(inw,axis=1,keepdims=True),1e-9)
            # (nn: which way is out at the edge. Where one point of it is on a tiny folded triangle its neighbours say so, or the strip would come through as a dark nick)
            _,j0=ft.query(p+inw*hem); deep=V[j0]-fn[j0]*(thick*1.5+(.0028 if NEW else .0012))
            if NEW:   # behind the thin mesh that is drawn, not only behind the fine cloth it was made from
                sl=Rays((P,gt)); X_=p+inw*hem; h_=sl.run(X_+nn*.012,-nn)[1]; g_=h_<.030; deep[g_]=(X_+nn*.012-nn*(h_[:,None]+thick*1.5+.0028))[g_]
            
            for _ in range(8): deep=deep*.5+.25*(np.roll(deep,1,0)+np.roll(deep,-1,0))
            if NEW:   # evened out, it may have come through in a crease: back behind the cloth, wherever that is
                h_=sl.run(deep+nn*.014,-nn)[1]; deep=deep-nn*np.where(h_<.045,np.maximum(0,h_+.0030-.014),0)[:,None]
            b=len(pos); pos=np.concatenate([pos,p-nn*thick*1.6-inw*.0002,deep]); c0=len(V_); k=np.arange(n); 
            if NEW:   # which bit of the drawn cloth each of them is behind: it goes wherever that goes
                ot,of,ou,ov=sl.run(deep+nn*.020,-nn); h_=(ot>=0)&(of<.032); q_=np.where(h_[:,None],gt[np.maximum(ot,0)],r[:,None] if isinstance(r,np.ndarray) else np.array(r)[:,None]); w_=np.where(h_[:,None],np.stack([1-ou-ov,ou,ov],1),[1.,0,0]); one=np.repeat(np.array(r)[:,None],3,1)
                behind.append(np.c_[b+k,one,np.tile([255,0,0],(n,1))]); behind.append(np.c_[b+n+k,q_,np.round(np.clip(w_,0,1)*255)])
            cu=np.array([cor[(r[j],r[(j+1)%n])][0] for j in range(n)]); uu=cuv[cu]
            # the first ring again, so the edge is crisp
            V_=np.concatenate([V_,b+k,b+n+k]); U=np.concatenate([U,uu,uu]); PT=np.concatenate([PT,cpt[cu],cpt[cu]])
            j=(k+1)%n; q0=cu; 
            # corners of the outer edge as drawn on it (may differ from cu at a seam)
            o0=np.array([cor[(r[a],r[(a+1)%n])][0] for a in range(n)]); o1=np.array([cor[(r[a],r[(a+1)%n])][1] for a in range(n)])
            A0=c0+k;A1=c0+j;C0=c0+n+k;C1=c0+n+j
            keep=np.ones(n,bool)
            if NEW and on_skin:   # at the peak a thin strap is sewn to, the turned-in strip can't lie behind the cloth all over, and came through as a dark nick: that bit of it is left out
                e0=p-nn*thick*1.6; m_=fn[j0]
                for u_ in(.3,.5,.7,.85,1.):
                    for v_ in(0.,.25,.5,.75,1.): e_=e0*(1-u_)+deep*u_; h_=sl.run(e_*(1-v_)+np.roll(e_,-1,0)*v_+m_*.014,-m_)[1]; keep&=~(h_>.0136)|(h_>.030)
            hr.append(np.concatenate([np.stack([o1,o0,A0],1),np.stack([o1,A0,A1],1),np.stack([A1,A0,C0],1)[keep],np.stack([A1,C0,C1],1)[keep]]))
        if hr: I=np.concatenate([I]+hr); 
    for ep in extra_parts:  # ready-made pieces: buttons and the like: dict(V,F,uv,part)
        b=len(pos); c=len(V_); pos=np.concatenate([pos,ep['V']]); V_=np.concatenate([V_,b+np.arange(len(ep['V']))]); U=np.concatenate([U,ep.get('uv',np.full((len(ep['V']),2),.0005))]); PT=np.concatenate([PT,np.full(len(ep['V']),ep.get('part',2))]); I=np.concatenate([I,ep['F']+c]); I2=np.concatenate([I2,ep['F']+c]) if ep.get('light') else I2
    slot_=(meta or {}).get('slot'); GW=None
    if slot_ not in('shoes','under') or follows is not None:   # which bones every point follows; what was added goes with the cloth beside it, a hem with the cloth before it
        fw=follow(who,V,F_,slot_,sleeve,**(follows or (dict(hangs=True) if (meta or {}).get('falls') else {}))); GW=np.zeros((len(pos),fw.shape[1])); GW[:len(gsrc)]=fw[gsrc]
        if hem and behind: bh_=np.concatenate(behind).astype(int); GW[bh_[:,0]]=(GW[bh_[:,1:4]]*(bh_[:,4:]/255.)[...,None]).sum(1)
        b=len(P)+(sum(2*len(r) for r in loops(gi[low])) if hem else 0)
        for ep in extra_parts: 
            vq=ep['V']; dd,j=(ft if hem else cKDTree(V)).query(vq,k=4); w_=1/(dd+.002); w_/=w_.sum(1,keepdims=True); X_=(fw[j]*w_[...,None]).sum(1); X_=X_.mean(0)[None].repeat(len(vq),0) if ep.get('stiff',ep.get('part',2)==2) else X_
            if ep.get('neck'): B_=body(who); bu=np.unique(B_.bodyT); dd,j=cKDTree(B_.V[bu]).query(vq,k=8); w_=1/(dd+.003); w_/=w_.sum(1,keepdims=True); Y_=(B_.W[bu][j]*w_[...,None]).sum(1); k_=np.clip((cKDTree(V).query(vq)[0]-.003)/.045,0,1)[:,None]; X_=X_*(1-k_)+Y_*k_
            if ep.get('body'):   # ('skin': a thin strap goes wherever the skin under it goes, up with an arm too, or it is under it when she raises one)
                B_=body(who); bu=np.unique(B_.bodyT); dd,j=cKDTree(B_.V[bu]).query(vq,k=8); w_=1/(dd+.003); w_/=w_.sum(1,keepdims=True); Y_=(B_.W[bu][j]*w_[...,None]).sum(1); skin_=ep['body']=='skin'
                Y_=Y_ if skin_ else Y_*[0 if n_.startswith(('upperarm','lowerarm','neck')) else 1 for n_ in B_.BONES]; Y_/=np.maximum(Y_.sum(1,keepdims=True),1e-9); k_=np.clip((cKDTree(V).query(vq)[0]-.004)/(.04 if skin_ else .05),0,1)[:,None]; X_=X_*(1-k_)+Y_*k_
                if skin_:   # evenly along it and all its width as one, and by the same four bones from end to end (a fifth would be dropped where it is least, and the strap had a kink there): the shoulder's own share goes half to the arm and half to the collar bone
                    X_=ndi.gaussian_filter1d(X_.reshape(4,-1,X_.shape[1]).mean(0),1.6,axis=0,mode='nearest'); N_=list(B_.BONES); sd=max(('.L','.R'),key=lambda q:X_[:,N_.index('clavicle'+q)].sum()); to=[N_.index(n_) for n_ in('spine02','spine01','upperarm01'+sd,'clavicle'+sd)]; Y_=X_.copy(); X_=np.zeros_like(Y_)
                    for b_ in range(len(N_)):
                        n_=N_[b_]
                        for t_,w_ in(((to[2],.5),(to[3],.5)) if n_.startswith('shoulder01') else ((b_,1),) if b_ in to else ((to[2],1),) if n_.startswith('upperarm') else ((to[3],1),) if n_.startswith('neck') else ((to[0],1),)): X_[:,t_]+=Y_[:,b_]*w_
                    X_=np.tile(X_,(4,1))
            GW[b:b+len(vq)]=X_; b+=len(vq)
    if hem and len(extra_parts):   # what is sewn on goes wherever the cloth under it goes; a button goes as one
        b=len(P)+sum(2*len(r) for r in loops(gi[low]))
        for ep in extra_parts:
            n_=len(ep['V'])
            if not (ep.get('body') or ep.get('neck')):
                Q_=ep['V'] if not ep.get('stiff',ep.get('part',2)==2) else np.repeat(ep['V'].mean(0)[None],n_,0); j,w_=on_faces(P,gi[low],Q_); w_=np.round(w_*254).astype(int); w_[:,0]=255-w_[:,1]-w_[:,2]; behind.append(np.c_[b+np.arange(n_),j,w_])
            b+=n_
    K=Pack(); 
    # order the drawn corners by first use: squeezes better
    fu=np.full(len(V_),-1); fl=I.ravel(); _,fi=np.unique(fl,return_index=True); od=fl[np.sort(fi)]; rest=np.setdiff1d(np.unique(I2),od); od=np.concatenate([od,rest]).astype(int); fu[od]=np.arange(len(od)); I=fu[I]; I2=fu[I2]; V_=V_[od];U=U[od];PT=PT[od]
    g2=np.full(len(pos),-1); _,fi=np.unique(V_,return_index=True); go=V_[np.sort(fi)]; g2[go]=np.arange(len(go)); pos=pos[go]; V_=g2[V_]; GW=None if GW is None else GW[go]
    if NEW and hem and behind: bh=np.concatenate(behind).astype(int); bh=bh[g2[bh[:,0]]>=0]; assert (g2[bh[:,:4]]>=0).all(); K.add('behind',g2[bh[:,:4]],'d16'); K.add('behindW',bh[:,4:].astype(np.uint8))
    K.add('pos',pos,'q16',6e-5); K.add('V',V_[:,None],'d16'); K.add('uv',np.round(np.clip(U,0,1)*32767).astype(np.int64)[:,:],'d16'); K.add('I',I,'tri'); K.add('L',I2,'tri')
    if hid[0].any(): K.add('hid',np.packbits(np.r_[hid[0],np.zeros(len(I)-len(hid[0]),bool)],bitorder='little')); K.add('hidL',np.packbits(np.r_[hid[1],np.zeros(len(I2)-len(hid[1]),bool)],bitorder='little'))

    if NEW: fn_=normals(V,F_); K.add('tn',np.round(fn_[cKDTree(V).query(pos)[1]]*127).astype(np.int8))   # which way is out at each point, for the hems that are turned in as well
    fr_=np.zeros(len(g2),np.uint8); b=len(P)+(sum(2*len(r) for r in loops(gi[low])) if hem else 0)
    for ep in extra_parts: fr_[b:b+len(ep['V'])]=1 if ep.get('free') else 0; b+=len(ep['V'])
    if on_skin: K.add('lies',np.round(lies_[cKDTree(V).query(pos)[1]]*255).astype(np.uint8))   # how much each point lies on her skin, whatever her shape (lieOn, nape.js)
    if fr_.any(): K.add('free',np.packbits(fr_[go],bitorder='little'))   # (a collar is never pushed in under a jacket)
    if GW is not None: si_,sw_=four(GW); K.add('si',si_); K.add('sw',sw_)
    if PT.any(): K.add('part',np.round(PT).astype(np.uint8))
    if cover is not False: tight=dict(far=.03) if (meta or {}).get('slot')=='under' else {}; c=covered(who,V,F_,margin=margin,arms=arms,**tight) if cover is True else cover; K.add('cover',np.packbits(c,bitorder='little')); K.add('tuck',np.packbits(covered(who,V,F_,margin=.005,arms=arms,**tight) if (meta or {}).get('slot')!='shoes' else c,bitorder='little'))
    if cover2 is not None: K.add('cover2',np.packbits(cover2,bitorder='little'))
    if bare is not None: bv,bq=skin_faces(who); K.add('bare',np.packbits(bare(bv)[bq].any(1)&(bv[bq][...,1].mean(1)>1.),bitorder='little'))   # (skin that is drawn though the underwear would lie on it)
    # which triangles of each kind of underwear lie under this cloth: only what shows is drawn, and what shows is always drawn
    if (meta or {}).get('slot')!='under':
        for u in UNDER[who]:
            uf=PEOPLE+f'{who}.{u}.bin'
            if not os.path.exists(uf): continue
            g=load(uf); tr=g['V'][:,0][g['I']]; GP=g['pos']; Bv,Bf=body_low(who); bv=np.unique(Bf); _,jb=cKDTree(Bv[bv]).query(GP); gn_=normals(Bv,Bf)[bv][jb]; rim=np.concatenate(loops(F_)); hid=inside_of(V,F_,GP,gn_,.014,.17)&(cKDTree(V[rim]).query(GP)[0]>.004); hid=(hid|((within(V,F_,GP)>.72)&(cKDTree(V[rim]).query(GP)[0]>.012))) if NEW else hid; hid=fill_in(hid,tr,(cKDTree(V[rim]).query(GP)[0]>.006)&(cKDTree(V).query(GP)[0]<.03),8) if NEW else hid; ab=bare(GP)[tr].any(1) if bare is not None and u in('bra','croptop') else False; hid=hid|inside_of(V,F_,GP,gn_,.022,.17) if on_skin else hid; K.add('u_'+u,np.packbits((hid[tr].any(1) if on_skin else hid[tr].all(1))|ab,bitorder='little'))   # (lying on the skin it is nowhere further out than what is beneath, up to its very edge)
    K.meta=dict(low=round(float(V[:,1].min()),4),fabric=fabric,tile=round(S/tiles,3),detail=detail,map=mn,side=S,**(meta or {})); nb2=K.save(OUT+f'{who}.{key}.bin') if save else 0
    print(f'{who}.{key}: {len(I)} triangles, light {len(I2)}, {len(pos)} points, side {S:.2f} m, {nb2//1024}+{nb_//1024} KB, {time.time()-t0:.0f}s',flush=True)
    return dict(V=V,F=F_,ctx=ctx,maps=M)
def lab_of(tri,lab,F_,src):
    o=[]
    for k in np.unique(lab): o.append(np.full((lab==k).sum(),k))
    return np.concatenate(o)
import time
