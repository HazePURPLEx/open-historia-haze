"""Photographs what spec.py has a name for: python3 shot.py <out.png> <columns> <cell width> <cell height> her.bikini:fsb her.robe:q:sit her.swimsuit:f::heavy ...
after the name: the sides (f front, s side, b back, q and r three-quarter), then a pose (stand, sit, seat, armsup ...), then a build of spec.py's SH. PLAYWRIGHT: where playwright is. OVER: a folder of garments to try."""
import json,sys,subprocess,os,tempfile
out,cols,cw,ch,*a=sys.argv[1:]; H=os.path.dirname(os.path.abspath(__file__)); C=os.path.dirname(H); D=tempfile.mkdtemp()+'/'; subprocess.run(['python3',H+'/spec.py',D+'s.json']+a,check=True); S=json.load(open(D+'s.json')); files=[]
for i in range(0,len(S),6):   # (six at a time: a browser that has drawn many grows large)
    json.dump(S[i:i+6],open(D+'p.json','w')); k=D+'k.json'; os.path.exists(k) and os.remove(k); r=subprocess.run(['node',C+'/look.mjs',C+'/../..',D+'p.json','x',cw,ch],env=dict(os.environ,KEEP=k),capture_output=True,text=True); print(r.stdout[:600],end='')
    if not os.path.exists(k): sys.exit(r.stderr[-1500:])
    files+=json.load(open(k))
json.dump(dict(files=files,say=[s['say'] for s in S],cols=int(cols),out=os.path.abspath(out)),open(D+'sheet.json','w')); subprocess.run(['python3',C+'/sheet.py',D+'sheet.json'])
