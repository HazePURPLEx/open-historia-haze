import sys; sys.path.insert(0,__import__('os').path.dirname(__import__('os').path.dirname(__import__('os').path.abspath(__file__))))
from clothes import *
def rim(who):
    """points of the skin where its file stops"""
    B=body(who); T=B.T; _,inv=np.unique(np.round(B.V,5),axis=0,return_inverse=True); inv=inv.ravel(); T2=inv[T]; T2=T2[(T2[:,0]!=T2[:,1])&(T2[:,1]!=T2[:,2])&(T2[:,0]!=T2[:,2])]; e,i,c=edges(T2); m=c==1; q=np.unique(e[m]); rep=np.zeros(inv.max()+1,int); rep[inv]=np.arange(len(inv)); return rep[q]
if __name__=='__main__':
    for who in('her','him'):
        r=rim(who); P=body(who).V[r]; P=P[(P[:,1]>.7)&(P[:,1]<1.5)]; print(who,len(P))
        for a in np.arange(.75,1.5,.03): q=P[(P[:,1]>=a)&(P[:,1]<a+.03)]; print('%.2f'%a,len(q),q.min(0).round(3) if len(q) else '',q.max(0).round(3) if len(q) else '')
