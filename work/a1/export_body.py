from shapes import *
from facepts import find
from pack import Pack
from scipy.spatial import cKDTree
import skeleton as SK, sys
W=weights()
ISL={}  # uv islands of the body group
bf=gfaces('body')
def islands():
    import scipy.sparse as sp, scipy.sparse.csgraph as cg
    t=FT[bf]; e=np.concatenate([t[:,[i,(i+1)%4]] for i in range(4)]); n=len(VT)
    c=cg.connected_components(sp.coo_matrix((np.ones(len(e)),(e[:,0],e[:,1])),shape=(n,n)),directed=False)[1]
    return c[t[:,0]]
isl=islands()
def head_faces():
    keep=[]
    for i in np.unique(isl):
        f=bf[isl==i]; u=VT[FT[f]].reshape(-1,2); c=u.mean(0)
        if u[:,0].min()>.62 and c[1]>.12: keep.append(('head',i))
        elif u[:,0].min()>.74 and c[1]<.14: keep.append(('mouth',i))
        elif c[0]<.17 and .5<c[1]<.65: keep.append(('ears',i))
    return keep
HK=head_faces()
from smooth import *
HELP=['helper-upper-teeth','helper-lower-teeth','helper-tongue']
LASH=[g for g in GROUPS if 'eyelashes' in g]

def cut_faces(who,V):
    """faces under the lowest layer, never shipped (True = cut). Rough zones now; build_under.py writes the exact list."""
    import os
    f=CACHE+f'cut_{who}.npy'
    if os.path.exists(f): return np.load(f)
    c=V[F[bf]].mean(1); d=W.argmax(1)[F[bf][:,0]]; arm=np.isin(d,[BONES.index(b) for b in BONES if any(k in b for k in('arm','wrist','finger'))])
    hip=joint(V,'upperleg01.L____head')[1]; 
    if who=='him': return (~arm)&(c[:,1]<hip+.07)&(c[:,1]>hip-.18)
    br=np.mean([V[i] for i in breast_centres()[0]],axis=0)
    crotch=hip-.09
    brief=(~arm)&(c[:,1]<hip+.05)&(c[:,1]>crotch-.02)&(c[:,1]>crotch+ (np.abs(c[:,0])-.02)*.75)
    bra=(~arm)&(np.abs(c[:,1]-br[1])<.062)&(c[:,2]>-.2)
    return brief|bra
def expr(who,V):
    X=lambda n: target('expression/units/caucasian/'+n).astype(float)
    k=1.03 if who=='him' else .97
    jaw=rawweight('jaw')
    for b in ('special04','oris06','oris05','oris07.L','oris07.R','oris06.L','oris06.R','oris02','oris01','tongue00','tongue01','tongue02','tongue03','tongue04','tongue05.L','tongue05.R','tongue06.L','tongue06.R','tongue07.L','tongue07.R'):
        pass
    E={}
    mo=X('mouth-open')
    # the lower teeth and the tongue go down with the jaw as one piece
    lt=np.unique(F[gfaces('helper-lower-teeth')]); to=np.unique(F[gfaces('helper-tongue')])
    piv=joint(V,'jaw____head'); a=np.radians(13.5)
    def rot(P,a): 
        q=P-piv; c,s=np.cos(a),np.sin(a); return np.stack([q[:,0],c*q[:,1]-s*q[:,2],s*q[:,1]+c*q[:,2]],1)+piv
    op=.62*mo; op[lt]=rot(V[lt],a)-V[lt]; op[to]=rot(V[to],a*.92)-V[to]
    E['open']=op
    E['wide']=.9*X('mouth-retraction')+.35*X('mouth-part-later')*0+.35*X('mouth-corner-puller')
    E['round']=.62*X('mouth-pursing')+.35*X('mouth-protusion')
    E['smile']=.95*X('mouth-corner-puller')+.25*X('mouth-elevation')+.18*(X('eye-left-slit')+X('eye-right-slit'))
    E['press']=.9*X('mouth-compression')+.25*X('mouth-pursing')
    E['tongue']=np.zeros((NV,3))
    E['browUp']=.8*(X('eyebrows-left-up')+X('eyebrows-right-up'))
    E['frown']=.75*(X('eyebrows-left-down')+X('eyebrows-right-down'))+.2*X('nose-compression')
    E['blinkL']=X('eye-left-closure'); E['blinkR']=X('eye-right-closure')
    # tongue forward: its front slides out over the lower lip and thins and lifts a little
    P=V[to]; z0,z1=P[:,2].min(),P[:,2].max(); t=np.clip((P[:,2]-z0)/(z1-z0),0,1)
    lip=find(V)['lips']; reach=lip[2]+.013-z1
    d=np.zeros_like(P); d[:,2]=reach*t**1.1; mid=P[:,1].mean(); d[:,1]=.0035*t+(P[:,1]-mid)*(-.18*t); d[:,0]=P[:,0]*(-.22*t)
    E['tongue'][to]=d
    return E
def run(who):
    V=sm(default_body(who)); S={k:(np.zeros((NV,3)) if a is None else sm(a),sm(b)) for k,(a,b) in shape_ends(who).items()}
    P=Pack(); cut=cut_faces(who,V)
    kinds={i:k for k,i in HK}
    hf=[];hp=[]
    for i in np.unique(isl):
        if i in kinds: 
            q=bf[isl==i]; hf.append(q); hp.append(np.full(len(q),{'head':0,'ears':0,'mouth':1}[kinds[i]]))
    for g,p in zip(HELP,(2,2,3)): q=gfaces(g); hf.append(q); hp.append(np.full(len(q),p))
    hf=np.concatenate(hf); hp=np.concatenate(hp); hf_set=np.zeros(len(F),bool); hf_set[hf]=1
    bodyf=np.array([f for f,c in zip(bf,cut) if not c and not hf_set[f]])
    lf=np.concatenate([gfaces(g) for g in LASH])
    np.save(CACHE+f'bodyf_all_{who}.npy',np.array([f for f in bf if not hf_set[f]]))
    allf=np.concatenate([hf,bodyf,lf]); gv=np.unique(F[allf]); g=np.full(NV,-1); g[gv]=np.arange(len(gv))
    P.add('pos',V[gv],'q16',6e-5)
    ends=[]
    for k,(a,b) in S.items():
        for sgn,d in((-1,a),(1,b)):
            q=np.round(d[gv]/1e-4).astype(int); nz=np.where(np.abs(q).max(1)>0)[0]
            if len(nz)==0: continue
            n=f'm{len(ends)}'; ends.append(dict(k=k,s=sgn,dense=int(len(nz)>.8*len(gv))))
            if ends[-1]['dense']: P.add(n+'d',q,'d16')
            else: P.add(n+'i',nz[:,None],'d16'); P.add(n+'d',q[nz],'d16')
    # joints: head and tail of every bone, and how each slider moves them
    J=lambda A:np.array([np.concatenate(bone_ht(A,b)) for b in BONES])
    P.add('joints',J(V).astype(np.float32)); P.add('jointEnds',np.stack([J(S[e['k']][0 if e['s']<0 else 1]) for e in ends]).astype(np.float32))
    # skin weights
    w=W[gv]; o=np.argsort(-w,1)[:,:4]; ww=np.take_along_axis(w,o,1); ww/=ww.sum(1,keepdims=True); q=np.floor(ww*255+.5).astype(int); q[:,0]+=255-q.sum(1)
    P.add('si',o.astype(np.uint8)); P.add('sw',q.astype(np.uint8))
    # render corners
    def part(fs,name,lite=0):
        c=np.stack([F[fs],FT[fs]],2).reshape(-1,2); u,inv=np.unique(c,axis=0,return_inverse=True); inv=inv.reshape(-1,4)
        tr=np.concatenate([inv[:,[0,1,2]],inv[:,[0,2,3]]]) ; ok=(tr[:,0]!=tr[:,1])&(tr[:,1]!=tr[:,2])&(tr[:,0]!=tr[:,2])
        # keep the two triangles of a quad together
        n=len(inv); od=np.argsort(np.concatenate([np.arange(n)*2,np.arange(n)*2+1])); tr=tr[od]; ok=ok[od]
        P.add(name+'V',g[u[:,0]][:,None],'d16'); P.add(name+'I',tr[ok],'tri')
        uv=VT[u[:,1]]
        if lite: # the lighter version for weak phones
            from garment import simplify; from fields import normals as nrm3; t3=tr[ok]; X=V[u[:,0]]; N3=nrm3(V,u[:,0][t3])[u[:,0]]; P.add(name+'L',simplify(X,uv,t3,N3,np.zeros(len(u),bool),[lite],wn=.006,wuv=.05)[0],'tri')
        return u,uv
    u,uv=part(hf,'head',3800); 
    pt=np.zeros(NV,np.uint8); 
    for f,p in zip(hf,hp): pt[F[f]]=np.maximum(pt[F[f]],p) if p>1 else pt[F[f]]
    # part per corner: from the face's kind by uv vertex
    pc=np.zeros(len(VT),np.uint8)
    for f,p in zip(hf,hp): pc[FT[f]]=p
    import hair as HA; hd=HA.Head(who); sl=HA.smoothstep(-.022,-.012,hd.line(V))*(V[:,1]>hd.h[1]-.05)*(np.abs(V[:,0])<.0785*hd.k); sl[np.unique(F[bf[np.isin(isl,[i for k_,i in HK if k_!='head'])]])]=0
    from uvs import head_uv; kd=np.zeros(len(VT),int)
    for i,k_ in [(i,k_) for k_,i in HK]: kd[np.unique(FT[bf[isl==i]])]={'head':0,'ears':1,'mouth':2}[k_]
    for gn,k_ in zip(HELP,(3,3,4)): kd[np.unique(FT[gfaces(gn)])]=k_
    uv=head_uv(uv,kd[u[:,1]]); print('uv',uv.min(0),uv.max(0)); np.save(CACHE+'kd.npy',kd)
    P.add('headScalp',np.round(sl[u[:,0]]*255).astype(np.uint8)); P.add('headPart',pc[u[:,1]]); P.add('headUv',np.round(uv*65535).astype(np.uint16))
    u2,uv2=part(bodyf,'body',5200); P.add('bodyUv',np.round(uv2*65535).astype(np.uint16))
    # which body triangles belong to which face of the base mesh, so clothes can hide them
    np.save(CACHE+f'bodyf_{who}.npy',bodyf)
    # the insides of the hands and the soles are paler; and where a beard grows
    from fields import normals as nn3; Nb=nn3(V,np.concatenate([F[bf][:,[0,1,2]],F[bf][:,[0,2,3]]])); pal=np.zeros(NV); dm=W.argmax(1)
    for s_,sg in(('.L',1),('.R',-1)):
        kn=np.mean([bone_ht(V,f'finger{i}-1{s_}')[0] for i in(2,3,4,5)],0); wr=bone_ht(V,'wrist'+s_)[0]; th=bone_ht(V,f'finger1-2{s_}')[0]; ax_=HA.nrm(kn-wr); pn=np.cross(ax_,HA.nrm(bone_ht(V,f'finger2-1{s_}')[0]-bone_ht(V,f'finger5-1{s_}')[0])); pn/=np.linalg.norm(pn); pn*=np.sign((th-kn)@pn) or 1
        hand=np.isin(dm,[i for i,b in enumerate(BONES) if b.endswith(s_) and b.startswith(('wrist','finger'))]); pal=np.maximum(pal,hand*HA.smoothstep(-.05,.45,Nb@pn)); foot=np.isin(dm,[i for i,b in enumerate(BONES) if b.endswith(s_) and b.startswith(('foot','toe'))]); pal=np.maximum(pal,foot*HA.smoothstep(.35,.8,-Nb[:,1]))
    P.add('bodyPalm',np.round(pal[u2[:,0]]*255).astype(np.uint8)); lp=find(V); ns=(lp['nose']+lp['lips'])/2; P.add('headBeard',np.round(HA.smoothstep(.012,-.004,V[u[:,0],1]-ns[1]-np.clip((np.abs(V[u[:,0],0])-.045)*2.2,0,.06))*255).astype(np.uint8))
    u3,uv3=part(lf,'lash'); 
    # lashes: root to tip along v of each strip
    l=np.zeros((len(u3),2)); 
    for gi in LASH:
        m=np.isin(u3[:,0],np.unique(F[gfaces(gi)])); q=uv3[m]; l[m]=(q-q.min(0))/(q.max(0)-q.min(0)); l[m,0]=l[m,0]*.48+(.5 if gi.endswith('-2') else .01)
        # tips are away from the eyeball
    P.add('lashUv',np.round(l*65535).astype(np.uint16))
    # face movements, only on the head's own points
    E=expr(who,V); names=list(E); 
    for n in names:
        q=np.round(sm(E[n])[gv]/5e-5).astype(int); nz=np.where(np.abs(q).max(1)>0)[0]; P.add('x_'+n+'i',nz[:,None],'d16'); P.add('x_'+n+'d',q[nz],'d16')
    p=find(V); eyes={}
    for s,gn in(('left','helper-l-eye'),('right','helper-r-eye')):
        vv=np.unique(F[gfaces(gn)]); c=(V[vv].min(0)+V[vv].max(0))/2; r=float((V[vv].max(0)-V[vv].min(0))[:2].mean()/2)
        eyes[s]=dict(at=c.tolist(),r=r,ends=[[float(x) for x in ((lambda D:((V+D)[vv].min(0)+(V+D)[vv].max(0))/2-c)(S[e['k']][0 if e['s']<0 else 1]))]+[float((((V+D2)[vv].max(0)-(V+D2)[vv].min(0))[:2].mean()/2-r)) for D2 in[S[e['k']][0 if e['s']<0 else 1]]] for e in ends])
    land={}
    for n in('lips','chin','forehead','nose','crown','lobeL','lobeR','earL','earR'): land[n]=dict(at=p[n].tolist(),ends=[ (find(S[e['k']][0 if e['s']<0 else 1])[n]).tolist() for e in ends])
    sole=int(g[BODYV[V[BODYV,1].argmin()]]) if g[BODYV[V[BODYV,1].argmin()]]>=0 else -1
    # radii and girths at every end (nearly straight lines between)
    rest,radii,girth=SK.measure(V,SK.cloth)
    re=[];ge=[]
    for e in ends:
        a,r1,g1=SK.measure(V+S[e['k']][0 if e['s']<0 else 1],SK.cloth); re.append([round(r1[b]-radii[b],4) for b in BONES]); ge.append([[round(x-y,4) for x,y in zip(g1[b],girth[b])] for b in girth])
    P.meta=dict(who=who,height=stature(V),bones=BONES,parents=[BONES.index(parent(b)) if parent(b) else -1 for b in BONES],ends=ends,expr=names,eyes=eyes,land=land,sole=sole,crown=int(g[879]),
        radii=[radii[b] for b in BONES],radiiEnds=re,girth=girth,girthEnds=ge)
    n=P.save(f'/home/claude/maker/work/a1/build/{who}.bin'); print(who,'corners',len(gv),'head tris',len(hf)*2,'body tris',len(bodyf)*2,'bytes',n)
if __name__=='__main__':
    os.makedirs('/home/claude/maker/work/a1/build',exist_ok=True)
    print('breast centres',breast_centres(),[len(rings(c,5)[5]) for c in breast_centres()],HK)
    for w in sys.argv[1:] or('him','her'): run(w)
