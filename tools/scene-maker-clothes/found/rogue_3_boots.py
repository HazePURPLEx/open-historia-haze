"""Stockings and boots on our legs, the foot turned up as the heel needs it"""
import os,sys; _h=os.path.dirname(os.path.abspath(__file__)); sys.path[:0]=[_h,os.path.dirname(_h)]
from fitv import *; import shoes; from wglb import write
B=body('her'); V0=B.allV; A=float(sys.argv[1]) if len(sys.argv)>1 else .66; V=shoes.heeled('her',V0,A); print('drop',shoes.drop_of('her',A))
z=np.load('parts.npz'); P=z['legs_P'].copy(); T=z['legs_T']; UV=z['legs_UV']
J=lambda b:B.heads[B.BONES.index(b)]
lift=shoes.drop_of("her",A)+.014; print('lift',lift)
def mids(v,ys,w=.012,f=None): 
    r=[]
    for y in ys: s=v[(abs(v[:,1]-y)<w)&(v[:,0]>0)&(v[:,0]<.4)]; s=s[f(s)] if f else s; r.append([(s[:,0].min()+s[:,0].max())/2,(s[:,2].min()+s[:,2].max())/2])
    return np.array(r)
s=np.where(P[:,0]>0,1.,-1.); G=P*[1,1,1]; G[:,0]*=s
# heights: sole, ankle, knee, top
gy=np.array([-.951,-.835,-.70,-.55,-.388,-.25,-.141]); by=np.array([-lift,.080,.225,.385,.515,.64,.735]); fy=PC(gy,by); y=fy(np.clip(G[:,1],gy[0],gy[-1]))
# middles of the leg by height, above the ankle
yg=np.array([-.82,-.76,-.70,-.64,-.46,-.40,-.34,-.28,-.22,-.16]); mg=mids(G,yg); yb=fy(yg); mb=mids(V,yb)
S=.99; cx,cz,dx,dz=PC(yg,mg[:,0]),PC(yg,mg[:,1]),PC(yg,mb[:,0]),PC(yg,mb[:,1]); g=np.clip(G[:,1],yg[0],yg[-1]); X=dx(g)+(G[:,0]-cx(g))*S; Z=dz(g)+(G[:,2]-cz(g))*S
# the foot: its own scale; from the ankle down
k=soft((-.80-G[:,1])/.07); ank=J('foot.L'); toe=V[(V[:,0]>.1)&(V[:,1]<.0)][:,2].max(); gt=G[(G[:,1]<-.92)][:,2].max(); g0=mids(G,[-.82])[0]; sz=(toe+.016-ank[2])/(gt-g0[1]); print('foot z scale',sz,'toe',toe)
fx=(V[(V[:,0]>.1)&(V[:,1]<.01)&(V[:,2]>.08)][:,0]); gx=G[(G[:,1]<-.93)&(G[:,2]>.02)][:,0]; mx=(fx.min()+fx.max())/2; sx=(fx.max()-fx.min()+.014)/(gx.max()-gx.min()); print('foot x scale',sx,'mid',mx,(gx.min()+gx.max())/2)
kz=soft((G[:,2]-g0[1])/.08); XF=(dx(yg[0])+(mx-dx(yg[0]))*kz)+(G[:,0]-(g0[0]+((gx.min()+gx.max())/2-g0[0])*kz))*sx; ZF=ank[2]+(G[:,2]-g0[1])*np.where(G[:,2]>g0[1],sz,.95)
X=X*(1-k)+XF*k; Z=Z*(1-k)+ZF*k; Q=np.c_[X*s,y,Z]; np.savez('b0.npz',P=Q,T=T)
write('b.glb',[dict(P=V,T=B.allT,C=(.8,.6,.5)),dict(P=Q,T=T,C=(.1,.2,.5))])
import time; t0=time.time(); body_=Solid((V,B.allT)); R=settle(Q,T,body_,.0028); R=together(Q,T,R)
# the sole stays flat and level
flat=np.maximum(soft((-lift+.016-Q[:,1])/.006),soft((.10-Q[:,1])/.05))[:,None]; R=R*(1-flat)+Q*flat
print('settled',round(time.time()-t0,1),'moved most',np.linalg.norm(R-Q,axis=1).max().round(3)); np.savez('boots.npz',P=R,T=T,UV=UV,A=A,lift=lift)
def hi(P,Tn,UV,img=0): c=P[Tn].reshape(-1,3); n=np.cross(c[1::3]-c[0::3],c[2::3]-c[0::3]); n/=np.maximum(np.linalg.norm(n,axis=1,keepdims=True),1e-12); return dict(P=c,T=np.arange(len(c)).reshape(-1,3),N=vnorm(P,Tn)[Tn].reshape(-1,3),U=UV.reshape(-1,2),img=0)
write('b.glb',[dict(P=V,T=B.allT,C=(.8,.6,.5)),hi(R,T,UV)],[open('small.jpg','rb').read()])
