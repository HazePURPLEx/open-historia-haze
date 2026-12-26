"""Finds on one of his Meshy heads what heads.json would else have to say by hand: eyes, mouth, chin, ear lobes, neck, colours. A head that looks straight ahead (+z), upright, mouth shut.
`find(...)` gives (the row, what it isn't sure of). python3 find.py file.glb: prints both and writes what it saw to /tmp/find.png."""
import sys,os,json,numpy as np,cv2
lin=lambda c: np.where(c<=.04045,c/12.92,((c+.055)/1.055)**2.4); srgb=lambda l: np.where(l<=.0031308,l*12.92,1.055*np.clip(l,1e-9,None)**(1/2.4)-.055)
hexa=lambda c: '#%02x%02x%02x'%tuple(int(round(v)) for v in np.clip(c,0,255))
def front(P,U,I,C,y0,y1,wide,px):
    """The head as seen from straight ahead: its picture alone, without light, and how far forward it is."""
    H,W=int((y1-y0)*px),int(2*wide*px); img=np.zeros((H,W,3),np.uint8); Z=np.full((H,W),-1e9); c=P[I]; ok=(c[:,:,1].max(1)>y0)&(c[:,:,1].min(1)<y1)&(abs(c[:,:,0]).min(1)<wide); n=C.shape[0]; e1=c[:,1]-c[:,0]; e2=c[:,2]-c[:,0]; ok&=np.cross(e1,e2)[:,2]>0
    for t in np.where(ok)[0]:
        a=np.c_[(c[t,:,0]+wide)*px,(y1-c[t,:,1])*px]; x0,v0=np.maximum(np.floor(a.min(0)).astype(int),0); x1,v1=np.minimum(np.ceil(a.max(0)).astype(int)+1,(W,H))
        if x1<=x0 or v1<=v0: continue
        d=(a[1,1]-a[2,1])*(a[0,0]-a[2,0])+(a[2,0]-a[1,0])*(a[0,1]-a[2,1]); 
        if abs(d)<1e-9: continue
        Y,X=np.mgrid[v0:v1,x0:x1]; X=X+.5; Y=Y+.5; l0=((a[1,1]-a[2,1])*(X-a[2,0])+(a[2,0]-a[1,0])*(Y-a[2,1]))/d; l1=((a[2,1]-a[0,1])*(X-a[2,0])+(a[0,0]-a[2,0])*(Y-a[2,1]))/d; l2=1-l0-l1; z=l0*c[t,0,2]+l1*c[t,1,2]+l2*c[t,2,2]; m=(l0>=-.01)&(l1>=-.01)&(l2>=-.01)&(z>Z[v0:v1,x0:x1])
        if not m.any(): continue
        uv=(l0[m,None]*U[I[t,0]]+l1[m,None]*U[I[t,1]]+l2[m,None]*U[I[t,2]])%1*n; q=uv.astype(int).clip(0,n-1); img[v0:v1,x0:x1][m]=C[q[:,1],q[:,0]]; Z[v0:v1,x0:x1][m]=z[m]
    return img,Z
def find(P,N,U,I,C,look=None,mid=None):
    sure=[]; c=P[I]; p=np.concatenate([P[np.unique(I)]]+[c[:,0]*a+c[:,1]*b+c[:,2]*(1-a-b) for a in np.arange(0,1.01,.2) for b in np.arange(0,1.01-a,.2)]) if len(I)<150000 else P[np.unique(I)]; top=p[:,1].max(); H=top-p[:,1].min(); ys=np.linspace(top,p[:,1].min(),260); half=np.array([abs(p[abs(p[:,1]-y)<H/200][:,0]).max(initial=0) for y in ys])
    # the neck: down from the crown the head is widest at the ears, then narrow, then come the shoulders
    M=0; neck=None; low_=9
    for i in range(4,260):
        if neck is None: M=max(M,half[i]); neck=i if half[i]<.80*M else None; low_=half[i]
        elif half[i]<low_: low_=half[i]; neck=i
        elif half[i]>1.25*low_: break
    if neck is None: raise SystemExit('no neck found: is it a head and shoulders, upright?')
    if ys[neck]-p[:,1].min()>3*(top-ys[neck]): raise SystemExit('this is a whole person, not a head and shoulders: its marks have to be set by hand in heads.json')
    S=top-ys[neck]; u0=S/7.3; px=760/S; y0,y1,wide=ys[neck]-.10*S,top,.42*S; img,Z=front(P,U,I,C,y0,y1,wide,px); h,w=Z.shape; X=lambda x: (x+wide)*px; Y=lambda y: (y1-y)*px
    f=img.astype(np.float32)/255; L=(f**2.2)@np.array([.11,.59,.30],np.float32); Lg=cv2.GaussianBlur(np.sqrt(L),(0,0),1.2); mx,mn=f.max(2),f.min(2); sat=cv2.GaussianBlur((mx-mn)/(mx+.02),(0,0),1.5)
    best=(-9,)   # the eyes: two dark rounds, white on both sides, alike left and right (of the middle of the face, which isn't always the middle of the file)
    for r in np.arange(.150,.225,.0125)*u0*px:
        R=int(np.ceil(r*2.2)); yy,xx=np.mgrid[-R:R+1,-R:R+1]; d=np.hypot(xx,yy); disc=lambda m: (m/m.sum()).astype(np.float32); pup=disc((d<r*.30)*1.); iris=disc(((d<r*.9)&(d>r*.5)&(abs(yy)<r*.6))*1.); wl=disc(((np.hypot(xx-1.38*r,yy)<r*.24))*1.); wr=disc(((np.hypot(xx+1.38*r,yy)<r*.24))*1.); F=lambda A,K: cv2.filter2D(A,-1,K,borderType=cv2.BORDER_REPLICATE)
        a,b,c1,c2=F(Lg,pup),F(Lg,iris),F(Lg,wl),F(Lg,wr); s=np.minimum(c1,c2)-b*.8-a*.6-.35*(F(sat,wl)+F(sat,wr)); s[Z<-1e8]=-9; lo,hi=int(X(.62*u0)),int(X(1.45*u0)); a0,a1=int(h*.22),int(h*.74); s=s[a0:a1]
        for k in (range(-int(.12*u0*px),int(.12*u0*px)+1) if mid is None else (0,)):
            l_=s[:,lo+k:hi+k]; r_=s[:,w-1-hi+k+1:w-1-lo+k+1][:,::-1]; z=l_+r_-.6*abs(l_-r_); j=np.unravel_index(np.argmax(z),z.shape)
            if z[j]>best[0]+(.02 if k else 0): best=(float(z[j]),(j[1]+lo)/px-wide,y1-(j[0]+a0)/px,r/px,k/px)
    score,ix,iy,ir,off=best
    if mid is None and abs(off)>.02*u0: R,sure=find(P-[off,0,0],N,U,I,C,look,off); return {**R,'middle':round(off,4)},sure
    if score<.35: sure.append(f'the eyes ({score:.2f})')
    ex=ix/.99; ey=iy-.035*ex; u=ex
    at=lambda x,y: (int(np.clip(X(x),0,w-1)),int(np.clip(Y(y),0,h-1))); band=lambda A,x0,x1,y: np.median(A[int(Y(y)),int(X(x0)):int(X(x1))+1])
    line=np.array([Z[r,int(X(-.12*u)):int(X(.12*u))+1].max() for r in range(h)]); row=lambda y: int(np.clip(Y(y),0,h-1)); a=slice(row(ey-.45*u),row(ey-2.0*u)); nr=a.start+int(np.argmax(line[a])); ny=y1-nr/px
    # the mouth: the dark line between two redder bands under the nose
    lab=cv2.cvtColor(img,cv2.COLOR_BGR2LAB).astype(np.float32); red=cv2.GaussianBlur(lab[...,1],(0,0),2); a=slice(row(ny-.45*u),row(ny-2.1*u)); mid=slice(int(X(-.35*u)),int(X(.35*u))); rr=red[a,mid].mean(1); base=np.median(red[row(ey-.9*u):row(ny),int(X(.9*u)):int(X(1.4*u))]); lips=np.where(rr>max(base+2,(rr.max()+rr.min())/2))[0]
    if len(lips)<.12*u*px: sure.append('the mouth'); my=ny-1.0*u
    else:
        r0,r1=a.start+lips[0],a.start+lips[-1]; t=int((r1-r0)*.18); l_=cv2.GaussianBlur(Lg,(0,0),1.5)[r0+t:r1-t,mid].mean(1); x_=np.linspace(-1,1,len(l_)); my=y1-(r0+t+int(np.argmin(l_+.03*x_**2)))/px
    dark=[]; xs=np.arange(.25,1.25,.02)*u
    for x in xs:
        s=[]
        for sd in (1,-1): c=int(X(sd*x)); r=row(my); g=int(.13*u*px); q=int(.30*u*px); col=Lg[max(0,r-q):r+q,c]; s.append(min(col[:q-g].max(initial=0),col[q+g:].max(initial=0))-col[q-g:q+g].min(initial=1))
        dark.append(np.mean(s))
    dark=cv2.GaussianBlur(np.array(dark,np.float32)[None],(0,0),1.2)[0]; edge=[i for i in range(8,len(xs)) if dark[i]<.62*np.median(dark[:20])]; mxx=xs[edge[0]] if edge else .81*u
    if not .6<mxx/u<1.05: sure.append(f'the corners of the mouth ({mxx/u:.2f})'); mxx=.81*u
    # the chin: below its foremost point the skin goes back under it
    a=slice(row(my-.45*u),row(my-2.4*u)); fore=line[a].max(); r=a.start+int(np.argmax(line[a])); down=next((i for i in range(r,h-1) if line[i]<fore-.62*u),None)
    if down is None: sure.append('the chin'); down=row(my-1.4*u)
    chin=y1-down/px
    # the ear: how wide the head is at each height; from below, the first great step out is the lobe
    bins=np.arange(ey-2.4*u,ey+.6*u,.05*u); side=p[(abs(p[:,0])>1.4*u)&(p[:,2]<line[row(ey)]-1.6*u)]; wide_=np.array([np.percentile(abs(side[abs(side[:,1]-b)<.05*u][:,0]),97) if (abs(side[:,1]-b)<.05*u).sum()>2 else 0 for b in bins]); step=np.array([wide_[min(i+4,len(bins)-1)]-wide_[i] for i in range(len(bins))]); i=int(np.argmax(step[:int(2.6/.05)])); 
    if step[i]<.12*u: sure.append('the ears')
    lb=bins[min(i+3,len(bins)-1)]+.05*u; e=side[abs(side[:,1]-lb)<.09*u]; e=e[abs(e[:,0])>np.percentile(abs(e[:,0]),70)] if len(e) else np.array([[2.2*u,lb,0]]); lobe=[float(np.median(abs(e[:,0])))-.03*u,float(lb),float(np.median(e[:,2]))]
    low=min(ey-4.5*u,chin-.85*u); ring=p[(abs(p[:,1]-(low+.5*u))<.18*u)&(abs(p[:,0])<.4*u)]; nz=(ring[:,2].max()+ring[:,2].min())/2 if len(ring)>3 else 0
    if low<p[:,1].min()+.1*u: sure.append('the neck is cut off high'); low=p[:,1].min()+.1*u
    patch=lambda x0,x1,a0,a1: np.concatenate([img[row(a1):row(a0),int(X(min(s*x0,s*x1))):int(X(max(s*x0,s*x1)))].reshape(-1,3) for s in (1,-1)]); skin=np.median(patch(.0,.8,ey+1.05*u,ey+1.7*u),0)*.5+np.median(patch(.8,1.4,ey-1.4*u,ey-.8*u),0)*.5; skin=skin[::-1]; ref=lin(np.array([221,173,150])/255); body=srgb(lin(np.array([0xe3,0xb9,0xa6])/255)*lin(skin/255)/ref)*255
    d=np.hypot(*np.meshgrid(np.arange(w)-X(ix),np.arange(h)-Y(iy)))/px; m=(d<ir*.85)&(d>ir*.45)&(abs(np.arange(h)-Y(iy))[:,None]<ir*.7*px); iris=np.median(img[m],0)[::-1]; light=float(np.median((img[m]/255.)**2.2@np.array([.11,.59,.30])))
    crown=top; size=.195/((crown-chin)/u*.02864)
    g=lambda v,n=4: round(float(v),n); R=dict(skin=hexa(body),tex=[g(v,1) for v in skin],size=g(size,3),eye=[g(ex),g(ey)],neck=[g(low),g(nz)],mouth=[g(mxx*.93),g(my+.03*u)],chin=g(chin),lobe=[g(v) for v in lobe],eyes=hexa(iris),iris=[.99,.035,g(ir/u+.018,3),g(light)],nostrils=[g(.228*u),g(ny-.24*u),.5])
    if look:
        v=img.copy(); c=(0,255,0)
        for s in (1,-1): cv2.circle(v,at(s*ix,iy),int(ir*px),c,1); cv2.circle(v,at(s*mxx,my),4,(255,255,0),1); cv2.circle(v,at(s*lobe[0],lobe[1]),5,(0,255,255),1)
        for y_,q in ((ny,(0,128,255)),(my,(255,255,0)),(chin,(255,0,255)),(low,(255,255,255))): cv2.line(v,at(-.5*u,y_),at(.5*u,y_),q,1)
        cv2.imwrite(look,v)
    return R,sure
if __name__=='__main__':
    sys.path.insert(0,os.path.dirname(os.path.abspath(__file__))); import head; P,N,U,I,C,S,Q=head.glb(sys.argv[1]); R,s=find(P,N,U,I,C,sys.argv[2] if len(sys.argv)>2 else '/tmp/find.png'); print(json.dumps(R)); print('not sure of:',', '.join(s) or 'nothing')
