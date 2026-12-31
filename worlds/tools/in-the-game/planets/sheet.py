import sys
from PIL import Image
out,cols,w=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]); ims=[Image.open(p).convert('RGB') for p in sys.argv[4:]]
h=round(w*ims[0].height/ims[0].width); rows=-(-len(ims)//cols); s=Image.new('RGB',(cols*w,rows*h))
for n,i in enumerate(ims): s.paste(i.resize((w,h)),((n%cols)*w,(n//cols)*h))
s.save(out,quality=88)
