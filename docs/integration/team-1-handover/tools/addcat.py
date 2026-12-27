# addcat.py <json list of strings>: puts them in catalog-en.json in its own order
import json,re,sys
p='public/lang/catalog-en.json'; L=open(p,encoding='utf-8',newline='').read().split("\n"); key=lambda x:x.encode('utf-16-be')
for x in json.load(open(sys.argv[1])):
    q=json.dumps(x,ensure_ascii=False)
    rows=[(k,json.loads(m[1])) for k,l in enumerate(L) for m in [re.match(r'^\s+("(?:[^"\\]|\\.)*"),?\r?$',l)] if m]
    if any(v==x for _,v in rows): print("there:",x[:50]); continue
    k=next(k for (k,v),(_,v0) in zip(rows[1:],rows) if key(v0)<key(x)<key(v)); L.insert(k,re.match(r'\s+',L[k])[0]+q+","+("\r" if L[k].endswith("\r") else "")); print("in:",x[:50])
json.loads("\n".join(L)); open(p,'w',encoding='utf-8',newline='').write("\n".join(L))
