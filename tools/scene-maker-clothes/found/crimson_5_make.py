import os,sys; _h=os.path.dirname(os.path.abspath(__file__)); sys.path[:0]=[_h,os.path.dirname(_h)]
from make import *
z=np.load('raw.npz'); T,top=z['T'],z['top']; im=[pic(f'im{k}.jpg') for k in range(3)]; out=os.environ.get('OUT','out/'); os.makedirs(out,exist_ok=True); UV=z['U'][z['I']]; B=body('her'); J=lambda b:B.heads[B.BONES.index(b)]
if 'jeans' in sys.argv: j=np.load('jeans2.npz'); r=make('her','flarejeans',j['P'],j['T'],UV[~top],im,'bottom',22000,8000,out,flared=True,meta=dict(fabric='denim',tile=60,detail=.25,belted=1))
if 'top' in sys.argv:
    a=J('upperarm01.L'); t=np.load('top.npz'); sl=lambda X:(abs(X[:,0])>.165)&(((abs(X[:,0])-a[0])*.70-(X[:,1]-a[1])*.71)>.055)|(abs(X[:,0])>.24)
    r=make('her','flaretop',t['P'],t['T'],UV[top],im,'top',18000,7000,out,sleeve=sl,bare=True,margin=lambda P:np.where(P[:,1]>1.18,.085,.03),meta=dict(fabric='jersey',tile=60,detail=.2,sleeveless=1,uneven=1,wide=1))
np.savez('low_'+sys.argv[1]+'.npz',**r)
