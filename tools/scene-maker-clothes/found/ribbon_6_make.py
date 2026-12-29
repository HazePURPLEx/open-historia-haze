"""The two garments of Moonlit Ribbon Couture: python3 ribbon_6_make.py top | bottom"""
import os,sys; _h=os.path.dirname(os.path.abspath(__file__)); sys.path[:0]=[_h,os.path.dirname(_h)]
from make import *; import scipy.sparse as sp
out='out/'; os.makedirs(out,exist_ok=True); z=np.load('hem.npz'); im=[pic(f'im{k}.jpg') for k in range(3)]; B=body('her'); at=B.BONES.index; J=lambda b:B.heads[at(b)]; say=sys.argv[1]
if say=='top':
    g=np.load('t2.npz'); P,T=g['P'],g['T']; UV=z['top_UV'].copy()
    # two black blots in the model's picture, on the tweed just above the ribbon's tails: the tweed a little further up instead
    c=z['top_P'][T].mean(1); l=look_at(im[0],UV.mean(1)).max(1); q=np.where((c[:,2]>.05)&(np.minimum(abs(c[:,0]-.199),abs(c[:,0]+.132))<.05)&(abs(c[:,1]-.475)<.05))[0]; light=q[l[q]>140]; dark=q[l[q]<120]; nf=fnorm(z['top_P'],T); d,k=cKDTree(c[light]).query(c[dark],k=24); m=c[light][k]; n=nf[light][k].mean(1); n/=np.linalg.norm(n,axis=1,keepdims=True); up=((c[dark]-m.mean(1))*n).sum(1); blot=dark[(up<.0012)&(d[:,0]<.02)&((nf[dark]*n).sum(1)>.96)]; tree=cKDTree(c[light]); near=tree.query(c[blot]+[0,.03,0])[1]; UV[blot]=UV[light[near]]; print('blots',len(blot),'of',len(dark))
    def sleeve(V): return np.abs(V[:,0])>.215-(V[:,1]-1.285)*.45   # (the cloth of the ribs reaches out to .20 under the arm; the sleeve begins above it)
    r=make('her','ribbontop',P,T,UV,im,'top',24000,9000,out,sleeve=sleeve,facing=True,seam=.03,under=lambda P:np.where(abs(P[:,0])>.17,9,.004),bare=lambda y:y>1.12,margin=lambda P:np.where(P[:,1]>1.2,np.where(abs(P[:,0])>.17,9,.05),.02),meta=dict(fabric='cotton',tile=40,detail=.2,uneven=1,capped=1))
if say=='bottom':
    # the skirt is black all over: the bright scratches in its picture are where the colours of its neighbours ran in along the seams
    im[0]=(15+np.minimum(im[0].astype(np.float32),9)*.9).astype(np.uint8)   # and black cloth is never blacker than that, or its pleats can't be seen
    im[1]=np.stack([im[1][...,0],im[1][...,1],0*im[1][...,2]],2)   # (no metal in it)
    def hang(V,F_):   # it stands so far off her that the skin near by says little: at each height as much of it goes with the legs as of the skin there, or her thighs come through as she sits
        W=follow('her',V,F_,'bottom',skirt=True); y=V[:,1]; leg=np.interp(y,[.78,.81,.84,.87,.90,.93,.96,.99,1.02,1.05],[1,.97,.93,.85,.77,.6,.28,.12,.05,0]); hip=J('upperleg01.L')[1]-.05; k=soft(V[:,0]/(.26+.5*np.maximum(0,hip-y))+.5); up=[at(b) for b in('root','spine05','spine04','spine03')]; t=W[:,up]+1e-6; t/=t.sum(1,keepdims=True); W=np.zeros_like(W); W[:,up]=t*(1-leg)[:,None]; W[:,at('upperleg02.L')]=leg*k; W[:,at('upperleg02.R')]=leg*(1-k); return W
    g=np.load('sheet.npz'); r=make('her','ribbonskirt',g['fine'],np.load('s2.npz')['T'],z['skirt_UV'],im,'bottom',15000,6000,out,sheet=(g['P'],g['T'],g['side']),hide=lambda V:(V[:,1]>g['P'][:,1].min()+.045)&(V[:,1]<1.03)&(abs(V[:,0])<.19),seated=lambda V:(V[:,1]>g['P'][:,1].min()+.09)&(V[:,1]<1.03)&(abs(V[:,0])<.19),bones=hang,margin=.03,meta=dict(fabric='wool',tile=40,detail=.2,lap=.0085,part=.45,shorts=[.010,.010,.011,.755]))
np.savez('low_'+say+'.npz',**r)
