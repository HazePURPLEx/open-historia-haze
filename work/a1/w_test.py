from tailor import *
import sys
def tee(who):
    s=Fit(who); t0=time.time()
    g=s.top(ease=.014,arm_ease=.013,sig=.022,slope=.16)
    V,F_=surface(g); print(len(V),time.time()-t0)
    keep=lambda P:np.minimum.reduce([P[:,1]-(s.hipy-.035),s.sleeve_cut(P,.72),s.ring(P,.078,.082,.066)])
    for f in(lambda P:s.ring(P,.080,.105,.070),lambda P:s.sleeve_cut(P,.70),lambda P:P[:,1]-(s.hipy-.03)):
        V,F_=split(V,F_,f(V),'pos')[:2]
    V,F_=biggest(V,F_); V=evenloop(V,F_); print('cut',len(V),[len(l) for l in loops(F_)],time.time()-t0)
    V,F_,(arm,front,left)=smooth_labels(V,F_,[lambda P:s.armhole(P),lambda P:P[:,2]-s.zmid(P[:,1]),lambda P:P[:,0]])
    lab=np.where(arm,2+front*1+left*2,front*1); V0_=V.copy()
    # how much longer the cloth is: a little everywhere, more where a T-shirt gathers
    y=V[:,1]; x=np.abs(V[:,0]); a=s.arm['L'][0]; pit=np.linalg.norm(V-np.array([1,1,1])*np.c_[np.sign(V[:,0])*a[0],np.full(len(V),a[1]-.07),np.full(len(V),a[2])],axis=1)
    ex=np.full((len(V),3),.02); ex[:,1]+=.035*gauss(y-s.waisty,.09)+.03*gauss(pit,.08); ex[:,0]+=.02; ex[:,2]+=.02
    lo=np.concatenate(loops(F_)); pin=np.zeros(len(V),bool); nk=[l for l in loops(F_) if V[l,1].mean()>s.shy]; pin[np.concatenate(nk)]=True
    X=drop(who,V,F_,ex,stiff=.10,steps=130,iters=10,skin=.005,pin=pin); print('drop',time.time()-t0); X=soften(X,F_,1)
    return finish(who,'tee',X,F_,lab,up={k:-np.abs(V[:,0]) for k in(2,3,4,5)},flat_from=V0_,target=9000,light=3000,fabric='jersey',meta=dict(slot='top'))
if __name__=='__main__': tee(sys.argv[1])
