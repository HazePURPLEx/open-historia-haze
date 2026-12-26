import numpy as np, json
from scipy.spatial import cKDTree
from PIL import Image
m=np.load("/tmp/meshy/m.npz"); w=np.load("weld.npz"); P,I,N,U=m["P"],m["I"],m["N"],m["U"]; Q,NN,key,l=w["Q"],w["NN"],w["key"],w["l"]
t=cKDTree(Q); cand=np.where((Q[:,1]<1.545)&(Q[:,1]>1.40)&(np.abs(Q[:,0])>.040)&(Q[:,2]>-.012))[0]; thin=np.zeros(len(Q),bool)
for i in cand:
    k=np.array(t.query_ball_point(Q[i],.010)); d=Q[k]-Q[i]; opp=(NN[k]@NN[i]<-.35)&((d@NN[i])<-.0008); thin[i]=opp.any()
thin|=l==np.argsort(-np.bincount(l))[1]
E3=w["J"]
for _ in range(3): 
    a=thin[E3].sum(1)>=2; nb=np.zeros(len(Q),bool); nb[E3[a].ravel()]=True; q=nb&(Q[:,1]<1.54)&(np.abs(Q[:,0])>.045)&(Q[:,2]>-.012); 
    # only what sticks out of the cheek
    thin|=q&False
print("thin",thin.sum()); T=thin[key]; keep=(P[I][:,:,1].max(1)>1.395)&~(T[I].sum(1)>=2)&~((np.abs(P[I][:,:,0]).max(1)>.13)); J=I[keep]
sh=(P[J][:,:,1].max(1)<1.408)&(np.abs(P[J][:,:,0]).max(1)>.062); J=J[~sh]
u=np.unique(J); r=np.full(len(P),-1); r[u]=np.arange(len(u)); 
np.r_[P[u].ravel(),N[u].ravel(),U[u].ravel()].astype("<f4").tofile("lab/head.f32"); r[J].astype("<u4").tofile("lab/head.u32"); json.dump({"v":len(u),"t":len(J)},open("lab/head.json","w")); print(len(u),len(J))
for i,n in((0,"n"),(1,"c"),(2,"r")): Image.open(f"/tmp/meshy/t{i}").convert("RGB").resize((4096 if i==1 else 2048,)*2,Image.LANCZOS).save(f"lab/{n}.webp",quality=92)
col=w["col"]; s=(Q[:,1]>1.405)&(Q[:,1]<1.435)&(np.abs(Q[:,0])<.03)&(Q[:,2]>-.02); print("neck colour",col[s].mean(0))
