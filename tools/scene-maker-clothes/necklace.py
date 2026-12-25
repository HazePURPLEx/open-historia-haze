"""A fine chain round the neck with a small pendant. python3 necklace.py him her"""
from wardrobe import *
def chain(who,key='necklace',long=1.,big=1.):
    s=fit(who); f=who=='her'; g=s.f['all']-.0022; V,F_=surface(g); P=dict(rx=.066,rf=.098,rb=.062,front=(.098 if f else .088)*long,back=.012,vee=.035); v,q=split(V,F_,s.ring(V,**P),'pos')[:2]; v,q=biggest(v,q); L=[v[l] for l in loops(q) if v[l,1].mean()>s.shy-.06 and abs(v[l,0].mean())<.03][0]
    L=np.r_[L,L[:1]]; t=np.r_[0,np.cumsum(np.linalg.norm(np.diff(L,axis=0),axis=1))]; n=120; C=np.stack([np.interp(np.linspace(0,t[-1],n,endpoint=False),t,L[:,k]) for k in range(3)],1)
    for _ in range(30): C=C*.5+.25*(np.roll(C,1,0)+np.roll(C,-1,0))
    for _ in range(3): d=sample(s.f['all'],C)-.0021; G=grad(s.f['all'],C); G/=np.linalg.norm(G,axis=1,keepdims=True); C=C-G*d[:,None]
    T=np.roll(C,-1,0)-np.roll(C,1,0); T/=np.linalg.norm(T,axis=1,keepdims=True); N_=grad(s.f['all'],C); N_/=np.linalg.norm(N_,axis=1,keepdims=True); B=np.cross(T,N_); m=5; a=np.linspace(0,2*np.pi,m,endpoint=False); r=.00085*(1+.35*np.sin(np.arange(n)*np.pi))
    X=np.concatenate([C[i]+(N_[i]*np.cos(a)[:,None]+B[i]*np.sin(a)[:,None])*r[i] for i in range(n)]); F2=[]
    for i in range(n):
        for k in range(m): p0,p1=i*m+k,i*m+(k+1)%m; q0,q1=((i+1)%n)*m+k,((i+1)%n)*m+(k+1)%m; F2+=[(p0,q0,p1),(p1,q0,q1)]
    i=C[:,1].argmin(); c=C[i]-np.array([0,.0062*big,0])+N_[i]*.0006; a=np.linspace(0,2*np.pi,14,endpoint=False); u=np.array([1.,0,0]); w=np.cross(N_[i],u); k0=len(X); D=[c+N_[i]*.0010*big**2]+[c+(u*np.cos(q)*(1 if big==1 else .72*(1-.35*np.sin(q)*np.sign(w[1])))+w*np.sin(q)*(1 if big==1 else 1.25))*.0052*big for q in a]+[c+(u*np.cos(q)*(1 if big==1 else .72*(1-.35*np.sin(q)*np.sign(w[1])))+w*np.sin(q)*(1 if big==1 else 1.25))*.0050*big-N_[i]*.0010 for q in a]; X=np.r_[X,np.array(D)]
    for k in range(14): j=(k+1)%14; F2+=[(k0,k0+1+k,k0+1+j),(k0+1+k,k0+15+k,k0+1+j),(k0+1+j,k0+15+k,k0+15+j)]
    F2=np.array(F2); fn=np.cross(X[F2[-42:,1]]-X[F2[-42:,0]],X[F2[-42:,2]]-X[F2[-42:,0]])[::3].sum(0)
    if fn@N_[i]<0: F2[-42:]=F2[-42:,::-1]
    a0=np.cross(X[F2[0,1]]-X[F2[0,0]],X[F2[0,2]]-X[F2[0,0]])@(X[F2[0]].mean(0)-C[0]); 
    if a0<0: F2[:-42]=F2[:-42,::-1]
    K=Pack(); K.add('pos',X,'q16',6e-5); K.add('V',np.arange(len(X))[:,None],'d16'); K.add('uv',np.zeros((len(X),2),int),'d16'); K.add('I',F2,'tri'); K.add('L',F2,'tri'); K.meta=dict(kind='metal',slot='necklace',tie=dict(reach=.012,keep=6,facing=-2)); print(who,key,len(F2),K.save(OUT+f'{who}.{key}.bin')//1024,'KB')
if __name__=='__main__':
    for w in sys.argv[1:]: chain(w); chain(w,'pendant',1.32,1.9)
