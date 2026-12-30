"""The evening dress as one garment: python3 evening_3_make.py"""
import os,sys; _h=os.path.dirname(os.path.abspath(__file__)); sys.path[:0]=[_h,os.path.dirname(_h)]
from make import *
out='out/'; os.makedirs(out,exist_ok=True); im=[pic(f'im{k}.jpg') for k in range(3)]; B=body('her'); at=B.BONES.index; J=lambda b:B.heads[at(b)]; t=np.load('t1.npz'); s=np.load('s3.npz')
# the ribbon round the neck in the plain cloth's own colour: a dark, even place of the picture
UV=np.r_[t['UV'],s['UV']]; c=UV.mean(1); col=look_at(im[0],c); mr=look_at(im[1],c); nm=look_at(im[2],c)/127.5-1; plain=(col.max(1)<60)&(mr[:,2]<60); i=np.argmin(abs(col-np.median(col[plain],0)).sum(1)+60*np.linalg.norm(nm[:,:2],axis=1)+1e3*~plain); print('plain cloth',plain.sum(),col[i],mr[i])
n1,n2=len(t['P']),len(s['P']); P=np.r_[t['P'],s['P'],t['sP']]; T=np.r_[t['T'],s['T']+n1,t['sT']+n1+n2]; UV=np.r_[UV,np.broadcast_to(c[i],(len(t['sT']),3,2))]
def bones(V,F_):
    '''the top goes with the skin under it; the skirt, and the top's chains over it, as Moonlit's skirt: at each height as much of it with the legs as of the skin there'''
    W=follow('her',V,F_,'onepiece',skirt=True); y=V[:,1]; leg=np.interp(y,[.78,.81,.84,.87,.90,.93,.96,.99,1.02,1.05],[1,.97,.93,.85,.77,.6,.28,.12,.05,0]); hip=J('upperleg01.L')[1]-.05; k=soft(V[:,0]/(.15+.35*np.maximum(0,hip-y))+.5); up=[at(b) for b in('root','spine05','spine04','spine03')]; q=W[:,up]+1e-6; q/=q.sum(1,keepdims=True); X=np.zeros_like(W); X[:,up]=q*(1-leg)[:,None]; X[:,at('upperleg02.L')]=leg*k; X[:,at('upperleg02.R')]=leg*(1-k)
    m=soft((1.10-y)/.05)[:,None]; W=W*(1-m)+X*m; return W/W.sum(1,keepdims=True)
def sure(c,n):
    '''cloth that faces away from her is its outer side; of the rest it is found out'''
    o=(c-[0,0,.035])*[1,0,1]; o/=np.maximum(np.linalg.norm(o,axis=1,keepdims=True),1e-9); return np.where((n*o).sum(1)>.2,1.,np.nan)
def sink(V):
    '''the inner side lies deeper in the cloth, or it came through as she moved; a strand of chain, which is long and thin all round, stays as it is'''
    t_=cKDTree(P); r=np.zeros(len(V))
    for i,j in enumerate(t_.query_ball_point(V,.022)): q=P[j]-P[j].mean(0); e=np.linalg.eigvalsh(q.T@q); r[i]=e[1]/max(e[2],1e-12)
    return .0065*soft((r-.06)/.05)
hem=.68   # (where its hem is highest)
r=make('her','chaindress',P,T,UV,im,'onepiece',20000,8000,out,bones=bones,sure=sure,margin=.02,keep_in=.012,folded=lambda V:np.ones(len(V)),sink=sink,stands=lambda c:np.where(c[:,2]>-.01,9,.028),least=.45,bare=lambda y:y>1.09,hide=lambda V:(V[:,1]>hem+.09)&(V[:,1]<1.0)&(abs(V[:,0])<.19),seated=lambda V:(V[:,1]>hem+.12)&(V[:,1]<1.0)&(abs(V[:,0])<.19),meta=dict(fabric='satin',tile=40,detail=.2,sleeveless=1,shorts=[.010,.010,.012,round(hem+.05,3)]))
np.savez('low.npz',**r)
