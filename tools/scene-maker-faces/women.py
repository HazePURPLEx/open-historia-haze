"""What made the three women made for him better (family_best.py), for the women of the four families, each by as much as she needs. family.py calls lift(head, key, change) last, after finish.py. Millimetres.
 apart: each eye outwards · size: the eyes and their lids, times as big · brow, tilt: the brow up (minus: down), its outer end up · nose: the tip and the underside down, so that it isn't short
 mouth: each corner outwards (minus: a narrower mouth) · corner: the corners up · jaw: its two sides inwards, so that it tapers"""
from lab import *; import finish; from sculpt_white import near_eye,middle,bell
WOMEN=dict(
 whiteOval=dict(apart=1.1,size=1.07,mouth=-1.7,corner=1.1,jaw=4.0),whiteNorth=dict(apart=1.3,size=1.10,mouth=-2.9,corner=.8,nose=.8,jaw=4.2),whiteLong=dict(apart=1.6,size=1.09,mouth=-2.4,corner=1.1,jaw=3.4),
 whiteSquare=dict(apart=1.4,size=1.10,mouth=-3.3,corner=1.1,brow=.6),whiteRound=dict(apart=1.2,size=1.08,mouth=-1.3,corner=1.0,nose=.9,jaw=3.4),
 africanOval=dict(size=1.05,mouth=-2.8,corner=1.7,brow=-1.2),africanLong=dict(apart=.9,size=1.06,mouth=-2.5,corner=1.2,brow=-1.5),africanHeart=dict(size=1.02,mouth=-1.6,corner=1.3,brow=-2.8,nose=.6),
 africanStrong=dict(apart=.8,size=1.06,mouth=-3.2,corner=1.2),africanRound=dict(mouth=-2.4,corner=1.6,brow=-2.2,nose=.7),
 eastasianOval=dict(mouth=-1.4,corner=.8,brow=-1.6,tilt=1.6),eastasianSoft=dict(mouth=-1.2,corner=.6,brow=-1.8,tilt=1.8,nose=.9),eastasianHigh=dict(mouth=-1.7,corner=.3,brow=-1.5,tilt=1.0,nose=.8),
 eastasianHeart=dict(mouth=-.9,corner=.9,brow=-1.6,tilt=1.4),eastasianWarm=dict(mouth=-1.9,corner=1.5,brow=-1.7,tilt=.4,nose=.8),
 mideastLevant=dict(apart=1.7,mouth=-1.3,corner=.8,brow=.5),mideastPersian=dict(apart=2.2,size=1.04,mouth=-2.1,corner=.6),mideastArabian=dict(apart=1.9,size=1.04,mouth=-2.3,corner=.7,brow=.4),
 mideastMaghreb=dict(apart=.4,mouth=-2.3,corner=.8,nose=.6),mideastNorthInd=dict(apart=.8,mouth=-1.2,corner=.9),mideastSouthInd=dict(apart=.6,mouth=-2.6,corner=.8))
def teeth(h):
    if not hasattr(h,'_teeth'): own=np.zeros(len(h.pos)); np.maximum.at(own,h.hv,(h.part>1.5)&(h.part<2.5)); s=np.where(h.skin)[0]; h._teeth=h.allp[s][own[s]>0]
    return h._teeth
def lift(h,k,D):
    q=WOMEN.get(k) if h.who=='her' else None
    if not q: return D
    V=h.head0+D; s=np.sign(V[:,0]); X=np.abs(V[:,0]); e=middle(h,V); w=near_eye(V,e,.0185,.036)[:,None]; c=np.c_[s*e[0],np.full(len(s),e[1]),np.full(len(s),e[2])]
    V=V+w*(np.c_[s*q.get('apart',0)*.001,0*s,0*s]+(V-c)*(q.get('size',1)-1))
    if q.get('brow') or q.get('tilt'): V=finish.eyes_own(h,V,brow=q.get('brow',0),tilt=q.get('tilt',0))
    if q.get('nose'):
        t,u=V[h.marks['nose']],V[h.marks['sub']]; w=bell(np.sqrt((X/.022)**2+((V[:,1]-(t[1]+u[1])/2)/np.where(V[:,1]>t[1],.024,.0125))**2+((V[:,2]-t[2]+.008)/.026)**2)); V=V-np.c_[0*w,w,0*w]*q['nose']*.001
    if q.get('jaw'):
        ch,co=V[h.marks['chin']],V[h.marks['cornerL']]; w=bell(np.sqrt(((X-.054)/.040)**2+((V[:,1]-ch[1]-.026)/.044)**2+((V[:,2]-.040)/.060)**2))*ss(abs(co[0])+.004,abs(co[0])+.020,X)*h.fade; V=V-np.c_[s*w,0*w,0*w]*q['jaw']*.001
    if q.get('mouth'): t=teeth(h); V[t]=V[t]*[1+q['mouth']/26,1,1]-[0,0,.0011]   # (the teeth don't go with the lips: as much narrower as the mouth, and a little further in, or they come out at its corners in a smile)
    V=finish.mouth(h,V,wide=q.get('mouth',0),corner=q.get('corner',0),soft=0)
    return h.level(V-h.head0)
