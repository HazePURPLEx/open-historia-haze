"""Every man's bones his own, so that anybody tells two of a family apart at a glance. finish.py calls `bones` on each family face before the lips, wings and eyes; build.py on his plain ones.
Millimetres, both sides alike:
 face, jaw, chin: the width at the cheekbones, at the corners of the jaw and at the chin, each side outwards · nose: longer, what is below goes down with it · lip: the space under it taller · tall: the chin lower
 apart: each eye outwards · eye: the eye with its lids larger (a share) · root, bridge, hump, tip, out, wings, thin: as in sculpt_mideast.py nose()
 and what is added to LIPS and EYES of finish.py: mouth (wide), lips (the red taller), open, tilt, brow
BONES is worked out, not typed: AIM says what each head should measure (as tools/scene-maker-faces/alike.mjs measures it), and `python3 bones.py [family ...]` finds the millimetres and prints them."""
import json, os; from lab import *
HERE=os.path.dirname(os.path.abspath(__file__))
def frame(h,P):
    """where things are on a face, metres"""
    m=h.marks; e=P[h.ev]; e=e[h.head0[h.ev,0]>0]; e=(e.min(0)+e.max(0))/2; L={k:np.abs(P[v])*[1,1,np.sign(P[v,2]) or 1] for k,v in m.items()}; L['eye']=e; return L
def bones(h,V,face=0,jaw=0,chin=0,nose=0,lip=0,tall=0,apart=0,eye=0,**_):
    L=frame(h,V); e,sub,cor,ch,ear,wing=L['eye'],L['sub'],L['cornerL'],L['chin'],L['earLowL'],L['wingL']; P=V.copy(); s=np.sign(h.head0[:,0]); x=np.abs(V[:,0]); y,z=V[:,1],V[:,2]; mm=1e-3
    # the eyes, whole, with the skin round them
    q=np.c_[x-e[0],y-e[1],(z-e[2])*.7]; r=np.linalg.norm(q*[1,1.05,1],axis=1); k=ss(.036,.0165,r)*ss(.002,.012,x); P[:,0]+=s*k*(apart*mm+eye*q[:,0]); P[:,1]+=k*eye*q[:,1]; P[:,2]+=k*eye*(z-e[2])
    # how wide the face is, by height: temples, cheekbones, corners of the jaw, chin
    jy=ch[1]+.034; cy=e[1]-.022; ty=ch[1]+.012; h_=[ch[1]-.050,ch[1]-.012,ty,jy,cy,e[1]+.012,e[1]+.045,e[1]+.085]
    from scipy.interpolate import PchipInterpolator as PI
    amt=PI(h_,[0,.55*chin+.1*jaw,chin,jaw,face,.80*face,.45*face,0])(np.clip(y,h_[0],h_[-1])); lo=PI([h_[0],ty,jy,cy,h_[-1]],[.0,.0,.014,.020,.020])(np.clip(y,h_[0],h_[-1])); hi=PI([h_[0],ty,jy,cy,h_[-1]],[.026,.020,.046,.060,.060])(np.clip(y,h_[0],h_[-1]))
    w=np.clip((x-lo)/(hi-lo),0,1); w=w*w*(3-2*w)*ss(ear[2]-.060,ear[2]-.010,z)*(1-ss(.030,.014,r)); c=np.linalg.norm(np.c_[x-cor[0],(y-cor[1]),(z-cor[2])*.6],axis=1); w*=ss(.004,.026,c)*np.where((x<cor[0]*1.05)&(np.abs(y-cor[1])<.016),0,1); P[:,0]+=s*w*amt*mm
    # how long: each part by itself, and what is below goes with it
    a=ss(e[1]-.009,sub[1]+.001,y); f=ss(ear[2]+.004,ear[2]+.052,z); down=a*nose+ss(sub[1]+.001,cor[1]+.006,y)*lip+ss(cor[1]-.008,ch[1]+.010,y)*tall; P[:,1]-=down*f*ss(ch[1]-.070,ch[1]-.012,y)*mm
    return P
def noseway(h,V,d):
    import sculpt_mideast as SM
    if not hasattr(h,'face_pts'): h.face_pts=np.unique(h.F); h.lid_edges=lids(h)
    n={k:d[k] for k in('root','bridge','hump','wings','thin','ball') if d.get(k)}; t=(d.get('tip',0),d.get('out',0)); return SM.nose(h,V,tip=t,**n) if n or any(t) else V
# the same places alike.mjs measures, and the same sums (the chin always the chin itself, the mouth's corner the one that is seen)
PTS=None
def points(h):
    global PTS
    if PTS is None:
        PTS={k:h.allp[np.array(v)] for k,v in json.load(open(os.path.join(HERE,'bones_points.json'))).items()}; PTS={k:v[v<h.N0] if v.ndim else v for k,v in PTS.items()}
    return PTS
def measure(h,V):
    p=points(h); L=frame(h,V); e=L['eye']; f=p['face']; X,Y,Z=V[f].T; mid=f[np.abs(X)<.0035]; m=V[mid]; T=lambda k:V[int(p[k])]; pick=lambda c,by:m[c][np.argmax(by(m[c]))]
    lt,ll=T('lipTop')[1],T('lipLow')[1]; lp=(lt+ll)/2; tip=pick((m[:,1]<e[1]-.012)&(m[:,1]>lp+.008),lambda q:q[:,2]); br=pick(np.abs(m[:,1]-e[1]-.004)<.014,lambda q:-q[:,2]); un=L['sub']; c=pick((m[:,1]<lp-.02)&(m[:,2]>L['chin'][2]-.012),lambda q:-q[:,1])
    wide=lambda y,back:2*np.abs(X[(np.abs(Y-y)<.006)&(Z>e[2]-back)]).max(); cheek,jaw,chin=wide(e[1]-.022,.040),wide(c[1]+.032,.040),wide(c[1]+.014,.020); t=T('brow')[1]-c[1]; i,o=T('inner'),T('outer'); ew=np.linalg.norm(o-i); up=lambda k:min(V[p[k]],key=lambda v:abs(v[0]-e[0]))[1]; mo=2*L['cornerL'][0]
    return dict(wh=cheek/t,jaw=jaw/cheek,chin=chin/jaw,apart=2*e[0]/cheek,open=(up('U')-up('W'))/ew,tilt=np.degrees(np.arctan2(o[1]-i[1],o[0]-i[0])),eye=ew/cheek,brow=(T('brow')[1]-e[1])/t,nosel=(br[1]-un[1])/t,nosew=2*T('wing')[0]/cheek,out=(tip[2]-un[2])/t,bridge=(br[2]-e[2])/t,mouth=mo/cheek,lips=(lt-ll)/mo,chinh=(lp-c[1])/t)
def apart(a,b): return [k for k in a if (abs(a[k]-b[k])>=2.5 if k=='tilt' else abs(a[k]-b[k])>=.08*max(abs(a[k]),abs(b[k]),.02))]
M_='wh jaw chin apart open tilt eye brow nosel nosew out bridge mouth lips chinh'.split()
AIM={k:dict(zip(M_,v)) for k,v in dict(
 whiteStraight=(1.03,.885,0.74,.452,0.4,7,.200,0.134,0.44,0.24,0.122,.238,.340,0.48,.338),whiteBroad=(1.12,.94,.80,.438,.37,3,.186,.112,.405,.290,.130,.236,.352,.425,.350),
 whiteLean=(.93,.80,0.7,.470,.39,10,.196,0.12,0.46,0.216,.138,0.248,.316,0.5,.350),whiteGentle=(1.04,0.87,0.67,0.458,0.44,4,0.202,0.148,0.4,0.265,0.109,0.219,0.332,0.54,0.335),
 mideastLevant=(1,.90,0.72,.455,.42,8,.222,.138,0.44,0.233,.122,.258,.331,0.47,0.325),mideastPersian=(0.9,.83,0.69,.472,.39,4.5,.226,.152,0.485,0.21,.115,.262,.316,0.435,.322),
 mideastArabian=(1.00,.80,0.71,.462,.34,11.5,.214,.115,.455,.226,.135,.285,.346,.436,.358),mideastNorthInd=(1.11,0.94,0.8,.448,0.44,5,0.216,0.142,0.4,0.262,.122,0.23,0.362,0.56,0.345),
 mideastSouthInd=(1.10,0.85,.70,.446,0.395,9.5,0.21,.132,.395,.280,.096,.225,0.322,.594,0.325),
 eastasianClean=(1.04,.86,0.75,.472,.33,7.5,.214,.132,.445,0.224,0.098,.218,.326,0.45,.325),eastasianBroad=(1.13,.93,0.83,.470,.31,4,.206,.114,0.43,.262,.108,.208,.346,0.405,.350),
 eastasianLean=(0.93,.81,0.68,.462,.38,10.5,.210,0.145,.470,0.2,0.115,.232,.307,0.51,.345),eastasianOpen=(1.07,0.88,0.75,0.472,0.38,2.5,0.212,0.148,0.388,0.272,0.088,0.19,.331,0.51,0.33),
 africanSquare=(1.06,.93,0.755,.455,.38,7,.210,0.117,.425,.260,.110,.205,0.352,.512,.352),africanLean=(.92,.82,0.68,.464,.42,11,.220,.142,.465,.228,.118,.226,.322,.523,.338),
 africanBroad=(1.08,0.93,0.72,0.446,0.42,5,0.212,0.144,0.385,.300,0.078,0.182,.340,0.62,0.345),africanSharp=(1.00,0.87,0.68,.474,.32,14,.214,0.13,.435,.258,.092,.190,0.315,.578,0.342),
 square=(1.1,.95,.82,.450,.38,5,.194,.122,0.415,0.264,0.112,0.232,0.368,0.425,.352),lean=(0.98,0.785,0.68,.462,.43,10.5,.206,.134,.440,0.206,0.121,.250,.320,0.535,.338),
 long=(0.885,0.88,0.76,.448,.41,5,0.186,0.132,0.48,0.23,0.128,0.256,.340,0.415,0.36),round=(1.15,0.905,0.74,.446,0.42,4,0.202,0.135,0.39,0.268,0.096,0.208,.320,0.53,0.35),
 almond=(1.04,.84,0.8,.474,0.335,10.5,.216,0.138,.440,0.264,.098,0.21,.320,0.42,.306),full=(1.02,0.92,.70,.460,.43,8,.210,0.134,.365,.280,.075,.185,.343,.621,0.352),
 deep=(0.99,.88,0.72,.444,.36,7,.196,.118,0.47,.262,0.146,0.266,0.33,0.42,.330)).items()}
STEP=dict(face=2,jaw=2,chin=2,nose=2,lip=1.5,tall=2,apart=1,eye=.05,open=3,tilt=3,brow=1.5,bridge=1.5,out=1.5,wings=.08,mouth=1.5,lips=1); MOST=dict(face=7,jaw=7,chin=6,nose=5,lip=2.5,tall=5,apart=2.5,eye=.10,open=9,tilt=8,brow=4,bridge=4,out=4,wings=.22,mouth=3.5,lips=3.2)
def solve(h,k,D):
    """the millimetres that bring a head to its AIM, no further than looks like a man"""
    import finish; ks=list(STEP); s=np.array([STEP[q] for q in ks]); most=np.array([MOST[q] for q in ks])/s; near=np.array([.025,.03,.03,.012,.04,.08,.03,.04,.025,.03,.04,.035,.03,.035,.035]); aim=np.array([AIM[k][m] for m in M_]); size=np.where(np.array(M_)=='tilt',10,aim)
    go=lambda p:np.array(list(measure(h,h.head0+finish.finish(h,k,D,dict(zip(ks,p*s)))).values()))/size/near; a=aim/size/near; p=np.zeros(len(ks)); g=go(p); J=np.stack([go(np.eye(len(ks))[i])-g for i in range(len(ks))],1)
    for _ in range(4): R=np.eye(len(ks))*.22; q=np.linalg.solve(J.T@J+R.T@R,J.T@(a-g+J@p)); p=np.clip(q,-most,most); g=go(p)
    return {q:round(float(v),3 if q in('eye','wings') else 1) for q,v in zip(ks,p*s) if abs(v)>.004},g*near*size
BONES=dict(
 whiteStraight=dict(face=-0.1,jaw=-1.1,chin=1.2,nose=3.4,lip=-2.5,tall=-0.1,apart=0.3,eye=0.021,open=0.3,tilt=-1,brow=1,bridge=-0.4,out=0.9,wings=-0.08,mouth=-0.2,lips=-0.1),
 whiteBroad=dict(face=0.6,jaw=1.3,chin=5.4,nose=-2.7,lip=0.1,tall=-0.3,apart=0.4,eye=0.02,open=-1.1,tilt=0.4,brow=-0.5,bridge=-1.7,out=-0.9,wings=-0.076,mouth=0.1,lips=-1.3),
 whiteLean=dict(face=-0.8,jaw=-1.9,chin=-3.2,nose=5,lip=-2.5,tall=0.8,apart=0.4,open=-1.1,tilt=0.9,brow=0.1,bridge=1.6,out=2.4,wings=-0.22,mouth=-1.7,lips=-2.1),
 whiteGentle=dict(face=-0.9,jaw=1,chin=-1.4,nose=-1.9,lip=0.1,tall=-0.1,apart=0.3,eye=-0.018,open=-0.9,tilt=-2.3,brow=-1.1,bridge=-1.4,out=1,wings=-0.096,mouth=-0.6,lips=1),
 mideastLevant=dict(face=-0.5,jaw=-1,chin=-3,nose=-0.3,lip=2.5,tall=-0.6,apart=-0.4,eye=0.009,open=-0.6,tilt=-1.7,brow=0.6,bridge=1.4,out=0.3,wings=0.018,mouth=-1.1),
 mideastPersian=dict(face=-3.1,jaw=-3.6,chin=-4.3,nose=-1,lip=-0.4,tall=0.9,apart=-1.5,eye=-0.046,open=-0.2,tilt=-1.7,brow=0.4,bridge=2.9,out=-0.1,wings=-0.122,mouth=-3.5,lips=-3.2),
 mideastArabian=dict(face=-3.4,jaw=-5.4,chin=-3.7,nose=-2.3,lip=-0.5,tall=1,apart=-1.5,eye=-0.083,open=-0.2,tilt=-0.4,brow=-0.2,bridge=4,out=1.5,wings=-0.075,mouth=-1.3,lips=-2.9),
 mideastNorthInd=dict(face=3.8,jaw=6.6,chin=6,nose=-0.9,lip=0.9,tall=2.6,apart=1.7,eye=0.026,open=-0.1,tilt=-6.1,brow=-0.8,bridge=-4,out=0.7,wings=0.135,mouth=2.8,lips=3.2),
 mideastSouthInd=dict(face=2.1,jaw=0.1,chin=-3,nose=0.1,lip=2.5,tall=-3.3,apart=1,eye=-0.023,open=0.4,tilt=1.5,brow=-0.8,bridge=-4,out=-0.2,wings=0.211,mouth=-0.4,lips=2.8),
 eastasianClean=dict(face=-0.1,jaw=0.8,chin=0.2,nose=-0.2,lip=0.3,tall=1,apart=-0.2,eye=-0.011,open=1,tilt=1.6,brow=0.5,bridge=0.2,out=0.1,mouth=-2,lips=-0.3),
 eastasianBroad=dict(face=-0.3,jaw=1.5,chin=6,nose=-1.5,lip=-2.5,tall=1.5,apart=-0.3,eye=-0.042,open=-0.6,tilt=-0.9,brow=-0.8,bridge=-2.5,out=2.6,wings=0.055,mouth=-0.8,lips=-1.1),
 eastasianLean=dict(face=-2.2,jaw=-3,chin=-6,nose=2.8,lip=-2.5,tall=4.6,apart=-1.6,eye=-0.043,open=1.7,tilt=8,brow=1,bridge=4,out=4,wings=-0.165,mouth=-3.5,lips=-1.6),
 eastasianOpen=dict(face=-0.4,jaw=2.2,chin=0.7,nose=-2.7,lip=0.7,apart=-0.1,eye=-0.023,open=-1,tilt=-1.9,brow=-1.8,bridge=1.5,out=2.8,wings=0.017,mouth=-1.7),
 africanSquare=dict(face=-0.9,jaw=1.6,chin=6,nose=1.7,lip=-2.5,tall=-2.1,apart=-0.7,eye=-0.034,open=0.2,tilt=-3.5,brow=-2.6,bridge=-1.6,out=3.8,wings=0.021,mouth=-0.4,lips=0.9),
 africanLean=dict(face=-3.6,jaw=-4.6,chin=-1.9,nose=-2.5,lip=-1,tall=-1.3,apart=-1.5,eye=-0.046,open=0.1,tilt=-0.8,brow=-0.9,bridge=0.6,out=3.8,wings=-0.096,mouth=-2.9,lips=-1.8),
 africanBroad=dict(face=0.9,chin=3.2,nose=0.8,lip=-1.5,tall=-2.1,apart=-0.1,eye=-0.025,open=-2,tilt=-2.6,brow=-3.1,bridge=-0.9,out=3,wings=0.115,mouth=-0.9,lips=3.1),
 africanSharp=dict(face=-1.2,jaw=0.6,chin=1.4,nose=2.6,lip=-2.5,apart=-0.1,eye=-0.024,open=-0.2,tilt=-1.3,brow=-0.3,bridge=0.3,out=4,wings=-0.039,mouth=-2.6,lips=0.5),
 square=dict(face=0.1,jaw=2.1,chin=6,nose=-1,lip=-1.7,tall=-0.8,apart=-0.1,eye=-0.019,open=-2.5,tilt=-5.2,brow=-2.4,bridge=-1.1,out=0.2,wings=0.1,mouth=1,lips=0.1),
 lean=dict(face=-2.6,jaw=-3.9,chin=-4.3,nose=-5,lip=2.5,tall=3.4,apart=-0.4,eye=-0.021,open=-1.3,brow=0.3,bridge=4,out=1,wings=-0.089,mouth=-0.4,lips=-1.5),
 long=dict(face=-5.7,jaw=-3.9,chin=-0.2,nose=-1.8,lip=-2.5,tall=1.1,apart=-2.4,eye=-0.1,open=-3.2,tilt=-4.6,brow=-0.9,bridge=4,out=1,wings=-0.093,mouth=-0.8,lips=-3.2),
 round=dict(face=3.6,jaw=7,chin=6,nose=0.6,lip=-2.1,tall=5,apart=1.9,eye=0.034,open=-1,tilt=-4.6,brow=-2.5,bridge=-3.5,out=-1.9,wings=0.135,mouth=-0.4,lips=2.5),
 almond=dict(face=-0.4,jaw=-1,chin=3.4,nose=1.7,lip=0.6,tall=2,eye=0.026,open=-2.6,tilt=7,brow=-0.7,bridge=-2.2,out=0.2,wings=0.051,mouth=-1.1,lips=-3.1),
 full=dict(face=-0.4,jaw=-0.8,chin=1.2,nose=-1.6,lip=1.5,apart=-0.1,eye=-0.01,open=-0.5,brow=-1.3,bridge=-0.5,out=2.5,wings=0.134,mouth=1.2,lips=0.2),
 deep=dict(face=-5.6,jaw=-3.8,chin=-2.3,nose=-1.4,lip=1.2,tall=0.8,apart=-2.2,eye=-0.1,open=-5.1,tilt=-0.9,brow=-2.1,bridge=4,out=1.8,wings=-0.034,mouth=-1,lips=-3.1))
if __name__=='__main__':
    import family, importlib, defs; h=Head('him')
    for f in sys.argv[1:] or('white','mideast','eastasian','african','plain'):
        for k,L in(defs.HIM if f=='plain' else importlib.import_module('family_'+f).HIM).items(): D=family.modelled(f,h,k,L); b,m=solve(h,k,D); print(f" {k}=dict({','.join(f'{a}={v:g}' for a,v in b.items() if v)}),",flush=True)
