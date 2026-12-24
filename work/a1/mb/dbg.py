import sys; from register import *; import cv2; from soft import view
who=sys.argv[1]; d=np.load(HERE+f'reg_{who}.npz'); Vm,X=d['Vm'],d['X0']; F,_=skin_faces(who); BF=ML.F[ML.gfaces('body')]; o=[]
eH=[(lambda v:(X[v].min(0)+X[v].max(0))/2)(np.unique(ML.F[ML.gfaces(g)])) for g in('helper-l-eye','helper-r-eye')]
for V,Q,e,l in((Vm,F,mb_eyes(who,Vm),mb_lips(who)),(X,BF,eH,mh_lips())):
    k=face_marks(V,Q,e,l); c=(V[k['nose']]+V[k['chin']])/2; Wp=900; s=Wp/.13; im=np.full((Wp,Wp*2,3),255,np.uint8); T=tri(Q); N=vn(V,T)
    for q in Q:
        p=V[q]; 
        if N[q,2].mean()<-.2 or p[:,2].min()<c[2]-.09: continue
        a=np.stack([(p[:,0]-c[0])*s+Wp/2,Wp/2-(p[:,1]-c[1])*s],1).astype(int); cv2.polylines(im,[a.reshape(-1,1,2)],True,(170,170,170),1)
        if np.abs(p[:,0]).max()<.012: a=np.stack([(p[:,2]-c[2])*s+Wp*1.75,Wp/2-(p[:,1]-c[1])*s],1).astype(int); cv2.polylines(im,[a.reshape(-1,1,2)],True,(170,170,170),1)
    for i in l: p=V[i]; cv2.circle(im,(int((p[0]-c[0])*s+Wp/2),int(Wp/2-(p[1]-c[1])*s)),2,(0,160,255),-1)
    for n,i in k.items():
        p=V[i]; a=(int((p[0]-c[0])*s+Wp/2),int(Wp/2-(p[1]-c[1])*s)); cv2.circle(im,a,5,(0,0,255),-1); cv2.putText(im,n,(a[0]+5,a[1]-4),0,.45,(255,0,0),1); b=(int((p[2]-c[2])*s+Wp*1.75),a[1]); cv2.circle(im,b,5,(0,0,255),-1)
    o.append(im)
cv2.imwrite('/tmp/dbg.png',np.concatenate(o,0))
