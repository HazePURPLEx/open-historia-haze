"""siren_1_read.py model.glb, in an empty folder: the model welded, and its three pictures"""
import sys
import numpy as np, json,struct,io; from PIL import Image
d=open(sys.argv[1],'rb').read(); n=struct.unpack('<I',d[12:16])[0]; j=json.loads(d[20:20+n]); b=d[28+n:]
def acc(i):
    a=j['accessors'][i]; v=j['bufferViews'][a['bufferView']]; t={5126:'<f4',5125:'<u4',5123:'<u2'}[a['componentType']]; k={'SCALAR':1,'VEC2':2,'VEC3':3}[a['type']]; return np.frombuffer(b,t,a['count']*k,v.get('byteOffset',0)+a.get('byteOffset',0)).reshape(-1,k)
p=j['meshes'][0]['primitives'][0]; P=acc(p['attributes']['POSITION']).astype(float); UV=acc(p['attributes']['TEXCOORD_0']).astype(float); I=acc(p['indices']).reshape(-1,3).astype(int)
q,ix=np.unique(np.round(P*1e5).astype(int),axis=0,return_inverse=True); T=ix.reshape(-1)[I]; V=np.zeros((len(q),3)); V[ix.reshape(-1)]=P
np.savez('raw.npz',P=V,T=T,UV=UV[I])
for k in range(3): v=j['bufferViews'][j['images'][k]['bufferView']]; im=Image.open(io.BytesIO(b[v.get('byteOffset',0):v.get('byteOffset',0)+v['byteLength']])); print(im.size); im.convert('RGB').save(f'im{k}.jpg',quality=95)
