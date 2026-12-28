from PIL import Image,ImageDraw,ImageFont
import glob
O='/tmp/al/out/'; H=560; G=8; B=690; S=996; W=B+S+G; T=46
F=[f for f in glob.glob('/usr/share/fonts/**/*.ttf',recursive=True) if 'Sans' in f and ('Bold.' in f or 'Regular' in f)]
big=ImageFont.truetype(next((f for f in F if 'Bold' in f),F[0]),24); small=ImageFont.truetype(next((f for f in F if 'Regular' in f),next(iter(F))),20)
R=[('ouranth','The Ouranth','asleep; no windows, no engines; the shell round their dead star was never finished'),('hurn','The Hurn','five warlord houses; every ship carries its shield in front and trophies on its sides'),('liss','The Liss','the union; gardens under glass, sails of thin film'),('thrum','The Thrum','the hive; ships are grown, their world is eaten hollow'),('ordin','The Ordin','the machines; here a diplomat, its ship an open door with the light on')]
def fit(i,w,h,cx=.5,cy=.5):
    s=max(w/i.width,h/i.height); i=i.resize((round(i.width*s),round(i.height*s)),Image.LANCZOS); x=round((i.width-w)*cx); y=round((i.height-h)*cy); return i.crop((x,y,x+w,y+h))
im=Image.new('RGB',(W,(H+T)*5),(14,16,19)); d=ImageDraw.Draw(im)
for n,(k,name,say) in enumerate(R):
    y=n*(H+T); d.text((14,y+9),name,font=big,fill=(235,232,224)); d.text((14+d.textlength(name,font=big)+18,y+12),say,font=small,fill=(170,172,172))
    b=Image.open(O+('liss8-0' if k=='liss' else k)+'.jpg')
    if k=='liss': b=b.crop((300,110,1640,1080))
    im.paste(fit(b,B,H,cy=.35),(0,y+T)); im.paste(fit(Image.open(O+k+'-space.jpg'),S,H),(B+G,y+T))
im.save(O+'sheet.jpg',quality=90); print(im.size)
