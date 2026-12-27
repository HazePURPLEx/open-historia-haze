import subprocess,sys,numpy as np,cv2
from PIL import Image,ImageDraw,ImageFont
from film import bars,tt,FPS,N
F=lambda w,s:ImageFont.truetype(f'f{w}.ttf',s); W,H=1280,720; D=np.pi/180
ST=[(0,'Today'),(.11,'Thin air'),(.32,'First rain'),(.58,'Green'),(.93,'A second Earth')]
fb,fs,fm=F(700,27),F(500,18),F(500,16)
def card(t):
    c=Image.new('RGBA',(300*2,196*2),(0,0,0,0)); d=ImageDraw.Draw(c); d.rounded_rectangle((0,0,599,391),28,fill=(14,18,22,236),outline=(38,45,53,255),width=2)
    n=[b for a,b in ST if t>=a][-1]; d.text((36,26),n,font=F(700,50),fill=(238,240,242)); d.text((36,92),f'Mars, year {int(round(t*16))}',font=F(500,32),fill=(167,175,184))
    for i,(k,v) in enumerate(zip(('Air','Warmth','Water','Life'),bars(t))):
        y=162+i*54; d.text((36,y-19),k,font=F(500,30),fill=(167,175,184)); d.rounded_rectangle((176,y-7,564,y+7),7,fill=(37,43,50)); 
        if v>.02: d.rounded_rectangle((176,y-7,176+int(388*v),y+7),7,fill=(214,165,74))
    a=np.asarray(c.resize((300,196),Image.LANCZOS)).astype('f4')/255; return a
def put(im,a,x,y): h,w=a.shape[:2]; r=im[y:y+h,x:x+w]; r[:]=r*(1-a[:,:,3:])+a[:,:,:3]*255*a[:,:,3:]
HIT=[(2.35,8,38),(3.05,40,52),(3.6,-14,14),(4.15,22,30),(4.75,-2,56)]  # when (s), longitude, latitude
def disc(f,lo,la,n):
    l0=44-86*f/n; ti=12*D; x=np.cos(la*D)*np.sin((lo-l0)*D); z=np.cos(la*D)*np.cos((lo-l0)*D); y=np.sin(la*D); return x, y*np.cos(ti)-z*np.sin(ti), y*np.sin(ti)+z*np.cos(ti)
def glow(L,x,y,r,c,k):
    R=int(r*3)+2; x0,y0=int(x)-R,int(y)-R; yy,xx=np.mgrid[0:2*R+1,0:2*R+1]; g=np.exp(-((xx+x0-x)**2+(yy+y0-y)**2)/(r*r))*k
    a,b,c2,d=max(0,x0),max(0,y0),min(W,x0+2*R+1),min(H,y0+2*R+1)
    if a<c2 and b<d: L[b:d,a:c2]+=g[b-y0:d-y0,a-x0:c2-x0,None]*np.array(c,'f4')
def space(im,f,n):
    s=f/FPS; L=np.zeros((H,W,3),'f4'); t=tt(f,n)
    for i in range(26): # mirrors round the planet, turning sunlight down on it
        on=np.clip((t-.015-i*.004)*30,0,1)*np.clip((.97-t)*12,0,1); an=i/26*2*np.pi+s*.16; X,Y,Z=1.24*np.cos(an),.34*np.sin(an)+.16*np.cos(an),np.sin(an)
        if on<=0 or(Z<0 and X*X+Y*Y<1): continue
        tw=.55+.45*np.sin(an*9+s*2.2+i); x,y=640+318*X,360-318*Y; glow(L,x,y,1.5,(255,232,180),on*(.55+.5*tw)); glow(L,x,y,5,(255,205,120),on*.20*tw)
    for h,lo,la in HIT:
        x,y,z=disc(f,lo,la,n); u=s-h
        if -1.0<u<0:
            tx,ty,_=disc(int(h*FPS),lo,la,n); q=1+u; hx,hy=640+318*(tx-1.15*(1-q)**1.15*1.5),360-318*(ty+.95*(1-q)**1.15*1.5); dx,dy=-.77,-.63
            for k in range(70): glow(L,hx+dx*k*2.6*(.5+.9*q),hy+dy*k*2.6*(.5+.9*q),1.5+k*.06,(190,225,255),1.15*np.exp(-k/22)*min(1,q*4))
            glow(L,hx,hy,3.8,(255,255,255),1.8);glow(L,hx,hy,11,(150,205,255),.45)
        elif 0<=u<2.6 and z>0:
            X,Y=640+318*x,360-318*y; glow(L,X,Y,6+26*min(u*5,1),(255,236,200),2.2*np.exp(-u*5)); 
            r=(10+44*(1-np.exp(-u*1.7))); yy,xx=np.mgrid[int(Y)-70:int(Y)+71,int(X)-70:int(X)+71]; d2=np.sqrt(((xx-X)/max(.35,z**.5))**2+((yy-Y)/.92)**2) if z<.6 else np.hypot(xx-X,yy-Y); g=np.exp(-((d2-r*.72)/(r*.30))**2)*.28+np.exp(-(d2/(r*.80))**2)*.80; g*=np.exp(-u*1.3)*min(1,u*6)
            a,b,c,d=max(0,int(X)-70),max(0,int(Y)-70),min(W,int(X)+71),min(H,int(Y)+71); g=g[b-(int(Y)-70):d-(int(Y)-70),a-(int(X)-70):c-(int(X)-70),None]; R=im[b:d,a:c]; R[:]=R*(1-np.clip(g,0,.9))+np.array((236,242,248),'f4')*np.clip(g,0,.9)
    im[:]=255-(255-im)*np.exp(-L/255*1.0) if L.any() else im
def rd(k): return subprocess.Popen(['ffmpeg','-loglevel','error','-i',f'{k}.mkv','-f','rawvideo','-pix_fmt','rgb24','-'],stdout=subprocess.PIPE)
def shot(k,only=None):
    p=rd(k); n=N[k]
    for f in range(n):
        b=p.stdout.read(W*H*3)
        if len(b)<W*H*3: break
        if only is not None and f not in only: continue
        im=np.frombuffer(b,'u1').reshape(H,W,3).astype('f4')
        if k=='globe': space(im,f,n)
        put(im,card(tt(f,n)),24,24); yield f,im
if __name__=='__main__':
    if len(sys.argv)>1:
        o=[cv2.resize(i.clip(0,255).astype('u1'),(960,540),interpolation=cv2.INTER_AREA) for _,i in shot(sys.argv[1],set(map(int,sys.argv[2:])))]; o=[np.vstack(o[i:i+2]) for i in range(0,len(o),2)]; cv2.imwrite('cut.png',np.hstack(o)[:,:,::-1]); sys.exit()
    e=subprocess.Popen(['ffmpeg','-y','-loglevel','error','-f','rawvideo','-pix_fmt','rgb24','-s',f'{W}x{H}','-r',str(FPS),'-i','-','-c:v','libx264','-crf','17','-preset','slow','-pix_fmt','yuv420p','-movflags','+faststart','out.mp4'],stdin=subprocess.PIPE)
    X=16; tail=[]; out=lambda i:e.stdin.write(i.clip(0,255).astype('u1').tobytes())
    for f,im in shot('globe'):
        if f>=N['globe']-X: tail.append(im)
        else: out(im)
    for f,im in shot('ground'): out(tail[f]*(1-(f+1)/(X+1))+im*(f+1)/(X+1) if f<X else im)
    e.stdin.close(); e.wait(); print('cut')
