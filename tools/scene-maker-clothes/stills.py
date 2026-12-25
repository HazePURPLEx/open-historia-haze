"""the little pictures of the Clothes panel: python3 stills.py spec [swim]; KEEP=/tmp/stills-files.json node look.mjs ../.. /tmp/stills.json x 256 256; python3 stills.py pack [swim]. (swim: swimwear and nightwear, on sheets of their own)"""
import json,re,subprocess,sys,os
from PIL import Image
H=os.path.dirname(os.path.abspath(__file__)); R=os.path.abspath(H+'/../../src/SceneMaker/js')+'/'; W=json.loads(subprocess.run(['node','-e',f"import('{R}people/names.js').then(m=>console.log(JSON.stringify(m.WARDROBE)))"],capture_output=True,text=True).stdout)
SWIM='swim' in sys.argv[2:]; NAME='swim' if SWIM else 'clothes'
KEYS={w:[f'{s}.{o["key"]}' for s in (('under',) if SWIM else ())+('top','bottom','onepiece','over','shoes','glasses','earrings','necklace') for o in W[w][s] if o['key']!='none' and SWIM==bool(o.get('swim') or o.get('home'))] for w in ('her','him')}
ONLY=next((a[5:].split(',') for a in sys.argv[2:] if a.startswith('only=')),None); has=lambda k:ONLY is None or k in ONLY   # only=top.shirt,over.robe: those alone, put in their places on the sheets there are
SEE=dict(under=(3.3,25,.90,3),top=(1.55,25,1.18,3),bottom=(2.3,25,.52,4),onepiece=(3.3,25,.86,3),over=(1.75,25,1.12,3),shoes=(.95,35,.10,14),glasses=(.62,20,None,2),earrings=(.42,72,None,2),necklace=(.52,8,1.36,3))
TINT={'top':'cream','bottom':'denim','onepiece':'forest','over':'charcoal','shoes':'black'}; OWN={'under.swimsuit':'navy','under.bikini':'teal','under.sporty':'rust','under.laceset':'wine','under.bralette':'sage','under.bodysuit':'black','under.boxerbriefs':'charcoal','under.swimtrunks':'navy','top.rashvest':'sky','top.pyjamatop':'sky','bottom.pyjamas':'sky','bottom.swimshorts':'teal','bottom.sarongskirt':'mustard','onepiece.chemise':'rose','over.robe':'oat','over.leather':'black','over.coat':'camel','over.blazer':'navy','over.bomber':'olive','bottom.trousers':'charcoal','bottom.chinos':'oat','bottom.pencilskirt':'charcoal','bottom.leggings':'black','bottom.joggers':'grey','onepiece.cocktail':'wine','onepiece.slip':'rose','onepiece.jumpsuit':'navy','shoes.trainers':'white','top.hoodie':'grey','top.polo':'navy','top.turtleneck':'oat','shoes.heels':'red','shoes.sandals':'brown','shoes.longboots':'brown','top.blouse':'rose'}
if sys.argv[1]=='spec':
    o=[]
    for w in ('her','him'):
        f=1.075 if w=='him' else 1
        for k in filter(has,KEYS[w]):
            s,g=k.split('.'); wear=dict(onepiece='none',top='none',bottom='none',over='none',shoes='none',under='croptop' if w=='her' else 'trunks'); wear[s]=g
            if s not in('onepiece','under') and g!='swimshorts': 
                if wear['top']=='none': wear['top']=('pyjamatop' if w=='her' and g in('pyjamas','robe') else 'shirttie' if g in('jacket','waistcoat') else 'vest' if s=='over' else 'tee')
                if wear['bottom']=='none': wear['bottom']='pyjamas' if g in('pyjamatop','robe') else 'swimshorts' if g=='rashvest' else 'trousers' if g in('jacket','waistcoat','blazer','smart') else 'leggings' if g in('longboots','heels','sandals','ankleboots') else 'jeans'
            if not SWIM and (s in('bottom','onepiece')) or (s=='over' and g=='coat'): wear['shoes']='flats' if w=='her' else 'trainers'
            if g in('cocktail','slip','jumpsuit','pencilskirt'): wear['shoes']='heels'
            if s=='necklace': wear['top']='vest'
            c={a:OWN.get(f'{a}.{wear[a]}',t) for a,t in TINT.items()}; c['under']=OWN.get(f'under.{wear["under"]}','cream' if SWIM else 'charcoal')
            if s=='necklace': c['top']='charcoal'
            if s=='over': c['top']='white'
            if g=='sarongskirt': wear.update(under='swimsuit',top='none'); c['under']='navy'
            d,y,h,t=SEE[s]; 
            if k in('over.coat','over.robe'): d,h=2.9,.92
            o.append(dict(who=w,look=dict(wear=wear,hair='bun' if w=='her' else 'short',colours=c),still=[d*f,y,h*f if h else None,t],pose='stand',say=''))
    json.dump(o,open('/tmp/stills.json','w')); print(len(o))
else:
    fs=json.load(open('/tmp/stills-files.json')); i=0; cells={}
    for w in ('her','him'):
        ks=KEYS[w]; im=Image.new('RGB',(768,-(-len(ks)//6)*128)) if ONLY is None else Image.open(R+f'page/stills/{NAME}-{w}.webp').convert('RGB')
        for n,k in enumerate(ks):
            if has(k): im.paste(Image.open(fs[i]).convert('RGB').resize((128,128),Image.LANCZOS),(n%6*128,n//6*128)); i+=1
        im.save(R+f'page/stills/{NAME}-{w}.webp',quality=82,method=6); cells[f'{NAME}-{w}']=ks; print(w,os.path.getsize(R+f'page/stills/{NAME}-{w}.webp'))
    s=open(R+'page/stills/cells.js').read(); C=json.loads(re.search(r'CELLS = (\{.*\});',s).group(1)); C.update(cells); open(R+'page/stills/cells.js','w').write(s[:s.index('CELLS = ')]+'CELLS = '+json.dumps(C,separators=(',',':'))+';\n')
