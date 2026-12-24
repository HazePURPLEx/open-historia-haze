"""Shapes of clothes on each body, and where they are cut."""
from garment import *
_soft={}
def bust_at(who,V):
    """the middle of the bust on each side, on the body as it is"""
    if NEW:
        return list(np.load(CN+f'skin_{who}.npz')['bust'])
    from smooth import breast_centres; return [np.mean([V[i] for i in c],axis=0) for c in breast_centres()]
def soften_bust(who,V):
    """cloth spans the bust in one round shape: the field it lies on is evened out there"""
    if who not in _soft:
        a=fld(who)['all']
        if who=='her':
            g=ndi.gaussian_filter(a,(.012 if NEW else .017)/H); ax=axes(); w=np.zeros_like(a); B=skin_faces(who)[0][np.unique(skin_faces(who)[1])]
            for p in bust_at(who,V):
                d=((ax[0][:,None,None]-p[0])**2+(ax[1][None,:,None]-p[1])**2+(ax[2][None,None,:]-p[2]+.02)**2)**.5; w=np.maximum(w,np.clip((.10-d)/.05,0,1).astype(np.float32))
                near=B[np.linalg.norm(B-p,axis=1)<.055]; off=float(sample(g,near).max())
            # evened out, but always outside the body itself
            g=np.minimum(a,g-off-.0008); print('bust eased by %.1f mm'%(off*1000))
            w=w*w*(3-2*w); a[...]=a*(1-w)+g*w
        _soft[who]=a
    return _soft[who]
class Fit:
    def __init__(s,who):
        s.who=who; s.V=default_body(who); s.f={'all':soften_bust(who,s.V)}; s.j={b:bone_ht(s.V,b) for b in BONES}; j=lambda b:s.j[b][0]
        s.arm={k:np.array([j('upperarm01.'+k),j('lowerarm01.'+k),j('wrist.'+k)]) for k in 'LR'}
        s.leg={k:np.array([j('upperleg01.'+k),j('lowerleg01.'+k),j('foot.'+k)]) for k in 'LR'}
        s.hipy=j('upperleg01.L')[1]; s.shy=j('upperarm01.L')[1]; s.neck=j('neck01'); s.waisty=j('spine04')[1]+.02; s.h=stature(s.V)/1.75
        a=axes(); s.Y=a[1][None,:,None].astype(np.float32); s.X=a[0][:,None,None].astype(np.float32); s.Z=a[2][None,None,:].astype(np.float32)
        T3=tris(F[bf]); s.crotch=min(s.V[T3[(np.abs(s.V[T3].mean(1)[:,0])<.012)&(np.abs(s.V[T3].mean(1)[:,1]-s.hipy)<.16)]][...,1].min(),s.hipy-.05)
        s._parts()
    def _parts(s):
        """the body cut into trunk, arms and legs, each a solid of its own that overlaps its neighbours"""
        f=(CN if NEW else CACHE)+f'parts_{s.who}.npz'
        if os.path.exists(f): d=np.load(f); s.f.update({k:d[k].astype(np.float32) for k in d.files}); return
        S=s.f['all']; G_=grid_points().astype(np.float32); o={}; r=(.078 if NEW else .082)*s.h if s.who=='him' else (.060 if NEW else .070)*s.h
        for k,sg in(('L',1),('R',-1)):
            m=np.where((G_[:,0]*sg>.05)&(G_[:,1]>s.hipy-.25)&(G_[:,1]<s.shy+.2))[0]; a=s.arm[k].copy(); hand=s.j['finger3-3.'+k][1]; a[0]=a[0]+np.array([sg*((.026 if s.who=='him' else .022) if NEW else .012),0,0]); d=np.full(len(m),9.,np.float32)
            for p,q in((a[0],a[1]),(a[1],a[2]),(a[2],hand)):
                ab=q-p; u=np.clip(((G_[m]-p)@ab)/(ab@ab),0,1); d=np.minimum(d,np.linalg.norm(G_[m]-p-u[:,None]*ab,axis=1))
            D=np.full(len(G_),9.,np.float32); D[m]=d; D=D.reshape(N); o['arm'+k]=np.maximum(S,D-r-.025); o['far'+k]=D
            o['leg'+k]=np.maximum(np.maximum(S,-s.X*sg),s.Y-(s.hipy+.02))
        o['torso']=np.maximum(np.maximum(S,r-np.minimum(o['farL'],o['farR'])),(s.hipy-.2)-s.Y); 
        o={k:v.astype(np.float16) for k,v in o.items() if not k.startswith('far')}; np.savez(f,**o); s.f.update({k:v.astype(np.float32) for k,v in o.items()})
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
    def arms(s): return np.minimum(s.f['armL'],s.f['armR'])
    def top(s,ease=.012,arm_ease=.010,sig=.02,slope=.25,arm_sig=.012,legs=True,blend=.03,wide=None,sleeves=True,arm_hang=None,below=None):
        g=bridge(s.torso(legs),sig,.002)
        if NEW and s.who=='her' and sleeves:   # loose cloth spans the bust from side to side and falls straight from it
            by=bust_at(s.who,s.V)[0][1]; k=np.clip((s.Y-s.waisty-.02)/.05,0,1)*np.clip((by+.09-s.Y)/.05,0,1); q=ndi.gaussian_filter(g,[.034/H,.010/H,.012/H]); g=g*(1-k)+np.minimum(g,np.maximum(q,g-.030))*k; slope=None if slope is None else min(slope,.20)
        if slope is not None:
            y0=int((s.shy-.02-LO[1])/H); h=hang(g[:,:y0],slope); g=np.concatenate([h,g[:,y0:]],1)
            g=np.minimum(g,ndi.gaussian_filter(g,.008/H)+.0005)
        # cloth lies on the shoulders and hangs free lower down
        k=np.clip((s.shy+.045*s.h-s.Y)/(.17*s.h),0,1); k=k*k*(3-2*k); e=ease(s.Y) if callable(ease) else .0045+(ease-.0045)*k; g=g-e
        if sleeves:
            a=bridge(s.arms(),arm_sig,.001); 
            if arm_hang is not None: a=hang(a,arm_hang)
            q=arm_ease if isinstance(arm_ease,tuple) else (arm_ease,arm_ease,arm_ease); w=s.arm['L']; a=a-np.interp(s.Y,[w[2][1],w[2][1]+.05*s.h,w[1][1],w[0][1]-.10*s.h,w[0][1]+.02],[q[2],q[2]*.6+q[1]*.4,q[1],q[0],.005]).astype(np.float32); g=smin(g,a,blend)
        return g
    def skirtfield(s,wy,flare=.2,ease=.008,hip=.010,sig=.045):
        """from the waist over the hips and falling wide"""
        g=bridge(s.torso(),[sig,.02,sig],.002); pad=30; g=np.pad(g,((0,0),(0,0),(pad,0)),constant_values=.09); k=np.clip((wy+.0-s.Y)/(.10*s.h),0,1); g=g-(ease+(hip-ease)*k); i=int((wy-LO[1])/H); d=g[:,:i].copy(); r=g[:,i]; far=ndi.distance_transform_edt(r>0)*H; p=np.where(r<.05,r,np.maximum(far,r))
        for y in range(i-1,-1,-1):
            fl=flare(( i-y)*H) if callable(flare) else flare; p=np.minimum(p-fl*H,np.where(g[:,y]<.08,g[:,y],9)); p=ndi.gaussian_filter(p,.8); d[:,y]=p
        return np.concatenate([d,g[:,i:]],1)
    def legsfield(s,ease=.01,sig=.012,slope=None,hip_ease=.006,blend=.025,tube=None):
        """hips and two legs: trousers"""
        f=s.f; t=np.maximum(f['torso'],s.Y-s.waisty-.1); L=[]
        for k in 'LR':
            q=bridge(f['leg'+k],sig,.001); 
            if tube is not None:  # below the calf the cloth is a plain tube round the ankle, not the shape of a foot
                a=s.leg[k]; ay=a[2][1]; cx=np.interp(s.Y,[ay,a[1][1]],[a[2][0],a[1][0]]); cz=np.interp(s.Y,[ay,a[1][1]],[a[2][2]-.004,a[1][2]]); d=np.hypot(s.X-cx,s.Z-cz)-np.interp(s.Y,[.10*s.h,.24*s.h],[tube-.012,.16]); q=np.maximum(q,d)
            if slope is not None: q=hang(q,slope)
            L.append(q-(np.interp(s.Y,[s.leg['L'][2][1],s.leg['L'][1][1],s.crotch-.06],[ease[2],ease[1],ease[0]]).astype(np.float32) if isinstance(ease,tuple) else ease))
        hp=bridge(np.minimum(t,np.minimum(f['legL'],f['legR'])),[.022,.012,.022],.001)-hip_ease
        # the seat keeps its own shape only above the crotch
        w=np.clip((s.Y-(s.crotch+.0))/.05,0,1); hp=hp+(1-w)*.2
        leg=np.minimum(L[0],L[1]); return smin(leg,hp,blend)
    def sleeve_cut(s,P,end):
        f=np.full(len(P),9.)
        for k in 'LR':
            t,d=s.along(P,s.arm[k]); a=sample(s.f['arm'+k],P); q=sample(s.f['torso'],P); m=(d<.17)&((a<q)|(t>.55))&((np.abs(P[:,0])>.33)|(P[:,1]>s.waisty+.10)); f=np.where(m&(np.sign(P[:,0])==(1 if k=='L' else -1)),np.minimum(f,(end-t)*np.linalg.norm(s.arm[k][1]-s.arm[k][0])),f)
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
def gauss(d,s): return np.exp(-(d/s)**2)
