"""The evening dress out of its file: the skirt, the top (the biggest two of its pieces), each whole; and its pictures. python3 evening_1_read.py evening-dress.glb"""
import io,json,struct,sys; import numpy as np; from PIL import Image; from scipy.spatial import cKDTree; import scipy.sparse as sp; from scipy.sparse.csgraph import connected_components
b=open(sys.argv[1],'rb').read(); n=struct.unpack('<I',b[12:16])[0]; j=json.loads(b[20:20+n]); B=b[28+n:]; views=j['bufferViews']; pr=j['meshes'][0]['primitives'][0]
def acc(i):
    a=j['accessors'][i]; v=views[a['bufferView']]; c={'SCALAR':1,'VEC2':2,'VEC3':3}[a['type']]; t={5126:np.float32,5125:np.uint32,5123:np.uint16}[a['componentType']]; o=v.get('byteOffset',0)+a.get('byteOffset',0); return np.frombuffer(B,t,a['count']*c,o).reshape(-1,c)
P=acc(pr['attributes']['POSITION']).astype(float); U=acc(pr['attributes']['TEXCOORD_0']).astype(float); I=acc(pr['indices']).reshape(-1,3).astype(int)
_,first,back=np.unique(np.round(P,5),axis=0,return_index=True,return_inverse=True); P=P[first]; T=back.ravel()[I]; ok=(T[:,0]!=T[:,1])&(T[:,1]!=T[:,2])&(T[:,0]!=T[:,2]); T,I=T[ok],I[ok]
l=connected_components(sp.coo_matrix((np.ones(len(T)*2),(np.r_[T[:,0],T[:,1]],np.r_[T[:,1],T[:,2]])),(len(P),)*2),False)[1][T[:,0]]; u,c=np.unique(l,return_counts=True); two=u[np.argsort(-c)][:2]; two=sorted(two,key=lambda k:P[T[l==k]][...,1].mean()); d={}
for k,name in zip(two,('skirt','top')): t=T[l==k]; a,i=np.unique(t,return_inverse=True); d[name+'_P']=P[a]; d[name+'_T']=i.reshape(-1,3); d[name+'_UV']=U[I[l==k]]
np.savez('parts.npz',**d); print({k:v.shape for k,v in d.items()})
m=j['materials'][pr['material']]; p=m['pbrMetallicRoughness']; at=lambda t:j['images'][j['textures'][t['index']].get('source',j['textures'][t['index']].get('extensions',{}).get('EXT_texture_webp',{}).get('source'))]
for k,t in enumerate((p['baseColorTexture'],p['metallicRoughnessTexture'],m['normalTexture'])): v=views[at(t)['bufferView']]; im=Image.open(io.BytesIO(B[v.get('byteOffset',0):v.get('byteOffset',0)+v['byteLength']])).convert('RGB'); im.save(f'im{k}.jpg',quality=95); k or im.resize((1024,1024),Image.LANCZOS).save('small.jpg',quality=92)
