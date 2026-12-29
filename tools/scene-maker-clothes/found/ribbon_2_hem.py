"""The hem of the top and the edge of the waistband, where the model was welded to a body: the outer side is kept, its edge drawn smooth, and a turn-up of the same cloth put behind it"""
from pv import *; from scipy.sparse.csgraph import connected_components as cc
z=np.load('parts.npz'); out=dict(z)
def rim(P,T,n=60):
    e=np.sort(np.r_[T[:,:2],T[:,1:],T[:,[2,0]]],1); u,k=np.unique(e,axis=0,return_counts=True); u=u[k==1]; A=sp.coo_matrix((np.ones(len(u)),(u[:,0],u[:,1])),(len(P),)*2).tocsr(); A=A+A.T; d=np.asarray(A.sum(1)).ravel(); i=d>0; P=P.copy()
    for _ in range(n): P[i]=.5*P[i]+.5*((A@P)[i]/d[i][:,None])
    # what lies next to the edge goes along a little, or its triangles are squeezed
    return P
def big(P,T,m):
    f=T[m]; e=np.r_[f[:,:2],f[:,1:]]; l=cc(sp.coo_matrix((np.ones(len(e)),(e[:,0],e[:,1])),(len(P),)*2),False)[1]; k=l[T[:,0]]; b=np.bincount(k[m]).argmax(); return m&(k==b)
def hemmed(P,T,UV,near,deep,up,thick=.0045):
    """near: which faces lie in the zone where only the outer side stays (by their middles); deep: which of those get a turn-up"""
    c=P[T].mean(1); n=fnorm(P,T); q=P[np.unique(T[near(c)])]; mid=[(q[:,0].min()+q[:,0].max())/2,0,(q[:,2].min()+q[:,2].max())/2]; r=(c-mid)*[1,0,1]; r/=np.linalg.norm(r,axis=1,keepdims=True); A=sp.coo_matrix((np.ones(T.size),(T.ravel(),np.repeat(np.arange(len(T)),3))),(len(P),len(T))).tocsr(); dg=np.maximum(np.asarray(A.sum(1)).ravel(),1); x=((n*r).sum(1)>-.05)*1.
    for _ in range(5): x=((A@x)/dg)[T].mean(1)
    keep=~near(c)|(x>.5); keep=big(P,T,keep); T,UV=T[keep],UV[keep]; P,T,UV=trim(P,T,UV,mid,up);  c=P[T].mean(1); N=vnorm(P,T); d=deep(c)&((fnorm(P,T)*((c-mid)*[1,0,1])).sum(1)>0); T2=T[d]; u=np.unique(T2); mp=np.full(len(P),-1); mp[u]=np.arange(len(u))+len(P); In=P[u]-N[u]*thick
    e=np.r_[T[:,:2],T[:,1:],T[:,[2,0]]]; s=np.sort(e,1); _,i,k=np.unique(s,axis=0,return_index=True,return_counts=True); b=e[i[k==1]]; own=np.r_[np.arange(len(T))]*1; tri=np.r_[own,own,own][i[k==1]]; ok=(mp[b]>=0).all(1)&d[tri]; b,tri=b[ok],tri[ok]
    corner=lambda t,v:UV[t,np.argmax(T[t]==v[:,None],1)]; ua,ub=corner(tri,b[:,0]),corner(tri,b[:,1]); a_,b_=b.T
    Tn=np.r_[T,mp[T2][:,::-1],np.c_[b_,a_,mp[a_]],np.c_[b_,mp[a_],mp[b_]]]; Un=np.concatenate([UV,UV[d][:,::-1],np.stack([ub,ua,ua],1),np.stack([ub,ua,ub],1)]); return np.r_[P,In],Tn,Un
def edge(P,T):
    e=np.sort(np.r_[T[:,:2],T[:,1:],T[:,[2,0]]],1); u,k=np.unique(e,axis=0,return_counts=True); return u[k==1]
def trim(P,T,UV,mid,up):
    '''cut along one smooth line round the body, a hair inside the torn edge (up: which way is inside), and lay the new edge exactly on it'''
    from scipy.ndimage import maximum_filter1d, gaussian_filter1d
    P,T,_=compact_(P,T); u=edge(P,T); l=cc(sp.coo_matrix((np.ones(len(u)),(u[:,0],u[:,1])),(len(P),)*2),False)[1]; b=np.unique(u); print('loops',np.sort(np.bincount(l[b]))[-4:]); b=b[l[b]==np.bincount(l[b]).argmax()]
    M=360; w=lambda q:(np.arctan2(q[:,0]-mid[0],q[:,2]-mid[2])/(2*np.pi)%1)*M; h=np.full(M,-9.); np.maximum.at(h,w(P[b]).astype(int)%M,P[b][:,1]*up); g=h>-9; h=np.interp(np.arange(M),np.where(g)[0],h[g],period=M); h=gaussian_filter1d(maximum_filter1d(h,7,mode='wrap'),4,mode='wrap')+.002
    line=lambda q:np.interp(w(q),np.arange(M)+.5,h,period=M); f=P[:,1]*up-line(P); far=f<-.08; f[far]=1; f[np.abs(f)<1e-6]=1e-6
    P,T,UV=slice_(P,T,UV,f); keep=big(P,T,np.ones(len(T),bool)); T,UV=T[keep],UV[keep]; P,T,_=compact_(P,T); print('left',np.sort(np.bincount(cc(sp.coo_matrix((np.ones(len(edge(P,T))),edge(P,T).T),(len(P),)*2),False)[1]))[-4:]); return P,T,UV
def slice_(P,T,UV,f):
    """what lies on the good side of f = 0, the triangles across it cut exactly along it"""
    k=(f[T]>0).sum(1); outT,outU,new,at=[T[k==3]],[UV[k==3]],[],{}
    def cut(a,b):
        q=(min(a,b),max(a,b))
        if q not in at: t=f[a]/(f[a]-f[b]); at[q]=len(P)+len(new); new.append(P[a]+(P[b]-P[a])*t)
        return at[q]
    tt,uu=[],[]
    for i in np.where((k==1)|(k==2))[0]:
        t,u=T[i],UV[i]; poly=[]
        for j in range(3):
            a,b=t[j],t[(j+1)%3]; ua,ub=u[j],u[(j+1)%3]
            if f[a]>0: poly.append((a,ua))
            if (f[a]>0)!=(f[b]>0): r=f[a]/(f[a]-f[b]); poly.append((cut(a,b),ua+(ub-ua)*r))
        for j in range(1,len(poly)-1): tt.append([poly[0][0],poly[j][0],poly[j+1][0]]); uu.append([poly[0][1],poly[j][1],poly[j+1][1]])
    return np.r_[P,np.array(new).reshape(-1,3)],np.r_[outT[0],np.array(tt,int).reshape(-1,3)],np.r_[outU[0],np.array(uu).reshape(-1,3,2)]
def compact_(P,T): u,i=np.unique(T,return_inverse=True); return P[u],i.reshape(-1,3),u
for n,near,deep in(('top',lambda c:c[:,1]<.05,lambda c:c[:,1]<.06),('skirt',lambda c:c[:,1]>-.17,lambda c:c[:,1]>-.15)):
    P,T,U=hemmed(z[n+'_P'],z[n+'_T'],z[n+'_UV'],near,deep,1 if n=='top' else -1); out[n+'_P'],out[n+'_T'],out[n+'_UV']=P,T,U; print(n,len(T),P.min(0).round(3),P.max(0).round(3))
np.savez('hem.npz',**out); z=out
write('p.glb',[hi(z['top_P']+[0,.12,0],z['top_T'],z['top_UV']),hi(z['skirt_P']-[0,.12,0],z['skirt_T'],z['skirt_UV'])],[open('small.jpg','rb').read()])
