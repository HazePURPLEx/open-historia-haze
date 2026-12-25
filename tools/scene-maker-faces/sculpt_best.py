"""The three heads of family_best.py: sculpted as the White ones are, then what those can't do. In millimetres, as there; everything 0 when it isn't said.
heights:(nose, mouth, chin)  how far up the underside of the nose, the mouth and the chin go; what is between them follows
after:{...}  sculpt_mideast.py's words: nose, lids, fold, deep, at, wide;  soft:(how much, how wide)  the cheek evened out into one curve (family.py, cheeks);  hollow: how much shade under the cheekbone;  dimple: how deep;  even:[(place, off, size, how wide a crease, how much)]"""
import sculpt_white, sculpt_mideast
from lab import *; from scipy.interpolate import PchipInterpolator
def heights(h,V,q):
    m=h.marks; y=V[:,1]; e=V[h.ev]; e=e[e[:,0]>0]; ey=(e[:,1].min()+e[:,1].max())/2; s,c,ch=V[m['sub'],1],V[m['cornerL'],1],V[m['chin'],1]; f=PchipInterpolator([ch-.055,ch-.030,ch,c,s,ey-.012,ey+.05],[0,q[2]*.45,q[2],q[1],q[0],0,0]); w=ss(-.005,.030,V[:,2]); V=V.copy(); V[:,1]+=f(np.clip(y,ch-.055,ey+.05))*w*1e-3; return V
def bigger(h,V,x=0,y=0,z=0,size=1):
    """the eyeball and its lids together: outwards, up, forwards, times as big; the bridge of the nose between them stays as it is"""
    e=sculpt_white.middle(h,V); s=np.sign(V[:,0]); w=(sculpt_white.near_eye(V,e,.0175,.045)*ss(.002,.0125,np.abs(V[:,0])))[:,None]; c=np.c_[s*e[0],np.full(len(s),e[1]),np.full(len(s),e[2])]; return V+w*(np.c_[s*x,np.full(len(s),y),np.full(len(s),z)]*1e-3+(V-c)*(size-1))
def sculpt(h,D,q):
    q=dict(q); after=dict(q.pop('after',{})); hi=q.pop('heights',None); hollow=q.pop('hollow',0); soft=q.pop('soft',None); ev=q.pop('even',()); dim=q.pop('dimple',0); eyes=q.pop('eyes',None); D=sculpt_white.sculpt(h,D,q) if q else D; V=h.head0+D
    if eyes: V=bigger(h,V,**eyes)
    if hi: V=heights(h,V,hi)
    if soft: from family import cheeks; V=h.head0+cheeks(h,V-h.head0,soft)
    if hollow: after.setdefault('at',[]); after['at']=list(after['at'])+[('cheek',(6,-13,-14),(11,9,16),(-hollow,0,-hollow*.4)),('cheek',(9,5,-12),(12,7,14),(hollow*.45,0,hollow*.2))]
    if dim: V=dimples(h,V,dim)
    for row in ev: V=even(h,V,*row)
    D=V-h.head0; return sculpt_mideast.shape(h,'',D,after) if after else h.level(D)
def even(h,V,place,off,size,wide,much=1.):
    """creases narrower than `wide` mm taken out round a place (mm from it, how far each way); the lids stay"""
    from finish import faired; e=sculpt_white.middle(h,V); p=(np.array([0,e[1]+.013,V[h.marks['nasion'],2]]) if place=='between' else V[h.marks[place]].copy() if place!='eye' else e.copy()); p[0]=abs(p[0]); p=p+np.array(off)*1e-3; X=np.c_[np.abs(V[:,0]),V[:,1:]]; k=np.exp(-(((X-p)/(np.array(size)*1e-3))**2).sum(1)*1.2)*ss(.0175,.0235,np.linalg.norm((X-e)*[.86,1.05,.6],axis=1))*much; return faired(h,V,np.clip(k*1.4,0,1),wide)
def dimples(h,V,k):
    c=V[h.marks['cornerL']]*1.; V=V.copy(); p=c+np.array([.0085,.0005,-.006]); d=np.linalg.norm((np.c_[np.abs(V[:,0]),V[:,1:]]-p)/[.0032,.0055,.006],axis=1); V[:,2]-=k*1e-3*np.exp(-d*d); return V
