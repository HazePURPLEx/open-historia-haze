"""outlines of the whole bodies, flat, front and side, with heads counted. python3 sil.py out.png name ..."""
from mb import *; import cv2,sys
from choice import *
def out(who,V,H=900):
    F=quads(who); k=H*.94/2.0; o=[]
    for ax in(0,2):
        im=np.full((H,360 if ax==0 else 240),245,np.uint8); P=np.stack([V[:,ax]*k+im.shape[1]/2,H-20-(V[:,1]-V[:,1].min())*k],1); P=np.round(P*16).astype(np.int32)
        for t in tri(F): cv2.fillConvexPoly(im,P[t],90,cv2.LINE_AA,4)
        o.append(im)
    return np.hstack(o)
def sized(who,V): h=V[:,1].max()-V[:,1].min(); return V*HEIGHT[who]/h
