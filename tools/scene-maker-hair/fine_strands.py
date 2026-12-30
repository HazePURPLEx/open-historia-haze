"""The picture of single hairs for the hair of many thin layers (fine.py): hair-fine.webp, 2048 x 2048 of how much hair, light and dark, lean, depth. Eight columns of 256, root at the top:
0 close, 1 close at the root and parting into thin ends, 2 open, 3 a few dozen hairs, 4 single stray hairs, 5 a closed sheet, 6 left: short tufts, right: a plait, 7 a curl."""
from strips import *
from locks import ringlet2, coils
import sys
GAME=os.environ.get('GAME') or os.path.join(HERE,'../../public/scene-maker/assets/people/')
def hairs(sh,col,seed,n,floor=0,wide=236,parts=5,conv=.5,l0=.62,root=.05,rad=(.85,1.45),wander=6.,own=1.6,stray=.05,end=.45,edge=.12):
    """n single hairs side by side. In `parts` they keep together and are drawn together to their ends; none is as long as the next"""
    rng=np.random.default_rng(seed); k=110; H=S-6; t=np.linspace(0,1,k)[None]; hw=wide/2; A=[[] for _ in range(6)]
    if floor: o=rng.uniform(-1,1,floor); ln=l0*rng.uniform(.75,1.05,floor)*(1-.12*np.abs(o)**3); r0=rng.random(floor)**1.5*root; v=r0[:,None]+(ln-r0)[:,None]*t; A0=(128+o[:,None]*hw*.97+smooth_noise(rng,floor,k,5)*2.5,v*H+2,rng.uniform(-30,-12,floor)[:,None]*np.ones((floor,k)),rng.uniform(1.1,1.9,floor)[:,None]*(1-.85*st(.6,1.,t)),(.40+rng.normal(0,.05,floor))[:,None]*np.ones((floor,k)),np.zeros((floor,k))); [a.append(b) for a,b in zip(A,A0)]
    o=rng.uniform(-1,1,n); o=np.where(rng.random(n)<edge,np.sign(o)*(1-.25*rng.random(n)**2),o); pc=np.linspace(-1,1,parts+2)[1:-1]+rng.normal(0,.25/parts,parts); pl=rng.uniform(.80,1.,parts); pl[rng.integers(parts)]=1.; p=np.abs(o[:,None]+rng.normal(0,.10,n)[:,None]-pc[None]).argmin(1); c=pc[p]; pw=smooth_noise(rng,parts,k,3)
    far=rng.random(n)<stray; ln=pl[p]*np.where(far,rng.uniform(.4,1.,n),l0+(1-l0)*rng.random(n)**.55); r0=(rng.random(n)**1.6)*root; v=r0[:,None]+(ln-r0)[:,None]*t; q=conv*st(end*.4,1.,v)**1.2; q=np.where(far[:,None],q*.2,q)
    x=128+(o[:,None]*(1-q)+c[:,None]*q)*hw+pw[p]*wander*st(0,.5,v)+smooth_noise(rng,n,k,4)*own*(.4+2.2*v)+smooth_noise(rng,n,k,12)*own*.28
    dz=rng.random(n); g=.50+rng.normal(0,.085,n)[:,None]+smooth_noise(rng,1,200,9)[0][np.clip(((o+1)*99).astype(int),0,199)][:,None]*.045+(dz[:,None]-.5)*.20+.16*(rng.random(n)<.05)[:,None]+smooth_noise(rng,n,k,3)*.025
    B=(x,v*H+2,(dz*22)[:,None]*np.ones(k),rng.uniform(*rad,n)[:,None]*(1-.80*st(.55,1.,t))*(.45+.55*st(0,.04,t)),g*np.ones((n,k)),rng.normal(0,.10,n)[:,None]*np.ones(k)); [a.append(b) for a,b in zip(A,B)]
    X,Y,Z,R,G,Be=[np.concatenate(a) for a in A]; sh.draw(np.clip(X,3,253),Y,Z,R,np.clip(G,.06,.96),Be,(col*256,0,col*256+256,S))
def make_fine():
    sh=Sheet(); hairs(sh,0,1,330,floor=260,parts=4,conv=.45,l0=.78); hairs(sh,1,2,310,floor=130,parts=5,conv=.62,l0=.66,end=.42); hairs(sh,2,3,190,parts=5,conv=.60,l0=.62,end=.35,stray=.08); hairs(sh,3,4,66,parts=4,conv=.55,l0=.52,stray=.15,wander=10); hairs(sh,4,5,13,parts=5,conv=.2,l0=.35,stray=.5,wander=16,own=6.,rad=(.8,1.25))
    hairs(sh,5,6,520,floor=900,wide=250,parts=3,conv=.03,l0=.95,root=.03,wander=2.); tufts(sh); coils(sh); plait(sh); ringlet2(sh); return sh.done()
def game(im,path,q=82):
    o=np.zeros((2*S,2*S),np.uint8); im=im.copy()
    for k in range(4): o[k//2*S:k//2*S+S,k%2*S:k%2*S+S]=np.clip(np.round(im[...,k]*255),0,255)
    Image.fromarray(o).convert('RGB').save(path,quality=q,method=6); return os.path.getsize(path)
if __name__=='__main__': im=make_fine(); print(game(im,GAME+'hair-fine.webp')//1024,'KB'); save(np.round(np.clip(im,0,1)*255).astype(np.uint8),os.path.join(HERE,'fine.webp'))
