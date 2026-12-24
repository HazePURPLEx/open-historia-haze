"""new body with garments, no browser: python3 quick.py her.bra+her.tee [yaw,yaw..]"""
import sys; from look import *; import garment as G; from garment import body_low
def ms_of(who,keys,hide=True):
    B,T3=body_low(who); Q=G.skin_faces(who)[1]; hid=np.zeros(len(Q),bool); ms=[]
    for k in keys:
        g=load(OUT+f'{who}.{k}.bin'); 
        if hide and 'cover' in g: c=np.unpackbits(g['cover'],bitorder='little')[:len(Q)]; hid|=c>0
        tr=g['V'][:,0][g['I']]; N2=normals(g['pos'],tr); v=g['V'][:,0]; ms.append(dict(V=g['pos'][v],N=N2[v],F=g['I'],uv=g['uv']/32767,col=np.tile(COL[g['meta']['slot']],(len(v),1)),map=quad(OUT+g['meta']['map'])))
    head=T3 if 0 else None; Nn=normals(B,T3); t=tris(Q[~hid]); r=raw_head(who); return [dict(V=B,N=Nn,F=np.concatenate([t,r]),col=[.75,.52,.4])]+ms
def raw_head(who):
    d=np.load(CN+f'skin_{who}.npz'); A={tuple(sorted(q)) for q in d['Qall'].tolist()}; T=d['T']; n=len(T)//2; q=np.c_[T[:n],T[n:][:,2]]; k=np.array([tuple(sorted(x)) not in A for x in q.tolist()])&(d['V'][q].mean(1)[:,1]>1.3); return tris(q[k])
if __name__=='__main__':
    for a in sys.argv[1:]:
        ks=a.split('+'); who=ks[0].split('.')[0]; ms=ms_of(who,[k.split('.')[1] for k in ks]); im=[]
        for y in(0,40,90,180): q=np.radians(y); im.append(view(ms,[4.2*np.sin(q),1.1,4.2*np.cos(q)],[0,.92,0],W=380,H=720,fov=26))
        cv2.imwrite('out/q-'+a.replace('+','_')+'.png',np.concatenate(im,1))
