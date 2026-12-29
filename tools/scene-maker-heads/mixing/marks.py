"""The marks of a face (478 places, from its picture straight ahead), found on the head itself."""
import os,sys,json,numpy as np,cv2; R=os.path.dirname(os.path.abspath(__file__))+'/../../../'; WORK=os.environ.get('MIX_WORK','/tmp/heads-mixing')+'/'; os.makedirs(WORK,exist_ok=True); sys.path[:0]=[R+'tools/scene-maker-heads',R+'tools/scene-maker-clothes']; sys.dont_write_bytecode=True
from find import front; from lids import unpack
P=R+'public/scene-maker/assets/people/'; HEADS=json.load(open(R+'tools/scene-maker-heads/heads.json'))
def load(key):
    h,a,_=unpack(P+key+'.head.bin'); return dict(meta=h['meta'],p=a['pos'].astype(float),n=a['nor']/127.,uv=a['uv']/65535.,I=a['I'].astype(int),dark=a['dark'] if 'dark' in a else None,C=cv2.imread(P+key+'.head-c.webp'),S=cv2.imread(P+key+'.head-n.webp'))
def marks(key,H,px=200):
    import mediapipe as mp; from mediapipe.tasks import python as t; from mediapipe.tasks.python import vision as v
    y0,y1,w=-4.6,4.4,3.6; img,Z=front(H['p'],H['uv'],H['I'],H['C'],y0,y1,w,px)
    # (a little light, or a face without shadow has no nose)
    zz=cv2.GaussianBlur(np.where(Z>-9,Z,-1).astype(np.float32),(0,0),2); gx,gy=np.gradient(zz,axis=1)*px,-np.gradient(zz,axis=0)*px; nz=1/np.sqrt(1+gx**2+gy**2); lit=np.clip(.35+.75*(nz*.8+(-gy)*nz*.45),0,1.1); pic=np.where((Z>-9)[...,None],(img*lit[...,None]).clip(0,255),110).astype(np.uint8)
    d=v.FaceLandmarker.create_from_options(v.FaceLandmarkerOptions(base_options=t.BaseOptions(model_asset_path=WORK+'face.task'),num_faces=1)); r=d.detect(mp.Image(image_format=mp.ImageFormat.SRGB,data=cv2.cvtColor(pic,cv2.COLOR_BGR2RGB).copy())); L=r.face_landmarks[0]; h,W=pic.shape[:2]; q=np.array([[l.x*W,l.y*h] for l in L]); out=pic.copy()
    for a,b in q: cv2.circle(out,(int(a),int(b)),2,(0,255,0),-1)
    cv2.imwrite(WORK+f'marks-{key}.jpg',out); return np.c_[q[:,0]/px-w,y1-q[:,1]/px],Z,(y0,y1,w,px)
def marksOf(key,H):
    """The same, worked out once (a head whose file has changed: anew)."""
    f=WORK+f'marks-{key}.npy'; own=P+key+'.head-c.webp'
    if not os.path.exists(f) or os.path.getmtime(f)<os.path.getmtime(own): np.save(f,marks(key,H)[0])
    return byHand(key,np.load(f))
# The marks that can be set by hand in heads.json, where the finder is wrong (a muzzle, very large eyes): `"marks": {"nose": [x, y], "mouth": [x, y], ...}`, measured on the model like `eye` and `mouth` there. What is on both
# sides is given for x above 0 and lies mirrored on the other side, or as two such pairs. All 478 go along with what is set, and those named here that aren't set stay where they were found.
BY_HAND=dict(brow=(334,105),eyeOut=(263,33),eyeIn=(362,133),eyeTop=(386,159),eyeLow=(374,145),bridge=(168,),nose=(1,),noseLow=(2,),nostril=(327,98),mouth=(291,61),lipTop=(0,),lips=(13,),lipLow=(17,),chin=(152,),cheek=(454,234))
def byHand(key,q,row=None):
    row=row or HEADS.get(key,{}); own=row.get('marks')
    if not own: return q
    odd=set(own)-set(BY_HAND)
    if odd: raise SystemExit(f'{key}: no such mark: {", ".join(sorted(odd))}. There are: {", ".join(BY_HAND)}')
    from scipy.interpolate import RBFInterpolator; e=row['eye']; at=lambda p:np.array([p[0]/e[0],(p[1]-e[1])/e[0]]); k=[];to=[]
    for n,ids in BY_HAND.items():
        v=own.get(n); two=v if v and isinstance(v[0],list) else v and [v,[-v[0],v[1]]]
        for i,j in enumerate(ids): k.append(j); to.append(at(two[i]) if v else q[j])
    return q+RBFInterpolator(q[k],np.array(to)-q[k],kernel='linear')(q)
