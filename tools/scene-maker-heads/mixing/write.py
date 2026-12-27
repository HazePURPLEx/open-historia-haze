"""A head file (as head.py writes them) from corners, normals and pictures in the shared mesh; into the scratch copy of the repo only."""
import sys,re,numpy as np,cv2; sys.dont_write_bytecode=True
from marks import load,P,R
from pack import Pack
def write(key,name,meta,q,nor,uv,I,dark,C,S):
    k=Pack(); k.meta={**meta,'key':key}; f=lambda x,y,w=.25: round(float(q[(abs(q[:,0]-x)<w)&(abs(q[:,1]-y)<.12)][:,2].max()),3); at=meta['at']; cy=at['chin'][1]; my=at['lips'][1]; no=q[(abs(q[:,0])<.4)&(q[:,1]<-.3)&(q[:,1]>my)]
    k.meta['at']={**at,'lips':[0,my,f(0,my)],'chin':[0,cy,f(0,cy)],'nose':[round(float(v),3) for v in no[no[:,2].argmax()]],'forehead':[0,1.25,f(0,1.25)],'crown':[0,round(float(q[:,1].max()),3),0],'eye':[1,0,f(1,0)]}
    k.add('dark',dark.round().astype(np.uint8)); k.add('pos',q,'q16',4e-4); k.add('nor',np.round(nor*127).astype(np.int8)); k.add('uv',np.round(uv*65535).astype(np.uint16)); k.add('I',I,'tri'); k.save(P+key+'.head.bin')
    cv2.imwrite(P+key+'.head-c.webp',C,[cv2.IMWRITE_WEBP_QUALITY,90]); cv2.imwrite(P+key+'.head-n.webp',S,[cv2.IMWRITE_WEBP_QUALITY,90]); from lids import add; add(key)
    f=R+'src/SceneMaker/js/people/heads-list.js'; s=open(f).read()
    if f'"{key}"' not in s: s=s.replace('];','  { key: "%s", name: "%s", who: "her", picture: "hazel.head.webp", bald: true, does: ["face", "skin", "eyes"], not: ["age", "browThickness"] },\n];'%(key,name)); open(f,'w').write(s)
if __name__=='__main__':
    a,b=sys.argv[1:3]; A,B=load(a),load(b); w=np.load(f'w-{b}.npz'); write('mix-'+b,'wrapped',B['meta'],w['q'],w['nor'],A['uv'],A['I'],w['dark'],cv2.imread(f'w-{b}.c.png'),cv2.imread(f'w-{b}.n.png'))
