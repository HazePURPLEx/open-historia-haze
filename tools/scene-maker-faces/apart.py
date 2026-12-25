"""Finds the numbers of women.py: python3 apart.py [white african eastasian mideast]. WANT says what each measure of each woman shall be, in the order of alike.mjs, whose measuring this repeats; `solve` moves the bones
till they are. Within a family any two want at least six things clearly apart. All: pupils .44 to .46 of the face where the cheekbones are widest (further apart looks strange). Then family.py makes the heads. Needs places.json, which `node alike.mjs --places` writes."""
import sys,json,os,importlib; import women; from lab import *; import finish; from family import own,cheeks
H_=os.path.dirname(os.path.abspath(__file__)); L=json.load(open(H_+'/places.json')); FA=np.array(L['face'])
#        face  jaw  chin apart open tilt eyew  brow  nlen nwid nout bridge mouth lips chinh
WANT=dict(
 whiteOval=  [.97,.80,.75,.446,.390,7.5,.236,.180,.395,.385,.130,.226,.345,.500,.297],
 whiteNorth= [1.03,.77,.70,.442,.365,9.5,.220,.186,.370,.405,.150,.205,.355,.450,.283],
 whiteLong=  [.90,.81,.79,.452,.375,4.5,.232,.164,.440,.375,.142,.247,.335,.450,.319],
 whiteSquare=[.99,.90,.82,.440,.350,3.5,.215,.164,.415,.420,.118,.234,.375,.440,.308],
 whiteRound= [1.07,.85,.73,.440,.415,4.5,.238,.190,.365,.415,.107,.208,.325,.530,.286],
 africanOval=  [.94,.81,.71,.452,.395,8. ,.234,.178,.395,.405,.100,.202,.345,.600,.306],
 africanLong=  [.89,.79,.75,.458,.375,5.5,.242,.174,.435,.365,.118,.223,.330,.500,.316],
 africanHeart= [1.03,.75,.63,.452,.370,10.5,.222,.192,.368,.390,.091,.181,.330,.560,.280],
 africanStrong=[.96,.89,.79,.448,.360,5. ,.214,.165,.420,.415,.110,.214,.375,.530,.325],
 africanRound= [1.06,.85,.72,.446,.420,4. ,.238,.186,.360,.440,.085,.179,.352,.660,.298],
 eastasianOval= [.95,.80,.64,.458,.310,6. ,.240,.183,.385,.385,.116,.200,.355,.470,.306],
 eastasianSoft= [1.02,.84,.69,.460,.280,2.5,.230,.200,.338,.402,.099,.169,.340,.500,.281],
 eastasianHigh= [1.08,.88,.76,.455,.265,8. ,.222,.187,.370,.418,.138,.180,.380,.420,.293],
 eastasianHeart=[.99,.76,.59,.458,.335,4. ,.246,.196,.402,.358,.130,.216,.340,.490,.314],
 eastasianWarm= [.96,.81,.70,.458,.300,4.8,.230,.172,.365,.435,.096,.196,.358,.550,.301],
 mideastLevant=  [.96,.80,.70,.455,.395,9. ,.238,.177,.408,.390,.123,.240,.355,.480,.284],
 mideastPersian= [.885,.80,.76,.460,.370,4. ,.246,.172,.440,.376,.150,.260,.340,.425,.302],
 mideastArabian= [.97,.88,.79,.448,.350,6. ,.222,.162,.430,.410,.112,.250,.370,.440,.312],
 mideastMaghreb= [1.06,.86,.71,.446,.365,4.5,.220,.188,.370,.425,.113,.206,.350,.530,.276],
 mideastNorthInd=[1.02,.75,.60,.455,.420,6.5,.250,.193,.392,.366,.137,.224,.330,.550,.292],
 mideastSouthInd=[.98,.82,.65,.450,.398,2.5,.237,.175,.388,.428,.102,.220,.374,.600,.304])
STEP=np.array([1,1,1,1,1,.5,2,3,3,1,5,1,1,1,.5]); MOST=np.array([6,7,6,7,5,3,10,14,9,4,22,4,5,5,2.6]); EASE=np.array([5,5,5,6,4,2,8,12,8,3,18,3,4,4,2.])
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
def solve(h,V0,want,corner):
    want=np.array(want); size=np.where(np.arange(15)==5,2.5,.08*want); size[3]*=.4; q=np.zeros(15); f=lambda q:(packed(h,women.shaped(h,V0.copy(),corner=corner,**dict(zip(women.KNOBS,map(float,q)))))-want)/size
    r=f(q); cost=lambda r,q:(np.clip(np.abs(r),0,9)**2).sum()+.05*((q/EASE)**2).sum(); best=(cost(r,q),q,r)
    for turn in range(4):
        J=np.stack([(f(q+STEP*(np.arange(15)==i))-r)/STEP[i] for i in range(15)],1); A=J.T@J+np.diag(.05/EASE**2); d=np.linalg.solve(A,-(J.T@r+.05*q/EASE**2))
        for t in(1,.5,.25):
            p=np.clip(q+t*d,-MOST,MOST); rr=f(p); c=cost(rr,p)
            if c<best[0]: best=(c,p,rr); break
        else: break
        if np.abs(best[1]-q).max()<.05: break
        q,r=best[1],best[2]
    return best
if __name__=='__main__':
    h=Head('her'); W=dict(women.WOMEN)
    for fam in sys.argv[1:] or('white','african','eastasian','mideast'):
        M=importlib.import_module('family_'+fam); soft=getattr(M,'SOFT',{}).get('her')
        for k in M.HER:
            c,q,r=solve(h,start(h,fam,k,M.HER,soft),WANT[k],.8); W[k]={**{a:round(float(v),2) for a,v in zip(women.KNOBS,q)},'corner':.8}; print(f'{k:16} left {c:5.2f}  worst',' '.join(f'{n}:{v:+.1f}' for v,n in sorted(zip(r,'face jaw chin apart open tilt eyew brow nlen nwid nout bridge mouth lips chinh'.split()),key=lambda a:-abs(a[0]))[:4]),flush=True)
            json.dump(W,open(women._f+(f'.{fam}' if len(sys.argv)==2 else ''),'w'),indent=0)
