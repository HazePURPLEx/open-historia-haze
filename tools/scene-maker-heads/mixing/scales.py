"""The scales themselves, drawn once for every head that has any (people/skin.js): a seamless piece, laid over face, neck and body by where on the body a point is.
A head's own are painted far too coarse to be looked at from near by.   python3 scales.py  ->  scales.webp (r how light, g b how it slopes; a few seconds)"""
import numpy as np,cv2; from scipy.spatial import cKDTree
from ears import P as OUT
S,N,M=1024,26,30   # points of the picture; scales across and down (rows lie closer, as in a honeycomb)
STEEP=1.6          # the steepest slope the picture can say
def soft(s,seed):
    f=np.fft.fft2(np.random.default_rng(seed).normal(size=(S,S))); k=np.fft.fftfreq(S); n=np.real(np.fft.ifft2(f*np.exp(-2*(np.pi*s)**2*(k[:,None]**2+k[None]**2)))); return n/n.std()
def main():
    rng=np.random.default_rng(11); gx,gy=np.meshgrid(np.arange(N),np.arange(M)); P=(np.stack([(gx+.5*(gy%2)+.25)/N,(gy+.5)/M],-1).reshape(-1,2)+rng.normal(0,.0062,(N*M,2)))%1
    yy,xx=np.mgrid[0:S,0:S]/S; Q=np.stack([xx,yy],-1).reshape(-1,2); Q2=Q+np.stack([soft(9,1).ravel(),soft(9,2).ravel()],-1)*.0016   # (edges are not quite straight)
    for _ in range(2):   # evened out a little
        i=cKDTree(P,boxsize=1).query(Q[::7])[1]; d=(Q[::7]-P[i]+.5)%1-.5; P=(P+.5*np.stack([np.bincount(i,d[:,k],len(P)) for k in (0,1)],-1)/np.maximum(1,np.bincount(i,minlength=len(P)))[:,None])%1
    i=cKDTree(P,boxsize=1).query(Q2%1,k=3)[1]; a,b,c=[(P[i[:,j]]-Q2+.5)%1-.5 for j in range(3)]; edge=lambda b:((a+b)/2*(b-a)).sum(1)/np.linalg.norm(b-a,axis=1); e1,e2=edge(b),edge(c); k=.0035; m=np.minimum(e1,e2)-np.maximum(k-abs(e1-e2),0)**2/k/4   # (how far from the edge; the corners are round)
    R=.5/N; v=np.clip(m/R,0,1).reshape(S,S); rx,ry=[(-a[:,j]/R).reshape(S,S) for j in (0,1)]; own=rng.random((len(P),4))[i[:,0]].reshape(S,S,4); top=1-(1-np.clip(v/.62,0,1))**2.4
    h=top*(.86+.20*own[:,:,0])+.16*top*np.clip(ry*.9,-1,1)+.10*np.exp(-(rx/.22)**2)*top+.018*soft(1.6,5)+.03*soft(5,6)*top   # rounded, higher at the lower edge, with a low keel
    H=cv2.GaussianBlur(np.pad(h.astype(np.float32),16,mode='wrap'),(0,0),1.1)[16:-16,16:-16]*R*S*.42; n=[-(np.roll(H,-1,1)-np.roll(H,1,1))/2,(np.roll(H,-1,0)-np.roll(H,1,0))/2]
    light=np.clip(.5+.17*(own[:,:,2]-.5)*2+.05*soft(3,8)+.05*np.clip(ry,-1,1),0,1)*(.30+.70*np.clip(v/.30,0,1)**.7)
    cv2.imwrite(OUT+'scales.webp',(np.dstack([*[np.clip(s/STEEP*.5+.5,0,1) for s in n[::-1]],light])*255).round().astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,90])
if __name__=='__main__': main()
