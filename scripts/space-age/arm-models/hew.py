# Reads one GLB (python3 -I), welds it, says of each triangle what it is made of by its picture, and writes points + triangles + kinds.
# python3 -I hew.py <glb> <out.bin> <x0> <y0> <mm per unit>   (x0, y0: where the web of the thumb lies, in the model's own units; its muzzle points to -x)
# For a model of few faces, which src/Game/Space/arms/hewn.js draws without its picture. Kinds: 0 dark, 1 coloured, 2 bright metal, 3 red light.
import sys,struct,json
import numpy as np,cv2
raw=open(sys.argv[1],"rb").read(); n=struct.unpack("<I",raw[12:16])[0]; doc=json.loads(raw[20:20+n]); blob=raw[28+n:]
prim=doc["meshes"][0]["primitives"][0]
def acc(k):
    a=doc["accessors"][k]; v=doc["bufferViews"][a["bufferView"]]; w={"SCALAR":1,"VEC3":3,"VEC2":2}[a["type"]]; return np.frombuffer(blob,{5126:"<f4",5125:"<u4",5123:"<u2"}[a["componentType"]],a["count"]*w,v.get("byteOffset",0)+a.get("byteOffset",0)).reshape(-1,w)
P=acc(prim["attributes"]["POSITION"]).astype(float); UV=acc(prim["attributes"]["TEXCOORD_0"]).astype(float); I=acc(prim["indices"]).reshape(-1,3).astype(np.int64)
im=doc["images"][doc["textures"][doc["materials"][0]["pbrMetallicRoughness"]["baseColorTexture"]["index"]]["source"]]; v=doc["bufferViews"][im["bufferView"]]; T=cv2.imdecode(np.frombuffer(blob,np.uint8,v["byteLength"],v.get("byteOffset",0)),1)
x0,y0,K=map(float,sys.argv[3:6]); Q=np.stack([-P[:,2]*K,(P[:,1]-y0)*K,-(x0-P[:,0])*K],1) # x right, y up, z back (mm)
key=np.round(Q/0.02).astype(np.int64); _,first,inv=np.unique(key,axis=0,return_index=True,return_inverse=True); inv=inv.ravel(); V=Q[first]; F=inv[I]; ok=(F[:,0]!=F[:,1])&(F[:,1]!=F[:,2])&(F[:,2]!=F[:,0]); F,I=F[ok],I[ok]
H,W=T.shape[:2]; w=np.array([[1/3,1/3,1/3],[.6,.2,.2],[.2,.6,.2],[.2,.2,.6],[.45,.45,.1],[.1,.45,.45],[.45,.1,.45]]); uv=np.einsum('sk,tkc->tsc',w,UV[I]); C=T[np.clip((uv[...,1]*H).astype(int),0,H-1),np.clip((uv[...,0]*W).astype(int),0,W-1)][...,::-1].astype(float); c=np.median(C,axis=1)
r,g,b=c.T; mx,mn=c.max(1),c.min(1); sat=(mx-mn)/(mx+1)
kind=np.zeros(len(F),np.uint8); kind[(r>110)&(g<60)&(b<60)]=3; kind[(mn>85)&(sat<.25)]=2; kind[(kind==0)&(sat>.28)&(r>g*1.25)&(r>28)]=1
k=kind
# kinds: a lone triangle takes what most of its neighbours are
edge={}
for t,f in enumerate(F):
    for a,b in ((0,1),(1,2),(2,0)): edge.setdefault((min(f[a],f[b]),max(f[a],f[b])),[]).append(t)
near=[[] for _ in F]
for ts in edge.values():
    for a in ts:
        for b in ts:
            if a!=b: near[a].append(b)
for _ in range(2):
    new=k.copy()
    for t,ns in enumerate(near):
        if len(ns)>=2:
            c=np.bincount(k[ns],minlength=4)
            if c[k[t]]==0: new[t]=c.argmax()
    k=new
o=np.argsort(k,kind='stable'); lo,hi=V.min(0),V.max(0); q=np.round((V-lo)/(hi-lo)*65535).astype('<u2'); head=json.dumps({"low":[round(float(v),3) for v in lo],"high":[round(float(v),3) for v in hi],"points":len(V),"kinds":np.bincount(k,minlength=4).tolist()}).encode()
head+=b" "*(-len(head)%4)
open(sys.argv[2],"wb").write(struct.pack("<I",len(head))+head+q.tobytes()+F[o].astype('<u2').tobytes()); print(len(V),np.bincount(k))
