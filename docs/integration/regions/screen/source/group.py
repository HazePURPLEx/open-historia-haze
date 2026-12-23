import json,math,heapq,collections
import numpy as np
from shapely.geometry import shape,Point
from shapely.strtree import STRtree
g=json.load(open("r.geojson"));F=[f for f in g["features"]]
G=json.load(open("/tmp/reg-groups.json"));UK={n:k for k,s in G.items() for n in s.split(",")}
C=[(Point(c["geometry"]["coordinates"]),c["properties"]) for c in json.load(open("c.json"))["features"]]
S=[shape(f["geometry"]).buffer(0) for f in F];T=STRtree(S)
city=collections.defaultdict(list)
for p,c in C:
    h=[i for i in T.query(p) if S[i].contains(p)] or [int(T.nearest(p))]
    city[int(h[0])].append((c["population"] or 0,c["city"]))
by=collections.defaultdict(list)
for i,f in enumerate(F): by[f["properties"]["owner"]].append(i)
cen=[(s.representative_point().x,s.representative_point().y) for s in S]
def d(a,b):
    k=math.cos(math.radians((a[1]+b[1])/2));x=abs(a[0]-b[0]);x=min(x,360-x);return math.hypot(x*k,a[1]-b[1])
R={};info={}
for o,ids in by.items():
    if not o: continue
    if o=="United Kingdom":
        for i in ids:
            n=F[i]["properties"]["name"];R[i]=UK.get(n,n)
        continue
    if len(ids)<=18:
        for i in ids: R[i]=F[i]["properties"]["name"]
        continue
    K=max(10,min(34,round(len(ids)**.5*1.9)))
    ext=max(1e-6,sum(S[i].area*math.cos(math.radians(cen[i][1])) for i in ids));sp=.62*math.sqrt(ext/K)
    order=sorted(ids,key=lambda i:-(sum(p for p,_ in city[i])+1e4*S[i].area*.02));seeds=[]
    for i in order:
        if len(seeds)>=K: break
        if all(d(cen[i],cen[j])>sp for j in seeds): seeds.append(i)
    idset=set(ids);adj={i:[j for j in T.query(S[i].buffer(.02)) if j in idset and j!=i and S[i].distance(S[j])<.02] for i in ids}
    D={};h=[(0,s,s) for s in seeds];heapq.heapify(h)
    while h:
        w,i,s=heapq.heappop(h)
        if i in D: continue
        D[i]=s
        for j in adj[i]:
            if j not in D: heapq.heappush(h,(w+d(cen[i],cen[j]),int(j),s))
    for i in ids:
        if i not in D: D[i]=min(seeds,key=lambda s:d(cen[i],cen[s]))
    names={}
    for s in seeds:
        m=[i for i in ids if D[i]==s];cs=sorted((c for i in m for c in city[i]),reverse=True)
        names[s]=cs[0][1] if cs else F[s]["properties"]["name"]
    seen=collections.Counter()
    for s in seeds:
        n=names[s]
        if seen[n]: names[s]=F[s]["properties"]["name"] if F[s]["properties"]["name"]!=n else n+" 2"
        seen[n]+=1
    for i in ids: R[i]=names[D[i]]
key={}
out=[]
for i,f in enumerate(F):
    o=f["properties"]["owner"]
    if not o and cen[i][1]<-55: continue
    f["properties"]={"c":o or "Nobody","r":R.get(i,f["properties"]["name"]),"k":(o or "Nobody")+"|"+R.get(i,f["properties"]["name"])}
    k=f["properties"]["k"];e=info.setdefault(k,{"n":0,"ct":[]});e["n"]+=1;e["ct"]+=city[i]
    out.append(f)
for e in info.values(): e["p"]=sum(p for p,_ in e["ct"]);e["ct"]=[[n,p] for p,n in sorted(e["ct"],reverse=True)[:4]]
json.dump({"type":"FeatureCollection","features":out},open("g.geojson","w"));json.dump(info,open("info.json","w"),ensure_ascii=False)
print(len(out),len(info),collections.Counter(k.split("|")[0] for k in info).most_common(12))
