"""The sheets of faces the skin is judged on. python3 make.py, in this folder"""
import json
H=[("classic","","snow","ginger","blue","wavy"),("soft","soft","fair","darkblonde","green","medium"),("almond","almond","light","black","darkbrown","straight"),("full","full","tan","espresso","brown","halfup"),("broad","broad","brown","black","brown","bun"),("deep","deep","dark","raven","darkbrown","afro")]
M=[("square","square","snow","ginger","blue","short"),("almond","almond","light","black","darkbrown","crop"),("full","full","brown","espresso","brown","buzz"),("deep","deep","dark","raven","darkbrown","buzz")]
def cell(who,n,f,sk,hc,ey,hr,cam,mk=0,beard=0,**k):
    l={"face":f,"hair":hr,"hairColour":hc,"skin":sk,"eyes":ey,"makeup":mk,"beard":beard}
    return {"who":who,"look":l,"cam":cam,"say":f"{n} {sk} mk{mk} b{beard}",**k}
F=[0,.02,.05,.5,14,2]; T=[0,.02,.03,.55,38,2]; S=[0,.02,.0,.6,88,2]
A=[cell("her",*h,F) for h in H]+[cell("him",*m,F,beard=b) for m,b in zip(M,(0,.45,.3,.45))]
json.dump(A,open("faces.json","w"))
json.dump([cell("her",*H[0],[0,.02,.05,.5,0,2]),cell("her",*H[5],T),cell("him",*M[0],T,beard=.45),cell("him",*M[2],S,beard=.45)],open("four.json","w"))
json.dump([cell("her",*H[0],F),cell("her",*H[5],T),cell("him",*M[3],T,beard=.4),cell("him",*M[2],F,beard=.45),dict(cell("her",*H[3],[0,-.10,0,1.7,20,3]),place="living"),dict(cell("him",*M[3],[0,-.10,0,1.7,20,3]),place="bedroom")],open('six.json','w'))
def C(h,cam,sh={},**k): c=cell(*h,cam,**k); c["shape"]=sh; c["say"]+=" "+str(sh.get("age","")); return c
hh=[("her",*h) for h in H]; mm=[("him",*m) for m in M]
json.dump([C(hh[1],F,mk=0),C(hh[1],F,mk=.6),C(hh[1],F,mk=1),C(hh[5],F,mk=.6),C(hh[0],S),C(mm[0],F,beard=.5),C(mm[1],T,beard=.54),C(mm[2],S,beard=.3)],open('eight.json','w'))
json.dump([C(hh[1],F,{"age":25}),C(hh[1],F,{"age":45}),C(hh[1],F,{"age":60}),C(hh[4],T,{"age":60}),C(mm[0],F,{"age":25}),C(mm[0],F,{"age":45},beard=.3),C(mm[0],F,{"age":60}),C(mm[3],T,{"age":60},beard=.3)],open('ages.json','w'))
