"""python3 try.py her-waves ... : makes styles and shows them from four sides (out in /tmp/w)"""
import sys,time,os; from styles import *; from studio import *
FRAME={'her-'+k:'bust' for k in('straight','waves','braids','curtain','ponytail','halfup','curls','blowdry')}
SHIFT={'her-ponytail':.055,'him-tied':.03,'her-halfup':.02,'her-bun':.02}
if __name__=='__main__':
    set_tex(np.load('/tmp/strips.npy')); cut_=int(os.environ.get('CUT',0)); mode=int(os.environ.get('MODE',0)); W=int(os.environ.get('W',480)); rows=[]
    for k in sys.argv[1:]:
        t=time.time(); who=k[:3]; H=head(who); s=Sitter(who); m=finish(H,join(STYLES[k](H)),s); q=H.skin(m['V'])[0]; b=np.argsort(q)[:3]; print(np.round(m['V'][b],3).tolist(),(q<.0002).sum()); print(k,len(m['F']),'tris; closest to skin %.2f mm'%(H.skin(m['V'])[0].min()*1e3),'%.1fs'%(time.time()-t)); rows.append(np.concatenate([shoot(s,m,v,W,W*5//4,24,mode=mode,ao=m['_skin'],cut=cut_,frame=os.environ.get('FRAME',FRAME.get(k,'head')),shift=SHIFT.get(k,0.),zoom=float(os.environ.get('Z',1)),dy=float(os.environ.get('DY',0))) for v in os.environ.get('V','front,three,side,back').split(',')],1))
    save('/tmp/w/s.png',np.concatenate(rows))
