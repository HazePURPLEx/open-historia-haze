"""The little pictures of every face to start from and every hairstyle, on sheets of their own: python3 tiles.py spec; KEEP=/tmp/tiles-files.json node ../scene-maker-wear/lite.mjs ../.. /tmp/tiles.json x 224 224; python3 tiles.py pack"""
import json,os,re,subprocess,sys
from PIL import Image
H=os.path.dirname(os.path.abspath(__file__)); R=os.path.abspath(H+'/../../src/SceneMaker/js')+'/'
N=json.loads(subprocess.run(['node','-e',f"import('{R}people/names.js').then(m=>console.log(JSON.stringify({{h:m.HEADS,w:m.WARDROBE,f:m.FAMILIES}})))"],capture_output=True,text=True,check=True).stdout)
SKIN=dict(white='fair',mideast='olive',eastasian='light',african='brown',best='fair'); EYES=dict(best='green',white='green',mideast='brown',eastasian='darkbrown',african='darkbrown'); FAM={r['key']:f['key'] for f in N['f'] for w in ('her','him') for r in f[w]}; DARK=dict(her=('afro','braids','curls'),him=('afro',))
heads={w:[r['key'] for r in N['h'][w]] for w in ('her','him')}; hair={w:[r['key'] for r in N['w'][w]['hair'] if r['key']!='none'] for w in ('her','him')}
if sys.argv[1]=='spec':
    o=[]
    for w in ('her','him'):
        for k in heads[w]: f=FAM.get(k,'white'); o.append(dict(who=w,place='studio',cam=[0,0,.05,.47 if w=='her' else .50,14,2],look=dict(face=k,hair='bun' if w=='her' else 'buzz',hairColour='espresso' if f=='white' else 'black',skin=SKIN[f],eyes=EYES[f],makeup=.25 if w=='her' else 0,beard=0),say=''))
    for w in ('her','him'):
        for k in hair[w]: d=k in DARK[w]; o.append(dict(who=w,place='studio',cam=[0,-.05 if w=='her' else 0,.0,.86 if w=='her' else .68,26,3],look=dict(face=('africanOval' if w=='her' else 'africanSquare') if d else ('whiteOval' if w=='her' else 'whiteStraight'),hair=k,hairColour='black' if d else 'chestnut',skin='brown' if d else 'fair',eyes='brown',makeup=.25 if w=='her' else 0,beard=0),say=''))
    json.dump(o,open('/tmp/tiles.json','w')); print(len(o))
else:
    fs=json.load(open('/tmp/tiles-files.json')); i=0; cells={}
    def sheet(name,n,cols,size):
        global i; im=Image.new('RGB',(cols*size,-(-n//cols)*size))
        for a in range(n): im.paste(Image.open(fs[i]).convert('RGB').resize((size,size),Image.LANCZOS),(a%cols*size,a//cols*size)); i+=1
        im.save(R+f'page/stills/{name}.webp',quality=84,method=6); print(name,n,os.path.getsize(R+f'page/stills/{name}.webp'))
    for w in ('her','him'): sheet(f'faces-{w}',len(heads[w]),4,160)
    for w in ('her','him'): sheet(f'hair-{w}',len(hair[w]),6,128); cells[f'hair-{w}']=['hair.'+k for k in hair[w]]
    s=open(R+'page/stills/cells.js').read(); C=json.loads(re.search(r'CELLS = (\{.*\});',s).group(1)); C.update(cells); open(R+'page/stills/cells.js','w').write(s[:s.index('CELLS = ')]+'CELLS = '+json.dumps(C,separators=(',',':'))+';\n')
