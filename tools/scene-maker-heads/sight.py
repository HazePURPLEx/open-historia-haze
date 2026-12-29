"""So that one of his heads can look aside: python3 sight.py key …  (head.py does it by itself for a new one, after rims.py.) Its eyes are painted on, and were made looking straight ahead. From the finished head alone; nothing of the head is changed.
Written into <key>.rims.bin, beside the edges of the eyes: `sight`, a picture 96 wide and 144 high (red, green, blue, and how much of it is there), read by people/heads.js:
  rows 0 to 47 the eye at +x, 48 to 95 the one at -x, both from the nose outwards (.42 to 1.58) and from below up (-.26 to .32): the opening as if no iris were in it, and how much each place is of the eyeball and not of lid or lash;
  rows 96 to 143 the two irises whole, 48 by 48 each, 1.25 times as wide as they are, with what the lids hid of them filled in from the rest.
In its meta, `irises` (found, or as `irisesAt` in heads.json has them, where they aren't a human's): where each is and how wide, [x, y, half its width], in halves of the distance between the eyes.
python3 sight.py --look out.jpg key …  draws each pair looking ahead (as made), to both sides, up and down. LOOK at it for a new head."""
from rims import *
WHITE=(.42,1.58,-.26,.32); WW,WH,IS=96,48,48; WIDE=1.25; FINE=250
soft=lambda a,b,x:(lambda k:k*k*(3-2*k))(np.clip((x-a)/(b-a)*1.,0,1))
def irisOf(img,X,Y,xx,yy,on,at):
    """Where the iris is and how wide: the round thing in the opening whose edge at both sides is sharpest."""
    g=cv2.GaussianBlur(img.max(2).astype(np.float32),(0,0),1.5); t=np.radians(np.r_[np.arange(-38,39,4),np.arange(142,219,4)]); best=(-1e9,None); inside=cv2.erode(on.astype(np.float32),np.ones((5,5)))
    for r in np.arange(.140,.232,.004):
        for x in np.arange(at[0]-.09,at[0]+.091,.01):
            for y in np.arange(at[1]-.07,at[1]+.051,.01):
                px=lambda k:(X(x+k*r*np.cos(t)),Y(y+k*r*np.sin(t))); o,i=px(1.12),px(.88); w=read(inside,o[1],o[0])*read(inside,i[1],i[0])
                sides=[w[:20],w[20:]]
                if min(q.sum() for q in sides)<5: continue
                d=read(g,o[1],o[0])-read(g,i[1],i[0]); s=min((d[k]*q).sum()/q.sum() for k,q in zip((slice(0,20),slice(20,40)),sides))-900*((x-at[0])**2+(y-at[1])**2)-1500*(r-at[2])**2
                if s>best[0]: best=(s,(float(x),float(y),float(r)))
    return best if best[1] else (0,tuple(at))
def sight(pos,uv,I,C,meta,rims,irises_=None):
    x0,x1,y0,y1=WHITE; e0,e1,f0,f1=EYE; both_=eyes(pos,uv,I,C,-.6,.7,1.9,FINE,meta.get('slant')); out=np.zeros((WH*2+IS,WW,4),np.uint8); irises=[]; at=(meta.get('iris') or [1,.035,.17])[:3]
    held=[]
    for side in(0,1):
        v=both_[side][0][:,int(1.9*FINE):].astype(np.float32); H,W=v.shape[:2]; X=lambda x:x*FINE-.5; Y=lambda y:(.7-y)*FINE-.5; xx,yy=np.meshgrid((np.arange(W)+.5)/FINE,.7-(np.arange(H)+.5)/FINE)
        q=rims[side]/255.; gx=np.linspace(e0,e1,N); up,low=(np.interp(xx[0],gx,q[:,k]*(f1-f0)+f0)[None] for k in(0,1)); a,b=q[0,2]*(e1-e0)+e0,q[0,3]*(e1-e0)+e0
        ball=soft(-.004,.016,up-yy)*soft(-.004,.012,yy-low)*soft(0,.02,xx-a)*soft(0,.02,b-xx); on=ball>.6; held.append((v,X,Y,xx,yy,up,low,a,b,ball,on,*((0,tuple(irises_[side])) if irises_ else irisOf(v,X,Y,xx,yy,on,at))))
    if not irises_ and max(abs(p-q) for p,q in zip(held[0][-1],held[1][-1]))>.04: best=min(held,key=lambda h:abs(h[-1][2]-at[2]))[-1]; held=[(*h[:-1],best) for h in held]   # (two eyes are alike: where they came out unlike, the one as wide as irises are is right: the other is its pupil)
    for side,(v,X,Y,xx,yy,up,low,a,b,ball,on,_,(x,y,r)) in enumerate(held):
        irises.append([round(x,3),round(y,3),round(r,3)]); far=np.hypot(xx-x,yy-y)/r
        # the white: what the iris covers is filled in evenly from the white beside it, a little darker under the upper lid; where the iris reaches so far into the corner that there is none beside it, the white of the rest of the eye
        hole=soft(1.24,1.14,far)*soft(low-.03,low-.01,yy)*soft(up+.03,up+.01,yy); known=((ball>.95)&(far>1.22)&(xx>a+.09)&(xx<b-.05)).astype(np.float32); wide=lambda A: cv2.GaussianBlur(A,(0,0),.10*FINE); w=wide(v*known[...,None])/np.maximum(wide(known),1e-4)[...,None]; plain=np.median(v[known>0],0) if (known>0).any() else np.full(3,190.); t_=np.clip(wide(known)/.01,0,1)[...,None]; w=w*t_+plain*(1-t_); w*=1-.24*soft(.11,.0,up-yy)[...,None]; w=v*(1-hole[...,None])+w*hole[...,None]
        # the iris: what a lid hides of it comes from its other half, or from what is as far from its middle elsewhere
        g=((np.arange(IS)+.5)/IS*2-1)*WIDE; ix,iy=np.meshgrid(g,g); f=np.hypot(ix,iy); k=np.minimum(1,.90/np.maximum(f,1e-6)); ix,iy=ix*k,iy*k   # (its edge goes on outwards as it is just inside, so that no white comes along)
        take=lambda A,u,z: cv2.remap(A,X(x+u*r).astype(np.float32),Y(y+z*r).astype(np.float32),cv2.INTER_LINEAR); open_=cv2.erode((ball>.9).astype(np.float32),np.ones((9,9))); ir,s=take(v,ix,iy),take(open_,ix,iy); other,s2=take(v,ix,-iy),take(open_,ix,-iy); both=(s>.95)&(s2>.95)&(iy>.25); gain=np.median(ir[both]/np.maximum(other[both],3),0).clip(.5,1.1) if both.sum()>20 else 1
        h=np.minimum(f,.9); ring=np.zeros((IS*IS,3))
        for j in range(IS*IS): m=(abs(h-h.flat[j])<.06)&(s>.95); ring[j]=np.median(ir[m],0) if m.sum()>3 else np.median(ir[s>.95],0)
        fill=np.where((s2>.95)[...,None],other*gain,ring.reshape(IS,IS,3)); q_=cv2.GaussianBlur((s>.95).astype(np.float32),(0,0),1.5); s_=np.minimum(q_,s)[...,None]; ir=ir*s_+fill*(1-s_); alpha=soft(1.05,.93,f)
        gx_=x0+(np.arange(WW)+.5)/WW*(x1-x0); gy_=y0+(np.arange(WH)+.5)/WH*(y1-y0); mx,my=np.meshgrid(gx_,gy_); small=lambda A: cv2.remap(cv2.GaussianBlur(A.astype(np.float32),(0,0),1.),X(mx).astype(np.float32),Y(my).astype(np.float32),cv2.INTER_LINEAR)
        out[side*WH:(side+1)*WH]=np.dstack([small(w)[...,::-1],small(ball)*255]).clip(0,255).round(); out[WH*2:,side*IS:(side+1)*IS]=np.dstack([ir[...,::-1],alpha*255]).clip(0,255).round()
    return out,irises
def into(key):
    h,a,_=unpack(OUT+key+'.head.bin'); f=OUT+key+'.rims.bin'; m,b,_=unpack(f); S,irises=sight(a['pos'],a['uv']/65535,a['I'],cv2.imread(OUT+key+'.head-c.webp'),h['meta'],b['rims'],hintOf(key,'irisesAt')); return m['meta'],b['rims'],S,irises
def add(key): m,r,S,irises=into(key); k=Pack(); k.meta={**m,'irises':irises}; k.add('rims',r); k.add('sight',S); return key,irises,k.save(OUT+key+'.rims.bin')
def look(key):
    h,a,_=unpack(OUT+key+'.head.bin'); _,_,S,irises=into(key); v=eyes(a['pos'],a['uv']/65535,a['I'],cv2.imread(OUT+key+'.head-c.webp'),-.35,.45,1.8,FINE,h['meta'].get('slant')); k_=int(1.8*FINE); img=np.hstack([v[1][0][:,::-1][:,:k_],v[0][0][:,k_:]]); x0,x1,y0,y1=WHITE; row=[img]
    for sx,sy in((-.17,0),(.17,0),(0,.07),(0,-.10),(.1,-.05)):
        o=img.astype(np.float32); H,W=o.shape[:2]; xx,yy=np.meshgrid((np.arange(W)+.5)/FINE-1.8,.45-(np.arange(H)+.5)/FINE)
        for side,sg in((0,1),(1,-1)):
            q=xx*sg; T=S[side*WH:(side+1)*WH].astype(np.float32); on=(q>x0)&(q<x1)&(yy>y0)&(yy<y1); at=lambda A,u,z: cv2.remap(A,u.astype(np.float32),z.astype(np.float32),cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE); t=at(T,(q-x0)/(x1-x0)*WW-.5,(yy-y0)/(y1-y0)*WH-.5); x,y,r=irises[side]; u,z=(q-x-sx*sg)/r/WIDE,(yy-y-sy)/r/WIDE; J=S[WH*2:,side*IS:(side+1)*IS].astype(np.float32); i=at(J,(u+1)/2*IS-.5,(z+1)/2*IS-.5); k=i[...,3:]/255*((abs(u)<1)&(abs(z)<1))[...,None]; c=t[...,:3]*(1-k)+i[...,:3]*k; al=t[...,3:]/255*on[...,None]; o=o*(1-al)+c[...,::-1]*al
        row.append(o.clip(0,255).astype(np.uint8))
    p=np.hstack([v[:,80:-80] for v in row]); cv2.putText(p,key,(8,18),0,.55,(255,255,255),1); return p
if __name__=='__main__':
    keys=sys.argv[1:]; from multiprocessing import Pool
    with Pool() as p:
        if keys[:1]==['--look']: cv2.imwrite(keys[1],np.vstack(p.map(look,keys[2:])))
        else: [print(*v) for v in p.imap(add,keys)]
