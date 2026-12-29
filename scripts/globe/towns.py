import json,os,numpy as np,cv2
REPO=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../..')
t=json.load(open(os.path.join(REPO,'public/maps/towns.json'))); a=np.array(t['at']).reshape(-1,2)/10; a=np.stack([a[:,0]/40075.0167*360,np.degrees(2*np.arctan(np.exp(-a[:,1]/6378.137))-np.pi/2)],1); n=len(a); W,H=4096,2048; o=np.zeros((H,W),np.float32); print(a[:3],n)
r=np.random.default_rng(3)
for i,(x,y) in enumerate(a):
    x,y=(x,y) if abs(y)<=90 else (y,x)
    p=1.4e7/(1+i*.55)**.78; many=int(3+90*min(1,p/1.2e7)**.62); wide=.8+7*min(1,p/1.5e7)**.5; cx=(x+180)/360*W; cy=(90-y)/180*H; k=max(.2,np.cos(np.radians(y)))
    q=r.normal(size=(many,2))*wide*.55; X=np.round(cx+q[:,0]/k).astype(int)%W; Y=np.clip(np.round(cy+q[:,1]).astype(int),0,H-1); np.add.at(o,(Y,X),.22+.3*r.random(many))
o=cv2.GaussianBlur(o,(0,0),.7)+.35*cv2.GaussianBlur(o,(0,0),2.4); np.clip(np.sqrt(o*.55)*255,0,255).astype(np.uint8).tofile('tex/towns.r')
