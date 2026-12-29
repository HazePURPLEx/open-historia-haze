"""The denim set's two garments: python3 denim_7_make.py over | bottom"""
import os,sys; _h=os.path.dirname(os.path.abspath(__file__)); sys.path[:0]=[_h,os.path.dirname(_h)]
from make import *
out='out/'; os.makedirs(out,exist_ok=True); im=[pic(f'im{k}.jpg') for k in range(3)]; B=body('her'); at=B.BONES.index; J=lambda b:B.heads[at(b)]; say=sys.argv[1]
if say=='over':
    g=np.load('jsheet.npz'); P,T=g['P'],g['T']
    def sleeve(V): return np.abs(V[:,0])>.200-(V[:,1]-1.285)*.35
    armW=B.W[:,[i for i,b in enumerate(B.BONES) if b.startswith(('upperarm','lowerarm'))]].sum(1); inside=np.zeros(len(B.V),bool); d_,k_=cKDTree(B.V if len(B.W)==len(B.V) else B.V[:len(B.W)]).query(B.V); inside=(armW[k_]>.55)&(B.V[:,1]>1.125)   # (the arm in its sleeve, to a hand's breadth above the cuff)
    def calm(V,F_):   # (the collar lies a few millimetres over the back: what is as near to one another as that moves alike, or the collar's edge sank into the back as she straightened up)
        W=follow('her',V,F_,'over',sleeve(V)); m=np.where((V[:,1]>1.33)&~sleeve(V))[0]; t=cKDTree(V[m]); R=W.copy()
        for i,j in zip(m,t.query_ball_point(V[m],.045)): j=m[j]; g=np.exp(-((V[j]-V[i])**2).sum(1)/(2*.018**2)); R[i]=(W[j]*g[:,None]).sum(0)/g.sum()
        k=soft((V[:,1]-1.33)/.05)[:,None]; W=W*(1-k)+R*k; return W/W.sum(1,keepdims=True)
    r=make('her','denimjacket',P,T,g['UV'],im,'over',26000,10000,out,sheet=(P,T,g['side']),hide=lambda V:inside,sleeve=sleeve,bones=calm,folded=lambda V:soft((V[:,1]-1.36)/.04)*~sleeve(V),facing=True,seam=.05,margin=.03,meta=dict(fabric='denim',tile=40,detail=.2))
if say=='bottom':
    def hang(V,F_):   # (as Moonlit's: at each height as much of it goes with the legs as of the skin there)
        W=follow('her',V,F_,'bottom',skirt=True); y=V[:,1]; leg=np.interp(y,[.78,.81,.84,.87,.90,.93,.96,.99,1.02,1.05],[1,.97,.93,.85,.77,.6,.28,.12,.05,0]); hip=J('upperleg01.L')[1]-.05; k=soft(V[:,0]/(.15+.35*np.maximum(0,hip-y))+.5); up=[at(b) for b in('root','spine05','spine04','spine03')]; t=W[:,up]+1e-6; t/=t.sum(1,keepdims=True); W=np.zeros_like(W); W[:,up]=t*(1-leg)[:,None]; W[:,at('upperleg02.L')]=leg*k; W[:,at('upperleg02.R')]=leg*(1-k); return W
    g=np.load('sheet.npz'); s=np.load('s2.npz'); low=g['P'][:,1].min(); r=make('her','denimskirt',g['fine'],s['T'],s['UV'],im,'bottom',15000,6000,out,sheet=(g['P'],g['T'],g['side']),hide=lambda V:(V[:,1]>low+.045)&(V[:,1]<1.03)&(abs(V[:,0])<.19),seated=lambda V:(V[:,1]>low+.09)&(V[:,1]<1.03)&(abs(V[:,0])<.19),bones=hang,margin=.03,meta=dict(fabric='denim',tile=40,detail=.2,lap=.0085,part=.85,shorts=[.010,.013,.022,round(float(low)+.05,3)]))
np.savez('low_'+say+'.npz',**r)
