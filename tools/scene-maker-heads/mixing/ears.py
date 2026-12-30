"""The ears of a head as they are, to be sewn onto a face put together (people/ears.js): the shared mesh has ears of its own, a human's, and no other's can be made of them.
  python3 ears.py KEY [KEY ...]   ->  KEY.ears.bin, KEY.ears-c.webp, KEY.ears-n.webp: both its ears with a little of the skin round them, cut from the finished head
  python3 ears.py her him         ->  shared.her.ears.bin: which of the shared mesh goes for them, and the edge they are sewn to
A head without ears has them too, with the bare side of its head in them, cut where its ears would be: shared.py has to have been run for it before."""
import os,sys,json,numpy as np,cv2,xatlas; from scipy.ndimage import distance_transform_edt as edt,map_coordinates,median_filter; from scipy.sparse import coo_matrix; from scipy.sparse.csgraph import dijkstra,connected_components
from scipy.spatial import cKDTree; from matplotlib.path import Path as MplPath; from marks import load,P,R; from lids import unpack; from wrap import weld,normals,raster,slant,around; from pack import Pack
TILE=320; ROOM={'her':[[504+320*i,552] for i in range(4)],'him':[[1256,0],[1256,320],[1576,0],[1576,320]]}   # (where the shared pictures have nothing: four squares, two for each ear)
SKIN=.4; HOLE=.4; EVEN=.6; THIN=.34; OUT=.06; PAIR=.5; TALL=1.1; SLOPES=.7   # (eye-halves: how much skin comes with an ear, how much goes from round the shared one, how wide a notch in the line round it is filled, how thick a thing may be to stand out, how far it does, how far the two ears may be from lying alike, and how tall one is at least)
lin=lambda c:(c/255.)**2.2
def solid(V,T,h):
    """The head as a block of small cubes, True inside it."""
    lo=V.min(0)-.8; n=np.ceil((V.max(0)+.8-lo)/h).astype(int); c=((V-lo)/h)[T]; a=np.ceil(c[:,:,1:].min(1)-1e-9).astype(int); wide=np.floor(c[:,:,1:].max(1)+1e-9).astype(int)-a+1; out=np.zeros(n+1,np.int16)
    A,B,C=c[:,0],c[:,1],c[:,2]; D=(B[:,1]-A[:,1])*(C[:,2]-A[:,2])-(B[:,2]-A[:,2])*(C[:,1]-A[:,1])
    for i in range(int(wide[:,0].max())):
        for j in range(int(wide[:,1].max())):
            k=np.where((wide[:,0]>i)&(wide[:,1]>j)&(abs(D)>1e-12))[0]
            if len(k): y=a[k,0]+i+1e-5; z=a[k,1]+j+2e-5; u=((y-A[k,1])*(C[k,2]-A[k,2])-(z-A[k,2])*(C[k,1]-A[k,1]))/D[k]; v=((B[k,1]-A[k,1])*(z-A[k,2])-(B[k,2]-A[k,2])*(y-A[k,1]))/D[k]; m=(u>=0)&(v>=0)&(u+v<1); k,u,v=k[m],u[m],v[m]; np.add.at(out,(np.ceil(A[k,0]+u*(B[k,0]-A[k,0])+v*(C[k,0]-A[k,0])).astype(int),a[k,0]+i,a[k,1]+j),1)
    return (np.cumsum(out,0)%2).astype(bool),lo
def standsOut(V,T,thin=THIN,h=.04):
    """How far each place stands out from the head without its thin things (a ball of the size `thin` doesn't fit into an ear)."""
    s,lo=solid(V,T,h); s=median_filter(s,3); core=edt(s)>thin/h; return map_coordinates(edt(~core)*h-thin,((V-lo)/h).T,order=1)
def web(V,T):
    E=np.unique(np.sort(np.r_[T[:,[0,1]],T[:,[1,2]],T[:,[2,0]]],1),axis=0); l=np.linalg.norm(V[E[:,0]]-V[E[:,1]],axis=1)+1e-6; return coo_matrix((np.r_[l,l],(np.r_[E[:,0],E[:,1]],np.r_[E[:,1],E[:,0]])),shape=(len(V),)*2).tocsr()
def earsOf(V,T,lobe):
    """For each side how far along the skin every place is from the ear there (0: on it), or None for a head without ears. What stands out on one side only, or not just above where the lobe should be (a horn, a fold of a collar), is no ear."""
    d=standsOut(V,T); G=web(V,T); out=[]
    for s in (1,-1):
        mids=mids if s<0 else []; near=(V[:,0]*s>.75*lobe[0])&(abs(V[:,1]-lobe[1]-.9)<2.6)&(V[:,2]<lobe[2]+.9)&(V[:,2]>lobe[2]-3.2); k=np.where(near&(d>OUT))[0]
        if not len(k): return None
        l=connected_components(G[k][:,k],directed=False)[1]; best=np.bincount(l,d[k]).argmax(); ear=k[l==best]
        m=V[ear].mean(0)*[s,1,1]; mids.append(m)
        if d[ear].max()<.18 or np.ptp(V[ear][:,1])<TALL or not 0<m[1]-lobe[1]<2.4 or abs(m[2]-lobe[2])>1.2 or np.linalg.norm(m-mids[0])>PAIR: return None
        g=dijkstra(G,indices=ear,min_only=True,limit=1.8); g[np.isinf(g)]=1.8
        d2=dijkstra(G,indices=np.where((g>=HOLE+EVEN)&(g<1.8))[0],min_only=True,limit=HOLE+EVEN); d2[np.isinf(d2)]=HOLE+EVEN; out.append(np.where(g<HOLE+EVEN,np.minimum(g,HOLE+EVEN-d2),g))   # (no notch in the line round it, where it goes over into the cheek)
    return out
def patches(V,T,rings):
    """The same as earsOf for a head without ears: as if there were one in the middle of each ring, so that the ring is where the skin round it is cut."""
    out=[]
    for r in rings:
        s=np.sign(r[:,0].mean()); line=np.concatenate([np.linspace(p,q,12) for p,q in zip(r,np.roll(r,-1,0))]); d=cKDTree(line).query(V)[0]; into=MplPath(r[:,1:]).contains_points(V[:,1:])&(V[:,0]*s>abs(r[:,0]).min()*.5); g=np.where(into,HOLE-d,HOLE+d).clip(0,1.8); g[g<=g[into].min()+1e-6]=0; out.append(g)
    return out
def ringsOn(key,who):
    """Where the edge that ears are sewn to lies on a head that has been put on the shared mesh (shared.py)."""
    f=P+key+'.mix.bin'
    if not os.path.exists(f): raise SystemExit(key+' has no ears: shared.py first, which finds where they would be')
    h,e,_=unpack(P+f'shared.{who}.ears.bin'); X=unpack(P+f'shared.{who}.bin')[1]['at']+unpack(f)[1]['off']; n=h['meta']['rings'][0]; return [X[e['ring'][:n]],X[e['ring'][n:]]]
def loops(T):
    """The open edges, one after another, the longest ring first."""
    e=np.r_[T[:,[0,1]],T[:,[1,2]],T[:,[2,0]]]; n=int(T.max())+1; code=e[:,0].astype(np.int64)*n+e[:,1]; back=e[:,1].astype(np.int64)*n+e[:,0]; o=e[~np.isin(code,back)]; to={}
    for a,b in o: to.setdefault(int(a),[]).append(int(b))
    out=[]
    while to:
        a=next(iter(to)); ring=[a]
        while a in to:
            b=to[a].pop(); 
            if not to[a]: del to[a]
            if b==ring[0]: break
            ring.append(b); a=b
        out.append(ring)
    return sorted(out,key=len,reverse=True)
def outside(g,at,T,n):
    """The head beyond `at` from the ear, in one piece: what lies inside that ring (the hollow of the ear) isn't of it."""
    far=np.where(g>=at)[0]; G=web(np.zeros((n,3)),T); l=connected_components(G[far][:,far],directed=False)[1]; m=np.zeros(n,bool); m[far[l==np.bincount(l).argmax()]]=True; k=np.where(~m)[0]; l=connected_components(G[k][:,k],directed=False)[1]; m[k[~np.isin(l,l[g[k]==0])]]=True; return m   # (and what isn't joined to the ear is none of it)
def cut(V,N,T,uv,dark,g,at):
    """The skin nearer than `at` to the ear, cut clean along that line: places, how each is turned, how far each is from the ear, triangles, and where each corner of a triangle is in the head's picture."""
    out=outside(g,at,T,len(V)); far=np.where(out,g,np.minimum(g,at-1e-4)); keep=[];cor=[];new={};at_=[*V];n_=[*N];g_=[*far];d_=[*dark]
    def mid(a,b):
        k=(min(a,b),max(a,b))
        if k not in new: t=np.clip((at-far[k[0]])/(far[k[1]]-far[k[0]]),.02,.98); new[k]=(len(at_),t); at_.append(V[k[0]]*(1-t)+V[k[1]]*t); n_.append(N[k[0]]*(1-t)+N[k[1]]*t); g_.append(at); d_.append(dark[k[0]]*(1-t)+dark[k[1]]*t)
        i,t=new[k]; return i,(t if k[0]==a else 1-t)
    into=~out[T]; many=into.sum(1); keep+=T[many==3].tolist(); cor+=uv[many==3].tolist()
    for i in np.where((many==1)|(many==2))[0]:
        r=int(np.argmax(into[i])) if many[i]==1 else int(np.argmin(into[i])); a,b,c=np.roll(T[i],-r); ua,ub,uc=np.roll(uv[i],-r,0); (p,t),(q,u)=mid(a,b),mid(a,c); up,uq=ua+(ub-ua)*t,ua+(uc-ua)*u
        if many[i]==1: keep.append([a,p,q]); cor.append([ua,up,uq])
        else: keep+=[[p,b,c],[p,c,q]]; cor+=[[up,ub,uc],[up,uc,uq]]
    keep=np.array(keep); used,I=np.unique(keep,return_inverse=True); I=I.reshape(-1,3); n_=np.array(n_)[used]; return np.array(at_)[used],n_/(np.linalg.norm(n_,axis=1,keepdims=True)+1e-9),np.array(g_)[used],I,np.array(cor),np.array(d_)[used]
def ringed(ring,V):
    """The same ring, the way round that goes up in front, from its lowest place."""
    r=np.array(ring); y,z=(V[r][:,k]-V[r][:,k].mean() for k in (1,2)); 
    if (y*np.roll(z,-1)-z*np.roll(y,-1)).sum()<0: r=r[::-1]
    return np.roll(r,-int(V[r][:,1].argmin()))
def skinRound(V,T,lobe,ways=32):
    """For the wrapping of one head onto another (wrap.py): the line on the skin round each ear, at so many ways out from its middle; how much each place is ear, 0 to 1; which places nothing is drawn to; and how much each is held where that line puts it. None for a head without ears."""
    far=earsOf(V,T,lobe)
    if far is None: return None
    line=[];own=np.zeros(len(V));off=np.zeros(len(V),bool);held=np.zeros(len(V)); none=np.zeros(len(V))
    for g in far:
        p,_,_,I,_,_=cut(V,V,T,np.zeros((len(T),3,2)),none,g,HOLE); r=p[ringed(loops(I)[0],p)]; mid=r.mean(0); a=np.unwrap(np.arctan2(r[:,1]-mid[1],r[:,2]-mid[2])); o=np.argsort(np.mod(a,2*np.pi)); w=np.mod(a,2*np.pi)[o]; q=np.linspace(0,2*np.pi,ways,endpoint=False); line.append(np.stack([np.interp(q,w,r[o,c],period=2*np.pi) for c in range(3)],1))
        out=outside(g,HOLE,T,len(V)); g=np.where(out,np.maximum(g,HOLE),np.minimum(g,HOLE)); own=np.maximum(own,np.clip((HOLE-g)/(HOLE*.6),0,1)); off|=g<HOLE*.6; held=np.maximum(held,np.clip((HOLE+.28-g)/.22,0,1))
    return np.concatenate(line),own*own*(3-2*own),off,held*held*(3-2*held)
def laidOut(V,T):
    """A picture layout of its own for one ear, in two squares: { which place each corner is, triangles, where each is in the picture (0 to 1, the second square under the first) }."""
    def tried(by):
        a=xatlas.Atlas(); a.add_mesh(V.astype(np.float32),T.astype(np.uint32)); c=xatlas.ChartOptions(); c.max_cost=1.; q=xatlas.PackOptions(); q.resolution=TILE; q.texels_per_unit=by; q.padding=3; q.bruteForce=False; a.generate(chart_options=c,pack_options=q); return a if a.atlas_count<=2 and max(a.width,a.height)<=TILE else None
    lo,hi,best=20.,400.,None
    for _ in range(9):
        by=(lo+hi)/2; a=tried(by); best,lo,hi=(a,by,hi) if a else (best,lo,by)
    m,I,uv=best[0]; uv=np.nan_to_num(uv); page=best.get_mesh_vertex_assignment(0)[0]; return m.astype(int),I.astype(int),(uv*[best.width,best.height]+np.c_[0*page,page*TILE])/[TILE,TILE*2],best.chart_count
def steep(q,was):
    """Slopes drawn for one strength, for the one that all faces put together have (as in shared.py)."""
    t=q*was/SLOPES/np.sqrt(np.maximum(.04,1-(q**2).sum(-1,keepdims=True))); return t/np.sqrt(1+(t**2).sum(-1,keepdims=True))
def near(P_,V,T,k=24):
    """For each place: the triangle that is nearest to it, and where on that."""
    c=cKDTree(V[T].mean(1)).query(P_,k)[1]; best=np.full(len(P_),np.inf); t=np.zeros(len(P_),int); bar=np.zeros((len(P_),3)); dot=lambda x,y:(x*y).sum(1)
    for i in c.T:
        A,B,C=(V[T[i,j]] for j in range(3)); u,v,w=B-A,C-A,P_-A; uu,vv,uv,wu,wv=dot(u,u),dot(v,v),dot(u,v),dot(w,u),dot(w,v); D=uu*vv-uv*uv+1e-12; p,q=(vv*wu-uv*wv)/D,(uu*wv-uv*wu)/D
        b=np.c_[1-p-q,p,q].clip(0,None); b/=b.sum(1,keepdims=True); e=((A*b[:,:1]+B*b[:,1:2]+C*b[:,2:]-P_)**2).sum(1); m=e<best; best[m],t[m],bar[m]=e[m],i[m],b[m]
    return t,bar
def fewer(V,T,f,many=3000):
    """The same ear with its inside in so many triangles: nearly every place is within a tenth of a millimetre of where it was. The skin round it (`f` above 0), which is drawn to the head it is sewn to, and its edge stay as they are."""
    into=(f[T]<=0).all(1)
    if into.sum()<=many*1.25: return V,T
    import pyfqmr; k,I=np.unique(T[into],return_inverse=True); s=pyfqmr.Simplify(); s.setMesh(V[k],I.reshape(-1,3)); s.simplify_mesh(target_count=many,aggressiveness=4,preserve_border=True,verbose=False); v,t,_=s.getMesh(); v,t=np.array(v),np.array(t).astype(int)
    rest=T[~into]; d,to=cKDTree(V).query(v); edge=np.isin(to,rest)&(d<1e-7); same=np.where(edge,to,len(V)+np.arange(len(v))); A=np.r_[rest,same[t]]; used,A=np.unique(A,return_inverse=True); return np.r_[V,v][used],A.reshape(-1,3)
def baked(H,V,m,I,sq,cor,W=TILE*2,high=TILE*2,wide=TILE,fine=None):
    """Its colours and slopes in that layout (`sq`: where each corner is, of a square of `W` points, of which the picture is the first `high` rows and `wide` columns)."""
    tri,bar=raster(sq,I,W); tri,bar=tri[:high,:wide],bar[:high,:wide]; on=tri>=0; t=new=tri[on]; b=bar[on].clip(0,1); b/=b.sum(1,keepdims=True); V0,I0=fine or (V,m[I])
    if fine: t,b=near((V[m[I[new]]]*b[...,None]).sum(1),V0,I0)   # (an ear in fewer triangles: from the place on the one that it was made of)
    q=(cor[t]*b[...,None]).sum(1)*H['C'].shape[0]-.5; m1,m2=(np.zeros(on.shape,np.float32) for _ in range(2)); m1[on],m2[on]=q[:,0],q[:,1]
    C=cv2.remap(H['C'],m1,m2,cv2.INTER_CUBIC); S=cv2.remap(H['S'],m1,m2,cv2.INTER_LINEAR).astype(float); flat=cor.reshape(-1,2); gu,gv=slant(V0,I0,flat,np.arange(len(flat)).reshape(-1,3)); hu,hv=slant(V,m[I],sq,I); s=S[on]; qx,qy=steep(np.c_[s[:,2]/127.5-1,s[:,1]/127.5-1],H['meta'].get('slopes',1)).T
    D=gu[t]*qx[:,None]-gv[t]*qy[:,None]; dot=lambda x,y:(x*y).sum(1); U,Q=hu[new],hv[new]; uu,vv,w=dot(U,U),dot(Q,Q),dot(U,Q); det=np.maximum(uu*vv-w*w,.05); x=(vv*dot(D,U)-w*dot(D,Q))/det; y=(uu*dot(D,Q)-w*dot(D,U))/det; S[on]=np.c_[s[:,0],(1-y)*127.5,(x+1)*127.5]; S=S.round().clip(0,255).astype(np.uint8)
    j=edt(~on,return_distances=False,return_indices=True); return C[j[0],j[1]],S[j[0],j[1]],on.mean()
def head(key,sides=None):
    H=load(key); m=H['meta']; V,w=weld(H['p']); T=w[H['I']]; ok=(T[:,0]!=T[:,1])&(T[:,1]!=T[:,2])&(T[:,0]!=T[:,2]); T=T[ok]; uv=H['uv'][H['I'][ok]]; N=np.stack([np.bincount(w,H['n'][:,c],len(V)) for c in range(3)],1); N/=np.linalg.norm(N,axis=1,keepdims=True)+1e-9; dark=np.zeros(len(V)); np.maximum.at(dark,w,H['dark'] if H['dark'] is not None else 0)
    far=earsOf(V,T,m['at']['lobe']); bare=far is None
    if bare: print(key,'has no ears: the sides of its head as they are'); far=patches(V,T,ringsOn(key,m['who']))
    a=abs(V[:,0]); x,y,z=a,V[:,1],V[:,2]; cheek=(x<1.9)&(z>2)&(y<-.75)&(y>-1.3)&(x>.95); q=(uv[cheek[T].all(1)].mean(1)*H['C'].shape[0]).astype(int); tone=np.median(lin(H['C'][q[:,1],q[:,0]].astype(float)),0)[::-1]
    k=Pack(); parts=[]; pics=[]; at=0; corner=0; got={n:[] for n in('at','place','uv','I','nor','far','ring','dark')}
    for g in far:
        p,n,f,I0,cor,dk=cut(V,N,T,uv,dark,g,SKIN); ring=ringed(loops(I0)[0],p); f=np.maximum(0,SKIN-dijkstra(web(p,I0),indices=ring,min_only=True)); p0=p; p,I2=fewer(p,I0,f); fine=None
        if len(p)<len(p0): fine=(p0,I0); t_,b_=near(p,p0,I0); on_=lambda v:(v[I0[t_]]*(b_[...,None] if v.ndim>1 else b_)).sum(1); n,f,dk=on_(n),on_(f),on_(dk); n/=np.linalg.norm(n,axis=1,keepdims=True)+1e-9; ring=ringed(loops(I2)[0],p); f[ring]=SKIN
        I0=I2; l,I,to,many=laidOut(p,I0); C,S,full=baked(H,p,l,I,to*[.5,1],cor,fine=fine); pics.append((C,S)); print(key,'an ear:',len(p),'places,',len(I),'triangles,',len(ring),'round the edge, rings',[len(r) for r in loops(I0)][:4],'charts',many,'filled %.2f'%full,'reaches out to %.2f'%abs(p[:,0]).max(),'up to %.2f'%p[:,1].max())
        got['at'].append(p); got['place'].append(l+at); got['uv'].append(np.round(to*65535).astype(np.uint16)); got['I'].append(I+corner); got['nor'].append(np.round(n[l]*127).astype(np.int8)); got['far'].append(np.round(np.clip(f[l]/SKIN,0,1)*255).astype(np.uint8)); got['ring'].append(ring+at); got['dark'].append(dk[l].round().astype(np.uint8)); parts.append([len(l),len(I),len(ring)]); at+=len(p); corner+=len(l)
    k.meta=dict(who=m['who'],skin=SKIN,tone=[round(float(v),5) for v in tone],ears=parts,**({'bare':True} if bare else {})); j={n:np.concatenate(v) for n,v in got.items()}; k.add('at',j['at'],'q16',4e-4); k.add('place',j['place'],'d16'); k.add('uv',j['uv']); k.add('I',j['I'],'tri'); k.add('nor',j['nor']); k.add('far',j['far']); k.add('ring',j['ring'].astype(np.uint16)); k.add('dark',j['dark'])
    size=k.save(P+key+'.ears.bin'); C,S=(np.hstack([a[i] for a in pics]) for i in (0,1)); cv2.imwrite(P+key+'.ears-c.webp',C,[cv2.IMWRITE_WEBP_QUALITY,88]); cv2.imwrite(P+key+'.ears-n.webp',S,[cv2.IMWRITE_WEBP_QUALITY,84]); print(key,size,'bytes, the ears')
def open_round(V,T,gone,least=.01):
    """More triangles off until the edge goes round the ear one way only, seen from the side: from a nook in it nothing could be sewn to, and a hole was left there."""
    for _ in range(80):
        while True:   # (and never two holes that touch at one place)
            t=T[gone]; e=np.r_[t[:,[0,1]],t[:,[1,2]],t[:,[2,0]]]; code=e[:,0].astype(np.int64)*len(V)+e[:,1]; o=e[~np.isin(code,e[:,1].astype(np.int64)*len(V)+e[:,0])]; twice=np.bincount(o[:,0],minlength=len(V))>1
            if not twice.any(): break
            gone=gone|twice[T].any(1)
        r=ringed(loops(T[gone])[0],V); p=V[r]; q=V[np.roll(r,-1)]; l=np.linalg.norm(q-p,axis=1); mid=(l[:,None]*(p+q)/2).sum(0)/l.sum(); a=np.arctan2(p[:,1]-mid[1],p[:,2]-mid[2]); d=(np.roll(a,-1)-a+np.pi)%(2*np.pi)-np.pi; d*=np.sign(d.sum()); j=int(d.argmin())
        if d[j]>=least: break
        gone=gone|(~gone&(((T==r[j])|(T==r[(j+1)%len(r)])).sum(1)==2))
    return gone,r
def shared(who):
    """The shared mesh: its own ears off, and the edge that is left."""
    from shared import Shared; s=Shared(who); V,T=s.V,s.T; far=earsOf(V,s.ok,s.A['meta']['at']['lobe']); gone=np.zeros(len(T),bool); rings=[]
    for g in far: out=outside(g,HOLE,s.ok,len(V)); off,ring=open_round(V,s.ok,(~out[s.ok]).any(1)); mine=set(map(tuple,np.sort(s.ok[off],1))); gone|=np.array([tuple(t) in mine for t in np.sort(T,1)])|(~out[T]).any(1); print(who,'round the edge',len(ring)); rings.append(ring)
    k=Pack(); k.meta=dict(who=who,rings=[len(r) for r in rings],room=ROOM[who],tile=TILE,size=2048); k.add('gone',np.packbits(gone,bitorder='little')); k.add('ring',np.concatenate(rings).astype(np.uint16)); print(k.save(P+f'shared.{who}.ears.bin'),'bytes, where they are sewn on')
if __name__=='__main__':
    for n in sys.argv[1:]: shared(n) if n in ROOM else head(n)
