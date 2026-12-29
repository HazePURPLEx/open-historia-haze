import numpy as np,json,struct
def write(path,meshes,images=()):
    """meshes: list of dict(P,T,N?,U?,C? colour hex tuple,img? index)"""
    B=b'';views=[];acc=[];ms=[];mats=[];
    def add(a,ct,ty,mm=False):
        nonlocal B; B+=b'\0'*(-len(B)%4); views.append(dict(buffer=0,byteOffset=len(B),byteLength=a.nbytes)); B+=a.tobytes(); d=dict(bufferView=len(views)-1,componentType=ct,count=len(a) if ty!='SCALAR' else a.size,type=ty)
        if mm: d.update(min=a.min(0).tolist(),max=a.max(0).tolist())
        acc.append(d); return len(acc)-1
    nodes=[]
    for k,m in enumerate(meshes):
        P=np.asarray(m['P'],'<f4');T=np.asarray(m['T'],'<u4'); N=m.get('N')
        if N is None:
            N=np.zeros(P.shape); f=np.cross(P[T[:,1]]-P[T[:,0]],P[T[:,2]]-P[T[:,0]]); [np.add.at(N,T[:,c],f) for c in range(3)]; N/=np.maximum(np.linalg.norm(N,axis=1,keepdims=True),1e-12)
        at=dict(POSITION=add(P,5126,'VEC3',True),NORMAL=add(np.asarray(N,'<f4'),5126,'VEC3'))
        if m.get('U') is not None: at['TEXCOORD_0']=add(np.asarray(m['U'],'<f4'),5126,'VEC2')
        pm=dict(baseColorFactor=list(m.get('C',(1,1,1)))+[1],metallicFactor=0,roughnessFactor=.8)
        if m.get('img') is not None: pm['baseColorTexture']=dict(index=m['img'])
        mats.append(dict(pbrMetallicRoughness=pm,doubleSided=True)); ms.append(dict(primitives=[dict(attributes=at,indices=add(T.reshape(-1),5125,'SCALAR'),material=k)])); nodes.append(dict(mesh=k))
    im=[]
    for i in images: B+=b'\0'*(-len(B)%4); views.append(dict(buffer=0,byteOffset=len(B),byteLength=len(i))); B+=i; im.append(dict(mimeType='image/jpeg' if i[:2]==b'\xff\xd8' else 'image/png' if i[:4]==b'\x89PNG' else 'image/webp',bufferView=len(views)-1))
    B+=b'\0'*(-len(B)%4); g=dict(asset=dict(version='2.0'),scene=0,scenes=[dict(nodes=list(range(len(nodes))))],nodes=nodes,meshes=ms,materials=mats,accessors=acc,bufferViews=views,buffers=[dict(byteLength=len(B))])
    if im: g['images']=im; g['textures']=[dict(source=k) for k in range(len(im))]
    s=json.dumps(g).encode(); s+=b' '*(-len(s)%4); open(path,'wb').write(struct.pack('<4sII',b'glTF',2,28+len(s)+len(B))+struct.pack('<I4s',len(s),b'JSON')+s+struct.pack('<I4s',len(B),b'BIN\0')+B)
