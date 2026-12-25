"""see.py spec.json out.png [w] [h] [cols]  [folder]: the dumper, then a plain picture of each. No browser.
   OVER: a folder of new clothes to show instead of the game's own (/tmp/r1-fit/new). The hair is left off; the light is plain, not the game's."""
import sys,json,os,subprocess,numpy as np,numba as nb,cv2
from PIL import Image
HERE=os.path.dirname(os.path.abspath(__file__)); ROOT=os.path.abspath(HERE+'/../../..'); NEW=os.environ.get('OVER','/tmp/r1-fit/new'); TMP=os.environ.get('SEE_TMP','/tmp'); sys.path.insert(0,HERE); from soft import _ras
VIEW=dict(full=(None,.88,4.0,25,4),full0=(None,.88,4.,0,4),fullside=(None,.88,4.,90,4),fullback=(None,.88,4.,180,4),fullback34=(None,.88,4.,215,4),up=(-.30,None,2.1,20,4),up0=(-.30,None,2.1,0,4),upside=(-.30,None,2.1,90,4),upback=(-.30,None,2.1,180,4),low=(None,.45,2.2,25,6),low0=(None,.45,2.2,0,6),lowside=(None,.45,2.2,90,6),lowback=(None,.45,2.2,180,6),feet=(None,.10,.85,35,18),feetside=(None,.10,.85,90,8),feetback=(None,.10,.85,200,12),feet0=(None,.10,.85,8,24),neck=(-.12,None,1.0,15,8),neckback=(-.12,None,1.,180,8),hips=(-.62,None,1.5,20,6))
AS='/public/scene-maker/assets/people/'; maps={}
def cmap(n,dir):
    if n not in maps:
        f=NEW+'/'+n; f=f if os.path.exists(f) else dir+AS+n; m=np.asarray(Image.open(f).convert('L')).astype(np.float32)/255; S=m.shape[0]//2; maps[n]=np.stack([m[:S,:S],m[:S,S:],m[S:,:S],m[S:,S:]],2)
    return maps[n]
lin=lambda h:np.array([int(h[i:i+2],16)/255 for i in(1,3,5)])**2.2
def cam(e,at): f=at-e;f/=np.linalg.norm(f);r=np.cross(f,[0,1,0]);r/=np.linalg.norm(r);return f,r,np.cross(r,f)
def one(d,b,view,W,H,dir,ss=2):
    v=VIEW[view]; hd,rt=d['head'],d['root']; at=np.array([rt[0],v[1] if v[1] is not None else hd[1]+v[0],rt[2]]); y,p=np.radians(v[3]+d['turn']),np.radians(v[4]); eye=at+v[2]*np.array([np.sin(y)*np.cos(p),np.sin(p),np.cos(y)*np.cos(p)]); f,r,u=cam(eye,at); w,h=W*ss,H*ss; k=h/2/np.tan(np.radians(15)); g=lambda e,t,n:np.frombuffer(b,t,e[1],e[0]).reshape(-1,n)
    L=np.array([np.sin(y-.75)*.72,.62,np.cos(y-.75)*.72]); L/=np.linalg.norm(L); lf,lr,lu=cam(L*3,np.zeros(3)); c0=np.array([rt[0],.9,rt[2]]); SM=1100; sk=SM/2.3; sz=np.full((SM,SM),1e9); sid=np.zeros((SM,SM),np.int64); so=np.zeros((SM,SM,1))
    zb=np.full((h,w),1e9); out=np.zeros((h,w,15)); ids=np.full((h,w),-1,np.int64); I_=[]
    for i,m in enumerate(d['list']):
        P=g(m['pos'],np.float32,3).astype(float); N=g(m['nor'],np.float32,3); F=g(m['I'],np.uint32,3).astype(np.int64)
        if m['hair'] or m['name'] in('lash','other') or not len(F): continue
        rest=g(m['rest'],np.float32,3)
        if m['cut']>-5: F=F[(rest[F][...,1]>m['cut']).any(1)]
        q=P-eye; z=q@f; S=np.stack([w/2+q@r*k/np.maximum(z,1e-3),h/2-q@u*k/np.maximum(z,1e-3)],1); A=np.zeros((len(P),15)); A[:,:3]=N;A[:,3:6]=P;A[:,6:8]=g(m['uv'],np.float32,2); A[:,8]=g(m['part'],np.uint8,1)[:,0] if 'part' in m else 0
        e1=P[F[:,1]]-P[F[:,0]];e2=P[F[:,2]]-P[F[:,0]];uv=A[:,6:8];d1=uv[F[:,1]]-uv[F[:,0]];d2=uv[F[:,2]]-uv[F[:,0]];det=d1[:,0]*d2[:,1]-d1[:,1]*d2[:,0];det=np.where(np.abs(det)<1e-14,1e-14,det); Tt=(e1*d2[:,1:2]-e2*d1[:,1:2])/det[:,None];Bt=(e2*d1[:,0:1]-e1*d2[:,0:1])/det[:,None]
        for c in range(3): np.add.at(A[:,9:12],F[:,c],Tt);np.add.at(A[:,12:15],F[:,c],Bt)
        zz=z.copy(); zz+= {'under':.006,'bottom':.0035}.get(m['name'],0)+(g(m['inner'],np.uint8,1)[:,0]/255*.012 if 'inner' in m else 0)
        _ras(S,zz,F,A,np.zeros((1,1)),False,h,w,zb,out,ids,i,.4); q=P-c0; Ls=np.stack([SM/2+q@lr*sk,SM/2-q@lu*sk],1); _ras(Ls,(q@lf)+5.,F,A[:,:1],np.zeros((1,1)),False,SM,SM,sz,so,sid,i,.4)
    ok=ids>=0; col=np.zeros((h,w,3)); ao=np.ones((h,w)); N=out[...,:3]; N=N/np.maximum(np.linalg.norm(N,axis=2,keepdims=True),1e-9); V=eye-out[...,3:6]; V/=np.maximum(np.linalg.norm(V,axis=2,keepdims=True),1e-9); back=(N*V).sum(2)<-.15; rough=np.full((h,w),.9)
    for i,m in enumerate(d['list']):
        q=ids==i
        if not q.any(): continue
        if m.get('map'):
            M=cmap(m['map'],dir); a=cv2.remap(M,(out[...,6]*M.shape[0]-.5).astype(np.float32),(out[...,7]*M.shape[0]-.5).astype(np.float32),cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)[q]; t,b_=out[q,9:12],out[q,12:15]; n=N[q]
            t=t-n*(t*n).sum(1,keepdims=True); b_=b_-n*(b_*n).sum(1,keepdims=True); s=np.maximum(np.linalg.norm(t,axis=1),np.linalg.norm(b_,axis=1))[:,None]+1e-9; N[q]=n+t/s*((a[:,:1]-.5)*3)+b_/s*((a[:,1:2]-.5)*3); pt=out[q,8:9]; c=np.where(pt>1.5,lin(m['tint3']),np.where(pt>.5,lin(m['tint2']),lin(m['tint']))); sh=a[:,3:4]*2; c=np.where(sh<1,c*sh,c+(1-c)*.55*(sh-1)); col[q]=c*np.where(back[q][:,None],.62,1); ao[q]=.3+.7*a[:,2]**.8; rough[q]={'leather':.42,'satin':.55}.get(m['fabric'],.9)
        else: col[q]=lin(m.get('tint') or '#d8a98e')
    N=N/np.maximum(np.linalg.norm(N,axis=2,keepdims=True),1e-9); N=np.where((N*V).sum(2,keepdims=True)<0,-N,N); q=out[...,3:6]-c0; sx=SM/2+q@lr*sk; sy=SM/2-q@lu*sk; dz=q@lf+5; lit=np.zeros((h,w))
    for a in(-1.5,0,1.5):
        for c in(-1.5,0,1.5): lit+=(sz[np.clip((sy+c).astype(int),0,SM-1),np.clip((sx+a).astype(int),0,SM-1)]>dz-.008)/9.
    dl=np.clip(N@L,0,1); amb=(.5+.5*N[...,1])[...,None]*np.array([.30,.32,.36])+np.array([.10,.09,.085]); rim=np.array([np.sin(y+2.3)*.8,.4,np.cos(y+2.3)*.8]); fl=np.array([np.sin(y+.9)*.9,.2,np.cos(y+.9)*.9]); c=col*(amb*ao[...,None]+dl[...,None]*lit[...,None]*np.array([1.55,1.42,1.25])+np.clip(N@rim,0,1)[...,None]*.25+np.clip(N@fl,0,1)[...,None]*.16*ao[...,None]); Hh=V+L; Hh/=np.linalg.norm(Hh,axis=2,keepdims=True); e=2/rough**4; c+=(np.clip((N*Hh).sum(2),0,1)**e*(e+8)/200*dl*lit)[...,None]*.35
    im=np.clip(c/(1+c*.25),0,1)**(1/2.2)*255; im[~ok]=(74,68,62); return im.reshape(H,ss,W,ss,3).mean((1,3)).astype(np.uint8)
if __name__=='__main__':
    spec,out=sys.argv[1:3]; W=int(sys.argv[3]) if len(sys.argv)>3 else 330; H=int(sys.argv[4]) if len(sys.argv)>4 else 620; cols=int(sys.argv[5]) if len(sys.argv)>5 else 8; dir=sys.argv[6] if len(sys.argv)>6 else ROOT; S=json.load(open(spec)); D=f'{TMP}/see-dump{os.getpid()}'
    uniq=[];where=[]   # each person posed once, however many views
    for o in S:
        k={a:b for a,b in o.items() if a not in('view','say')}
        if k not in uniq: uniq.append(k)
        where.append(uniq.index(k))
    json.dump(uniq,open(D+'.json','w')); r=subprocess.run(['node','--max-old-space-size=700',HERE+'/dump.mjs',dir,D+'.json',D],capture_output=True,text=True); print(r.stdout[-300:],r.stderr[-900:]); ims=[]
    for o,i in zip(S,where): im=one(json.load(open(f'{D}/{i}.json')),open(f'{D}/{i}.bin','rb').read(),o['view'],W,H,dir); im=im.copy(); cv2.putText(im,o.get('say',''),(5,H-7),cv2.FONT_HERSHEY_SIMPLEX,.45,(235,235,235),1,cv2.LINE_AA); ims.append(im)
    cols=min(cols,len(ims)); ims+=[np.zeros_like(ims[0])]*(-len(ims)%cols); im=np.concatenate([np.concatenate(ims[i:i+cols],1) for i in range(0,len(ims),cols)],0); Image.fromarray(im).save(out); subprocess.run(['rm','-rf',D,D+'.json']); print(out,im.shape)
