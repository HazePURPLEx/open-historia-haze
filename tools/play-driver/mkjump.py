import json,sys
W=sys.argv[6]+'/'
date,stop,title,desc,lines=sys.argv[1:6]
a=[x for x in json.load(open(W+'storage/actions.json')) if x.get('status')=='planned'];i=a[-1]['id']
json.dump({"events":[{"date":date,"title":title,"description":desc,"digest":title,"importance":"major","kind":"military","tags":["Military"],"places":["city: London, country: United Kingdom"],"impacts":{"actionIds":[i]}}],"stopDate":stop,"summary":title,"clearActions":True,"characterUpdates":lines.replace("ID",i)},open('/tmp/pl/jump.json','w'))
print(i)
