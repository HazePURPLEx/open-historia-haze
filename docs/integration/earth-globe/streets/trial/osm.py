# osm.py lon0 lat0 lon1 lat1 zoom out.json : OpenFreeMap tiles, layers kept as local metres later
import sys,json,math,urllib.request,gzip,mapbox_vector_tile as m
from concurrent.futures import ThreadPoolExecutor
x0,y0,x1,y1=map(float,sys.argv[1:5]); z=int(sys.argv[5]); N=2**z
tx=lambda l:int((l+180)/360*N); ty=lambda a:int((1-math.asinh(math.tan(math.radians(a)))/math.pi)/2*N)
U='https://tiles.openfreemap.org/planet/20261220_080001_pt/%d/%d/%d.pbf'
def one(t):
    x,y=t
    for k in range(4):
        try:
            r=urllib.request.urlopen(urllib.request.Request(U%(z,x,y),headers={'User-Agent':'curl/8'}),timeout=40).read(); break
        except Exception as e:
            if k==3: print(t,e); return (x,y,{})
    if r[:2]==b'\x1f\x8b': r=gzip.decompress(r)
    d=m.decode(r,default_options={'y_coord_down':True})
    keep={}
    for l in ('building','transportation','water','landuse','landcover','park','boundary','place','waterway','poi','transportation_name','water_name','aeroway'):
        if l in d:
            keep[l]={'e':d[l]['extent'],'f':[{'g':f['geometry'],'p':{k:v for k,v in f['properties'].items() if not (k.startswith('name:') or k.startswith('route_') or k.startswith('name_'))}} for f in d[l]['features']]}
    return (x,y,keep)
ts=[(x,y) for x in range(tx(x0),tx(x1)+1) for y in range(ty(y1),ty(y0)+1)]; print(len(ts),'tiles')
with ThreadPoolExecutor(12) as p: r=list(p.map(one,ts))
json.dump({'z':z,'tiles':r},open(sys.argv[6],'w')); 
from collections import Counter
c=Counter()
for _,_,k in r:
    for l,v in k.items(): c[l]+=len(v['f'])
print(c)
