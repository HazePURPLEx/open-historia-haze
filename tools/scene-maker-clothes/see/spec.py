"""spec.py out.json builds views who.key ...  (builds: s,u,h ; views comma list)"""
import json,sys
B={'s':dict(weight=-.7,muscle=-.2),'u':{},'h':dict(weight=.75)}
SL={}
for w,d in dict(her=dict(top='tee jumper vest shirt blouse turtleneck camisole offshoulder hoodie',bottom='jeans trousers skirt pencilskirt miniskirt leggings shorts',onepiece='dress evening cocktail slip jumpsuit',over='blazer leather coat',shoes='flats trainers boots heels ankleboots longboots sandals'),him=dict(top='tee jumper shirt vest shirttie dressshirt polo turtleneck hoodie',bottom='jeans trousers chinos joggers shorts',over='jacket waistcoat leather bomber coat',shoes='trainers boots smart')).items():
    for s,l in d.items():
        for k in l.split(): SL[f'{w}.{k}']=s
OWN=dict(tee='white',jumper='oat',vest='sage',shirt='sky',blouse='rose',turtleneck='wine',camisole='cream',offshoulder='rust',hoodie='grey',jeans='denim',trousers='charcoal',skirt='forest',pencilskirt='navy',miniskirt='denim',leggings='charcoal',shorts='denim',dress='forest',evening='red',cocktail='teal',slip='rose',jumpsuit='navy',blazer='navy',leather='brown',coat='camel',jacket='charcoal',waistcoat='grey',bomber='olive',shirttie='sky',dressshirt='white',polo='teal',chinos='oat',joggers='grey',flats='red',heels='red',trainers='white',boots='brown',smart='brown',ankleboots='brown',longboots='brown',sandals='brown')
def cell(g,b,v,**more):
    w,k=g.split('.'); s=SL[g]; wear=dict(onepiece='none',top='none',bottom='none',over='none',shoes='flats' if w=='her' else 'trainers',under='croptop' if w=='her' else 'trunks'); wear[s]=k
    if s!='onepiece':
        if wear['top']=='none': wear['top']='shirttie' if k in('jacket','waistcoat') else 'tee'
        if wear['bottom']=='none': wear['bottom']='trousers' if k in('jacket','waistcoat','blazer','blouse','smart') else 'leggings' if k in('longboots','ankleboots','sandals','heels') else 'jeans'
    if k in('evening','cocktail','slip','pencilskirt'): wear['shoes']='heels'
    if k in('jacket','waistcoat','trousers','shirttie') and w=='him': wear['shoes']='smart'
    c={a:OWN.get(x,'grey') for a,x in wear.items() if x!='none'}
    if s=='over': c['top']='white'
    o=dict(who=w,shape=B[b],look=dict(wear=wear,colours=c,hair='bun' if w=='her' else 'short'),view=v,say=f'{g} {b}'); o.update(more); return o
if __name__=='__main__':
    o=[cell(g,b,v) for g in sys.argv[4:] for b in sys.argv[2].split(',') for v in sys.argv[3].split(',')]; json.dump(o,open(sys.argv[1],'w')); print(len(o))
