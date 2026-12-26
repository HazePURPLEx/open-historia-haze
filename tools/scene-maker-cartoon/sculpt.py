import sys; sys.path.insert(0,'/home/claude/w/toon/tools/scene-maker-faces'); sys.path.insert(0,'/home/claude/w/facework')
import numpy as np, finish, family_best as FB, scipy.sparse as sp, scipy.sparse.linalg as sl
from lab import *; from scan import rounds,eye_of
h=Head('her'); P0=h.head0.copy(); 
EY=np.array([27.6,1483.4,105.7]); g=lambda q:np.exp(-q*q)
def nose(V,s=(.66,.74,.70),c=(0,1448.,118.)):
    c=np.array(c); q=V-c; d=np.linalg.norm(q/[17,26,40],axis=1); w=ss(1.25,.45,d)*(V[:,2]>90); return c+q*(1-w[:,None]*(1-np.array(s)))
def eyes(V,s=1.5,out=4.0,up=0.):
    for sg in(1,-1):
        c=EY*[sg,1,1]; q=V-c; d=np.linalg.norm(q*[1,1,.6],axis=1); w=ss(46,16,d)*ss(1.,12.,V[:,0]*sg); b=h.ev[P0[h.ev,0]*sg>0]; w[b]=1
        V=V+(w*(s-1))[:,None]*q; V[:,0]+=w*sg*out; V[:,1]+=w*up; V[:,2]-=w*0
    return V
def jaw(V):
    y=V[:,1]; hd=h.fade; k=1-.10*ss(1470,1398,y)*hd; back=ss(20,70,V[:,2]); k=1-(1-k)*(.45+.55*back); V=V.copy(); V[:,0]*=k; return V
def skull(V):
    y=V[:,1]; w=ss(1488,1540,y)*h.fade; V=V.copy(); V[:,0]*=1+.05*w; V[:,1]+=w*4; return V
def lids(V,top,bot):
    """the opening of the eye drawn anew on the bigger ball: top/bot(t) = height over the eye's middle, t 0 at the inner corner, 1 at the outer. The rows outside it follow"""
    D=np.zeros_like(V); set_=np.zeros(len(V),bool); free=np.zeros(len(V),bool); G=h.lid_edges
    for s,R_ in rounds(h,10):
        b=h.ev[P0[h.ev,0]*s>0]; q=V[b]; c=(q.min(0)+q.max(0))/2; r=np.ptp(q[:,:2],axis=0).mean()/2; up=set(h.allp[G['lidU'+('L' if s>0 else 'R')]].tolist()); X=(V[R_[:,4],0]-c[0])*s; a,e=X.min(),X.max(); A,B=INNER,OUTER
        near=(np.linalg.norm((V-c)*[1,1,.7],axis=1)<40)&(V[:,2]>c[2]-12); free|=near
        for w in R_:
            v=int(w[4]); t=((V[v,0]-c[0])*s-a)/(e-a); up_=v in up; x=A[0]+(B[0]-A[0])*t; base=A[1]+(B[1]-A[1])*t; y=base+(top(t) if up_ else -bot(t)); rr=r+.7
            z=np.sqrt(max(rr*rr-x*x-y*y,(.35*rr)**2)); p=c+np.array([x*s,y,z]); sgn=1 if up_ else -1; f=np.sin(np.pi*np.clip(t,.02,.98))**.6
            if set_[v]: continue
            D[v]=p-V[v]; set_[v]=1
            for j in range(4):   # behind the edge, into the socket
                if not set_[w[j]]: q_=V[w[j]]-V[v]; D[w[j]]=p+q_*[1,1,1]-V[w[j]]; set_[w[j]]=1
            # outside it: the plate of the lid, its crease, the skin over it
            for j,(dy,dz) in enumerate(((1.0,1.1),(3.4,1.7),(5.2,1.2),(7.6,3.2)) if up_ else ((.8,.9),(2.2,1.2)),5):
                n=int(w[j]); 
                if set_[n] or n==w[j-1]: break
                yy=y+sgn*dy*(.35+.65*f); xx=x*(1+.03*(j-4)); m=(r+dz)**2-xx*xx-yy*yy; zz=np.sqrt(max(m,(.35*r)**2)); D[n]=c+np.array([xx*s,yy,zz])-V[n]; set_[n]=1
    L=lap(); me=L[0]; A_=L[1]; f=(free&~set_)[me]; a,b=np.where(f)[0],np.where(~f)[0]; D[me[a]]=sl.splu(A_[a][:,a].tocsc()).solve(-(A_[a][:,b]@D[me[b]])); return V+D
_L=None
def lap():
    global _L
    if _L is None:
        F=h.F; me=np.unique(F); ix=np.full(len(P0),-1); ix[me]=np.arange(len(me)); E=np.concatenate([F[:,[a,(a+1)%4]] for a in range(4)]); E=E[E[:,0]!=E[:,1]]; E=ix[np.unique(np.sort(E,1),axis=0)]; n=len(me); W=sp.coo_matrix((np.ones(2*len(E)),(np.r_[E[:,0],E[:,1]],np.r_[E[:,1],E[:,0]])),shape=(n,n)).tocsr(); d=np.maximum(np.asarray(W.sum(1)).ravel(),1); Q=sp.identity(n)-sp.diags(1/d)@W; _L=(me,(Q.T@Q+1e-9*sp.identity(n)).tocsr())
    return _L
def fair(V,k,wide): return finish.faired(h,V*1e-3,k,wide)*1e3
h.lid_edges=lids_=None; import lab; h.lid_edges=lab.lids(h); h.face_pts=np.unique(h.F)
INNER,OUTER=(-18.6,-4.2),(19.4,3.4)   # the corners of the eye from the middle of the ball
def near_(p,V=None):
    V=P0*1e3 if V is None else V; q=V[h.face_pts]-np.array(p); return int(h.face_pts[(q*q).sum(1).argmin()])
CTRL=[ # a place on the head as it was modelled (the other half is the mirror) -> how far from there it goes: x out, y up, z forward
 ((0,1494,134),(0,1,-6.5)),((0,1509,135),(0,1,-5)),((0,1531,130),(0,1,.5)),((0,1548,116),(0,2,2)),
 ((33,1513,125),(1,2,-4.)),((48,1510,108),(2,2,0)),((15,1498,133),(0,3,-7)),((63,1485,71),(1,1,3)),
 ((56,1461,105),(0,1,0)),((41,1444,120),(1,2,-2.)),((58,1442,74),(-2,0,1)),((41,1421,106),(-1,0,2)),((30,1405,108),(-3,0,3)),((49,1422,47),(-4,1,3)),((47,1413,75),(-6,0,3)),((0,1396,128),(0,-5,2)),((15,1396,123),(-3.5,-4.5,2)),((0,1408,130),(0,-2,-1.)),((0,1387,97),(0,-3,4)),((0,1485,132),(0,0,-6.5)),((52,1452,96),(1.5,1,1)),
]
def solve(V,ctrl,fixed,zone):
    me,B=lap(); D=np.zeros_like(V); on=np.zeros(len(V),bool)
    for p,d in ctrl:
        for sg in((1,-1) if p[0] else (1,)): v=near_((p[0]*sg,p[1],p[2])); D[v]=P0[v]*1e3+[d[0]*sg,d[1],d[2]]-V[v]; on[v]=1
    f=(zone&~fixed&~on)[me]; a,b=np.where(f)[0],np.where(~f)[0]; D[me[a]]=sl.splu(B[a][:,a].tocsc()).solve(-(B[a][:,b]@D[me[b]])); return V+D
def part_():
    p=np.zeros(len(P0)); s=np.where(h.skin)[0]; pv=np.zeros(len(h.pos)); np.maximum.at(pv,h.hv,h.part.astype(float)); p[h.allp[s]]=pv[s]; return p
def pinch(V,x,y,z,k=.20):
    w=ss(24,7,x)*ss(1436,1441,y)*ss(1486,1462,y)*(z>108); V=V.copy(); V[:,0]*=1-k*w; V[:,2]+=1.2*g(x/6)*g((y-1452)/8)*(z>120); V[:,1]+=1.4*g(x/9)*g((y-1449)/8)*(z>120); return V
def build():
    V=P0*1e3; M=finish.Mouth(h,P0); R=P0*1e3; x,y,z=np.abs(R[:,0]),R[:,1],R[:,2]
    V=finish.mouth(h,V*1e-3,**MOUTH)*1e3
    rows=np.zeros(len(V),bool); [rows.__setitem__(r[:,:8].ravel(),1) for _,r in rounds(h,10)]
    mou=M.near&(M.u<1.12)&(np.maximum(M.tu*~M.low,M.tl*M.low)<1.35); inside=z<np.where(y<1440,96,80); ear=(x>63)&(y>1430)&(y<1512)&(z<60); tip=np.linalg.norm((np.c_[x,y,z]-[0,1447,136])/[15.5,9.5,30],axis=1)<1; back=(z<-10)|(y<1391-0*z)&(z<100)|(h.fade<.97)
    # the bigger balls first, a little further apart and further back, and the lids on them
    for sg in(1,-1): b=h.ev[P0[h.ev,0]*sg>0]; c=EY*[sg,1,1]; V[b]=c+np.array(BALL['at'])*[sg,1,1]+(V[b]-c)*BALL['s']
    U=lambda t:TOP*np.sin(np.pi*np.clip(t,0,1)**PU)**.74; B_=lambda t:BOT*np.sin(np.pi*np.clip(t,0,1)**PL)**.9
    V=nose(V,NOSE,(0,1446.,120.)); V=lids(V,U,B_)
    zone=(h.fade>.97)&(z>np.interp(y,[1390,1425],[70,-10]))&(y>1384); fixed=rows|mou|ear|tip|inside&(x<22)
    k=(zone&~fixed).astype(float); V=fair(V,k,FAIR)
    V=solve(V,CTRL,fixed|~zone,zone); V=fair(V,k,24.); m2=(zone&~rows&~tip&~ear&~(M.near&(M.u<1.05)&(np.maximum(M.tu*~M.low,M.tl*M.low)<1.02))&(z>90))*ss(36,28,np.linalg.norm((np.c_[x,y]-[0,1424])*[.8,1],axis=1)); V=fair(V,m2,18.); nk=ss(1.25,.8,np.linalg.norm((np.c_[x,y,z]-[0,1458,140])/[15,24,40],axis=1))*(z>118)*ss(1440.5,1445,y); V=fair(V,nk*(h.fade>.9),11.); V=pinch(V,x,y,z);  V=jaw(V); V=skull(V); ju=ss(1366,1384,y)*ss(1444,1430,y)*ss(96,82,z)*ss(-20,0,z)*(y<np.interp(z,[0,40,90],[1440,1428,1402])); V=fair(V,ju,26.); eb=ss(54,60,x)*ss(74,68,x)*(z>28)*(y>1432)*(y<1530)*ss(24,36,z)*(h.fade>.97); V=fair(V,eb,24.); return V,M
MOUTH=dict(wide=-1.2,up=1.4,low=1.4,bow=.45,corner=3.0,full=.5,pout=.6); BALL=dict(s=1.5,at=(3.4,-1.5,-4.)); NOSE=(.72,.80,.72); FAIR=70.; PU,PL=.9,1.1
TOP,BOT=8.7,7.5
if __name__=='__main__':
    V,M=build(); 
    # neck longer and thinner, the whole head bigger on the body
    J=h.d['joints'].reshape(-1); 
    nb=[i for i,n in enumerate(h.bones) if n.startswith('neck')]; hb=h.bones.index('head'); wn=h.W[:,nb].sum(1); wh=h.W[:,hb]
    y=V[:,1]; mid=np.interp(y,[1330,1400],[12,22]); k=ss(1318,1372,y)*np.clip(wn*1.2,0,1); V[:,0]*=1-.24*k; V[:,2]=mid+(V[:,2]-mid)*(1-.20*k)
    piv=np.array([0,1385.,30.]); HS=1.20; t=wh+wn*ss(1335,1400,y)*0; t=np.clip(wh+.0*wn,0,1); V=V+(t*(HS-1))[:,None]*(V-piv); lift=np.clip(wh+wn*ss(1325,1385,P0[:,1]*1e3),0,1); V[:,1]+=11*lift
    # arms down
    names=h.bones; W=h.W
    for sg,side in((1,'L'),(-1,'R')):
        ids=[i for i,n in enumerate(names) if n.endswith('.'+side) and any(n.startswith(a) for a in('upperarm','lowerarm','wrist','finger'))]; sh=[names.index('shoulder01.'+side)]; cl=[names.index('clavicle.'+side)]
        w=W[:,ids].sum(1)+.45*W[:,sh].sum(1); a=np.radians(-62*sg)*w; c=np.array([sg*148,1352.,18.]); q=V-c; V=np.where((w>1e-4)[:,None],c+np.c_[q[:,0]*np.cos(a)-q[:,1]*np.sin(a),q[:,0]*np.sin(a)+q[:,1]*np.cos(a),q[:,2]],V)
    F=h.F; keep=(V[F][:,:,1]>1120).all(1); F=F[keep]
    eye=[]
    for sg in(1,-1): q=V[h.ev[P0[h.ev,0]*sg>0]]; eye.append([*((q.min(0)+q.max(0))/2),np.ptp(q[:,:2],axis=0).mean()/2])
    part=np.zeros(len(P0)); s=np.where(h.skin)[0]; pv=np.zeros(len(h.pos)); np.maximum.at(pv,h.hv,h.part.astype(float)); part[h.allp[s]]=pv[s]
    lip=np.where(M.near,np.where(M.low,-np.maximum(M.tl,0),np.maximum(M.tu,0)),9.)
    R=[]; 
    for sg,r in rounds(h,10): o=np.argsort(V[r[:,4],0]*sg); r=r[o]; up=set(h.allp[h.lid_edges['lidU'+('L' if sg>0 else 'R')]].tolist()); R.append((sg,[int(v) for v in r[:,4] if int(v) in up],[int(v) for v in r[:,4] if int(v) not in up]))
    lidu=np.full(len(P0),9.); lidl=np.full(len(P0),9.); lidt=np.zeros(len(P0))
    for sg,r in rounds(h,10):
        up=set(h.allp[h.lid_edges['lidU'+('L' if sg>0 else 'R')]].tolist()); X=P0[r[:,4],0]*sg; a,b=X.min(),X.max()
        for w in r:
            A=lidu if int(w[4]) in up else lidl; O=lidl if A is lidu else lidu; t=(P0[w[4],0]*sg-a)/(b-a)
            for j in range(10): A[w[j]]=min(A[w[j]],j-4); lidt[w[j]]=t
        for w in r:   # the corners belong to both
            t=lidt[w[4]]
            if t<.04 or t>.96: lidu[w[:5]]=0; lidl[w[:5]]=0
    np.savez('head.npz',lidu=lidu,lidl=lidl,lidt=lidt,V=V,F=F,rest=P0*1e3,part=part,lip=lip,lipu=M.u,near=M.near,eye=np.array(eye),fade=h.fade,W=np.stack([wh,wn],1),upL=R[0][1] if R[0][0]>0 else R[1][1],loL=R[0][2] if R[0][0]>0 else R[1][2],upR=R[1][1] if R[1][0]<0 else R[0][1],loR=R[1][2] if R[1][0]<0 else R[0][2]); print('eye',np.round(eye,1).tolist(),len(F),V[np.unique(F)].min(0),V[np.unique(F)].max(0))
