"""The horns, spikes and crest of a head, for the faces put together (people/horns.js): the shared mesh is far too coarse to have them, so they are cut from the finished head, each with a hem that goes into the skull, and set back where they were.
  python3 horns.py KEY [KEY ...]      ->  KEY.horns.bin, KEY.horns-c.webp, KEY.horns-n.webp (half a minute each; after shared.py KEY and ears.py KEY)
Which places are of them says `outgrowths` in wrap.py, which leaves the same ones out. A head that has none gets no files."""
import os,sys,numpy as np,cv2,xatlas; from scipy.spatial import cKDTree; from scipy.sparse.csgraph import dijkstra,connected_components; from matplotlib.path import Path
from marks import load,P; from wrap import weld,outgrowths; from ears import web,baked,ringsOn,earsOf; from pack import Pack; from lids import unpack
SIZE,HIGH,ROW=2048,160,1888   # (the shared pictures have nothing from that row down: there they go)
HEM,DEEP=.16,.10              # (eye-halves: how much of the skull round one comes with it, and how far the edge of that goes under the skin)
def charts(V,T):
    """A picture layout for all of them, in squares side by side along the strip: { which place each corner is, triangles, where each corner is, in points, how many points go to one eye-half }."""
    many=SIZE//HIGH
    def tried(by,cost=6.):
        a=xatlas.Atlas(); a.add_mesh(V.astype(np.float32),T.astype(np.uint32)); c=xatlas.ChartOptions(); c.max_cost=cost; c.normal_deviation_weight=1.; q=xatlas.PackOptions(); q.resolution=HIGH; q.texels_per_unit=by; q.padding=2; q.bruteForce=False; a.generate(chart_options=c,pack_options=q); return a if a.atlas_count<=many and max(a.width,a.height)<=HIGH else None
    lo,hi,best=10.,300.,None
    for _ in range(8):
        by=(lo+hi)/2; a=tried(by); best,lo,hi=(a,by,hi) if a else (best,lo,by)
    m,I,uv=best[0]; page=best.get_mesh_vertex_assignment(0)[0].astype(int); return m.astype(int),I.astype(int),np.nan_to_num(uv)*[best.width,best.height]+np.c_[page*HIGH,0*page],lo
def head(key):
    H=load(key); lobe=H['meta']['at']['lobe']; who=H['meta']['who']; V,w=weld(H['p']); T=w[H['I']]; ok=(T[:,0]!=T[:,1])&(T[:,1]!=T[:,2])&(T[:,0]!=T[:,2]); T=T[ok]; uv=H['uv'][H['I'][ok]]; on=outgrowths(V,T,lobe)
    if not on.any(): print(key,'has no horns or spikes'); return
    N=np.stack([np.bincount(w,H['n'][:,c],len(V)) for c in range(3)],1); N/=np.linalg.norm(N,axis=1,keepdims=True)+1e-9; far=dijkstra(web(V,T),indices=np.where(on)[0],min_only=True,limit=.5); t=(far[T]<HEM).all(1)
    # what stands within the ring where ears are sewn on comes with those
    G=web(V,T[t]); l=connected_components(G,directed=False)[1]; X=unpack(P+f'shared.{who}.bin')[1]['at']+unpack(P+key+'.mix.bin')[1]['off']; tree=cKDTree(X); rings=ringsOn(key,who); keep=np.zeros(len(T),bool); base=np.zeros(len(V),int); n=0
    for k in np.unique(l[T[t][:,0]]):
        p=np.unique(T[t][l[T[t][:,0]]==k]); foot=p[far[p]>HEM*.4]; mid=V[foot if len(foot) else p].mean(0)
        if any(mid[0]*r[:,0].mean()>0 and Path(r[:,1:]).contains_point(mid[1:]) for r in rings): continue
        keep|=t&(l[T[:,0]]==k); base[p]=tree.query(mid)[1]; n+=1
    used,J=np.unique(T[keep],return_inverse=True); J=J.reshape(-1,3); q=V[used]-N[used]*(DEEP*np.clip((far[used]/HEM-.35)/.65,0,1)**2)[:,None]; m,I,at,by=charts(q,J); C,S,full=baked(H,q,m,I,at/SIZE,uv[keep],SIZE,HIGH,SIZE)
    k=Pack(); k.meta=dict(who=who,row=ROW); k.add('at',q[m],'q16',4e-4); k.add('nor',np.round(N[used][m]*127).astype(np.int8)); k.add('uv',np.round((at+[0,ROW])/SIZE*65535).astype(np.uint16)); k.add('on',base[used][m].astype(np.uint16)); k.add('I',I,'tri'); size=k.save(P+key+'.horns.bin')
    cv2.imwrite(P+key+'.horns-c.webp',C,[cv2.IMWRITE_WEBP_QUALITY,88]); cv2.imwrite(P+key+'.horns-n.webp',S,[cv2.IMWRITE_WEBP_QUALITY,84]); print(key,n,'horns or spikes,',len(m),'corners,',len(I),'triangles, %.0f points to an eye-half,'%by,'filled %.2f,'%full,size,*(os.path.getsize(P+f'{key}.horns-{x}.webp') for x in 'cn'),'bytes')
if __name__=='__main__':
    for n in sys.argv[1:]: head(n)
