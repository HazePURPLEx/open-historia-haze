"""Shapes of clothes on each body, and where they are cut."""
from garment import *
from hang import *
_soft={}
def bust_at(who,V):
    """the middle of the bust on each side, on the body as it is"""
    return list(body(who).bust)
def soften_bust(who,V):
    c_=CACHE+f'soft_{who}.npz'
    if who not in _soft and os.path.exists(c_): _soft[who]=np.load(c_)['a'].astype(np.float32)
    """cloth spans the bust in one round shape: the field it lies on is evened out there"""
    if who not in _soft:
        a=fld(who)['all']; m_=ndi.median_filter(a,5); a[...]=np.where((a<m_-.0022)&(np.abs(m_)<.03),m_,a); a[...]=np.minimum(a,ndi.gaussian_filter(a,.012/H)+.0006); y_=axes()[1][None,:,None]; h0=bone_ht(who,'upperleg01.L')[0][1]; k_=np.clip((y_-h0+.17)/.05,0,1)*np.clip((h0+.22-y_)/.06,0,1); a[...]=a*(1-k_)+np.minimum(a,ndi.gaussian_filter(a,[.016/H,.026/H,.016/H])+.0008)*k_   # (no ridge where the underwear ends)
        if who=='her':
            g=ndi.gaussian_filter(a,(.012 if NEW else .017)/H); ax=axes(); w=np.zeros_like(a); B=body(who).allV[np.unique(body(who).allT)]
            for p in bust_at(who,V):
                d=((ax[0][:,None,None]-p[0])**2+(ax[1][None,:,None]-p[1])**2+(ax[2][None,None,:]-p[2]+.02)**2)**.5; w=np.maximum(w,np.clip((.10-d)/.05,0,1).astype(np.float32))
                near=B[np.linalg.norm(B-p,axis=1)<.055]; off=float(sample(g,near).max())
            # evened out, but always outside the body itself
            g=np.minimum(a,g-off-.0008); print('bust eased by %.1f mm'%(off*1000))
            w=w*w*(3-2*w); a[...]=a*(1-w)+g*w
        _soft[who]=a; np.savez(c_,a=a.astype(np.float16))
    return _soft[who]
class Fit:
    def __init__(s,who):
        s.who=who; s.V=body(who).allV; s.f={'all':soften_bust(who,s.V),**{k:fld(who)[k] for k in('trunk','sleeveL','sleeveR')}}; s.j={b:bone_ht(who,b) for b in body(who).BONES}; j=lambda b:s.j[b][0]
        s.arm={k:np.array([j('upperarm01.'+k),j('lowerarm01.'+k),j('wrist.'+k)]) for k in 'LR'}
        s.leg={k:np.array([j('upperleg01.'+k),j('lowerleg01.'+k),j('foot.'+k)]) for k in 'LR'}
        s.hipy=j('upperleg01.L')[1]; s.shy=j('upperarm01.L')[1]; s.neck=j('neck01'); s.waisty=j('spine04')[1]+.02; s.hemy=s.hipy-.032; s.h=body(who).height/1.75
        a=axes(); s.Y=a[1][None,:,None].astype(np.float32); s.X=a[0][:,None,None].astype(np.float32); s.Z=a[2][None,None,:].astype(np.float32)
        U=body(who).uV; s.crotch=min(U[(np.abs(U[:,0])<.012)&(np.abs(U[:,1]-s.hipy)<.18)][:,1].min()+.003,s.hipy-.05)
        s._parts()
    def _parts(s):
        """the body cut into trunk, arms and legs, each a solid of its own that overlaps its neighbours"""
        f=CACHE+f'parts_{s.who}.npz'
        if os.path.exists(f): d=np.load(f); s.f.update({k:d[k].astype(np.float32) for k in d.files}); return
        S=s.f['all']; o={}
        for k,sg in(('L',1),('R',-1)): o['arm'+k]=np.maximum(s.f['sleeve'+k],.02-s.X*sg); o['leg'+k]=np.maximum(np.maximum(S,-s.X*sg),s.Y-(s.hipy+.02))
        # the trunk without its arms: closed over with an even curve where they were
        t=s.f['trunk']; k=np.clip((s.Y-s.shy+.22)/.05,0,1); t=t*(1-k)+np.minimum(ndi.gaussian_filter(t,.012/H),t+.004)*k; o['torso']=np.maximum(t,(s.hipy-.2)-s.Y)
        o={k:v.astype(np.float16) for k,v in o.items()}; np.savez(f,**o); s.f.update({k:v.astype(np.float32) for k,v in o.items()})
    def along(s,P,poly):
        """how far along a limb (0 first joint, 1 second, 2 third) and the distance from it"""
        best=np.full(len(P),9.); t=np.zeros(len(P)); 
        for k in(0,1):
            a,b=poly[k],poly[k+1]; ab=b-a; u=((P-a)@ab)/(ab@ab); uc=np.clip(u,-.6 if k==0 else 0,1 if k==0 else 1.4); d=np.linalg.norm(P-a-uc[:,None]*ab,axis=1); m=d<best; best[m]=d[m]; t[m]=k+uc[m]
        return t,best
    def grain(s,V,sleeves=True,legs=False):
        """which way the cloth runs: down the body, along the sleeves"""
        A=np.tile([0,1.,0],(len(V),1))
        for k,sg in(('L',1),('R',-1)):
            if sleeves:
                t,d=s.along(V,s.arm[k]); d0=s.arm[k][1]-s.arm[k][0]; d1=s.arm[k][2]-s.arm[k][1]; w=np.clip((t-.85)/.3,0,1)[:,None]; q=(d0/np.linalg.norm(d0))*(1-w)+w*(d1/np.linalg.norm(d1)); m=np.clip(((V[:,0]*sg-s.arm['L'][0][0]*.95)/.05),0,1)[:,None]*(V[:,1:2]>s.hipy); A=A*(1-m)-q*m
        return A
    def torso(s,legs=True):
        f=s.f; g=f['torso']
        if legs: g=np.minimum(g,np.minimum(f['legL'],f['legR']))
        return np.where((np.abs(s.X)>.245*s.h)&(s.Y<s.waisty+.08),np.maximum(g,.09),g)  # no hands
    def tarm(s):
        """how far down the nearer arm each place is"""
        if not hasattr(s,'_t'): G_=grid_points(); s._t=s.along(np.c_[np.abs(G_[:,0]),G_[:,1:]],s.arm['L'])[0].reshape(N).astype(np.float32)
        return s._t
    def arms(s): return np.minimum(s.f['armL'],s.f['armR'])
    def top(s,ease=.012,arm_ease=.010,sig=.02,slope=.25,rise=None,arm_sig=.012,legs=True,blend=.03,sleeves=True,high=.008,loose=True,over=None,drop=0.):
        """slope, rise: how fast cloth may draw in under the chest going down, and over the hips going up. over: what is worn beneath it (hang.worn)"""
        t0_=s.torso(legs); g=bridge(t0_,sig,.002)
        if over is not None: t0_=np.minimum(t0_,np.where(s.Y<s.waisty+.05,over,.09)); g=smin(g,both_ways(np.where(s.Y<s.waisty+.05,over,.09),s.hipy-.2,s.waisty+.12,9.,.26),.010)   # (and no ledge where a waistband ends)
        if slope is not None: g=both_ways(g,s.hipy-.14*s.h,s.shy-.13*s.h,slope,slope if rise is None else rise)
        top_=bust_at(s.who,s.V)[0][1]+.015 if s.who=='her' else s.shy-.20*s.h   # round the trunk cloth goes straight from one high place to the next: it never lies in the hollow between them. Closely cut, it does so in front only
        w=np.clip((top_+.085-s.Y)/.085,0,1); w=w*w*(3-2*w)
        if not loose: w=w*np.clip((s.Z-s.zmid(s.Y[0,:,0])[None,:,None]+.01)/.03,0,1)
        g=g*(1-w)+np.minimum(g,taut(g,s.hipy-.16*s.h,top_+.09,s.X))*w; lo=np.clip((s.shy-.06-s.Y)/.10,0,1); free=np.maximum(0,t0_-g)   # (how far it already hangs off the body)
        for sg in(.034,.024): g=g*(1-lo)+np.minimum(ndi.gaussian_filter(g,[sg/H,sg*1.2/H,sg/H]),g+.004+.8*free)*lo   # (one even curve from the chest to the hem)
        for wd in(.045,.030):   # and where that went into the body the whole curve round it moves out, not that place alone
            p=np.where(np.abs(t0_)<.010,np.maximum(0,g-t0_),0)*(lo>0); n=int(wd/H)|1; p=ndi.maximum_filter(p,n); g=g-ndi.gaussian_filter(p,wd*.5/H)
        g=g*(1-w)+np.minimum(g,taut(g,s.hipy-.16*s.h,top_+.09,s.X))*w; g=g*(1-lo)+np.minimum(ndi.gaussian_filter(g,[.014/H,.020/H,.018/H]),g+.0035)*lo
        if drop:   # loosely cut it goes over the edge under the chest in one long curve, further out than the body
            p=ndi.gaussian_filter(g,[.012/H,drop/H,.016/H]); lw=lo*np.clip((s.Y-s.hipy)/.08,0,1); g=g*(1-lw)+np.minimum(p,g+.001)*lw
            if s.who=='her': b=bust_at(s.who,s.V)[0]; dip=np.exp(-(s.X/(abs(b[0])*.55))**2)*np.exp(-((s.Y-b[1]+.01)/.050)**2)*np.clip((s.Z-.03)/.04,0,1); g=np.minimum(g+.011*dip,np.maximum(g,t0_-.002))   # (between the two high places it sinks a little, instead of lying there like a board)
        # cloth lies on the shoulders and hangs free lower down
        k=np.clip((s.shy+.045*s.h-s.Y)/(.17*s.h),0,1); k=k*k*(3-2*k); e=ease(s.Y) if callable(ease) else .0045+(ease-.0045)*k; g=g-e
        if sleeves:
            a=bridge(s.arms(),arm_sig,.001); 
            q=arm_ease if isinstance(arm_ease,tuple) else (arm_ease,arm_ease,arm_ease); w=s.arm['L']; a=a-np.interp(s.Y,[w[2][1],w[2][1]+.05*s.h,w[1][1],w[0][1]-.10*s.h,w[0][1]+.02],[q[2],q[2]*.6+q[1]*.4,q[1],q[0],.005]).astype(np.float32); kb=high+(blend-high)*np.clip((s.shy+.02-s.Y)/(.09*s.h),0,1); kb=.004+(kb-.004)*np.clip((.52-s.tarm())/.22,0,1); g=smin(g,a,kb)   # (wide in the armpit, and none where the sleeve hangs clear of the ribs)
        return g
    def hull(s,y0,sig=.012):
        """round both legs at once, as a skirt goes: at every height the tightest round shape that holds them, from the height y0 down"""
        if not hasattr(s,'_hull'):
            g=s.torso(); o=np.full_like(g,.09); i1=int((s.waisty+.05-LO[1])/H)
            for y in range(0,i1):
                m=(g[:,y]<0)&(np.abs(s.X[:,0])<.30); p=np.argwhere(m).astype(np.float32)
                if len(p)<6: continue
                k=4; h_=cv2.convexHull((p[:,::-1]*k).astype(np.int32)); im=np.zeros((g.shape[0]*k,g.shape[2]*k),np.uint8); cv2.fillConvexPoly(im,h_,1); d=ndi.distance_transform_edt(im==0)-ndi.distance_transform_edt(im==1); o[:,y]=np.clip(d[::k,::k]*H/k,-.09,.09)
            s._hull=ndi.gaussian_filter1d(o,2.5,axis=1)
        return s._hull
    def skirtfield(s,wy,flare=.2,ease=.008,hip=.010,sig=.045):
        """from the waist over the hips and falling wide"""
        g=bridge(s.torso(),[sig,.03,sig],.0015); cut=np.clip((wy-.02-s.Y)/.05,0,1); g=g*(1-cut)+np.minimum(g,s.hull(wy))*cut; pad=30; g=np.pad(g,((0,0),(0,0),(pad,0)),constant_values=.09); k=np.clip((wy+.0-s.Y)/(.10*s.h),0,1); g=g-(ease+(hip-ease)*k); i=int((wy-LO[1])/H); d=g[:,:i].copy(); r=g[:,i]; far=ndi.distance_transform_edt(r>0)*H; p=np.where(r<.05,r,np.maximum(far,r))
        for y in range(i-1,-1,-1):
            fl=flare(( i-y)*H) if callable(flare) else flare; p=np.minimum(p-fl*H,np.where(g[:,y]<.08,g[:,y],9)); p=ndi.gaussian_filter(p,.8); d[:,y]=p
        return np.concatenate([d,g[:,i:]],1)
    def legsfield(s,ease=.01,sig=.012,slope=None,hip_ease=.006,blend=.025,tube=None,leg=None,rise=.10):
        """hips and two legs: trousers. leg: how wide a leg is cut (half of it across) at the knee and at the hem: a plain straight tube from the one to the other, whatever the calf in it does"""
        f=s.f; t=np.maximum(f['torso'],s.Y-s.waisty-.1); L=[]
        for k in 'LR':
            q=bridge(f['leg'+k],sig,.001); a=s.leg[k]; ay=a[2][1]; e=(np.interp(s.Y,[s.leg['L'][2][1],s.leg['L'][1][1],s.crotch-.06],[ease[2],ease[1],ease[0]]).astype(np.float32) if isinstance(ease,tuple) else ease)
            if leg:
                ky=a[1][1]; cx=np.interp(s.Y,[ay,ky,a[0][1]],[a[2][0],a[1][0],a[0][0]]); cz=np.interp(s.Y,[ay-.05,ky,a[0][1]],[a[2][2]+.012,a[1][2]-.002,a[0][2]]); r=np.interp(s.Y,[.10,ky,s.crotch],[leg[1],leg[0],leg[0]*1.10]); d=np.hypot(s.X-cx,(s.Z-cz)*.94)
                q=np.where(s.Y<.16,np.maximum(q,.02-(.16-s.Y)*0),q)*np.clip((s.Y-.10)/.10,0,1)+.05*np.clip((.20-s.Y)/.10,0,1)   # (the foot is no part of a leg of cloth)
                q=smin(q-e,(d-r)+.05*np.clip((s.Y-ky-.04)/.30,0,1)**2,.022); q=both_ways(q,.02,s.crotch-.02,slope,rise,True); q=smin(q,ndi.gaussian_filter(q,[.010/H,.035/H,.010/H]),.004); L.append(q+1.6*np.maximum(0,s.Y-s.crotch)**2); continue   # (above the crotch the leg goes in under the seat little by little)
            if tube is not None:  # below the calf the cloth is a plain tube round the ankle, not the shape of a foot
                cx=np.interp(s.Y,[ay,a[1][1]],[a[2][0],a[1][0]]); cz=np.interp(s.Y,[ay,a[1][1]],[a[2][2]-.004,a[1][2]]); d=np.hypot(s.X-cx,s.Z-cz)-np.interp(s.Y,[.10*s.h,.24*s.h],[tube-.012,.16]); q=np.maximum(q,d)
            if slope is not None: q=hang(q,slope)
            L.append(q-e)
        hp=bridge(np.minimum(t,np.minimum(f['legL'],f['legR'])),[.022,.012,.022],.001)-hip_ease
        # the seat keeps its own shape only above the crotch
        w=np.clip((s.Y-s.crotch)/.11,0,1); hp=hp+(1-w)**3*.2   # (let go softly: where it ended at once there was a ledge round the thighs)
        leg=np.minimum(L[0],L[1]); return smin(leg,hp,blend)
    def sleeve_cut(s,P,end):
        f=np.full(len(P),9.)
        for k in 'LR':
            t,d=s.along(P,s.arm[k]); a=sample(s.f['arm'+k],P); q=sample(s.f['torso'],P); m=(d<.17)&((a<q)|((t>.55)&(a<q+.03)))&((np.abs(P[:,0])>.33)|(P[:,1]>s.waisty+.10)|((np.abs(P[:,0])>.25)&(d<.075)&(a<q-.02)))   # (not the hips of what is cut wide; but the inside of an elbow, or a rolled sleeve keeps a tongue there)
            f=np.where(m&(np.sign(P[:,0])==(1 if k=='L' else -1)),np.minimum(f,(end-t)*np.linalg.norm(s.arm[k][1]-s.arm[k][0])),f)
        return f
    def armhole(s,P,inset=.0,tilt=22,lean=0):
        """above 0 on the sleeve's side"""
        c=np.cos(np.radians(tilt)); q=np.sin(np.radians(tilt)); x=np.abs(P[:,0]); a=s.arm['L'][0]
        return (x-a[0]+inset)*c-(P[:,1]-a[1])*q
    def zmid(s,y):
        a=s.arm['L'][0]; return np.interp(y,[s.crotch,s.hipy,s.waisty,s.shy,s.shy+.08],[-.012,-.012,.0,a[2]-.006,a[2]-.012]) if s.who=='him' else np.interp(y,[s.crotch,s.hipy,s.waisty,s.shy,s.shy+.08],[-.006,-.006,.006,a[2]-.006,a[2]-.012])
    def front(s,P):
        """above 0 on the front of the garment. On a sleeve the seam runs along the arm itself, wherever that goes"""
        z=s.zmid(P[:,1])
        if NEW:
            for k,sg in(('L',1),('R',-1)):
                a=s.arm[k]; t,_=s.along(P,a); q=np.interp(t,[0,1,2,2.4],[a[0][2]-.006,a[1][2],a[2][2],a[2][2]+.4*(a[2][2]-a[1][2])]); w=np.clip(t/.25,0,1)*np.clip((P[:,0]*sg-a[0][0]*sg*.92)/.03,0,1); z=z*(1-w)+q*w
        return P[:,2]-z
    def ring(s,P,rx,rf,rb,front=.08,back=.05,vee=0.,p=2.):
        """neck opening: above 0 outside it. rx: half width on the shoulders; rf, rb: reach forward and back; front, back: how far it dips below the neck's root; vee: deeper towards the middle"""
        n=s.neck; k=s.h; y=(P[:,1]-n[1])/k; z=(P[:,2]-n[2]-.012*k)/k; x=np.abs(P[:,0])/k; fr=z>0; d=np.where(fr,front,back); d=d+np.where(fr,vee*np.clip(1-x/rx,0,1),0)
        yy=np.minimum(y,0)/d; rz=np.where(fr,rf,rb); q=(np.abs(x/rx)**p+np.abs(z/rz)**p*(1 if vee==0 else np.where(fr,.0,1))+np.abs(yy)**p)**(1/p); f=(q-1)*.07*k
        return np.minimum(f,(n[1]+.045*k)-P[:,1])
def smooth_labels(V,F_,fs):
    """splits along each line in turn, then says for every triangle on which side it is"""
    vals=[]
    for f in fs:
        r=split(V,F_,f(V)); V,F_=r[0],r[1]
    c=V[F_].mean(1); return V,F_,[f(c)>0 for f in fs]
def taut(g,y0,y1,X,wide=.30):
    """the tightest round shape at every height, from y0 to y1; .09 elsewhere"""
    o=np.full_like(g,.09); k=4
    for y in range(int((y0-LO[1])/H),int((y1-LO[1])/H)):
        p=np.argwhere((g[:,y]<0)&(np.abs(X[:,0])<wide)).astype(np.float32)
        if len(p)<6: continue
        im=np.zeros((g.shape[0]*k,g.shape[2]*k),np.uint8); cv2.fillConvexPoly(im,cv2.convexHull((p[:,::-1]*k).astype(np.int32)),1); d=cv2.distanceTransform(1-im,cv2.DIST_L2,5)-cv2.distanceTransform(im,cv2.DIST_L2,5); o[:,y]=np.clip(d[::k,::k]*H/k,-.09,.09)
    return o
def gauss(d,s): return np.exp(-(d/s)**2)
