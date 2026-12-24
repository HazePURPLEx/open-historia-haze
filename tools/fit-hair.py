"""The hair of maker/hair (made on the newer heads) laid on the heads the app has now, and packed. python3 fit.py [app|<folder with old-*.npz>]
Each head is first scaled and moved onto the other, then every point of hair goes along with the skin nearest to it, and what would end inside is lifted out."""
import sys; sys.path.insert(0,'/home/claude/maker/work/a1')
from hair import *
from garment import quads
D='/home/claude/hairdone/'; O='/home/claude/maker-p/assets/people/'
KEYS={'her':dict(medium='blowdry',wavy='waves',straight='straight',fringe='curtain',bob='bob',ponytail='ponytail',bun='bun',halfup='halfup',pixie='pixie',curls='curls',braids='braids'),'him':dict(short='sidepart',swept='swept',crop='crop',curly='curls',slicked='slicked',buzz='buzz',tied='tied')}
def forward(V,deg): # turns the front and top about the ears, forward and down
    c=np.array([0,.0,-.01]); q=V-c; a=np.radians(deg)*smoothstep(-.02,.06,q[:,2])*smoothstep(.015,.07,q[:,1]); o=q.copy(); o[:,1]=q[:,1]*np.cos(a)-q[:,2]*np.sin(a); o[:,2]=q[:,1]*np.sin(a)+q[:,2]*np.cos(a); return o+c
def vnorm(V,T): return normals(V,T)
for w,ks in KEYS.items():
    n=np.load(D+f'head-{w}.npz'); o=np.load(f'/tmp/oldnew-{w}.npz'); H=type('H',(),dict(h=np.array(__import__('json').load(open(f'/tmp/newh-{w}.json'))),k=1. if w=='him' else .955))(); A=n['V'].copy(); oN=vnorm(o['V'],o['F']); used=np.unique(o['F']); oV=o['V'][used]; oN=oN[used]
    if (oN*(oV-[0,.07,0]))[oV[:,1]>.08].sum()<0: oN=-oN
    tree=cKDTree(oV); skull=(A[:,1]>.03)&((A[:,2]<.02)|(A[:,1]>.10))&(abs(A[:,0])<.074)
    s=np.ones(3); t=np.array([0,0,.025])
    for _ in range(40): # each axis its own scale
        P=A[skull]*s+t; _d,i=tree.query(P); Y=oV[i]; nn=oN[i]; off=((Y-P)*nn).sum(1,keepdims=True)*nn; Q=P+off
        for c in range(3): M=np.c_[A[skull][:,c],np.ones(skull.sum())]; W=abs(nn[:,c])+.05; a,b=np.linalg.lstsq(M*W[:,None],Q[:,c]*W,rcond=None)[0]; s[c]=a; t[c]=b
        t[0]=0
    print(w,'scale',s.round(3),'move',t.round(4))
    B=A*s+t; nB=n['N']; dd,i=tree.query(B,k=6); ok=(oN[i]*nB[:,None]).sum(2)>.2; g=np.where(ok,1/(dd+.002),1e-6); Y=(oV[i]*g[...,None]).sum(1)/g.sum(1,keepdims=True); D0=Y-B; D0=nB*(D0*nB).sum(1,keepdims=True); far=np.linalg.norm(D0,axis=1)>.035; D0[far]*=(.035/np.linalg.norm(D0[far],axis=1))[:,None]
    tb=cKDTree(B); _,j=tb.query(B,k=16)
    def sd(P,V,N,tr):
        d,i=tr.query(P,k=8); g=1/(d+.0015)**2; q=((P[:,None]-V[i])*N[i]).sum(2); return (q*g).sum(1)/g.sum(1),nrm((N[i]*g[...,None]).sum(1))
    # The skin of the one is laid on the skin of the other, smoothly; all the layers over a place then move as one, so none passes through another.
    ear=np.minimum(np.linalg.norm(B-(n['earOutL']*s+t),axis=1),np.linalg.norm(B-(n['earOutR']*s+t),axis=1))<.034
    for q in range(14):
        r,_=sd(B+D0,oV,oN,tree); r=np.clip(r,-.02,.02); r[ear]=0; step=-nB*r[:,None]; D0=D0+step[j].mean(1)
        if q<10: D0=D0[j[:,:9]].mean(1)
    r,_=sd(B+D0,oV,oN,tree); print(' left over, mm',np.percentile(abs(r[~ear])*1000,[50,95]).round(2))
    for key,src in ks.items():
        m=np.load(D+f'done/{w}-{src}.npz'); V=forward(m['V'],3.0 if w=='her' else 9. if key=='short' else 5.5)*s+t; d,i=tb.query(V,k=24); g=np.exp(-((d**2-d[:,:1]**2)/.010**2))+1e-9; V2=V+(D0[i]*g[...,None]).sum(1)/g.sum(1,keepdims=True)
        g2=np.exp(-(d/(.010+d[:,:1]*.6))**2)+1e-9; up=nrm((nB[i]*g2[...,None]).sum(1)); V2=V2+up*(.0016*np.exp(-d[:,:1]/.03))
        P=V2+H.h; F_=m['F']; y=V2[:,1]; X=np.stack([smoothstep(.0,.30,np.maximum(0,.02-y))*np.clip(m['loose'],0,1),m['depth'],m['rand'],np.zeros(len(P))],1)
        K=Pack(); K.add('pos',P,'q16',6e-5); K.add('nor',np.round(nrm(m['N'])*127).astype(int),'d16'); K.add('tan',np.round(nrm(m['T'])*127).astype(int),'d16'); K.add('uv',np.round(np.clip(m['uv'],0,1)*32767).astype(int),'d16'); K.add('ha',np.round(np.clip(X,0,1)*255).astype(int),'d16'); K.add('I',F_,'tri')
        a=smoothstep(-.17,-.015,y/H.k); b=smoothstep(-.26,-.12,y/H.k)*(1-a); c=1-a-b; ix=[BONES.index(x) for x in('head','neck02','spine01')]; q=np.round(np.stack([a,b,c],1)*255).astype(int); q[:,0]+=255-q.sum(1); K.add('si',np.tile(np.array(ix+[0],np.uint8),(len(P),1))); K.add('sw',np.c_[q,np.zeros(len(P),int)].astype(np.uint8))
        K.meta=dict(kind='hair',slot='hair',low=float(P[:,1].min()),roots='full'); z=K.save(O+f'{w}.hair-{key}.bin'); a1,_=sd(V2,oV,oN,tree); print(w,key,len(F_),z//1024,'KB, inside',int((a1<-.002).sum()))
im=np.asarray(Image.open(D+'done/strips.webp').convert('RGBA')).astype(np.float32)/255; im=cv2.resize(im,(1024,1024),interpolation=cv2.INTER_AREA); 
# every lock the same all over in its middle tone, lean and depth, so that no layer stands out from the one beside it
for c in range(8):
    q=im[:,c*128:c*128+128]; a=q[...,0]+1e-4
    for k,to in ((1,.53),(2,.5),(3,.74)):
        num=cv2.blur(np.repeat((q[...,k]*a).sum(1,keepdims=True),4,1),(1,161),borderType=cv2.BORDER_REPLICATE)[:,:1]; den=cv2.blur(np.repeat(a.sum(1,keepdims=True),4,1),(1,161),borderType=cv2.BORDER_REPLICATE)[:,:1]
        q[...,k]=np.clip(q[...,k]+to-num/den,0,1)
# where there is no hair in the picture, the tone and lean of the hair beside it, or edges would glitter
a=im[...,0]; keep=np.clip((a-.25)/.35,0,1)
for k in (1,2,3):
    num=im[...,k]*keep; den=keep.copy(); out=None; w=1e-4
    n2,d2=cv2.GaussianBlur(num,(0,0),2),cv2.GaussianBlur(den,(0,0),2); n3,d3=cv2.GaussianBlur(num,(0,0),9),cv2.GaussianBlur(den,(0,0),9); im[...,k]=np.where(keep>=1,im[...,k],keep*im[...,k]+(1-keep)*((n2+.02*n3+1e-4*.5)/(d2+.02*d3+1e-4)))
print('strips',quads([im[...,i] for i in range(4)],O+'hair.webp',74)//1024,'KB')
