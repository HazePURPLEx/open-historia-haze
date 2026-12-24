"""What each slider does on the new bodies."""
from rest import *
def ends_of(b):
    who=b.who; f=who=='her'; k=HEIGHT[who]/((lambda V:V[b.body,1].max()-V[b.body,1].min())(np.load(HERE+f'reg_{who}.npz')['Vm'])); mo=lambda **m:sum(w*k*morph(who,n.replace('__','-')) for n,w in m.items()); S={}
    def size(s): # taller or smaller all over, the head less than the rest
        V=b.V; h=b.J[BONES.index('head')]; w=b.W[:,BONES.index('head')][:,None]+.5*b.W[:,BONES.index('neck03')][:,None]; D=V*s-w*(V-h)*s*.42; return D,b.J*s,b.JT*s-np.where((np.array(BONES)=='head')[:,None],(b.JT-h)*s*.42,0)
    S['height']=(size(-.10),size(.10)); return S
