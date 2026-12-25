"""Grows styles on the game's heads and packs them into the game: python3 build.py her-wavy him-crop ... (none: all). In this order, from this folder: node dump.mjs (takes the heads out of the game), python3 heads.py, python3 locks.py (the picture of locks), python3 build.py, python3 beard.py. Needs numpy, scipy, opencv, Pillow and gcc."""
import sys, time, json, os; from cuts import *; from pack import *; from studio import *
GAME=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../public/scene-maker/assets/people/')
def sitter(who):
    import pickle; return Sitter(who)
def ahead(who): j=json.load(open(f'{who}.json')); P=np.fromfile(f'{who}.pos','<f4').reshape(-1,3)-np.array(j['h']); return j,P[np.fromfile(f'{who}.headV','<u4')]
def inside(H,X):
    """metres in from the edge of the hair, below 0 outside it"""
    return edge_dist(H,X)*np.where(H.line(X)>0,1,-1)
def build(name,H,s,out=GAME):
    t=time.time(); who,key=name.split('-'); parts,opt=STYLES[name](H); m=finish(H,join(parts),s,margin=opt.get('margin',.0008)); V,F=m['V'],m['F']
    F=F if 'trim' not in opt else F[opt['trim'](V)[F].all(1)]; used=np.zeros(len(V),bool); used[F]=True; new=np.cumsum(used)-1; F=new[F]; g={k:m[k][used] for k in('V','N','T','uv','loose','depth','rand','al')}; V=g['V']; y=V[:,1]; j,hd=ahead(who); k=1. if who=='him' else .955
    away=opt.get('edge'); e=inside(H,V) if away is None else away(V); near=np.clip(1-e/.020,0,1)*st(.048,.018,g['al']); near[y<H.line(V)*0-.06]=0; free=(H.skull(V)[0]>.018); near[free]=0; near=near if 'thin' not in opt else np.maximum(near,opt['thin'](V))
    X=np.stack([st(.0,.30,np.maximum(0,.02-y))*np.clip(g['loose'],0,1),g['depth'],g['rand'],near],1); q3=lambda a:(np.round(nrm(a)*127/3)*3).astype(int)
    K=Pack(); K.add('pos',V+H.d['h'],'q16',1e-4); K.add('nor',np.clip(q3(g['N']),-127,127),'d16'); K.add('tan',np.clip(q3(g['T']),-127,127),'d16'); K.add('uv',np.round(np.clip(g['uv'],0,1)*2047).astype(int)*16,'d16'); K.add('ha',np.clip(np.round(X*[255/4,255/4,255,255/5])*[4,4,1,5],0,255).astype(int),'d16'); K.add('I',F,'tri')
    a=st(-.17,-.015,y/k); b=st(-.26,-.12,y/k)*(1-a); c=1-a-b; ix=[j['bones'].index(x) for x in('head','neck02','spine01')]; q=np.round(np.stack([a,b,c],1)*255).astype(int); q[:,0]+=255-q.sum(1); K.add('si',np.tile(np.array(ix+[0],np.uint8),(len(V),1))); K.add('sw',np.c_[q,np.zeros(len(V),int)].astype(np.uint8))
    ed=np.clip(.5+(inside(H,hd) if 'paint' not in opt else -opt['paint'](hd)/1000.)/.040,.055,1); ed[hd[:,1]<-.09]=0; ed[(hd[:,1]<.0)&(hd[:,2]>.02)]=0; K.add('edge',np.round(ed*255).astype(np.uint8)); K.meta=dict(kind='hair',slot='hair',low=float(V[:,1].min()+H.d['h'][1]),roots='full',**{k_:opt[k_] for k_ in('part','close') if k_ in opt})
    z=K.save(out+f'{who}.hair-{key}.bin'); os.makedirs('x',exist_ok=True); np.savez(f'x/{name}.npz',**g,F=F); print(f'{name:14s} {len(V):6d} points {len(F):6d} triangles {z/1000:6.1f} KB  {time.time()-t:.0f} s',flush=True); return z
if __name__=='__main__':
    from PIL import Image; set_tex(np.array(Image.open('strips.webp').convert('RGBA')))
    todo=sys.argv[1:] or list(STYLES)
    for who in('her','him'):
        l=[k for k in todo if k.startswith(who)]
        if l:
            H=head(who); s=Sitter(who)
            for k in l: build(k,H,s)
