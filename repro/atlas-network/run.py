# The Living Atlas's own mount.js in Chrome, with the street server failing in different ways. See run.sh.
from playwright.sync_api import sync_playwright
import json,time
from PIL import Image
import io,sys
_b=io.BytesIO(); Image.new('RGB',(256,256),(128,50,0)).save(_b,'PNG'); land=_b.getvalue(); OUT=sys.argv[1]
def run(b,name,z,ofm,heights=True,watch=6,shots=()):
    g=b.new_page(viewport={"width":700,"height":460}); g.on("pageerror",lambda e:print("  PAGEERR",str(e)[:160]))
    calls=[]
    def h(r):
        if heights is True: r.fulfill(status=200,content_type="image/png",body=land,headers={"access-control-allow-origin":"*"})
        else: r.abort()
    g.route("**/elevation-tiles-prod/**",h)
    def o(r):
        calls.append(r.request.url[-30:]); ofm(r,len(calls))
    g.route("https://tiles.openfreemap.org/**",o)
    g.goto(f"http://127.0.0.1:5203/page.html?z={z}"); g.wait_for_function("window.ready",timeout=60000)
    last=0
    for s in shots: g.wait_for_timeout(int((s-last)*1000)); last=s; g.screenshot(path=f"{OUT}/{name}-{s}.png")
    if watch>last: g.wait_for_timeout(int((watch-last)*1000))
    print(name,"| states",g.evaluate("window.log"),"| asked",len(calls),"| layers",g.evaluate("map.getLayersOrder().length"),"| errs",len(g.evaluate("window.errs||[]"))); 
    return g
TJ=json.dumps({"tilejson":"3.0.0","tiles":["https://tiles.openfreemap.org/planet/x/{z}/{x}/{y}.pbf"],"minzoom":0,"maxzoom":14,"vector_layers":[]})
def okjson(r): r.fulfill(status=200,content_type="application/json",body=TJ,headers={"access-control-allow-origin":"*"})
def empty(r): r.fulfill(status=200,content_type="application/x-protobuf",body=b"",headers={"access-control-allow-origin":"*"})
with sync_playwright() as p:
    b=p.chromium.launch(executable_path="/usr/bin/google-chrome",args=["--no-sandbox","--use-gl=angle","--use-angle=swiftshader","--enable-unsafe-swiftshader"])
    def one(r,n):
        if r.request.url.endswith("planet"): return okjson(r)
        return r.abort() if n==3 else empty(r)
    run(b,"no-answer-close-in",11,lambda r,n:None,watch=30,shots=(10,)).close()   # wants "offline" (or the countries' colours) in the end, not "loading" for ever
    run(b,"one-tile-drops",11,one,watch=8).close()                                # wants to stay "streets"
    run(b,"server-refuses",5,lambda r,n:r.abort(),watch=46).close()               # wants no "world" while it only asks again
    b.close()
