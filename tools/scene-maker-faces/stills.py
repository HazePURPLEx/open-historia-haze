"""The little pictures on the page: the faces to start from, and the three women made for him. python3 stills.py specs | cut"""
import json,sys,cv2,numpy as np,subprocess; from specs import H,M
O='/home/claude/w/faces/src/SceneMaker/js/page/stills/'; AT=dict(her=[[0,1.548,.04],.47],him=[[0,1.68,.04],.50]); L='/home/claude/w/look/look.mjs'; G='/home/claude/w/faces'
def cells(png,n,cols):
    i=cv2.imread(png); rows=-(-n//cols); h=i.shape[0]/rows; w=i.shape[1]/cols; return [i[int(r*h):int(r*h+w*A),int(c*w):int((c+1)*w)] for r,c in(divmod(k,cols) for k in range(n)) for A in[ratio]]
def take(spec,out,w,h,cols): json.dump(spec,open('specs/still.json','w')); subprocess.run(['node',L,G,'specs/still.json',out,str(w),str(h),str(cols)],check=True)
for who in('her','him'):
    if who not in sys.argv: continue
    K=H if who=='her' else M; ratio=1; take([dict(who=who,place='studio',at=[*AT[who],14,2],look=dict(face=k,hair='bun' if who=='her' else 'buzz',hairColour='espresso',skin='fair' if who=='her' else 'light',eyes='hazel',makeup=.3 if who=='her' else 0,beard=0)) for k in K],f'out/still-{who}.png',256,256,4)
    c=cells(f'out/still-{who}.png',len(K),4); A=np.zeros((-(-len(K)//4)*160,640,3),np.uint8)
    for i,x in enumerate(c): A[i//4*160:i//4*160+160,i%4*160:i%4*160+160]=cv2.resize(x,(160,160),interpolation=cv2.INTER_AREA)
    cv2.imwrite(O+f'faces-{who}.webp',A,[cv2.IMWRITE_WEBP_QUALITY,84])
if 'cast' in sys.argv:
    t=open('/home/claude/w/faces/src/SceneMaker/js/page/cast.js').read(); R=[json.loads(l.strip().rstrip(',')) for l in t.split('\n') if l.strip().startswith('{')]; ratio=1.25; S=[]
    for r in R: h=r['shape']['height']; S.append(dict(who='her',at=[[0,1.500/167*h-(h-167)*.0004,.04],.72,16,2],shape=r['shape'],look=r['look']))
    take(S,'out/still-cast.png',224,280,3)
    for r,x in zip(R,cells('out/still-cast.png',3,3)): cv2.imwrite(O+f"cast-{r['key']}.webp",cv2.resize(x,(224,280),interpolation=cv2.INTER_AREA),[cv2.IMWRITE_WEBP_QUALITY,84])
