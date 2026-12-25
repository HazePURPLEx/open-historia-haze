import json
H=dict(top='tee',bottom='jeans',onepiece='none')
def c(who,wear,hair,cam,say,shape={},col={},**k):
    w=dict(H); w.update(wear); 
    return dict(who=who,shape=shape,look=dict(hair=hair,wear=w,colours=col,**k),cam=cam,say=say)
F=lambda y:[0,.05,.02,.85,y,4]
o=[]
for w,h,hs in (('her','beanie','loose'),('her','cap','ponytail'),('her','widebrim','straight'),('him','beanie','tousled'),('him','flatcap','short'),('him','fedora','shoulder')):
    for y in (15,88): o.append(c(w,dict(hat=h),hs,F(y),h+' '+hs))
json.dump(o,open('/tmp/hats.json','w'))
