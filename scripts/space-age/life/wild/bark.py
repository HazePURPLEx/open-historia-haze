# bark.py <folder of Bark007's 1K pictures> <bark.webp>: bumps in red and green, light and dark in blue.
from PIL import Image, ImageFilter; import numpy as np, sys
d = sys.argv[1] + '/Bark007_1K-JPG_'
n=np.asarray(Image.open(d+'NormalGL.jpg').convert('RGB')).astype(float); c=Image.open(d+'Color.jpg').convert('L'); h=Image.open(d+'Displacement.jpg').convert('L')
def wrap(im,r): a=np.tile(np.asarray(im),(3,3)); s=im.size[0]; return np.asarray(Image.fromarray(a).filter(ImageFilter.GaussianBlur(r))).astype(float)[s:2*s,s:2*s]
hi=np.asarray(c).astype(float)-wrap(c,40); lo=np.asarray(h).astype(float)-wrap(h,40)
hi/=hi.std(); lo/=lo.std(); b=np.clip(128+30*(hi*.75+lo*.6),0,255)
Image.fromarray(np.dstack([n[...,0],n[...,1],b]).astype('uint8')).save(sys.argv[2],quality=86,method=6)
