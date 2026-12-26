# Real heights of Mars from its spherical harmonics (MarsTopo719, from the MOLA laser), minus the level surface.
import numpy as np
F='/tmp/ld/topo/sh/examples/ExampleDataFiles/MarsTopo719.shape'; L=719
A=np.loadtxt(F); C=np.zeros((L+1,L+1)); S=np.zeros((L+1,L+1)); l=A[:,0].astype(int); m=A[:,1].astype(int); k=(l<=L); C[l[k],m[k]]=A[k,2]; S[l[k],m[k]]=A[k,3]
C[0,0]=0; C[2,0]+=5158.  # the level surface's own flattening
H,W=1024,2048; lat=np.pi/2-(np.arange(H)+.5)*np.pi/H; x=np.sin(lat); u=np.cos(lat); Fc=np.zeros((H,W//2+1),complex)
pmm=np.ones(H)
for M in range(L+1):
    if M==1: pmm=np.sqrt(3.)*u
    elif M>1: pmm=u*np.sqrt((2*M+1)/(2.*M))*pmm
    a=C[M,M]*pmm; b=S[M,M]*pmm; p2=np.zeros(H); p1=pmm
    for n in range(M+1,L+1):
        f=np.sqrt((2*n+1.)*(2*n-1.)/((n-M)*(n+M))); g=np.sqrt((2*n+1.)*(n-M-1.)*(n+M-1.)/((2*n-3.)*(n-M)*(n+M))) if n>M+1 else 0
        p=f*x*p1-g*p2; a+=C[n,M]*p; b+=S[n,M]*p; p2,p1=p1,p
    Fc[:,M]=(a-1j*b)*(.5 if M else 1)
# longitude -180..180 at the middle of each cell
ph=np.exp(1j*np.arange(W//2+1)*(-np.pi+np.pi/W)); z=np.fft.irfft(Fc*ph,W,axis=1)*W
z.astype('f4').tofile('h.f4'); print(z.min(),z.max())
at=lambda lo,la:z[int((90-la)/180*H),int((lo+180)/360*W)%W]
for n,lo,la in(('Olympus',-133.8,18.4),('Hellas floor',62,-45),('Utopia',117,46),('Valles',-60,-13),('Argyre',-43,-50),('Tharsis',-105,0),('N pole',0,88),('S pole',0,-88)): print(n,round(at(lo,la)))
for q in(-5000,-4500,-4000,-3500,-3000,-2500,-2000,-1500): print(q,round(100*np.average(z<q,weights=np.repeat(np.cos(lat)[:,None],W,1)),1),'%')
