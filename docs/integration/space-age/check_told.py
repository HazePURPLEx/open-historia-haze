import re,os
t=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'told.txt')).read()
for h,b in re.findall(r'^--- (.*?) ---\n(.*?)(?=^--- |\Z)',t,re.S|re.M): print(f"{len(b.strip()):6,}  {h}")
