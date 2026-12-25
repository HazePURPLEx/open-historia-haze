import json,sys,os
from PIL import Image,ImageDraw,ImageFont
d=json.load(open(sys.argv[1])); im=[Image.open(f).convert("RGB") for f in d["files"]]; w,h=im[0].size; c=min(d["cols"],len(im)); r=-(-len(im)//c); cap=26 if any(d["say"]) else 0
s=Image.new("RGB",(w*c,(h+cap)*r),"#111"); g=ImageDraw.Draw(s); f=ImageFont.load_default(18)
for i,x in enumerate(im): s.paste(x,((i%c)*w,(i//c)*(h+cap))); g.text(((i%c)*w+6,(i//c)*(h+cap)+h+3),d["say"][i],fill="#eee",font=f)
if s.width>int(os.environ.get("MAXW","2000")): s=s.resize((int(os.environ.get("MAXW","2000")),int(s.height*int(os.environ.get("MAXW","2000"))/s.width)),Image.LANCZOS)
s.save(d["out"]); [os.remove(f) for f in d["files"]]; os.remove(sys.argv[1]); print(d["out"],s.size)
