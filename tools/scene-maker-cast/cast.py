"""Seraphina, Sophie and Valeria from docs/integration/three-made-again/choices.json: photographed, and one of each put in.
python3 cast.py put Seraphina 2        that choice goes in js/page/cast.js (then take her little picture again)
python3 cast.py sheet /tmp/cast.json   three of each, face and whole;   python3 cast.py little /tmp/little.json   the three little pictures
then   QUALITY=high DPR=2 KEEP=/tmp/little-files.json node ../scene-maker-wear/lite.mjs ../.. /tmp/little.json x 336 420   and   python3 cast.py pack
(the sheet: no KEEP, and 340 460 6 at the end)"""
import json,re,sys,os
H=os.path.dirname(os.path.abspath(__file__)); G=os.path.abspath(H+'/../..')+'/'; C=json.load(open(G+'docs/integration/three-made-again/choices.json')); CAST=G+'src/SceneMaker/js/page/cast.js'; KEYS=dict(Seraphina='seraphina-gaskell',Sophie='sophie-sterling',Valeria='valeria-thorne')
L=open(CAST).read().split('\n'); at={n:next(i for i,x in enumerate(L) if '"key":"'+k in x) for n,k in KEYS.items()}; now={n:json.loads(L[i].strip().rstrip(',')) for n,i in at.items()}
shot=lambda p,cam,say='':dict(who='her',shape=p['shape'],look=p['look'],pose='stand',place='living',cam=cam,say=say); do=sys.argv[1]
if do=='put': n,i=sys.argv[2],int(sys.argv[3])-1; now[n].update(C[n][i]); L[at[n]]='  '+json.dumps(now[n],separators=(',',':'))+','; open(CAST,'w').write('\n'.join(L))
if do=='sheet': json.dump([shot(p,cam,f'{n} {i+1}'+say) for n in C for i,p in enumerate(C[n]) for cam,say in (([0,.055,.04,.80,14,2],''),([0,-.62,0,3.3,18,4],', whole'))],open(sys.argv[2],'w'))
# each with a look and a head angle of her own (js/move/face.js, KEYS): Seraphina hard and direct, Sophie half a smile from under her brows, Valeria looking down at you
RESTING=dict(Seraphina=((-14,-3),dict(narrow=.35,frown=.16,press=.06,lookX=-.24,lookY=-.05)),Sophie=((14,7),dict(smile=.10,smirk=.55,browL=.14,lookX=.24,lookY=.14)),Valeria=((-13,-5),dict(browL=.38,narrow=.10,blinkL=.04,blinkR=.04,lookX=-.23,lookY=-.09)))
rest=lambda n,cam:{**shot(now[n],[*cam,*RESTING[n][0]]),'do':'p.setFace('+json.dumps(RESTING[n][1])+'); p.update?.(0);'}
if do=='little': json.dump([rest(n,[0,-.02,.03,.74]) for n in KEYS],open(sys.argv[2],'w'))
if do=='large': json.dump([rest(n,[0,.025,.04,.70]) for n in KEYS],open(sys.argv[2],'w'))
if do=='pack':
    from PIL import Image
    for f,k in zip(json.load(open('/tmp/little-files.json')),KEYS.values()): Image.open(f).convert('RGB').resize((224,280),Image.LANCZOS).save(G+f'src/SceneMaker/js/page/stills/cast-{k}.webp',quality=84,method=6)
