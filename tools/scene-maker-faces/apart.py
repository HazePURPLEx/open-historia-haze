"""Finds the numbers of women.py: python3 apart.py [white african eastasian mideast]. WANT says what each measure of each woman shall be, in the order of alike.mjs, whose measuring this repeats; `solve` moves the bones
till they are. Within a family any two want at least six things clearly apart. All: pupils .44 to .46 of the face where the cheekbones are widest (further apart looks strange). Then family.py makes the heads. places.json: the corners of the mesh that alike.mjs measures at."""
import sys,json,os,importlib; import women; from lab import *; import finish; from family import own,cheeks
H_=os.path.dirname(os.path.abspath(__file__)); L=json.load(open(H_+'/places.json')); FA=np.array(L['face'])
#        face  jaw  chin apart open tilt eyew  brow  nlen nwid nout bridge mouth lips chinh
WANT=dict(
 whiteOval=  [.97,.80,.75,.446,.390,7.5,.236,.180,.395,.385,.130,.226,.345,.500,.297],
 whiteNorth= [1.03,.77,.70,.442,.365,9.5,.220,.186,.370,.405,.150,.205,.355,.450,.283],
 whiteLong=  [.90,.81,.79,.452,.375,4.5,.232,.164,.440,.375,.142,.247,.335,.450,.319],
 whiteSquare=[.99,.90,.82,.440,.350,3.5,.215,.164,.415,.420,.118,.234,.375,.440,.308],
 whiteRound= [1.07,.85,.73,.440,.415,4.5,.238,.190,.365,.415,.107,.208,.325,.530,.286],
 africanOval=  [.95,.80,.69,.452,.402,8.5,.236,.184,.392,.402,.099,.191,.352,.630,.300],
 africanLong=  [.89,.80,.76,.458,.372,5.2,.225,.172,.438,.366,.122,.232,.325,.490,.322],
 africanHeart= [1.03,.75,.63,.452,.370,10.5,.222,.192,.368,.390,.091,.181,.330,.560,.280],
 africanStrong=[.96,.89,.79,.448,.360,5. ,.214,.165,.420,.415,.110,.214,.375,.530,.325],
 africanRound= [1.06,.85,.72,.446,.420,4. ,.238,.186,.360,.440,.085,.179,.352,.660,.298],
 eastasianOval= [.95,.80,.64,.458,.310,6. ,.240,.183,.385,.385,.116,.200,.355,.470,.306],
 eastasianSoft= [1.02,.84,.69,.460,.280,2.5,.230,.200,.338,.402,.099,.169,.340,.500,.281],
 eastasianHigh= [1.08,.88,.76,.455,.265,8. ,.222,.187,.370,.418,.138,.180,.380,.420,.293],
 eastasianHeart=[.99,.76,.59,.458,.335,4. ,.246,.196,.402,.358,.130,.216,.340,.490,.314],
 eastasianWarm= [.96,.81,.70,.458,.300,4.8,.230,.172,.365,.435,.096,.196,.358,.550,.301],
 mideastLevant=  [.96,.80,.70,.455,.395,9. ,.238,.177,.408,.390,.123,.240,.355,.480,.284],
 mideastPersian= [.885,.79,.745,.460,.375,3.8,.248,.176,.442,.374,.152,.264,.335,.475,.292],
 mideastArabian= [.98,.89,.79,.448,.348,6.8,.220,.160,.430,.415,.110,.244,.375,.430,.314],
 mideastMaghreb= [1.06,.86,.71,.446,.365,4.5,.220,.188,.370,.425,.113,.206,.350,.530,.276],
 mideastNorthInd=[1.02,.75,.60,.455,.420,6.5,.250,.193,.392,.366,.137,.224,.330,.550,.292],
 mideastSouthInd=[.98,.82,.65,.450,.398,2.5,.237,.175,.388,.428,.102,.220,.374,.600,.304])
STEP=np.array([1,1,1,1,1,.5,2,3,3,1,5,1,1,1,.5]); MOST=np.array([6,7,6,7,5,3,10,14,9,4.5,22,4,5,5,3.2]); EASE=np.array([5,5,5,6,4,2,8,12,8,3,18,3,4,4,2.])
NAMES='face jaw chin apart open tilt eyew brow nlen nwid nout bridge mouth lips chinh'.split()
LOW= np.array([.87,.74,.58,.43,.29,2. ,.208,.160,.33,.35,.080,.165,.315,.41,.270]); HIGH=np.array([1.09,.91,.85,.47,.43,11.,.253,.200,.45,.45,.170,.265,.390,.70,.332])   # what still looks like somebody one could meet
def far(a,b,by=.08): d=np.abs(a-b)/np.maximum(np.maximum(np.abs(a),np.abs(b)),.02)/by; d[5]=abs(a[5]-b[5])/2.5*(.08/by); return d
def measure(P,e):
    x,y,z=P.T; F=FA; mid=F[np.abs(x[F])<.0035]; lt,ll=L['lipTop'],L['lipLow']; lip=(y[lt]+y[ll])/2; pick=lambda i,by:i[np.argmax(by)]
    q=mid[(y[mid]<e[1]-.012)&(y[mid]>lip+.008)]; tip=pick(q,z[q]); q=mid[np.abs(y[mid]-e[1]-.004)<.014]; br=pick(q,-z[q]); q=mid[(y[mid]<y[tip])&(y[mid]>y[lt]+.002)&(z[mid]>z[tip]-.024)]; un=pick(q,-z[q]); q=mid[(y[mid]<lip-.02)&(z[mid]>e[2]-.012)]; ch=pick(q,-y[q])
    def wide(h,back): l=F[(np.abs(y[F]-h)<.006)&(z[F]>e[2]-back)]; return 2*np.abs(x[l]).max()
    ck,jw,cw=wide(e[1]-.022,.040),wide(y[ch]+.032,.040),wide(y[ch]+.014,.020); tall=y[L['brow']]-y[ch]; i,o=L['inner'],L['outer']; ew=np.linalg.norm(P[o]-P[i]); up=lambda ids:ids[int(np.argmin(np.abs(x[ids]-e[0])))]; c=2*x[L['corner']]
    return np.array([ck/tall,jw/ck,cw/jw,2*e[0]/ck,(y[up(L['U'])]-y[up(L['W'])])/ew,np.degrees(np.arctan2(y[o]-y[i],x[o]-x[i])),ew/ck,(y[L['brow']]-e[1])/tall,(y[br]-y[un])/tall,2*x[L['wing']]/ck,(z[tip]-z[un])/tall,(z[br]-e[2])/tall,c/ck,(y[lt]-y[ll])/c,(lip-y[ch])/tall])
def packed(h,V):
    D=h.level(V-h.head0); E=h.eyes(D)[0]; return measure(h.pos+h.of(D),np.array(h.d['meta']['eyes']['left']['at'])+E[:3])
def start(h,fam,k,L_,soft):
    by=own(fam); D=h.face({a.strip('_'):v for a,v in L_[k][0].items() if v},L_[k][1]); D=by(h,k,L_[k],D); D=cheeks(h,D,soft) if soft else D; return h.head0+finish.finish(h,k,D)
def solve(h,V0,want,corner,q=None,turns=4,sure=None):
    want=np.array(want); size=np.where(np.arange(15)==5,2.5,.08*want); size[3]*=.4; size=size if sure is None else size/sure; q=np.zeros(15) if q is None else q; f=lambda q:(packed(h,women.shaped(h,V0.copy(),corner=corner,**dict(zip(women.KNOBS,map(float,q)))))-want)/size
    r=f(q); cost=lambda r,q:(np.clip(np.abs(r),0,9)**2).sum()+.05*((q/EASE)**2).sum(); best=(cost(r,q),q,r)
    for turn in range(turns):
        J=np.stack([(f(q+STEP*(np.arange(15)==i))-r)/STEP[i] for i in range(15)],1); A=J.T@J+np.diag(.05/EASE**2); d=np.linalg.solve(A,-(J.T@r+.05*q/EASE**2))
        for t in(1,.5,.25):
            p=np.clip(q+t*d,-MOST,MOST); rr=f(p); c=cost(rr,p)
            if c<best[0]: best=(c,p,rr); break
        else: break
        if np.abs(best[1]-q).max()<.05: break
        q,r=best[1],best[2]
    return best
def family(h,fam,corner=.8):
    M=importlib.import_module('family_'+fam); soft=getattr(M,'SOFT',{}).get('her'); K=list(M.HER); V={k:start(h,fam,k,M.HER,soft) for k in K}; want={k:np.array(WANT[k]) for k in K}; q={}; got={}; low,high=LOW.copy(),HIGH.copy()
    if fam=='eastasian': low[4],high[4]=.255,.345
    for k in K: c,q[k],r=solve(h,V[k],want[k],corner); got[k]=packed(h,women.shaped(h,V[k].copy(),corner=corner,**dict(zip(women.KNOBS,map(float,q[k])))))
    for turn in range(12):   # two that are still too close are pushed apart where they already differ most
        close=[(a,b,far(got[a],got[b],.088)) for i,a in enumerate(K) for b in K[i+1:]]; close=[(a,b,d) for a,b,d in close if (d>=1).sum()<5]; print(fam,'turn',turn,'too close:',len(close),flush=True)
        if not close: break
        move={k:np.zeros(15) for k in K}
        for a,b,d in close:
            left=5-int((d>=1).sum()); order=[i for i in np.argsort(-np.where(d>=1,-1,d)) if d[i]<1 and i!=3]
            for i in order[:left+1]:
                up,dn=(a,b) if got[a][i]>=got[b][i] else (b,a); need=(1.12-d[i])*(2.5*1.1 if i==5 else .088*got[up][i]); ru,rd=max(high[i]-got[up][i],0),max(got[dn][i]-low[i],0); t=max(ru+rd,1e-9); move[up][i]=max(move[up][i],min(need*ru/t,ru)); move[dn][i]=min(move[dn][i],-min(need*rd/t,rd))
        for k in K:
            if not move[k].any(): continue
            want[k]=np.where(move[k]!=0,got[k]+move[k],.6*want[k]+.4*got[k]); c,q[k],r=solve(h,V[k],want[k],corner,q[k],2,np.where(move[k]!=0,2.,1.)); got[k]=packed(h,women.shaped(h,V[k].copy(),corner=corner,**dict(zip(women.KNOBS,map(float,q[k])))))
    print('                 '+' '.join(f'{n:>6}' for n in NAMES)); [print(f'{k:16}',' '.join(f'{v:6.3f}' for v in got[k])) for k in K]
    return {k:{**{a:round(float(v),2) for a,v in zip(women.KNOBS,q[k])},'corner':corner} for k in K}
if __name__=='__main__':
    h=Head('her'); W=dict(women.WOMEN)
    for fam in sys.argv[1:] or('white','african','eastasian','mideast'):
        W.update(family(h,fam)); f=women._f+(f'.{fam}' if len(sys.argv)==2 else ''); open(f,'w').write('{\n'+',\n'.join(f' {json.dumps(k)}: {json.dumps(W[k])}' for k in W)+'\n}\n')
