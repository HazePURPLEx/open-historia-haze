"""The sliders that came after the families: the nose, cheeks and jaw by hand -> public/scene-maker/assets/people/{who}.faces-hand.bin. python3 hand.py her him
Each works on top of any face, both ways. The eyes, their lids and their lashes never move with them. The data it needs is what mb.py's first lines say.
python3 hand.py look her out.png [key,key] [face,face]: small pictures of both ends, without a browser. python3 hand.py check: every end on every head, in numbers."""
import os; from lab import *
sys.path.insert(0,A1); from pack import Pack
OUT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../public/scene-maker/assets/people/')
# key -> (small end, large end), MB-Lab's shapes; a function: made here
HAND={
 'noseOut':({'Nose_PosY_min':.68,'Nose_TipPosY_min':.42},{'Nose_PosY_max':.42,'Nose_TipPosY_max':.22}),
 'noseTipSize':({'Nose_TipSize_min':.65,'Nose_BallSizeX_min':.7},{'Nose_TipSize_max':.75,'Nose_BallSizeX_max':.8}),
 'noseBridgeWidth':({'Nose_BridgeSizeX_min':1.15,'Nose_GlabellaSizeX_min':.9},{'Nose_BridgeSizeX_max':1.35,'Nose_GlabellaSizeX_max':1.}),
 'noseRoot':({'Nose_GlabellaSizeY_max':.95},{'Nose_GlabellaSizeY_min':.65}),
 'faceWidth':(lambda h:width(h,-.0056),lambda h:width(h,.0066)),
 'cheekHeight':(lambda h:bone(h,-.0036),lambda h:bone(h,.0036)),
 'jawHeight':(lambda h:even(h,h.mo({'Jaw_Angle2_min':.8}),8)+corner(h,-.0034),lambda h:even(h,h.mo({'Jaw_Angle2_max':.9}),8)+corner(h,.0042)),
 'underChin':(lambda h:under(h,-.0060),lambda h:under(h,.0120)),
 'chinCleft':({'Chin_Cleft_min':1.1},lambda h:dimple(h,.0030)+even(h,h.mo({'Chin_Cleft_max':1.5}),1)),
}
SOFT=dict(noseBridgeWidth=1,cheekHeight=6,jawHeight=6,noseTipSize=2,noseOut=1,underChin=4)   # how many times a change is evened out with what is beside it: no hard edge on a cheek
def even(h,D,n):
    import scipy.sparse as sp
    F=h.F; E=np.concatenate([F[:,[a,(a+1)%4]] for a in range(4)]); E=E[E[:,0]!=E[:,1]]; E=np.unique(np.r_[E,E[:,::-1]],axis=0); k=len(D); W=sp.coo_matrix((np.ones(len(E)),(E[:,0],E[:,1])),shape=(k,k)).tocsr(); d=np.maximum(np.asarray(W.sum(1)).ravel(),1); on=np.asarray(W.sum(1)).ravel()>0
    for _ in range(n): D=np.where(on[:,None],D*.5+(W@D)/d[:,None]*.5,D)
    return D
def still(h,far=.027):
    """0 at the eyes, their lids and lashes, 1 a little way off (`far`, in metres from the middle of the eye)"""
    P=h.head0; w=np.ones(len(P))
    for s in(1,-1):
        v=h.ev[P[h.ev,0]*s>0]; c=(P[v].min(0)+P[v].max(0))/2; q=P-c; x=q[:,0]*s; w*=np.where(P[:,2]>c[2]-.045,ss(.0165,far,np.hypot(x*np.where(x>0,.86,1.0),q[:,1]*1.25)),1)
    w[h.ev]=0; l=np.concatenate(list(lids(h).values())); w[h.allp[l]]=0; w[h.allp[np.unique(h.lashOn)]]=0; return w
def outside(h):
    """0 for what is inside the mouth and round its corners, 1 for the skin: a cheek that moves leaves the mouth as it is"""
    P=h.head0; w=np.ones(len(P)); inner=h.hv[(h.part>0)]; inner=inner[h.skin[inner]]; w[h.allp[inner]]=0
    c=P[h.marks['cornerL']]; near=np.linalg.norm((np.c_[np.abs(P[:,0]),P[:,1:]]-np.abs(c)*[1,1,1])*[1,1,.6],axis=1); lip=P[h.marks['lipU'],2]
    w*=ss(.004,.036,near); w[(np.abs(P[:,0])<c[0]*1.7)&(np.abs(P[:,1]-c[1])<.022)&(P[:,2]<c[2]-.012)&(P[:,2]>c[2]-.075)]=0; return w
def lobes(h):
    """0 at the ears' lower ends, where the jaw begins"""
    P=h.head0; a=P[h.marks['earLowL']]; return ss(.012,.030,np.linalg.norm(np.c_[np.abs(P[:,0]),P[:,1:]]-np.abs(a),axis=1))
def width(h,much):
    """the whole face from the temples to the jaw wider or narrower, the ears with it; what is in the middle stays"""
    P=h.head0; v=P[h.ev]; v=v[v[:,0]>0]; e=(v.min(0)+v.max(0))/2; x=np.abs(P[:,0]); D=np.zeros_like(P); far=np.hypot(x-e[0],(P[:,1]-e[1])*1.1); D[:,0]=np.sign(P[:,0])*much*ss(.018,.066,x)*np.where((P[:,2]>e[2]-.05)&(x>e[0]-.01),ss(.012,.046,far),1)*ss(e[1]+.105,e[1]+.02,P[:,1])*ss(e[1]-.135,e[1]-.085,P[:,1]); return D
def bone(h,much):
    """where the cheekbone's fullness sits: fuller above and flatter below, or the other way round. The skin goes out and in, never up or down, so the blusher stays where it is"""
    P=h.head0; v=P[h.ev]; v=v[v[:,0]>0]; e=(v.min(0)+v.max(0))/2; w=np.abs(P[h.marks['wingL']]); ear=np.abs(P[h.marks['earOutL']]); x=np.abs(P[:,0]); y=P[:,1]-(e[1]-.032)+(.10*(x-.045)*-1); g=lambda m,s:np.exp(-((y-m)/s)**2)
    k=(g(.010,.012)-1.0*g(-.016,.014))*ss(w[0]+.004,w[0]+.026,x)*ss(P[h.marks['earLowL'],2]+.004,P[h.marks['earLowL'],2]+.034,P[:,2]); n=even(h,vn(P,tri(h.F)),12)*[1,0,1]; return nrm(n)*(k*much)[:,None]
def dimple(h,deep):
    """a soft hollow in the middle of the chin, a little fuller on both sides of it"""
    P=h.head0; c=P[h.marks['chin']]; f=np.unique(h.F); mid=f[(np.abs(P[f,0])<.004)&(np.abs(P[f,1]-c[1]-.010)<.012)&(P[f,2]>c[2]-.02)]; x=np.abs(P[:,0]); y=P[:,1]-c[1]-.010
    k=(-np.exp(-(x/.0042)**2)*np.exp(-(y/.0078)**2)+.35*np.exp(-((x-.0098)/.0052)**2)*np.exp(-(y/.0095)**2))*(P[:,2]>c[2]-.022); n=nrm(even(h,vn(P,tri(h.F)),4)); assert len(mid)>2; return n*(k*deep)[:,None]
def corner(h,much):
    """where the jaw is widest: up by the ear, or down towards the chin. Out and in only, and nothing of the neck"""
    P=h.head0; a=np.abs(P[h.marks['earLowL']]); c=P[h.marks['chin']]; H=a[1]-c[1]; y=(P[:,1]-c[1])/H; x=np.abs(P[:,0]); g=lambda m,s:np.exp(-((y-m)/s)**2)
    k=(g(.80,.24)-1.0*g(.30,.26))*ss(.022,.046,x)*ss(a[2]-.004,a[2]+.018,P[:,2])*ss(c[2]-.012,c[2]-.040,P[:,2]); n=even(h,vn(P,tri(h.F)),12); down=ss(-.75,-.35,nrm(n)[:,1]); return nrm(n*[1,0,.35])*(k*down*much)[:,None]
def under(h,much):
    """the soft part between the chin and the neck fuller or tighter; the chin's own tip and the jaw's edge stay"""
    P=h.head0; c=P[h.marks['chin']]; q=P-[0,c[1]-.010,c[2]-.040]; k=ss(1,.0,np.sqrt((q[:,0]/.050)**2+(q[:,1]/.034)**2+(q[:,2]/.042)**2))*ss(c[2]-.004,c[2]-.020,P[:,2])*ss(c[1]+.010,c[1]-.004,P[:,1]); return k[:,None]*much*nrm(np.array([0,-1.,.30]))
def ends(h):
    near,wide=still(h)[:,None],still(h,.034)[:,None]; out={}; mouth,ear=outside(h)[:,None],lobes(h)[:,None]; keep=dict(faceWidth=near*mouth,cheekHeight=wide*mouth,jawHeight=near*mouth*ear)
    for k,(a,b) in HAND.items(): out[k]=[h.level(even(h,d(h) if callable(d) else h.mo(d),SOFT.get(k,0))*keep.get(k,near))*h.fade[:,None] for d in(a,b)]
    return out
def fore(h):
    e=h.d['meta']['eyes']['left']['at']; P=h.pos[h.g[np.maximum(0,np.arange(h.N0))]]; b=[i for i in np.unique(h.F) if h.g[i]>=0 and abs(P[i,0])<.003 and P[i,2]>e[2]-.02]; return min(b,key=lambda i:abs(P[i,1]-e[1]-.045))
def run(who):
    h=Head(who); P=Pack(); out=[]; mk=h.marks; crown=h.allp[h.d['meta']['crown']]
    LAND=dict(lips=[mk['lipU'],mk['lipL']],chin=[mk['chin']],forehead=[fore(h)],nose=[mk['nose']],crown=[crown],lobeL=[mk['earLowL']],lobeR=[mk['earLowR']],earL=[mk['earOutL']],earR=[mk['earOutR']]); r=lambda a:[round(float(x),5) for x in a]
    for k,two in ends(h).items():
        for D,s in zip(two,(-1,1)):
            o=np.zeros_like(h.pos); o[h.skin]=D[h.allp[h.skin]]; o[h.lash]=o[h.lashOn]; q=np.round(o/1e-4).astype(int); nz=np.where(np.abs(q).max(1)>0)[0]; n=len(out); P.add(f'm{n}i',nz[:,None],'d16'); P.add(f'm{n}d',q[nz],'d16')
            out.append(dict(k=k,s=s,land={a:r(D[v].mean(0)) for a,v in LAND.items()},eyes=dict(left=[0,0,0,0],right=[0,0,0,0]))); print(who,k,s,len(nz),'most %.1f mm'%(np.linalg.norm(o,axis=1).max()*1000))
    P.meta=dict(ends=out); print(who,P.save(OUT+f'{who}.faces-hand.bin')//1024,'KB')
def heads(h):
    """every face there is to start from, as packed: key -> (change of the packed points, change of the eyes)"""
    out={'':(np.zeros_like(h.pos),np.zeros((2,4)))}; import glob
    for f in [OUT+f'{h.who}.faces.bin',*sorted(glob.glob(OUT+f'{h.who}.faces-*.bin'))]:
        d=unpack(f)
        for i,e in enumerate(d['meta']['ends']):
            if 'face' in e: o=np.zeros_like(h.pos); o[d[f'm{i}i'].ravel()]=d[f'm{i}d']*1e-4; out[e['face']]=(o,np.array([e['eyes']['left'],e['eyes']['right']]))
    return out
def packed(h,D): o=np.zeros_like(h.pos); o[h.skin]=D[h.allp[h.skin]]; o[h.lash]=o[h.lashOn]; return o
def look(who,out,keys=None,faces=('',),views=(0,38,88),W=230,H=290,cols=None):
    h=Head(who); E=ends(h); A=heads(h); ims=[]; keys=keys or list(HAND)
    for f in faces:
        o,e=A[f]; pic=lambda off,t:words(np.concatenate([shot(h,off,e,y,W,H,bald=True) for y in views],1),t); plain=pic(o,f or 'classic')
        for k in keys: ims.append(np.concatenate([pic(o+packed(h,E[k][0]),f'{f} {k} -1'),plain,pic(o+packed(h,E[k][1]),f'{f} {k} +1')],1))
    cv2.imwrite(out,np.concatenate(ims))
def check(who):
    """on every head: triangles turned over (against the head as it is), and how far the lids go"""
    h=Head(who); E=ends(h); A=heads(h); T=h.tri; lid=np.unique(np.concatenate(list(lids(h).values()))); nor=lambda V:np.cross(V[T[:,1]]-V[T[:,0]],V[T[:,2]]-V[T[:,0]]); worst={}
    for f,(o,e) in A.items():
        V=h.pos+o; n0=nor(V)
        for k in E:
            for s,D in zip('-+',E[k]):
                d=packed(h,D); n1=nor(V+d); c=(n0*n1).sum(1)/np.maximum(np.linalg.norm(n0,axis=1)*np.linalg.norm(n1,axis=1),1e-18); m=np.linalg.norm(n0,axis=1)>2e-8; bad=int(((c<.1)&m).sum()); assert np.abs(d[lid]).max()==0 and np.abs(d[h.lash]).max()==0; w=worst.setdefault(k+s,[0,'',0]); w[2]+=bad>0
                if bad>w[0]: w[0],w[1]=bad,f
    print(who,len(A),'heads; turned over:',{k:v for k,v in worst.items() if v[0]} or 'none')
if __name__=='__main__':
    a=sys.argv[1:]
    if a[:1]==['look']: look(a[1],a[2],a[3].split(',') if len(a)>3 and a[3] else None,a[4].split(',') if len(a)>4 else ('',))
    elif a[:1]==['check']: [check(w) for w in a[1:] or('her','him')]
    else: [run(w) for w in a or('her','him')]
