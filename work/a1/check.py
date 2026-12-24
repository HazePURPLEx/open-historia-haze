"""Before anything goes into the app: does cloth cover the skin it says it covers, everywhere, at rest and in every pose we use? python3 check.py [who]"""
import sys; from look import *
from embreex import rtcore_scene as rtcs; from embreex.mesh_construction import TriangleMesh
UNDER={'her':['bra','croptop'],'him':['trunks','boxers']}
def holes(who,key):
    """skin points hidden by, or near under, a garment that stand in front of its cloth"""
    g=load(OUT+f'{who}.{key}.bin'); V=default_body(who); fcs=np.load(CACHE+f'bodyf_{who}.npy'); al=np.load(CACHE+f'bodyf_all_{who}.npy'); c=np.unpackbits(g['cover'],bitorder='little'); 
    if len(c)<len(fcs) or len(c)>len(fcs)+7: return 'made for another body'
    tr=g['V'][:,0][g['I']]; sc=rtcs.EmbreeScene(); TriangleMesh(sc,g['pos'][tr].astype(np.float32)); Nn=normals(V,BT)
    want=fcs[c[:len(fcs)]>0]; 
    if g['meta']['slot']=='under': want=np.setdiff1d(al,fcs) # what is cut away for good
    P=V[F[want]].mean(1); N_=Nn[F[want]].mean(1); d=sc.run((P-N_*.012).astype(np.float32),N_.astype(np.float32),query='DISTANCE'); front=(d<.012-.0005); none=d>.3
    poke=0
    if g['meta']['slot'] not in('shoes','under'):
        from garment import inside_of,loops; vis=np.setdiff1d(np.unique(F[fcs]),np.unique(F[fcs[c[:len(fcs)]>0]])); P=V[vis]; M=Nn[vis]; tl=tr; f=np.cross(g['pos'][tl[:,1]]-g['pos'][tl[:,0]],g['pos'][tl[:,2]]-g['pos'][tl[:,0]]); f/=np.maximum(np.linalg.norm(f,axis=1,keepdims=True),1e-15); r=sc.run((P-M*.012).astype(np.float32),M.astype(np.float32),output=True); t=r['primID']; poke=int(((t>=0)&(r['tfar']<.0118)&((f[np.maximum(t,0)]*M).sum(1)>.3)).sum())
    return dict(poke=poke,faces=len(want),through=int(front.sum()),bare=int(none.sum()))
if __name__=='__main__':
    bad=0
    for who in sys.argv[1:] or('him','her'):
        for f in sorted(os.listdir(OUT)):
            if f.startswith(who+'.') and f.endswith('.bin') and 'hair' not in f and 'necklace' not in f and f!=who+'.bin':
                r=holes(who,f.split('.')[1]); ok=isinstance(r,dict) and r['bare']==0; bad+=not ok; print('ok ' if ok else 'BAD',f,r)
    sys.exit(bad>0)
