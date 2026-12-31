import sys
from PIL import Image,ImageDraw,ImageFont
out,*rows=sys.argv[1:]; F=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',26); s=Image.new('RGB',(1930,550*((len(rows)+1)//2)-10)); d=ImageDraw.Draw(s)
for i,r in enumerate(rows):
    f,name,v=r.split('|'); im=Image.open(f); k=int(v); p=im.crop(((k%2)*960,(k//2)*540,(k%2)*960+960,(k//2)*540+540)); x,y=(i%2)*970,(i//2)*550; s.paste(p,(x,y)); d.text((x+18,y+500),name,font=F,fill='white',stroke_width=3,stroke_fill='black')
s.save(out,quality=92)
