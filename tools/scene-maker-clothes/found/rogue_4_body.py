"""Corset, belt, cape with its hood, and the gloves led along our forearms"""
import os,sys; _h=os.path.dirname(os.path.abspath(__file__)); sys.path[:0]=[_h,os.path.dirname(_h)]
from fitv import *; from wglb import write; import time; t0=time.time()
B=body('her'); V=B.allV; z=np.load('parts.npz'); J=lambda b:B.heads[B.BONES.index(b)]; bodyS=Solid((V,B.allT))
def even(A,C,H=.008,wide=2.5):
    """from A to C, but what lies near each other goes the same way: thick cloth pushed out of a body point by point is crumpled"""
    from scipy.ndimage import gaussian_filter as gauss, map_coordinates as read
    lo=A.min(0)-10*H; g=(A-lo)/H; n=np.ceil(g.max(0)).astype(int)+11; i=np.ravel_multi_index(np.round(g).astype(int).T,n); w=gauss(np.bincount(i,minlength=n.prod()).reshape(n).astype(float),wide)
    return A+np.stack([read(gauss(np.bincount(i,(C-A)[:,k],n.prod()).reshape(n),wide)/np.maximum(w,1e-9),g.T,order=1) for k in range(3)],1)
def hooded(C):
    """the hood brought down close to the head, about a hand's breadth narrower all round than the model's, its back hanging down instead of standing off"""
    y=C[:,1]; k=soft((y-1.40)/.11); c=np.array([0,1.50,.028]); s=np.array([.775,.70,.70]); D=(C-c)*s+c; D[:,1]=np.where(y>1.50,D[:,1],y); D=C*(1-k)[:,None]+D*k[:,None]
    b=soft((-.02-D[:,2])/.09); h=soft((D[:,1]-1.405)/.05)*(1-soft((D[:,1]-1.50)/.20)); D[:,1]-=.020*b*h; w=soft((D[:,1]-1.375)/.03)*(1-soft((D[:,1]-1.52)/.10)); z0=-.098-.10*np.abs(D[:,0])**2; o=np.minimum(0,D[:,2]-z0); D[:,2]-=o*.68*w; return D
S=.82; at=lambda G:np.c_[G[:,0]*S,.872+S*G[:,1],G[:,2]*S]
# corset, cups, belt, briefs, pouch
G=z['body_P']; T=z['body_T']; Q=at(G); print('bust',B.bust)
bu=soft((Q[:,1]-1.13)/.07); fr=soft((Q[:,2]-.03)/.05); Q[:,1]+=.028*soft((Q[:,1]-1.16)/.10)*fr; Q[:,0]*=1+.17*bu*fr; Q[:,2]+=.030*bu*fr
np.savez('t0.npz',P=Q,T=T); m=settle(Q,T,bodyS,.003,rounds=22,wide=.035); Q=together(Q,T,m,most=.02); np.savez('t1.npz',P=Q,T=T)
# hood and cape: from the collar up it grows with our higher head
G=z['cape_P']; Tc=z['cape_T']; C=at(G); k=soft((G[:,1]-.56)/.10); s=1+.24*k; y=C[:,1]+np.maximum(0,G[:,1]-.56)*.33; C=np.c_[C[:,0]*s,y,(C[:,2]-.0)*s+.012*k]; C=C*[1.13,1,1.06]+[0,.045,.004]; np.savez('c0.npz',P=C,T=Tc); m=settle(C,Tc,bodyS,.006,rounds=24,wide=.05); A=C; C=together(C,Tc,m,most=.02); C=even(A,even(A,C)); r=np.c_[C[:,0],np.zeros(len(C)),C[:,2]+.01]; r/=np.maximum(np.linalg.norm(r,axis=1,keepdims=True),.06); C=C+(r*.009+[0,.008,0])*soft((1.47-C[:,1])/.09)[:,None]; C=hooded(C); np.savez('c1.npz',P=C,T=Tc)
# gloves along our forearm
G=z['gloves_P']; Tg=z['gloves_T']; sg=np.where(G[:,0]>0,1.,-1.); g=G*np.c_[sg,np.ones(len(G)),np.ones(len(G))]
lo,hi_=g[g[:,1]<.035].mean(0),g[g[:,1]>.25].mean(0); up=g[(g[:,1]>.22)&(g[:,1]<.25)].mean(0); wr=g[(g[:,1]>.075)&(g[:,1]<.10)].mean(0); print('glove axis',up.round(3),wr.round(3),lo.round(3))
ax=wr-up; Lg=np.linalg.norm(ax); ax/=Lg; t=(g-up)@ax; off=g-up-t[:,None]*ax
el,wj=J('lowerarm01.L'),J('wrist.L'); mid=J('lowerarm02.L'); kn=np.mean([J(f'finger{i}-1.L') for i in(2,3,4,5)],0) if 'finger2-1.L' in B.BONES else wj+(wj-mid)*.5; th=J('finger1-2.L') if 'finger1-2.L' in B.BONES else None; print([b for b in B.BONES if 'finger1' in b or 'finger3' in b][:6],kn,th)
pts=np.array([el,mid,wj,kn,kn+(kn-wj)]); st=np.r_[0,np.cumsum(np.linalg.norm(np.diff(pts,axis=0),axis=1))]; print('arm lengths',st.round(3),'glove to wrist',Lg)
fine=np.linspace(-.05,st[-1],300); line=np.stack([np.interp(fine,st,pts[:,i]) for i in range(3)],1); m=fine<0; line[m]=pts[0]+(pts[1]-pts[0])/st[1]*fine[m][:,None]
from scipy.ndimage import gaussian_filter1d as gf; line=gf(line,8,axis=0,mode='nearest'); tan=np.gradient(line,axis=0); tan/=np.linalg.norm(tan,axis=1,keepdims=True)
start=st[2]-Lg*.88; u=start+t*.88; C1=np.stack([np.interp(u,fine,line[:,i]) for i in range(3)],1); D=np.stack([np.interp(u,fine,tan[:,i]) for i in range(3)],1); D/=np.linalg.norm(D,axis=1,keepdims=True)
turn=lambda o,G_:(lambda v,c:o+np.cross(v,o)+np.cross(v,np.cross(v,o))/(1+c)[:,None])(np.cross(ax,G_),G_@ax); o=turn(off,D)
# the thumb's side of the glove to our thumb
hole=g[(g[:,1]>.02)&(g[:,1]<.09)]; tw=float(sys.argv[1]) if len(sys.argv)>1 else 0.; c,s_=np.cos(np.radians(tw)),np.sin(np.radians(tw)); k=soft((t+.0)/(Lg*.9)); an=np.radians(tw)*k; o=o*np.cos(an)[:,None]+np.cross(D,o)*np.sin(an)[:,None]
GL=C1+o*.86; GL[:,0]*=sg; np.savez('g0.npz',P=GL,T=Tg); m=settle(GL,Tg,bodyS,.0025,rounds=20); GL=together(GL,Tg,m); np.savez('g1.npz',P=GL,T=Tg)
q=z
def hi(P,Tn,UV): 
    return dict(P=P[Tn].reshape(-1,3),T=np.arange(Tn.size).reshape(-1,3),N=vnorm(P,Tn)[Tn].reshape(-1,3),U=UV.reshape(-1,2),img=0)
write('t.glb',[dict(P=V,T=B.allT,C=(.10,.11,.13)),hi(Q,T,z['body_UV']),hi(GL,Tg,z['gloves_UV'])],[open('small.jpg','rb').read()]); write('c.glb',[dict(P=V,T=B.allT,C=(.10,.11,.13)),hi(C,Tc,z['cape_UV'])],[open('small.jpg','rb').read()]); print(round(time.time()-t0,1))
