from persons import *
import json
W=weights(); DOM=W.argmax(1); BV=BODYV
def measure(V,cloth):
    rest={b:bone_ht(V,b) for b in BONES}; radii={}; girth={}
    tors=np.isin(DOM[BV],[BONES.index(b) for b in BONES[:7]+['upperleg01.L','upperleg01.R','clavicle.L','clavicle.R','shoulder01.L','shoulder01.R']])
    P=V[BV]
    for i,b in enumerate(BONES):
        a,c=rest[b]; ax=c-a; L=np.linalg.norm(ax); ax=ax/L
        Q=P[DOM[BV]==i]
        if len(Q)<4: radii[b]=.06; continue
        t=(Q-a)@ax; m=(t>-.2*L)&(t<1.2*L); 
        if m.sum()>=6: Q=Q[m]; t=t[m]
        r=np.linalg.norm(Q-a-np.outer(t,ax),axis=1); radii[b]=float(np.median(r))
    for b in ['root','spine05','spine04','spine03','spine02','spine01','neck02','head','upperleg01.L','upperleg01.R']:
        a,c=rest[b]; y0,y1=sorted((a[1],c[1])); m=(a+c)/2
        if b=='root': y0,y1=a[1]-.05,a[1]+.03; m=a.copy(); m[2]=(a[2]+c[2])/2
        y0,y1=min(y0,m[1]-.015),max(y1,m[1]+.015)
        if b.startswith('upperleg'): S=P[(DOM[BV]==BONES.index(b))|(DOM[BV]==BONES.index(b.replace('01','02')))]
        elif b in('neck02',): S=P[np.isin(DOM[BV],[BONES.index(x) for x in('neck01','neck02','neck03')])]
        elif b=='head': S=P[DOM[BV]==BONES.index('head')]
        else: S=P[tors]
        S=S[(S[:,1]>=y0-.005)&(S[:,1]<=y1+.005)]
        if b!='head' and not b.startswith('upper'): S=S[np.abs(S[:,0])<.26]
        w=np.abs(S[:,0]-m[0])<(.06 if b not in('neck02',) else .03)
        side=(S[:,0]-m[0])*(-1 if b.endswith('.R') else 1)
        girth[b]=[float(S[w,2].max()-m[2]),float(m[2]-S[w,2].min()),float(side.max())]
    n=girth['neck02']; n[0]=max(n[0],n[2]*.95)
    for b in radii: radii[b]=round(radii[b]+cloth(b),4)
    for b in girth: girth[b]=[round(x+cloth(b),4) for x in girth[b]]
    return rest,radii,girth
def cloth(b):
    if b.startswith(('upperleg','lowerleg','root')): return .010
    if b.startswith(('spine','clavicle','shoulder','upperarm','lowerarm')): return .009
    if b.startswith(('foot','toe')): return .008
    return 0.
def points(V,h):
    from facepts import find
    p=find(V); return {k:(p[k]-h) for k in('lips','chin','forehead','nose','crown')},{k:(p[k]-h) for k in('left','right')}
if __name__=='__main__':
    out={'about':'Metres, Y up, facing +Z. At rest every bone has the identity rotation (axes along the world) and sits at rest[bone].head minus its parent\'s head.',
         'bones':BONES,'parents':{b:parent(b) for b in BONES}}
    for who in('him','her'):
        V=default_body(who); rest,radii,girth=measure(V,cloth); m,e=points(V,rest['head'][0]); r=lambda x:[round(float(y),4) for y in x]
        out[who]={'height':round(stature(V),3),'rest':{b:{'head':r(a),'tail':r(c)} for b,(a,c) in rest.items()},'radii':radii,'girth':girth,'mouth':{k:r(v) for k,v in m.items()},'eyes':{k:r(v) for k,v in e.items()}}
        print(who,out[who]['height'],{k:v for k,v in radii.items() if 'finger' not in k and '.R' not in k},girth,out[who]['mouth'],out[who]['eyes'])
    json.dump(out,open('/home/claude/maker/app/assets/skeleton.json','w'))
