"""Tries of faces, side by side."""
from hair import *
from smooth import *
from uvs import head_uv
from export_body import isl,HK,HELP
from PIL import Image
from scipy.ndimage import map_coordinates
import hairstyles as HS
def quad(p):
    im=np.asarray(Image.open(p).convert('L')).astype(np.float32)/255; S=im.shape[0]//2; return np.stack([im[:S,:S],im[:S,S:],im[S:,:S],im[S:,S:]],2)
kd=np.load(CACHE+'kd.npy')
hf=np.concatenate([bf[isl==i] for k,i in HK]+[gfaces(g) for g in HELP]); T3=tris(F[hf]);T4=tris(FT[hf]); ok=T3[:,0]!=T3[:,2]; T3,T4=T3[ok],T4[ok]
c=np.stack([T3,T4],2).reshape(-1,2); u,inv=np.unique(c,axis=0,return_inverse=True); TI=inv.reshape(-1,3); UV=head_uv(VT[u[:,1]],kd[u[:,1]]); KD=kd[u[:,1]]
BT=tris(F[bf]); BT=BT[BT[:,0]!=BT[:,2]]
def eyes(V):
    out=[]
    for gn in('helper-l-eye','helper-r-eye'):
        v=np.unique(F[gfaces(gn)]); c=(V[v].min(0)+V[v].max(0))/2; r=(V[v].max(0)-V[v].min(0))[:2].mean()/2*.985; a,b=np.meshgrid(np.linspace(0,np.pi,24),np.linspace(0,2*np.pi,33)); P=np.stack([np.sin(a)*np.cos(b),np.sin(a)*np.sin(b),np.cos(a)],2).reshape(-1,3); i=np.arange(33*24).reshape(33,24); q=np.stack([i[:-1,:-1],i[1:,:-1],i[1:,1:],i[:-1,1:]],2).reshape(-1,4)
        def pt(uv,X,c=c): 
            e=nrm(X-c); t=np.arccos(np.clip(e[:,2],-1,1))/.5; w=np.array([.72,.69,.66]); ir=np.array([.30,.19,.09]); o=np.where((t<1.05)[:,None],ir*(1.5-.9*smoothstep(.4,1,t))[:,None],w); o[t<.36]=.01; h=np.linalg.norm(e-nrm(np.array([-.25,.35,1.])),axis=1)<.12; o[h]=2.; return o
        out.append(dict(V=P*r+c,N=P,F=tris(q),uv=np.zeros((len(P),2)),col=[1,1,1],paint=pt))
    return out
LF=np.concatenate([gfaces(g) for g in GROUPS if 'eyelashes-2' in g])
def heads(who,W,hair=None,skin=None,A=None,yaw=(0.,.6),size=330,exp=None):
    k=dict(DEF[who]); g=k.pop('gender'); D=sum((w*target(n).astype(float) for n,w in W.items()),np.zeros((NV,3))); V=ground(sm(V0+macro(g,**{**k,**W.get('_',{})})+D)) if '_' not in W else None
    A=quad(OUT+f'{who}.face.webp') if A is None else A; tone=np.array(skin or ([.86,.62,.49] if who=='her' else [.76,.52,.38]))**1.6; hc=np.array([.055,.03,.018])
    def paint(uv,X):
        S=A.shape[0]; q=[np.clip(uv[:,1]*S-.5,0,S-1),np.clip(uv[:,0]*S-.5,0,S-1)]; sh,red,h,lip=[map_coordinates(A[...,i],q,order=1) for i in range(4)]; red=(red-.5)*2; c=tone[None]*2*sh[:,None]; r=np.clip(red,0,1)[:,None]; c=c*(1-r)+c*[1.06,.72,.70]*r; l=lip[:,None]*.82; c=c*(1-l)+(np.array([.60,.255,.235])*.45+tone*[.78,.52,.52]*.55)*2*sh[:,None]*l; h=h[:,None]; c=c*(1-h)+hc*h; return c
    Nn=normals(V,BT); H=bone_ht(V,'head')[0]; m=dict(V=V[u[:,0]],N=Nn[u[:,0]],F=TI,uv=UV,col=[1,1,1],paint=paint); rest=dict(V=V,N=Nn,F=BT[~np.isin(BT[:,0],np.unique(T3))|(V[BT[:,0],1]<H[1]-.1)],col=tone); ms=[m,rest]+eyes(V); lt=tris(F[LF]); lt=lt[lt[:,0]!=lt[:,2]]; ms.append(dict(V=V,N=Nn*0+[0,0,1.],F=lt,col=[.02,.015,.012],uv=np.zeros((NV,2))))
    if hair is not None:
        S4=strips(); d=V-HAIRV[who]; t=cKDTree(HAIRV[who][BODYV]); _,i=t.query(hair['V'],k=4); mv=d[BODYV][i].mean(1); ms.append(dict(V=hair['V']+mv,N=hair['N'],F=hair['F'],uv=hair['uv'],tex=S4[...,0],shade=S4[...,1]*(.55+.45*S4[...,3]),T=hair['T'],col=hc*(.8+.4*hair['X'][:,2:3])*hair['ao'][:,None]*2.4))
    return np.concatenate([view(ms,H+np.array([np.sin(y)*1.,.05,np.cos(y)*1.+.04]),H+np.array([0,.035,.03]),W=size,H=int(size*1.12),fov=19) for y in yaw],0)
HAIRV={}
def hair_of(who,key):
    HAIRV[who]=default_body(who); H=Head(who); m=HS.STY[f'{who}.{key}'](H); keep=globals().get('OUT'); import hair as HM; HM.OUT='/tmp/'; r=HM.finish(who,key,H,m); HM.OUT=keep; return r
