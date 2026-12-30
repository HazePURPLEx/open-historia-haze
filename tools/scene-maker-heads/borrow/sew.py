"""The face, the ring of new skin round it and the other head made one mesh with one picture."""
from fit import *; import triangle
from scipy.sparse import coo_matrix; from scipy.sparse.csgraph import connected_components
@__import__('numba').njit(parallel=False)
def _to(q,c):
    o=np.empty(len(q)); m=len(c)
    for i in range(len(q)):
        x,y=q[i,0],q[i,1]; best=1e18; ins=False
        for j in range(m):
            a=c[j]; b=c[(j+1)%m]; dx,dy=b[0]-a[0],b[1]-a[1]; t=((x-a[0])*dx+(y-a[1])*dy)/(dx*dx+dy*dy+1e-18); t=min(1.,max(0.,t)); best=min(best,(x-a[0]-t*dx)**2+(y-a[1]-t*dy)**2)
            if (a[1]>y)!=(b[1]>y) and x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0]: ins=not ins
        o[i]=np.sqrt(best)*(-1 if ins else 1)
    return o
to=lambda q,c: _to(np.ascontiguousarray(q,dtype=np.float64),np.ascontiguousarray(c,dtype=np.float64))   # how far from the line; inside: below 0
def weld(P): f,w=np.unique(np.round(P,6),axis=0,return_index=True,return_inverse=True)[1:]; return f,w.ravel()
def piece(P,I): f,w=weld(P); J=w[I]; l=connected_components(coo_matrix((np.ones(len(J)*2),(np.r_[J[:,0],J[:,1]],np.r_[J[:,1],J[:,2]])),shape=(len(f),)*2),directed=False)[1][J[:,0]]; return I[l==np.bincount(l).argmax()]
def clip(P,A,I,d):
    """What lies where d is below 0, its triangles cut along the line."""
    d=np.where(abs(d)<.0012,0,d); f=d[I]; whole=(f<=0).all(1)&(f<0).any(1); cross=(f<0).any(1)&(f>0).any(1); memo={}; k0=len(P); newP,newA,add=[],[],[]
    def mid(a,b):
        k=(a,b) if a<b else (b,a)
        if k not in memo: t=d[k[0]]/(d[k[0]]-d[k[1]]); memo[k]=k0+len(newP); newP.append(P[k[0]]*(1-t)+P[k[1]]*t); newA.append(A[k[0]]*(1-t)+A[k[1]]*t)
        return memo[k]
    for t in I[cross]:
        q=[]
        for i in range(3):
            a,b=t[i],t[(i+1)%3]
            if d[a]<=0: q.append(a)
            if d[a]*d[b]<0: q.append(mid(a,b))
        add+=[(q[0],q[i],q[i+1]) for i in range(1,len(q)-1)]
    return np.r_[P,np.array(newP).reshape(-1,3)],np.r_[A,np.array(newA).reshape(-1,A.shape[1])],np.r_[I[whole],np.array(add,int).reshape(-1,3)],np.r_[d,np.zeros(len(newP))]
def rims(P,I,d):
    """The places along the cut, in order: the longest line first, then those round what was taken out inside it."""
    f,w=weld(P); J=w[I]; J=J[(J[:,0]!=J[:,1])&(J[:,1]!=J[:,2])&(J[:,0]!=J[:,2])]; S=set(map(tuple,np.r_[J[:,[0,1]],J[:,[1,2]],J[:,[2,0]]])); on=d[f]==0; nx={}; out=[]
    for a,b in S:
        if (b,a) not in S and on[a] and on[b]: nx.setdefault(a,[]).append(b)
    for a in list(nx):
        while nx[a]:   # (where a line touches itself, the loop closed there is taken off as one of its own)
            c=[a]; at_={a:0}
            while nx.get(c[-1]):
                b=nx[c[-1]].pop()
                if b in at_:
                    k=at_[b]; loop=c[k:]; [at_.pop(v) for v in loop[1:]]; c=c[:k+1]
                    if len(loop)>3: out.append(f[np.array(loop)])
                else: at_[b]=len(c); c.append(b)
    out.sort(key=len,reverse=True); print('edges of',[len(c) for c in out],'places' if out else 'NOT CLOSED: move the cut'); return out
def scraps(A,I,few=40):
    """Which triangles lie in tiny pieces of Meshy's picture: the dark round such a piece runs into it when the picture is made smaller."""
    f,w=np.unique(np.round(A,7),axis=0,return_index=True,return_inverse=True)[1:]; J=w.ravel()[I]; l=connected_components(coo_matrix((np.ones(len(J)*2),(np.r_[J[:,0],J[:,1]],np.r_[J[:,1],J[:,2]])),shape=(len(f),)*2),directed=False)[1][J[:,0]]; return np.bincount(l)[l]<few
def normals(P,I):
    f,w=weld(P); J=w[I]; c=P[f][J]; m=np.cross(c[:,1]-c[:,0],c[:,2]-c[:,0]); o=np.zeros((len(f),3)); [np.add.at(o,J[:,i],m) for i in range(3)]; return (o/(np.linalg.norm(o,axis=1,keepdims=True)+1e-12))[w]
def sew(her,other,LR,LC,move,G,S,want):
    """her: p, N, U, I, C, slopes, roughness; other: the same. Gives places, normals, uv, triangles, the three pictures, and which part each triangle is of."""
    c1,c2=curve(S['cut']),curve(OUTER)
    p,N,U,I,hC,hS,hQ=her; q=az(p); d=to(q[:,:2],c1)
    for h in [curve(h,400) for h in S.get('hidden',[])]+S.get('_balls',[]): d=np.maximum(d,-to(q[:,:2],h))
    I=I[(d[I]<.01).any(1)&(d[I]<.2).all(1)&(q[I][:,:,2].min(1)>1.)]; I=piece(p,I); u,r=np.unique(I,return_inverse=True); p,N,U,d,I=p[u],N[u],U[u],d[u],r.reshape(-1,3); print('her face',len(I),'triangles')
    if len(I)>want*1.05: T=cut.simp(p,np.c_[N,U],[.25,.25,.25,.5,.5],I,want); u,r=np.unique(T,return_inverse=True); p,N,U,d,I=p[u],N[u],U[u],d[u],r.reshape(-1,3)
    q=az(p); near=abs(d)<.06; q[near,2]*=np.exp(samp(S['_ease'],q[near])); p=p.copy(); p[near]=back(q[near])
    hp,hA,hI,hd=clip(p,np.c_[N,U],I,d); hI=piece(hp,hI)
    o,oN,oU,oI,oC,oS,oQ=other; q=az(o); by=samp(move,q)*np.clip((2.4-np.hypot(q[:,0],q[:,1]))/.7,0,1)*np.clip((o[:,1]+5.)/1.1,0,1); k=np.exp(by); d2=to(q[:,:2],c2); r=np.exp(samp(LR,q)); w=np.clip(1-d2/.2,0,1)*np.maximum(np.clip((1.44-abs(q[:,0]))/.07,0,1),np.clip((q[:,1]-1.05)/.1,0,1)); w=w*w*(3-2*w)*(abs(q[:,2]*k/r-1)<.15); k=k*(1-w)+r/q[:,2]*w; gp,gA,gI,gd=clip(CEN+(o-CEN)*k[:,None],np.c_[oN,oU],oI,-np.where(o[:,1]<-5.2,9.,d2)); gI=piece(gp,gI); e=np.where(gd==0)[0]; q=az(gp[e]); gp[e]=CEN+(gp[e]-CEN)*(np.exp(samp(LR,q))/q[:,2])[:,None]
    own,lg=rims(hp,hI,hd),rims(gp,gI,gd)[0]; ah,ag=az(hp[own[0]]),az(gp[lg]); inner=[az(hp[c]) for c in own[1:]]; st=.008; u=np.arange(-1.6,1.6,st); a,b=np.meshgrid(u,u); a=a+(np.arange(len(a))%2)[:,None]*st/2; pts=np.c_[a.ravel(),b.ravel()]; keep=(to(pts,ah[:,:2])>.005)&(to(pts,ag[:,:2])<-.007)
    for c in inner: keep|=to(pts,c[:,:2])<-.005
    edge=[ah,ag]+inner; pts=pts[keep]; at_=np.cumsum([0]+[len(c) for c in edge]); lh=np.concatenate(own[:1]+[lg]+own[1:]); V=np.r_[np.concatenate(edge)[:,:2],pts]; seg=np.concatenate([np.c_[np.arange(len(c)),np.roll(np.arange(len(c)),-1)]+k for c,k in zip(edge,at_)])
    t=triangle.triangulate(dict(vertices=V,segments=seg,holes=np.array([S.get('inside',[0,-.2])])),'pYQ'); print('crossings',len(t['vertices'])-len(V)); V,rI=t['vertices'],t['triangles']; k=at_[-1]; rp=back(np.c_[V,np.r_[np.concatenate(edge)[:,2],np.exp(samp(LR,V[k:]))]]); e=V[rI]; x,y=e[:,1]-e[:,0],e[:,2]-e[:,0]; f=x[:,0]*y[:,1]-x[:,1]*y[:,0]<0; rI=np.where(f[:,None],rI[:,::-1],rI); 
    for z,(a,b) in enumerate(zip(at_[:-1],at_[1:])): rp[a:b]=gp[lh[a:b]] if z==1 else hp[lh[a:b]]
    nn=normals(np.r_[hp,gp,rp],np.r_[hI,gI+len(hp),rI+len(hp)+len(gp)]); w=np.clip(-hd/.03,0,1)
    hN=hA[:,:3]*w[:,None]+nn[:len(hp)]*(1-w)[:,None]; gN,rN=nn[len(hp):len(hp)+len(gp)],nn[len(hp)+len(gp):]; chart=lambda q: np.c_[(q[:,0]+LIM)/(2*LIM),(LIM-q[:,1])/(2*LIM)]; quarter=lambda uv,i: (np.clip(uv,0,1)+[i%2,i//2])/2
    qh=az(hp); own=(hd[hI]<-.035).any(1)&~scraps(np.c_[hp,hA[:,3:]],hI); keep=(-gd[gI]>.05).any(1); parts=[(hp,hN,quarter(hA[:,3:]%1,0),hI[own]),(hp,hN,quarter(chart(qh),2),hI[~own]),(gp,gN,quarter(gA[:,3:]%1,1),gI[keep]),(gp,gN,quarter(chart(az(gp)),2),gI[~keep]),(rp,rN,quarter(chart(V),2),rI)]; out=[[],[],[],[]]; tag=[]; k=0
    for z,(a,b,c,i) in enumerate(parts): u,r=np.unique(i,return_inverse=True); [l.append(m) for l,m in zip(out,(a[u],b[u],c[u],r.reshape(-1,3)+k))]; k+=len(u); tag+=[z]*len(i)
    P,Nn,UV,T=[np.concatenate(x) for x in out]; Nn/=np.linalg.norm(Nn,axis=1,keepdims=True)+1e-9
    # its picture: hers, the other's in her colours, and the unrolled front
    M=2048; small=lambda a: cv2.resize(a,(M,M),interpolation=cv2.INTER_AREA); four=lambda a,b,c: np.vstack([np.hstack([a,b]),np.hstack([c,np.full_like(c,c.reshape(-1,3).mean(0).astype(np.uint8))])]); _,t,B=ras(np.c_[oU*M,np.zeros(len(oU))],oI,M,M); m=t>=0; l=np.c_[B[m],1-B[m].sum(1)]; q=az((o[oI[t[m]]]*l[:,:,None]).sum(1)); q[:,:2]*=np.minimum(1,1.5/np.maximum(np.hypot(q[:,0],q[:,1]),1e-6))[:,None]; k=np.zeros((M,M,3),np.float32); k[m]=np.c_[[samp(G[...,i],q) for i in range(3)]].T; w=m.astype(np.float32); k=np.where(m[...,None],k,g(k,6)/np.maximum(g(w,6),1e-3)[...,None]); oc=(small(oC)*np.exp(k)).clip(0,255).astype(np.uint8)
    flat=np.full((M,M,3),(255,128,128),np.uint8); hq=small(hQ) if hQ is not None else np.full((M,M,3),np.median(oQ.reshape(-1,3),0).astype(np.uint8),np.uint8); rough=np.full((M,M,3),np.median(hq[small(hC)[...,2]>190] if (small(hC)[...,2]>190).any() else hq.reshape(-1,3),0).astype(np.uint8),np.uint8)
    for c in S.get('_balls',[]):
        if S.get('_gloss') is not None:
            for i in((c,c*[-1,1]) if S.get('turned') else (c,)): k=g(inside(i),1.5)[...,None]; w=S['_gloss'] if i is c else mirror(S['_gloss']); rough=(rough*(1-k)+w*k).astype(np.uint8)
    return P,Nn,UV,T,(four(small(hC),oc,np.exp(LC).clip(0,255).astype(np.uint8)),four(hq,small(oQ),rough),four(small(hS) if hS is not None else flat,small(oS),flat)),np.array(tag)
def write(path,P,N,U,I,pics):
    parts=[P.astype('<f4').tobytes(),N.astype('<f4').tobytes(),U.astype('<f4').tobytes(),I.astype('<u4').tobytes()]+[cv2.imencode('.jpg',c,[1,96])[1].tobytes() for c in pics]; data=b''; views=[]
    for x in parts: data+=b'\0'*(-len(data)%4); views.append(dict(buffer=0,byteOffset=len(data),byteLength=len(x))); data+=x
    data+=b'\0'*(-len(data)%4); f=P.astype('<f4'); num=lambda v,t,k,c,**e: dict(bufferView=v,componentType=t,count=c,type=k,**e); j=dict(asset=dict(version='2.0'),scene=0,scenes=[dict(nodes=[0])],nodes=[dict(mesh=0)],meshes=[dict(primitives=[dict(attributes=dict(POSITION=0,NORMAL=1,TEXCOORD_0=2),indices=3,material=0)])],materials=[dict(pbrMetallicRoughness=dict(baseColorTexture=dict(index=0),metallicRoughnessTexture=dict(index=1)),normalTexture=dict(index=2))],textures=[dict(source=i) for i in range(3)],images=[dict(mimeType='image/jpeg',bufferView=4+i) for i in range(3)],bufferViews=views,buffers=[dict(byteLength=len(data))],accessors=[num(0,5126,'VEC3',len(P),min=f.min(0).tolist(),max=f.max(0).tolist()),num(1,5126,'VEC3',len(P)),num(2,5126,'VEC2',len(P)),num(3,5125,'SCALAR',I.size)]); s=json.dumps(j).encode(); s+=b' '*(-len(s)%4); open(path,'wb').write(struct.pack('<4sII',b'glTF',2,28+len(s)+len(data))+struct.pack('<I4s',len(s),b'JSON')+s+struct.pack('<I4s',len(data),b'BIN\0')+data)
