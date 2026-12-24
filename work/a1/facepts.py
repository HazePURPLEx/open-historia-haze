from mhlib import *
_eyeL=np.unique(F[gfaces('helper-l-eye')]); _eyeR=np.unique(F[gfaces('helper-r-eye')])
def _mir(i):
    d=np.linalg.norm(V0[BODYV]-V0[i]*[-1,1,1],axis=1); return int(BODYV[d.argmin()])
_LOBE=12329; _EAR=7565  # the lowest of the ear, and where it joins the head above
LOBER,EARR=_mir(_LOBE),_mir(_EAR)
def find(V):
    return dict(lobeL=V[_LOBE].copy(),lobeR=V[LOBER].copy(),earL=V[_EAR].copy(),earR=V[EARR].copy(),lips=(V[468]+V[495])/2,chin=V[5211].copy(),forehead=V[983].copy(),nose=V[5054].copy(),crown=V[879].copy(),
                left=(V[_eyeL].min(0)+V[_eyeL].max(0))/2,right=(V[_eyeR].min(0)+V[_eyeR].max(0))/2)
if __name__=='__main__':
    P=V0[BODYV]; m=BODYV[np.abs(P[:,0])<1e-4]; P=V0[m]
    k=(P[:,1]>P[:,1].max()-.30)&(P[:,2]>0.02)
    print(' '.join(f'{i}:{p[1]:.3f},{p[2]:.3f}' for i,p in sorted(zip(m[k],P[k].round(4).tolist()),key=lambda t:-t[1][1])))
    print(V0[_eyeL].mean(0),V0[_eyeL].min(0),V0[_eyeL].max(0), V0[np.unique(F[gfaces('joint-mouth')])].mean(0))
