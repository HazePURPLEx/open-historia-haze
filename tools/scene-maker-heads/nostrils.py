"""The dark of the nostrils, which Meshy leaves the colour of skin: `dark` in <key>.head.bin, one number (0 to 255) for each corner of the skin. head.py does it by itself for a new head, from `nostrils` in heads.json.
python3 nostrils.py key …  for heads that are finished: what lies inside a nostril and stayed pale, a lump of skin with dark all round it, gets dark too. Nothing else in the file changes. After a key, `=.25` works the dark out anew that far (halves of the distance between the eyes) round each nostril: for one whose box was too small, so that the pale went on inside (Vera)."""
import sys,os,gzip,json,struct; import numpy as np
from scipy.sparse import coo_matrix; from scipy.sparse.csgraph import connected_components
def shade(q,nn,T,x0,y0,wide,open_,front):
    """How shut in each corner near a nostril is, by looking out of it in all directions. q, nn: the corners and how they face; T: the triangles; x0, y0: where a nostril is; front: how far forward the lip under the nose is."""
    near=(abs(abs(q[:,0])-x0)<wide)&(abs(q[:,1]-y0)<wide)&(q[:,2]>front-1.2); dark=np.zeros(len(q),np.uint8); tri=q[T]; tri=tri[(abs(tri.mean(1)[:,0])<1)&(abs(tri.mean(1)[:,1]-y0)<1)&(tri.mean(1)[:,2]>2.5)]; g=np.arange(240)+.5; ph=np.arccos(1-2*g/240); th=np.pi*(1+5**.5)*g; D=np.c_[np.cos(th)*np.sin(ph),np.sin(th)*np.sin(ph),np.cos(ph)]; A,E1,E2=tri[:,0],tri[:,1]-tri[:,0],tri[:,2]-tri[:,0]
    kk=np.unique(np.round(q,4),axis=0,return_inverse=True)[1].ravel(); ns=np.zeros((kk.max()+1,3)); np.add.at(ns,kk,nn); ns/=np.linalg.norm(ns,axis=1,keepdims=True)+1e-9
    flat=np.cross(E2,E1); mid_=A+(E1+E2)/3; reach=np.linalg.norm(np.stack([A,A+E1,A+E2])-mid_,axis=2).max(0)+.8; seen={}   # (each place once, and only what is near enough)
    for i in np.where(near)[0]:
        if kk[i] in seen: dark[i]=seen[kk[i]]; continue
        n_=ns[kk[i]]; d=D[D@n_>.15]; o_=q[i]+n_*.012; g_=np.linalg.norm(mid_-o_,axis=1)<reach; s_=o_-A[g_]; a_=d@flat[g_].T; a_[abs(a_)<1e-12]=1e-12; u_=d@np.cross(E2[g_],s_).T/a_; qv=np.cross(s_,E1[g_]); v_=(d@qv.T)/a_; t_=(E2[g_]*qv).sum(1)[None]/a_; hit=((u_>=0)&(v_>=0)&(u_+v_<=1)&(t_>1e-4)&(t_<.8)).any(1); c_=d@n_; dark[i]=seen[kk[i]]=round(255*(c_*hit).sum()/c_.sum())
    if open_:   # (the crease beside them stays skin, and the dark goes over softly)
        v=np.zeros(kk.max()+1); v[kk]=np.clip((dark/255-open_)/(.3),0,1); e_=kk[T]; e_=np.r_[e_[:,[0,1]],e_[:,[1,2]],e_[:,[2,0]]]; e_=np.r_[e_,e_[:,::-1]]; e_=e_[e_[:,0]!=e_[:,1]]; c_=np.maximum(np.bincount(e_[:,0],minlength=len(v)),1)
        for _ in range(4): v=(v+np.bincount(e_[:,0],v[e_[:,1]],minlength=len(v))/c_)/2
        dark=(255*np.clip(v*1.25,0,1)[kk]).round().astype(np.uint8)
    return inside(q,T,dark)
def inside(q,T,dark):
    """Meshy's nostrils end in a lump of skin, which looks out of the hole and so came out pale. What is pale, hangs together and has dark all round it is in a nostril."""
    kk=np.unique(np.round(q,4),axis=0,return_inverse=True)[1].ravel(); n=kk.max()+1; d=np.zeros(n,int); np.maximum.at(d,kk,dark.astype(int)); pale=d<90; at=np.zeros((n,3)); at[kk]=q
    if not (d>128).any(): return dark
    e=kk[T]; e=np.r_[e[:,[0,1]],e[:,[1,2]],e[:,[2,0]]]; e=e[pale[e[:,0]]&pale[e[:,1]]]; l=connected_components(coo_matrix((np.ones(len(e)),(e[:,0],e[:,1])),shape=(n,n)),directed=False)[1]; m=l.max()+1; hole=at[d>128]; lo,hi=hole.min(0)-.4,hole.max(0)+.4; out=np.bincount(l,((at<lo)|(at>hi)).any(1),minlength=m)>0
    in_=pale&~out[l]; v=d.astype(np.uint8); v[in_]=255; return np.where(in_[kk],255,dark).astype(np.uint8)
def finished(key,wide=0):
    from lids import unpack,OUT
    f=OUT+key+'.head.bin'; h,a,_=unpack(f); q,T,was=a['pos'],a['I'].reshape(-1,3),a['dark']; dark=was
    if wide: on=q[was>128]; dark=np.maximum(was,shade(q,a['nor']/127.,T,float(abs(on[:,0]).mean()),float(on[:,1].mean()),wide,0,h['meta']['at']['lips'][2]))
    dark=inside(q,T,dark); b=bytearray(gzip.decompress(open(f,'rb').read())); at=4+struct.unpack('<I',b[:4])[0]+next(x for x in h['arrays'] if x['n']=='dark')['o']; assert bytes(b[at:at+len(was)])==was.tobytes(); b[at:at+len(was)]=dark.tobytes(); open(f,'wb').write(gzip.compress(bytes(b),9)); return (dark!=was).sum()
if __name__=='__main__':
    for v in sys.argv[1:]: k,_,w=v.partition('='); print(k,finished(k,float(w or 0)),'corners darker')
