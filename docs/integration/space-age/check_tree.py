# Checks tree.json: every need is there and lower, nothing leads nowhere, nothing goes round in a ring; and how long it takes.
import json,sys,collections,os
T=json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'tree.json'))); by={t['name']:t for t in T}; assert len(by)==len(T)
for t in T:
    for n in t['needs']: assert n in by,(t['name'],n); assert by[n]['level']<=t['level'],(t['name'],t['level'],n,by[n]['level'])
print(len(T),'technologies',dict(collections.Counter(t['branch'] for t in T)))
used={n for t in T for n in t['needs']}; print('last of their line:',[t['name'] for t in T if t['name'] not in used])
def up(n,s=None):
    s=set() if s is None else s
    for m in by[n]['needs']:
        if m not in s: s.add(m); up(m,s)
    return s
for t in T: assert t['name'] not in up(t['name']),('a ring',t['name'])
print('the Far Door needs',len(up('The Far Door')),'of the others')
# Set for how fast he really is: the game itself makes him 4.6 times plain in his first week (his powers alone are 4), 10.5 with a good laboratory and twelve found, twice that at full funding.
DAYS=[300,900,2500,7000,18000,45000,100000,200000,350000,600000]   # dials.js TREE_DIALS.days
# (What is begun once the Thinking Star is found goes three times faster.)
# One at a time in each branch (six at once), lowest level first; `x`: how much faster than plain he is.
def play(x,goal=None):
    want=set(by) if not goal else up(goal)|{goal}|up('Thinking Star')|{'Thinking Star'}; done={}; free={b:0.0 for b in {t['branch'] for t in T}}; left=set(want)
    while left:
        best=None
        for n in left:
            t=by[n]
            if all(m in done for m in t['needs'] ):
                at=max([free[t['branch']]]+[done[m] for m in t['needs']]); k=(at,t['level'],n)
                if best is None or k<best: best=k
        n=best[2]; end=best[0]+DAYS[by[n]['level']-1]/x/(3 if 'Thinking Star' in done and best[0]>=done['Thinking Star'] else 1); done[n]=end; free[by[n]['branch']]=end; left.discard(n)
    return done
for x in (4.6,10,20):
    d=play(x); f=play(x,'The Far Door'); s=lambda k:f"{d[k]/365.25:.1f}"
    print(f"x{x}: flying ships {s('Lift Engine')} y, any planet in days {s('Torch Engine')}, green worlds {s('First Green')}, half light {s('Antimatter Engine')}, warp {s('Warp One')}, gates {s('Star Gates')}, whole tree {max(d.values())/365.25:.1f}; straight to the Far Door {f['The Far Door']/365.25:.1f}, to a Thousand Doors {play(x,'A Thousand Doors')['A Thousand Doors']/365.25:.1f}")
