# Makes public/space-age/ground/{sand,crust,gravel,rock}.webp out of four photographed surfaces of Poly Haven (README.md).
#   python3 -I grounds.py <folder with the 1k jpg files> <where to>
# Four grey squares a picture: how it leans east, how it leans north to south, how light, how high; each against its own mean
import numpy as np, sys
from PIL import Image
from numpy.fft import fft2,ifft2
def blur(a,s):
    n=a.shape[0]; f=np.fft.fftfreq(n); k=np.exp(-2*(np.pi*s)**2*(f[:,None]**2+f[None,:]**2)); return np.real(ifft2(fft2(a)*k))
for out,name in (("sand","sandy_gravel_02"),("crust","dry_ground_rocks"),("gravel","gravel_floor_02"),("rock","rock_face_03")):
    d=np.asarray(Image.open(f"{sys.argv[1]}/{name}_diff.jpg").convert("RGB")).astype(float)/255; lum=(d@[.3,.5,.2]); lum=np.where(lum<.04045,lum/12.92,((lum+.055)/1.055)**2.4)
    n=np.asarray(Image.open(f"{sys.argv[1]}/{name}_nor_gl.jpg").convert("RGB")).astype(float)/127.5-1; nz=np.maximum(n[...,2],.25)
    h=np.asarray(Image.open(f"{sys.argv[1]}/{name}_disp.jpg").convert("L").resize(lum.shape)).astype(float)
    a=-n[...,0]/nz; b=n[...,1]/nz; a-=a.mean(); b-=b.mean()
    wide=60 if out!="rock" else 200
    l=lum/np.maximum(blur(lum,wide),.01); h=h-blur(h,wide); h/=h.std()*6
    print(out,lum.shape,"lean",a.std().round(3),b.std().round(3),"light",l.std().round(3),np.percentile(l,[1,50,99]).round(2))
    q=lambda v:np.clip(v*255+.5,0,255).astype(np.uint8)
    pic=np.vstack([np.hstack([q(a/4+.5),q(b/4+.5)]),np.hstack([q(l/2.5),q(h+.5)])])
    Image.fromarray(pic).save(f"{sys.argv[2]}/{out}.webp",quality=78,method=6)
