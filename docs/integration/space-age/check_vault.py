# What reaching the Vault does to the tree's times (check_tree.py, with Bending Space and Warp One his the day he stands in it).
import os; HERE=os.path.dirname(os.path.abspath(__file__))
import re
src=open(__import__('os').path.join(__import__('os').path.dirname(__import__('os').path.abspath(__file__)),'check_tree.py')).read().split("for x in (4.6,10,20):")[0].replace("os.path.dirname(os.path.abspath(__file__))",'HERE')
import io,contextlib
with contextlib.redirect_stdout(io.StringIO()): exec(src)
base=play
def vault(x):
    got={}
    for t in T: t['_n']=list(t['needs'])
    moon=DAYS[0]/x+4   # Life Support, then a hired rocket: four days
    # what the Vault gives him that day: Bending Space and Warp One
    D=list(DAYS); done={}; free={b:0.0 for b in {t['branch'] for t in T}}; left=set(by)-{'Bending Space','Warp One'}; done['Life Support']=DAYS[0]/x; free['Living']=done['Life Support']; left.discard('Life Support'); done['Bending Space']=done['Warp One']=moon
    while left:
        best=None
        for n in left:
            t=by[n]
            if all(m in done for m in t['needs']):
                k=(max([free[t['branch']]]+[done[m] for m in t['needs']]),t['level'],n)
                if best is None or k<best: best=k
        n=best[2]; e=best[0]+DAYS[by[n]['level']-1]/x/(3 if 'Thinking Star' in done and best[0]>=done['Thinking Star'] else 1); done[n]=e; free[by[n]['branch']]=e; left.discard(n)
    return done
y=lambda d:f"{d/365.25:.1f}y" if d>365 else f"{d/30.4:.1f} months"
for x in (4.6,10,20):
    a,b=base(x),vault(x); print('x',x); 
    for n in ('Life Support','Orbital Dock','Star Map','Ark Ships','Warp One','Warp Two','Warp Three','Star Gates','The Far Door','A Thousand Doors'): print('   ',n.ljust(18),'before',y(a[n]).ljust(11),'with the Vault',y(b[n]))
