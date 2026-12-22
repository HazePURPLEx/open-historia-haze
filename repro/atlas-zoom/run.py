from playwright.sync_api import sync_playwright
import sys,json,urllib.request
OUT,name=sys.argv[1],sys.argv[2]; L=[-.1,51.5]; N=[-73.9,40.75]
steps=[[L,11.5,1600,2500],[L,3.2,1500,1500],[[-60,42],3.2,600,800],[N,11,1600,2500],[[-76,39.5],6,1200,2500],[L,4,300,1500],[L,11.5,1600,800],[L,4,1500,1200]]
with sync_playwright() as p:
    b=p.chromium.launch(executable_path="/usr/bin/google-chrome",args=["--no-sandbox","--use-gl=angle","--use-angle=swiftshader","--enable-unsafe-swiftshader"])
    g=b.new_page(viewport={"width":1280,"height":620}); g.on("pageerror",lambda e:print("PAGEERR",str(e)[:200])); g.on("console",lambda m:m.type=="error" and print("ERR",m.text[:160]))
    g.set_default_timeout(400000); g.goto("http://127.0.0.1:5204/page.html?"+(sys.argv[3] if len(sys.argv)>3 else "")); g.wait_for_function("window.ready",timeout=60000); g.evaluate("settled()"); g.wait_for_timeout(1500); g.screenshot(path=f"{OUT}/{name}-start.png")
    cnt=lambda:json.loads(urllib.request.urlopen("http://127.0.0.1:5301/count").read()); cnt()
    n=g.evaluate("s=>play(s)",steps); c=cnt(); r=g.evaluate("judge()"); json.dump(r,open(f"{OUT}/{name}.json","w"))
    import base64; open(f"{OUT}/{name}-sheet.png","wb").write(base64.b64decode(g.evaluate("sheet.toDataURL()").split(",")[1]))
    bad=0; blue=0
    for i,(t,z,q) in enumerate(r):
        dt=(r[i+1][0]-t) if i+1<len(r) else 0; bad+=q*dt/100; blue+=dt if q>=25 else 0
    print(name,"frames",n,"| screens-worth wrong x seconds",round(bad,2),"| seconds with a quarter or more wrong",round(blue,2),"| worst",max(q for *_,q in r),"% | asked",c); print(" ".join(f"{t}:{z}:{q}" for t,z,q in r if q>=8))
    b.close()
