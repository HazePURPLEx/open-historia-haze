"""Each woman of the four families her own bones, so that anybody can tell them apart (alike.mjs: five measures or more between any two of a family). family.py calls lift(head, key, change) last, after
finish.py. What each measure of hers shall be is in apart.py, which finds the numbers below. Millimetres and degrees, both sides alike:
 cheek, jaw, chin: the face wider there, each side · down: the chin lower · nose: its underside lower · apart: each eye outwards · size: the eyes in hundredths larger · open: the lids · tilt: the outer
 corners up · brow: up · wings: the nose wider, in hundredths · tip: it comes forward · root: the bridge between the eyes comes forward · mouth: each corner outwards · lips: each lip taller · corner: up"""
import json,os
from lab import *; import finish,sculpt_mideast as SM; from sculpt_white import near_eye,middle; from scipy.interpolate import PchipInterpolator
KNOBS=['cheek','jaw','chin','down','nose','apart','size','open','tilt','brow','wings','tip','root','mouth','lips']
_f=os.path.join(os.path.dirname(os.path.abspath(__file__)),'women.json'); WOMEN=json.load(open(_f)) if os.path.exists(_f) else {}
def teeth(h):
    if not hasattr(h,'_teeth'): own=np.zeros(len(h.pos)); np.maximum.at(own,h.hv,(h.part>1.5)&(h.part<2.5)); s=np.where(h.skin)[0]; h._teeth=h.allp[s][own[s]>0]
    return h._teeth
def curve(p,x): p=np.array(p,float); return PchipInterpolator(p[:,0],p[:,1])(np.clip(x,p[0,0],p[-1,0]))
def shaped(h,V,cheek=0,jaw=0,chin=0,down=0,nose=0,apart=0,size=0,open=0,tilt=0,brow=0,wings=0,tip=0,root=0,mouth=0,lips=0,corner=0):
    mm=.001; m=h.marks; s=np.sign(V[:,0]); X=np.abs(V[:,0]); e=middle(h,V); ch=V[m['chin']][1]; su=V[m['sub']][1]; y=V[:,1]
    keep=1-near_eye(V,e,.0175,.0275)
    if cheek or jaw or chin:   # how much further out at every height, nothing on the nose, the lips and the eyes themselves
        d=curve([(ch-.045,0),(ch-.004,chin*.8),(ch+.014,chin),(ch+.032,jaw),(e[1]-.022,cheek),(e[1]+.02,cheek*.75),(e[1]+.09,cheek*.45)],y); a=curve([(ch,.004),(ch+.016,.010),(ch+.034,.020),(e[1],.020)],y); b=curve([(ch,.026),(ch+.016,.032),(ch+.034,.046),(e[1],.052)],y)
        V=V+np.c_[s*d*ss(0,1,(X-a)/(b-a))*keep*h.fade*mm,0*d,0*d]
    if down or nose: V=V-np.c_[0*y,curve([(ch-.05,down*.6),(ch,down),(su-.012,nose*.55+down*.45),(su,nose),(e[1]-.012,0),(e[1],0)],y)*(.3+.7*ss(-.005,.075,V[:,2]))*h.fade*mm,0*y]
    if apart or size: e=middle(h,V); w=near_eye(V,e,.0185,.036)[:,None]; c=np.c_[s*e[0],np.full(len(s),e[1]),np.full(len(s),e[2])]; V=V+w*(np.c_[s*apart*mm,0*s,-0*s]+(V-c)*size*.01)
    if brow or open or tilt: V=finish.eyes_own(h,V,brow=brow,up=open,down=open*.35,outer=tilt,inner=-tilt*.45)
    if wings or tip or root: V=SM.nose(h,V,root=root,bridge=root*.6,tip=(0,tip),wings=wings*.01)
    if mouth: t=teeth(h); V[t]=V[t]*[1+min(mouth,0)/26,1,1]-[0,0,.0011]   # (the teeth don't go with the lips: as much narrower as the mouth, and a little further in, or they come out at its corners in a smile)
    if mouth or lips or corner: V=finish.mouth(h,V,wide=mouth,up=lips*.8,low=lips,corner=corner,soft=0)
    return V
def lift(h,k,D):
    q=WOMEN.get(k) if h.who=='her' else None
    return h.level(shaped(h,h.head0+D,**q)-h.head0) if q else D
