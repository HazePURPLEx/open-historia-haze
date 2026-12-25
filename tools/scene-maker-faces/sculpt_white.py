"""Sculpting on top of MB-Lab's shapes, for the White faces (family.py calls `sculpt` with what a face of family_white.py says in third place). Lengths in millimetres; left and right always level.
eyes:{x,y,z,size}  the eyeball and its lids together: outwards, up, forwards, times as big
nose:{line:[(t,forwards)],width:[(t,times)],tip:(up,forwards)}  t: 0 between the eyes, 1 under the nose
face:{line:[(u,outwards)]}  the outline from the front; u: 0 the chin, 1 the eyes
low:(down,forwards)  chin and jaw, growing from under the nose down;  corner:(outwards,down,back) the jaw's corners
push:[(where,(x,y,z) from there,how far round,(outwards,up,forwards))]  one soft push; where is a mark's name, 'eye' or 'cheek'
smooth:how many times the cheeks and jaw are evened out;  cheek:how much of the dent under the cheekbone is filled, 0..1, so that the cheek is one curve down to the jaw"""
from lab import *; from scipy.interpolate import PchipInterpolator; import scipy.sparse as sp
del shape   # (MB-Lab's own, which came with lab: a sculpting file with a `shape` of its own is called another way)
MM=.001
def along(p,t): p=np.array(sorted(p),float); return PchipInterpolator(p[:,0],p[:,1])(np.clip(t,p[0,0],p[-1,0]))
def bell(d): return np.where(d<1,(1-np.clip(d,0,1)**2)**2,0)
def middle(h,V):
    """each eyeball's middle, on the left"""
    v=h.ev[h.head0[h.ev,0]>0]; return (V[v].min(0)+V[v].max(0))/2
def near_eye(V,e,a,b):
    """1 on the eye and its lids, 0 beyond b"""
    X=np.abs(V[:,0]); return ss(b,a,np.hypot((X-e[0])/1.18,(V[:,1]-e[1])*1.15))*ss(e[2]-.045,e[2]-.030,V[:,2])
def evened(h,V,w,n):
    """rounds off what is sharp, keeping the size (Taubin's two steps)"""
    if not hasattr(h,'round_'):
        F=h.F; E=np.concatenate([F[:,[i,(i+1)%4]] for i in range(4)]); E=E[E[:,0]!=E[:,1]]; N=len(V); A=sp.coo_matrix((np.ones(len(E)),(E[:,0],E[:,1])),shape=(N,N)).tocsr(); A=((A+A.T)>0).astype(float); d=np.asarray(A.sum(1)).ravel(); h.round_=sp.diags(1/np.maximum(d,1))@A; h.has_=d>0
    V=V.copy(); w=(w*h.has_)[:,None]
    for _ in range(n): V+=w*.5*(h.round_@V-V); V-=w*.52*(h.round_@V-V)
    return V
def filled(h,V,much,e,ch,co):
    """round the head, height by height: how far out the skin is, and how far out it would be without a dent between the cheekbone and the jaw"""
    from scipy.ndimage import gaussian_filter,map_coordinates
    zc=.012; X=np.abs(V[:,0]); th=np.degrees(np.arctan2(X,V[:,2]-zc)); r=np.hypot(X,V[:,2]-zc); y0,y1=ch[1]-.004,e[1]+.004; Y=np.linspace(y0,y1,41); T=np.arange(10,100,2.5); v=np.unique(h.F); v=v[(V[v,1]>y0-.003)&(V[v,1]<y1+.003)&(th[v]<101)&(th[v]>8)]
    R=np.zeros((len(T),len(Y))); i=np.clip(np.round((th[v]-T[0])/2.5).astype(int),0,len(T)-1); j=np.clip(np.round((V[v,1]-y0)/(Y[1]-Y[0])).astype(int),0,len(Y)-1); np.maximum.at(R,(i,j),r[v])
    for a in R:
        k=np.where(a>0)[0]
        if len(k)>3: a[:]=np.interp(np.arange(len(a)),k,a[k])
    R=gaussian_filter(R,(1,1)); G=np.zeros_like(R)
    for a,g in zip(R,G):   # the string pulled tight over it, eased
        hull=[]
        for p in zip(Y,a):
            while len(hull)>1 and (hull[-1][1]-hull[-2][1])*(p[0]-hull[-1][0])<=(p[1]-hull[-1][1])*(hull[-1][0]-hull[-2][0]): hull.pop()
            hull.append(p)
        hx,hy=zip(*hull); g[:]=np.interp(Y,hx,hy)-a
    G=gaussian_filter(G,(4,3)); d=map_coordinates(G,[(th-T[0])/2.5,(V[:,1]-y0)/(Y[1]-Y[0])],order=1,mode='nearest')
    lo=V[h.marks['earLowL']][1]; w=ss(16,44,th)*ss(99,80,th)*np.maximum(ss(.034,.050,V[:,2]),ss(lo-.002,lo-.014,V[:,1]))*ss(e[1]+.002,e[1]-.014,V[:,1])*ss(ch[1]+.002,ch[1]+.014,V[:,1])*ss(.001,.026,(X-co[0])+.5*np.maximum(V[:,1]-co[1]-.012,0)+.5*np.maximum(co[1]-V[:,1]-.008,0))*(r>.045); k=(d*w*much)[:,None]
    return V+k*np.c_[V[:,0],0*r,V[:,2]-zc]/np.maximum(r,1e-6)[:,None],G.max()*1000
def sculpt(h,D,q):
    V=h.head0+D; m=h.marks; L=lambda k:V[m[k]].copy()
    if q.get('smooth'):
        e=middle(h,V); X=np.abs(V[:,0]); n,c,s=L('nose'),L('cornerL'),L('sub'); w=ss(.022,.040,X)*ss(.028,.036,np.hypot((X-e[0])/1.1,V[:,1]-e[1]))*ss(.006,.026,V[:,2])*ss(e[1]+.010,e[1]-.012,V[:,1])*ss(c[0]+.004,c[0]+.014,np.hypot(X,(V[:,1]-c[1])*1.2)); V=evened(h,V,w*h.fade,q['smooth'])
    X,s=np.abs(V[:,0]),np.sign(V[:,0]); M=np.zeros_like(V); e=middle(h,V); keep=1-near_eye(V,e,.0175,.0255); y,z=V[:,1],V[:,2]; ch,su,na,ti=L('chin'),L('sub'),L('nasion'),L('nose')
    front=ss(e[2]-.05,e[2]-.03,z); u=(y-ch[1])/(e[1]-ch[1]); t=(na[1]-y)/(na[1]-su[1])
    if 'nose' in q:
        o=q['nose']; hw=along([(-.6,.007),(0,.0062),(.5,.0085),(.8,.0125),(1.1,.013)],t); lat=ss(hw*2.0,hw*.55,X)*ss(na[2]-.016,na[2]-.004,z+.0*t); ends=ss(-.75,-.2,t)*ss(1.30,1.0,t)
        if 'line' in o: M[:,2]+=along([(-.75,0),*o['line'],(1.3,0)],t)*MM*lat*ends*keep
        if 'width' in o: k=along([(-.75,1),*o['width'],(1.3,1)],t)-1; M[:,0]+=s*np.minimum(X,hw*1.5)*k*ss(hw*3.0,hw*1.2,X)*ends*keep*ss(na[2]-.016,na[2]-.004,z)
        if 'tip' in o: w=bell(np.sqrt((X/.017)**2+((y-ti[1])/.021)**2+((z-ti[2]+.004)/.022)**2)); M[:,1]+=w*o['tip'][0]*MM; M[:,2]+=w*o['tip'][1]*MM
    if 'low' in q:
        d,f=q['low']; w=ss(su[1]-.001,ch[1]+.004,y); w=w*(.45+.55*ss(.020,.085,z)); M[:,1]-=w*d*MM; M[:,2]+=ss(su[1]-.012,ch[1]+.002,y)*ss(.02,.09,z)*f*MM
    if 'face' in q: M[:,0]+=s*along([(-.6,0),*q['face'],(1.9,0)],u)*MM*ss(.012,.042,X)*np.maximum(ss(.014,.042,z),ss(L('earLowL')[1]+.004,L('earLowL')[1]-.012,y)*ss(-.004,.02,z))*keep
    if 'corner' in q:
        c=np.array([.052,ch[1]+.030,.030]); w=bell(np.sqrt(((X-c[0])/.030)**2+((y-c[1])/.032)**2+((z-c[2])/.040)**2)); a=q['corner']; M+=np.c_[s*a[0],np.full(len(s),-a[1]),np.full(len(s),-a[2])]*w[:,None]*MM
    for where,off,r,mv in q.get('push',()):
        p=e.copy() if where=='eye' else np.array([.046,e[1]-.026,e[2]-.014]) if where=='cheek' else L(where); p[0]=abs(p[0]); p=p+np.array(off)*MM; r=np.broadcast_to(np.array(r,float),3)*MM
        w=0
        for g in((1,) if p[0]<1e-4 else(1,-1)): w=w+bell(np.sqrt((((np.c_[g*X,y,z]-p)/r)**2).sum(1)))   # (a push near the middle meets the one from the other side)
        k=keep if where!='eye' else 1; M+=np.c_[s*mv[0]*ss(0,.004,X),np.full(len(s),mv[1]),np.full(len(s),mv[2])]*(np.minimum(w,1.2)*k)[:,None]*MM
    if 'brow' in q:   # inner, middle and outer end of each brow up or down; the lids stay where they are
        b=e[1]+.0215; w=ss(e[1]+.0085,b-.002,y)*ss(b+.030,b+.004,y)*front; M[:,1]+=along([(0,q['brow'][0]),(e[0]-.013,q['brow'][0]),(e[0]+.004,q['brow'][1]),(e[0]+.026,q['brow'][2]),(.07,0)],X)*MM*w
    if 'ridge' in q: b=e[1]+.017; w=bell((y-b)/.016)*ss(.056,.040,X)*front; M[:,2]+=w*q['ridge']*MM
    if 'eyes' in q:
        o=q['eyes']; w=near_eye(V,e,.0185,.036)[:,None]; c=np.c_[s*e[0],np.full(len(s),e[1]),np.full(len(s),e[2])]; M+=w*(np.c_[s*o.get('x',0),np.full(len(s),o.get('y',0)),np.full(len(s),o.get('z',0))]*MM+(V-c)*(o.get('size',1)-1))
    b=np.zeros(len(V),bool); b[np.unique(h.F)]=1; b=np.where(~b&(y<ti[1])&(z>.04)&(y>ch[1]-.03)&(X<.032))[0]; M[b]=M[b].mean(0)*[0,1,1]-[0,0,.0006]   # teeth and tongue go together, as they are
    V=V+M
    if q.get('cheek'):
        e=middle(h,V); X=np.abs(V[:,0]); n,c=L('nose'),L('cornerL')
        for _ in range(2): V,h.dent=filled(h,V,q['cheek'],e,L('chin'),c)
        w=ss(.024,.040,X)*ss(.024,.034,np.hypot((X-e[0])/1.1,V[:,1]-e[1]))*ss(.006,.026,V[:,2])*ss(e[1]+.012,e[1]-.010,V[:,1])*ss(c[0]+.006,c[0]+.016,np.hypot(X,(V[:,1]-c[1])*1.2)); V=evened(h,V,w*h.fade,30)
    return h.level(V-h.head0)
