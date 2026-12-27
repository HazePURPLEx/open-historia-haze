# Drives a real Firefox through geckodriver on port 4700 (docs/integration/space-age/next/playing.md says where to get both).
#   firefox.py new | go <address> | js < file | shot <file.png> | act < actions.json | end      (js: an async body; `sleep(ms)` is there, what it returns is printed)
#   firefox.py wheel <dy> <notches> <x> <y>        a real wheel, one notch at a time: dy 120 is out, -120 is in
import json,sys,urllib.request,base64,os
op=urllib.request.build_opener(urllib.request.ProxyHandler({})); B="http://127.0.0.1:4700"
def call(m,p,b=None):
    r=urllib.request.Request(B+p,method=m,data=None if b is None else json.dumps(b).encode(),headers={"Content-Type":"application/json"})
    try: return json.load(op.open(r,timeout=200))["value"]
    except urllib.error.HTTPError as e: return {"ERR":e.read().decode()[:600]}
F=os.environ.get("OH_PLAY","/tmp/oh-play")+"/firefox-session"
if sys.argv[1]=="new":
    v=call("POST","/session",{"capabilities":{"alwaysMatch":{"browserName":"firefox","timeouts":{"script":170000,"pageLoad":120000},"moz:firefoxOptions":{"binary":os.environ["FIREFOX"],"args":["--width=1600","--height=930"],"prefs":{"network.proxy.type":0,"webgl.force-enabled":True,"webgl.disabled":False,"app.update.enabled":False,"datareporting.policy.dataSubmissionEnabled":False}}}}})
    print(str(v)[:500]); open(F,"w").write(v.get("sessionId",""))
else:
    s="/session/"+open(F).read()
    if sys.argv[1]=="go": print(call("POST",s+"/url",{"url":sys.argv[2]}))
    if sys.argv[1]=="js":
        js=sys.stdin.read()
        print(json.dumps(call("POST",s+"/execute/async",{"script":"const done=arguments[arguments.length-1];const sleep=ms=>new Promise(r=>setTimeout(r,ms));(async()=>{"+js+"})().then(done,e=>done('ERR '+e.stack))","args":[]}),ensure_ascii=False)[:4000])
    if sys.argv[1]=="shot": open(sys.argv[2],"wb").write(base64.b64decode(call("GET",s+"/screenshot")))
    if sys.argv[1]=="act": print(call("POST",s+"/actions",json.load(sys.stdin)))
    if sys.argv[1]=="end": print(call("DELETE",s))
    if sys.argv[1]=="wheel":
        dy,n,x,y=map(int,sys.argv[2:6]); print(call("POST",s+"/actions",{"actions":[{"type":"wheel","id":"w","actions":[a for _ in range(n) for a in ({"type":"scroll","x":x,"y":y,"deltaX":0,"deltaY":dy,"duration":0},{"type":"pause","duration":140})]}]}))
