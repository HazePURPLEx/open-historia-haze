"""A full beard for him: thick locks rooted in the skin of the face (which three points of it each is on, and how much of each), so that it goes with every face and every look on it. One body with a clean line at the cheek and round the lips."""
from cuts import *; from pack import *; import json
from build import GAME
H=head('him'); j=json.load(open('him.json')); h=H.d['h']; P=np.fromfile('him.pos','<f4').reshape(-1,3)-h; N=np.fromfile('him.rest','<f4').reshape(-1,3); hv=np.fromfile('him.headV','<u4').astype(int); I=np.fromfile('him.headI','<u4').reshape(-1,3).astype(int); at={k:np.array(v['at'])-h for k,v in j['land'].items()}
MY=H.d['cornerL'][1]; MX=abs(H.d['cornerL'][0]); TOP=H.d['lipTop'][1]; LOW=H.d['lipBot'][1]; NOSE=at['nose'][1]-.012
def inside_(X):
    """metres in from the edge of the beard, below 0 outside it"""
    a=np.abs(X[:,0]); y=X[:,1]; line=np.interp(a,[0,.024,.034,.046,.056,.064,.072],[NOSE-.002,NOSE-.004,MY+.0085,MY+.0040,MY+.0120,MY+.030,.050]); cheek=line-y                          # under the line of the cheek
    e=np.sqrt((a/(MX+.0030))**2+((y-np.where(y>MY,MY,MY))/np.where(y>MY,TOP-MY+.0016,MY-LOW+.0016))**2); lips=(e-1)*.010+.0*a                                                     # outside the lips
    neck=y-np.interp(a,[0,.03,.06,.08],[-.078,-.074,-.052,-.030]); ear=np.where(a>.055,X[:,2]-np.interp(y,[-.05,-.02,.05],[-.020,-.009,.003]),9.); return np.minimum(np.minimum(cheek,lips),np.minimum(neck,ear))
rng=np.random.default_rng(4); T=hv[I]; A,B,C=P[T[:,0]],P[T[:,1]],P[T[:,2]]; ok=(P[T][:,:,1].max(1)<.056)&(P[T][:,:,2].min(1)>-.03)&(P[T][:,:,1].min(1)>-.095); ar=np.linalg.norm(np.cross(B-A,C-A),axis=1)*ok; n=90000; t=rng.choice(len(T),n,p=ar/ar.sum()); w=rng.random((n,2)); k=w.sum(1)>1; w[k]=1-w[k]; w=np.c_[1-w.sum(1),w]
X=(P[T[t]]*w[...,None]).sum(1); Q=nrm((N[T[t]]*w[...,None]).sum(1)); d=inside_(X); m=(d>0)&(X[:,2]>-.020)&(H.skin(X+Q*.004)[0]>.002); X,Q,t,w,d=X[m],Q[m],t[m],w[m],d[m]
sta=st(MY-.001,MY+.004,X[:,1])*st(.036,.026,np.abs(X[:,0])); gap=(.0048+.0026*st(.0,.016,d))*(1-.22*sta); o=np.argsort(d+rng.random(len(d))*.002); X,Q,t,w,d,gap=[a[o] for a in(X,Q,t,w,d,gap)]; tr=cKDTree(X); live=np.ones(len(X),bool); keep=[]
for i in range(len(X)):
    if live[i]: keep.append(i); live[tr.query_ball_point(X[i],gap[i])]=False
X,Q,t,w,d=X[keep],Q[keep],t[keep],w[keep],d[keep]; n=len(X); a=np.abs(X[:,0]); sg=np.sign(X[:,0])
stache=st(MY-.001,MY+.004,X[:,1])*st(.036,.026,a)*(X[:,2]>.05); chin=st(LOW,LOW-.018,X[:,1])*st(.050,.015,a)*st(.02,.05,X[:,2]); side=st(.045,.062,a)*st(MY-.01,MY+.03,X[:,1])
wob=np.stack([noise3(X,34,5+c) for c in range(3)],1)*.30+rng.normal(0,.12,(n,3)); way=np.stack([sg*(.05+1.45*stache*st(-.010,.008,a)-.10*chin),-1.+.40*stache,.20-.05*stache+.45*chin],1); D=nrm(flat(way+wob*(1-.7*stache)[:,None],Q))
L=(.0255+.0125*chin-.0045*stache-.0045*side)*(.66+.38*st(0,.009,d))*rng.uniform(.88,1.15,n); W=(.0092+.0022*chin-.0022*stache)*(.74+.26*st(0,.009,d))*rng.uniform(.85,1.2,n); up=(.30+.20*chin+.02*stache-.10*side)*(.55+.45*st(0,.010,d))
M=20; s=np.linspace(0,1,M)[None]; S=nrm(np.cross(D,Q)); curl=rng.normal(0,.0010,n)[:,None]*np.sin(s*rng.uniform(3,5.5,n)[:,None]+rng.uniform(0,6.28,n)[:,None])*s**.5
PP=X[:,None]+D[:,None]*(L[:,None]*s*(1-.10*s))[...,None]+Q[:,None]*(L*up)[:,None,None]*(np.sin(np.clip(s*1.9,0,np.pi*.62)))[...,None]+np.array([0,-1.,0])*(L[:,None]*.22*(1-stache)[:,None]*s**2)[...,None]+S[:,None]*curl[...,None]
for _ in range(4): q,g=H.skin(PP.reshape(-1,3)); q=q.reshape(n,M); PP=PP+g.reshape(PP.shape)*(np.maximum(.0014*st(0,.2,s)+.0002-q,0)*(q>-.02))[...,None]; PP=gaussian_filter1d(PP,.8,axis=1,mode='nearest'); PP[:,0]=X
for _ in range(3): # (nothing over the lips: what comes near them goes round)
    r_=np.sqrt((PP[...,0]/(MX+.0040))**2+((PP[...,1]-MY)/np.where(PP[...,1]>MY,TOP-MY+.0024,MY-LOW+.0014))**2); k_=(r_<1)&(PP[...,2]>.055); PP[...,1]=np.where(k_,MY+(PP[...,1]-MY)/np.maximum(r_,.3),PP[...,1]); PP=gaussian_filter1d(PP,1.,axis=1,mode='nearest'); PP[:,0]=X; q,g=H.skin(PP.reshape(-1,3)); q=q.reshape(n,M); PP=PP+g.reshape(PP.shape)*(np.maximum((.0020+.0016*stache[:,None])*st(0,.15,s)-q,0)*(q>-.02))[...,None]
mm=tresses(H,PP,W,rng.choice((3,0),n),th=.46,seg=5,arch=np.radians([192.,125.,55.,-12.]),root=.34,belly=.42,tip=.10,taper=.45,point=1.2,rise=.004,gap=.58,seed=4,out=lambda q_:np.repeat(Q[:,None],q_.shape[1],1),even=0.,round_=.9); each=6*4; off=mm['V'].reshape(n,each,3)-X[:,None]; al=(mm['al'].reshape(n,each)/np.maximum(L,1e-6)[:,None]).clip(0,1); dep=mm['crest'].reshape(n,each)*(.50+.50*st(0,.55,al))*(.86+.14*st(0,.010,d))[:,None]
ha=np.stack([0*dep,dep,np.broadcast_to(rng.random(n)[:,None],dep.shape),0*dep],2); o=np.lexsort((X[:,0].round(2),X[:,1].round(2))) # (neighbours together pack smaller)
R=lambda a:a.reshape(n,each,-1)[o].reshape(n*each,-1); f1=mm['F']; f1=f1[(f1<each).all(1)]; F=(f1[None]+np.arange(n)[:,None,None]*each).reshape(-1,3)
K=Pack(); K.add('on',T[t][o],'d16'); K.add('by',np.round(w[o]*255).astype(int),'d16'); K.add('off',R(off),'q16',2e-5); q3=lambda a:(np.round(nrm(a)*127/4)*4).astype(int); K.add('nor',np.clip(q3(R(mm['N'])),-127,127),'d16'); K.add('tan',np.clip(q3(R(mm['T'])),-127,127),'d16'); K.add('uv',np.round(R(mm['uv'])*2047).astype(int)*16,'d16'); K.add('ha',np.clip(np.round(R(ha)*255/5)*5,0,255).astype(int),'d16'); K.add('I',F,'tri'); K.meta=dict(kind='beard'); z=K.save(GAME+'him.beard.bin'); print(n,'locks',n*each,'points',len(F),'triangles',z/1000,'KB')
np.savez('x/him-beard.npz',V=mm['V'],N=mm['N'],T=mm['T'],uv=mm['uv'],F=mm['F'],loose=mm['loose'],rand=mm['rand'],depth=dep.ravel(),al=mm['al'])
