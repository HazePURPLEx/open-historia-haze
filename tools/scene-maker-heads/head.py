"""One of his Meshy files (a head and shoulders, or a whole person; .glb) made into a head the scene maker puts on our own body:
  python3 head.py sophie his-file.glb   ->  public/scene-maker/assets/people/sophie.head.bin, sophie.head-c.webp (colour), sophie.head-n.webp (slopes, and how rough)
What has to be placed by hand for each head stands in heads.json, in the file's own measures: the middle of her left eye [x, y]; `neck`: how low it is cut and the middle of the neck [y, z];
the corner of the mouth; the chin; an ear lobe; `iris` [x, y, how wide, how light (linear)], in halves of the distance between the eyes, and `eyes`, its colour; `middle`: how far to the side the middle of the face is, where it isn't at 0; `strands`: where thin locks that hang free are taken off; `lines`: boxes on the skin where what they left is wiped away.
And where one needs it: `slant`, `irisesAt`, `opening` (eyes that aren't a human's: mixing/README.md); `keeps` (parts of it that nobody else can wear: ["mouth", "jaw"]); `size` (1: the eyes as far apart as Sophie's); `bald` (it wears our hair); `tone` (its skin's colour, and what it should be); `slopes` (how much of Meshy's fine relief stays); `freckles`: where they stand in his picture (freckled); `fade` {"face": .., "neck": .., "skull": ..}, 0 to 1: how much of the freckles that Meshy painted itself goes (on the neck 1 unless said, as our body has none); `threads`: boxes round thin threads that hang from a torn ear; `folds` (with `freckles`): how strongly the fine lines and folds of the picture are laid on, about 1, where Meshy made an older face too smooth; `strokes`: boxes where thin dark strokes painted on bare skin are taken off (unstroked); `lined`: how much deeper the lines that an older face has already get (1 or 2); `ears`: how many times torn folds inside the ears are evened (10 or so); `smooth`: boxes (in halves of the distance between the eyes, both sides alike) where what Meshy modelled too deep is softened; `flat`: boxes like those, where thin ridges that Meshy modelled (stray lashes, the hairs of a brow) are laid flat; `move`: boxes, and how far the skin in each goes (a frown lifted, the corners of a mouth); `even` (how much the blotches on temples and scalp, and the edge of a paler scalp, are evened, 0 to 1); `lashes` (0: Meshy modelled none, and her lids keep their own shape when they shut); `shadow` (how much lighter the dark round her eyes gets, 0 to 1); `tint` {"iris": [red, green, blue], "lips": [...], "brows": [...]}, how many times as light, where Meshy made them duller than the picture; `pupils` [[x, y, how wide], [..]]: her left and her right one, where Meshy painted them askew; `makeup` {"eyes": .., "wing": .., "brows": .., "cheeks": ..}, 0 to 1, how much of the make-up that Meshy painted on goes; `parted` (0 to 1): how much of the teeth between lips a little apart takes the dark of the line where they meet; `nostrils` [x, y, how far round, and if the crease beside them turns ragged: how shut in a corner must be to get dark at all (0.35), and the dark goes over softly], where Meshy left them the colour of skin; `shaved`: how much of the warmth of the face the shadow of a shaved skull gets (0 on dark skin, which has it already); `sides` (with `nostrils`: how dark the sides of the nose are kept, 1 unless said; less for a broad nose, whose sides would get a dark line round them); `stubble` (0 to 1, how much of the shadow of a moustache or a beard goes); `balls`: about 0.42, the eyes turned as balls are, where Meshy gave them so few triangles that they shine like milk; `lips`: where the lips are, when make-up would miss them (rims.py says how); `slim`: how broad a neck much broader than ours stays (0.86), or it steps in below the chin.
Ask Meshy for a plain top and 300k: a ribbed one takes the triangles that the face needs.
In the .bin everything is measured in half the distance between the eyes, from the middle between them, and from the middle of the neck (z). His own Meshy files never go into the game: they are on the branch heads/originals."""
import sys,os,io,json,struct; import numpy as np, cv2
from scipy.spatial import cKDTree
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components
HERE=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,HERE+'/../scene-maker-clothes'); from pack import Pack
OUT=HERE+'/../../public/scene-maker/assets/people/'; SIZE=2048; GAP=6
def glb(path):
    b=open(path,'rb').read(); n=struct.unpack('<I',b[12:16])[0]; j=json.loads(b[20:20+n]); B=b[28+n:]; T={5126:('<f4',4),5125:('<u4',4),5123:('<u2',2)}; K={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4}
    def acc(i):
        a=j['accessors'][i]; v=j['bufferViews'][a['bufferView']]; t,s=T[a['componentType']]; k=K[a['type']]; assert v.get('byteStride',s*k)==s*k; return np.frombuffer(B,t,a['count']*k,v.get('byteOffset',0)+a.get('byteOffset',0)).reshape(-1,k)
    p=j['meshes'][0]['primitives'][0]; m=j['materials'][p['material']]; pbr=m['pbrMetallicRoughness']
    def pic(r):
        v=j['bufferViews'][j['images'][j['textures'][r['index']]['source']]['bufferView']]; o=v.get('byteOffset',0); return cv2.imdecode(np.frombuffer(B[o:o+v['byteLength']],np.uint8),cv2.IMREAD_COLOR)
    A=p['attributes']; return acc(A['POSITION']).astype(float),acc(A['NORMAL']).astype(float),acc(A['TEXCOORD_0']).astype(float),acc(p['indices']).reshape(-1,3).astype(int),pic(pbr['baseColorTexture']),pic(m['normalTexture']),pic(pbr['metallicRoughnessTexture'])
def main(key,path,*_):
    R=json.load(open(HERE+'/heads.json'))[key]; P,N,U,I,C,S,Q=glb(path); unsure=[]
    N=creased(P,N,U,I)
    if not all(k in R for k in('skin','eye','neck','mouth','chin','lobe')):   # (what is set by hand counts first)
        from find import find; found,unsure=find(P,N,U,I,C,R.get('_look')); found['size']=round(found['size']*(.974 if R['who']=='him' else 1),3); R={'bald':True,'slopes':.4,**found,**R}; print(key,'found:',json.dumps(found)); print(key,'not sure of:',', '.join(unsure) or 'nothing')
        if R.get('picture') and 'tone' not in R: R['tone']=toned(R)
        if 'tone' in R: R['skin']=bodyTone(R['tone'][1])
    if R.get('middle'): P=P-[R['middle'],0,0]   # (a face that doesn't stand in the middle of its file)
    low,nz=R['neck']; ex,ey=R['eye']; W=C.shape[0]; big_=ex/.0308; own='tex' in R
    if own: N,I=turned(P,N,I,low-.5*ex); P,N,U,I=closed(P,N,U,I,low-.5*ex)
    if own: P,N=straight(P,N,I,R['chin'],low,nz,ex); C,S,Q=bare(P,U,I,C,S,Q,R['chin'],low,nz,ex,R['tex']); C=specks(P,U,I,C,R['chin'],low,ex); C=shaved(P,U,I,C,R,nz,R.get('shaved',.85))
    if R.get('slim'): P,N=slimmer(P,N,I,R['slim'],ey,nz,ex)
    if R.get('fade'): C=faded(P,U,I,C,R,low,nz)
    if R.get('even'): C=evened(P,U,I,C,R,nz)
    if R.get('stubble'): C=shaven(P,U,I,C,R)
    if R.get('shadow'): C=eased(P,U,I,C,R)
    if R.get('tint'): C=tinted(P,U,I,C,R)
    if R.get('makeup'): C=cleaned(P,U,I,C,R)
    if R.get('parted'): C=lipsMet(P,U,I,C,R)
    if R.get('pupils'): C=pupilled(P,U,I,C,R)
    if R.get('strokes'): C=unstroked(P,U,I,C,R)
    if R.get('lined'): C=lined(P,U,I,C,R)
    if R.get('freckles') and R.get('picture'): C=freckled(P,N,U,I,C,R,nz)   # (what is set by hand has been looked at as it is)
    if R.get('cords') and R.get('picture'): C,P,N=corded(P,N,U,I,C,R,nz)
    w=np.unique(np.round(P,5),axis=0,return_inverse=True)[1].ravel(); n=w.max()+1; V=np.zeros((n,3)); V[w]=P; NN=np.zeros((n,3)); np.add.at(NN,w,N); NN/=np.linalg.norm(NN,axis=1,keepdims=True)+1e-9; J=w[I]
    thin=np.zeros(n,bool); s=R.get('strands')
    if s:   # a lock is skin close behind skin that faces the other way
        t=cKDTree(V); on=(V[:,1]<s['below'])&(V[:,1]>low-.005)&(abs(V[:,0])>s['out'])&(V[:,2]>s['front'])
        for i in np.where(on)[0]: k=np.array(t.query_ball_point(V[i],.010)); d=V[k]-V[i]; thin[i]=((NN[k]@NN[i]<-.35)&((d@NN[i])<-.0008)).any()
        l=connected_components(coo_matrix((np.ones(len(J)*2),(np.r_[J[:,0],J[:,1]],np.r_[J[:,1],J[:,2]])),shape=(n,n)),directed=False)[1]; big=np.argsort(-np.bincount(l)); piece=l==big[1] if len(big)>1 else thin; thin|=piece if V[piece][:,1].min(initial=9)>low-.1 else False
    if R.get('move'): V,NN=moved(V,NN,J,R['move'],ex,ey); P,N=V[w],np.where((abs(V[w]-P)>1e-7).any(1)[:,None],NN[w],N)
    if R.get('smooth'): V,NN=smoothed(V,NN,J,np.array(R['smooth']),ex,ey); P,N=V[w],np.where((abs(V[w]-P)>1e-7).any(1)[:,None],NN[w],N)
    if R.get('threads'): V,NN,on=unthreaded(V,NN,J,np.array(R['threads']),ex,ey); P,N=V[w],np.where(on[w][:,None],NN[w],N)
    if R.get('ears'): V,NN,on=evenEars(V,NN,J,R['ears'],[(R['lobe'][0])/ex,(R['lobe'][1]-ey)/ex,R['lobe'][2]/ex],ex,ey); P,N=V[w],np.where(on[w][:,None],NN[w],N)
    if R.get('flat'): P,V,NN,N=unridged(P,V,NN,N,U,I,w,C,np.array(R['flat']),ex,ey)
    # (a man's neck is broader)
    c=P[I]; lab=connected_components(coo_matrix((np.ones(len(J)*2),(np.r_[J[:,0],J[:,1]],np.r_[J[:,1],J[:,2]])),shape=(n,n)),directed=False)[1]; cnt=np.bincount(lab); c=P[I]; keep=(cnt[lab[J[:,0]]]>120)&(c[:,:,1].max(1)>low-.010*big_)&(thin[w][I].sum(1)<2)&(abs(c[:,:,0]).max(1)<.13*big_)&~((c[:,:,1].max(1)<low+.003*big_)&(abs(c[:,:,0]).max(1)>(.085 if R['who']=='him' else .062)*big_))
    if R.get('hang'):   # (its own hair falls lower than the neck is cut: `hang`, how far below it, and how far from the middle of the neck it has to lie, so that the foot of the bust isn't hair)
        down,out=R['hang']; m=c.mean(1); keep|=(m[:,1]<low+.01*big_)&(c[:,:,1].min(1)>low-down)&(np.hypot(m[:,0],m[:,2]-nz)>out)&((m[:,2]<nz-out*.8)|(abs(m[:,0])>out*.9))
    T=I[keep]
    if s:   # (what is left hanging in the air of a lock that was cut off)
        l=connected_components(coo_matrix((np.ones(len(T)*2),(np.r_[w[T[:,0]],w[T[:,1]]],np.r_[w[T[:,1]],w[T[:,2]]])),shape=(n,n)),directed=False)[1][w[T[:,0]]]; lone=np.bincount(l)[l]<120
        for i in np.unique(l[lone]): print('a loose bit, taken off:',(l==i).sum(),'triangles at',np.round(P[T[l==i]].reshape(-1,3).mean(0),4))
        T=T[~lone]
    while len(T)<R.get('fine',9000): P,N,U,T,w,V,NN=rounder(P,N,U,T,w,V,NN)   # (a head that Meshy gave few triangles: `fine`, how many it has to have)
    if R.get('tone'):   # Meshy came out darker than his picture: the skin (not eyes, brows and lashes, and the lips, which are pinker, only a little) from the one colour to the other
        g=np.power(np.arange(256)/255,2.2); a,b=(np.power(np.array(v[::-1])/255,2.2) for v in R['tone']); lift=np.stack([(255*np.clip(g*b[c]/a[c],0,1)**(1/2.2)).round() for c in range(3)],1).astype(np.uint8)[:,None]; f=C.astype(np.float32); m=np.clip((f.mean(2)-22)/40,0,1)*np.clip((f[...,2]-f[...,0]-8)/22,0,1); m*=1-.65*np.clip((f[...,0]/np.maximum(f[...,1],1)-R['tone'][0][2]/R['tone'][0][1]-.12)/.1,0,1); m=cv2.GaussianBlur(m,(0,0),3)[...,None]; n_=cv2.merge([cv2.LUT(C[...,c],lift[:,0,c]) for c in range(3)]); C=(f*(1-m)+n_*m).astype(np.uint8)
    # what the skin lost where a lock lay on it: each point of the picture gets its place on her, and what is darker than all round it there is wiped
    if R.get('lines'): wipe(C,S,P,N,U,T,np.array(R['lines']),W,ex,ey)
    if R.get('balls'): N=round_(P,N,R['balls'],ex,ey)
    u=np.unique(T); r=np.full(len(P),-1); r[u]=np.arange(len(u)); T=r[T]; p,nn,uv=P[u],N[u],U[u]%1.0000001
    nk=(abs(p[:,0])<1.*ex)&(p[:,1]<low+.8*ex)&(nn[:,2]>.5); t=(uv[nk]*W).astype(int).clip(0,W-1); print('colour of the front of the neck',np.median(C[t[:,1],t[:,0]],0)[::-1])
    # only the pieces of the picture that she uses, as large as they were
    l=connected_components(coo_matrix((np.ones(len(T)*2),(np.r_[T[:,0],T[:,1]],np.r_[T[:,1],T[:,2]])),shape=(len(u),)*2),directed=False)[1]; m=l.max()+1; lo=np.full((m,2),9.); hi=-lo; np.minimum.at(lo,l,uv); np.maximum.at(hi,l,uv)
    col,nor,uv=laid(C,S,Q,uv,l,m,lo,hi)
    cv2.imwrite(OUT+f'{key}.head-c.webp',col,[cv2.IMWRITE_WEBP_QUALITY,90]); cv2.imwrite(OUT+f'{key}.head-n.webp',nor,[cv2.IMWRITE_WEBP_QUALITY,90])
    q=(p-[0,ey,nz])/ex; f=lambda x,y,wide=.25: next(float(v.max()) for r in (1,1.5,2,3,5) if len(v:=q[(abs(q[:,0]-x)<wide*r)&(abs(q[:,1]-y)<.12*r)&(q[:,2]>0)][:,2])); mx,my=R['mouth'][0]/ex,(R['mouth'][1]-ey)/ex; ch=(R['chin']-ey)/ex; no=q[(abs(q[:,0])<.4)&(q[:,1]<-.3)&(q[:,1]>my)]; lobe=[R['lobe'][0]/ex,(R['lobe'][1]-ey)/ex,(R['lobe'][2]-nz)/ex]   # (only in front, and looked for wider where a coarse head has no corner: else her forehead is found on the back of her head)
    k=Pack(); k.meta=dict(key=key,who=R['who'],size=R.get('size',1),bald=R.get('bald',False),skin=R['skin'],corner=[round(mx,3),round(my,3)],low=round((low-ey)/ex,3),at=dict(lips=[0,round(my,3),round(f(0,my),3)],chin=[0,round(ch+.25,3),round(f(0,ch+.25),3)],nose=[round(float(v),3) for v in no[no[:,2].argmax()]],forehead=[0,1.25,round(f(0,1.25),3)],crown=[0,round(float(q[:,1].max()),3),0],lobe=[round(v,3) for v in lobe],eye=[1,0,round(f(1,0),3)]))
    k.meta['slopes']=R.get('slopes',1); k.meta.update(dict(lashes=1) if R.get('lashes',own) else {}); k.meta.update({x:R[x] for x in('iris','eyes','sides','slant') if x in R}); dark=np.zeros(len(q),np.uint8)
    if R.get('nostrils'):   # Meshy left them the colour of skin: how shut in each corner there is, by looking out of it in all directions
        x0,y0,wide,open_=[*R['nostrils'],0][:4]; near=(abs(abs(q[:,0])-x0/ex)<wide)&(abs(q[:,1]-(y0-ey)/ex)<wide)&(q[:,2]>f(0,-.9)-1.2); tri=q[T]; tri=tri[(abs(tri.mean(1)[:,0])<1)&(abs(tri.mean(1)[:,1]-(y0-ey)/ex)<1)&(tri.mean(1)[:,2]>2.5)]; g=np.arange(240)+.5; ph=np.arccos(1-2*g/240); th=np.pi*(1+5**.5)*g; D=np.c_[np.cos(th)*np.sin(ph),np.sin(th)*np.sin(ph),np.cos(ph)]; A,E1,E2=tri[:,0],tri[:,1]-tri[:,0],tri[:,2]-tri[:,0]
        kk=np.unique(np.round(q,4),axis=0,return_inverse=True)[1].ravel(); ns=np.zeros((kk.max()+1,3)); np.add.at(ns,kk,nn); ns/=np.linalg.norm(ns,axis=1,keepdims=True)+1e-9
        flat=np.cross(E2,E1); mid_=A+(E1+E2)/3; reach=np.linalg.norm(np.stack([A,A+E1,A+E2])-mid_,axis=2).max(0)+.8; seen={}   # (each place once, and only what is near enough)
        for i in np.where(near)[0]:
            if kk[i] in seen: dark[i]=seen[kk[i]]; continue
            n_=ns[kk[i]]; d=D[D@n_>.15]; o_=q[i]+n_*.012; g_=np.linalg.norm(mid_-o_,axis=1)<reach; s_=o_-A[g_]; a_=d@flat[g_].T; a_[abs(a_)<1e-12]=1e-12; u_=d@np.cross(E2[g_],s_).T/a_; qv=np.cross(s_,E1[g_]); v_=(d@qv.T)/a_; t_=(E2[g_]*qv).sum(1)[None]/a_; hit=((u_>=0)&(v_>=0)&(u_+v_<=1)&(t_>1e-4)&(t_<.8)).any(1); c_=d@n_; dark[i]=seen[kk[i]]=round(255*(c_*hit).sum()/c_.sum())
        if open_:   # (the crease beside them stays skin, and the dark goes over softly)
            v=np.zeros(kk.max()+1); v[kk]=np.clip((dark/255-open_)/(.3),0,1); e_=kk[T]; e_=np.r_[e_[:,[0,1]],e_[:,[1,2]],e_[:,[2,0]]]; e_=np.r_[e_,e_[:,::-1]]; e_=e_[e_[:,0]!=e_[:,1]]; c_=np.maximum(np.bincount(e_[:,0],minlength=len(v)),1)
            for _ in range(4): v=(v+np.bincount(e_[:,0],v[e_[:,1]],minlength=len(v))/c_)/2
            dark=(255*np.clip(v*1.25,0,1)[kk]).round().astype(np.uint8)
        print('nostrils:',near.sum(),'corners near,',(dark>128).sum(),'dark')
    if R.get('nostrils'): k.add('dark',dark)
    o=np.arange(len(q)); k.add('pos',q[o],'q16',4e-4); k.add('nor',np.round(nn*127).astype(np.int8)); k.add('uv',np.round(uv*65535).astype(np.uint16)); k.add('I',T,'tri'); size=k.save(OUT+f'{key}.head.bin'); print(key,len(q),'points',len(T),'triangles; bytes',size,*(os.path.getsize(OUT+f'{key}.head-{x}.webp') for x in 'cn')); print(json.dumps(k.meta)); from lids import add; add(key); import rims; print(*rims.add(key),'bytes: where make-up goes'); import sight; print(*sight.add(key),'bytes: with its eyes, so that they can look aside')
def creased(P,N,U,I):
    """A file that has been through Blender can have hard edges all over the skin: one point, one place in the picture, and yet turned several ways, which shows as torn edges on nose, lips and ears. There every point is turned as the skin round it is."""
    n=len(np.unique(np.c_[np.round(P,5),np.round(U,5)],axis=0))
    if len(P)<1.15*n: return N
    w=np.unique(np.round(P,5),axis=0,return_inverse=True)[1].ravel(); c=P[I]; f=np.cross(c[:,1]-c[:,0],c[:,2]-c[:,0]); M=np.zeros((w.max()+1,3)); [np.add.at(M,w[I[:,k]],f) for k in range(3)]; M/=np.linalg.norm(M,axis=1,keepdims=True)+1e-12; print('hard edges evened:',len(P)-n,'points turned several ways'); return M[w]
def straight(P,N,I,chin,low,nz,u):
    """A neck that goes over into the shoulders (or the top) before it is long enough for ours: what stands out from it at the sides, front and back is laid down along it, so that it goes straight on to the cut. Nor does it face up any more where it was about to spread out, or a line of light lies across the neck."""
    x,z=P[:,0],P[:,2]-nz; r=np.hypot(x,z); n=72; a=np.arctan2(x,z)/(2*np.pi)*n; B=np.round(a).astype(int)%n; ys=np.arange(chin+.55*u,low-.3*u,-.06*u); far=np.full((len(ys),n),np.nan); near=(P[:,1]<chin+.6*u)&(P[:,1]>low-.5*u)&(r<4*u)
    for i,y in enumerate(ys):
        k=np.where(near&(abs(P[:,1]-y)<.05*u))[0]; o=np.full(n,-1.); np.maximum.at(o,B[k],r[k]); o[(y>chin-.25*u)&(abs((np.arange(n)+n//2)%n-n//2)<n*.21)]=-1; far[i]=np.where(o>0,o,np.nan)   # (at the back from as high as the ears, in front from under the chin)
    far=np.where(np.isnan(far),9e9,far); at=far.argmin(0); r0=far[at,np.arange(n)]; y0=ys[at]; bad=r0>8e9; r0[bad]=np.median(r0[~bad]); y0[bad]=np.median(y0[~bad]); blur=lambda v: sum(np.roll(v,j)*w for j,w in zip(range(-3,4),(1,3,6,7,6,3,1)))/27; r0,y0=blur(blur(r0)),blur(blur(y0)); f=np.floor(a).astype(int); g=a-f; look=lambda v: v[f%n]*(1-g)+v[(f+1)%n]*g; R0,Y0=look(r0)*1.03,look(y0)
    e=np.where(P[:,1]<Y0,np.maximum(0,r-R0),0); q=np.where(e>0,R0/np.maximum(r,1e-9),1); P=P.copy(); P[:,1]-=e; P[:,0]*=q; P[:,2]=nz+z*q; w=np.clip(e/(.03*u),0,1)[:,None]; N=N*(1-w)+np.c_[x/np.maximum(r,1e-9),np.zeros(len(x)),z/np.maximum(r,1e-9)]*w; N/=np.linalg.norm(N,axis=1,keepdims=True)+1e-9; k=np.clip((Y0+.9*u-P[:,1])/(.7*u),0,1)*(r>.8*R0)*(r<1.6*R0)*.9; N[:,1]-=np.maximum(N[:,1],0)*k; N/=np.linalg.norm(N,axis=1,keepdims=True)+1e-9; print('neck: laid down along it,',int((e>0).sum()),'corners; it is narrowest',round(float((chin-np.median(y0))/u),2),'below the chin'); return P,N
def slimmer(P,N,I,much,ey,nz,u):
    """A neck so much broader than ours that it would step in below the chin: `slim` is how broad it stays (0.88). It goes over softly, up to the ears and out under the chin, and the face keeps its width."""
    soft=lambda a,b,v: (lambda t: t*t*(3-2*t))(np.clip((v-a)/(b-a),0,1)); x,z=P[:,0],P[:,2]-nz; r=np.hypot(x,z)/u; k=(1-much)*(1-soft(-3.6,-2.0,(P[:,1]-ey)/u))*(1-soft(1.8,3.2,r)); X=P.copy(); X[:,0]=x*(1-k); X[:,2]=nz+z*(1-k)
    w=np.unique(np.round(P,5),axis=0,return_inverse=True)[1].ravel(); n=w.max()+1; J=w[I]; V=np.zeros((n,3)); V[w]=X; q=(V-[0,ey,nz])/u; on=soft(-4.6,-3.9,q[:,1])*(1-soft(-2.5,-1.9,q[:,1]))*(1-soft(1.9,2.8,np.hypot(q[:,0],q[:,2])))
    E=np.r_[J[:,[0,1]],J[:,[1,2]],J[:,[2,0]]]; E=np.r_[E,E[:,::-1]]; E=E[on[E[:,0]]>0]; A=coo_matrix((np.ones(len(E)),(E[:,0],E[:,1])),shape=(n,n)).tocsr(); k_=np.where(on>0)[0]; A=A[k_]; m=np.maximum(np.asarray(A.sum(1)),1)
    for _ in range(60): V[k_]+=(A@V/m-V[k_])*.5*on[k_][:,None]   # (and the sharp line where it met the skin under the chin is evened out)
    def facing(V): s=np.zeros((n,3)); f=np.cross(V[J[:,1]]-V[J[:,0]],V[J[:,2]]-V[J[:,0]]); [np.add.at(s,J[:,i],f) for i in range(3)]; return s/(np.linalg.norm(s,axis=1,keepdims=True)+1e-12)
    was=np.zeros((n,3)); was[w]=P; part=np.maximum(on[w],np.clip(k/.02,0,1))[:,None]; N=N+(facing(V)-facing(was))[w]*part; N/=np.linalg.norm(N,axis=1,keepdims=True)+1e-9; print('neck slimmer by up to',round(float(k.max()*100)),'in a hundred'); return V[w],N
def bare(P,U,I,C,S,Q,chin,low,nz,u,tex):
    """Where the top still lies on the neck above the cut, skin like that beside it is painted over it. Cloth: with far less colour in it than the skin of the neck. (At the back a collar stands higher: up to above the chin.)"""
    W=C.shape[0]; px=(U%1.0000001*W).astype(int).clip(0,W-1); small=cv2.blur(C,(5,5))[px[:,1],px[:,0]].astype(float); sat=(small[:,2]-small[:,0])/np.maximum(small[:,2],1); roof=chin-.1*u+1.3*u*np.clip((nz+.9*u-P[:,2])/(.5*u),0,1); zone=(P[:,1]<roof)&(P[:,1]>low-.35*u)&(abs(P[:,0])<3*u); top=zone&(P[:,1]>chin-.8*u)&(sat>.4*(max(tex)-min(tex))/max(tex)); usual=np.median(sat[top]); c=zone&((sat<.6*usual)|(small.sum(1)<.45*np.median(small[top].sum(1)))); print('cloth on the neck:',int(c.sum()),'corners')
    if not c.any(): return C,S,Q
    seen=cKDTree(P[c]); d=np.full(len(P),9.*u); d[zone]=seen.query(P[zone])[0]; on=d<.55*u; skin=zone&(d>.6*u)&(d<1.2*u); t=cKDTree(P[skin]); k=np.where(on)[0]; dist,j=t.query(P[k],k=60); col=np.zeros((len(P),3)); col[k]=np.median(small[skin][j],1); C,S,Q=C.copy(),S.copy(),Q.copy(); rough=np.median((Q if Q.shape[0]==W else cv2.resize(Q,(W,W)))[px[skin,1],px[skin,0]],0); Q=Q if Q.shape[0]==W else cv2.resize(Q,(W,W))
    # (its edge goes over softly, by how far each corner is from the cloth)
    m=np.clip((.55*u-d)/(.2*u),0,1); rnd=np.random.default_rng(1); grain=cv2.GaussianBlur(rnd.normal(0,1,(W,W)).astype(np.float32),(0,0),1.6)*3.2
    for f in np.where(on[I].any(1)&zone[I].all(1))[0]:
        v=I[f]; a=U[v]%1.0000001*W-.5; x0,y0=np.floor(a.min(0)).astype(int)-1; x1,y1=np.ceil(a.max(0)).astype(int)+2; x0,y0=max(x0,0),max(y0,0); x1,y1=min(x1,W),min(y1,W); D=(a[1,1]-a[2,1])*(a[0,0]-a[2,0])+(a[2,0]-a[1,0])*(a[0,1]-a[2,1])
        if abs(D)<1e-9 or x1<=x0 or y1<=y0: continue
        Y,X=np.mgrid[y0:y1,x0:x1]; l0=((a[1,1]-a[2,1])*(X-a[2,0])+(a[2,0]-a[1,0])*(Y-a[2,1]))/D; l1=((a[2,1]-a[0,1])*(X-a[2,0])+(a[0,0]-a[2,0])*(Y-a[2,1]))/D; L=np.stack([l0,l1,1-l0-l1],-1); e=1.5/max(1,abs(D)**.5); ok=(L>-e).all(-1)
        if not ok.any(): continue
        L=L[ok]; w=(L@m[v]).clip(0,1)[:,None]; own=col[v].copy(); has=on[v]; own[~has]=own[has].mean(0); paint=L@own+grain[y0:y1,x0:x1][ok][:,None]; A=C[y0:y1,x0:x1]; A[ok]=(A[ok]*(1-w)+paint*w).clip(0,255); A=S[y0:y1,x0:x1]; A[ok]=A[ok]*(1-w)+np.array([255,128,128])*w; A=Q[y0:y1,x0:x1]; A[ok]=A[ok]*(1-w)+rough*w
    return C,S,Q
def turned(P,N,I,low):
    """Where Meshy's file shut a hole with a few triangles that face inwards, they are seen from behind: a black fleck. Each small patch whose edges all run the wrong way beside its neighbours is turned round, and its corners face as the skin round it does."""
    w=np.unique(np.round(P,5),axis=0,return_inverse=True)[1].ravel(); J=w[I]; n=w.max()+1; t=np.tile(np.arange(len(I)),3); E=np.r_[J[:,[0,1]],J[:,[1,2]],J[:,[2,0]]]; k=np.sort(E,1); o=np.lexsort((k[:,1],k[:,0])); same=(k[o[1:]]==k[o[:-1]]).all(1); a,b=o[1:][same],o[:-1][same]; good=E[a,0]!=E[b,0]
    l=connected_components(coo_matrix((np.ones(good.sum()),(t[a[good]],t[b[good]])),shape=(len(I),)*2),directed=False)[1]; size=np.bincount(l); against=np.zeros(len(size),int)   # (patches that hang together, all facing one way)
    for x,y in ((a,b),(b,a)): c=~good; np.add.at(against,l[t[x[c]]],size[l[t[y[c]]]]>50*size[l[t[x[c]]]])
    bad=(against>=3)&(size<200); on=bad[l]&(P[I][:,:,1].max(1)>low); print('triangles turned round:',int(on.sum()))
    if not on.any(): return N,I
    I=I.copy(); N=N.copy(); I[on]=I[on][:,::-1]; f=np.cross(P[I[:,1]]-P[I[:,0]],P[I[:,2]]-P[I[:,0]]); s=np.zeros((n,3)); [np.add.at(s,J[:,i],f) for i in range(3)]; v=np.unique(I[on]); v=v[~np.isin(v,I[~on])]; N[v]=s[w[v]]/(np.linalg.norm(s[w[v]],axis=1,keepdims=True)+1e-12); return N,I
def closed(P,N,U,I,low):
    """Pinholes that Meshy left (where the top meets the neck, between the lips), shut: each open edge gets a triangle to the middle of its hole, in the colour of that edge."""
    w=np.unique(np.round(P,5),axis=0,return_inverse=True)[1].ravel(); E=np.r_[I[:,[0,1]],I[:,[1,2]],I[:,[2,0]]]; k=np.sort(w[E],1); _,inv,c=np.unique(k,axis=0,return_inverse=True,return_counts=True); e=E[(c[inv.ravel()]==1)&(P[E][:,:,1].min(1)>low)]
    if not len(e): return P,N,U,I
    n=w.max()+1; l=connected_components(coo_matrix((np.ones(len(e)),(w[e[:,0]],w[e[:,1]])),shape=(n,n)),directed=False)[1][w[e[:,0]]]; at=len(P); T=[]; X=[]; M=[]; t=[]; holes=0
    for i in np.unique(l):
        g=e[l==i]
        if len(g)>90 or len(g)<3: continue
        holes+=1; mid=P[g].mean((0,1)); nn=N[g].mean((0,1))
        for a,b in g: X.append(mid); M.append(nn/(np.linalg.norm(nn)+1e-9)); t.append((U[a]+U[b])/2); T.append((b,a,at)); at+=1
    print('pinholes shut:',holes); return (np.r_[P,X],np.r_[N,M],np.r_[U,t],np.r_[I,np.array(T,I.dtype)]) if T else (P,N,U,I)
def unridged(P,V,NN,N,U,I,w,C,boxes,u,ey,k=90):
    """Thin ridges that Meshy modelled (stray lashes under an eye, the hairs of a brow: they stand there as dark cracks), taken off: inside the boxes the skin lies as what is round them does, seen from in front. Boxes as with `smooth`."""
    from find import front; from scipy.ndimage import median_filter, gaussian_filter
    q=V/u-[0,ey/u,0]; y0,y1=boxes[:,1].min()-.5,boxes[:,4].max()+.5; wide=boxes[:,3].max()+.5; Z=front(P/u-[0,ey/u,0],U,I,C,y0,y1,wide,k)[1]; Z=np.where(Z<0,np.nan,Z); Z=np.where(np.isnan(Z),np.nanmin(Z),Z); F=gaussian_filter(median_filter(Z,size=27),4); gy,gx=np.gradient(F,1/k); x=((q[:,0]+wide)*k-.5); y=((y1-q[:,1])*k-.5)
    from scipy.ndimage import map_coordinates as at; on=np.zeros(len(V))
    for b in boxes: mid,half=(b[:3]+b[3:])/2,(b[3:]-b[:3])/2; on=np.maximum(on,np.clip((1-(abs(q*[1,1,1]*np.where([1,0,0],np.sign(q[:,:1])+(q[:,:1]==0),1)-mid)/half).max(1))/.3,0,1))
    on=on*on*(3-2*on); z,zx,zy=(at(A,[y,x],order=1,mode='nearest') for A in (F,gx,-gy)); X=V.copy(); X[:,2]+=(z*u-V[:,2])*on; M=np.c_[-zx,-zy,np.ones(len(V))]; M/=np.linalg.norm(M,axis=1,keepdims=True); M=NN*(1-on[:,None])+M*on[:,None]; M/=np.linalg.norm(M,axis=1,keepdims=True)+1e-9; o=on[w]>0; print('ridges laid flat on',int((on>.5).sum()),'corners'); return np.where(o[:,None],X[w],P),X,M,np.where(o[:,None],M[w],N)
def moved(V,NN,J,boxes,u,ey):
    """Small changes to a face that came out harder than its picture (a frown, the corners of a mouth): `move`, each a box as in `smooth`, and how far the skin in its middle goes (out, up, forward), less and less towards its sides."""
    q=V-[0,ey,0]; side=np.sign(q[:,0]); q[:,0]=abs(q[:,0]); q/=u; X=V.copy(); on=np.zeros(len(V))
    for b in boxes:
        b=np.array(b,float); mid,half=(b[:3]+b[3:6])/2,(b[3:6]-b[:3])/2; k=np.prod(np.cos(np.clip(abs(q-mid)/half,0,1)*np.pi/2)**2,1); go=k[:,None]*b[6:9]*u; go[:,0]*=side; X+=go; on=np.maximum(on,np.clip(k*20,0,1))
    def turn(Y): c=Y[J]; f=np.cross(c[:,1]-c[:,0],c[:,2]-c[:,0]); M=np.zeros_like(Y); [np.add.at(M,J[:,i],f) for i in range(3)]; return M/(np.linalg.norm(M,axis=1,keepdims=True)+1e-12)
    n=NN+(turn(X)-turn(V))*on[:,None]; return X,n/(np.linalg.norm(n,axis=1,keepdims=True)+1e-12)
def smoothed(V,NN,J,boxes,u,ey):
    """What Meshy modelled too deep (veins on a temple), softened: inside the boxes the skin is drawn towards the even round of what lies about it."""
    q=V*[1,1,1]-[0,ey,0]; q[:,0]=abs(q[:,0]); q/=u; on=np.zeros(len(V))
    for b in boxes: mid,half=(b[:3]+b[3:])/2,(b[3:]-b[:3])/2; on=np.maximum(on,np.clip((1-(abs(q-mid)/half).max(1))/.35,0,1))
    on=on*on*(3-2*on); E=np.r_[J[:,[0,1]],J[:,[1,2]],J[:,[2,0]]]; E=np.r_[E,E[:,::-1]]; E=E[on[E[:,0]]>0]; n=len(V); A=coo_matrix((np.ones(len(E)),(E[:,0],E[:,1])),shape=(n,n)).tocsr(); m=np.maximum(np.asarray(A.sum(1)).ravel(),1)[:,None]; k=np.where(on>0)[0]; A=A[k]; m=m[k]; o=on[k][:,None]; X=V.copy()
    for _ in range(260):   # (there and back, so that the skull doesn't shrink)
        for f in (.6,-.62): X[k]+=(A@X/m-X[k])*f*o
    c=X[J]; f=np.cross(c[:,1]-c[:,0],c[:,2]-c[:,0]); M=np.zeros_like(X); [np.add.at(M,J[:,i],f) for i in range(3)]; M/=np.linalg.norm(M,axis=1,keepdims=True)+1e-12; return X,np.where(on[:,None]>0,NN*(1-on[:,None])+M*on[:,None],NN)
def round_(P,N,r,ex,ey):
    """Eyes that Meshy gave few triangles catch the light as a milky smear: here each is turned as a ball is (`balls`: how large, in halves of the distance between the eyes, about 0.42). Its shape stays, and so do the lids."""
    q=(P-[0,ey,0])/ex; N=N.copy()
    for s in (1,-1):
        d=q-[s,.035,0]; in_=(np.hypot(d[:,0]/.47,d[:,1]/.175)<.97)&(N[:,2]>.2); z=q[in_&(np.hypot(d[:,0],d[:,1])<.12)][:,2]; far=np.hypot(d[:,0],d[:,1])/r; on=in_&(far<.98)&(abs(q[:,2]-(z.max()-r+r*np.sqrt(np.maximum(1-far**2,0))))<.09); N[on]=np.c_[d[on,:2]/r,np.sqrt(1-far[on]**2)]; print('ball of the eye: turned',int(on.sum()),'corners')
    return N
def unthreaded(V,NN,J,boxes,u,ey):
    """Thin threads that hang from an ear's rim where Meshy tore it, drawn back into the rim: `threads`, boxes like those of `smooth`, but on one side only (x as it is in the file)."""
    from scipy.sparse.linalg import spsolve; from scipy.sparse import diags; q=(V-[0,ey,0])/u; on=np.zeros(len(V),bool)
    for b in boxes: on|=((q>b[:3])&(q<b[3:])).all(1)
    t=cKDTree(q); thin=np.zeros(len(V),bool)
    for i in np.where(on)[0]: k=np.array(t.query_ball_point(q[i],.065)); thin[i]=((NN[k]@NN[i]<-.35)&((q[k]-q[i])@NN[i]<-.008)).any()
    E=np.r_[J[:,[0,1]],J[:,[1,2]],J[:,[2,0]]]; E=np.r_[E,E[:,::-1]]; n=len(V); A=coo_matrix((np.ones(len(E)),(E[:,0],E[:,1])),shape=(n,n)).tocsr(); A.data[:]=1
    for _ in range(2): thin|=on&(A@thin>0)   # (and where they grow out of the rim)
    k=np.where(thin)[0]; X=V.copy(); B=A[k]; L=(diags(np.asarray(B.sum(1)).ravel())-B[:,k]).tocsc(); X[k]=spsolve(L,B[:,np.where(~thin)[0]]@V[~thin])
    c=X[J]; f=np.cross(c[:,1]-c[:,0],c[:,2]-c[:,0]); M=np.zeros_like(X); [np.add.at(M,J[:,i],f) for i in range(3)]; M/=np.linalg.norm(M,axis=1,keepdims=True)+1e-12; thin|=A@thin>0; print('threads drawn in:',len(k),'corners'); return X,np.where(thin[:,None],M,NN),thin
def evenEars(V,NN,J,much,lobe,u,ey):
    """Ears that Meshy modelled with torn, jagged folds: `ears` is how many times each corner there is drawn to the middle of those about it, and back out. Only where the skin is creased sharply, so that the ear keeps its shape."""
    q=(V-[0,ey,0])/u; ax=abs(q[:,0]); on=np.clip((ax-lobe[0]+.55)/.2,0,1)*np.clip((q[:,1]-lobe[1]+.5)/.2,0,1)*np.clip((lobe[1]+2.6-q[:,1])/.2,0,1)*np.clip((1.5-abs(q[:,2]-lobe[2]))/.3,0,1); n=len(V); on[on<.01]=0
    near=(on[J]>0).any(1); T=J[near]; E=np.r_[T[:,[0,1]],T[:,[1,2]],T[:,[2,0]]]; f=lambda X: np.cross(X[T[:,1]]-X[T[:,0]],X[T[:,2]]-X[T[:,0]]); unit=lambda x: x/(np.linalg.norm(x,axis=1,keepdims=True)+1e-12)
    F=unit(f(V)); k=np.sort(E,1); o=np.lexsort((k[:,1],k[:,0])); same=(k[o[1:]]==k[o[:-1]]).all(1); a,b=o[1:][same],o[:-1][same]; t=np.tile(np.arange(len(T)),3); bend=(F[t[a]]*F[t[b]]).sum(1); sharp=np.zeros(n)
    for x in (0,1): np.maximum.at(sharp,E[a][:,x],np.clip((.75-bend)/.6,0,1))
    E=np.r_[E,E[:,::-1]]; A=coo_matrix((np.ones(len(E)),(E[:,0],E[:,1])),shape=(n,n)).tocsr(); A.data[:]=1; m=np.maximum(np.asarray(A.sum(1)).ravel(),1)
    for _ in range(3): sharp=np.maximum(sharp,.8*(A@sharp)/m)
    g=(on*np.clip(sharp*1.6,.12,1))[:,None]; X=V.copy()
    for _ in range(int(much)):
        for h in (.55,-.35): X+=(A@X/m[:,None]-X)*h*g
    F=f(X); M=np.zeros_like(X); [np.add.at(M,T[:,i],F) for i in range(3)]; M=unit(M); M=unit(M+A@M/m[:,None]); print('ears evened: moved by up to',round(float(np.linalg.norm(X-V,axis=1).max()/u),3)); return X,np.where(on[:,None]>0,unit(NN*(1-on[:,None])+M*on[:,None]),NN),on>0
def used(P,I,low,u):
    """The triangles that the head is made of: the top's cloth often lies right beside the skin in the picture, and must not be blurred into it."""
    return (P[I][:,:,1].max(1)>low-.4*u)&(abs(P[I][:,:,0]).max(1)<4.5*u)
def specks(P,U,I,C,chin,low,u):
    """What is left of the top's edge on the neck, a few dots darker or lighter than the skin round them, wiped."""
    W=C.shape[0]; y,x=P[:,1],abs(P[:,0]); on=((y<chin-.1*u)&(y>low-.4*u)&(x<3*u))[I].all(1); m=np.zeros((W,W),np.uint8)
    for t in np.round((U[I[on]]%1.0000001*W-.5)*16).astype(np.int32): cv2.fillConvexPoly(m,t,255,shift=4)
    from scipy.ndimage import distance_transform_edt as far; all_=np.zeros((W,W),np.uint8)   # (what no triangle covers takes the colour of the skin nearest to it, or the dark there shows along the seams, and in whatever is blurred after this)
    for t in np.round((U[I[used(P,I,low,u)]]%1.0000001*W-.5)*16).astype(np.int32): cv2.fillConvexPoly(all_,t,255,shift=4)
    d,j=far(cv2.erode(all_,np.ones((3,3),np.uint8))==0,return_indices=True); C=np.where(((d>0)&(all_==0))[...,None],C[j[0],j[1]],C)
    j=far(m==0,return_indices=True)[1]; f=cv2.medianBlur(C[j[0],j[1]],31);   # (the cloth lies beside the skin in the picture: only the neck is looked at)
    d=f.astype(int).sum(2)-C.astype(int).sum(2); e=((abs(d)>75)&(m>0)).astype(np.uint8); e=cv2.dilate(e,np.ones((7,7),np.uint8)); print('specks on the neck:',cv2.connectedComponents(e)[0]-1); w=cv2.GaussianBlur((e*255*(m>0)).astype(np.float32),(0,0),1.5)[...,None]/255; w=np.minimum(1,w*1.6); return (C*(1-w)+f*w).astype(np.uint8)
def shaved(P,U,I,C,R,nz,much=.85):
    """The shadow of a shaved skull is grey, and cool light makes it blue: it gets the warmth of the skin of the face, and a little of its light. Not the face, nor a beard."""
    ex,ey=R['eye']; W=C.shape[0]; q=(P-[0,ey,nz])/ex; soft=lambda a,b,x: np.clip((x-a)/(b-a),0,1); front=(R['lobe'][2]-nz)/ex; w=np.maximum(soft(1.1,1.8,q[:,1]),soft(front+.9,front+.2,q[:,2]))*soft(-4.8,-3.8,q[:,1]); on=(w>0)[I].any(1)
    px=(U%1.0000001*W).astype(int).clip(0,W-1); has=np.zeros((W,W),np.uint8); [cv2.fillConvexPoly(has,t,1,shift=4) for t in np.round((U[I[used(P,I,R['neck'][0],ex)]]%1.0000001*W-.5)*16).astype(np.int32)]; part=cv2.GaussianBlur(has.astype(np.float32),(0,0),14)[px[:,1],px[:,0]]; own=cv2.GaussianBlur(C*has[...,None],(0,0),14)[px[:,1],px[:,0]][:,::-1]/np.maximum(part,.05)[:,None]+1; one=np.unique(np.round(P,5),axis=0,return_inverse=True)[1].ravel(); many=np.maximum(np.bincount(one),1); own=np.stack([np.bincount(one,own[:,c])/many for c in range(3)],1)[one]; to=np.array(R['tex']); warm=to/to.sum()*own.sum(1)[:,None]; sat=lambda c: (c[:,0]-c[:,2])/c[:,0]; grey=np.clip((sat(warm)-sat(own))/.10,0,1)*(own.sum(1)>.35*to.sum())
    lift=np.clip(to.sum()*.93/own.sum(1),1,1.35)**.8; g=1+(warm/own*lift[:,None]-1)*(w*grey*much)[:,None]; G=np.ones((W//2,W//2,3),np.float32); m=np.zeros((W//2,W//2),np.uint8)
    for t,c in zip(np.round((U[I[on]]%1.0000001*(W//2)-.5)*16).astype(np.int32),g[I[on]].mean(1)): cv2.fillConvexPoly(G,t,tuple(c[::-1]),shift=4); cv2.fillConvexPoly(m,t,255,shift=4)
    from scipy.ndimage import distance_transform_edt as far; j=far(m==0,return_indices=True)[1]; G=cv2.GaussianBlur(G[j[0],j[1]],(0,0),5); G=cv2.resize(G,(W,W)); every=np.zeros((W,W),np.uint8)
    for t in np.round((U[I[on]]%1.0000001*W-.5)*16).astype(np.int32): cv2.fillConvexPoly(every,t,255,shift=4)
    every=cv2.dilate(every,np.ones((5,5),np.uint8))[...,None]>0; print('shaved shadow warmed on',int((w*grey>.3).sum()),'corners'); return np.where(every,(C*G).clip(0,255),C).astype(np.uint8)
def freckled(P,N,U,I,C,R,nz):
    """Meshy smooths freckles away: the small dark spots of his picture, laid on the skin of the face where they are in it (not on eyes, brows and lips). `freckles`: [how strong, and in the picture's own points: the middle between the eyes (x, y), half the distance between them]."""
    much,cx,cy,d=R['freckles']; ex,ey=R['eye']; W=C.shape[0]; q=(P-[0,ey,nz])/ex; mx,my=R['mouth'][0]/ex,(R['mouth'][1]-ey)/ex; z=300/d; F=cv2.imread(R['picture']); F=cv2.warpAffine(F,np.float32([[z,0,960-cx*z],[0,z,900-cy*z]]),(1920,2400),flags=cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE).astype(np.float32); fine=cv2.GaussianBlur(F,(0,0),2.6)/cv2.GaussianBlur(F,(0,0),16)   # (three hundred points to half the distance between the eyes)
    spot=1-np.clip(1-fine-.012,0,.30)*much; line=np.clip(cv2.GaussianBlur(F,(0,0),2.2)/cv2.GaussianBlur(F,(0,0),34),.72,1.12); line=((line*.4+line.mean(2,keepdims=True)*.6)**R.get('folds',0)).astype(np.float32); Y,X=np.mgrid[0:2400,0:1920]; x=(X-960)/300; y=(900-Y)/300; ax=abs(x); soft=lambda a,b,v: np.clip((v-a)/(b-a),0,1)
    no=np.maximum.reduce([1-soft(1,1.35,np.hypot((ax-1.05)/.85,(y-.02)/.46)),1-soft(1,1.3,np.hypot((ax-1.05)/1.05,(y-.62-.12*(ax-.5))/.34)),1-soft(1,1.25,np.hypot(x/(mx*1.12),(y-my)/.62)),1-soft(1,1.4,np.hypot((ax-.25)/.38,(y+1.42)/.20))]); w=(1-no)*(1-soft(1.2,1.55,ax+.6*np.maximum(0,-1.6-y)))*(1-soft(1.3,2.2,y))*soft(-3.0,-2.3,y); spot=(1-(1-spot)*w[...,None]).astype(np.float32)
    if R.get('folds'):   # (what gives a face its age: the folds under the eyes and at their corners too, close up to the lids)
        no=np.maximum.reduce([1-soft(1,1.3,np.hypot((ax-1.05)/.62,(y-.03)/.30)),1-soft(1,1.3,np.hypot((ax-1.05)/1.05,(y-.62-.12*(ax-.5))/.30)),1-soft(1,1.2,np.hypot(x/(mx*1.1),(y-my)/.50)),1-soft(1,1.4,np.hypot((ax-.25)/.45,(y+1.42)/.25))]); w=(1-no)*(1-soft(1.45,1.85,ax+.6*np.maximum(0,-1.6-y)))*(1-soft(1.5,2.4,y))*soft(-3.0,-2.3,y); spot*=1+(line-1)*w[...,None]
    out=C.astype(np.float32); n=0
    c=q[I]; f=np.cross(c[:,1]-c[:,0],c[:,2]-c[:,0]); on=(f[:,2]>.25*np.linalg.norm(f,axis=1))&(abs(c[:,:,0]).max(1)<2)&(c[:,:,1].max(1)<2.3)&(c[:,:,1].min(1)>-3.1)&(c[:,:,2].min(1)>1.5)
    for t in np.where(on)[0]:
        a=(U[I[t]]%1.0000001*W-.5).astype(np.float32); b=np.c_[q[I[t],0]*300+960,900-q[I[t],1]*300].astype(np.float32); x0,y0=np.maximum(np.floor(a.min(0)).astype(int),0); x1,y1=np.minimum(np.ceil(a.max(0)).astype(int)+1,W)
        if x1<=x0 or y1<=y0: continue
        D=(a[1,1]-a[2,1])*(a[0,0]-a[2,0])+(a[2,0]-a[1,0])*(a[0,1]-a[2,1])
        if abs(D)<1e-6: continue
        yy,xx=np.mgrid[y0:y1,x0:x1]; l0=((a[1,1]-a[2,1])*(xx-a[2,0])+(a[2,0]-a[1,0])*(yy-a[2,1]))/D; l1=((a[2,1]-a[0,1])*(xx-a[2,0])+(a[0,0]-a[2,0])*(yy-a[2,1]))/D; l2=1-l0-l1; m=(l0>-.02)&(l1>-.02)&(l2>-.02)
        if not m.any(): continue
        g=np.stack([l0[m],l1[m],l2[m]],1)@b; g=np.round(g).astype(int); k=spot[g[:,1].clip(0,2399),g[:,0].clip(0,1919)]; A=out[y0:y1,x0:x1]; A[m]=C[y0:y1,x0:x1][m]*k; n+=1
    print('freckles from the picture on',n,'triangles'); return out.clip(0,255).astype(np.uint8)
def corded(P,N,U,I,C,R,nz):
    """The loose skin on the front of an older neck, which Meshy smooths away: its folds and cords laid on from his picture, as shade and a little as shape. `cords`: [how strong, and in the picture's own points: the middle between the eyes (x, y), half the distance between them; how far down it may go, in halves of that distance from the eyes]. It ends softly before the join with the body, and at the sides of the neck."""
    from scipy.ndimage import map_coordinates
    much,cx,cy,d,end=R['cords']; ex,ey=R['eye']; W=C.shape[0]; q=(P-[0,ey,nz])/ex; chin=(R['chin']-ey)/ex; z=100/d; F=cv2.warpAffine(cv2.imread(R['picture']),np.float32([[z,0,200-cx*z],[0,z,100-cy*z]]),(400,800),flags=cv2.INTER_AREA,borderMode=cv2.BORDER_REPLICATE).astype(np.float32)   # (a hundred points to half the distance between the eyes)
    soft=lambda a,b,v: np.clip((v-a)/(b-a),0,1); Y,X=np.mgrid[0:800,0:400].astype(np.float32); x,y=(X-200)/100,(100-Y)/100; w=soft(end,end+1,y)*soft(chin+.05,chin-.3,y)*(1-soft(.75,1.15,abs(x))); l=cv2.GaussianBlur(F,(0,0),2).mean(2); inside=(w>0).astype(np.float32); wide=cv2.GaussianBlur(l*inside,(0,0),32)/np.maximum(cv2.GaussianBlur(inside,(0,0),32),1e-3); line=np.clip(l/np.maximum(wide,1),.6,1.15)-1; line=line*w*much
    at=lambda A,v: map_coordinates(A,[100-v[:,1]*100,v[:,0]*100+200],order=1)
    front=soft(.1,.45,N[:,2])*(q[:,2]>-2.5); T=I[(front[I].min(1)>0)&(at(w,q)[I].max(1)>0)]; out=C.astype(np.float32); t2=(U[T]%1.0000001*W-.5)
    for a,b,f in zip(t2,q[T],front[T]):
        x0,y0=np.maximum(np.floor(a.min(0)).astype(int),0); x1,y1=np.minimum(np.ceil(a.max(0)).astype(int)+1,W); D=(a[1,1]-a[2,1])*(a[0,0]-a[2,0])+(a[2,0]-a[1,0])*(a[0,1]-a[2,1])
        if x1<=x0 or y1<=y0 or abs(D)<1e-6: continue
        yy,xx=np.mgrid[y0:y1,x0:x1]; l0=((a[1,1]-a[2,1])*(xx-a[2,0])+(a[2,0]-a[1,0])*(yy-a[2,1]))/D; l1=((a[2,1]-a[0,1])*(xx-a[2,0])+(a[0,0]-a[2,0])*(yy-a[2,1]))/D; l2=1-l0-l1; m=(l0>-.02)&(l1>-.02)&(l2>-.02)
        if not m.any(): continue
        g=np.stack([l0[m],l1[m],l2[m]],1); k=at(line,g@b)*(g@f); out[y0:y1,x0:x1][m]=C[y0:y1,x0:x1][m]*(1+k[:,None]*np.array([1.1,1.05,.8]))
    deep=at(cv2.GaussianBlur(line,(0,0),4),q)*front*ex*R['cords'][0]*.35; P2=P+np.c_[0*deep,0*deep,deep]
    w_=np.unique(np.round(P,5),axis=0,return_inverse=True)[1].ravel(); J=w_[I]; V=np.zeros((w_.max()+1,3)); V[w_]=P2; turn=lambda V: (lambda M: M/(np.linalg.norm(M,axis=1,keepdims=True)+1e-12))(sum(np.stack([np.bincount(J[:,i],np.cross(V[J[:,1]]-V[J[:,0]],V[J[:,2]]-V[J[:,0]])[:,c],len(V)) for c in range(3)],1) for i in range(3))); V0=np.zeros_like(V); V0[w_]=P; N2=N+(turn(V)-turn(V0))[w_]; N2/=np.linalg.norm(N2,axis=1,keepdims=True)+1e-12
    print('neck folds from the picture on',len(T),'triangles, up to',round(float(abs(deep).max()/ex*32),2),'mm'); return out.clip(0,255).astype(np.uint8),V[w_],N2
def faded(P,U,I,C,R,low,nz):
    """Freckles that Meshy painted, fainter: `fade` {"face": .., "neck": .., "skull": ..}, each 0 (as they are) to 1 (gone). Our body has none, so on the neck they go before the join, and from the jaw down they get fewer bit by bit. Not on eyes, brows, lips, nostrils and ears."""
    by={'face':0,'neck':1,'skull':0,**R['fade']}; ex,ey=R['eye']; W=C.shape[0]; q=(P-[0,ey,nz])/ex; x,y,z=abs(q[:,0]),q[:,1],q[:,2]; mx,my=R['mouth'][0]/ex,(R['mouth'][1]-ey)/ex; chin=(R['chin']-ey)/ex; soft=lambda a,b,v: np.clip((v-a)/(b-a),0,1); front=soft(1.2,2.2,z)
    v=np.maximum(by['face']+(by['skull']-by['face'])*np.maximum(soft(1.2,2.4,y),1-front),by['neck']*soft(chin+.9,chin-.2,y-.35*np.clip(2.6-z,0,3.5))); no=np.maximum.reduce([front*(1-soft(1,1.35,np.hypot((x-1.05)/.85,(y-.02)/.42))),front*(1-soft(1,1.2,np.hypot((x-1.05)/1.05,(y-.62-.12*(x-.5))/.34))),front*(1-soft(1,1.2,np.hypot(x/(mx*1.12),(y-my)/.62))),front*(1-soft(1,1.4,np.hypot((x-.25)/.3,(y+1.42)/.18))),(1-soft(1,1.2,np.hypot((y+.15)/.95,(z-(R['lobe'][2]-nz)/ex)/.62)))*soft(R['lobe'][0]/ex-.12,R['lobe'][0]/ex,x)]); v=v*(1-no)
    m=np.zeros((W,W),np.float32); T=I[(v[I].max(1)>0)]
    for t,k in zip(np.round((U[T]%1.0000001*W-.5)*16).astype(np.int32),v[T].mean(1)): cv2.fillConvexPoly(m,t,float(k),shift=4)
    f=C.astype(np.float32); s=W/512; b=cv2.GaussianBlur(f,(0,0),s); b=cv2.GaussianBlur(np.maximum(f,b),(0,0),s); m=cv2.GaussianBlur(m,(0,0),3)[...,None]; fine=np.minimum(f/np.maximum(b,1),1); print('freckles fainter on',int((m>.1).sum()),'points'); return (f*(1+(1/np.maximum(fine,.3)-1)*m)).clip(0,255).astype(np.uint8)
def eased(P,U,I,C,R):
    """The dark that Meshy lays round some eyes, lighter: `shadow` is how much (0: as it is, 1: like the cheek). By the skin between the lashes, so that lashes, brows and the eye itself stay as they are."""
    from find import front
    ex,ey=R['eye']; W=C.shape[0]; q=(P-[0,ey,0])/ex; k=100; y0,y1,wide=-1.,.8,2.2; img,_=front(q,U,I,C,y0,y1,wide,k); h,w=img.shape[:2]; yy,xx=np.mgrid[0:h,0:w]; x=abs((xx+.5)/k-wide); y=y1-(yy+.5)/k; ball=np.hypot((x-1)/.47,(y-.035)/.175)
    skin=np.where((ball<1.08)[...,None],0,img).astype(np.uint8); base=cv2.dilate(skin,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(11,11))).astype(np.float32); has=(base.sum(2)>0).astype(np.float32); base=cv2.GaussianBlur(base,(0,0),6)/np.maximum(cv2.GaussianBlur(has,(0,0),6),.05)[...,None]; to=np.array(R['tex'][::-1]); g=np.clip(to/np.maximum(base,1),1,3)**R['shadow']
    soft=lambda a,b,v: np.clip((v-a)/(b-a),0,1); far=np.hypot((x-1)/.95,(y+.08)/.72); on=soft(1,.62,far)*soft(.47,.33,y)*soft(1.,1.18,ball); on=on*on*(3-2*on); g=1+(g-1)*on[...,None]; g=cv2.GaussianBlur(g.astype(np.float32),(0,0),1.5)
    v=q[I]; c=(abs(v[:,:,0]).max(1)<wide)&(v[:,:,1].min(1)>y0)&(v[:,:,1].max(1)<y1)&(v[:,:,2].min(1)>q[(abs(q[:,1])<.3)][:,2].max()-2.6); gain=g[((y1-q[:,1])*k).astype(int).clip(0,h-1),((q[:,0]+wide)*k).astype(int).clip(0,w-1)]; T=I[c]; G=np.ones((W,W,3),np.float32); m=np.zeros((W,W),np.uint8)
    for t,v in zip(np.round((U[T]%1.0000001*W-.5)*16).astype(np.int32),gain[T].mean(1)): cv2.fillConvexPoly(G,t,tuple(float(z) for z in v),shift=4); cv2.fillConvexPoly(m,t,255,shift=4)
    n=cv2.GaussianBlur((m>0).astype(np.float32),(0,0),2.5)[...,None]; G=np.where(n>.02,cv2.GaussianBlur(G*(m>0)[...,None],(0,0),2.5)/np.maximum(n,.02),1); print('shadow round the eyes: up to',round(float(gain.max()),2),'times as light'); return (C*G).clip(0,255).astype(np.uint8)
def shaven(P,U,I,C,R):
    """The shadow of a moustache or a beard that is stronger than in his picture, lighter: `stubble` is how much of it goes (0: it stays, 1: like the cheek). Round the mouth and on the chin, by the colour over a breadth of skin; the lips, which are redder than the skin, stay as they are."""
    from find import front
    ex,ey=R['eye']; W=C.shape[0]; q=(P-[0,ey,0])/ex; k=100; my=(R['mouth'][1]-ey)/ex; ch=(R['chin']-ey)/ex; y0,y1,wide=ch-.2,my+1.1,1.9; img,_=front(q,U,I,C,y0,y1,wide,k); h,w=img.shape[:2]; yy,xx=np.mgrid[0:h,0:w]; x=abs((xx+.5)/k-wide); y=y1-(yy+.5)/k; soft=lambda a,b,v: np.clip((v-a)/(b-a),0,1)
    to=np.array(R['tex'][::-1]); small=cv2.GaussianBlur(img.astype(np.float32),(0,0),2); red=np.log(np.maximum(small[...,2],1)/np.maximum(small[...,1],1))-np.log(to[2]/to[1]); lips=cv2.dilate(((red>.07)&(np.hypot(x/1.05,(y-my)/.5)<1)).astype(np.uint8),np.ones((9,9),np.uint8)); ok=((lips==0)&(img.sum(2)>0)).astype(np.float32)
    base=cv2.GaussianBlur(img.astype(np.float32)*ok[...,None],(0,0),5)/np.maximum(cv2.GaussianBlur(ok,(0,0),5),.05)[...,None]; g=np.clip(to/np.maximum(base,1),1,2)**R['stubble']
    on=soft(1.75,1.3,x)*soft(y1-.05,my+.75,y)*soft(ch-.15,ch+.1,y)*cv2.GaussianBlur((lips==0).astype(np.float32),(0,0),2.5); g=cv2.GaussianBlur((1+(g-1)*on[...,None]).astype(np.float32),(0,0),1.5)
    v=q[I]; c=(abs(v[:,:,0]).max(1)<wide)&(v[:,:,1].min(1)>y0)&(v[:,:,1].max(1)<y1)&(v[:,:,2].min(1)>q[(abs(q[:,1]-my)<.3)][:,2].max()-2.4)&(np.cross(v[:,1]-v[:,0],v[:,2]-v[:,0])[:,2]>0); gain=g[((y1-q[:,1])*k).astype(int).clip(0,h-1),((q[:,0]+wide)*k).astype(int).clip(0,w-1)]; T=I[c]; G=np.ones((W,W,3),np.float32); m=np.zeros((W,W),np.uint8)
    for t,v in zip(np.round((U[T]%1.0000001*W-.5)*16).astype(np.int32),gain[T].mean(1)): cv2.fillConvexPoly(G,t,tuple(float(z) for z in v),shift=4); cv2.fillConvexPoly(m,t,255,shift=4)
    n=cv2.GaussianBlur((m>0).astype(np.float32),(0,0),2.5)[...,None]; G=np.where(n>.02,cv2.GaussianBlur(G*(m>0)[...,None],(0,0),2.5)/np.maximum(n,.02),1); print('stubble: up to',round(float(gain.max()),2),'times as light'); return (C*G).clip(0,255).astype(np.uint8)
def evened(P,U,I,C,R,nz):
    """Broad blotches that Meshy laid on the temples and the scalp, and the edge where a paler scalp begins, evened: `even`, 0 (as it is) to 1 (one colour). Only their colour over a breadth of skin: pores and spots stay, and so do the eyes, the brows and the middle of the face."""
    ex,ey=R['eye']; W=C.shape[0]; q=(P-[0,ey,nz])/ex; soft=lambda a,b,v: np.clip((v-a)/(b-a),0,1); one=np.unique(np.round(P,5),axis=0,return_inverse=True)[1].ravel(); n=one.max()+1; px=(U%1.0000001*W).astype(int).clip(0,W-1)
    x,y,z=abs(q[:,0]),q[:,1],q[:,2]; w=np.maximum.reduce([soft(.75,1.15,y),soft(1.75,2.05,x),soft(2.6,2.,z)])*soft(R['neck'][0]/ex-ey/ex,-3.4,y); lobe=R['lobe'][0]/ex; w=w*np.maximum(soft(lobe+.02,lobe-.12,x),soft(.7,1.,y))
    J=one[I]; E=np.r_[J[:,[0,1]],J[:,[1,2]],J[:,[2,0]]]; E=np.unique(np.r_[E,E[:,::-1]],axis=0); A=coo_matrix((np.ones(len(E)),(E[:,0],E[:,1])),shape=(n,n)).tocsr(); m=np.maximum(np.asarray(A.sum(1)).ravel(),1)[:,None]
    c=cv2.GaussianBlur(C,(0,0),3)[px[:,1],px[:,0]].astype(float); S=np.stack([np.bincount(one,c[:,k],n)/np.bincount(one,minlength=n) for k in range(3)],1); to=np.array(R['tex'][::-1],float)
    for _ in range(40): S=.4*S+.6*(A@S)/m
    G=np.clip(to/np.maximum(S,1),.6,1.7)**(R['even']*np.maximum(np.bincount(one,w,n)/np.bincount(one,minlength=n),0)[:,None])
    for _ in range(12): G=.5*G+.5*(A@G)/m
    G=G[one]; out=np.ones((W,W,3),np.float32); on=np.zeros((W,W),np.uint8); T=I[(abs(G-1).max(1)>.004)[I].any(1)]
    for t,v in zip(np.round((U[T]%1.0000001*W-.5)*16).astype(np.int32),G[T].mean(1)): cv2.fillConvexPoly(out,t,tuple(float(k) for k in v),shift=4); cv2.fillConvexPoly(on,t,255,shift=4)
    k=cv2.GaussianBlur((on>0).astype(np.float32),(0,0),3)[...,None]; out=np.where(k>.02,cv2.GaussianBlur((out*(on>0)[...,None]).astype(np.float32),(0,0),3)/np.maximum(k,.02),1); print('blotches evened on',len(T),'triangles'); return (C*out).clip(0,255).astype(np.uint8)
def lipsMet(P,U,I,C,R):
    """Lips a little apart, with teeth painted between them: `parted` (0 to 1) is how much of what is not lip there takes the dark of the line where lips meet."""
    ex,ey=R['eye']; W=C.shape[0]; q=P/ex-[0,ey/ex,0]; my=(R['mouth'][1]-ey)/ex; x,y=abs(q[:,0]),abs(q[:,1]-my); T=I[((x<.5)&(y<.2)&(q[:,2]>2))[I].all(1)]; m=np.zeros((W,W),np.uint8)
    for t in np.round((U[T]%1.0000001*W-.5)*16).astype(np.int32): cv2.fillConvexPoly(m,t,255,shift=4)
    m=cv2.dilate(m,np.ones((9,9),np.uint8)); f=C.astype(np.float32); red=(f[...,2]-f[...,1])/np.maximum(f[...,2],1); on=m>0; usual=np.median(red[on]); lip=np.median(C[on&(red>.8*usual)],0); not_=(on&(red<.75*usual)&(f[...,2]>25)).astype(np.uint8); not_=cv2.dilate(not_,np.ones((5,5),np.uint8))*on; a=cv2.GaussianBlur(not_.astype(np.float32),(0,0),1.5)[...,None]*R['parted']; print('teeth between the lips: painted on',int(not_.sum()),'points'); return (f*(1-a)+lip*np.array([.62,.58,.68])*a).clip(0,255).astype(np.uint8)
def past(m,U,I):
    """What is painted on one piece of the skin goes on a little past the edge of that piece in the picture, or a thin line shows where two pieces meet."""
    W=m.shape[0]; all_=np.zeros((W,W),np.uint8)
    for t in np.round((U[I]%1.0000001*W-.5)*16).astype(np.int32): cv2.fillConvexPoly(all_,t,255,shift=4)
    return np.where(all_>0,m,cv2.dilate(m,np.ones((15,15),np.uint8)))
def unstroked(P,U,I,C,R):
    """Thin dark strokes that Meshy painted on bare skin (beside the bridge of a nose), taken off: `strokes` are boxes seen from in front, [x0, y0, x1, y1] in halves of the distance between the eyes, both sides alike."""
    ex,ey=R['eye']; W=C.shape[0]; q=P/ex-[0,ey/ex,0]; x,y=abs(q[:,0]),q[:,1]; front_=q[:,2]>q[abs(y)<.3][:,2].max()-2.4; C=C.copy(); many=0
    for x0,y0,x1,y1 in R['strokes']:
        T=I[((x>x0)&(x<x1)&(y>y0)&(y<y1)&front_)[I].any(1)]; m=np.zeros((W,W),np.uint8); [cv2.fillConvexPoly(m,t,1,shift=4) for t in np.round((U[T]%1.0000001*W-.5)*16).astype(np.int32)]
        c,_,st,_=cv2.connectedComponentsWithStats(cv2.dilate(m,np.ones((9,9),np.uint8)))
        for l,t,w,h,_ in st[1:]:
            at=np.s_[max(t-30,0):t+h+30,max(l-30,0):l+w+30]; g=cv2.GaussianBlur(C[at].astype(np.float32).mean(2),(0,0),.8); dark=(cv2.morphologyEx(g,cv2.MORPH_CLOSE,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(25,25)))-g>9)&(m[at]>0); many+=int(dark.sum()); C[at]=cv2.inpaint(C[at],cv2.dilate(dark.astype(np.uint8),np.ones((5,5),np.uint8)),5,cv2.INPAINT_TELEA)
    print('painted strokes taken off:',many,'points'); return C
def lined(P,U,I,C,R):
    """The lines of an older face, which our light washes out, deeper: `lined` is how much (1 or 2). Only what is a line in the picture already, on the skin round the eyes, the cheeks, the mouth and the forehead (not on the eye with its lashes and lid, brows, nostrils and lips)."""
    ex,ey=R['eye']; W=C.shape[0]; q=P/ex-[0,ey/ex,0]; soft=lambda a,b,v: np.clip((v-a)/(b-a),0,1); mx,my=R['mouth'][0]/ex,(R['mouth'][1]-ey)/ex; x,y=abs(q[:,0]),q[:,1]
    no=np.maximum.reduce([1-soft(1,1.25,np.hypot((x-1.02)/.72,(y-.02)/.27)),(1-soft(1,1.2,np.hypot((x-1.05)/.95,(y-.45)/.55)))*(y>.02),1-soft(1,1.2,np.hypot(x/(mx*1.08),(y-my+.05)/.50)),1-soft(1,1.4,np.hypot((x-.25)/.38,(y-R['nostrils'][1]/ex+ey/ex)/.20) if R.get('nostrils') else x+9)])
    on=(1-no)*soft(1.95,1.6,x)*soft(2.1,1.5,y)*soft(-3.1,-2.7,y)*(q[:,2]>q[abs(y)<.3][:,2].max()-2.4); T=I[(on[I]>0).any(1)&(x[I].max(1)<2)]; m=np.zeros((W,W),np.float32)
    for t,v in zip(np.round((U[T]%1.0000001*W-.5)*16).astype(np.int32),on[T].mean(1)): cv2.fillConvexPoly(m,t,float(v),shift=4)
    e=U[T]%1.0000001*W; c=q[T]; d=np.median(np.linalg.norm(e[:,1]-e[:,0],axis=1)/(np.linalg.norm(c[:,1]-c[:,0],axis=1)+1e-9)); g=C.astype(np.float32).mean(2); k=1-cv2.GaussianBlur(g,(0,0),.010*d)/np.maximum(cv2.GaussianBlur(g,(0,0),.085*d),1)
    k=np.clip(k-.02,0,.25)*R['lined']*cv2.GaussianBlur(m,(0,0),.03*d); print('lines deeper on',int((k>.03).sum()),'points,',round(float(d)),'to half the distance between the eyes'); return (C*(1-k.clip(0,.6))[...,None]).clip(0,255).astype(np.uint8)
def pupilled(P,U,I,C,R):
    """Pupils that Meshy painted askew, or with a lamp's light in them, round again: `pupils` [[x, y, how wide], ...], her left one and then her right, in halves of the distance between the eyes, from the middle between them."""
    ex,ey=R['eye']; W=C.shape[0]; q=P/ex-[0,ey/ex,0]; out=C.astype(np.float32); front_=q[:,2]>q[abs(q[:,1])<.3][:,2].max()-2.2
    for side,(x,y,wide) in zip((1,-1),R['pupils']):
        d=np.c_[q[:,0]*side-x,q[:,1]-y]; T=I[(np.hypot(*d.T)<.25)[I].any(1)&front_[I].all(1)&(np.cross(q[I[:,1]]-q[I[:,0]],q[I[:,2]]-q[I[:,0]])[:,2]>0)]; far=np.full((W,W),9.,np.float32)
        for t in T:
            a=U[t]%1.0000001*W-.5; x0,y0=np.floor(a.min(0)).astype(int)-2; x1,y1=np.ceil(a.max(0)).astype(int)+3; D=(a[1,1]-a[2,1])*(a[0,0]-a[2,0])+(a[2,0]-a[1,0])*(a[0,1]-a[2,1])
            if abs(D)<1e-9: continue
            Y,X=np.mgrid[y0:y1,x0:x1]; l0=((a[1,1]-a[2,1])*(X-a[2,0])+(a[2,0]-a[1,0])*(Y-a[2,1]))/D; l1=((a[2,1]-a[0,1])*(X-a[2,0])+(a[0,0]-a[2,0])*(Y-a[2,1]))/D; L=np.stack([l0,l1,1-l0-l1],-1); e=2/max(1,abs(D)**.5); on=(L>-e).all(-1); g=np.hypot(*np.moveaxis(L@d[t],-1,0)); A=far[y0:y1,x0:x1]; A[on]=np.minimum(A[on],g[on])
        ring=(far>1.6*wide)&(far<2.1*wide); iris=np.median(C[ring],0); lum=C.sum(2)/iris.sum(); odd=((far<1.3*wide)&((lum>1.12)|(lum<.72))&(lum>0)).astype(np.float32); odd=cv2.GaussianBlur(cv2.dilate(odd,np.ones((5,5),np.uint8)),(0,0),1.5)[...,None]*np.clip((1.38*wide-far)/(.15*wide),0,1)[...,None]
        out=out*(1-odd)+iris*odd; m=np.clip((1.12*wide-far)/(.24*wide),0,1)[...,None]; out=out*(1-m)+np.array([16,14,14])*m; print('pupil made round, in an iris of',iris[::-1])
    return out.clip(0,255).astype(np.uint8)
def tinted(P,U,I,C,R):
    """Eyes or lips that Meshy made darker or duller than his picture: `tint` {"iris": [red, green, blue], "lips": [...]}, each times as light as it was. Only what has their colour, so that the white of the eye, the pupil and the skin round the mouth stay."""
    ex,ey=R['eye']; W=C.shape[0]; q=P/ex-[0,ey/ex,0]; soft=lambda a,b,v: np.clip((v-a)/(b-a),0,1); my=(R['mouth'][1]-ey)/ex; mx=R['mouth'][0]/ex; f=C.astype(np.float32); r,g,b=f[...,2],f[...,1],f[...,0]; out=f
    near=q[:,2]>q[abs(q[:,1])<.3][:,2].max()-2.2
    r_,b_=(int(R['eyes'][i:i+2],16) for i in (1,5)); print('eyes',R['eyes']); blue=b_>1.25*r_; brown=r_>1.35*b_; grey=not blue and not brown   # (a brown, grey or green eye has the colour of the lid beside it: only as far out as the iris goes; one that Meshy made nearly black starts darker)
    for what,by in R['tint'].items():
        if what=='brows':   # (the hairs, by how much darker than the skin they are)
            x,y=abs(q[:,0]),q[:,1]; v=soft(.3,.42,y)*soft(1.15,1.,y)*soft(.1,.25,x)*soft(2.2,2.,x)*near; T=I[v[I].max(1)>0]; m=np.zeros((W,W),np.float32); light=np.mean(R['tex'])
            for t,k in zip(np.round((U[T]%1.0000001*W-.5)*16).astype(np.int32),v[T].mean(1)): cv2.fillConvexPoly(m,t,float(k),shift=4)
            m=(m*soft(.80,.55,cv2.GaussianBlur((r+g+b)/3,(0,0),1.5)/light))[...,None]; on=m[...,0]>.7; print(what,'was',np.median(C[on],0)[::-1] if on.any() else None,'on',int(on.sum()),'points'); out=out*(1+(np.array(by[::-1],np.float32)-1)*m); continue
        d=np.hypot(abs(q[:,0])-.99,q[:,1]-.035)/(R['iris'][2] if brown else 1.04*R['iris'][2] if grey else .26) if what=='iris' else np.hypot(q[:,0]/(mx*1.12),(q[:,1]-my)/.62); T=I[((d<1.15)&near)[I].all(1)]; m=np.zeros((W,W),np.float32)
        for t,v in zip(np.round((U[T]%1.0000001*W-.5)*16).astype(np.int32),soft(1.1,.95,d)[T].mean(1)): cv2.fillConvexPoly(m,t,float(v),shift=4)
        has=(soft(.20,.40,(r-b)/np.maximum(r,1))*soft(*((10,17) if r_<28 else (22,34)),r)*soft(120,95,r) if brown else soft(150,115,(r+g+b)/3) if grey else soft(.12,.28,(b-r)/np.maximum(b,1))) if what=='iris' else np.maximum(soft(.36,.44,(r-g)/np.maximum(r,1)),soft(-.05,.02,(b-g)/np.maximum(r,1))); m=cv2.GaussianBlur(past(m,U,I)*cv2.GaussianBlur(has,(0,0),1.5),(0,0),1.)[...,None]; on=m[...,0]>.7; print(what,'was',np.median(C[on],0)[::-1] if on.any() else None,'on',int(on.sum()),'points'); out=out*(1+(np.array(by[::-1],np.float32)-1)*m)
    return out.clip(0,255).astype(np.uint8)
def cleaned(P,U,I,C,R):
    """Make-up that Meshy painted on, softened: `makeup` {"eyes": .., "wing": .., "brows": .., "cheeks": ..} (`wing`: an eyeliner drawn out past the corner of the eye), each 0 (as it is) to 1 (bare skin); `cheeks` below 0 brings back a blush that came out pale. The line close along the lids stays, and so do the white of the eye and the iris; the cheeks lose their red, not their light."""
    ex,ey=R['eye']; W=C.shape[0]; q=P/ex-[0,ey/ex,0]; x,y=abs(q[:,0]),q[:,1]; soft=lambda a,b,v: np.clip((v-a)/(b-a),0,1); near=q[:,2]>q[abs(y)<.3][:,2].max()-2.8; skin=np.array(R['tex'][::-1],np.float32); f=C.astype(np.float32); ball=np.hypot((x-1)/.47,(y-.035)/.175)
    where={'eyes':soft(.85,1.2,ball)*soft(2.35,1.8,ball),'wing':soft(1.3,1.44,x)*soft(1.,1.12,ball)*soft(2.05,1.95,x)*soft(-.3,-.2,y)*soft(.40,.31,y),'brows':soft(.36,.44,y)*soft(1.,.85,y)*soft(.15,.3,x)*soft(2.,1.8,x),'cheeks':soft(1.,.35,np.hypot((x-1.45)/1.15,(y+1.)/.95))}
    for what,much in R['makeup'].items():
        v=where[what]*near; T=I[(v[I].max(1)>0)&near[I].all(1)]; m=np.zeros((W,W),np.float32)
        for t,z in zip(np.round((U[T]%1.0000001*W-.5)*16).astype(np.int32),v[T].mean(1)): cv2.fillConvexPoly(m,t,float(z),shift=4)
        m=cv2.GaussianBlur(past(m,U,I),(0,0),2.5)[...,None]*much
        if what=='cheeks': s=cv2.GaussianBlur(f,(0,0),7); red=np.clip(s[...,2:]/np.maximum(s,1)/(skin[2]/skin),1,1.5); red[...,2]=1; f=f*red**m
        else: f=f*np.clip(skin/np.maximum(f,6),1,20)**m
        print('make-up softened:',what,'on',int((abs(m)>.1).sum()),'points')
    return f.clip(0,255).astype(np.uint8)
def bodyTone(rgb):
    """The colour our own body has to have beside a picture whose skin has this one (as it is with Sophie's)."""
    from find import lin,srgb,hexa; return hexa(srgb(lin(np.array([0xe3,0xb9,0xa6])/255)*lin(np.array(rgb)/255)/lin(np.array([221,173,150])/255))*255)
def toned(R):
    """Meshy often makes skin darker than the picture it was given. With that picture beside the file: from the one colour to the other."""
    m=cv2.resize(cv2.imread(R['picture']),(512,512))[...,::-1].reshape(-1,3).astype(float); r,g,b=m.T; s=(r>g+14)&(g>b)&(r>45)&(r-b>.16*r)&(r-b<.68*r); p=np.median(m[s],0) if s.mean()>.05 else None; own=R['tex']; return [own,[round(float(v),1) for v in np.array(p)]] if p is not None and p.sum()>sum(own)*1.02 else [own,own]
def rounder(P,N,U,T,w,V,NN):
    """Every triangle becomes four, and the new corners go out to where the skin would be, by how it is turned at both ends. The seams of the picture stay shut."""
    E=np.sort(np.r_[T[:,[0,1]],T[:,[1,2]],T[:,[2,0]]],1); e,inv=np.unique(E,axis=0,return_inverse=True); inv=inv.ravel(); a,b=w[e[:,0]],w[e[:,1]]; na,nb=NN[a],NN[b]; pa,pb=V[a],V[b]; m=(pa+pb)/2; dot=lambda x,y:(x*y).sum(1,keepdims=True)
    out=(m-dot(m-pa,na)*na+m-dot(m-pb,nb)*nb)/2; k=np.clip((dot(na,nb)-.3)/.4,0,1)*.8; m=m+(out-m)*k; n=na+nb; n/=np.linalg.norm(n,axis=1,keepdims=True)+1e-9; o=N[e[:,0]]+N[e[:,1]]; o/=np.linalg.norm(o,axis=1,keepdims=True)+1e-9
    we,wi=np.unique(np.sort(np.c_[a,b],1),axis=0,return_inverse=True); wi=wi.ravel(); V2=np.zeros((len(we),3)); N2=V2.copy(); V2[wi]=m; N2[wi]=n; f=len(P); t=len(T); x,y,z=(f+inv[i*t:(i+1)*t] for i in range(3)); T=np.r_[np.c_[T[:,0],x,z],np.c_[x,T[:,1],y],np.c_[z,y,T[:,2]],np.c_[x,y,z]]
    return np.r_[P,V2[wi]],np.r_[N,o],np.r_[U,(U[e[:,0]]+U[e[:,1]])/2],T,np.r_[w,len(V)+wi],np.r_[V,V2],np.r_[NN,N2]
def laid(C,S,Q,uv,l,m,lo,hi):
    W=C.shape[0]; a=np.floor(lo*W).astype(int); b=np.ceil(hi*W).astype(int); wh=b-a; at=np.zeros((m,2),int); x=y=row=0
    for i in np.argsort(-wh[:,1]):
        if x+wh[i,0]+2*GAP>SIZE: x=0; y+=row; row=0
        at[i]=x+GAP,y+GAP; x+=wh[i,0]+2*GAP; row=max(row,wh[i,1]+2*GAP)
    y+=row; print('picture filled to',y,'of',SIZE)
    if y>SIZE: C=cv2.resize(C,None,fx=.93,fy=.93,interpolation=cv2.INTER_AREA); S=cv2.resize(S,None,fx=.93,fy=.93,interpolation=cv2.INTER_AREA); Q=cv2.resize(Q,None,fx=.93,fy=.93,interpolation=cv2.INTER_AREA); return laid(C,S,Q,uv,l,m,lo,hi)
    col=np.zeros((SIZE,SIZE,3),np.uint8); nor=np.zeros_like(col); nor[:]=(200,128,128)   # (blue, green, red)
    pad=lambda A,i: cv2.copyMakeBorder(A,GAP,GAP,GAP,GAP,cv2.BORDER_REPLICATE)
    Sb=S.copy(); Sb[...,0]=cv2.resize(Q,(W,W))[...,1] if Q.shape[0]!=W else Q[...,1]   # (how rough, in the blue: the third slope is worked out)
    for i in range(m):
        y0,x0=a[i,1],a[i,0]; Y0=max(0,y0-GAP); X0=max(0,x0-GAP); Y1=min(W,b[i,1]+GAP); X1=min(W,b[i,0]+GAP); ty=at[i,1]-(y0-Y0); tx=at[i,0]-(x0-X0); col[ty:ty+Y1-Y0,tx:tx+X1-X0]=C[Y0:Y1,X0:X1]; nor[ty:ty+Y1-Y0,tx:tx+X1-X0]=Sb[Y0:Y1,X0:X1]
    uv=(uv*W-a[l]+at[l])/SIZE
    return col,nor,uv
def wipe(C,S,P,N,U,T,boxes,W,ex,ey):
    for side in (1,-1):
        c=P[T]*[side,1,1]; mid=c.mean(1); on=np.any([((mid>b[:3])&(mid<b[3:])).all(1) for b in boxes],0)&~((mid[:,0]<1.75*ex)&(mid[:,1]>ey-.5*ex))&(N[T].mean(1)[:,0]*side>.15); t=T[on]
        # a flat picture of that cheek (seen from the side and a little in front), wiped there, and put back
        yaw=np.radians(65); X=lambda p: -np.cos(yaw)*p[...,0]*side*-1+np.sin(yaw)*-p[...,2]; k=9000; pts=P[t]; a=np.stack([X(pts),-pts[...,1]],-1)*k; o=a.reshape(-1,2).min(0)-8; a=(a-o).astype(np.float32); w,h=np.ceil(a.reshape(-1,2).max(0)+8).astype(int); uv=(U[t]%1.0000001*W-.5).astype(np.float32); mx=np.zeros((h,w),np.float32); my=mx.copy(); got=np.zeros((h,w),np.uint8)
        for A,B in zip(a,uv):
            M=np.vstack([cv2.getAffineTransform(A,B)]); x0,y0=np.floor(A.min(0)).astype(int); x1,y1=np.ceil(A.max(0)).astype(int)+1; Y,XX=np.mgrid[y0:y1,x0:x1]; m=np.zeros((y1-y0,x1-x0),np.uint8); cv2.fillConvexPoly(m,np.round((A-[x0,y0])*16).astype(np.int32),255,shift=4); m=m>0; got[y0:y1,x0:x1][m]=255; mx[y0:y1,x0:x1][m]=(M[0,0]*XX+M[0,1]*Y+M[0,2])[m]; my[y0:y1,x0:x1][m]=(M[1,0]*XX+M[1,1]*Y+M[1,2])[m]
        g=cv2.remap(C,mx,my,cv2.INTER_LINEAR); ok=cv2.erode(got,np.ones((5,5),np.uint8))>0; f=g.astype(np.float32).mean(2); f[got==0]=f[ok].mean(); f=cv2.GaussianBlur(f,(0,0),2.5); round_=lambda q: cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(q,q)); dark=cv2.morphologyEx(f,cv2.MORPH_CLOSE,round_(75))-f; light=f-cv2.morphologyEx(f,cv2.MORPH_OPEN,round_(41))
        m=((dark>5)|(light>9))&ok; c,l,st,_=cv2.connectedComponentsWithStats(m.astype(np.uint8)); m=np.isin(l,[i for i in range(1,c) if max(st[i][2:4])>60]).astype(np.uint8)*255; m=cv2.dilate(m,round_(17)); m[got==0]=0; soft=cv2.GaussianBlur(m,(0,0),3).astype(np.float32)/255; hole=m|(255-got)
        def filled(A):   # what lies round it, drawn across, with the grain of the skin beside it
            A=cv2.remap(A,mx,my,cv2.INTER_LINEAR); F=cv2.inpaint(A,hole,9,cv2.INPAINT_TELEA).astype(np.float32); F=cv2.GaussianBlur(F,(0,0),5); G=A.astype(np.float32)-cv2.GaussianBlur(A,(0,0),5); G=np.roll(G,70,1); bad=cv2.dilate(np.roll(hole,70,1),round_(25))>0; G[bad]=0; return F+G
        if '--look' in sys.argv: cv2.imwrite(f'cheek{side}.png',np.hstack([g,(g*(1-soft[...,None])+filled(C)*soft[...,None]).clip(0,255).astype(np.uint8)]))
        for A in (C,S):
            F=filled(A)
            for a3,b3 in zip(a,uv):
                M=cv2.getAffineTransform(b3,a3); x0,y0=np.maximum(np.floor(b3.min(0)).astype(int)-2,0); x1,y1=np.minimum(np.ceil(b3.max(0)).astype(int)+3,W); Y,XX=np.mgrid[y0:y1,x0:x1].astype(np.float32); q=np.zeros((y1-y0,x1-x0),np.uint8); cv2.fillConvexPoly(q,np.round((b3-[x0,y0])*16).astype(np.int32),255,shift=4); q=cv2.dilate(q,np.ones((3,3),np.uint8))>0
                u,v=(M[0,0]*XX+M[0,1]*Y+M[0,2]).astype(np.float32),(M[1,0]*XX+M[1,1]*Y+M[1,2]).astype(np.float32); k_=cv2.remap(soft,u,v,cv2.INTER_LINEAR)*q; 
                if k_.max()>.01: n_=cv2.remap(F,u,v,cv2.INTER_LINEAR); D=A[y0:y1,x0:x1]; D[:]=np.clip(D*(1-k_[...,None])+n_*k_[...,None],0,255)
if __name__=='__main__': main(*sys.argv[1:])
