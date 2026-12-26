"""How one of his heads looks with its eyes shut, and what colour its neck is: python3 lids.py key …  (head.py does it by itself for a new one.) From the finished head alone, never his file.
Paints what is there when they are shut: the skin round each eye drawn across it, without lashes, crease or eyeball. In the .bin: `shut`, that skin (64 by 44, red, green, blue and how much of it is there; the eye at +x, then the one at -x, both from the nose outwards and from below up)."""
import sys,os,gzip,json,struct; import numpy as np, cv2
HERE=os.path.dirname(os.path.abspath(__file__)); sys.path[:0]=[HERE,HERE+'/../scene-maker-clothes']; from find import front; OUT=HERE+'/../../public/scene-maker/assets/people/'
def unpack(path):
    b=gzip.decompress(open(path,'rb').read()); n=struct.unpack('<I',b[:4])[0]; h=json.loads(b[4:4+n]); at=4+n; T=dict(u8='u1',i8='i1',u16='<u2',f32='<f4'); un=lambda z: (z>>1)^-(z&1); out={}
    for e in h['arrays']:
        d=np.frombuffer(b,np.uint8,e['len'],at+e['o']); c=int(np.prod(e['shape']))
        if e['m']=='raw': out[e['n']]=np.frombuffer(d.tobytes(),T[e['t']]).reshape(e['shape']); continue
        z=d[:c].astype(np.int64)|d[c:2*c].astype(np.int64)<<8
        if e['m']=='tri': z=z|(d[2*c:3*c].astype(np.int64)<<16 if e['b']==3 else 0); out[e['n']]=np.cumsum(un(z)).reshape(e['shape']); continue
        out[e['n']]=np.cumsum(un(z.reshape(e['shape'][1],-1)),1).T*e.get('s',1)
    return h,out,b[at:]
X0,X1,Y0,Y1=.30,1.86,-.52,.56; W,H=64,44   # (where the picture lies, as in people/heads.js)
def shut_eyes(pos,uv,I,C):
    """`shut` of a head: its corners in halves of the distance between the eyes, its picture (as cv2 reads it)."""
    k=200; img,_=front(pos,uv,I,C,-.8,.8,2.,k); out=[]
    for side in (1,-1):
        v=img if side>0 else img[:,::-1]; g=v[int((.8-Y1)*k):int((.8-Y0)*k),int((2+X0)*k):int((2+X1)*k)][::-1].astype(np.float32); h,w=g.shape[:2]; x=X0+(np.arange(w)+.5)/k; y=Y0+(np.arange(h)+.5)/k; xx,yy=np.meshgrid(x,y)
        # what is skin round the eye, and what it hides: a lens over the eye and its lashes, that ends below the brow
        lens=((xx-1.06)/.68)**2; top=.40*np.clip(1-lens,0,1)**.55; low=-.36*np.clip(1-lens,0,1)**.55; t=cv2.GaussianBlur(g.mean(2),(0,0),2); skin=np.median(t[(yy<-.38)]); brow=np.where((t<.66*skin)&(yy>.36),yy,9).min(0); brow=cv2.erode(brow.astype(np.float32)[None],np.ones((1,25)))[0]; top=np.minimum(top,np.maximum(.25*np.clip(1-lens,0,1)**.55,brow-.05))
        eye=(lens<1)&(yy<top)&(yy>low); hid=cv2.resize((eye*255).astype(np.uint8),(W,H),interpolation=cv2.INTER_AREA)/255.; s_=cv2.dilate(eye.astype(np.uint8),np.ones((5,5),np.uint8)); hair=(t<.62*skin).astype(np.uint8); ok=((s_==0)&(cv2.dilate(hair,np.ones((9,9),np.uint8))==0)).astype(np.float32)
        small=cv2.resize(cv2.GaussianBlur(g*ok[...,None],(0,0),2.5),(W,H),interpolation=cv2.INTER_AREA); wt=cv2.resize(cv2.GaussianBlur(ok,(0,0),2.5),(W,H),interpolation=cv2.INTER_AREA); known=wt>.5; q=small/np.maximum(wt,.01)[...,None]; q[~known]=np.median(q[known],0)
        for _ in range(3000): b=cv2.blur(q,(3,3),borderType=cv2.BORDER_REPLICATE); q[~known]=b[~known]
        soft=cv2.GaussianBlur(hid.astype(np.float32),(0,0),1.1); soft[[0,-1]]=0; soft[:,[0,-1]]=0; out.append(np.dstack([q[...,::-1],soft*255]).clip(0,255).round().astype(np.uint8))
    return np.stack(out)
def ring(pos,uv,I,C,low):
    """`ring`: the colour of the lowest part of the head's own neck, all the way round (24 places, from behind over her right): from it the neck goes over into the body's (people/heads.js)."""
    c=pos[I]; m=c.mean(1); on=(m[:,1]>low+.10)&(m[:,1]<low+.95); W=C.shape[0]; T=I[on]; col=[]; at=[]
    for a in ((1/3,1/3,1/3),(.6,.2,.2),(.2,.6,.2),(.2,.2,.6)): q=(uv[T]*np.array(a)[None,:,None]).sum(1)*W; q=q.astype(int).clip(0,W-1); g=(pos[T]*np.array(a)[None,:,None]).sum(1); col.append(C[q[:,1],q[:,0]][:,::-1]); at.append(np.arctan2(g[:,0],g[:,2]))
    col=np.concatenate(col).astype(float); at=np.concatenate(at); out=np.zeros((24,3))
    for i in range(24): d=abs((at-((i+.5)/24*2*np.pi-np.pi)+np.pi)%(2*np.pi)-np.pi); near=col[d<.30]; out[i]=np.median(near,0) if len(near)>5 else np.median(col,0)
    k=np.array([1,2,3,2,1])/9; out=sum(np.roll(out,j-2,0)*k[j] for j in range(5)); return np.c_[out,np.full(24,255)].round().astype(np.uint8)
def add(key):
    """Into a finished head."""
    path=OUT+key+'.head.bin'; h,a,B=unpack(path); C=cv2.imread(OUT+key+'.head-c.webp'); uv=a['uv']/65535; h['meta'].pop('lid',None); L=[e for e in h['arrays'] if e['n'] not in('shut','ring')]; B=B[:max(e['o']+e['len'] for e in L)]
    for n,s in (('shut',shut_eyes(a['pos'],uv,a['I'],C)),('ring',ring(a['pos'],uv,a['I'],C,h['meta']['low']))): B+=b'\0'*(-len(B)%4); L.append(dict(n=n,m='raw',t='u8',shape=list(s.shape),o=len(B),len=s.size)); B+=s.tobytes()
    h['arrays']=L; j=json.dumps(h,separators=(',',':')).encode(); j+=b' '*((4-(len(j)+4)%4)%4); d=gzip.compress(struct.pack('<I',len(j))+j+B,9); open(path,'wb').write(d); print(key,'eyes shut, neck; bytes',len(d))
if __name__=='__main__':
    for key in sys.argv[1:]: add(key)
