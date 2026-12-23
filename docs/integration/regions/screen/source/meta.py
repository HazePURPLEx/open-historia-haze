import json,collections
from shapely.geometry import shape
from shapely.strtree import STRtree
from shapely import maximum_inscribed_circle
from shapely.affinity import scale
s=json.load(open("scenario.json"))["data"]["world"]["politicalActors"]["byPolity"]
g=json.load(open("c.geojson"));N=[];S=[]
for f in g["features"]:
    N.append(f["properties"]["c"]);S.append(shape(f["geometry"]).buffer(0))
T=STRtree(S);adj={i:{int(j) for j in T.query(S[i].buffer(6e4)) if j!=i and S[i].distance(S[j])<6e4} for i in range(len(N))}
P=8;col={};use=collections.Counter()
for i in sorted(range(len(N)),key=lambda i:-S[i].area):
    near={col[j] for j in adj[i] if j in col};free=[c for c in range(P) if c not in near] or list(range(P))
    col[i]=min(free,key=lambda c:use[c]);use[col[i]]+=1
out={}
for i,n in enumerate(N):
    big=max(getattr(S[i],"geoms",[S[i]]),key=lambda p:p.area)
    # widest flat place for a name: squash sideways, find the biggest circle, stretch back
    q=scale(big,.3,1,origin=(0,0));c=maximum_inscribed_circle(q,tolerance=2e3);x,y=c.coords[0];r=c.length
    v=(s.get(n) or {});gv=v.get("government") or {}
    b=S[i].bounds if n not in("Russia","United States","France","United Kingdom","Fiji","New Zealand","Norway","Netherlands","Spain","Portugal","Chile","Ecuador","Denmark","Australia") else big.bounds
    out[n]=dict(k=col[i],x=round(x/.3),y=round(y),r=round(r/.3),b=[round(t) for t in b],l=gv.get("headOfGovernment") if isinstance(gv.get("headOfGovernment"),str) else (gv.get("headOfGovernment") or {}).get("name",""),h=gv.get("headOfState") if isinstance(gv.get("headOfState"),str) else (gv.get("headOfState") or {}).get("name",""),p=", ".join((gv.get("rulingParties") or [])[:2]),f=gv.get("form") or "",a=gv.get("approval"))
json.dump(out,open("meta.json","w"),ensure_ascii=False,separators=(",",":"));print(len(out),use,out["United Kingdom"],out["France"]);print(sum(1 for v in out.values() if v["l"] or v["h"]))
