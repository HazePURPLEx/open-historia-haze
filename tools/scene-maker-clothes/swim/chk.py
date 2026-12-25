import sys,os; sys.path.insert(0,__import__('os').path.dirname(__import__('os').path.dirname(__import__('os').path.abspath(__file__))))
from swim_check import *
for a in sys.argv[1:]:
    who,k=a.split('.')
    for d in (OUT,PEOPLE):
        if os.path.exists(d+f'{who}.{k}.bin'): break
    V,F=outside(load(d+f'{who}.{k}.bin')); u,i=np.unique(F,return_inverse=True); V,F=V[u],i.reshape(-1,3); whole(who,k,V,F); 
    for p in open_at(who,V,F)[:12]: print('  ',p.round(3))
