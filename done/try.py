"""python3 try.py her-waves ... : makes styles and shows them from four sides (picture: try.png in the temporary folder); W=, V=, Z=, DY=, FRAME=, MODE=, CUT= change the view"""
import sys,time,os,tempfile; from PIL import Image; from styles import *; from studio import *
from make import FRAME,SHIFT,ZOOM
if __name__=='__main__':
    set_tex(np.array(Image.open(os.path.join(HERE,'strips.webp')))); cut_=int(os.environ.get('CUT',0)); mode=int(os.environ.get('MODE',0)); W=int(os.environ.get('W',480)); rows=[]
    for k in sys.argv[1:]:
        t=time.time(); who=k[:3]; H=head(who); s=Sitter(who); m=finish(H,join(STYLES[k](H)),s); print(k,len(m['F']),'tris; closest to skin %.2f mm'%(H.skin(m['V'])[0].min()*1e3),'%.1fs'%(time.time()-t)); rows.append(np.concatenate([shoot(s,m,v,W,W*5//4,24,mode=mode,ao=m['_skin'],cut=cut_,frame=os.environ.get('FRAME',FRAME.get(k,'head')),shift=SHIFT.get(k,0.),zoom=float(os.environ.get('Z',ZOOM.get(k,1))),dy=float(os.environ.get('DY',0))) for v in os.environ.get('V','front,three,side,back').split(',')],1))
    save(os.path.join(tempfile.gettempdir(),'try.png'),np.concatenate(rows))
