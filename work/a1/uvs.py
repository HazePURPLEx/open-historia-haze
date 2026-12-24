"""The head's picture gets a layout of its own, with most of it given to the face."""
import numpy as np
C=np.array([.898,.492])
def head_uv(vt,kind):
    """vt: base mesh uv; kind: 0 skin of head, 1 ears, 2 inside of the mouth, 3 teeth, 4 tongue"""
    o=np.zeros_like(vt); m=kind==0; d=(vt[m]-C)/.36; r=np.linalg.norm(d,axis=1); a=3.2; q=d*((1+a)/(1+a*r))[:,None]; o[m]=q
    lo=np.array([-.985,-1.02]); hi=np.array([.60,1.02]); s=1/(hi[1]-lo[1]); o[m]=(o[m]-lo)*s*np.array([.86,.985])+.006
    def box(k,x0,y0,x1,y1,flip=None):
        m=kind==k
        if not m.any(): return
        p=vt[m]; l,h=p.min(0),p.max(0); s=min((x1-x0)/(h[0]-l[0]),(y1-y0)/(h[1]-l[1])); o[m]=(p-l)*s+[x0,y0]
    box(1,.72,.80,.995,.995); box(2,.72,.52,.995,.79); box(3,.72,.38,.995,.51); box(4,.72,.02,.86,.37)
    return o
