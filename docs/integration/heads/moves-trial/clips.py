import json,struct,sys,numpy as np
b=open(sys.argv[1],'rb').read(); n=struct.unpack('<I',b[12:16])[0]; j=json.loads(b[20:20+n]); B=b[28+n:]; N=j['nodes']
def acc(i):
    a=j['accessors'][i]; v=j['bufferViews'][a['bufferView']]; k={'SCALAR':1,'VEC3':3,'VEC4':4,'MAT4':16}[a['type']]
    return np.frombuffer(B,'<f4',a['count']*k,v.get('byteOffset',0)+a.get('byteOffset',0)).reshape(-1,k)
par=[-1]*len(N)
for i,x in enumerate(N):
    for c in x.get('children',[]): par[c]=i
s=j['skins'][0]; ibm=acc(s['inverseBindMatrices'])
o={"nodes":[{"name":x.get('name',str(i)).replace('mixamorig:',''),"p":par[i],"t":x.get('translation',[0,0,0]),"r":x.get('rotation',[0,0,0,1]),"s":x.get('scale',[1,1,1]),"m":x.get('matrix')} for i,x in enumerate(N)],"bind":{N[k]['name'].replace('mixamorig:',''):ibm[i].astype(float).round(7).tolist() for i,k in enumerate(s['joints'])},"clips":{}}
for a in j['animations']:
    if 'alk' not in a['name'] or a['name']=='Walking': continue
    o["clips"][a['name']]=[{"n":c['target']['node'],"path":c['target']['path'],"t":acc(a['samplers'][c['sampler']]['input']).ravel().round(5).tolist(),"v":acc(a['samplers'][c['sampler']]['output']).ravel().astype(float).round(6).tolist()} for c in a['channels'] if c['target']['path']!='scale']
json.dump(o,open('lab/clips.json','w')); print(list(o["clips"]),[ (x['name'],x['p'],x['t'],x['r'],x['s']) for x in o['nodes'] if x['p']<0 or x['name'] in('Hips','Armature')])
