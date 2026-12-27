import json,sys
# usage: mk.py '<json events>' '<lines>'
s=json.load(open("/tmp/pl/say.json"))
def ev(d,t,x,life="life",because="others",**k):
    e=dict(date=d,title=t,description=x,digest=t,importance="minor",playerRelated=life=="life",life=life,because=because,places=["city: London, country: United Kingdom"],impacts={},politicalClaims="",concerns=["Rowan Marsh"] if life=="life" else ["United Kingdom"],scriptedBeat=""); e.update(k); return e
def put(events,lines="",clear=True,**k):
    s["submit_jump_result"]=dict(events=events,summary="Time passes in London.",characterUpdates=lines,clearActions=clear,**k); json.dump(s,open("/tmp/pl/say.json","w"))
def plain(t): s["plain"]=t; json.dump(s,open("/tmp/pl/say.json","w"))
