"""the little pictures of hats and jewellery in the Clothes panel, a sheet of their own (things-her, things-him):
python3 stills.py spec; DPR=2 QUALITY=high KEEP=/tmp/things-files.json node lite.mjs ../.. /tmp/things.json x 256 256; python3 stills.py pack"""
import json,re,subprocess,sys,os
from PIL import Image
H=os.path.dirname(os.path.abspath(__file__)); R=os.path.abspath(H+'/../../src/SceneMaker/js')+'/'; W=json.loads(subprocess.run(['node','-e',f"import('{R}people/names.js').then(m=>console.log(JSON.stringify(m.WARDROBE)))"],capture_output=True,text=True).stdout)
KEYS={w:[f'{s}.{o["key"]}' for s in ('hat','scarf','gloves','belt','watch','earrings','necklace') for o in W[w][s] if o['key']!='none' and (s not in('earrings','necklace') or o.get('late'))] for w in ('her','him')}
# from which bone, and [x, y, z from it, how far, from which side, from how high]
SEE=dict(hat=('head',[0,.125,.02,.64,32,3]),scarf=('head',[0,-.17,.03,1.05,18,4]),gloves=('wrist.L',[0,-.07,.03,.52,62,8]),belt=('spine05',[0,.03,.04,.62,16,5]),watch=('wrist.L',[0,.0,.01,.50,60,14]),earrings=('head',[.075,.025,-.012,.50,58,2]),necklace=('head',[0,-.150,.05,.42,8,3]))
if sys.argv[1]=='spec':
    o=[]
    for w in ('her','him'):
        for k in KEYS[w]:
            s,g=k.split('.'); wear=dict(onepiece='none',top='tee',bottom='jeans',over='none'); wear[s]=g; c=dict(top='cream',bottom='denim',hat='camel' if w=='her' else 'charcoal',scarf='oat' if w=='her' else 'grey',gloves='brown' if g=='leather' else 'wine',belt='brown',watch='brown')
            if s=='necklace': wear['top']='vest'; c['top']='charcoal'
            if s=='gloves': wear['top']='jumper'
            if s=='scarf': wear['top']='jumper'; c['top']='charcoal' if w=='her' else 'navy'
            if s=='belt' and g=='wide': wear.update(onepiece='dress'); c['onepiece']='forest'
            on,cam=SEE[s]; cam=list(cam)
            if g=='widebrim': cam[3]=.95
            if g=='wide': cam[1]=.12
            if s=='necklace' and w=='him' and g!='thick': cam[1]=-.185
            if g in('pearls','thick') and s=='necklace': cam[1]=-.10
            o.append(dict(who=w,look=dict(wear=wear,hair=('wavy' if s=='hat' else 'bun') if w=='her' else 'short',colours=c),pose='stand',on=on,cam=cam,say=k))
    json.dump(o,open('/tmp/things.json','w')); print(len(o))
else:
    fs=json.load(open('/tmp/things-files.json')); i=0; cells={}
    for w in ('her','him'):
        ks=KEYS[w]; im=Image.new('RGB',(768,-(-len(ks)//6)*128))
        for n,k in enumerate(ks): p=Image.open(fs[i]).convert('RGB'); c=dict(earrings=.42,watch=.52).get(k.split('.')[0],1); m=p.width*(1-c)/2; im.paste(p.crop((round(m),round(m),round(p.width-m),round(p.height-m))).resize((128,128),Image.LANCZOS),(n%6*128,n//6*128)); i+=1
        f=R+f'page/stills/things-{w}.webp'; im.save(f,quality=82,method=6); cells[f'things-{w}']=ks; print(w,len(ks),os.path.getsize(f))
    s=open(R+'page/stills/cells.js').read(); C=json.loads(re.search(r'CELLS = (\{.*\});',s).group(1)); C.update(cells); open(R+'page/stills/cells.js','w').write(s[:s.index('CELLS = ')]+'CELLS = '+json.dumps(C,separators=(',',':'))+';\n')
