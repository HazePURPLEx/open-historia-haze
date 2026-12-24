from mhlib import *
import cv2
S=1400; im=np.full((S,S*2,3),255,np.uint8)
cols={'body':(60,60,60),'helper-tights':(0,0,220),'helper-skirt':(0,160,0),'helper-hair':(200,0,0),'helper-l-eye':(200,0,200),'helper-r-eye':(200,0,200),'helper-tongue':(0,120,255),'helper-upper-teeth':(120,120,0),'helper-lower-teeth':(120,120,0)}
for g in GROUPS:
    if g.startswith('joint') or g=='helper-genital': continue
    f=gfaces(g); t=VT[FT[f]]; print(g,len(f),len(np.unique(F[f])),t.reshape(-1,2).min(0).round(3),t.reshape(-1,2).max(0).round(3), V0[F[f]].reshape(-1,3).min(0).round(3),V0[F[f]].reshape(-1,3).max(0).round(3))
    off=0 if g=='body' else S
    for q in t:
        p=(q%1.0000001*S).astype(int); p[:,1]=S-p[:,1]; p[:,0]+=off
        cv2.polylines(im,[p.reshape(-1,1,2)],True,cols.get(g,(0,0,0)),1)
cv2.imwrite('out/uv.png',im)
