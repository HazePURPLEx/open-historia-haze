"""The skirt round our waist and hips, height by height; its waistband closed on the waist. After the name, for another skirt: how high its band lies, how much of its own height it keeps, and how much longer its lower part is made"""
import os,sys; _h=os.path.dirname(os.path.abspath(__file__)); sys.path[:0]=[_h,os.path.dirname(_h)]
from pv import *; from scipy.ndimage import gaussian_filter1d as gf
B=body('her'); V=B.allV; z=np.load('parts.npz'); P,T,UV=z['skirt_P'],z['skirt_T'],z['skirt_UV']; TOP,S_,LONG=[float(v) for v in sys.argv[1:4]] or (1.080,.51,.29)
# its top edge lies higher at the sides than in front and behind: made level first, or the band could not close on her
M=180; a=np.arctan2(P[:,0]-.018,P[:,2]-.03)/(2*np.pi)%1*M; e=np.full(M,-9.); np.maximum.at(e,a.astype(int)%M,np.where(P[:,1]>-.36,P[:,1],-9)); e=gf(e,3,mode='wrap'); print('edge of the band',e.min().round(3),e.max().round(3)); P=P.copy(); P[:,1]-=(np.interp(a,np.arange(M)+.5,e,period=M)-e.mean())*soft((P[:,1]+.62)/.30); top=e.mean()
y=TOP+(P[:,1]-top)*S_-np.maximum(0,-.50-P[:,1])*LONG*soft((-.50-P[:,1])/.06)   # (the pleats longer than the model's, or she couldn't sit down in it)
hs=np.array([1.08,1.06,1.03,1.0,.97,.93,.88,.83,.78])+(TOP-1.08); bx=[];bz=[];gx=[];gz=[]
for h in hs:
    q=V[(abs(V[:,1]-h)<.006)&(abs(V[:,0])<.2)]; g=P[abs(y-h)<.006]; bx.append([q[:,0].min(),q[:,0].max()]); bz.append([q[:,2].min(),q[:,2].max()]); gx.append([g[:,0].min(),g[:,0].max()] if len(g) else [np.nan]*2); gz.append([g[:,2].min(),g[:,2].max()] if len(g) else [np.nan]*2)
bx,bz,gx,gz=map(np.array,(bx,bz,gx,gz)); half=lambda v:(v[:,1]-v[:,0])/2; mid=lambda v:(v[:,1]+v[:,0])/2
gx[0]=gx[1]*.99; gz[0]=gz[1]*.99
kx=np.maximum((half(bx)+.008)/half(gx),.40)[:5]; kz=((half(bz)+.008)/half(gz))[:5]; print('kx',kx.round(3),'kz',kz.round(3)); r=hs[::-1]
KX=PC(r,gf(np.r_[kx,.47,.47,.47,.47],.8,mode='nearest')[::-1]); KZ=PC(r,gf(np.r_[kz,.50,.49,.48,.47],.8,mode='nearest')[::-1]); GX=PC(r,mid(gx)[::-1]); GZ=PC(r,mid(gz)[::-1]); BZ=PC(r,np.r_[mid(bz)[:4],.022,.018,.018,.018,.018][::-1]); h=np.clip(y,r[0],r[-1])
Q=np.c_[(P[:,0]-GX(h))*KX(h),y,BZ(h)+(P[:,2]-GZ(h))*KZ(h)]; S=Solid((V,B.allT)); d,_,_=S.at(Q); print('before',(d.min()*1000).round(1),(d<0).sum())
def even(A,C,H=.008,wide=2.5):
    from scipy.ndimage import gaussian_filter as gauss, map_coordinates as read
    lo=A.min(0)-10*H; g=(A-lo)/H; n=np.ceil(g.max(0)).astype(int)+11; i=np.ravel_multi_index(np.round(g).astype(int).T,n); w=gauss(np.bincount(i,minlength=n.prod()).reshape(n).astype(float),wide)
    return A+np.stack([read(gauss(np.bincount(i,(C-A)[:,k],n.prod()).reshape(n),wide)/np.maximum(w,1e-9),g.T,order=1) for k in range(3)],1)
X=Q
for k in range(3): X=even(Q,settle(X,T,S,.0055,rounds=14,wide=.05),wide=[3,2.2,1.6][k])
def band(X,room=.0075):
    '''the band lies close round the waist: drawn straight in by what it stood off, one smooth amount for each direction, less and less down to the hips'''
    c=np.array([0,.045]); M=120; r=np.hypot(X[:,0]-c[0],X[:,2]-c[1]); an=np.arctan2(X[:,0]-c[0],X[:,2]-c[1])/(2*np.pi)%1*M; d,_,_=S.at(X); m=(X[:,1]>1.045); g=np.full(M,9.); np.minimum.at(g,an[m].astype(int)%M,d[m]); g=np.where(g>8,np.nan,g); i=~np.isnan(g); g=np.interp(np.arange(M),np.where(i)[0],g[i],period=M); g=gf(g,3,mode='wrap')-room; print('band in by mm',(g.min()*1000).round(1),(g.max()*1000).round(1)); k=np.interp(an,np.arange(M)+.5,g,period=M)*soft((X[:,1]-.97)/.075); X=X.copy(); X[:,0]-=(X[:,0]-c[0])/r*k; X[:,2]-=(X[:,2]-c[1])/r*k; return X
X=band(X); X=even(X,settle(X,T,S,.0055,rounds=14,wide=.05),wide=1.6)
d,_,_=S.at(X); b=X[:,1]>1.05; print('gap mm least',(d.min()*1000).round(1),'at the band 5% half 95%',(np.quantile(d[b],[.05,.5,.95])*1000).round(1),'low',X[:,1].min().round(3),'wide',np.ptp(X[:,0]).round(3)); np.savez('s2.npz',P=X,T=T,UV=UV)
