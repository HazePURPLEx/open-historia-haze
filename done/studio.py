"""Looking at the hair: the heads, the light and the camera (render.c does the work)."""
import numpy as np, ctypes as C, os, subprocess, cv2
HERE=os.path.dirname(os.path.abspath(__file__)); ROOT=os.path.dirname(HERE)
_so=os.path.join(HERE,'render.so')
if not os.path.exists(_so) or os.path.getmtime(_so)<os.path.getmtime(os.path.join(HERE,'render.c')): subprocess.check_call(['gcc','-O3','-march=native','-ffast-math','-fopenmp','-shared','-fPIC',os.path.join(HERE,'render.c'),'-o',_so,'-lm'])
L=C.CDLL(_so); fp=C.POINTER(C.c_float); ip=C.POINTER(C.c_int); bp=C.POINTER(C.c_uint8)
class M_(C.Structure): _fields_=[('nv',C.c_int),('nf',C.c_int),('V',fp),('N',fp),('T',fp),('uv',fp),('ex',fp),('F',ip)]
f32=lambda a:np.ascontiguousarray(a,np.float32); F=lambda a:a.ctypes.data_as(fp)
L.set_hair.argtypes=[C.c_float]*4
L.render.argtypes=[C.POINTER(M_),C.c_int,fp,fp,C.c_float,C.c_int,C.c_int,C.c_int,fp,C.c_int,fp,C.c_float,bp,C.c_int]
L.openness.argtypes=[C.POINTER(M_),C.c_int,fp,fp,C.c_int,C.c_int,fp,C.c_float,C.c_float,fp]
def mesh(V,N,F_,ex,T=None,uv=None):
    k=[f32(V),f32(N),None if T is None else f32(T),None if uv is None else f32(uv),f32(ex),np.ascontiguousarray(F_,np.int32)]
    m=M_(len(V),len(F_),F(k[0]),F(k[1]),F(k[2]) if T is not None else None,F(k[3]) if uv is not None else None,F(k[4]),k[5].ctypes.data_as(ip)); m._k=k; return m
def arr(ms): a=(M_*len(ms))(*ms); a._k=ms; return a
def set_tex(t): t=np.ascontiguousarray(t,np.uint8); L.set_tex(t.ctypes.data_as(bp),t.shape[0])
def ball(c,r,n=24):
    a,b=np.meshgrid(np.linspace(0,np.pi,n),np.linspace(0,2*np.pi,2*n+1)); d=np.stack([np.sin(a)*np.cos(b),np.sin(a)*np.sin(b),np.cos(a)],2).reshape(-1,3); i=np.arange(n*(2*n+1)).reshape(2*n+1,n); q=[]
    A,B,C_,D=i[:-1,:-1].ravel(),i[1:,:-1].ravel(),i[:-1,1:].ravel(),i[1:,1:].ravel(); return c+d*r,d,np.r_[np.stack([A,B,C_],1),np.stack([B,D,C_],1)]
CEN=np.float32([0,-.10,-.02]); RAD=.42
class Sitter:
    def __init__(s,who):
        d=s.d=dict(np.load(os.path.join(ROOT,f'head-{who}.npz'))); s.who=who; s.V,s.N,s.F=d['V'],d['N'],d['F']; s.eyes=[]
        for e in d['eyes']: s.eyes.append(ball(e,.0118))
        s.face=f32([who=='him',(d['lipU'][1]+d['lipL'][1])/2*.5+d['cornerL'][1]*.5,d['lipTop'][1]+.0012,d['lipBot'][1]+.0005,d['cornerL'][0]+.001,d['lipL'][2],d['brow'],abs(d['eyes'][0][0]),1.]); s.ey=np.float32([[*e,.0118] for e in d['eyes']])
    def skin(s,ao=None):
        ms=[mesh(s.V,s.N,s.F,np.c_[np.ones(len(s.V)) if ao is None else ao,np.zeros((len(s.V),3))])]; 
        for V,N,F_ in s.eyes: ms.append(mesh(V,N,F_,np.tile([1.,0,0,2],(len(V),1))))
        return ms
def hairmesh(m): n=len(m['V']); return mesh(m['V'],m['N'],m['F'],np.c_[m['depth'],m['rand'],m['loose'],np.ones(n)],m['T'],m['uv'])
def openness(ms,X,XN=None,dirs=160,soft=90.):
    o=np.zeros(len(X),np.float32); x=f32(X); n=None if XN is None else f32(XN); L.openness(arr(ms),len(ms),F(x),None if n is None else F(n),len(X),dirs,F(CEN),RAD,soft,F(o)); return o
VIEW={'front':0,'three':38,'side':90,'back':180}
KEY=[(.55,.62,.85,2.30,2.18,2.02,.16),(-.85,.25,.55,.62,.68,.78,.30),(-.35,.65,-.95,1.35,1.32,1.30,.20)] # towards each light, its colour, how large it is; turned with the camera
def shoot(sit,hair,view,W=480,H=600,passes=32,mode=0,frame='head',col=(.090,.043,.022),shine=1.,cut=0,ao=None,dy=0.,zoom=1.,to=None,shift=0.):
    a=np.radians(VIEW.get(view,view)); L.set_cut(cut); L.set_hair(*col,shine); L.set_face(F(sit.face),len(sit.face),F(f32(sit.d['lids'].reshape(-1,3)[:50])),50); L.set_eyes(F(sit.ey))
    ty,ds={'head':(.045,1.28),'bust':(-.055,1.78),'long':(-.10,2.2)}[frame]; ty+=dy; t=np.array([0,ty,-.012-shift*abs(np.sin(a))]) if to is None else np.array(to); ds/=zoom; el=np.radians(4 if view!='back' else 8); d=np.array([np.sin(a)*np.cos(el),np.sin(el),np.cos(a)*np.cos(el)]); eye=f32(t+d*ds)
    R=np.array([[np.cos(a),0,np.sin(a)],[0,1,0],[-np.sin(a),0,np.cos(a)]]); lt=[]
    for l in KEY: lt+=[*(R@np.array(l[:3])),*l[3:]]
    lt=f32(lt); ms=sit.skin(ao)+([hairmesh(hair)] if hair is not None else []); o=np.zeros((H,W,3),np.uint8); L.render(arr(ms),len(ms),F(eye),F(f32(t)),15.5,W,H,passes,F(lt),len(KEY),F(CEN),RAD,o.ctypes.data_as(bp),mode); return o
def save(p,im): cv2.imwrite(p,im[...,::-1])
