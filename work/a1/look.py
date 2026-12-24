"""A garment on its person, seen from three sides, without a browser: python3 look.py her.dress [her.skirt+her.tee]"""
import sys; import gzip,struct,json,numpy as np
import os
OUT='/home/claude/maker/work/a1/new/assets/people/' if os.environ.get('NEW') else '/home/claude/maker/work/a1/build/'
def un(z): return (z>>1)^-(z&1)
def load(p):
    b=gzip.open(p).read(); n=struct.unpack('<I',b[:4])[0]; h=json.loads(b[4:4+n]); o={'meta':h['meta']}; B=4+n
    for e in h['arrays']:
        a=np.frombuffer(b,np.uint8,e['len'],B+e['o']); c=int(np.prod(e['shape']))
        if e['m']=='raw': o[e['n']]=np.frombuffer(a.tobytes(),{'u8':np.uint8,'i8':np.int8,'u16':np.uint16,'f32':np.float32}[e['t']]).reshape(e['shape']); continue
        z=a[:c].astype(np.int64)|(a[c:2*c].astype(np.int64)<<8)
        if e['m']=='tri': 
            if e['b']==3: z|=a[2*c:].astype(np.int64)<<16
            o[e['n']]=np.cumsum(un(z)).reshape(e['shape'])
        else: r=e['shape'][0]; v=np.cumsum(un(z).reshape(-1,r),1).T; o[e['n']]=(v*e.get('s',1)).reshape(e['shape'])
    return o
from posing import *
def quad(p):
    from PIL import Image; im=np.asarray(Image.open(p).convert('L')).astype(np.float32)/255; S=im.shape[0]//2; return np.stack([im[:S,:S],im[:S,S:],im[S:,:S],im[S:,S:]],2)
COL={'top':(.55,.55,.50),'bottom':(.10,.14,.24),'onepiece':(.16,.26,.21),'shoes':(.6,.58,.55),'under':(.4,.36,.3)}
def show(who,keys,name,poses=({},),eyes=((.8,.2,2.6),(-.9,.2,-2.5),(2.6,.2,.3)),at=.95,fov=30,W=360,HH=600,col=None):
    V=default_body(who); W4=four(weights()); gs=[load(OUT+f'{who}.{k}.bin') for k in keys]; t=cKDTree(V[BODYV]); Wd=weights()[BODYV]; NB_=normals(V,BT)[BODYV]; ims=[]; fcs=np.load(CACHE+f'bodyf_{who}.npy'); hid=np.zeros(len(F),bool)
    for g in gs:
        if 'cover' in g: c=np.unpackbits(g['cover'],bitorder='little')[:len(fcs)]; hid[fcs[c>0]]=1
    al=np.array([f for f in gfaces('body') if not hid[f]]); cut=np.setdiff1d(gfaces('body'),np.load(CACHE+f'bodyf_all_{who}.npy')); al=al[np.isin(al,fcs)|np.isin(al,cut)]; BT2=tris(F[al]); BT2=BT2[BT2[:,0]!=BT2[:,2]]
    for p in poses:
        X=pose(V,W4,p); ms=[dict(V=X,N=normals(X,BT),F=BT2,col=[.75,.52,.4])]
        for g in gs:
            G=g['pos']; tr=g['V'][:,0][g['I']]; Nn=normals(G,tr); d,i=t.query(G,k=24); f=np.clip((NB_[i]*Nn[:,None]).sum(2)-.15,0,None); s=.035+d[:,:1]*.5; w=np.clip(1-((d-d[:,:1])/s)**2,0,1)**2*f+1e-9; w/=w.sum(1,keepdims=True); GW=(Wd[i]*w[...,None]).sum(1); Y=pose(G,four(GW),p,joints=V); v=g['V'][:,0]; m=quad(OUT+g['meta']['map']); N2=normals(Y,tr)
            uv=g['uv']/32767; c=np.array(col or COL[g['meta']['slot']]); 
            pt=g.get('part'); cv=np.tile(c,(len(v),1)); 
            if pt is not None: cv[pt==1]=[.75,.72,.66]; cv[pt==2]=[.7,.66,.6]
            def paint(q,P,m=m): S=m.shape[0]; a=m[np.clip((q[:,1]*S).astype(int),0,S-1),np.clip((q[:,0]*S).astype(int),0,S-1)]; return a
            ms.append(dict(V=Y[v],N=N2[v],F=g['I'],uv=uv,col=cv,map=m))
        for e in eyes: ims.append(view(ms,[e[0],at+e[1],e[2]],[0,at,0],W=W,H=HH,fov=fov))
    cv2.imwrite(f'out/look-{name}.png',np.concatenate(ims,1))
from scipy.spatial import cKDTree
from export_body import *
if __name__=='__main__':
    for a in sys.argv[1:]:
        ks=a.split('+'); who=ks[0].split('.')[0]; show(who,[k.split('.')[1] for k in ks],a.replace('.','-').replace('+','_'))
