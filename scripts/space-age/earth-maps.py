# The Earth of the Space map (public/earth): base.webp what it looks like, heights.webp and rivers.webp as world/worldMaps.js reads them.
# Made from the game's own offline relief (public/offline-relief, ETOPO1 by NOAA, public domain): its light blues are read as shallow sea, its browns as
# high ground, and the deserts, forests and ice are painted by latitude and from a short list. Run it from the repository's root; it needs numpy and Pillow.
import numpy as np
from PIL import Image, ImageFilter
W,H=2048,1024
sheet=Image.new('RGB',(2048,2048))
for y in range(8):
    for x in range(8): sheet.paste(Image.open(f'public/offline-relief/3/{y}/{x}.jpg').convert('RGB'),(x*256,y*256))
im=np.asarray(sheet).astype(np.float32)/255
lat=(0.5-(np.arange(H)+.5)/H)*np.pi; la=np.clip(lat,-1.4835,1.4835)
v=np.clip((0.5-np.log(np.tan(np.pi/4+la/2))/(2*np.pi))*2048,0,2047).astype(int)
rgb=im[v][:, :W]                                   # -> evenly by latitude
r,g,b=rgb[...,0],rgb[...,1],rgb[...,2]
latd=np.degrees(lat)[:,None]*np.ones((1,W)); lon=((np.arange(W)+.5)/W*360-180)[None,:]*np.ones((H,1))
sat=rgb.max(-1)-rgb.min(-1)
sea=(b>r+.09)&(b>=g-.02)
from PIL import Image as I
def blur(a,s): 
    x=I.fromarray((np.clip(a,0,1)*255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(s)); return np.asarray(x).astype(np.float32)/255
seaS=blur(sea.astype(np.float32),1.1)
rng=np.random.default_rng(4)
def noise(n,seed):
    q=np.random.default_rng(seed); out=np.zeros((H,W),np.float32); a=1;t=0
    for k in range(5):
        c=q.random((n*2**k//2+1,n*2**k)).astype(np.float32); c=np.concatenate([c,c[:,:1]],1)
        out+=a*np.asarray(I.fromarray(c).resize((W,H),I.BICUBIC)); t+=a; a*=.55
    return out/t
n1=noise(16,1)-.5; n2=noise(48,2)-.5
deserts=[(-3,23,19,8,1),(20,23,17,8,1),(47,24,11,9,1),(57,31,9,5,.8),(63,41,11,6,.75),(88,40,13,4,.95),(106,42,9,4,.8),(71,27,4,4,.7),(131,-25,13,7,.85),(20,-24,6,5,.7),(-111,33,7,7,.7),(-103,27,4,5,.55),(-70,-23,2.5,7,.95),(-68,-43,3,7,.6),(45,8,6,6,.7),(-7,33,8,3,.4),(-105,42,6,6,.45),(36,33,5,4,.6)]
dry=np.zeros((H,W),np.float32)
for x,y,a,c,k in deserts: dry=np.maximum(dry,k*np.clip(1.5-np.hypot((lon-x)/a,(latd-y)/c)-n1*.9,0,1))
dry=np.clip(dry,0,1)
relief=rgb.mean(-1); fine=relief-blur(relief,5)       # the shading of the hills
brown=np.clip((r-b-.18)*3,0,1)*np.clip((.86-g)*3,0,1); high=np.clip(brown*1.1,0,1)*(~sea); high=blur(high,1.5)
def c(h): return np.array([int(h[i:i+2],16) for i in (1,3,5)],np.float32)/255
def mix(a,b,t): t=t[...,None]; return a*(1-t)+b*t
al=np.abs(latd); jungle=np.clip(1-al/17,0,1); north=np.clip((al-48)/14,0,1); far=np.clip((al-64+n1*9)/8,0,1)
land=np.ones((H,W,3),np.float32)*c('#6b7a3f'); land=mix(land,c('#2f5426')*np.ones(3),np.clip(jungle*1.5+n1*1.1,0,1)); land=mix(land,c('#46582f')*np.ones(3),north*.8); land=mix(land,c('#8d8a4f')*np.ones(3),np.clip(.32+n2*1.4-jungle,0,.6)*(1-north))
land=mix(land,mix(np.ones((H,W,3),np.float32)*c('#c9a36a'),c('#a9784a')*np.ones(3),np.clip(.5+n2*2,0,1)),dry); land=mix(land,c('#7d6a4c')*np.ones(3),high*.65); land=mix(land,c('#8c8a74')*np.ones(3),far*.7)
white=(sat<.075)&(relief>.72)&(al>58)&(~sea)|(latd<-63)&(~sea); white=blur(white.astype(np.float32),1.4)
hima=np.clip(1-np.hypot((lon-88)/16,(latd-32)/5),0,1)*np.clip(high*2,0,1); land=mix(land,c('#e9eef2')*np.ones(3),np.clip(hima*.9*(.6+n2*2),0,1))
land*=(1+np.clip(fine*2.0,-.35,.35))[...,None]; land=mix(land,c('#eef2f5')*np.ones(3),white)
Image.fromarray((np.clip(land,0,1)*255).astype(np.uint8)).save('public/earth/base.webp',quality=86)
# heights: the sea's depth by how light its blue is; the land by its brown. The water stands at -1900 for water=1
depth=np.clip((relief-.28)/.42,0,1); hs=np.where(sea,-1900-60-3600*(1-depth)**1.3, -1780+120*np.clip(relief,0,1)+3300*high+fine*3600)
hs=np.where(sea,np.minimum(hs,-1960),np.maximum(hs,-1770))
n=np.clip(np.round((hs+8000)/8),0,4095).astype(int); out=np.zeros((H,W,3),np.uint8); out[...,0]=n>>4; out[...,1]=(n&15)*17
Image.fromarray(out).save('public/earth/heights.webp',lossless=True)
wet=np.clip(1-dry,0,1); riv=np.zeros((H//2,W//2,3),np.uint8); riv[...,1]=(wet[::2,::2]*200); Image.fromarray(riv).save('public/earth/rivers.webp',quality=80)
