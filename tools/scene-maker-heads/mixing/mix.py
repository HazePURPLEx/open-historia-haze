"""Women mixed from heads that share one mesh: each part of the face from one of them. python3 mix.py  (the list is at the end)"""
import sys,json,numpy as np,cv2; from scipy.sparse import coo_matrix,diags; from scipy.sparse.linalg import splu; from scipy.spatial import cKDTree
from marks import load; from wrap import weld,normals; from write import write
BASE='woman-27-white-1'; soft=lambda a,b,x:(lambda k:k*k*(3-2*k))(np.clip((x-a)/(b-a),0,1)); lin=lambda c:(c/255.)**2.2
class Shared:
    def __init__(s):
        s.A=load(BASE); s.V,s.w=weld(s.A['p']); T=s.w[s.A['I']]; s.T=T; s.ok=T[(T[:,0]!=T[:,1])&(T[:,1]!=T[:,2])&(T[:,0]!=T[:,2])]; z=np.load(f'raster-{BASE}.npz'); s.on=z['tri']>=0; s.ti=z['tri'][s.on]; b=z['bar'][s.on].clip(0,1); s.ba=b/b.sum(1,keepdims=True); s.first=np.unique(s.w,return_index=True)[1]; s.heads={}
        n=len(s.V); E=np.unique(np.sort(np.r_[s.ok[:,[0,1]],s.ok[:,[1,2]],s.ok[:,[2,0]]],1),axis=0); s.E=E; s.G=coo_matrix((np.r_[np.ones(len(E)),-np.ones(len(E))],(np.r_[np.arange(len(E))]*1 if False else np.r_[np.arange(len(E)),np.arange(len(E))],np.r_[E[:,1],E[:,0]])),shape=(len(E),n)).tocsr(); q=1/(np.linalg.norm(s.V[E[:,0]]-s.V[E[:,1]],axis=1)+.004); s.D=diags(q)
        # which part of the face each place is, by where it is on the shared mesh (0 to 1 each; what no part takes is the head itself: skull, ears, neck)
        x,y,z_=abs(s.V[:,0]),s.V[:,1],s.V[:,2]; front=soft(1.2,2.4,z_)
        nose=soft(1.25,.70,x/np.interp(y,[-1.7,-1.2,-.6,0,.5],[.95,1.0,.75,.42,.36]))*soft(-1.62,-1.42,y)*soft(.75,.05,y)*front
        eyes=soft(1.3,.85,np.hypot(np.maximum(0,x-1.05)/1.05,(y-.28)/1.0))*soft(-.95,-.45,y)*front; eyes*=1-nose
        mouth=soft(1.35,.85,np.hypot(x/1.25,(y+1.98)/.62))*front*(1-nose)
        low=soft(-.6,-1.7,y+.25*soft(.6,2.2,x))*soft(-.6,.9,z_+1.2*soft(-1,-2.5,y))*soft(-4.3,-3.75,y+.35*(3.3-z_).clip(0,3)*.0); jaw=low*(1-mouth)*(1-nose)*(1-eyes)
        s.parts=dict(eyes=eyes,nose=nose,mouth=mouth,jaw=jaw); s.parts['head']=(1-eyes-nose-mouth-jaw).clip(0,1); s.open=(np.hypot((x-1.0)/.50,(y-.03)/.24)<1)&(z_>2)
    def head(s,k):
        if k not in s.heads:
            if k==BASE: h=dict(X=s.V,nor=s.A['n'],C=s.A['C'],S=s.A['S'],meta=s.A['meta'])
            else: w=np.load(f'w-{k}.npz'); h=dict(X=w['q'][s.first],nor=w['nor'],C=cv2.imread(f'w-{k}.c.png'),S=cv2.imread(f'w-{k}.n.png'),meta=load(k)['meta'])
            h['N']=normals(h['X'],s.ok); a=s.V; skin=(abs(a[:,0])<1.9)&(a[:,2]>2)&(((a[:,1]>1.1)&(a[:,1]<1.7))|((a[:,1]<-.75)&(a[:,1]>-1.3)&(abs(a[:,0])>.95))); m=skin[s.T].all(1)[s.ti]; h['tone']=np.median(lin(h['C'][s.on][m].astype(float)),0); s.heads[k]=h
        return s.heads[k]
    def mix(s,key,name,skin,**of):
        H={r:s.head(of.get(r,of['head'])) for r in s.parts}; hd=H['head']; S=sum(s.parts.values()); W={r:v/S for r,v in s.parts.items()}
        # the shape: every part keeps its own form, and what doesn't meet between them is spread out evenly (the eyes stay in place)
        g=sum(((W[r][s.E[:,0]]+W[r][s.E[:,1]])/2)[:,None]*(s.G@H[r]['X']) for r in W); hold=np.where(s.open,2.,0)+np.where(s.V[:,1]<-4.2,.5,0)+1e-6; aim=np.where(s.open[:,None],H['eyes']['X'],hd['X']); A=(s.G.T@s.D@s.G+diags(hold)).tocsc(); X=splu(A).solve(s.G.T@(s.D@g)+hold[:,None]*aim); N=normals(X,s.ok)
        nor=N[s.w]+sum(W[r][s.w][:,None]*(H[r]['nor']-H[r]['N'][s.w]) for r in W); nor/=np.linalg.norm(nor,axis=1,keepdims=True)+1e-9
        # the colours: each part in the skin of the whole; the eyes themselves as they are
        at=lambda v:(v[s.T[s.ti]]*s.ba).sum(1)[:,None]; tone=s.head(skin)['tone'] if isinstance(skin,str) else np.exp(sum(np.log(s.head(k)['tone']) for k in skin)/len(skin)); eye=at(cv2_soft(s,s.open)); col=0; slo=0
        for r in W: h=H[r]; by=tone/h['tone']; f=at(W[r]); c=lin(h['C'][s.on].astype(np.float32)); col=col+f*(c*(by*(1-eye)+eye)); slo=slo+f*h['S'][s.on]
        C=np.zeros_like(hd['C']); Sl=hd['S'].copy(); C[s.on]=(255*col.clip(0,1)**(1/2.2)).round(); Sl[s.on]=slo.round().clip(0,255); from scipy.ndimage import distance_transform_edt as far; j=far(~s.on,return_distances=False,return_indices=True); C=C[j[0],j[1]]; Sl=Sl[j[0],j[1]]
        # what the scene maker has to know about her
        q=X[s.w]; t=cKDTree(s.V); go=lambda p: X[t.query(p,k=6)[1]].mean(0); m=json.loads(json.dumps(s.A['meta'])); am=m['at']; mc=go([m['corner'][0],m['corner'][1],3.4]); lips=go(am['lips']); lob=go(am['lobe']); chin=go(am['chin']); em=H['eyes']['meta']; from pack import Pack
        m['corner']=[round(float(mc[0]),3),round(float(mc[1]),3)]; am['lips'][1]=round(float(lips[1]),3); am['chin'][1]=round(float(chin[1]),3); am['lobe']=[round(float(v),3) for v in lob]; m['low']=round(float(X[:,1].min())+.0,3); m['iris'],m['eyes']=em['iris'],em['eyes']; m['size']=round((hd['meta']['size']+H['jaw']['meta']['size'])/2,3); h_=(255*tone.clip(0,1)**(1/2.2)); sk=lambda k:np.array([int(s.head(k)['meta']['skin'][i:i+2],16) for i in(1,3,5)],float); names=[skin] if isinstance(skin,str) else skin; g_=np.exp(sum(np.log(sk(k)) for k in names)/len(names)); m['skin']='#%02x%02x%02x'%tuple(int(round(v)) for v in g_)
        write(key,name,m,q,nor,s.A['uv'],s.A['I'],s.A['dark'].astype(float),C,Sl); print(key,m['corner'],m['size'],m['skin'])
def cv2_soft(s,on):
    v=on*1.; n=len(v); G=coo_matrix((np.ones(2*len(s.E)),(np.r_[s.E[:,0],s.E[:,1]],np.r_[s.E[:,1],s.E[:,0]])),shape=(n,n)).tocsr(); d=np.asarray(G.sum(1)).ravel(); 
    for _ in range(3): v=(G@v)/d
    return v
if __name__=='__main__':
    c,m,a='woman-27-white-1','woman-28-east-asian-1','woman-30-black-1'; s=Shared()
    s.mix('mix-1','Mina\'s eyes on Clara',c,head=c,nose=c,mouth=c,jaw=c,eyes=m)
    s.mix('mix-2','Clara\'s eyes, Mina\'s nose, mouth and jaw',(c,m),head=c,eyes=c,nose=m,mouth=m,jaw=m)
    s.mix('mix-3','Amara\'s eyes and mouth, Mina\'s nose and jaw',(a,m),head=m,eyes=a,nose=m,mouth=a,jaw=m)
