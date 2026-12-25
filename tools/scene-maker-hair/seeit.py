"""python3 seeit.py out.png her-wavy ... : the styles in x/ from four sides, without the game"""
import sys,time; from hair import *; from studio import *; from PIL import Image
set_tex(np.array(Image.open('strips.webp').convert('RGBA'))); W=int(os.environ.get('W',420)); S={}; rows=[]; COL={'mid':(.16,.085,.045),'fair':(.55,.42,.26),'dark':(.012,.010,.010)}[os.environ.get('C','mid')]
FR=os.environ.get('F','bust')
for k in sys.argv[2:]:
    w=k[:3]; s=S.setdefault(w,Sitter(w)); m=dict(np.load(f'x/{k}.npz')); rows.append(np.concatenate([shoot(s,m,v if v in VIEW else float(v),W,W*6//5,int(os.environ.get('P',16)),frame=FR,col=COL,zoom=float(os.environ.get('Z',1)),dy=float(os.environ.get('DY',0))) for v in os.environ.get('V','front,three,side,back').split(',')],1))
save(sys.argv[1],np.ascontiguousarray(np.concatenate(rows)))
