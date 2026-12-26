"""The hairline trial (job 130): the low bun with fine short hairs along its edge.  python3 trial_edge.py [out]"""
import sys; import build as B; from build import *; from best import down
def her_bun_soft(H):
    ms,opt=STYLES_['her-bun'](H); G=H.on(np.array([[0,-.46,-.90]]))[0]; fl=back_edge(G)
    ms+=[down(H,fl,2,n=3400,reach=.0034,wide=94,long=(.011,.024),fine=.80,over=.0006),down(H,fl,7,n=1100,reach=.0060,wide=88,long=(.007,.014),fine=.55,over=.0006)]
    return [off_her_ear(H,m) if i>=len(ms)-2 else m for i,m in enumerate(ms)],opt
def off_her_ear(H,m):
    """no hair of a lock that comes near the ear"""
    V=m['V']; F=m['F']; n=len(V); from scipy.sparse import coo_matrix; from scipy.sparse.csgraph import connected_components as cc
    l=cc(coo_matrix((np.ones(2*len(F)),(np.r_[F[:,0],F[:,1]],np.r_[F[:,1],F[:,2]])),shape=(n,n)),directed=False)[1]; near=np.bincount(l,ear_r(H,V,.004)[0]<1.12)>0; m=dict(m); m['F']=F[~near[l[F[:,0]]]]; return m
STYLES_=dict(STYLES); STYLES['her-bun']=her_bun_soft
if __name__=='__main__':
    from PIL import Image; set_tex(np.array(Image.open('strips.webp').convert('RGBA'))); H=head('her'); build('her-bun',H,Sitter('her'),out=sys.argv[1] if len(sys.argv)>1 else GAME)
