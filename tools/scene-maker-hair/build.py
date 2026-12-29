"""Grows styles on the game's heads and packs them into the game: python3 build.py her-wavy him-crop ... (none: all). Needs numpy, scipy, opencv, Pillow, gcc; dump.mjs and heads.py first."""
import sys, time, json; from cuts import *; from fine import table; FINE=table(); from pack import *; from studio import *
STYLES.update(FINE)
GAME=os.environ.get('GAME') or os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../public/scene-maker/assets/people/')
def sitter(who):
    import pickle; return Sitter(who)
def ahead(who): j=json.load(open(f'{who}.json')); P=np.fromfile(f'{who}.pos','<f4').reshape(-1,3)-np.array(j['h']); return j,P[np.fromfile(f'{who}.headV','<u4')]
def inside(H,X):
    """metres in from the edge of the hair, below 0 outside it"""
    return edge_dist(H,X)*np.where(H.line(X)>0,1,-1)
# her hair combed back from the face: no point of it in front of the ear, where it lay as a dark wedge. Between the temple and the ear the hairline runs straight over
COMBED={'her-'+k for k in('ponytail','sleek','bun','topknot','braid','crownbraid','sidebraids','halfup')}; _LINE=dict(LINE)
EDGED={'her-bun':(1.,),'her-sidebraids':(.8,26.)}   # (soft_edge: how many short hairs, how far round; two side braids lie over their own hairline from the temple on)
def combed(name):
    a,y=_LINE['her']; LINE['her']=(a,[max(v,float(np.interp(q,[60,67,73,79,84,89,94],[0,.0545,.0485,.0452,.0440,.0462,.05],right=-1.))) for q,v in zip(a,y)]) if name in COMBED else LINES.get(name[4:],SOFT) if name[4:] in BEST and name not in FINE else _LINE['her']; return head('her')
def build(name,H,s,out=GAME):
    H=combed(name) if name[:3]=='her' else H; t=time.time(); who,key=name.split('-'); parts,opt=STYLES[name](H); parts=parts+soft_edge(H,*EDGED.get(name,())) if name in COMBED and name not in FINE else parts; m=finish(H,join(parts),s,margin=opt.get('margin',.0008)); V,F=m['V'],m['F']
    F=F if 'trim' not in opt else F[opt['trim'](V)[F].all(1)]; used=np.zeros(len(V),bool); used[F]=True; new=np.cumsum(used)-1; F=new[F]; g={k:m[k][used] for k in('V','N','T','uv','loose','depth','rand','al')}; V=g['V']; y=V[:,1]; j,hd=ahead(who); k=1. if who=='him' else .955
    away=opt.get('edge'); e=inside(H,V) if away is None else away(V); near=np.clip(1-e/.020,0,1)*st(.048,.018,g['al']); near[y<H.line(V)*0-.06]=0; free=(H.skull(V)[0]>.018); near[free]=0; near=near*(.74*st(112,92,H.az(V)) if 'solid' in opt else 1.)   # (behind the ear a hairline lies under hair: thinned out there it was a smudge)
    near=near*0 if 'thin' not in opt else np.maximum(near,opt['thin'](V))
    X=np.stack([st(.0,.30,np.maximum(0,.02-y))*np.clip(g['loose'],0,1),g['depth'],g['rand'],near],1); q3=lambda a:(np.round(nrm(a)*127/3)*3).astype(int)
    K=Pack(); K.add('pos',V+H.d['h'],'q16',1e-4); K.add('nor',np.clip(q3(g['N']),-127,127),'d16'); K.add('tan',np.clip(q3(g['T']),-127,127),'d16'); K.add('uv',np.round(np.clip(g['uv'],0,1)*2047).astype(int)*16,'d16'); K.add('ha',np.clip(np.round(X*[255/4,255/4,255,255/5])*[4,4,1,5],0,255).astype(int),'d16'); K.add('I',F,'tri')
    a=st(-.17,-.015,y/k); b=st(-.26,-.12,y/k)*(1-a); c=1-a-b; ix=[j['bones'].index(x) for x in('head','neck02','spine01')]; q=np.round(np.stack([a,b,c],1)*255).astype(int); q[:,0]+=255-q.sum(1); K.add('si',np.tile(np.array(ix+[0],np.uint8),(len(V),1))); K.add('sw',np.c_[q,np.zeros(len(V),int)].astype(np.uint8))
    ed=np.clip(.5+(inside(H,hd)-(-.0010 if 'solid' in opt else .0025) if 'paint' not in opt else -opt['paint'](hd)/1000.)/.040,.055,1); ed[hd[:,1]<-.09]=0; ed[(hd[:,1]<.0)&(hd[:,2]>.02)]=0; ed[(ear_r(H,hd)[0]<1.25)&(H.skull(hd)[0]>.006)]=0; K.add('edge',np.round(ed*255).astype(np.uint8)); K.meta=dict(kind='hair',slot='hair',lock=400,low=float(V[:,1].min()+H.d['h'][1]),roots='full',**{k_:opt[k_] for k_ in('part','close','solid','fine','ropes') if k_ in opt},**{k_:opt[k_] for k_ in('jewels','glow') if k_ in opt},**({'clasp':dict(at=[round(float(v),4) for v in opt['clasp'][0]+H.d['h']],out=[round(float(v),3) for v in opt['clasp'][1]])} if 'clasp' in opt else {}))
    z=K.save(out+f'{who}.hair-{key}.bin'); np.savez(f'x/{name}.npz',**g,F=F); print(f'{name:14s} {len(V):6d} points {len(F):6d} triangles {z/1000:6.1f} KB  {time.time()-t:.0f} s',flush=True); return z
if __name__=='__main__':
    from PIL import Image; TEX={0:np.array(Image.open('strips.webp').convert('RGBA')),1:np.array(Image.open('fine.webp').convert('RGBA'))} if os.path.exists('fine.webp') else {0:np.array(Image.open('strips.webp').convert('RGBA'))}
    todo=sys.argv[1:] or list(STYLES)
    for who in('her','him'):
        l=[k for k in todo if k.startswith(who)]
        if l:
            H=head(who); s=Sitter(who)
            for k in l: set_tex(TEX[int(k in FINE)]); build(k,H,s)
