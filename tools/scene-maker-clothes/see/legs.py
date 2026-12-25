import json,spec,sys
o=[]
for a in sys.argv[2:]:
    g,b=a.split(':')
    for v in('low','lowside','lowback'): o.append(spec.cell(g,b,v))
json.dump(o,open(sys.argv[1],'w'))
