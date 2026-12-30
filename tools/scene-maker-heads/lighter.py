"""A head made on the shared mesh (blend/, made/) has its triangles and its places on the picture in common with all the others: python3 lighter.py [key …]  (no key: every head; many.py does it for all)
They are more than half of its .head.bin, and shared.her.bin and shared.him.bin have them already. So they are left out here, and the head says in `mesh` where they are; people/data.js and `unpack` put them back. Nothing else in the file is touched, and a head on a mesh of its own stays as it is."""
import sys,os,glob,json,gzip,struct; HERE=os.path.dirname(os.path.abspath(__file__)); sys.path[:0]=[HERE]; from lids import unpack,OUT
COMMON=('uv','I'); kept={}
def parts(path):
    h,_,raw=unpack(path); return h,{e['n']:raw[e['o']:e['o']+e['len']] for e in h['arrays']}
def lighter(key):
    """How many bytes the file has less now."""
    f=OUT+key+'.head.bin'; h,P=parts(f); name='shared.'+h['meta'].get('who','her' if key.startswith('woman') else 'him')
    if not all(k in P for k in COMMON): return 0
    if name not in kept: kept[name]=parts(OUT+name+'.bin')[1]
    if any(P[k]!=kept[name][k] for k in COMMON): return 0
    was=os.path.getsize(f); h['meta']['mesh']=name; L=[]; body=b''
    for e in h['arrays']:
        if e['n'] in COMMON: continue
        body+=b'\0'*(-len(body)%4); L.append({**e,'o':len(body)}); body+=P[e['n']]
    j=json.dumps(dict(meta=h['meta'],arrays=L),separators=(',',':')).encode(); j+=b' '*(-(len(j)+4)%4); open(f,'wb').write(gzip.compress(struct.pack('<I',len(j))+j+body,9,mtime=0)); return was-os.path.getsize(f)
def all_(keys=None):
    n=[(k,lighter(k)) for k in keys or sorted(os.path.basename(f)[:-9] for f in glob.glob(OUT+'*.head.bin'))]; n=[v for v in n if v[1]]; print(len(n),'heads lighter by',sum(v for _,v in n)//1000,'KB'); return n
if __name__=='__main__': all_(sys.argv[1:])
