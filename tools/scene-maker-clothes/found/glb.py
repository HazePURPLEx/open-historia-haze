import json,struct,numpy as np,io
from PIL import Image
Image.MAX_IMAGE_PIXELS=None
def read(p,images=True):
    r=open(p,'rb').read(); n=struct.unpack('<I',r[12:16])[0]; j=json.loads(r[20:20+n]); B=r[28+n:]
    def acc(i):
        a=j['accessors'][i]; v=j['bufferViews'][a['bufferView']]; t={5126:'<f4',5125:'<u4',5123:'<u2',5121:'u1'}[a['componentType']]; k={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4}[a['type']]; o=v.get('byteOffset',0)+a.get('byteOffset',0); return np.frombuffer(B,t,a['count']*k,o).reshape(-1,k)
    out=[]
    for m in j['meshes']:
        for q in m['primitives']: at=q['attributes']; out.append((acc(at['POSITION']).astype(float),acc(at['NORMAL']).astype(float) if 'NORMAL' in at else None,acc(at['TEXCOORD_0']).astype(float) if 'TEXCOORD_0' in at else None,acc(q['indices']).reshape(-1,3).astype(np.int64)))
    im=[]
    for i in j.get('images',[]):
        v=j['bufferViews'][i['bufferView']]; o=v.get('byteOffset',0); im.append((i.get('mimeType'),B[o:o+v['byteLength']]))
    return j,out,im
