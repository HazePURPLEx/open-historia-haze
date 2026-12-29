"""The two garments of Moonlit Ribbon Couture: python3 make2.py top | bottom"""
import sys,os; F='/home/user/open-historia-haze/tools/scene-maker-clothes/found'; sys.path[:0]=[F,F+'/..']
from make import *; import scipy.sparse as sp
out='out/'; os.makedirs(out,exist_ok=True); z=np.load('hem.npz'); im=[pic(f'im{k}.jpg') for k in range(3)]; B=body('her'); at=B.BONES.index; J=lambda b:B.heads[at(b)]; say=sys.argv[1]
if say=='top':
    g=np.load('t1.npz'); P,T=g['P'],g['T']; UV=z['top_UV'].copy()
    # two black blots in the model's picture, on the tweed just above the ribbon's tails: the tweed a little further up instead
    c=z['top_P'][T].mean(1); l=look_at(im[0],UV.mean(1)).max(1); q=np.where((c[:,2]>.05)&(np.minimum(abs(c[:,0]-.199),abs(c[:,0]+.132))<.05)&(abs(c[:,1]-.475)<.05))[0]; light=q[l[q]>140]; dark=q[l[q]<120]; nf=fnorm(z['top_P'],T); d,k=cKDTree(c[light]).query(c[dark],k=24); m=c[light][k]; n=nf[light][k].mean(1); n/=np.linalg.norm(n,axis=1,keepdims=True); up=((c[dark]-m.mean(1))*n).sum(1); blot=dark[(up<.004)&(d[:,0]<.02)&((nf[dark]*n).sum(1)>.93)]; tree=cKDTree(c[light]); near=tree.query(c[blot]+[0,.03,0])[1]; UV[blot]=UV[light[near]]; print('blots',len(blot),'of',len(dark))
    def sleeve(V): return np.abs(V[:,0])>.215-(V[:,1]-1.285)*.45   # (the cloth of the ribs reaches out to .20 under the arm; the sleeve begins above it)
    r=make('her','ribbontop',P,T,UV,im,'top',24000,9000,out,sleeve=sleeve,facing=True,seam=.03,under=lambda P:np.where(abs(P[:,0])>.17,9,.004),bare=lambda y:y>1.12,margin=lambda P:np.where(P[:,1]>1.2,np.where(abs(P[:,0])>.17,9,.05),.02),meta=dict(fabric='cotton',tile=40,detail=.2,uneven=1,capped=1))
if say=='bottom':
    # the skirt is black all over: the bright scratches in its picture are where the colours of its neighbours ran in along the seams
    im[0]=(15+np.minimum(im[0].astype(np.float32),9)*.9).astype(np.uint8)   # and black cloth is never blacker than that, or its pleats can't be seen
    def hang(V,F_):   # the folds of a pleat lie on one another: what is near each other goes the same way, or they come through as the legs move
        W=follow('her',V,F_,'bottom',skirt=True); d,i=cKDTree(V).query(V,k=min(400,len(V)),distance_upper_bound=.045,workers=-1); w=np.where(np.isfinite(d),np.exp(-(d/.02)**2),0); i=np.where(i<len(V),i,0); w/=w.sum(1,keepdims=True); return np.stack([(W[:,b][i]*w).sum(1) if W[:,b].any() else W[:,b] for b in range(W.shape[1])],1)
    g=np.load('s1.npz'); r=make('her','ribbonskirt',g['P'],g['T'],z['skirt_UV'],im,'bottom',22000,8000,out,keep_in=.9,bones=hang,margin=.03,meta=dict(fabric='wool',tile=40,detail=.2))
np.savez('low_'+say+'.npz',**r)
