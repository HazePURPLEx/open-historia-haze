"""Makes everything again: python3 make.py            (strips.webp, all the styles, sheet.png)
                          python3 make.py her-bob ... (only these styles, no sheet)
Needs numpy, scipy, opencv-python, Pillow and gcc. The heads are read from the folder above."""
import sys,os,time; from hair import *; from studio import *; from styles import STYLES; import strips
OUT=os.path.dirname(os.path.abspath(__file__)); LIMIT=22000
TITLE={'her-waves':'long loose waves','her-straight':'long and straight','her-curtain':'soft curtain fringe','her-blowdry':'shoulder-length blow-dry','her-bob':'sleek bob','her-ponytail':'high ponytail','her-bun':'low bun, loose strands','her-halfup':'half-up','her-pixie':'pixie cut','her-curls':'natural curls','her-braids':'box braids','him-crop':'textured crop','him-sidepart':'side part','him-slicked':'slicked back','him-swept':'medium swept','him-buzz':'buzz cut','him-curls':'natural curls','him-tied':'tied back'}
FRAME={'her-'+k:'bust' for k in('straight','waves','braids','curtain','ponytail','halfup','curls','blowdry')}; SHIFT={'her-ponytail':.055,'him-tied':.035,'her-halfup':.02,'her-bun':.02}
ZOOM={'him-tied':.84}
def check(H,k,m):
    """the promises of HAIR.md"""
    V,F=m['V'],m['F']; assert len(F)<=LIMIT,(k,len(F),'too many triangles')
    for a in('V','N','T','uv','loose','depth','rand'): assert np.isfinite(m[a]).all() and len(m[a])==len(V),(k,a)
    assert F.min()>=0 and F.max()<len(V); assert m['uv'].min()>=0 and m['uv'].max()<=1; assert m['depth'].min()>=.299 and m['depth'].max()<=1; assert m['loose'].min()>=0 and m['loose'].max()<=1
    B=np.array([[1,0,0],[0,1,0],[0,0,1],[.5,.5,0],[0,.5,.5],[.5,0,.5],[1/3,1/3,1/3]]); q=H.skin(np.einsum('kj,njd->nkd',B,V[F]).reshape(-1,3))[0]; q=q[q>-.04]; low=q.min()*1e3
    # every piece touches the head or other hair
    from scipy.sparse import coo_matrix; from scipy.sparse.csgraph import connected_components
    n=len(V); e=np.r_[F[:,:2],F[:,1:],F[:,[2,0]]]; c=connected_components(coo_matrix((np.ones(len(e)),(e[:,0],e[:,1])),(n,n)),directed=False)[1]; used=np.zeros(n,bool); used[F]=True; d=np.where(used,H.skin(V)[0],9.); near=np.full(c.max()+1,9.); np.minimum.at(near,c,np.abs(d)); t=cKDTree(V[used]); cu=c[used]; dd,ii=t.query(V[used],k=12); o=np.where(cu[ii]!=cu[:,None],dd,9.).min(1); np.minimum.at(near,cu,o); has=np.zeros(c.max()+1,bool); has[cu]=True
    print(f'{k:14s} {len(F):6d} triangles {len(V):6d} points  nearest to the skin {low:5.2f} mm  pieces {has.sum():4d}  furthest piece from its neighbours {near[has].max()*1e3:.1f} mm'); return low
def build(k,H,s):
    m=finish(H,join(STYLES[k](H)),s); used=np.zeros(len(m['V']),int); used[m['F']]=1; new=np.cumsum(used)-1; m['F']=new[m['F']]
    for a in('V','N','T','uv','loose','rand','depth'): m[a]=m[a][used>0]
    check(H,k,m); f=lambda a:a.astype(np.float32); np.savez_compressed(os.path.join(OUT,k+'.npz'),V=f(m['V']),N=f(m['N']),T=f(m['T']),uv=f(m['uv']),F=m['F'].astype(np.int32),loose=f(m['loose']),depth=f(m['depth']),rand=f(m['rand'])); return m['_skin']
def row(k,s,ao,W=400,passes=64):
    m=dict(np.load(os.path.join(OUT,k+'.npz'))); im=np.concatenate([shoot(s,m,v,W,W*5//4,passes,ao=ao,frame=FRAME.get(k,'head'),shift=SHIFT.get(k,0.),zoom=ZOOM.get(k,1.)) for v in VIEW],1); im=np.ascontiguousarray(im); cv2.putText(im,TITLE[k],(16,W*5//4-18),cv2.FONT_HERSHEY_DUPLEX,.72,(245,245,245),1,cv2.LINE_AA); return im
if __name__=='__main__':
    t0=time.time(); only=sys.argv[1:]; tex=strips.make(); strips.save(tex,os.path.join(OUT,'strips.webp')); set_tex(tex); rows={}
    for who in('her','him'):
        H=head(who); s=Sitter(who)
        for k in(only or STYLES):
            if k[:3]!=who: continue
            ao=build(k,H,s)
            if not only: rows[k]=row(k,s,ao)
    if not only:
        r=list(rows.values()); g=np.full((r[0].shape[0],10,3),30,np.uint8); save(os.path.join(OUT,'sheet.png'),np.concatenate([np.concatenate([r[i],g,r[i+1]],1) for i in range(0,len(r),2)]))
    print('%.0f s'%(time.time()-t0))
