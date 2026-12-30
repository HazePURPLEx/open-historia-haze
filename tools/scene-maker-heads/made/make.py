"""A new person made out of the heads there are, with no file from Meshy: python3 make.py KEY [KEY ...]   (what each is made of: recipes.json beside this; how to go about it: README.md)
  python3 make.py near KEY [KEY ...]   ->  only how far each is from every other face there is, changes nothing
Every head is known place by place on one shared mesh (../mixing/shared.py), so their forms can be blended smoothly, reshaped, and given a skin. Writes all the files of a finished head."""
import os,sys,json,subprocess; HERE=os.path.dirname(os.path.abspath(__file__)); sys.path[:0]=[HERE+'/../mixing',HERE+'/..']
import shared; from shared import *; from lids import unpack; from find import front; from head import bodyTone; import rims,sight
RECIPES=HERE+'/recipes.json'; NAMES=('head',)+PARTS; un=lambda c:255*np.clip(c,0,1)**(1/2.2); hexed=lambda c:'#'+''.join(f'{int(round(float(v))):02x}' for v in c); tone=lambda h:np.array([int(h[i:i+2],16) for i in(5,3,1)],float)
SAME=.100   # (how far apart two faces are at least, see `far_`: under this they would be taken for one person)
def offs(s,k):
    if k==s.key: return np.zeros_like(s.V)
    return unpack(P+k+'.mix.bin')[1]['off'].astype(float)
class Maker(Shared):
    def __init__(s,who):
        super().__init__(who); s.known={}; s.W=np.c_[1-s.parts.sum(1),s.parts].clip(0,1); s.near3=cKDTree(s.V); s.face=(s.V[:,2]>1.6)&(s.V[:,1]>-3.9)&(s.V[:,1]<1.7)
        a=np.zeros((SIZE,SIZE,6),np.float32); a[s.on]=(np.c_[s.W,s.eye][s.T[s.ti]]*s.ba[...,None]).sum(1); s.j=far(~s.on,return_distances=False,return_indices=True); a=a[s.j[0],s.j[1]]; a[...,:5]=cv2.GaussianBlur(a[...,:5],(0,0),3); s.M=a
        xyz=s.at(s.V); q=marksOf(s.key,s.A)[LIPS]; l=np.zeros((SIZE,SIZE),np.float32); l[s.on]=Path(q).contains_points(xyz[:,:2])&(xyz[:,2]>2); s.lips=cv2.GaussianBlur(l[s.j[0],s.j[1]],(0,0),4)[...,None]
    def at(s,v): return (v[s.T[s.ti]]*s.ba[...,None]).sum(1)
    def whole(s,a): out=np.zeros((SIZE,SIZE)+a.shape[1:],np.float32); out[s.on]=a; return out[s.j[0],s.j[1]]
    def donor(s,k):
        if k not in s.known:
            while len(s.known)>9: s.known.pop(next(iter(s.known)))   # (their pictures are large)
            h,a,_=unpack(P+k+'.mix.bin'); m=h['meta']; n=s.A['n'][s.first] if k==s.key else a['nor']/127.; s.known[k]=dict(off=offs(s,k),nor=n,meta=m,C=lin(cv2.imread(P+k+'.mix-c.webp').astype(np.float32)),S=cv2.imread(P+k+'.mix-n.webp').astype(np.float32),tone=np.array(m['tone'])[::-1],nose=np.array(m.get('nose',m['tone']))[::-1])
            d=s.known[k]; g=normals(s.V+d['off'],s.ok); m=d['nor']/np.maximum(np.linalg.norm(d['nor'],axis=1,keepdims=True),1e-9); odd=(soft(14,26,np.degrees(np.arccos((m*g).sum(1).clip(-1,1))))*(s.parts[:,1]>.02)*(s.V[:,2]>1.5))[:,None]; d['nor']=d['nor']*(1-odd)+g*odd   # (in the fold beside the nose a few places of some look another way than their skin lies: more than all of such a nose, and they show as dark specks)
        return s.known[k]
    def form(s,R,off=None):
        """Where every place of the mesh lies on this person: each part keeps its own form, and what doesn't meet between two of them is spread out evenly; then the reshaping."""
        off=off or (lambda k:s.donor(k)['off']); V=s.V; f=[sum(a*off(k) for k,a in R['form'][p].items()) for p in NAMES]; e=s.E; W=s.W; g=sum(((W[e[:,0],i]+W[e[:,1],i])/2)[:,None]*(s.G@f[i]) for i in range(5)); X=V+s.lu.solve(s.G.T@(s.D@g)+s.hold[:,None]*np.where(s.open[:,None],f[1],f[0]))
        free=1-soft(1.25,.8,np.hypot((abs(V[:,0])-1.0)/.62,V[:,1]/.42))*(V[:,2]>1.5); M=np.zeros_like(V)
        for x,y,z,w,dx,dy,dz in R.get('shape',[]):   # (`shape`: [where: x, y, z, how wide, how far: x, y, z], in halves of the distance between the eyes, both sides alike, never the eyes themselves; with x 0, the first of how far is how much broader it gets there)
            for side in ((1,-1) if x else (0,)):
                b=np.exp(-.5*((X-[x*side,y,z])**2).sum(1)/w**2); M+=b[:,None]*[dx*side,dy,dz]
                if not x: M[:,0]+=b*dx*X[:,0]
        X=X+M*free[:,None]
        if 'jawline' in R:   # (a full jaw may not reach down over the neck: from where head and body meet it goes out little by little, or there is a step at the sides: nape.test.js)
            chin=X[s.near3.query(s.A['meta']['at']['chin'])[1]][1]; less=R['jawline']; most=1.53-less+(.52-.6*less)*np.maximum(X[:,1]-chin-.06,0); over=abs(X[:,0])-most; w=.14; X[:,0]-=np.sign(X[:,0])*np.minimum(w*np.logaddexp(0,over/w)*soft(-.3,-2.2,X[:,1]),abs(X[:,0])*.5)   # (one smooth curve over all of it, or it leaves a crease across the cheek)
        from_,much=R.get('neck',(-3.3,.6)); low=soft(from_,from_-.9,V[:,1])[:,None]; return X+(V-X)*low*much,f   # (the neck stays near the shared one's, which goes over into our body's)
    def edges(s,key,R,X,C,meta):
        """Where make-up goes, and where the mouth opens (rims.py): not looked for in the picture, as the mesh knows it. The eyes are as they are on the one whose they are, the lips lie where the shared head's do."""
        if not hasattr(s,'mouth'):
            L=rims.opened(s.key)[1]; f=np.where((s.V[:,2]>2)&(abs(s.V[:,0])<1.3)&(s.V[:,1]>-3)&(s.V[:,1]<-1.1))[0]; t=cKDTree(s.V[f][:,:2]); my=s.A['meta']['at']['lips'][1]; s.mouth=[]
            for y in L[1:]: d,i=t.query(np.c_[L[0],y+my],k=6); w=1/(d+1e-3); s.mouth.append((f[i],w/w.sum(1,keepdims=True)))
            s.mouth.append(np.c_[L[0],np.stack(L[1:],1)+my])
        a=[(X[i]-s.V[i]) for i,_ in s.mouth[:3]]; a=[(v*w[...,None]).sum(1) for v,(_,w) in zip(a,s.mouth[:3])]; was=s.mouth[3]; lines=[np.c_[was[:,0]+a[j][:,0],was[:,j+1]+a[j][:,1]] for j in range(3)]; my=meta['at']['lips'][1]
        mid=lines[2]; q=np.linspace(mid[:,0].min(),mid[:,0].max(),81); on=lambda l:(lambda o:np.interp(q,l[o,0],l[o,1])-my)(np.argsort(l[:,0])); u,l,b=(cv2.GaussianBlur(on(v).astype(np.float32)[None],(0,0),1.5)[0] for v in lines); u=np.maximum(u,b); l=np.minimum(l,b)
        img,_=front(X[s.w],s.A['uv'],s.A['I'],C,my-.6,my+.6,1.2,rims.PX); eye=unpack(P+max(R['form']['eyes'],key=R['form']['eyes'].get)+'.rims.bin')[1]['rims'][:2]; r,lit=rims.packed([(np.linspace(.5,1.5,9),np.zeros(9)+.1,np.zeros(9)-.1)]*2,(q,u,l,b),img); r[:2]=eye; k=Pack(); k.meta=dict(lit=lit); k.add('rims',r); k.save(P+key+'.rims.bin')
    def far_(s,X,Y):
        """How unlike two faces are: the mean distance between them, eyes, nose, mouth and jaw each counted alike, without what is only size."""
        d=np.linalg.norm(X-Y,axis=1); return float(np.mean([np.average(d[s.face],weights=s.parts[s.face,i]+1e-9) for i in range(4)]))
    def make(s,key,R):
        X,f=s.form(R); V=s.V; W=s.W; N=sum(W[:,[i]]*sum(a*s.donor(k)['nor'] for k,a in R['form'][p].items()) for i,p in enumerate(NAMES))+normals(X,s.ok)-sum(W[:,[i]]*normals(V+f[i],s.ok) for i in range(5)); N/=np.linalg.norm(N,axis=1,keepdims=True)+1e-9
        xyz=s.whole(s.at(X)); eye=s.M[...,5:6]; b=s.donor(R['skin']['head']); C=S=0
        for i,p in enumerate(NAMES):
            d=s.donor(R['skin'][p]); t=b['tone']/d['tone']; t=(b['nose']/d['nose'])**.5*t**.5 if p=='nose' else t; C=C+s.M[...,i:i+1]*d['C']*(t*(1-eye)+eye); S=S+s.M[...,i:i+1]*d['S']
        want=lin(tone(R['tone'])); C=C*(want/b['tone']*(1-eye)+eye); m=s.donor(R['skin']['eyes'])['meta']; eyes=m.get('eyes','#4a3a30')
        front_=soft(1.5,2.2,xyz[...,2:3])
        if 'lines' in R:   # (how much is left of the lines under the eyes, which look cut in on fuller cheeks than those they come from: the skin there is made even, the eye itself is not looked at)
            y=xyz[...,1:2]; x=abs(xyz[...,:1]); on=(1-eye)*soft(-.17,-.26,y)*soft(1.5,2.0,xyz[...,2:3]); z=on*soft(-.24,-.40,y)*soft(-1.0,-.75,y)*soft(.28,.42,x)*soft(1.85,1.6,x)*(1-R['lines']); even=lambda a: cv2.GaussianBlur(a*on,(0,0),22)/np.maximum(cv2.GaussianBlur(on,(0,0),22)[...,None],1e-3); C,S=C+(even(C)-C)*z,S+(even(S)-S)*z
        if 'brows' in R:   # (how strong they are, and their colour beside what it was)
            k=R['brows']; low=cv2.GaussianBlur(C,(0,0),45); y=xyz[...,1:2]; z=front_*soft(.30,.42,y)*soft(1.5,1.25,y)*soft(2.3,2.0,abs(xyz[...,:1])); hair=z*np.clip(1-C.mean(2,keepdims=True)/np.maximum(low.mean(2,keepdims=True),1e-4)-.12,0,.5)*2; C=C*(1-hair)+hair*np.clip(want+(C-want)*k[0],.002,1)*np.array(k[3:0:-1])
        if 'lips' in R: C=C*(1-s.lips)+C*s.lips*np.array(R['lips'][::-1])
        if 'iris' in R:   # (the colour of the eyes: as light and dark as they were, in another colour)
            x,y,r=m['iris'][:3]; q=np.hypot(abs(xyz[...,0])-x,xyz[...,1]-y); z=(soft(r*1.06,r*.9,q)*(xyz[...,2]>2))[...,None]; l=C.mean(2,keepdims=True); on=(q<r*.8)&(q>r*.45)&(xyz[...,2]>2); mid=float(np.median(l[on])); new=lin(tone(R['iris']))*np.clip(l/mid,0,2.2); shine=np.clip((l-.35)/.2,0,1); C=C*(1-z)+(new*(1-shine)+C*shine)*z; eyes=hexed(np.array([int(eyes[i:i+2],16) for i in(1,3,5)])*0+un(np.median(new[on],0))[::-1])
        if 'freckles' in R:   # (how many, how dark, where they stop being: over nose and cheeks)
            n,dark=R['freckles'][:2]; g=np.random.default_rng(sum(map(ord,key))); cand=np.where((V[:,2]>1.9)&(X[:,1]<1.0)&(X[:,1]>-2.6))[0]; p=np.exp(-.5*((X[cand,1]+.65)/.55)**2-.5*(X[cand,0]/1.3)**2); p*=1-soft(1.3,.9,np.hypot((abs(X[cand,0])-1)/.5,X[cand,1]/.3)); c=X[g.choice(cand,n,p=p/p.sum())]+g.normal(0,.03,(n,3)); size=g.uniform(.012,.030,n); deep=g.uniform(.4,1,n)*dark
            px=xyz[s.on]; z=np.zeros(len(px),np.float32); d,i=cKDTree(c).query(px,k=2,distance_upper_bound=.10); ok=np.isfinite(d); j=np.where(ok,i,0); z=np.where(ok,deep[j]*np.exp(-.5*(np.where(ok,d,9)/size[j])**2),0).max(1); z=cv2.GaussianBlur(s.whole(z),(0,0),.8)[...,None]*(1-eye)*(1-s.lips); C=C*(1-z*np.array([.72,.55,.32]))
        for x,y,r in R.get('moles',[]): d=np.hypot(xyz[...,0]-x,xyz[...,1]-y); z=(soft(r*1.3,r*.6,d)*(xyz[...,2]>1.5)*.8)[...,None]; C=C*(1-z*np.array([.85,.78,.62]))
        C=un(C).round().astype(np.uint8); S=S.clip(0,255).round().astype(np.uint8); cv2.imwrite(P+key+'.head-c.webp',C,[cv2.IMWRITE_WEBP_QUALITY,90]); cv2.imwrite(P+key+'.head-n.webp',S,[cv2.IMWRITE_WEBP_QUALITY,90])
        o=s.A['meta']; to=lambda v:[round(float(q),3) for q in X[s.near3.query(v)[1]]]; a={k:to(v) for k,v in o['at'].items()}; co=to([*o['corner'],o['at']['lips'][2]])
        for k in('lips','chin','forehead'): a[k][0]=0
        a['crown']=[0,round(float(X[:,1].max()),3),0]; a['eye']=m['at']['eye']; k=Pack(); k.meta=dict(key=key,who=s.who,size=R.get('size',o['size']),bald=True,skin=bodyTone(tone(R['tone'])[::-1]),corner=[abs(co[0]),a['lips'][1]],low=o['low'],at=a,slopes=SLOPES,lashes=1,iris=m['iris'],eyes=eyes,sides=.15)
        k.add('dark',s.A['dark']); p=X[s.w]; k.add('pos',p,'q16',4e-4); k.add('nor',np.round(N[s.w]*127).astype(np.int8)); k.add('uv',np.round(s.A['uv']*65535).astype(np.uint16)); k.add('I',s.A['I'],'tri'); f=P+key+'.head.bin'; k.save(f); lidded(f,p,s.A['uv'],s.A['I'],C,k); s.edges(key,R,X,C,k.meta); sight.add(key)
        # as it can be mixed with others: it lies on the shared mesh already
        was=shared.rebuilt; shared.rebuilt=lambda *_:dict(X=X,nor=N[s.w],C=C,S=S); s.head(key); shared.rebuilt=was; return X
def others(s,but=()): return {k:s.V+offs(s,k) for k,h in HEADS.items() if h['who']==s.who and k not in but and not h.get('race') and os.path.exists(P+k+'.mix.bin')}
def nearest(s,X,O): return sorted((round(s.far_(X,Y),3),k) for k,Y in O.items())[:3]
if __name__=='__main__':
    keys=sys.argv[1:]; look=keys[:1]==['near']; keys=keys[look:]; R=json.load(open(RECIPES)); M={}
    for k in keys:
        odd=[p for p in NAMES if abs(sum(R[k]['form'][p].values())-1)>.02]
        if odd: raise SystemExit(f'{k}: the shares have to come to 1 in: {", ".join(odd)}')
        w=R[k]['who']; s=M.get(w) or M.setdefault(w,Maker(w)); X=s.form(R[k])[0]; n=nearest(s,X,others(s,(k,))); print(k,'nearest:',*(f'{HEADS[j]["name"]} {d}' for d,j in n),'  TOO NEAR' if n[0][0]<SAME else '',flush=True)
        if not look: s.make(k,R[k])
