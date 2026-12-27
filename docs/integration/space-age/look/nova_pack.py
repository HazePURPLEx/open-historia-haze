# Packs the maps of prep.c as the game reads them (Game/Space/world/worldMaps.js): python nova_pack.py <folder>
import numpy as np, sys
from PIL import Image
W,H=2048,1024; m=np.fromfile("maps.f4",np.float32).reshape(6,H,W); h,lake,riv,wet,c1,c2=m; out=sys.argv[1]
# (The sea's floor needs no finer steps than are seen.)
hh=np.where(h<-2000,np.round(h/48)*48,np.round(h/16)*16); n=np.clip(np.round((hh+8000)/8),0,4095).astype(int)
b=lambda a:np.clip(np.round(a),0,255).astype(np.uint8)
Image.fromarray(np.dstack([b(n>>4),b((n&15)*17),b(np.where(lake>300,np.round(lake/80)*8,0))])).save(out+"/heights.webp",lossless=True,quality=100,method=6)
Image.fromarray(np.dstack([b(riv*255),b(wet*255),b(riv*0)])).save(out+"/rivers.webp",quality=78,method=6)
Image.fromarray(np.dstack([b(c1*255),b(c2*255),b(wet*255)])).resize((1024,512),Image.BILINEAR).save(out+"/clouds.webp",quality=74,method=6)
# What the ground is under its woods: warm brown earth, paler high up. Small: it hardly shows.
t=np.clip((h.reshape(256,4,512,4).mean((1,3))+1900)/6500,0,1)[...,None]
Image.fromarray((np.array([116,98,66])*(1-t)+np.array([150,140,126])*t).astype(np.uint8)).save(out+"/base.webp",quality=80)
