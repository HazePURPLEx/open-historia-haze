"""packs what stills.mjs took into app/js/page/stills"""
import cv2,numpy as np,glob,os,re,json
O='/home/claude/maker/app/js/page/stills/'; T='/tmp/stills/'; s=open(O+'cells.js').read(); C=json.loads(re.search(r'CELLS = (\{.*\});',s).group(1)); put=lambda n,i,q=84: cv2.imwrite(O+n+'.webp',i,[cv2.IMWRITE_WEBP_QUALITY,q])
for n,c in C.items():
    if not os.path.exists(f'{T}{n}.0.png'): continue
    A=np.zeros((-(-len(c)//6)*128,768,3),np.uint8)
    for i in range(len(c)): A[i//6*128:i//6*128+128,i%6*128:i%6*128+128]=cv2.resize(cv2.imread(f'{T}{n}.{i}.png'),(128,128),interpolation=cv2.INTER_AREA)
    put(n,A)
for f in glob.glob(T+'cast-*.png'): put(os.path.basename(f)[:-4],cv2.resize(cv2.imread(f),(224,280),interpolation=cv2.INTER_AREA))
for n in('talk','hug','dance','kiss'):
    if os.path.exists(T+n+'.png'): put(n,cv2.resize(cv2.imread(T+n+'.png'),(400,500),interpolation=cv2.INTER_AREA))
