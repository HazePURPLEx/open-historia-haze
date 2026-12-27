import sys
from PIL import Image
out,*f=sys.argv[1:]
w=800;ims=[]
for x in f:
    i=Image.open(f"/tmp/pl/shots/{x}.png").convert("RGB"); ims.append(i.resize((w,int(i.height*w/i.width))))
c=2; rows=[ims[k:k+c] for k in range(0,len(ims),c)]
H=sum(max(i.height for i in r) for r in rows); s=Image.new("RGB",(w*c,H)); y=0
for r in rows:
    for k,i in enumerate(r): s.paste(i,(k*w,y))
    y+=max(i.height for i in r)
s.save(f"/tmp/pl/shots/{out}.jpg",quality=82)
