"""Where make-up goes on one of his heads: the edges of its eyes and of its lips, found on its own picture. python3 rims.py key …  (head.py does it by itself for a new one.) From the finished head alone; nothing of the head is changed.
It writes that file anew, without the eyes that look aside: run sight.py on the head after it.
Written beside it, <key>.rims.bin (under a kilobyte): `rims`, 3 rows of 48 places, four numbers each (0 to 255), read by people/heads.js:
  the eye at +x and the one at -x, from the nose outwards (.36 to 1.68): how high the upper edge of the opening is, and the lower one (-.35 to .45), and where the opening begins and ends;
  the lips, from her right to her left (-1.25 to 1.25): their upper edge, their lower one, the line where they meet (-.7 to .7, from `lips`), and 255 where there are lips at all.
In its meta, `lit`: how light the upper and the lower lip are, so that lipstick keeps their folds and takes away their colour.
python3 rims.py --look out.jpg key …  writes a picture of what it found and changes nothing. LOOK at it for a new head: lines round the eyes and the lips. Where the lips came out wrong (a dark lip on dark skin), `lips` in heads.json helps, in halves of the distance between the eyes:
  [middle, half as wide, height of the corners or null, height of the line where they meet], and after these the height of the upper and of the lower lip: the search stays near; or twelve numbers, taken as they are: the height of that line, and the eleven of `lipCurves` below. An eye that isn't a human's, with no white in it to go by: `opening` in heads.json, ten numbers for the eye at +x and ten for the other, as OPEN below has them, in the measures of `slant` (lids.py)."""
import sys,os,json; import numpy as np, cv2
from scipy.optimize import differential_evolution
from scipy.ndimage import map_coordinates, gaussian_filter
HERE=os.path.dirname(os.path.abspath(__file__)); sys.path[:0]=[HERE,HERE+'/../scene-maker-clothes']; from find import front; from lids import eyes,unpack,OUT; from pack import Pack
PX=150; N=48; EYE=(.36,1.68,-.35,.45); LIP=(1.25,.7)
def read(G,y,x): return map_coordinates(G,[y,x],order=1,mode='nearest')
def apart(A,B):
    """What tells the colours A from B: 1 for the one, 0 for the other."""
    w=np.linalg.solve(np.cov(A.T)+np.cov(B.T)+np.eye(3)*6,A.mean(0)-B.mean(0)); a,b=A.mean(0)@w,B.mean(0)@w; return w/(a-b+1e-9),b/(a-b+1e-9)
def lipCurves(p,mid,n=81):
    """x, and the upper edge, the lower edge and the line between them. p: middle, half the width, height of the upper lip, of its bow, how round it is; height of the lower lip, how round; a tilt; how much higher the corners are than the middle; how blunt the ends of the upper and of the lower lip."""
    m,wide,hu,bow,eu,hl,el,tilt,yc,pu,pl=p; t=np.linspace(-1,1,n); a=abs(t); line=mid+yc*a**2.5+tilt*t; return m+t*wide,line+hu*(1-a**eu)**pu*(1-bow*np.exp(-(t/.13)**2)),line-hl*(1-a**el)**pl,line
def lips(meta,img,hint):
    my=meta['at']['lips'][1]; h=hint or []; pin=lambda i,d,or_: (h[i]-d,h[i]+d) if len(h)>i and h[i] is not None else or_
    if len(h)>6: return lipCurves(h[1:],h[0]-my)
    cx=h[1] if h else meta['corner'][0]; L=cv2.cvtColor((cv2.GaussianBlur(img,(0,0),1.5)/255).astype(np.float32),cv2.COLOR_BGR2LAB); H,W=L.shape[:2]; X=lambda x:(x+1.2)*PX-.5; Y=lambda y:(.6-y)*PX-.5; x=(np.arange(W)+.5)/PX-1.2; y=.6-(np.arange(H)+.5)/PX; xx,yy=np.meshgrid(x,y)
    # the line where they meet: the darkest way across the middle of the mouth
    dark=gaussian_filter(L[...,0],(12,2))-gaussian_filter(L[...,0],(2,2)); col=np.where(abs(x)<.5)[0]; y0,far=(h[3]-my,.07) if h else (0,.22); r=np.where(abs(y-y0)<far)[0]; c=-dark[r][:,col]+4*((y[r][:,None]-y0)/far)**2; D=c.copy(); back=np.zeros(c.shape,int)
    for j in range(1,c.shape[1]): p=np.stack([np.roll(D[:,j-1],s)+(.4 if s else 0) for s in(-1,0,1)]); p[0,-1]=p[2,0]=1e9; k=p.argmin(0); D[:,j]=c[:,j]+p[k,np.arange(len(r))]; back[:,j]=np.arange(len(r))-(k-1)
    way=[D[:,-1].argmin()]
    for j in range(c.shape[1]-1,0,-1): way.append(back[way[-1],j])
    line=y[r][np.array(way[::-1])]; mid=float(np.median(line)); d=yy-np.interp(x,x[col],line)[None]; pick=lambda a,b,w: L[(d>a)&(d<b)&(abs(xx)<w)]; beside=L[(abs(xx)>cx+.12)&(abs(yy)<.35)]
    # how much a place looks like lip and not like the skin round it, for the upper and the lower one apart; then the outline whose edges fall where that changes most
    F=[]
    for A,B in((pick(.03,.15,.4),pick(.40,.52,.35)),(pick(-.20,-.05,.4),pick(-.60,-.50,.35))): w,b=apart(A,np.concatenate([B,beside])); F.append(gaussian_filter(np.clip(L@w-b,-.6,1.4),2.))
    G=[-np.gradient(f,axis=0) for f in F]; t=abs(np.linspace(-1,1,81)); s_=np.clip((1-t)/.3,0,1); weight=s_*s_*(3-2*s_)+.15; full=len(h)>4; mid=h[3]-my if full else mid
    def score(p):
        q,u,l,b=lipCurves(p,mid); at=lambda A,v: read(A,Y(v),X(q)); return -(.5*((at(G[1],l)-at(G[0],u))*weight).sum()+1.6*(at(F[0],b+(u-b)*.6).mean()+at(F[1],b+(l-b)*.6).mean()-at(F[0],u+.07).mean()-at(F[1],l-.07).mean())+.35*(np.minimum(at(dark,b),14)*(.6+1.2*t**2)).mean()-15*p[0]**2-11*(p[1]-cx)**2)
    p=differential_evolution(score,[pin(0,.02,(-.07,.07)),(cx-.02,cx+.02) if full else (cx*.8,cx*1.12),pin(4,.02,(.10,.42)),(0,.3),(1.2,2.6),pin(5,.03,(.14,.52)),(1.5,3.2),(-.05,.05),(h[2]-h[3]-.015,h[2]-h[3]+.015) if full else (-.12,.12),(.5,1.2),(.5,1.2)],seed=1,maxiter=160,popsize=14,tol=1e-6,polish=False).x; return lipCurves(p,mid)
OPEN=lambda t,p: (lambda a,b,ya,yb,hu,ku,hl,kl,pu,pl: ((a+b)/2+t*(b-a)/2,(ya+yb)/2+t*(yb-ya)/2+hu*(1-t**2)**pu*(1+ku*t),(ya+yb)/2+t*(yb-ya)/2-hl*(1-t**2)**pl*(1+kl*t)))(*p)   # (x, the upper and the lower edge; p: where it begins and ends, how high it is there, how high the upper lid stands over that, how far outwards its bow leans, the same of the lower lid, how blunt the two are)
def eye(meta,img):
    """The opening of the eye at +x: where the white of it ends. Beside the iris alone, as that can be as dark as the lashes: the curve goes on evenly over it."""
    f=cv2.GaussianBlur(img,(0,0),1.2).astype(np.float32); mx,mn=f.max(2),f.min(2); H,W=mx.shape; X=lambda x: x*PX-.5; Y=lambda y:(1-y)*PX-.5; xx,yy=np.meshgrid((np.arange(W)+.5)/PX,1-(np.arange(H)+.5)/PX); ix,_,ir=(meta.get('iris') or (1,.035,.17))[:3]
    skin=np.median(f[(yy<-.4)&(yy>-.7)&(abs(xx-1)<.4)],0); pale=(skin.max()-skin.min())/skin.max(); light=np.percentile(mn[(abs(xx-1)<.5)&(abs(yy-.03)<.09)],92); S=gaussian_filter(np.clip((mn/light-.35)/.4,0,1)*np.clip((pale*.95-(mx-mn)/(mx+6))/(pale*.45),0,1),1.); g=-np.gradient(S,axis=0); t=np.linspace(-1,1,61); within=np.array([.15,.35,.5,.65,.85])[:,None]
    curves=lambda p: OPEN(t,p)
    def score(p):
        q,u,l=curves(p); at=lambda A,v: read(A,Y(v),X(q)); w=(abs(q-ix)>=ir)*1.; ins=np.mean([(at(S,l+(u-l)*k)*w).sum()/w.sum() for k in within[:,0]]); out=((at(S,u+.04)+at(S,l-.04))*w).sum()/w.sum()/2+.5*read(S,Y(np.array(p[2:4])),X(np.array([p[0]-.03,p[1]+.03]))).mean()
        return -(.35*((at(g,l)-at(g,u))*w).sum()+1.5*(ins-out))+5.6*((p[4]-.15)**2+(p[6]-.13)**2)+.3*(p[5]**2+p[7]**2)
    p=differential_evolution(score,[(.42,.68),(1.36,1.62),(-.10,.06),(-.06,.12),(.07,.27),(-.35,.35),(.06,.22),(-.35,.35),(.6,1.1),(.6,1.1)],seed=1,maxiter=140,popsize=12,tol=1e-6,polish=False).x; return curves(p)
def found(pos,uv,I,C,meta,hint=None,opening=None):
    my=meta['at']['lips'][1]; e=[v for v,_ in eyes(pos,uv,I,C,-.8,1.,2.2,PX,meta.get('slant'))]; m,_=front(pos,uv,I,C,my-.6,my+.6,1.2,PX); h=list(hint) if hint else None; return [OPEN(np.linspace(-1,1,61),p) for p in opening] if opening else [eye(meta,v[:,int(2.2*PX):]) for v in e],lips(meta,m,h),e,m
def packed(E,L,mouth):
    """(`rims`, `lit`)"""
    a=np.zeros((3,N,4)); x0,x1,y0,y1=EYE; x=np.linspace(x0,x1,N); code=lambda v,lo,hi: (v-lo)/(hi-lo)*255
    for i,(q,u,l) in enumerate(E):   # (past its ends the opening is shut, and goes on level inwards and a little upwards outwards, as a line of make-up would)
        on=lambda v: np.where(x<q[0],v[0],np.where(x>q[-1],v[-1]+.30*(x-q[-1]),np.interp(x,q,v))); a[i]=np.c_[code(on(u),y0,y1),code(on(l),y0,y1),np.full(N,code(q[0],x0,x1)),np.full(N,code(q[-1],x0,x1))]
    q,u,l,b=L; X,Y=LIP; x=np.linspace(-X,X,N); on=lambda v: code(np.interp(x,q,v),-Y,Y); a[2]=np.c_[on(u),on(l),on(b),np.where((x>q[0]-.02)&(x<q[-1]+.02),255,0)]
    H,W=mouth.shape[:2]; xx,yy=np.meshgrid((np.arange(W)+.5)/PX-1.2,.6-(np.arange(H)+.5)/PX); lum=((mouth/255.)**2.2)@np.array([.11,.59,.30]); at=lambda v: np.interp(xx[0],q,v)[None]; in_=(xx>q[0])&(xx<q[-1]); return a.clip(0,255).round().astype(np.uint8),[round(float(lum[in_&(yy<at(u))&(yy>at(b)+.02)].mean()),4),round(float(lum[in_&(yy>at(l))&(yy<at(b)-.02)].mean()),4)]
def hintOf(key,what='lips'): return json.load(open(HERE+'/heads.json')).get(key,{}).get(what)
def opened(key): h,a,_=unpack(OUT+key+'.head.bin'); return found(a['pos'],a['uv']/65535,a['I'],cv2.imread(OUT+key+'.head-c.webp'),h['meta'],hintOf(key),hintOf(key,'opening'))
def add(key): E,L,_,m=opened(key); r,lit=packed(E,L,m); k=Pack(); k.meta=dict(lit=lit); k.add('rims',r); return key,k.save(OUT+key+'.rims.bin')
def look(key):
    E,L,e,m=opened(key); big=lambda v,s: cv2.resize(v,None,fx=s,fy=s,interpolation=cv2.INTER_CUBIC); line=lambda v,x,y,c: cv2.polylines(v,[np.c_[x,y].round().astype(np.int32)],False,c,1); out=[big(m,3)]
    for y,c in zip(L[1:],((0,255,0),(0,255,0),(255,255,0))): line(out[0],(L[0]+1.2)*PX*3,(.6-y)*PX*3,c)
    for v,(q,u,l) in zip(e,E):
        w=big(v[int(.45*PX):int(1.25*PX),int(2.5*PX):int(4.*PX)],4.5)
        for y in(u,l): line(w,(q-.3)*PX*4.5,(.55-y)*PX*4.5,(0,255,0))
        out.append(w)
    high=min(540,*(len(v) for v in out)); out=np.hstack([v[:high] for v in out]); cv2.putText(out,key,(10,30),0,1,(255,255,255),2); return cv2.resize(out,None,fx=.6,fy=.6,interpolation=cv2.INTER_AREA)
if __name__=='__main__':
    keys=sys.argv[1:]; from multiprocessing import Pool
    if keys[:1]==['--look']: cv2.imwrite(keys[1],np.vstack(Pool().map(look,keys[2:])))
    else:
        with Pool() as p: [print(k,'edges of eyes and lips; bytes',n) for k,n in p.imap(add,keys)]
