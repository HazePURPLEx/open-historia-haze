"""The skin of a head that isn't a human's, for anybody's face and body (people/skin.js): its colours, without its eyes, nose and mouth, on both shared meshes, hers and his; and how much the scales (scales.py) stand out where.
  python3 skin.py KEY [KEY ...]      ->  KEY.skin-her.webp, KEY.skin-him.webp (half a minute; after shared.py KEY), then ../many.py
A picture: from the top down its colours; how much its scales stand out; and on its own mesh, where its own scales are painted (its neck is filled in, and has none)."""
import sys,numpy as np,cv2,scipy.sparse as sp; from scipy.sparse.linalg import splu; from scipy.spatial import cKDTree
from ears import unpack,P as OUT
SIZE=1024; MARKS=('chin','lips','nose','eye','forehead','crown')
class Mesh:
    def __init__(s,who,key=None):
        m,A=unpack(OUT+f'shared.{who}.bin')[:2]; s.who,s.V,s.at=who,A['at'],{k:A['at'][v] for k,v in m['meta']['marks'].items()}; s.U=A['uv'].reshape(-1,2)/65535.; s.I=A['I'].reshape(-1,3); s.place=A['place']; s.n=len(s.V); s.T=s.place[s.I]
        e=np.concatenate([s.T[:,[0,1]],s.T[:,[1,2]],s.T[:,[2,0]]]); G=sp.coo_matrix((np.ones(len(e)),(e[:,0],e[:,1])),(s.n,s.n)).tocsr(); G=((G+G.T)>0).astype(float); s.W=sp.diags(1/np.maximum(1,np.asarray(G.sum(1)).ravel()))@G
    def even(s,v,times):
        for _ in range(times): v=s.W@v
        return v
    def seen(s,pic):
        """What a picture (as wide as high) says at each place of the mesh."""
        u=(s.U*len(pic)).clip(0,len(pic)-1).astype(int); v=pic[u[:,1],u[:,0]].reshape(len(u),-1); many=np.maximum(1,np.bincount(s.place,minlength=s.n)); return np.stack([np.bincount(s.place,v[:,k],s.n)/many for k in range(v.shape[1])],-1)
    def round(s,x,y,rx,ry):
        """How far from a place in the front of the face, by how wide and how high it is: 1 at its edge."""
        return np.sqrt(((abs(s.V[:,0])-x)/rx)**2+((s.V[:,1]-y)/ry)**2+(np.maximum(0,s.at['eye'][2]-.54-s.V[:,2])/1.1)**2)
    def features(s): y=s.at['lips'][1]; n=s.at['nose'][1]; return np.minimum.reduce([s.round(1.05,-.12,1.25,.85),s.round(0,n-.15,.75,1.1),s.round(0,y-.38,1.75,.75)])<1
    def strong(s):
        """How much scales stand out: least round eyes, nose and lips."""
        y=s.at['lips'][1]; n=s.at['nose'][1]; d=np.minimum.reduce([s.round(1.02,0,1.,.62),s.round(0,y-.53,1.25,.62),s.round(0,n-.2,.62,1.1),s.round(.95,n-.35,.8,.75)+.35]); d=np.clip((d-.7)/.9,0,1); return s.even(.42+.58*d*d*(3-2*d),20)[:,None]
    def drawn(s,val):
        """A picture of what each place has, a little past the edges of its pieces."""
        U=s.U*SIZE; c=val.shape[1]; F=np.full((SIZE,SIZE,c),-1,np.float32)
        for t,p in zip(s.I,s.T):
            q=U[t]; a=np.maximum(0,np.floor(q.min(0)).astype(int)-1); b=np.minimum(SIZE,np.ceil(q.max(0)).astype(int)+2); D=np.array([q[1]-q[0],q[2]-q[0]]).T
            if abs(np.linalg.det(D))<1e-9: continue
            xx,yy=np.meshgrid(np.arange(a[0],b[0]),np.arange(a[1],b[1])); w=np.linalg.inv(D)@np.stack([xx.ravel()-q[0,0]+.5,yy.ravel()-q[0,1]+.5]); g=1-w.sum(0); ok=(w.min(0)>-.3)&(g>-.3); F[yy.ravel()[ok],xx.ravel()[ok]]=g[ok,None]*val[p[0]]+w[0][ok,None]*val[p[1]]+w[1][ok,None]*val[p[2]]
        for _ in range(8): d=cv2.dilate(F,np.ones((3,3))).reshape(F.shape); F=np.where(F<0,d,F)
        return F
    def like(s,o):
        """Where each of its places is on the other mesh: by the marks, up and down, and the depth of the eyes."""
        X=s.V.copy(); ys=[s.at[m][1] for m in MARKS]; X[:,1]=np.interp(s.V[:,1],[-20,*ys,20],[o.at['chin'][1]-(20+ys[0]),*[o.at[m][1] for m in MARKS],o.at['crown'][1]+20-ys[-1]]); X[:,2]+=o.at['eye'][2]-s.at['eye'][2]; d,i=cKDTree(o.V).query(X,k=6); w=1/(d+.02)**2; w/=w.sum(1,keepdims=True); return lambda v:(v[i]*w[:,:,None]).sum(1)
def head(key):
    who=unpack(OUT+key+'.mix.bin')[0]['meta']['who']; S=Mesh(who); C=cv2.imread(OUT+key+'.mix-c.webp').astype(np.float32); g=np.log(C.mean(2)+8); d=g-cv2.GaussianBlur(g,(0,0),6); rough=np.sqrt(cv2.GaussianBlur(d*d,(0,0),12))
    r=np.clip((S.even(S.seen(np.clip((rough-.05)/.05,0,1)),25)-.55)/.35,0,1); r=S.even(r,12)   # where it is painted with scales, and not filled in
    c=np.log(S.seen((cv2.GaussianBlur(C,(0,0),3.5)/255.)**2.2)+.004); free=S.features()|(r[:,0]<.3); f,have=np.where(free)[0],~free; L=sp.identity(S.n)-S.W; lu=splu((L[f][:,f]+1e-6*sp.identity(len(f))).tocsc()); c[f]=np.stack([lu.solve(-(L[f][:,have]@c[have][:,k])) for k in range(3)],-1)   # (its features, filled in from round them)
    c=S.even(c,5)   # its bands stay, a little stronger; single spots of another colour are held back
    mean=c[have].mean(0); d=c-mean; l=d.mean(1,keepdims=True); c=mean+l*1.2+(d-l)*.45; light=lambda c:(np.exp(c)-.004).clip(0,1)**(1/2.2)
    for to in ('her','him'):
        T=S if to==who else Mesh(to); v=c if T is S else T.like(S)(c); parts=[T.drawn(light(v)),np.repeat(T.drawn(T.strong()),3,2)]
        if T is S: parts.append(np.repeat(T.drawn(r),3,2))
        pic=np.vstack([np.where(p<0,q,p) for p,q in zip(parts,(0,1,0))]); cv2.imwrite(OUT+f'{key}.skin-{to}.webp',(pic.clip(0,1)*255).round().astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,92])
    print(key,colours(key))
def colours(key):
    """For the list: its skin as the head has it, and from dark to light what its scales are on the body."""
    m=unpack(OUT+key+'.mix.bin')[0]['meta']; p=cv2.imread(OUT+f"{key}.skin-{m['who']}.webp")[:,:,::-1].astype(float); a=p[:SIZE][p[2*SIZE:,:,0]>200]; a=a[a.sum(1)>60]; o=np.argsort(a@[.30,.59,.11]); at=lambda q,by=1.:'#%02x%02x%02x'%tuple(int(round(min(255,v*by))) for v in np.median(a[o[int((q-.02)*len(o)):int((q+.02)*len(o))]],0)); return [m['skin'],at(.05,.82),at(.5),at(.95)]
if __name__=='__main__':
    for k in sys.argv[1:]: head(k)
