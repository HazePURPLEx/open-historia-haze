"""Meshy's whole model (millions of triangles) made into a file head.py can read, with the triangles where she is looked at: python3 cut.py whole.glb out.glb [triangles for the head]
For when Meshy's own 300k file gave them to the top: a woven or ribbed one takes nearly all of them (woman-28-east-asian-1: 10,000 of 300,000 were left for the head). Counted by `python3 cut.py file.glb`.
The three pictures go over as they are. What lies well below the neck is only kept roughly, for find.py to see that there are shoulders."""
import sys,os,json,struct,subprocess,tempfile; import numpy as np
HERE=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,HERE)
def simp(P,A,W,T,want):
    """Fewer triangles by the same tool the clothes are made with (simp.mjs); the edge of the picture's pieces is kept."""
    u,r=np.unique(T,return_inverse=True); r=r.reshape(-1,3).astype(np.uint32); p=P[u].astype('<f4'); a=A[u].astype('<f4'); lock=np.zeros(-(-len(u)//4)*4,np.uint8)
    with tempfile.TemporaryDirectory() as d:
        open(d+'/in','wb').write(np.array([len(u),r.size,a.shape[1],1,want*3],'<u4').tobytes()+np.array(W,'<f4').tobytes()+p.tobytes()+a.tobytes()+lock.tobytes()+r.tobytes())
        print(subprocess.run(['node',HERE+'/../scene-maker-clothes/simp.mjs',d+'/in',d+'/out'],check=True,capture_output=True,text=True).stdout.strip()); b=open(d+'/out','rb').read(); n=struct.unpack('<I',b[:4])[0]; return u[np.frombuffer(b[4:4+n*4],'<u4').reshape(-1,3)]
def calm(P,N,I,ex,ey):
    """Meshy's whole model has lashes and stray hairs of the brows as lumps of skin. Round the eyes and brows, seen from the front, what is thin and stands out is laid down on the skin round it; what lies deeper is left as it is."""
    import cv2; g=ex/STEP; w,h,x0,y1=int(5.8*STEP),int(2.7*STEP),-2.9*ex,ey+1.7*ex; mid=np.median(P[(abs(P[:,0])<2*ex)&(abs(P[:,1]-ey)<ex)][:,2]); f=P[:,2]>mid-1.6*ex; at=lambda p: np.stack([(p[...,0]-x0)/g,(y1-p[...,1])/g],-1)
    c=P[I]; q=at(c); on=(f[I].all(1))&(q.max(1)>1).all(1)&(q.min(1)<[w-1,h-1]).all(1); Z=np.full((h,w),-9.,np.float32)
    for a,z in zip(q[on],c[on][:,:,2]):   # (how far forward she comes, place by place)
        u0,v0=np.maximum(np.floor(a.min(0)).astype(int),0); u1,v1=np.minimum(np.ceil(a.max(0)).astype(int)+1,[w,h]); D=(a[1,1]-a[2,1])*(a[0,0]-a[2,0])+(a[2,0]-a[1,0])*(a[0,1]-a[2,1])
        if abs(D)<1e-9 or u1<=u0 or v1<=v0: continue
        Y,X=np.mgrid[v0:v1,u0:u1]; l0=((a[1,1]-a[2,1])*(X-a[2,0])+(a[2,0]-a[1,0])*(Y-a[2,1]))/D; l1=((a[2,1]-a[0,1])*(X-a[2,0])+(a[0,0]-a[2,0])*(Y-a[2,1]))/D; l2=1-l0-l1; ok=(l0>-.01)&(l1>-.01)&(l2>-.01); B=Z[v0:v1,u0:u1]; B[ok]=np.maximum(B[ok],(l0*z[0]+l1*z[1]+l2*z[2])[ok])
    Z[Z<-8]=mid-1.6*ex; Z/=ex; round_=lambda r: cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(2*r+1,)*2); O=cv2.morphologyEx(Z,cv2.MORPH_OPEN,round_(int(THIN*STEP))); O=cv2.GaussianBlur(O,(0,0),.035*STEP); X,Y=np.meshgrid((np.arange(w)*g+x0)/ex,(y1-np.arange(h)*g-ey)/ex); soft=lambda v: np.clip(v,0,1)**2*(3-2*np.clip(v,0,1)); K=soft((2.8-abs(X))/.3)*soft((Y+.35)/.2)*soft((1.6-Y)/.3)*soft((abs(X)-.15)/.15)
    if '--look' in sys.argv: cv2.imwrite('calm.png',np.vstack([np.clip((A-A.max()+1.6)/1.6*255,0,255) for A in (Z,O)]+[np.clip((Z-O)*2000,0,255)]))
    slope=np.stack([-cv2.Sobel(O,cv2.CV_32F,1,0,ksize=3)/8*STEP,cv2.Sobel(O,cv2.CV_32F,0,1,ksize=3)/8*STEP,np.ones_like(O)],-1); slope/=np.linalg.norm(slope,axis=2,keepdims=True); k=np.where(f)[0]; a=at(P[k]).round().astype(int); k=k[ok:=((a>=0)&(a<[w,h])).all(1)]; a=a[ok]; o,m,n=O[a[:,1],a[:,0]],K[a[:,1],a[:,0]],slope[a[:,1],a[:,0]]
    down=np.maximum(0,P[k,2]/ex-o-OUT)*m; down[down>.5]=0; P=P.copy(); N=N.copy(); P[k,2]-=down*ex; t=soft(down/.01)[:,None]; N[k]=N[k]*(1-t)+n*t; N[k]/=np.linalg.norm(N[k],axis=1,keepdims=True)+1e-9; print('laid down round the eyes:',int((down>.003).sum()),'corners, the most',round(float(down.max()),3)); return P,N
STEP=160; THIN=.12; OUT=.002   # (in halves of the distance between the eyes: places to each; how thin, on each side, a thing is that is laid down; how far it may stand out)
def neck(P):
    """How high the shoulders end: the narrowest place under the ears."""
    top=P[:,1].max(); tall=top-P[:,1].min(); ys=np.linspace(top-.62*tall,top-.30*tall,60); wide=[np.ptp(P[abs(P[:,1]-y)<.006*tall][:,0]) for y in ys]; return ys[int(np.argmin(wide))],tall
def main(path,out=None,want=80000):
    from head import glb; raw=open(path,'rb').read(); n=struct.unpack('<I',raw[12:16])[0]; j=json.loads(raw[20:20+n]); B=raw[28+n:]; P,N,U,I,pic,*_=glb(path); y,tall=neck(P); on=P[I][:,:,1].max(1)>y-.09*tall; print(f'{len(I)} triangles, {int(on.sum())} of them on the head and neck')
    if not out: return
    from find import find; m=find(P,N,U,I,pic,None)[0]; P,N=calm(P,N,I,*m['eye'])
    A=np.c_[N,U]; W=[.25,.25,.25,.5,.5]; T=np.r_[simp(P,A,W,I[on],int(want)) if on.sum()>int(want) else I[on],simp(P,A,W,I[~on],6000)]; u,r=np.unique(T,return_inverse=True); parts=[P[u].astype('<f4').tobytes(),N[u].astype('<f4').tobytes(),U[u].astype('<f4').tobytes(),r.astype('<u4').tobytes()]
    pics=[]
    for i in j['images']: v=j['bufferViews'][i['bufferView']]; o=v.get('byteOffset',0); pics.append((i['mimeType'],B[o:o+v['byteLength']]))
    data=b''; views=[]
    for p in parts+[p for _,p in pics]: data+=b'\0'*(-len(data)%4); views.append(dict(buffer=0,byteOffset=len(data),byteLength=len(p))); data+=p
    data+=b'\0'*(-len(data)%4); q=P[u].astype('<f4'); j2=dict(asset=dict(version='2.0',generator='cut.py'),scene=0,scenes=[dict(nodes=[0])],nodes=[dict(mesh=0)],meshes=[dict(primitives=[dict(attributes=dict(POSITION=0,NORMAL=1,TEXCOORD_0=2),indices=3,material=0)])],materials=j['materials'][:1],textures=j['textures'],images=[dict(mimeType=m,bufferView=4+i) for i,(m,_) in enumerate(pics)],bufferViews=views,buffers=[dict(byteLength=len(data))],
        accessors=[dict(bufferView=0,componentType=5126,count=len(u),type='VEC3',min=q.min(0).tolist(),max=q.max(0).tolist()),dict(bufferView=1,componentType=5126,count=len(u),type='VEC3'),dict(bufferView=2,componentType=5126,count=len(u),type='VEC2'),dict(bufferView=3,componentType=5125,count=T.size,type='SCALAR')],**({'samplers':j['samplers']} if 'samplers' in j else {}))
    s=json.dumps(j2).encode(); s+=b' '*(-len(s)%4); open(out,'wb').write(struct.pack('<4sII',b'glTF',2,28+len(s)+len(data))+struct.pack('<I4s',len(s),b'JSON')+s+struct.pack('<I4s',len(data),b'BIN\0')+data); print(out,len(T),'triangles,',os.path.getsize(out)>>20,'MB')
if __name__=='__main__': main(*sys.argv[1:])
