"""Every head on one shared mesh, so that the scene maker can put a face together from several (people/mixed.js): one woman's eyes, another's nose, mouth or jaw.
  python3 shared.py her               ->  shared.her.bin, shared.her.parts.webp: the mesh, and which part of the face each place of it is of
  python3 shared.py KEY [KEY ...]     ->  KEY.mix.bin, KEY.mix-c.webp, KEY.mix-n.webp: this head on it (about a minute each)
  python3 shared.py new               ->  that, for every head that has none yet or has been made anew since
All from the finished head files, never his own. The head itself, worn as it is, isn't touched. Look at each one beside its original before it goes in (README.md)."""
import os,sys,json,subprocess,numpy as np,cv2; from scipy.sparse import coo_matrix,diags; from scipy.sparse.linalg import splu; from scipy.spatial import cKDTree; from scipy.ndimage import distance_transform_edt as far
from marks import load,marksOf,P,R,WORK,HEADS; from matplotlib.path import Path; from wrap import weld,normals,raster,rebuilt; from pack import Pack; 
SHARED={'her':'woman-27-white-1','him':'man-28-latino-1'}   # (whose mesh it is: Clara's, and Mateo's for the men, whose necks are a man's)
CREASE={'her':((-.87,-2.92,1.45),.32)}   # (a place under the jaw where that mesh is folded: evened out; Mateo's has none)
LIPS=[61,146,91,181,84,17,314,405,321,375,291,409,270,269,267,0,37,39,40,185]   # (round the lips, among the 478 marks)
PARTING=[78,191,80,81,82,13,312,311,310,415,308]   # (where the lips meet)
PARTS=('eyes','nose','mouth','jaw'); SLOPES=.7; SIZE=2048
soft=lambda a,b,x:(lambda k:k*k*(3-2*k))(np.clip((x-a)/(b-a),0,1)); lin=lambda c:(c/255.)**2.2
def steep(S,was,now=SLOPES):
    """Slopes drawn for one strength, for another: the light falls on them as it did."""
    q=np.stack([S[...,2]/127.5-1,S[...,1]/127.5-1],-1); t=q*was/now/np.sqrt(np.maximum(.04,1-(q**2).sum(-1,keepdims=True))); q=t/np.sqrt(1+(t**2).sum(-1,keepdims=True)); return np.dstack([S[...,0],((q[...,1]+1)*127.5).round(),((q[...,0]+1)*127.5).round()]).clip(0,255).astype(np.uint8)
class Shared:
    def __init__(s,who):
        s.who=who; s.key=SHARED[who]; s.A=load(s.key); V,s.w=weld(s.A['p'])
        if abs(np.diff(s.w)).max()>32000:   # (the corners of one place next to each other, where they lay too far apart for the file)
            o=np.argsort(s.w,kind='stable'); back=np.empty(len(o),int); back[o]=np.arange(len(o)); s.A.update({k:s.A[k][o] for k in('p','n','uv','dark') if s.A[k] is not None},I=back[s.A['I']]); V,s.w=weld(s.A['p'])
        T=s.w[s.A['I']]; s.T=T; s.ok=T[(T[:,0]!=T[:,1])&(T[:,1]!=T[:,2])&(T[:,0]!=T[:,2])]; n=len(V); E=s.E=np.unique(np.sort(np.r_[s.ok[:,[0,1]],s.ok[:,[1,2]],s.ok[:,[2,0]]],1),axis=0); near=coo_matrix((np.ones(2*len(E)),(np.r_[E[:,0],E[:,1]],np.r_[E[:,1],E[:,0]])),shape=(n,n)).tocsr(); s.near=diags(1/np.asarray(near.sum(1)).ravel())@near
        at,wide=CREASE.get(who,((0,0,99),1)); m=np.clip(1.6-np.linalg.norm(V-at,axis=1)/wide,0,1)[:,None]
        for _ in range(80): V=V+(s.near@V-V)*m*.7
        s.V=V; s.A['p']=V[s.w]; m=m[s.w]; s.A['n']=s.A['n']*(1-m)+normals(V,s.ok)[s.w]*m; f=WORK+f'cover-{s.key}.npz'
        if not os.path.exists(f): t,b=raster(s.A['uv'],s.A['I'],SIZE); np.savez(f,tri=t,bar=b)
        z=np.load(f); s.cover=z['tri'],z['bar']; s.on=s.cover[0]>=0; s.ti=s.cover[0][s.on]; b=s.cover[1][s.on].clip(0,1); s.ba=b/b.sum(1,keepdims=True); s.first=np.unique(s.w,return_index=True)[1]
        # which part of the face each place is of, 0 to 1 each, going over softly; what none of them takes is the head itself: skull, ears, neck
        x,y,z=abs(V[:,0]),V[:,1],V[:,2]; front=soft(1.2,2.4,z)
        nose=soft(1.25,.70,x/np.interp(y,[-1.7,-1.2,-.6,0,.5],[.95,1.0,.75,.42,.36]))*soft(-1.62,-1.42,y)*soft(.75,.05,y)*front
        eyes=soft(1.3,.85,np.hypot(np.maximum(0,x-1.05)/1.05,(y-.28)/1.0))*soft(-.95,-.45,y)*front*(1-nose)
        mouth=soft(1.35,.85,np.hypot(x/1.25,(y+1.98)/.62))*front*(1-nose)
        jaw=soft(-.6,-1.7,y+.25*soft(.6,2.2,x))*soft(-.6,.9,z+1.2*soft(-1,-2.5,y))*soft(-4.3,-3.75,y)*(1-mouth)*(1-nose)*(1-eyes)
        whole=np.maximum(1,eyes+nose+mouth+jaw); s.parts=np.stack([eyes,nose,mouth,jaw],1)/whole[:,None]
        s.open=(np.hypot((x-1.0)/.50,(y-.03)/.24)<1)&(z>2); v=s.open*1.
        for _ in range(3): v=s.near@v
        s.eye=v
        # each part keeps its own form, and what doesn't meet between two of them is spread out evenly; the eyes stay in their place
        s.G=coo_matrix((np.r_[np.ones(len(E)),-np.ones(len(E))],(np.r_[np.arange(len(E)),np.arange(len(E))],np.r_[E[:,1],E[:,0]])),shape=(len(E),n)).tocsr(); s.D=diags(1/(np.linalg.norm(V[E[:,0]]-V[E[:,1]],axis=1)+.004)); s.hold=np.where(s.open,2.,0)+np.where(y<-4.2,.5,0)+1e-6; s.lu=splu((s.G.T@s.D@s.G+diags(s.hold)).tocsc())
    def folds(s):
        """Where the lips meet and round the nostrils, 0 to 1: two meshes are folded differently there, and the edge comes out ragged. (The men only: the women's were looked at as they are.)"""
        V=s.V; line=marksOf(s.key,s.A)[PARTING]; q=np.concatenate([line[:-1]+(line[1:]-line[:-1])*t for t in np.linspace(0,1,9)]); m=soft(.24,.10,cKDTree(q).query(V[:,:2])[0]); return (np.maximum(m,soft(.42,.30,np.hypot((abs(V[:,0])-.42)/1.2,(V[:,1]+1.36)/.8)))*(V[:,2]>2))[:,None]
    def evened(s,X,nor):
        """There this head's places follow the shared mesh's own line, moved evenly, and are lit as they then lie, not as the nearest place of the other lip is."""
        if s.who!='him' or X is s.V: return X,nor
        m=s.folds(); D=X-s.V
        for _ in range(30): D=D+(s.near@D-D)*m*.7
        X=s.V+D; N=normals(X,s.ok)
        for _ in range(4): N=N+(s.near@N-N)*m*.6
        nor=nor*(1-m)+N*m; return X,nor/(np.linalg.norm(nor,axis=1,keepdims=True)+1e-9)
    def rest(s,X):
        """What each part of this head (`X`: how far it is from the shared one) does to the whole of a face, beyond its own places: smooth, so it takes little room."""
        out=[]
        for i,k in enumerate(PARTS): W=s.parts[:,i]; g=((W[s.E[:,0]]+W[s.E[:,1]])/2)[:,None]*(s.G@X); h=s.hold*(s.open if k=='eyes' else 0); out.append(s.lu.solve(s.G.T@(s.D@g)+h[:,None]*X)-W[:,None]*X)
        return out
    def write(s):
        m=s.A['meta']; marks={**{k:v for k,v in m['at'].items()},'corner':[*m['corner'],m['at']['lips'][2]]}; t=cKDTree(s.V); ids={k:int(t.query(v)[1]) for k,v in marks.items()}
        k=Pack(); k.meta=dict(who=s.who,marks=ids,slopes=SLOPES,parts=PARTS); A=s.A; k.add('at',s.V,'q16',4e-4); k.add('place',s.w,'d16'); k.add('uv',np.round(A['uv']*65535).astype(np.uint16)); k.add('I',A['I'],'tri'); k.add('dark',A['dark']); k.add('part',s.parts,'q16',1/32000); print(k.save(P+f'shared.{s.who}.bin'),'bytes, the mesh')
        a=np.zeros((SIZE,SIZE,5),np.uint8); v=np.c_[s.parts,s.eye]; a[s.on]=np.round((v[s.T[s.ti]]*s.ba[...,None]).sum(1)*255); j=far(~s.on,return_distances=False,return_indices=True); a=a[j[0],j[1]]; q=marksOf(s.key,s.A)[LIPS]; xy=(s.V[s.T[s.ti]]*s.ba[...,None]).sum(1); lips=np.zeros((SIZE,SIZE),np.uint8); lips[s.on]=255*(Path(q).contains_points(xy[:,:2])&(xy[:,2]>2)); a=np.dstack([a,cv2.GaussianBlur(lips[j[0],j[1]],(0,0),5)]); a=cv2.resize(a,(SIZE//2,SIZE//2),interpolation=cv2.INTER_AREA); f=P+f'shared.{s.who}.parts.webp'; cv2.imwrite(f,np.hstack([a[...,[2,1,0]],np.dstack([a[...,5],a[...,4],a[...,3]])]),[cv2.IMWRITE_WEBP_QUALITY,101]); print(os.path.getsize(f),'bytes, which part is where')
    def head(s,key):
        B=load(key); assert B['meta']['who']==s.who,key; h=dict(X=s.V,nor=s.A['n'],C=s.A['C'],S=s.A['S']) if key==s.key else rebuilt(s.key,s.A,key,B,s.cover); a=s.V; X,nor=s.evened(h['X'],h['nor'][s.first])
        skin=(abs(a[:,0])<1.9)&(a[:,2]>2)&(((a[:,1]>1.1)&(a[:,1]<1.7))|((a[:,1]<-.75)&(a[:,1]>-1.3)&(abs(a[:,0])>.95))); m=skin[s.T].all(1)[s.ti]; tone=np.median(lin(h['C'][s.on][m].astype(float)),0)[::-1]
        nose=(abs(a[:,0])<.35)&(a[:,1]>-1.25)&(a[:,1]<-.35)&(a[:,2]>2); lit=np.median(lin(h['C'][s.on][nose[s.T].all(1)[s.ti]].astype(float)),0)[::-1]   # (how light the nose is painted beside the cheeks)
        q=np.zeros(s.on.shape,bool); q[s.on]=m; l=lin(h['C'].astype(float))@[.11,.59,.30]; l/=np.median(l[q]); rough=float(np.median(abs(cv2.GaussianBlur(l,(0,0),1.5)-cv2.GaussianBlur(l,(0,0),8))[q])*1.48)   # (how rough the skin is painted: people have .01 to .04, scales .24)
        C,S=h['C'],steep(h['S'],B['meta'].get('slopes',1)); cv2.imwrite(P+key+'.mix-c.webp',C,[cv2.IMWRITE_WEBP_QUALITY,86]); cv2.imwrite(P+key+'.mix-n.webp',S,[cv2.IMWRITE_WEBP_QUALITY,82])
        k=Pack(); k.meta={**B['meta'],'slopes':SLOPES,'tone':[round(float(v),5) for v in tone],'nose':[round(float(v),5) for v in lit],**({'scales':round(rough,3)} if rough>.1 else {}),**({} if h.get('human',True) else {'nostrils':False})}; k.add('off',X-s.V,'q16',4e-4)   # (`nostrils`: no human's nose: they are in its picture, not on the mesh)   # (how far each place is from where the shared mesh has it: it takes the least room)
        for n,v in zip(PARTS,s.rest(X-s.V)): k.add(n,v,'q16',4e-4)
        k.add('nor',np.round(nor*127).astype(np.int8)); f=P+key+'.mix.bin'; k.save(f); lidded(f,X[s.w],s.A['uv'],s.A['I'],C,k); print(key,*(os.path.getsize(P+f'{key}.mix{x}') for x in('.bin','-c.webp','-n.webp')),'bytes')
def lidded(f,p,uv,I,C,k):
    """Its shut eyes and the colour of its neck, as every head has them (lids.py)."""
    from lids import lids_lie,shut_eyes,ring; m=k.meta
    if m.get('lashes'): k.add('lie',lids_lie(p,uv,I,C,m.get('slant')))
    k.add('shut',shut_eyes(p,uv,I,C,m.get('slant'))); k.add('ring',ring(p,uv,I,C,m['low'])); k.save(f)
def wanted():
    for k,h in HEADS.items():
        if h['who'] not in SHARED or k=='sophie': continue   # (Sophie's hair is one with her skull)
        f=P+k+'.mix.bin'
        if not os.path.exists(f) or os.path.getmtime(f)<os.path.getmtime(P+k+'.head.bin'): yield k
if __name__=='__main__':
    names=sys.argv[1:]; todo=[k for n in names for k in ([] if n in SHARED else wanted() if n=='new' else [n])]
    for w in SHARED:
        mine=[k for k in todo if HEADS[k]['who']==w]
        if w in names or mine:
            s=Shared(w)
            if w in names: s.write()
            for k in mine: s.head(k)
