"""Is every garment that is worn next to the skin whole: does it lie over all the places where the body's file has no skin?"""
from garment import *
_r={}
def rim(who):
    """the points where the skin in the file stops, at the hips and the bust"""
    if who not in _r:
        B=body(who); _,q=np.unique(np.round(B.V,5),axis=0,return_inverse=True); q=q.ravel(); T=q[B.T]; T=T[(T[:,0]!=T[:,1])&(T[:,1]!=T[:,2])&(T[:,0]!=T[:,2])]; e,_,c=edges(T); k=np.unique(e[c==1]); at=np.zeros(q.max()+1,int); at[q]=np.arange(len(q)); i=at[k]; y=B.V[i,1]; _r[who]=i[(y>.75)&(y<1.40)]
    return _r[who]
def open_at(who,V,F_):
    """those of them that are past the edge of the cloth: nothing of it is nearer to them than its own edge"""
    P=body(who).V[rim(who)]; l=np.concatenate([np.concatenate([V[r]+(V[np.roll(r,-1)]-V[r])*k for k in(0,.25,.5,.75)]) for r in loops(F_)]); D=dots(V,F_,normals(V,F_))[0]; return P[cKDTree(l).query(P)[0]-cKDTree(D).query(P)[0]<.0004]
def whole(who,key,V,F_):
    P=open_at(who,V,F_); print(f'{who}.{key}: '+('covers all it must' if not len(P) else f'Error: {len(P)} places left open, from {P.min(0).round(3)} to {P.max(0).round(3)}'),flush=True); return not len(P)
