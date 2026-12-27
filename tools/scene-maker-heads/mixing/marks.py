"""The marks of a face (478 places, from its picture straight ahead), found on the head itself."""
import os,sys,numpy as np,cv2; R=os.environ['MIX_REPO']+'/'; sys.path[:0]=[R+'tools/scene-maker-heads',R+'tools/scene-maker-clothes']; sys.dont_write_bytecode=True
from find import front; from lids import unpack
P=R+'public/scene-maker/assets/people/'
def load(key):
    h,a,_=unpack(P+key+'.head.bin'); return dict(meta=h['meta'],p=a['pos'].astype(float),n=a['nor']/127.,uv=a['uv']/65535.,I=a['I'].astype(int),dark=a['dark'] if 'dark' in a else None,C=cv2.imread(P+key+'.head-c.webp'),S=cv2.imread(P+key+'.head-n.webp'))
def marks(key,H,px=200):
    import mediapipe as mp; from mediapipe.tasks import python as t; from mediapipe.tasks.python import vision as v
    y0,y1,w=-4.6,4.4,3.6; img,Z=front(H['p'],H['uv'],H['I'],H['C'],y0,y1,w,px)
    # (a little light, or a face without shadow has no nose)
    zz=cv2.GaussianBlur(np.where(Z>-9,Z,-1).astype(np.float32),(0,0),2); gx,gy=np.gradient(zz,axis=1)*px,-np.gradient(zz,axis=0)*px; nz=1/np.sqrt(1+gx**2+gy**2); lit=np.clip(.35+.75*(nz*.8+(-gy)*nz*.45),0,1.1); pic=np.where((Z>-9)[...,None],(img*lit[...,None]).clip(0,255),110).astype(np.uint8)
    d=v.FaceLandmarker.create_from_options(v.FaceLandmarkerOptions(base_options=t.BaseOptions(model_asset_path='model/face.task'),num_faces=1)); r=d.detect(mp.Image(image_format=mp.ImageFormat.SRGB,data=cv2.cvtColor(pic,cv2.COLOR_BGR2RGB).copy())); L=r.face_landmarks[0]; h,W=pic.shape[:2]; q=np.array([[l.x*W,l.y*h] for l in L]); out=pic.copy()
    for a,b in q: cv2.circle(out,(int(a),int(b)),2,(0,255,0),-1)
    cv2.imwrite(f'marks-{key}.jpg',out); return np.c_[q[:,0]/px-w,y1-q[:,1]/px],Z,(y0,y1,w,px)
if __name__=='__main__':
    for k in sys.argv[1:]: H=load(k); q,_,_=marks(k,H); np.save(f'marks-{k}.npy',q); print(k,q[[468,473,61,291,1,152,10,33,263]].round(3).tolist())
