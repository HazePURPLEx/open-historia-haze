"""A Meshy file read in and stood straight: the middle between the eyes at 0,0 and half the distance between them 1, as our heads are measured."""
import os,sys,json,struct,numpy as np,cv2; HERE=os.path.dirname(os.path.abspath(__file__)); sys.path[:0]=[HERE,HERE+'/..']; sys.dont_write_bytecode=True
from raster import ras,view,spot; import cut
MARKS=os.environ.get('MIX_WORK','/tmp/heads-mixing')+'/face.task'
CEN=np.array([0,-.9,-2.6])   # the middle that the front of a head is unrolled round, from the bridge of the nose
def glb(path):
    """As head.glb, but the maps of slopes and of roughness may be missing."""
    b=open(path,'rb').read(); n=struct.unpack('<I',b[12:16])[0]; j=json.loads(b[20:20+n]); B=b[28+n:]; kind={5126:('<f4',4),5125:('<u4',4),5123:('<u2',2)}; size={'SCALAR':1,'VEC2':2,'VEC3':3}
    def acc(i): a=j['accessors'][i]; v=j['bufferViews'][a['bufferView']]; t,s=kind[a['componentType']]; k=size[a['type']]; assert v.get('byteStride',s*k)==s*k; return np.frombuffer(B,t,a['count']*k,v.get('byteOffset',0)+a.get('byteOffset',0)).reshape(-1,k)
    def pic(t): v=j['bufferViews'][j['images'][j['textures'][t['index']]['source']]['bufferView']]; o=v.get('byteOffset',0); return cv2.imdecode(np.frombuffer(B[o:o+v['byteLength']],np.uint8),1)
    p=j['meshes'][0]['primitives'][0]; m=j['materials'][p['material']]; r=m['pbrMetallicRoughness']; A=p['attributes']; f=lambda k: acc(A[k]).astype(float)
    return f('POSITION'),f('NORMAL'),f('TEXCOORD_0'),acc(p['indices']).reshape(-1,3).astype(np.int64),pic(r['baseColorTexture']),pic(m['normalTexture']) if 'normalTexture' in m else None,pic(r['metallicRoughnessTexture']) if 'metallicRoughnessTexture' in r else None
def marks(P,N,U,I,C,box,px):
    """The 478 marks of a face seen from in front, each with its depth."""
    import mediapipe as mp; from mediapipe.tasks import python as t; from mediapipe.tasks.python import vision as v
    im,Z=view(P,N,U,I,C,0,box,px); d=v.FaceLandmarker.create_from_options(v.FaceLandmarkerOptions(base_options=t.BaseOptions(model_asset_path=MARKS),num_faces=1)); r=d.detect(mp.Image(image_format=mp.ImageFormat.SRGB,data=cv2.cvtColor(im,cv2.COLOR_BGR2RGB).copy()))
    if not r.face_landmarks: raise SystemExit('no face found')
    h,w=im.shape[:2]; q=np.array([[l.x*w,l.y*h] for l in r.face_landmarks[0]]); i=q.round().astype(int).clip(0,[w-1,h-1]); z=Z[i[:,1],i[:,0]]; return np.c_[q[:,0]/px+box[0],box[3]-q[:,1]/px,z],z>-1e8,im
def straight(P,N,U,I,C,like=None,over=False):
    """Turned until its marks lie as those of `like` do, and measured by the irises. over: something lies over the face, so marks far off are left out and the middle goes by all the others. Returns P, N and the marks."""
    mid=(P.max(0)+P.min(0))/2; P=(P-mid)/np.ptp(P[:,1]); w=.5; box=(-w,w,-.52,.52); px=900
    for k in range(4):
        q,ok,im=marks(P,N,U,I,C,box,px); a,b=q[468],q[473]; ex=np.linalg.norm(a[:2]-b[:2])/2; m=(a+b)/2; P=(P-m)/ex; q=(q-m)/ex; box=(-3,3,-4.6,2.6); px=150
        if like is None:
            if k: break
            continue
        ok&=abs(q[:,2]-np.median(q[:,2]))<3; ok[468:]=False
        if over: e=np.linalg.norm(q-like-np.median((q-like)[ok],0),axis=1); ok&=e<2*np.median(e[ok])
        A,Bk=q[ok]-q[ok].mean(0),like[ok]-like[ok].mean(0); u,_,v=np.linalg.svd(A.T@Bk); R=(u@np.diag([1,1,np.sign(np.linalg.det(u@v))])@v).T; turn=np.degrees(np.arccos(np.clip((np.trace(R)-1)/2,-1,1)))
        if turn<.15: break
        P=P@R.T; N=N@R.T; print('turned',round(float(turn),2),'degrees')
    if over: m=np.array([np.median((q-like)[ok][:,0]),0,0]); P=P-m; q=q-m
    near=(abs(P[:,0])<.12)&(abs(P[:,1])<.15); z=P[near][:,2].max(); P=P-[0,0,z]; q=q-[0,0,z]; return P,N,q
def calm(P,N,I):
    """cut.calm, with the depth drawn by raster.py: lashes and stray hairs of the brows laid down on the skin."""
    s=open(cut.__file__).read(); s=s[s.index('def calm'):s.index('STEP=160')]; a=s.index('    for a,z in zip'); b=s.index('    Z[Z<-8]'); s=s[:a]+"    Z=np.maximum(Z,ras(np.c_[at(P),P[:,2]],I[on],h,w)[0].astype(np.float32))\n"+s[b:]; e=dict(np=np,sys=sys,ras=ras,STEP=cut.STEP,THIN=cut.THIN,OUT=cut.OUT); exec(s,e); return e['calm'](P,N,I,1.,0.)
def az(p):
    """The front of a head unrolled round CEN: how far to the side and up (in radians), and how far out."""
    d=p-CEN; r=np.linalg.norm(d,axis=1); a=np.arccos(np.clip(d[:,2]/r,-1,1)); h=np.hypot(d[:,0],d[:,1])+1e-12; return np.c_[a*d[:,0]/h,a*d[:,1]/h,r]
def back(q):
    a=np.hypot(q[:,0],q[:,1]); k=np.sin(a)/np.maximum(a,1e-9); return CEN+np.c_[q[:,2]*k*q[:,0],q[:,2]*k*q[:,1],q[:,2]*np.cos(a)]
