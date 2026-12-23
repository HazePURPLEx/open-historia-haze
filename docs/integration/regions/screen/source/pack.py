import json,sys,re
from shapely.geometry import shape
from shapely.affinity import scale
from shapely import maximum_inscribed_circle
sys.path.insert(0,"/home/claude/framework/src")
src=open("/home/claude/framework/src/regions.py").read()
import runpy;ns=runpy.run_path("/home/claude/framework/src/regions.py");R=ns["R"]
info=json.load(open("info.json"));meta=json.load(open("meta.json"));lab={}
for f in json.load(open("rr.geojson"))["features"]:
    s=shape(f["geometry"]).buffer(0);
    if s.is_empty: continue
    b=max(getattr(s,"geoms",[s]),key=lambda p:p.area);q=scale(b,.45,1,origin=(0,0))
    c=maximum_inscribed_circle(q,tolerance=max(300,q.length/400));x,y=c.coords[0];p=f["properties"];lab[p["c"]+"|"+p["r"]]=[round(x/.45/1e3,1),round(y/1e3,1),round(c.length/.45/1e3,1)]
t=json.load(open("w.topo.json"));o=t["objects"];lay=o[list(o)[0]]
regs=[]
for g in lay["geometries"]:
    if not g.get("type"): continue
    p=g["properties"];k=p["c"]+"|"+p["r"];i=info[k]
    regs.append([p["c"],p["r"],g["arcs"] if g["type"]=="MultiPolygon" else [g["arcs"]],lab[k],i["n"],i["p"],i["ct"]])
D=dict(tr=t["transform"],arcs=t["arcs"],regs=regs,meta=meta,uk={g:[v["p"],v["u"],v["g"],v["l"],v["t"]] for g,v in R.items()},army=json.load(open("army.json")),ukc=json.load(open("uk.json")))
js=json.dumps(D,ensure_ascii=False,separators=(",",":")).replace("</","<\\/")
open("/tmp/wm/index.html","w").write(open("page.html").read().replace("/*DATA*/",js).replace("/*OH*/",open("oh.js").read().replace("</script","<\\/script")));print(len(js),len(regs))
