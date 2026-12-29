"""Stockings and boots on our legs, the foot turned up as the heel needs it"""
import os,sys; _h=os.path.dirname(os.path.abspath(__file__)); sys.path[:0]=[_h,os.path.dirname(_h)]
from fitv import *; import shoes; from wglb import write
def even(A,C,H=.008,wide=2.5):
    """from A to C, but what lies near each other goes the same way: thick cloth pushed out of a body point by point is crumpled"""
    from scipy.ndimage import gaussian_filter as gauss, map_coordinates as read
    lo=A.min(0)-10*H; g=(A-lo)/H; n=np.ceil(g.max(0)).astype(int)+11; i=np.ravel_multi_index(np.round(g).astype(int).T,n); w=gauss(np.bincount(i,minlength=n.prod()).reshape(n).astype(float),wide)
    return A+np.stack([read(gauss(np.bincount(i,(C-A)[:,k],n.prod()).reshape(n),wide)/np.maximum(w,1e-9),g.T,order=1) for k in range(3)],1)
B=body('her'); V0=B.allV; A=float(sys.argv[1]) if len(sys.argv)>1 else .56; V=shoes.heeled('her',V0,A); print('drop',shoes.drop_of('her',A))
z=np.load('parts.npz'); P=z['legs_P'].copy(); T=z['legs_T']; UV=z['legs_UV']
J=lambda b:B.heads[B.BONES.index(b)]
lift=shoes.drop_of("her",A)+.012; print('lift',lift)
def mids(v,ys,w=.012,f=None): 
    r=[]
    for y in ys: s=v[(abs(v[:,1]-y)<w)&(v[:,0]>0)&(v[:,0]<.4)]; s=s[f(s)] if f else s; r.append([(s[:,0].min()+s[:,0].max())/2,(s[:,2].min()+s[:,2].max())/2])
    return np.array(r)
s=np.where(P[:,0]>0,1.,-1.); G=P*[1,1,1]; G[:,0]*=s
# how high: sole, the top of the toes, the seat of the heel, ankle, folds, cuff, knee, top. The model's own foot is short and stands on a very high heel: ours is longer and stands lower
gy=np.array([-.951,-.903,-.855,-.80,-.76,-.70,-.65,-.606,-.55,-.388,-.25,-.141]); by=np.array([-lift,-lift+.040,.004,.052,.094,.160,.222,.285,.372,.515,.64,.735]); fy=PC(gy,by); y=fy(np.clip(G[:,1],gy[0],gy[-1]))
heel=G[:,2]<-.02; low=G[heel&(G[:,1]<-.9),1].min(); y-=(fy(low)+lift)*heel*soft((-.87-G[:,1])/.05)   # (the tip of the heel on the floor with the sole)
# middles of the leg by height, above the ankle, which is slimmer than the model's
yg=np.array([-.82,-.76,-.70,-.64,-.46,-.40,-.34,-.28,-.22,-.16]); mg=mids(G,yg); yb=fy(yg); mb=mids(V,yb); mb[0]=mb[1]*.5+mb[0]*.5
cx,cz,dx,dz=PC(yg,mg[:,0]),PC(yg,mg[:,1]),PC(yg,mb[:,0]),PC(yg,mb[:,1]); g=np.clip(G[:,1],yg[0],yg[-1]); S=PC([-.82,-.72,-.62,-.55,-.16],[.82,.84,.93,.99,.99])(g); X=dx(g)+(G[:,0]-cx(g))*S; Z=dz(g)+(G[:,2]-cz(g))*S
# the foot, place by place along it: back of the heel, its tip, where the ball begins and ends, the toes
k=soft((-.795-G[:,1])/.075); ank=J('foot.L'); tip=V[(V[:,0]>.1)&(V[:,1]<.0)][:,2].max()+.036; gz=np.array([-.084,-.054,.035,.070,.1347]); bz=np.array([-.052,-.034,.092,.134,tip]); ZF=PC(gz,bz)(np.clip(G[:,2],gz[0],gz[-1])); print('foot from',bz[0],'to',tip)
along=lambda v:PC(gz,np.array(v))(np.clip(G[:,2],gz[0],gz[-1])); XF=along([.1755,.1755,.176,.175,.170])+(G[:,0]-along([.0765,.0765,.088,.0885,.095]))*along([.93,.93,.92,.87,.80])
X=X*(1-k)+XF*k; Z=Z*(1-k)+ZF*k; Q=np.c_[X*s,y,Z]; np.savez('b0.npz',P=Q,T=T)
write('b.glb',[dict(P=V,T=B.allT,C=(.8,.6,.5)),dict(P=Q,T=T,C=(.1,.2,.5))])
import time; t0=time.time(); body_=Solid((V,B.allT)); R=settle(Q,T,body_,.0028); R=together(Q,T,R); R=even(Q,R,H=.006,wide=2.)
# the sole stays flat and level
flat=np.maximum(soft((-lift+.016-Q[:,1])/.006),np.maximum(soft((-.004-Q[:,1])/.02),soft((Q[:,2]-.07)/.03)*soft((.06-Q[:,1])/.03)))[:,None]; R=R*(1-flat)+Q*flat
print('settled',round(time.time()-t0,1),'moved most',np.linalg.norm(R-Q,axis=1).max().round(3)); a_,t_=J('foot.L'),J('toe.L'); ball=a_[2]+np.sin(A)*(t_[1]-a_[1])+np.cos(A)*(t_[2]-a_[2]); print('ball',ball); np.savez('boots.npz',P=R,T=T,UV=UV,A=A,lift=lift,ball=ball)
def hi(P,Tn,UV,img=0): c=P[Tn].reshape(-1,3); n=np.cross(c[1::3]-c[0::3],c[2::3]-c[0::3]); n/=np.maximum(np.linalg.norm(n,axis=1,keepdims=True),1e-12); return dict(P=c,T=np.arange(len(c)).reshape(-1,3),N=vnorm(P,Tn)[Tn].reshape(-1,3),U=UV.reshape(-1,2),img=0)
write('b.glb',[dict(P=V,T=B.allT,C=(.8,.6,.5)),hi(R,T,UV)],[open('small.jpg','rb').read()])
