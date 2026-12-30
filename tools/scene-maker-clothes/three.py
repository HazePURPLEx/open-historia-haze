"""The long coats of the three women who each have one of their own (page/cast.js): python3 three.py her.uniform her.chaincoat her.mantle. All are shut to a high collar and open below the hip as the long coat is.
What is sewn on is in the third colour (colours.over3; left out: gold, silver, gold). The collar, the middle of the front and the cuffs or sleeves are in the second (colours.over2)."""
from clothes import *
def in_front(C,xy):
    """places on the front of the cloth, from how far across and how high"""
    m=C.N[:,2]>.15; X=C.X[m]; d,i=cKDTree(X[:,:2]).query(np.asarray(xy,float),k=6); w=1/(d+.002); w/=w.sum(1,keepdims=True); return np.c_[np.asarray(xy,float),(X[i,2]*w).sum(1)]
def across(a,b,n=16): t=np.linspace(0,1,n)[:,None]; return np.asarray(a,float)*(1-t)+np.asarray(b,float)*t
def round_arm(s,C,q,t,n=44):
    """a ring round her sleeve, t of the way from the elbow to the wrist"""
    a=s.arm[q]; e=a[2]-a[1]; e=e/np.linalg.norm(e); c=a[1]+(a[2]-a[1])*t; u=np.cross(e,[0,0,1.]); u/=np.linalg.norm(u); v=np.cross(e,u); th=np.linspace(0,2*np.pi,n+1); return C.on(c+(np.cos(th)[:,None]*u+np.sin(th)[:,None]*v)*.042)[0]
def throat(s,C):
    """how high the front reaches, where the collar begins"""
    P,_=C.edge(high_edge(s,s.shy-.05*s.h)); return float(P[P[:,2]>np.quantile(P[:,2],.85),1].min())-.004
def hung(C,a,b,sag,r=.0022,n=97,part=2):
    """a chain from a to b on her front: links as one beaded cord, lying on the cloth"""
    t=np.linspace(0,1,n); P=in_front(C,np.c_[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t-sag*4*t*(1-t)]); S,N_=C.on(P); N_=smoothly(N_,6); N_/=np.linalg.norm(N_,axis=1,keepdims=True); T=np.gradient(S,axis=0); T/=np.linalg.norm(T,axis=1,keepdims=True); B=np.cross(T,N_); k=6; th=np.linspace(0,2*np.pi,k,endpoint=False); bead=r*(1+.34*np.cos(np.arange(n)*np.pi/2))[:,None]
    V=np.stack([S+N_*(.0024+bead*(1+np.sin(q)))+B*(bead*np.cos(q)) for q in th],1).reshape(-1,3); O=np.stack([N_*np.sin(q)+B*np.cos(q) for q in th],1).reshape(-1,3); p=piece(V,grid_faces(n,k,True),O,None,part); p['stiff']=False; return p
def lifted(C,P,rows,cols,part,up=.0016,closed=False):
    """a second cloth laid on the first: places P (rows x cols, in order), a little over it, its rim going down into it"""
    S,N_=C.on(P); N_=calm_grid(N_,rows,cols,closed); e=np.zeros((rows,cols),bool); e[0]=e[-1]=True
    if not closed: e[:,0]=e[:,-1]=True
    V=S+N_*np.where(e.ravel(),-.0010,up)[:,None]; o=piece(V,grid_faces(rows,cols,closed),N_,None,part); o['stiff']=False; return o
def calm_grid(N_,r,c,closed):
    G=N_.reshape(r,c,3); G=ndi.gaussian_filter1d(ndi.gaussian_filter1d(G,1.,axis=0,mode='nearest'),1.,axis=1,mode='wrap' if closed else 'nearest'); return (G/np.linalg.norm(G,axis=2,keepdims=True)).reshape(-1,3)
def middle(C,side,y0,y1,rows=56,cols=15):
    """the middle of her front, as wide to each side as side(y)"""
    y=np.linspace(y0,y1,rows); u=np.linspace(-1,1,cols); return lifted(C,in_front(C,np.c_[(side(y)[:,None]*u).ravel(),np.repeat(y,cols)]),rows,cols,1)
def lower_sleeve(s,C,q,t0,t1=1.0,rows=26,cols=26):
    a=s.arm[q]; t=np.linspace(t0,t1,rows); return lifted(C,np.concatenate([round_arm(s,C,q,k,cols)[:-1] for k in t]),rows,cols,1,up=.0018,closed=True)
def collar_of(s,C,high,part=1,edge=.0062):
    P,_=C.edge(high_edge(s,s.shy-.05*s.h)); P=smoothly(P,10,True); i=np.argmin(P[:,2]); P=np.roll(P,-i,0); P,_=even_path(np.r_[P,P[:1]],73); P=P[:-1]; P=smoothly(P,6,True); d=np.abs(np.arctan2(P[:,0],P[:,2]-P[:,2].mean())); hi=high*(1-.10*np.exp(-(d/.30)**2)); lean=.10
    o=[standing(P,hi,lean=lean,part=part,closed=True,flare=.0,free=True,neck=True)]; c=P.mean(0); O=P-c; O[:,1]=0; O/=np.linalg.norm(O,axis=1,keepdims=True); top=P+np.array([0,1.,.10])*(hi*.93)[:,None]+O*(.0036+.0012-lean*hi*.93)[:,None]; ring=np.r_[top,top[:1]]; Nn=np.r_[O,O[:1]]; b=strip(ring,Nn,edge,.0016,part=2); f=np.cross(b['V'][b['F'][:,1]]-b['V'][b['F'][:,0]],b['V'][b['F'][:,2]]-b['V'][b['F'][:,0]])
    if (f*np.tile(Nn,(4,1))[b['F'][:,0]]).sum()<0: b['F']=b['F'][:,::-1]
    b.update(stiff=False,free=True,neck=True); return o+[b]
def long_coat(key,trim,flare=.17,ease=.0165,meta=None,low=.115,shut=.155,open_=None,laps=0.):
    """laps: how far to her left the edge of the left front lies, that laps over the right one; the slit is straight under that, and narrow (`slitShut`, layers.js, lays one side over the other). open_: one that stands open instead, wider and wider"""
    who='her'; s=fit(who); h=s.h; yl=s.waisty-shut*h; yh=s.leg['L'][1][1]-low*h; xl=laps*h
    half=lambda y:np.where(y<yl,.0030+.0035*np.clip((yl-y)/.09,0,1) if open_ is None else open_*h*np.clip((yl-y)/(yl-yh),0,1)-.001,-.02)
    def sew(s,w):
        w.seams(.0007,.0018); d,a=hem_line(w,s,yh+.05); w.h+=(1-sm(.035,.037,d))*.0005; d,a=cuffs(w,s); w.h+=(1-sm(.075,.077,d))*.0010; w.sh-=ridge(d,.077,.0016)*.14
        fr=np.isin(w.lab,(1,7)); ln=(w.y>yl-.02)&fr; w.h-=np.where(ln,ridge(w.x,.046*h/1.7*1.7,.0018)*.0016,0); w.sh-=np.where(ln,ridge(w.x,.046*h/1.7*1.7,.0020)*.18,0); bk=np.isin(w.lab,(0,6)); w.h-=np.where(bk,ridge(w.x,0,.0018)*.0009,0); w.sh-=np.where(bk,ridge(w.x,0,.0016)*.10,0)
        dart=.088*h; m=(fr|bk)&(w.y<s.shy-.15*h)&(w.y>s.hipy-.03); w.h-=np.where(m,ridge(np.abs(w.x),dart,.0018)*.0009,0); w.sh-=np.where(m,ridge(np.abs(w.x),dart,.0016)*.09,0); w.sh-=.010*np.abs(w.noise(.03,1)); return w.done()
    return over(who,key,ease,(.009,.014,.0135),lambda s,P:yh,half,dict(rx=.060,rf=.066,rb=.058,front=.016,back=.006),sew,lambda s,X,F_:trim(s,Cloth(X,F_),h,yl,yh),fabric='wool',slope=.62,field=lambda s,g:fall(s,g,s.hipy+.045,flare,**({} if open_ else dict(ahead=.25,hem=yh))),open_at=lambda y:xl,follows=dict(split=yl,split_at=xl),dense=(lambda P:(P[:,2]>-.02)&(P[:,1]<yl+.13)&(np.abs(P[:,0])<.24),.012),meta=dict(long=1,split=1,laps=round(xl,4),slit=round(yl-.019,4),**(meta or {})),target=14000,size=1024,detail=.7,ex=lambda s,V:crease(s,V,.0018,.0020,.0012)+.010*flutes(np.arctan2(V[:,0],V[:,2]-s.zmid(np.array([s.hipy]))[0]),np.clip((s.hipy+.05-V[:,1])/(s.hipy+.05-yh),0,1),7,21)*(np.abs(V[:,0])>.03)*(sleeve_t(s,V)<=0),rise=.75,cover2=None)
def uniform(who='her'):
    def trim(s,C,h,yl,yh):
        o=collar_of(s,C,.046); yn=throat(s,C); x0=.046*h; w=s.waisty
        o.append(line(C,in_front(C,np.c_[np.full(40,x0),np.linspace(yn,yl+.012,40)]),.0055,n=60))                # down the front, where it is shut
        for y in(s.shy-.105*h,w+.012*h):                                                                                 # two pairs of bars: over the chest and at the waist
            for a,b in((-.036,-.112),(.060,.128)): o.append(line(C,in_front(C,across((a*h,y),(b*h,y-.004*h))),.0105,n=14))
        for q in(1,-1):
            o.append(line(C,in_front(C,across((q*.090*h,s.hipy+.062*h),(q*.150*h,s.hipy+.024*h))),.0060,n=16))          # the pockets
            a=np.array([q*.066*h,s.shy+.030*h,s.zmid(np.array([s.shy]))[0]+.004]); b=np.array([q*.122*h,s.shy+.004*h,a[2]]); o.append(line(C,across(a,b,14),.0085,n=14))   # the shoulders
        for q in 'LR': o.append(line(C,round_arm(s,C,q,.70),.0065,n=44))
        return o+buttons(C,[(x0+.012,w+.075*h-i*.052*h) for i in range(2)],.0075)
    return long_coat('uniform',trim,laps=.046,meta=dict(hard='#a88a4c',trim='#17171a'))
def chaincoat(who='her'):
    s=fit('her'); h=s.h; w=s.waisty; side=lambda y:np.interp(y,[w-.155*h,w-.02*h,w+.10*h,s.shy+.035*h],[.064*h,.046*h,.068*h,.036*h])
    def trim(s,C,h,yl,yh):
        o=collar_of(s,C,.043); y1=s.shy-.085*h; y2=w-.010*h; yn=throat(s,C); yy=np.linspace(yn-.003,yl+.012,40); o+=[middle(C,side,yn+.006,yl+.006)]+[lower_sleeve(s,C,q,.56) for q in 'LR']
        for q in(1,-1):
            o.append(line(C,in_front(C,np.c_[q*side(yy),yy]),.0040,n=60)); o.append(line(C,in_front(C,across((q*.082*h,s.hipy+.070*h),(q*.140*h,s.hipy+.020*h))),.0045,n=16)); o+=buttons(C,[(q*side(y1),y1),(q*side(y2),y2)],.0085)
        o+=[hung(C,(-side(y),y),(side(y),y),d) for y,d in((y1,.018),(y1,.034),(y2,.016),(y2,.030))]
        for q in 'LR': o.append(line(C,round_arm(s,C,q,.56),.0045,n=44))
        return o
    return long_coat('chaincoat',trim,laps=.064,meta=dict(hard='#a9adb3',trim='#17171a'))
def scroll(C,x0,y0,x1,y1,many,wide,side_,r=.0033):
    """embroidery: a stem in one long wave with a curl on every bend of it and a leaf between"""
    t=np.linspace(0,1,20*many); x=x0+(x1-x0)*t+wide*.22*np.sin(np.pi*many*t); y=y0+(y1-y0)*t; o=[line(C,in_front(C,np.c_[x,y]),r*.85,n=20*many,thick=.0012)]
    for i in range(many):
        k=int((i+.5)*20); g=1 if i%2==0 else -1; c=np.array([x[k],y[k]]); a=np.linspace(0,1.55*2*np.pi*.5,18); ra=wide*.40*(1-a/a[-1]*.72); m=c+np.array([g*wide*.42,-.004]); P=np.c_[m[0]-g*np.cos(a)*ra,m[1]-np.sin(a)*ra]; o.append(line(C,in_front(C,P),r*.8,n=22,thick=.0012)); e=c+np.array([-g*wide*.34,.007]); o.append(line(C,in_front(C,across(c,e,6)),r*1.35,n=8,thick=.0012))
    return o
def mantle(who='her'):
    s=fit('her'); h=s.h; w=s.waisty; side=lambda y:np.interp(y,[w-.12*h,w,s.shy-.10*h,s.shy+.035*h],[.036*h,.030*h,.036*h,.044*h])
    def trim(s,C,h,yl,yh):
        o=collar_of(s,C,.044); yn=throat(s,C); yy=np.linspace(yn-.003,yl+.012,40); o+=[middle(C,side,yn+.006,yl+.006)]+[lower_sleeve(s,C,q,.10) for q in 'LR']
        for q in(1,-1):
            o.append(line(C,in_front(C,np.c_[q*side(yy),yy]),.0034,n=60)); o+=scroll(C,q*.074*h,s.shy-.012*h,q*.052*h,s.shy-.200*h,7,.030*q,q)
        o+=[hung(C,(-.030*h,yn-.012),(.030*h,yn-.012),.046,r=.0015)]; x,y=0.,yn-.065; o+=[button(C.X,C.F,np.array([x,y,.5]),.0095,part=2,n=14)]
        for q in 'LR': o+=[line(C,round_arm(s,C,q,t),z,n=44) for t,z in((.11,.0040),(.60,.0030),(.86,.0050))]
        return o
    return long_coat('mantle',trim,flare=.24,meta=dict(hard='#b3904f',trim='#c08a86'),low=.175,shut=.12,open_=.10)
ALL.update(uniform=uniform,chaincoat=chaincoat,mantle=mantle)
if __name__=='__main__':
    for a in sys.argv[1:]:
        w,k=a.split('.'); t=time.time(); ALL[k](w); print(a,'%.0fs'%(time.time()-t),flush=True)
