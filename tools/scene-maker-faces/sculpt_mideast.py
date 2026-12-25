"""Shaping by hand on top of MB-Lab's shapes: shape(h, key, D) -> D, called by family.py for the faces SCULPT_HER and SCULPT_HIM of family_mideast.py name. Millimetres and degrees; left and right alike.
nose=dict(root, bridge, hump, scoop, tip=(up,out), wings=wider, thin=bridge narrower, ball=tip narrower, sub=(up,out)) · lids=dict(up, down, outer, inner) · fold=dict(deep, up, over) · deep=how deep-set (-1..1) · at=[(place, (x,y,z) from it, size or (sizes), (x,y,z) move)] · wide=[(place, y, height, how much wider)] """
from lab import *; import lab; lab_lids=lab.lids
bell=lambda q:np.exp(-q*q)
def eyeballs(h,P): return [(lambda a:((a.min(0)+a.max(0))/2,(a.max(0)-a.min(0))[:2].mean()/2))(P[h.ev[P0*sg>0]]) for P0 in[h.head0[h.ev,0]] for sg in(1,-1)]
def off_eyes(h,P,out=1.85):
    """0 on the eyeballs and the edges of their lids, 1 away from them"""
    w=np.ones(len(P)); [np.minimum(w,ss(1.16,out,np.linalg.norm((P-c)*[.92,1,1],axis=1)/r),out=w) for c,r in eyeballs(h,P)]; return w
def places(h,P):
    L={k:P[v].copy() for k,v in h.marks.items()}; f=h.face_pts; q=f[(np.abs(P[f,0])<.0012)]; b=q[(P[q,1]>L['sub'][1]-.002)&(P[q,1]<L['nasion'][1])]; L['tip']=P[b[P[b,2].argmax()]].copy(); L['tip'][0]=0
    for k in L:
        if k[-1] not in 'LR' or k=='lipL': L[k]=L[k]*[0,1,1]
    e=eyeballs(h,P)[0]; L['eye']=e[0]; L['r']=e[1]; L['jaw']=np.array([.052,L['cornerL'][1]-.006,.050]); L['cheek']=np.array([.043,L['tip'][1]+.013,L['eye'][2]+.004]); L['brow']=L['eye']+[0,.020,.012]; return L
def nose(h,P,root=0,bridge=0,hump=0,scoop=0,tip=(0,0),wings=0,thin=0,ball=0,sub=(0,0),wingup=0):
    L=places(h,P); N,T,S=L['nasion'],L['tip'],L['sub']; g=off_eyes(h,P,1.6); x,y,z=P.T; u=(N[1]-y)/(N[1]-T[1]); s=.0062+.0040*np.clip(u,0,1.1); ridge=bell(x/s)*(z>T[2]-.045)*g; O=P.copy()
    dz=root*bell((u+.02)/.26)+bridge*ss(-.25,.25,u)*ss(1.02,.62,u)+hump*bell((u-.40)/.24)-scoop*bell((u-.62)/.22); O[:,2]+=dz*ridge*1e-3
    side=lambda a,b:ss(.021,.013,np.abs(x))*a*b*g
    O[:,0]-=x*thin*side(ss(-.1,.2,u)*ss(1.0,.65,u),ss(T[2]-.034,T[2]-.022,z))
    t=bell(np.linalg.norm((P-(T-[0,0,.003]))/[.0088,.0078,.0125],axis=1))*g; O[:,1]+=t*tip[0]*1e-3; O[:,2]+=t*tip[1]*1e-3; O[:,0]-=x*ball*bell(np.linalg.norm((P-(T-[0,0,.002]))/[.010,.0072,.010],axis=1))
    w=L['wingL']; k=bell((y-w[1]-.001)/.0085)*ss(.026,.017,np.abs(x))*ss(w[2]-.012,w[2]-.003,z)*g; O[:,0]+=x*wings*k; kw=bell(np.linalg.norm((np.c_[np.abs(x),y,z]-w)/[.0060,.0080,.0095],axis=1)); O[:,1]+=kw*wingup*1e-3
    k=bell(np.linalg.norm((P-(S+[0,.002,0]))/[.0075,.0050,.0090],axis=1)); O[:,1]+=k*sub[0]*1e-3; O[:,2]+=k*sub[1]*1e-3; return O
def lids(h,P,up=0,down=0,outer=0,inner=0):
    """the edges of the lids turned about the eyeball, so that they stay on it: up and down in degrees at the middle (plus = more open), the outer and inner corners up or down"""
    O=P.copy()
    for (c,r),sg in zip(eyeballs(h,P),(1,-1)):
        q=P-c; d=np.linalg.norm(q,axis=1)/r; n=np.zeros(len(P),bool); n[h.face_pts]=1; n&=(q[:,2]>0)&(d<2.1); x=q[:,0]*sg/r; e=np.degrees(np.arctan2(q[:,1],q[:,2])); f=ss(1.95,1.10,d)*n
        mid=np.clip(1-(x/.98)**2,0,1)**.7; a=mid*(up*ss(-3,9,e)*ss(66,30,e)+0)-mid*down*ss(3,-7,e)*ss(-62,-28,e)+outer*ss(.15,.95,x)*ss(60,26,np.abs(e))+inner*ss(-.35,-.98,x)*ss(60,26,np.abs(e)); a=np.radians(a*f); ca,sa=np.cos(a),np.sin(a)
        O[:,1]=np.where(n,c[1]+q[:,1]*ca+q[:,2]*sa,O[:,1]); O[:,2]=np.where(n,c[2]+q[:,2]*ca-q[:,1]*sa,O[:,2])
    return O
def fold(h,P,deep=.7,up=17,over=.35):
    """the fold of the upper lid: a soft groove `up` degrees above the lid's edge, the skin over it a little fuller. Millimetres"""
    if not hasattr(h,'edge'): h.edge={k:h.allp[v] for k,v in h.lid_edges.items()}
    O=P.copy(); n=np.zeros(len(P),bool); n[h.face_pts]=1
    for (c,r),sg,s in zip(eyeballs(h,P),(1,-1),'LR'):
        q=P-c; d=np.linalg.norm(q,axis=1); x=q[:,0]*sg/r; e=np.degrees(np.arctan2(q[:,1],q[:,2])); u=q[h.edge['lidU'+s]]; i=np.argsort(u[:,0]*sg); top=np.interp(x,u[i,0]*sg/r,np.degrees(np.arctan2(u[i,1],u[i,2]))); a=e-top; k=ss(1.25,.55,np.abs(x-.08))*n*(q[:,2]>-.2*r)*(d<2.*r)
        O+=(q/np.maximum(d,1e-6)[:,None])*(k*(-deep*bell((a-up)/7.)+over*bell((a-up-17)/9.)))[:,None]*1e-3
    return O
def deep(h,P,v): return P+eyedepth(h,v)
def at(h,P,rows):
    g=off_eyes(h,P)
    for pl,o,size,mv in rows:
        L=places(h,P); c=L[pl]+np.array(o)*1e-3; m=np.zeros_like(P); s=np.array(size if np.ndim(size) else (size,)*3)*1e-3; mv=np.array(mv)*1e-3
        for sg in((1,-1) if abs(c[0])>1e-4 else(1,)): m+=bell(np.linalg.norm((P-c*[sg,1,1])/s,axis=1))[:,None]*mv*[sg if abs(c[0])>1e-4 else 0,1,1]
        P=P+m*g[:,None]
    return P
def wide(h,P,rows):
    """a band of the face wider or narrower, the ears and the eyes left where they are"""
    g=off_eyes(h,P)
    for pl,dy,hh,k in rows: L=places(h,P); y=L[pl][1]+dy*1e-3; P=P+np.c_[P[:,0]*k*bell((P[:,1]-y)/(hh*1e-3))*ss(.018,.045,P[:,2])*g,np.zeros((len(P),2))]
    return P
def shape(h,key,D,S=None):
    if S is None: import family_mideast as fam; S=getattr(fam,'SCULPT_'+h.who.upper()).get(key)
    if not S: return D
    if not hasattr(h,'face_pts'): h.face_pts=np.unique(h.F); h.lid_edges=lab_lids(h)
    P=h.head0+D
    for k,v in S.items(): P=dict(nose=lambda:nose(h,P,**v),fold=lambda:fold(h,P,**v),deep=lambda:deep(h,P,v),lids=lambda:lids(h,P,**v),at=lambda:at(h,P,v),wide=lambda:wide(h,P,v))[k.split('_')[0]]()
    return h.level(P-h.head0)
