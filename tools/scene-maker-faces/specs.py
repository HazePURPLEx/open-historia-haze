import json,sys
H=["","sharp","soft","long","strong","heart","almond","full","fine","broad","deep"]; M=["","square","lean","long","round","almond","full","deep"]
def faces(who,views,hair,**k): return [dict(who=who,view=v,look=dict(face=f,hair=hair,**k),say=f"{f or 'classic'}") for f in(H if who=='her' else M) for v in views]
json.dump(faces('her',['face','face34'],'bun',hairColour='chestnut',skin='fair',makeup=.35),open('specs/her.json','w'))
json.dump(faces('him',['face','face34'],'crop',beard=0),open('specs/him.json','w'))
json.dump([dict(who=w,view='face',look=dict(face=f,hair='none',makeup=.3,beard=0),face=e,say=f"{w} {f} {list(e)[0]}") for w,L in(('her',['','almond','full','soft']),('him',['','almond','full'])) for f in L for e in(dict(blinkL=1,blinkR=1),dict(open=1),dict(smile=1))],open('specs/moves.json','w'))
AT=dict(her=[[0,1.525,.05],.60],him=[[0,1.655,.05],.64])
def near(who,yaw=0,**k): return dict(who=who,at=[AT[who][0],AT[who][1],yaw,2],**k)
if __name__=='__main__':
    json.dump([near(w,0,look=dict(face=f,hair='none',makeup=.3,beard=0),face=e,say=f"{w} {f} {list(e)[0]}") for w,L in(('her',['','almond','full','soft']),('him',['','almond','full'])) for f in L for e in(dict(blinkL=1,blinkR=1),dict(open=1),dict(smile=1))],open('specs/moves.json','w'))
