"""Many of his heads at once: python3 many.py a-folder-of-glb-files
Each file is named by who it is: woman-30-east-asian-1.glb, man-45-black-1.glb. A picture of the same name beside it (.png or .jpg: the one Meshy was given) tells how light the skin should be.
Makes every head (head.py; its marks are found by find.py, and what heads.json says by hand counts first), writes the list the game reads (people/heads-list.js), and then:
  node sheet.mjs key key …   a small picture of each for the editor, and one sheet to look at: front, side, eyes shut.
His files stay out of the game: they are on the branch heads/originals."""
import sys,os,re,json,glob,traceback; HERE=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,HERE); import head; from lids import unpack
LIST=HERE+'/../../src/SceneMaker/js/people/heads-list.js'; J=HERE+'/heads.json'
def rows(): return json.load(open(J))
def save(R): open(J,'w').write('{\n'+',\n'.join(f'  {json.dumps(k)}: {json.dumps(v)}' for k,v in R.items())+'\n}\n')
def write_list():
    out=[]; import lighter; lighter.all_()
    for k,r in rows().items():
        if r.get('apart') or not os.path.exists(head.OUT+k+'.head.bin'): continue   # (`apart`: of a people of the game's own, for whoever asks for it by its key; nobody is offered it)
        e=dict(key=k,name=r['name'],who=r['who'],picture=k+'.head.webp'); bald=r.get('bald',True)
        if bald: e['bald']=True
        elif r.get('hair'): e['hair']=r['hair']
        for w in('race','family','also','lends','keeps','skins','irises','age','beard'):
            if r.get(w): e[w]=r[w]
        if os.path.exists(head.OUT+k+'.mix.bin'): e['mixes']=True
        if os.path.exists(head.OUT+k+'.ears.bin'): e['ears']='bare' if unpack(head.OUT+k+'.ears.bin')[0]['meta'].get('bare') else True   # (`bare`: it has none, and the side of its head goes with it instead)
        if os.path.exists(head.OUT+k+'.horns.bin'): e['horns']=True
        if os.path.exists(head.OUT+k+f".skin-{r['who']}.webp"): sys.path.insert(1,HERE+'/mixing'); from skin import colours; e['scaly']=colours(k)   # (`scaly`: its skin can go on anybody: as it is made, and from dark to light what its scales are on a body)
        e['does']=(['face','skin','eyes'] if bald else ['face','eyes'])+(['makeup'] if os.path.exists(head.OUT+k+'.rims.bin') else []); e['not']=['age','browThickness']; out.append('  { '+', '.join(f'{a}: {json.dumps(b)}' for a,b in e.items())+' },')
    open(LIST,'w').write('// Written by tools/scene-maker-heads/many.py from heads.json: every whole head there is. `who`: whose body it goes on; `bald`: it wears our hairstyles; `hair`: the colour of its own, for what is to be like it; `does` and `not`: what can be set on it (page/heads.js); `race`: whose face it is, where it is no human\'s (an id of runtime/raceTags.js, or `other`), only to sort them by; `family`: the family of faces it is of, so that "Surprise me" may pick it (people/anyhead.js), `skins`: shades of its own skin that look right on it, `irises`: the eye colours, where not all of its family do, and `age`, where that is not about 29; `also`: the families it can be of as well, each with the skins it has there, and `lends`: the parts that are its own then, where not all are; `keeps`: the parts of it that nobody else can wear; `beard`: it has one, which goes with mouth and jaw together; `mixes`: its eyes, nose, mouth and jaw can go with another\'s that says so too (people/mixed.js); `ears`: so can its ears (people/ears.js).\nexport const WHOLE_HEADS = [\n'+'\n'.join(out)+'\n];\n')
def main(folder):
    R=rows(); done=[]; bad=[]
    for f in sorted(glob.glob(os.path.join(folder,'*.glb'))):
        n=re.sub(r'\.glb$','',os.path.basename(f),flags=re.I); key=re.sub(r'[^a-z0-9]+','-',n.lower()).strip('-'); w=key.split('-'); who='her' if {'woman','female','girl','her'}&set(w) else 'him' if {'man','male','him'}&set(w) else None
        if key not in R:
            if not who: bad.append((n,'say man or woman in its name')); continue
            R[key]=dict(name=' '.join(w).capitalize(),who=who)
        pic=next((p for x in('.png','.jpg','.jpeg','.webp') if os.path.exists(p:=os.path.join(folder,n+x))),None); save({**R,key:{**R[key],**({'picture':pic} if pic else {})}})
        try: head.main(key,f); done.append(key)
        except (SystemExit,Exception) as e: bad.append((n,str(e) or type(e).__name__)); traceback.print_exc() if not isinstance(e,SystemExit) else None; R={k:v for k,v in R.items() if k!=key or len(v)>2}
        save(R)
    write_list(); print('\nmade:',' '.join(done) or 'none'); [print('NOT MADE:',n,'-',why) for n,why in bad]
if __name__=='__main__': write_list() if len(sys.argv)<2 else main(sys.argv[1])
