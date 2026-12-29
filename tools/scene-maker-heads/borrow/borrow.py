"""A face out of a Meshy model whose hair hides the skull, on the skull, ears and neck of a finished head. How: README.md.
borrow.py look <key> <model.glb>    her front unrolled, with the cut and what counts as her skin: <work>/<key>/look.jpg
borrow.py make <key> <model.glb>    the file for many.py: <work>/<key>/<key>.glb, and pictures of it beside it"""
from sew import *
WORK=os.environ.get('BORROW_WORK','/tmp/borrow'); SET=HERE+'/settings.json'
def standing(name,path,like=None,quiet=False,over=False):
    """The model stood straight, its lashes laid down; kept in the work folder, as it takes a minute."""
    d=f'{WORK}/{name}'; os.makedirs(d,exist_ok=True); f=d+'/standing.npz'; P,N,U,I,C,S,Q=glb(path); stamp=f'{os.path.getmtime(path)} {over}'
    if os.path.exists(f) and str((z:=np.load(f))['stamp'])==stamp: return (z['p'],z['N'],U,I,C,S,Q),z['marks']
    p,N,q=straight(P,N,U,I,C,like,over)
    if not quiet: p,N=calm(p,N,I)
    np.savez(f,p=p,N=N,marks=q,stamp=stamp); return (p,N,U,I,C,S,Q),q
def grid(im):
    im=im.copy()
    for v in np.arange(-1.5,1.6,.1):
        a=int((v+LIM)*PX); c=(0,150,0) if abs(v*2-round(v*2))>.01 else (0,255,0); cv2.line(im,(a,0),(a,n),c,1); cv2.line(im,(0,a),(n,a),c,1); cv2.putText(im,f'{v:.1f}',(a+2,int(.55*PX)),0,.45,(0,255,255),1); cv2.putText(im,f'{-v:.1f}',(int(.35*PX),a-2),0,.45,(0,255,255),1)
    return im
def main(what,key,path):
    S={'other':'woman-26-white-1','cut':CUT,**json.load(open(SET)).get(key,{})}; d=f'{WORK}/{key}'; other,like=standing(S['other'],S.get('originals',WORK)+f"/{S['other']}.glb",quiet=True); her,q=standing(key,path,like,over=S.get('over',False)); ok=q[:468,2]>-9; print('marks from those of',S['other'],round(float(np.linalg.norm((q-like)[:468][ok],axis=1).mean()),3))
    if S.get('under'): her=(*her[:3],her[3][under(her[0],her[3])],*her[4:])
    if S.get('lashes'): her=(pressed(her[0],her[3]),*her[1:])
    if S.get('shut'): p,line=shut(her[0],S); her=(p,*her[1:])
    hC,hR=unrolled(her[0],her[2],her[3],her[4])
    if S.get('marks') or S.get('lips'): her=(*her[:4],repaint(her,hC,S),*her[5:]); hC,hR=unrolled(her[0],her[2],her[3],her[4])
    if S.get('balls'): hR,hC,S['_balls']=balls(hR,hC,her,q); S['_gloss']=unrolled(her[0],her[2],her[3],her[6])[0] if her[6] is not None else None
    if S.get('shut'): hR,hC,c=sealed(hR,hC,line); S['_balls']=S.get('_balls',[])+[c]
    if what=='look':
        cutin=inside(curve(S['cut'])); s=skin(hC,cutin)|cutin; v=hC.copy(); v[~s]//=2; im=[grid(hC),v]
        for i in im: cv2.polylines(i,[at(curve(S['cut'])).astype(int)],True,(255,255,0),2); [cv2.polylines(i,[at(np.array(h)).astype(int)],True,(0,0,255),2) for h in S.get('hidden',[])]
        cv2.imwrite(d+'/look.jpg',np.hstack(im)); cv2.imwrite(d+'/front.jpg',np.hstack([view(her[0],her[1],her[2],her[3],her[4],y,(-3,3,-4.6,3),140)[0] for y in(0,55,-55)])); return
    o,_,_,oI=other[:4]; c=o[oI].mean(1); on=((c[:,1]>-4.9)&(np.hypot(c[:,0],c[:,2]+3)<2.3))|(c[:,1]>-3.2); dC,dR=unrolled(o,other[2],oI[on],other[4]); LR,LC,move,G,S['_ease']=fit(hC,hR,dC,dR,S); cv2.imwrite(d+'/fitted.jpg',cv2.resize(np.hstack(shown(LR,LC)),None,fx=.42,fy=.42,interpolation=cv2.INTER_AREA))
    P,N,U,I,pics,tag=sew(her,other,LR,LC,move,G,S,S.get('triangles',110000)); col=np.array([(200,200,200),(150,220,150),(200,150,150),(230,180,120),(120,180,230)])[tag]; b=(-3.4,3.4,-5.6,3.9); cv2.imwrite(d+'/made.jpg',np.vstack([np.hstack([view(P,N,U,I,c_,y,b if abs(y)<60 else ((-.6,5.2) if y>0 else (-5.2,.6))+b[2:],130)[0] for y in(0,45,-45,85,-85)]) for c_ in(pics[0],None)])); cv2.imwrite(d+'/eyes.jpg',np.vstack([view(P,N,U,I,c_,0,(-2.4,2.4,-.9,1.5),400)[0] for c_ in(pics[0],None)]))
    write(f'{d}/{key}.glb',P*.12+[0,.4,0],N,U,I,pics); print(f'{d}/{key}.glb',len(I),'triangles')
if __name__=='__main__': main(*sys.argv[1:4])
