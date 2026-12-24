from faces1 import *; import persons
C='expression/units/caucasian/'
def base(who): return {n:w for n,w in W(t=persons.FACE[who]).items()}
def plus(who,t): d=base(who); 
for _ in (): pass
def mix(who,t):
    d=base(who)
    for n,w in W(t=t).items(): d[n]=d.get(n,0)+w
    # facelook adds these on top of the macro without persons.extra
    return d
V={'him':[[],[(C+'eye-left-opened-up',.22),(C+'eye-right-opened-up',.22),(C+'mouth-corner-puller',.10),('eyebrows/eyebrows-angle-down',.4)],[(C+'eye-left-opened-up',.22),(C+'eye-right-opened-up',.22),(C+'mouth-corner-puller',.12),('eyebrows/eyebrows-angle-up',.4)],[(C+'eye-left-opened-up',.30),(C+'eye-right-opened-up',.30),(C+'mouth-corner-puller',.16),(E+'corner2-up',.25),('eyebrows/eyebrows-trans-up',.15)]],
   'her':[[],[(C+'mouth-corner-puller',.08)],[(C+'mouth-corner-puller',.12),(C+'eye-left-opened-up',.08),(C+'eye-right-opened-up',.08)],[(C+'mouth-corner-puller',.16),('mouth/mouth-angles-up',.2)]]}
if __name__=='__main__':
    for who,h in(('him','short'),('her','medium')):
        H=hair_of(who,h); cv2.imwrite(f'out/f-{who}.png',np.concatenate([heads(who,mix(who,v),H,yaw=(.02,.55)) for v in V[who]],1))
