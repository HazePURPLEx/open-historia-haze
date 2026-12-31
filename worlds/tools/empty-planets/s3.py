import sys,glob
from PIL import Image
d=sys.argv[1]; fs=sorted(glob.glob(d+'/*.jpg'))
for n in range(0,len(fs),3):
    s=Image.new('RGB',(1920,360*len(fs[n:n+3])))
    for i,f in enumerate(fs[n:n+3]):
        im=Image.open(f)
        for k in range(3): s.paste(im.crop(((k%2)*960,(k//2)*540,(k%2)*960+960,(k//2)*540+540)).resize((640,360)),(k*640,i*360))
    s.save(f'{d}/s{n//3}.png'); print(fs[n:n+3])
