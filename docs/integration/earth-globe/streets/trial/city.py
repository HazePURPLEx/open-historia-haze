# tex/city.json: London's buildings and lines in metres from Trafalgar Square (x east, z south); tex/ground*.r: what the ground is
import json,math,numpy as np,cv2,collections
d=json.load(open('data/london.json')); N=2**d['z']; LON,LAT=-0.1281,51.5077; K=40075016.686*math.cos(math.radians(LAT))
wx=lambda lon:(lon+180)/360; wy=lambda lat:(1-math.asinh(math.tan(math.radians(lat)))/math.pi)/2
OX,OY=wx(LON)*K,wy(LAT)*K
def loc(x,y,e):
    s=K/N/e
    return lambda r:[(round((x*e+px)*s-OX,2),round((y*e+py)*s-OY,2)) for px,py in r]
def polys(g): return g['coordinates'] if g['type']=='MultiPolygon' else [g['coordinates']] if g['type']=='Polygon' else []
def lines(g): return g['coordinates'] if g['type']=='MultiLineString' else [g['coordinates']] if g['type']=='LineString' else []
B=[]; L=collections.defaultdict(list)
for x,y,k in d['tiles']:
    for n,l in k.items():
        f_=loc(x,y,l['e']); e=l['e']
        for f in l['f']:
            p=f['p']
            if n=='building':
                if p.get('hide_3d'): continue
                for q in polys(f['g']):
                    r=q[0]; cx=sum(a[0] for a in r)/len(r); cy=sum(a[1] for a in r)/len(r)
                    if not(0<=cx<e and 0<=cy<e): continue
                    B.append([p.get('render_height',5),p.get('render_min_height',0),p.get('colour'),[v for a in f_(r[:-1]) for v in a],[[v for a in f_(h[:-1]) for v in a] for h in q[1:]]])
            elif n in('water','landcover','landuse','park'):
                for q in polys(f['g']): L[n].append((p,[f_(r) for r in q]))
            elif n in('transportation','boundary','waterway'):
                for q in lines(f['g']): L[n].append((p,f_(q)))
print(len(B),{k:len(v) for k,v in L.items()})
W={'motorway':16,'trunk':15,'primary':13,'secondary':11.5,'tertiary':10,'minor':7.5,'service':4.5,'path':2.4,'rail':4}
def raster(name,x0,z0,size,n):
    s=n/size; m=np.zeros((n,n),np.uint8); q=lambda r:np.round((np.array(r)-[x0,z0])*s*16).astype(np.int32)
    def fill(rs,v): cv2.fillPoly(m,[q(r) for r in rs],v,cv2.LINE_8,4)
    m[:]=30 # yards and pavement
    for p,rs in L['landuse']:
        if p.get('class') in('railway',): fill(rs,60)
        if p.get('class') in('pitch',): fill(rs,95)
    for p,rs in L['landcover']:
        c=p.get('class'); fill(rs,{'grass':90,'wood':110,'sand':40,'farmland':90,'wetland':90,'rock':40}.get(c,30))
    for p,rs in L['water']:
        if p.get('brunnel')!='tunnel': fill(rs,200)
    for ord_ in (0,1):
        for c in ('path','rail','service','minor','tertiary','secondary','primary','trunk'):
            for p,r in L['transportation']:
                if p.get('class')!=c or p.get('brunnel')=='tunnel' or p.get('subclass') in('subway','corridor','platform','steps') or (c=='path' and p.get('indoor')): continue
                w=W[c]*(1.25 if p.get('oneway') and c in('trunk','primary') else 1)
                if ord_==0:
                    if c in('path','service','rail'): continue
                    cv2.polylines(m,[q(r)],False,35,max(1,round((w+6)*s)),cv2.LINE_8,4)
                else: cv2.polylines(m,[q(r)],False,{'path':50,'rail':60}.get(c,20 if c!='service' else 22),max(1,round(w*s)),cv2.LINE_8,4)
    # bridges lie over the water
    m.tofile(f'tex/{name}.r'); cv2.imwrite(f'tex/{name}.jpg',cv2.resize(m,(1200,1200),interpolation=cv2.INTER_AREA)); return m
near=raster('ground-near',-1700,-1700,3400,8192); far=raster('ground-far',-5200,-4300,8600,8192)
bound=[r for p,r in L['boundary'] if p.get('admin_level') in(8,6)]
bridges=[[p.get('class'),p.get('subclass'),r] for p,r in L['transportation'] if p.get('brunnel')=='bridge' and p.get('class') in('trunk','primary','secondary','tertiary','minor','rail')]
roads=[[p.get('class'),r] for p,r in L['transportation'] if p.get('class') in('trunk','primary','secondary','tertiary','minor') and p.get('brunnel')!='tunnel']
water=[rs for p,rs in L['water'] if p.get('brunnel')!='tunnel']; bridgepoly=[[p for r in rs for p in [r]] for p,rs in L['transportation'] if False]
greens=[[p.get('class'),p.get('subclass'),rs[0]] for p,rs in L['landcover'] if p.get('class') in('grass','wood')]
json.dump(dict(b=B,bound=bound,bridges=bridges,roads=roads,greens=greens),open('tex/city.json','w'),separators=(',',':'))
h=[b[0] for b in B]; print(max(h),len(json.dumps(bound)))
a=[b for b in B if b[0]>85]; print(sorted([(b[0],b[1],b[2],round(b[3][0]),round(b[3][1])) for b in a],reverse=True)[:40])
