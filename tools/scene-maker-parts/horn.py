"""A horn cut off a finished model, for the Extras (src/SceneMaker/js/parts/real.js).
  python3 horn.py MODEL.glb KEY      ->  part.KEY.bin, part.KEY-c.webp, part.KEY-n.webp in public/scene-maker/assets/people/ (about two minutes)
KEY is a row of ROWS below, which says where the horn is on that model. It needs numpy scipy opencv-python xatlas fast_simplification.
The horn is cut off above whatever stands round its foot, made light, and painted into a picture of its own: how light each point is beside the rest of it (its colour is chosen in the editor), and its relief."""
import os,sys,json,struct,numpy as np,cv2,fast_simplification,xatlas; from scipy.sparse import coo_matrix; from scipy.sparse.csgraph import connected_components,dijkstra; from scipy.spatial import cKDTree
R=os.path.dirname(os.path.abspath(__file__))+'/../../'; sys.path.insert(0,R+'tools/scene-maker-hair'); sys.dont_write_bytecode=True; from pack import Pack
# On the model, in its own measures, for the horn on her left (x above 0). `eye`: how high the eyes are, and half the distance between them. `cut`: the way up out of the foot, and how far along it the cut is. `all`: above this height nothing else is there, so all of it is horn.
# How it stands on a head: `lean`: degrees outwards from how it stood on the model; `size`: beside how large it was there.
ROWS=dict(ridged=dict(eye=(.371,.125),cut=((.873,.488,0),.62),all=.8,lean=-13,size=1.2))
UNIT=.0286                      # (metres in half the distance between a woman's eyes)
OUT=np.array([.72,.72,.12])     # (which way the temples face: `placeOf` in parts.js. It stands there as it did on the model)
MANY,SIZE,LIGHT,LINE=5000,1024,.3,24   # (triangles; the picture; how light its middle is in it; points of the line through its middle)
FOOT=(.4,.6)                    # (evened out up to this high over the cut, and less and less over so much more: in half the distance between the eyes)
unit=lambda v:v/(np.linalg.norm(v,axis=-1,keepdims=True)+1e-12)
def opened(path):
    b=open(path,'rb').read(); n=struct.unpack('<I',b[12:16])[0]; j=json.loads(b[20:20+n]); B=memoryview(b)[28+n:]
    def acc(i): a=j['accessors'][i]; v=j['bufferViews'][a['bufferView']]; t={5126:np.float32,5125:np.uint32,5123:np.uint16}[a['componentType']]; c={'SCALAR':1,'VEC2':2,'VEC3':3}[a['type']]; q=np.frombuffer(B,t,a['count']*c,v.get('byteOffset',0)+a.get('byteOffset',0)); return q.reshape(-1,c) if c>1 else q
    m=j['meshes'][0]['primitives'][0]; at=m['attributes']; look=j['materials'][m['material']]
    def pic(t): v=j['bufferViews'][j['images'][j['textures'][t['index']]['source']]['bufferView']]; o=v.get('byteOffset',0); return cv2.imdecode(np.frombuffer(B[o:o+v['byteLength']],np.uint8),1)
    return acc(at['POSITION']).astype(float),acc(at['NORMAL']).astype(float),acc(at['TEXCOORD_0']).astype(float),acc(m['indices']).reshape(-1,3).astype(int),pic(look['pbrMetallicRoughness']['baseColorTexture']),pic(look['normalTexture'])
def welded(P,I): _,f,w=np.unique(np.round(P/2e-5).astype(np.int64),axis=0,return_index=True,return_inverse=True); w=w.ravel(); T=w[I]; ok=(T[:,0]!=T[:,1])&(T[:,1]!=T[:,2])&(T[:,0]!=T[:,2]); return P[f],T[ok],I[ok]
def rims(T):
    e=np.vstack([T[:,[0,1]],T[:,[1,2]],T[:,[2,0]]]); s=set(map(tuple,e.tolist())); go={a:b for a,b in s if (b,a) not in s}; all=[]
    while go:
        a=next(iter(go)); l=[]
        while a in go: l.append(a); a=go.pop(a)
        all.append(l)
    return sorted(all,key=len,reverse=True)
def web(P,T): e=np.vstack([T[:,[0,1]],T[:,[1,2]],T[:,[2,0]]]); return coo_matrix((np.linalg.norm(P[e[:,0]]-P[e[:,1]],axis=1)+1e-9,(e[:,0],e[:,1])),shape=(len(P),len(P))).tocsr()
def normals(P,T): n=np.cross(P[T[:,1]]-P[T[:,0]],P[T[:,2]]-P[T[:,0]]); m=np.zeros_like(P); [np.add.at(m,T[:,k],n) for k in range(3)]; return unit(m)
def tangents(P,U,n): e,g=P[:,1]-P[:,0],P[:,2]-P[:,0]; a,b=U[:,1]-U[:,0],U[:,2]-U[:,0]; d=a[:,0]*b[:,1]-b[:,0]*a[:,1]; d=np.where(abs(d)<1e-14,1e-14,d)[:,None]; t=(e*b[:,1:2]-g*a[:,1:2])/d; v=(g*a[:,0:1]-e*b[:,0:1])/d; t=unit(t-n*(t*n).sum(1,keepdims=True)); y=np.cross(n,t); return t,y*np.where((y*v).sum(1)>0,-1,1)[:,None]
def sampled(im,uv): return np.vstack([cv2.remap(im,(q[:,0]*im.shape[1]-.5).astype(np.float32).reshape(-1,1),(q[:,1]*im.shape[0]-.5).astype(np.float32).reshape(-1,1),cv2.INTER_LINEAR,borderMode=cv2.BORDER_REFLECT).reshape(len(q),-1) for q in np.array_split(uv,len(uv)//30000+1)])
def spots(uv,I):
    """For each point of the picture: which triangle it lies on (or just beside), and where on it."""
    W=np.full((SIZE,SIZE),-1,int); B=np.zeros((SIZE,SIZE,3))
    for k,(a,b,c) in enumerate(uv[I]*SIZE):
        d=(b[1]-c[1])*(a[0]-c[0])+(c[0]-b[0])*(a[1]-c[1]); (x0,y0),(x1,y1)=np.floor(np.min([a,b,c],0)-2).astype(int).clip(0),np.ceil(np.max([a,b,c],0)+2).astype(int).clip(0,SIZE-1)
        if abs(d)<1e-9: continue
        X,Y=np.meshgrid(np.arange(x0,x1+1)+.5,np.arange(y0,y1+1)+.5); p=((b[1]-c[1])*(X-c[0])+(c[0]-b[0])*(Y-c[1]))/d; q=((c[1]-a[1])*(X-c[0])+(a[0]-c[0])*(Y-c[1]))/d; w=np.stack([p,q,1-p-q],-1); low=w.min(-1); now=W[y0:y1+1,x0:x1+1]; put=(low>=-1e-6)|((low>-.35)&(now<0)); now[put]=k; B[y0:y1+1,x0:x1+1][put]=w[put]
    y,x=np.where(W>=0); return y,x,W[y,x],B[y,x]
def nearest(P,Q,k=12):
    """For each of Q the nearest place on the triangles P: (which, where on it)."""
    near=cKDTree(P.mean(1)).query(Q,k=k)[1]; far=np.full(len(Q),1e9); at=np.zeros((len(Q),3)); on=np.zeros(len(Q),int)
    for t in near.T: a,e,g=P[t,0],P[t,1]-P[t,0],P[t,2]-P[t,0]; v=Q-a; ee,eg,gg,ve,vg=[(p*q).sum(1) for p,q in ((e,e),(e,g),(g,g),(v,e),(v,g))]; d=ee*gg-eg*eg+1e-20; x=((gg*ve-eg*vg)/d).clip(0,1); y=((ee*vg-eg*ve)/d).clip(0,1); s=np.maximum(1,x+y); x/=s; y/=s; D=((a+e*x[:,None]+g*y[:,None]-Q)**2).sum(1); o=D<far; far[o]=D[o]; on[o]=t[o]; at[o]=np.stack([1-x-y,x,y],1)[o]
    return on,at
def make(path,key):
    row=ROWS[key]; P,N,U,I,colour,relief=opened(path); up,D=unit(np.array(row['cut'][0],float)),row['cut'][1]
    side=P[I].mean(1); near=(side[:,0]>.05)&(side[:,1]>row['eye'][0]); V,T,I=welded(P,I[near]); mid=V[T].mean(1); on=(mid@up>D)|((mid[:,1]>row['all'])&(mid[:,0]>.1)); T,I=T[on],I[on]
    l=connected_components(web(V,T),directed=False)[1]; most=np.bincount(l[T[:,0]]).argmax(); on=l[T[:,0]]==most; T,I=T[on],I[on]; used,t=np.unique(T,return_inverse=True); t=t.reshape(-1,3); Q=V[used]; r=np.array(rims(t)[0]); Q[r]-=np.outer(Q[r]@up-D,up); print(len(t),'triangles on the model')
    L,F=fast_simplification.simplify(Q.astype(np.float32),t.astype(np.int32),target_count=MANY,agg=3); L=L.astype(float); F=F.astype(int); r=np.array(rims(F)[0]); foot=L[r].mean(0)
    # its foot goes on into the head a little, somewhat narrower
    rows=[r]
    for d in (.15,.3,.45): q=foot+(L[r]-foot)*(1-.075*d)-up*d*row['eye'][1]; rows.append(len(L)+np.arange(len(r))); L=np.vstack([L,q])
    F=np.vstack([F]+[[t for i in range(len(r)) for a,b,c,d in [(A[i],A[(i+1)%len(r)],B[i],B[(i+1)%len(r)])] for t in ((a,c,b),(b,c,d))] for A,B in zip(rows,rows[1:])])
    # near the skin its ridges are evened out, as skin and horn go over into each other there
    e=np.vstack([F[:,[0,1]],F[:,[1,2]],F[:,[2,0]]]); e=np.vstack([e,e[:,::-1]]); G=coo_matrix((np.ones(len(e)),(e[:,0],e[:,1])),shape=(len(L),)*2).tocsr(); G.data[:]=1; deg=np.asarray(G.sum(1)).ravel()[:,None]; high=((L-foot)@up)/row['eye'][1]; k=(np.clip(1-(high-FOOT[0])/FOOT[1],0,1)*(high>-.1))[:,None]*.6
    K,O=L.copy(),normals(L,F)   # (as it was: what its pictures are taken from)
    for _ in range(25): L=L*(1-k)+k*(G@L)/deg
    M=normals(L,F); at=xatlas.Atlas(); at.add_mesh(L.astype(np.float32),F.astype(np.uint32),M.astype(np.float32)); c=xatlas.ChartOptions(); c.max_cost=8.; o=xatlas.PackOptions(); o.resolution=SIZE; o.padding=4; o.bruteForce=True; at.generate(c,o); m,F2,uv=at[0]; m=m.astype(int); F2=F2.astype(int); uv=np.nan_to_num(uv).astype(float)
    # its pictures, from the model
    y,x,tri,b=spots(uv,F2); f=F2[tri]; at3=lambda A,f,b:(A[f]*b[:,:,None]).sum(1); q,n=at3(K[m],f,b),unit(at3(O[m],f,b)); H=V[T]; on,w=nearest(H,q); hu=(U[I[on]]*w[:,:,None]).sum(1); hn=unit((N[I[on]]*w[:,:,None]).sum(1)); s=sampled(relief,hu)[:,::-1]/127.5-1; a,e=tangents(H[on],U[I[on]],hn); full=unit(a*s[:,:1]+e*s[:,1:2]+hn*s[:,2:3]); a,e=tangents(K[m][f],uv[f],n); s=unit(np.stack([(full*a).sum(1),(full*e).sum(1),(full*n).sum(1).clip(.15)],1))
    col=(sampled(colour,hu)/255)**2.2@np.array([.11,.59,.30]); level=col.mean(); C=np.full((SIZE,SIZE),round(255*LIGHT**(1/2.2)),np.uint8); C[y,x]=((LIGHT*(col/level)**.9).clip(0,1)**(1/2.2)*255).round(); S=np.zeros((SIZE,SIZE,3),np.uint8)+np.array([255,128,128],np.uint8); S[y,x]=((s[:,::-1]*.5+.5)*255).round().clip(0,255)
    # the line through its middle, from the foot to the tip, and how far along it each place is
    g=web(L,F); far=dijkstra(g.maximum(g.T),indices=r,min_only=True); far[np.isinf(far)]=0; inner=np.concatenate(rows[1:]); far[inner]=0; long=far/far.max(); k=np.linspace(0,1,LINE); line=np.array([(L*(w:=np.exp(-((long-v)/.03)**2)*(np.arange(len(L))<inner[0]))[:,None]).sum(0)/w.sum() for v in k]); line[0]=foot; line[-1]=L[long.argmax()]
    # as it stands on a head: upright along the way the place faces, in metres
    c,s_=np.cos(np.radians(row['lean'])),np.sin(np.radians(row['lean'])); out=unit(OUT); v=np.cross([0,1,0],out); K=np.array([[0,-v[2],v[1]],[v[2],0,-v[0]],[-v[1],v[0],0]]); up_=np.eye(3)+K+K@K/(1+out[1]); turn=up_.T@np.array([[c,-s_,0],[s_,c,0],[0,0,1]]); by=UNIT*row['size']/row['eye'][1]; put=lambda q:(q-foot)@turn.T*by
    line=put(line); k=Pack(); k.meta=dict(kind=key,light=LIGHT,line=np.round(line,5).ravel().tolist(),up=np.round(turn@up,4).tolist(),rim=np.unique(m,return_index=True)[1][np.searchsorted(np.unique(m),r)].tolist(),colours=f'part.{key}-c.webp',slopes=f'part.{key}-n.webp'); k.add('pos',put(L)[m],'q16',1e-5); k.add('nor',np.round(M[m]@turn.T*127).astype(np.int8)); k.add('uv',np.round(uv*32767).astype(np.uint16),'d16'); k.add('along',np.round(long[m]*32767).astype(np.uint16),'d16'); k.add('I',F2,'tri')
    P_=R+'public/scene-maker/assets/people/'; n=k.save(P_+f'part.{key}.bin'); cv2.imwrite(P_+f'part.{key}-c.webp',C,[cv2.IMWRITE_WEBP_QUALITY,90]); cv2.imwrite(P_+f'part.{key}-n.webp',S,[cv2.IMWRITE_WEBP_QUALITY,90]); print(len(F2),'triangles,',len(m),'corners, %.0f cm long,'%(np.linalg.norm(np.diff(line,axis=0),axis=1).sum()*100),'its own light %.4f,'%level,n,*(os.path.getsize(P_+f'part.{key}-{q}.webp') for q in 'cn'),'bytes')
if __name__=='__main__': make(sys.argv[1],sys.argv[2])
