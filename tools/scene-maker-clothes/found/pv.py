"""What the ribbon_ steps share: fitv.py, and a found piece as a mesh for looking at (wglb.py)."""
import os,sys; _h=os.path.dirname(os.path.abspath(__file__)); sys.path[:0]=[_h,os.path.dirname(_h)]
from fitv import *
def hi(P,Tn,UV): return dict(P=P[Tn].reshape(-1,3),T=np.arange(Tn.size).reshape(-1,3),N=vnorm(P,Tn)[Tn].reshape(-1,3),U=UV.reshape(-1,2),img=0)
