"""Last night's hair shapes, unchanged but for being laid on the new skulls. python3 hairmove.py her him"""
from paint import *; import glob; from pack import Pack; from hairtry import load; from hair import Head, smoothstep
SRC='/home/claude/maker/work/a1/build/'
def move(who):
    b=Body(who); H=Head(who); o=load(SRC+f'{who}.bin'); h0=H.h; oe=np.array(o['meta']['eyes']['left']['at']); ne=eyes_of(b)[0]; h1=b.J[BONES.index('head')]; T=tri(b.F); P,Q,_,_=dense(b.V,T,.003); top=b.V[b.body,1].max(); m=(P[:,1]>h1[1]-.42)&(np.abs(P[:,0])<.30); k=~mouth_mask(b,P); P,Q=P[m&k],Q[m&k]; t=cKDTree(P); OV=H.P2; 
    bx=lambda A,e:np.array([np.abs(A[A[:,1]>e+.035,0]).max(),A[:,1].max(),A[A[:,1]>e+.035,2].max(),A[A[:,1]>e+.035,2].min()]); a,c=bx(H.V[ML.BODYV],oe[1]),bx(b.V[b.body],ne[1])
    from scipy.interpolate import interp1d
    def line(f,h): # height of the edge of the hair all the way round
        az=np.radians(np.arange(0,181,4)); z=np.linspace(h[1]-.12,h[1]+.17,300); r=[]
        for q in az: X=np.stack([np.sin(q)*np.full(300,.08),z,h[2]-.0+np.cos(q)*np.full(300,.08)],1); v=f(X); i=np.where(v>0)[0]; r.append(z[i[0]] if len(i) else z[-1])
        return np.array(r)
    lo,ln=line(lambda X:H.line(X),h0),line(lambda X:hairline(b,X),h1)
    for f in sorted(glob.glob(SRC+f'{who}.hair-*.bin')):
        d=load(f); X=d['pos'].astype(float); Y=X.copy(); Y[:,0]*=c[0]/a[0]; Y[:,2]=(X[:,2]-a[3])*(c[2]-c[3])/(a[2]-a[3])+c[3]; ys=np.interp(X[:,1],[oe[1]-.40,oe[1],a[1],a[1]+.05],[ne[1]-.40,ne[1],c[1],c[1]+.05]); az=np.degrees(np.arctan2(np.abs(X[:,0]),X[:,2]-h0[2])); L0=np.interp(az,np.arange(0,181,4),lo); L1=np.interp(az,np.arange(0,181,4),ln); L0n=np.interp(L0,[oe[1]-.40,oe[1],a[1],a[1]+.05],[ne[1]-.40,ne[1],c[1],c[1]+.05]); w=np.where(X[:,1]>L0,1-smoothstep(0,1,(X[:,1]-L0)/np.maximum(a[1]-L0,.02)),1-smoothstep(0,.05,L0-X[:,1]))*(az<62); Y[:,1]=ys+w*(L1-L0n)
        # as far from the new skin as it was from the old
        old,_=H.dist(X); 
        for _ in range(4): dd,j=t.query(Y,k=5); ww=1/(dd+.002); ww/=ww.sum(1,keepdims=True); n=nrm((Q[j]*ww[...,None]).sum(1)); sd=((Y-(P[j]*ww[...,None]).sum(1))*n).sum(1); want=np.clip(old,.0006,.03); e=np.where(old<.03,want-sd,np.maximum(.003-sd,0)); Y=Y+n*np.clip(e,-.004,.012)[:,None]*np.where(old<.03,1-ss(.015,.03,old)*(sd>want),1)[:,None]
        K=Pack(); 
        for nme in('pos','nor','tan','uv','ha'): K.add(nme,Y,'q16',6e-5) if nme=='pos' else K.add(nme,d[nme],'d16')
        m_={k:b.V[v] for k,v in b.marks.items()}; ctr=Y[d['I'].reshape(-1,3)].mean(1); bad=np.zeros(len(ctr),bool)
        for sd in 'LR': o_=(m_['earOut'+sd]+m_['earLow'+sd])/2; q_=ctr-o_-[0,.012,0]; bad|=(np.hypot(q_[:,1]/.034,(q_[:,2]+.001)/.021)<1)&(np.abs(ctr[:,0])<abs(m_['earOut'+sd][0])+.002)&(ctr[:,0]*o_[0]>0)&(t.query(ctr)[0]<.007)
        K.add('I',d['I'].reshape(-1,3)[~bad],'tri'); y=(Y[:,1]-h1[1]); q0=smoothstep(-.15,-.015,y); q1=smoothstep(-.23,-.10,y)*(1-q0); ix=[BONES.index(x) for x in('head','neck02','spine01')]; w=np.round(np.stack([q0,q1,1-q0-q1],1)*255).astype(int); w[:,0]+=255-w.sum(1); K.add('si',np.tile(np.array(ix+[0],np.uint8),(len(Y),1))); K.add('sw',np.c_[w,np.zeros(len(Y),int)].astype(np.uint8)); K.meta=dict(d['meta'],low=float(Y[:,1].min())); K.save(OUT+os.path.basename(f))
    print(who,'hair moved')
def mouth_mask(b,P): m={k:b.V[v] for k,v in b.marks.items()}; mid=(m['lipU']+m['lipL'])/2; return (np.abs(P[:,0])<.032)&(np.abs(P[:,1]-mid[1])<.03)&(P[:,2]<mid[2]-.008)&(P[:,2]>mid[2]-.085)
if __name__=='__main__':
    for w in sys.argv[1:]: move(w)
