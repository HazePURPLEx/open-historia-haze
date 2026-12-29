import os,sys; _h=os.path.dirname(os.path.abspath(__file__)); sys.path[:0]=[_h,os.path.dirname(_h)]
from fitv import *; import garment as G, shoes, cv2, xatlas, io, time
from garment import raster,grow,occlusion,quads,simplify,normals,on_faces,four,follow,covered,body_low
from pack import Pack; from PIL import Image
Image.MAX_IMAGE_PIXELS=None
def pic(p): return np.asarray(Image.open(p).convert('RGB'))
def look_at(im,uv):
    """a picture's colour at places on it, bilinear"""
    h,w=im.shape[:2]; x=np.clip(uv[:,0]*w-.5,0,w-1.001); y=np.clip(uv[:,1]*h-.5,0,h-1.001); i,j=x.astype(int),y.astype(int); u,v=(x-i)[:,None],(y-j)[:,None]; return (im[j,i]*(1-u)*(1-v)+im[j,i+1]*u*(1-v)+im[j+1,i]*(1-u)*v+im[j+1,i+1]*u*v).astype(np.float32)
def open_to(P,T,others,K=28):
    fn=fnorm(P,T); c=P[T].mean(1); R=Rays((P,T),*others); rng=np.random.default_rng(0); a=np.zeros(len(T)); h=np.where(abs(fn[:,:1])>.8,[[0,1.,0]],[[1.,0,0]]); A=np.cross(fn,h); A/=np.maximum(np.linalg.norm(A,axis=1,keepdims=True),1e-9); B=np.cross(fn,A)
    for k in range(K):
        r=np.sqrt((k+rng.random(len(T)))/K); ph=2*np.pi*(k*.618+rng.random(len(T))); a+=R.run(c+fn*1.5e-4,A*(r*np.cos(ph))[:,None]+B*(r*np.sin(ph))[:,None]+fn*np.sqrt(1-r*r)[:,None])[0]<0
    return a/K
def sees(P,N,*cloth,K=80):
    """what share of the directions out of each point isn't stopped by the cloth"""
    R=Rays(*cloth); a=np.zeros(len(P)); h=np.where(abs(N[:,:1])>.8,[[0,1.,0]],[[1.,0,0]]); A=np.cross(N,h); A/=np.maximum(np.linalg.norm(A,axis=1,keepdims=True),1e-9); B=np.cross(N,A)
    for k in range(K): r=np.sqrt((k+.5)/K)*.97; ph=2*np.pi*k*.618034; a+=R.run(P+N*.0006,A*r*np.cos(ph)+B*r*np.sin(ph)+N*np.sqrt(1-r*r))[0]<0
    return a/K
def even_mask(n,T,x,it):
    for _ in range(it): p=np.zeros(n); w=np.zeros(n); [(np.add.at(p,T[:,c],x),np.add.at(w,T[:,c],1)) for c in range(3)]; x=(p/np.maximum(w,1))[T].mean(1)
    return x
def cut(V,F,k):
    """a surface cut off clean where k (a number for every point) goes below nothing"""
    V=list(V); k=np.asarray(k); O=[]; new={}
    def at(a,b):
        q=(min(a,b),max(a,b))
        if q not in new: t=k[q[0]]/(k[q[0]]-k[q[1]]); new[q]=len(V); V.append(V[q[0]]*(1-t)+V[q[1]]*t)
        return new[q]
    for f in F:
        r=[]
        for i in range(3):
            a,b=int(f[i]),int(f[(i+1)%3])
            if k[a]>0: r.append(a)
            if (k[a]>0)!=(k[b]>0): r.append(at(a,b))
        O+=[(r[0],r[i],r[i+1]) for i in range(1,len(r)-1)]
    return compact(np.array(V),np.array(O))[:2]
def lining(who,keep,P,T,UVc,imgs):
    """our bodies have no skin where the underwear always is: a found garment that is smaller than that gets a plain lining there, in its own cloth. keep: which part of that shape (above nothing: kept). Gives points, triangles, places in the picture"""
    B=body(who); V,F=compact(B.uV,B.uT)[:2]; V,F=cut(V,F,keep(V)); s=sees(V,vnorm(V,F),(P,T),(B.V,B.T)); near=cKDTree(V[s>.02]).query(V)[0]<.04; V,F,_=compact(V,F[near[F].any(1)]); V=V+vnorm(V,F)*.0012
    for _ in range(2): e=np.sort(F[:,[[0,1],[1,2],[2,0]]].reshape(-1,2),1); u,i=np.unique(e,axis=0,return_inverse=True); m=len(V)+i.reshape(-1,3); a,b,c=F.T; x,y,z=m.T; V=np.r_[V,V[u].mean(1)]; F=np.concatenate([np.c_[a,x,z],np.c_[x,b,y],np.c_[z,y,c],np.c_[x,y,z]])   # (as fine as the cloth round it, or its edge is nibbled when both are thinned)
    c=UVc.mean(1); col=look_at(imgs[0],c); nm=look_at(imgs[2],c)/127.5-1; m=np.median(col[(col.max(1)-col.min(1))<14],0); b=np.argmin(abs(col-m).sum(1)+60*np.linalg.norm(nm[:,:2],axis=1)); return V,F,np.broadcast_to(c[b],(len(F),3,2)).copy()
def compact(P,T): u,i=np.unique(T,return_inverse=True); return P[u],i.reshape(-1,3),u
def make(who,key,P,T,UVc,imgs,slot,target,light,out,size=2048,sleeve=None,meta={},keep_in=.02,margin=.03,bare=False,flared=False,bones=None,heel=0.,hide=None,swing=.24,sink=0.,facing=False,seam=.07,under=.004,seated=None,sheet=None,folded=None,least=0.,sure=None,pinned=None,stands=None,dull=None):
    """P,T: the fitted cloth, welded, both sides of it; UVc: the original picture's places, three corners a triangle. bare: from where up (or, a function of heights, where) no underwear is seen by it; bones: its own way of saying what moves with what, (cloth, triangles) -> weights; heel: how far the foot is turned up in it; hide: skin that is never drawn in it, by where it is; swing: how much the back of a flare follows the thigh (less where the cloth is stiff); sink: how much further in the lining is put, where it came through thin cloth (or a function of the points); under: how far from what can be seen skin begins to be drawn in (more in a wide sleeve, whose arm turns in it); least: how much light is painted in at the least, where one layer of the cloth lies on another and shifts a little as she moves or her shape changes, so that no black line shows beside it; sure: where it is known which side is out, by the middles of triangles and the way they face: 1 out, 0 in, nan not known; stands: how far off her the cloth stands where the lining is kept away from its edges too (a function of places); dull: which points belong to a second, dull cloth; pinned: stiff things that hang from one place of the cloth, a bow or a buckle, as (which points, by where they are; the place): each moves as one; sheet: (points, triangles, which are the outer side) of a plainer cloth that takes its place, with P,T only for the picture; folded: where cloth is turned over on itself (a collar), 0 to 1 by where it is: both sides of the fold go with the skin straight below them there, or as her shape changes the one passed through the other; seated: the skin that isn't drawn when somebody sits in it, by where it is; seam: over how much of the cloth a sleeve goes over from the trunk to the arm; facing: which side is out goes by how far the body is straight ahead of each, not by the nearest skin, sleeves by the arm and the rest by the trunk (at the armpit the ribs' cloth is nearer to the arm than to the ribs)"""
    t0=time.time(); say=lambda *a:print('  ',*a,f'{time.time()-t0:.0f}s',flush=True); B=body(who); Bv,Bf=body_low(who); Bv=shoes.heeled(who,Bv,heel) if heel else Bv; no=(lambda y:y>1.12) if bare is True else bare
    def thin(P,T,t): r,=simplify(P,np.zeros((len(P),2)),T,normals(P,T),np.zeros(len(P),bool),[min(t,len(T))],wn=.006); return compact(P,r)
    M,F,_=thin(P,T,90000); say('middle',len(F))
    if sheet: M,F,given=sheet
    # which side is out: of two faces back to back the one further from the skin
    skin=cKDTree(Solid((Bv,Bf),step=.006).Q); c=M[F].mean(1); nf=fnorm(M,F); t,d,_,_=Rays((M,F)).run(c-nf*2e-5,-nf); ok=(t>=0)&(d<.014); ok[ok]&=(nf[t[ok]]*nf[ok]).sum(1)<-.35; far=skin.query(c,workers=-1)[0]; o=open_to(M,F,[(Bv,Bf)],16)
    x=np.where(o>.35,1.,.5); q=np.where(ok)[0]; x[q]=np.where(far[q]>far[t[q]],1.,0.); 
    if facing:
        arm=B.W[:,[i for i,b in enumerate(B.BONES) if b.startswith(('upperarm','lowerarm','wrist','finger'))]].sum(1)[B.T].mean(1)>.5; on=sleeve(c); ahead=np.ones(len(c))
        for own,skin_ in((on,arm),(~on,~arm)): hit,d_,_,_=Rays((B.V,B.T[skin_])).run(c[own]+nf[own]*2e-5,nf[own]); ahead[own]=np.where(hit>=0,d_,1.)
        m=abs(ahead[q]-ahead[t[q]])>.004; x[q[m]]=np.where(ahead[q[m]]>ahead[t[q[m]]],1.,0.)
    x[(o>.75)&~ok]=1; x=even_mask(len(M),F,x,4); out_=x>.5
    from scipy.sparse.csgraph import connected_components as cc
    def tidy(V,I,m,least):
        f=I[m]; e=np.r_[f[:,:2],f[:,1:]]; l=cc(sp.coo_matrix((np.ones(len(e)),(e[:,0],e[:,1])),(len(V),)*2),False)[1]; a=np.linalg.norm(np.cross(V[I[:,1]]-V[I[:,0]],V[I[:,2]]-V[I[:,0]]),axis=1)/2; s=np.bincount(l[f[:,0]],a[m],len(V)); w=np.where(m)[0]; m=m.copy(); m[w[s[l[f[:,0]]]<least]]=False; return m
    out_=tidy(M,F,out_,.0015); out_=~tidy(M,F,~out_,.004)
    if sure is not None: k_=sure(c,nf); out_=np.where(np.isnan(k_),out_,k_>.5)
    # the lining: a few centimetres in from each edge, and wherever the cloth stands well off her and can be looked into
    d_out=cKDTree(c[out_]).query(c,k=1)[0]; e=np.r_[F[:,:2],F[:,1:],F[:,[2,0]]]; n=len(M); A=sp.coo_matrix((np.ones(len(e)),(e[:,0],e[:,1])),(n,n)).tocsr(); A=((A+A.T)>0).astype(float).tocsr(); on=np.zeros(n); on[np.unique(F[out_])]=1; ln=np.linalg.norm(M[e[:,0]]-M[e[:,1]],axis=1).mean()
    for _ in range(int(keep_in/ln)): on=np.maximum(on,(A@on>0)*1.)
    deep=even_mask(len(M),F,((far>(stands(c) if stands else .028))&(o>.03)&~out_)*1.,6)>.5; lin=(on[F].all(1)|deep)&~out_; lin=tidy(M,F,lin,.0025) if lin.any() else lin; k2=out_|lin; side=out_[k2]; mc=c[k2]; mn_=nf[k2]; M,F=compact(M,F[k2])[:2]; say('outer',out_.sum(),'lining kept',(~side).sum(),'of',(~out_).sum())
    if sheet: M,F=sheet[:2]; c=M[F].mean(1); side=np.asarray(given,bool); mc=c; mn_=fnorm(M,F)
    V,I,_=thin(M,F,target); say('thin',len(I))
    nl=fnorm(V,I); d,j=cKDTree(mc).query(V[I].mean(1),k=8,workers=-1); w=((mn_[j]*nl[:,None]).sum(2)>.3)/(d+1e-4); outer=even_mask(len(V),I,(side[j]*w).sum(1)/np.maximum(w.sum(1),1e-9),1)>.5; outer=tidy(V,I,outer,.0015); outer=~tidy(V,I,~outer,.0015); 
    if sure is not None: k_=sure(V[I].mean(1),nl); outer=np.where(np.isnan(k_),outer,k_>.5)
    say('outer side',outer.sum())
    # a new picture layout
    at=xatlas.Atlas(); at.add_mesh(V.astype(np.float32),I.astype(np.uint32),normals(V,I).astype(np.float32)); co=xatlas.ChartOptions(); co.max_cost=12.; co.normal_deviation_weight=.8; co.straightness_weight=2.; co.max_iterations=3; po=xatlas.PackOptions(); po.resolution=size; po.padding=6; po.bilinear=True; po.create_image=False; at.generate(co,po); src,tri,uv=at[0]; src=src.astype(int); tri=tri.astype(int); say('charts',at.chart_count,'pages',at.atlas_count,'filled',round(float(at.utilization),2),'drawn points',len(src))
    # --- pictures
    NV=normals(V,I); lo,hit=raster(uv,tri,np.c_[NV[src],V[src]],size); ok=hit>=0; px=np.where(ok); nl_=lo[px][:,:3].astype(float); nl_/=np.linalg.norm(nl_,axis=1,keepdims=True); p_=lo[px][:,3:6].astype(float)
    RH=Rays((P,T)); fh=fnorm(P,T); best=np.full(len(p_),9.); bt=np.full(len(p_),-1); bw=np.zeros((len(p_),3))
    for sg in(1,-1):   # the nearest of the fine cloth that faces the same way, out along the line or in
        q=p_-nl_*sg*1e-5; far=np.zeros(len(p_)); live=np.arange(len(p_))
        for _ in range(3):
            t,d,u,v=RH.run(q[live],nl_[live]*sg); far[live]+=d; m=(t>=0)&(far[live]<.012); same=np.zeros(len(live),bool); same[m]=(fh[t[m]]*nl_[live][m]).sum(1)>.15; w=live[same]; b=far[w]<best[w]; w=w[b]; best[w]=far[w]; bt[w]=t[same][b]; bw[w]=np.stack([1-u-v,u,v],1)[same][b]
            go=m&~same; q[live[go]]=q[live[go]]+nl_[live[go]]*sg*(d[go][:,None]+1e-5); live=live[go]
            if not len(live): break
    ms=bt<0; say('no fine cloth found for',round(ms.mean()*100,2),'% of the picture')
    if ms.any(): cd,ci=cKDTree(P[T].mean(1)).query(p_[ms],k=12,workers=-1); g=(fh[ci]*nl_[ms][:,None]).sum(2)-cd*40; bt[ms]=ci[np.arange(ms.sum()),g.argmax(1)]; bw[ms]=1/3
    puv=(UVc[bt]*bw[...,None]).sum(1); col=look_at(imgs[0],puv); mr=look_at(imgs[1],puv); nm=look_at(imgs[2],puv)/127.5-1
    N0=normals(P,T); nh=(N0[T[bt]]*bw[...,None]).sum(1); nh/=np.linalg.norm(nh,axis=1,keepdims=True); a,b,c=T[bt].T; e1,e2=P[b]-P[a],P[c]-P[a]; U=UVc[bt]; d1,d2=U[:,1]-U[:,0],U[:,2]-U[:,0]; det=d1[:,0]*d2[:,1]-d1[:,1]*d2[:,0]; det=np.where(abs(det)<1e-14,1e-14,det)
    Tg=(e1*d2[:,1:2]-e2*d1[:,1:2])/det[:,None]; Bg=-(e2*d1[:,0:1]-e1*d2[:,0:1])/det[:,None]; 
    for Q in(Tg,Bg): Q-=nh*(Q*nh).sum(1,keepdims=True); Q/=np.maximum(np.linalg.norm(Q,axis=1,keepdims=True),1e-9)
    nh=nh*nm[:,2:3]+Tg*nm[:,0:1]+Bg*nm[:,1:2]; nh/=np.maximum(np.linalg.norm(nh,axis=1,keepdims=True),1e-9)
    if sheet: nh[best>.003]=nl_[best>.003]   # (inside a fold the plainer cloth lies elsewhere than the model's)
    # the same as a slope on the thin cloth
    X=V[src]; e1=X[tri[:,1]]-X[tri[:,0]]; e2=X[tri[:,2]]-X[tri[:,0]]; d1=uv[tri[:,1]]-uv[tri[:,0]]; d2=uv[tri[:,2]]-uv[tri[:,0]]; det=d1[:,0]*d2[:,1]-d1[:,1]*d2[:,0]; det=np.where(np.abs(det)<1e-14,1e-14,det); Tt=(e1*d2[:,1:2]-e2*d1[:,1:2])/det[:,None]; Bt=(e2*d1[:,0:1]-e1*d2[:,0:1])/det[:,None]; h=hit[px]; T_,B_=Tt[h],Bt[h]; T_=T_-nl_*(T_*nl_).sum(1,keepdims=True); B_=B_-nl_*(B_*nl_).sum(1,keepdims=True); m=np.maximum(np.linalg.norm(T_,axis=1),np.linalg.norm(B_,axis=1))[:,None]+1e-12; zc=np.maximum((nh*nl_).sum(1),.3); sx=(nh*T_/m).sum(1)/zc; sy=(nh*B_/m).sum(1)/zc
    st=4 if size>=2048 else 2; sel=(px[0]%st==0)&(px[1]%st==0); ao=occlusion(p_[sel]+nl_[sel]*.0008,nl_[sel],[(V,I),(Bv,Bf)],rays=32); g=np.zeros((size//st,)*2+(1,),np.float32); gk=np.zeros(g.shape[:2],bool); g[px[0][sel]//st,px[1][sel]//st,0]=ao; gk[px[0][sel]//st,px[1][sel]//st]=True; g=grow(g,gk,6); g=cv2.resize(cv2.GaussianBlur(g[...,0],(0,0),.8),(size,size)); g=np.clip(g/np.quantile(ao,.9),least,1)
    MM=np.zeros((size,size,4),np.float32); MM[...,:2]=.5; MM[...,2]=1; MM[...,3]=0; MM[px[0],px[1],0]=np.clip(sx/3+.5,0,1); MM[px[0],px[1],1]=np.clip(sy/3+.5,0,1); MM[...,2]=np.where(ok,g,1)
    metal=np.clip((mr[:,2]/255-.35)/.4,0,1); MM[px[0],px[1],3]=metal; MM=grow(MM,ok,8); C=np.zeros((size,size,3),np.float32); C[px]=col; C=grow(C,ok,8); say('pictures')
    half=size//2 if size>2048 else size; mb=quads([cv2.resize(MM[...,i],(half,half),interpolation=cv2.INTER_AREA) for i in range(4)],f'{out}{who}.{key}.webp',80); Image.fromarray(np.clip(C.round(),0,255).astype(np.uint8)).save(f'{out}{who}.{key}-c.webp',quality=86,method=6); cb=os.path.getsize(f'{out}{who}.{key}-c.webp')
    # --- bones, and what lies behind the outer side
    OV,OF,ou=compact(V,I[outer]); sl=None if sleeve is None else sleeve(OV); W=np.zeros((len(V),len(B.BONES))); w=bones(OV,OF) if bones else follow(who,OV,OF,slot,sl)
    if sl is not None:   # where a sleeve begins the bones go over from the trunk to the arm along a hand's breadth, or the neckline had a step in it there
        e=np.r_[OF[:,:2],OF[:,1:],OF[:,[2,0]]]; m=sl[e[:,0]]!=sl[e[:,1]]; near=cKDTree(OV[np.unique(e[m])]).query(OV)[0]; k=np.clip(1.25-near/seam,0,1)[:,None]; ln=1/np.maximum(np.linalg.norm(OV[e[:,0]]-OV[e[:,1]],axis=1),.002); A=sp.coo_matrix((ln,(e[:,0],e[:,1])),(len(OV),)*2).tocsr(); A=A+A.T; dg=np.maximum(np.asarray(A.sum(1)).ravel(),1e-9)[:,None]
        for _ in range(90): w=w*(1-.8*k)+(A@w)/dg*.8*k
        w/=w.sum(1,keepdims=True)
    W[ou]=w; rest=np.setdiff1d(np.arange(len(V)),ou); pins=[(np.where(m(V))[0],at_) for m,at_ in pinned or ()]; rest=np.setdiff1d(rest,np.concatenate([q for q,_ in pins])) if pins else rest; V=V.copy(); V[rest]+=normals(V,I)[rest]*(sink(V)[rest][:,None] if callable(sink) else sink); say('bones')
    tr,wt=on_faces(OV,OF,V[rest])
    if sleeve is not None:   # the lining under the arm goes with its own sleeve, not with the ribs' cloth right below it
        f_,r_=sleeve(OV[OF].mean(1)),sleeve(V[rest])
        for q in(True,False): a,b=np.where(f_==q)[0],np.where(r_==q)[0]; tr[b],wt[b]=on_faces(OV,OF[a],V[rest[b]])
    if pins:
        own=np.zeros(len(V),bool); own[np.concatenate([q for q,_ in pins])]=True; f_=np.where(~own[ou][OF].any(1))[0]
        for q,at_ in pins: a,b=on_faces(OV,OF[f_],np.asarray(at_,float)[None]); rest=np.r_[rest,q]; tr=np.r_[tr,np.repeat(a,len(q),0)]; wt=np.r_[wt,np.repeat(b,len(q),0)]
    W[rest]=(w[tr]*wt[...,None]).sum(1); wq=np.round(wt*254).astype(int); wq[:,0]=255-wq[:,1]-wq[:,2]
    if flared:   # a flared leg hangs in one: below the knee all of it at one height moves alike, or its panels slid out through one another as the knee bent
        kn=B.heads[B.BONES.index('lowerleg01.L')][1]; ys=np.arange(0,kn+.2,.01); k=np.clip((kn+.05-V[:,1])/.12,0,1); k=(k*k*(3-2*k))[:,None]
        for sg,far_leg in((1,'.R'),(-1,'.L')):
            m=V[:,0]*sg>0; g=np.exp(-((ys[:,None]-V[m][:,1])/.02)**2)+1e-12; R_=(g@W[m])/g.sum(1,keepdims=True); R_[:,[i for i,b in enumerate(B.BONES) if b.endswith(far_leg)]]=0; R_/=R_.sum(1,keepdims=True)
            f=np.clip(np.maximum(V[m][:,1],0 if flared is True else flared)/.01,0,len(ys)-1.001); i=f.astype(int); u=(f-i)[:,None]; W[m]=W[m]*(1-k[m])+(R_[i]*(1-u)+R_[i+1]*u)*k[m]
            # behind the calf it hangs: as the knee bends, the back of the flare stays nearer to straight down than the shin does
            v=V[m]; low=np.clip((kn-.04-v[:,1])/(kn-.10),0,1); az=(g@v[:,2])/g.sum(1); ar=np.sqrt((g@v[:,2]**2)/g.sum(1)-az**2)*1.5; back=np.clip(.35-(v[:,2]-(az[i]*(1-u[:,0])+az[i+1]*u[:,0]))/(ar[i]*(1-u[:,0])+ar[i+1]*u[:,0]),0,1.35)/1.35
            q='.L' if sg>0 else '.R'; hang=(swing*low*back*back*(3-2*back))[:,None]; Wm=W[m]*(1-hang); Wm[:,B.BONES.index('upperleg02'+q)]+=hang[:,0]; W[m]=Wm
    tn=np.zeros_like(V); on_=normals(OV,OF); tn[ou]=on_; tn[rest]=(on_[tr]*wt[...,None]).sum(1); tn/=np.maximum(np.linalg.norm(tn,axis=1,keepdims=True),1e-9)
    if folded:
        d_,p_=cKDTree(Bv).query(V,k=24,workers=-1); w=1/(d_+.004)**2; to=(V[:,None]-(Bv[p_]))*w[...,None]; to=to.sum(1); to/=np.maximum(np.linalg.norm(to,axis=1,keepdims=True),1e-9); k=folded(V)[:,None]; tn=tn*(1-k)+to*k; tn/=np.maximum(np.linalg.norm(tn,axis=1,keepdims=True),1e-9)
    Bq=G.skin_faces(who)[1]; BN=normals(Bv,Bf); vv=np.unique(Bq); see=sees(Bv[vv],BN[vv],(V,I),(Bv,Bf)); vis=vv[see>.02]; tq=cKDTree(Bv[vis]); dq=np.full(len(Bv),9.); dq[vv]=tq.query(Bv[vv],workers=-1)[0]; dq[vis]=0
    far_=margin(Bv) if callable(margin) else np.full(len(Bv),margin); cov=(dq[Bq]>far_[Bq]).all(1); in_=under(Bv) if callable(under) else np.full(len(Bv),under); tuck=(dq[Bq]>in_[Bq]).all(1); q=hide(B.V)[Bq].all(1) if hide else False; cov|=q; tuck|=q; say('covers',cov.sum(),tuck.sum(),'of',len(cov))
    # light: thinned from the drawn points, picture places and all, so that no triangle of it lies across two pieces of the picture
    L2,=simplify(V[src],uv,tri,NV[src],np.zeros(len(src),bool),[light],wn=.006,wuv=.02); say('light',len(L2))
    K=Pack(); fu=np.full(len(src),-1); fl=tri.ravel(); _,fi=np.unique(fl,return_index=True); od=fl[np.sort(fi)]; fu[od]=np.arange(len(od)); I_=fu[tri]; L2=fu[L2]; vs=src[od]; U_=uv[od]; g2=np.full(len(V),-1); _,fi=np.unique(vs,return_index=True); go=vs[np.sort(fi)]; g2[go]=np.arange(len(go))
    rk=g2[rest]>=0; bh=np.c_[rest,ou[tr]][rk]; K.add('behind',g2[bh],'d16'); K.add('behindW',wq[rk].astype(np.uint8)); K.add('pos',V[go],'q16',6e-5); K.add('V',g2[vs][:,None],'d16'); K.add('uv',np.round(np.clip(U_,0,1)*32767).astype(np.int64),'d16'); K.add('I',I_,'tri'); dull and K.add('part',dull(V[vs]).astype(np.uint8)); K.add('L',L2,'tri'); K.add('tn',np.round(tn[go]*127).astype(np.int8)); si,sw=four(W[go]); K.add('si',si); K.add('sw',sw); K.add('cover',np.packbits(cov,bitorder='little')); K.add('tuck',np.packbits(tuck,bitorder='little'))
    if seated: K.add('cover2',np.packbits(seated(B.V)[Bq].all(1),bitorder='little'))
    for u in G.UNDER[who]:
        g=load(PEOPLE+f'{who}.{u}.bin'); t3=g['V'][:,0][g['I']]; uP=g['pos']; h=sees(uP,g['tn']/127.,(V,I),(Bv,Bf))<.02; h|=no(uP[:,1]) if no else False; K.add('u_'+u,np.packbits(h[t3].all(1),bitorder='little'))
    if bare: K.add('bare',np.packbits(no(Bv[Bq][...,1].mean(1))&~cov,bitorder='little'))   # (skin that is drawn though the underwear would lie on it)
    K.meta=dict(low=round(float(V[:,1].min()),4),fabric=meta.get('fabric','cotton'),tile=meta.get('tile',40),detail=meta.get('detail',.25),map=f'{who}.{key}.webp',colours=f'{who}.{key}-c.webp',side=1,slot=slot,lined=1,**{k:v for k,v in meta.items() if k not in('fabric','tile','detail')}); nb=K.save(f'{out}{who}.{key}.bin'); say(key,len(I),'triangles',nb//1024,'KB shape',mb//1024,'KB folds',cb//1024,'KB colours')
    return dict(V=V,I=I,src=src,tri=tri,uv=uv,outer=outer,W=W,cov=cov)
