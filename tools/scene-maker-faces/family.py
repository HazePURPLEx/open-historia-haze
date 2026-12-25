"""One family of faces -> public/scene-maker/assets/people/{who}.faces-<family>.bin, from family_<family>.py: python3 family.py white [her|him]. Run in a folder that has lab.py's data (see BRIEF)."""
import os; from lab import *; import importlib, importlib.util
sys.path.insert(0,A1); from pack import Pack; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
OUT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../public/scene-maker/assets/people/')   # (the copy of the game this script is in)
def fore(h):
    e=h.d['meta']['eyes']['left']['at']; P=h.pos[h.g[np.maximum(0,np.arange(h.N0))]]; b=[i for i in np.unique(h.F) if h.g[i]>=0 and abs(P[i,0])<.003 and P[i,2]>e[2]-.02]; return min(b,key=lambda i:abs(P[i,1]-e[1]-.045))
def own(fam):
    """a family's own sculpting on top of MB-Lab's shapes: (head, key, what the family says of that face, change of the points) -> change of the points"""
    if not importlib.util.find_spec('sculpt_'+fam): return lambda h,k,say,D:D
    S=importlib.import_module('sculpt_'+fam)
    if hasattr(S,'shape'): return lambda h,k,say,D:S.shape(h,k,D)
    if S.sculpt.__code__.co_varnames[1]=='k': return lambda h,k,say,D:S.sculpt(h,k,D)
    return lambda h,k,say,D:S.sculpt(h,D,say[2]) if len(say)>2 else D
def run(fam,who):
    L=getattr(importlib.import_module('family_'+fam),who.upper())
    if not L: return
    by=own(fam); h=Head(who); P=Pack(); ends=[]; mk=h.marks; crown=h.allp[h.d['meta']['crown']]
    LAND=dict(lips=[mk['lipU'],mk['lipL']],chin=[mk['chin']],forehead=[fore(h)],nose=[mk['nose']],crown=[crown],lobeL=[mk['earLowL']],lobeR=[mk['earLowR']],earL=[mk['earOutL']],earR=[mk['earOutR']])
    for k in L:
        D=h.face({a.strip('_'):v for a,v in L[k][0].items() if v},L[k][1]); D=by(h,k,L[k],D); o=h.of(D); D=D*h.fade[:,None]; q=np.round(o/1e-4).astype(int); nz=np.where(np.abs(q).max(1)>0)[0]; n=len(ends); P.add(f'm{n}i',nz[:,None],'d16'); P.add(f'm{n}d',q[nz],'d16'); E=h.eyes(D)
        r=lambda a:[round(float(x),5) for x in a]; ends.append(dict(face=k,land={a:r(D[v].mean(0)) for a,v in LAND.items()},eyes=dict(left=r(E[0]),right=r(E[1])))); print(who,k,len(nz),'most %.1f mm'%(np.linalg.norm(o,axis=1).max()*1000))
    P.meta=dict(ends=ends); print(who,P.save(OUT+f'{who}.faces-{fam}.bin')//1024,'KB')
if __name__=='__main__':
    for w in sys.argv[2:] or('her','him'): run(sys.argv[1],w)
