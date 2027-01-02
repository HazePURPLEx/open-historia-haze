/*! Open Historia — made worlds: what the portal and the works of the Liss are drawn with in the flight and on the map © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The same patterns as portal/look.js, in a program that needs no lamps of the scene: lit by the suns of its world, by what the ground sends up and by its own lamps, with its own shadow. Lengths are mil (1000: from the middle of the world to its
// ground); `whole` brings them straight to the picture, so that the flight and the flat map (onMap.js) draw the very same things. A shell that opens has four poses in its points, and the graphics card finds what lies between.
import { BufferAttribute, BufferGeometry, CustomBlending, DoubleSide, DynamicDrawUsage, GLSL3, Group, InstancedBufferAttribute, InstancedBufferGeometry, Matrix4, Mesh, OneFactor, OneMinusSrcAlphaFactor, RawShaderMaterial, Vector3 } from "three";

export const HEAD = `precision highp float;precision highp int;
const float BALL=1000.;
vec3 tone(vec3 c){c=max(c,0.)*.8;c=c*(2.51*c+.03)/(c*(2.43*c+.59)+.14);c=clamp(c,0.,1.);return mix(c*12.92,1.055*pow(c,vec3(1./2.4))-.055,step(.0031308,c));}`;
export const AIR = `float past(vec3 at){float a=dot(at,sun);return a>0.?1.:smoothstep(BALL*.985,BALL*1.045,length(at-sun*a));}
float seenPast(vec3 at){vec3 d=at-eye;float l=length(d);d/=l;float t=-dot(eye,d);if(t<=0.||t>=l)return 1.;float by=length(eye+d*t);return smoothstep(BALL-.6*l*point,BALL+.6*l*point,by);}`;
/** How much of the suns the place itself lets through (inPlace.js shade). */
export const OWN = `float own_(vec3 at,vec3 n){if(shaded<.5)return 1.;vec3 p=(into*vec4(at+n*shaded*.0022,1.)).xyz;vec2 e=abs(p.xy-.5);if(max(e.x,e.y)>.495||p.z>1.)return 1.;vec2 t=vec2(1.1/2048.);return (texture(shade,p)+texture(shade,p+vec3(t.x,t.y*.4,0.))+texture(shade,p+vec3(-t.x*.4,t.y,0.))+texture(shade,p+vec3(-t.x,-t.y*.4,0.))+texture(shade,p+vec3(t.x*.4,-t.y,0.)))*.2;}`;
const VERTEX = `${HEAD}
in vec3 position,normal,tint;in vec4 what,row0,row1,row2;
#ifdef OPENS
in vec3 pose1,pose2,pose3,normal3;uniform float fold;
#endif
uniform mat4 whole;uniform float km;out vec3 vAt,vN,vTint;out vec4 vWhat;flat out float vWide;
void main(){vec3 p=position,m=normal;
#ifdef OPENS
float u=fold*3.;p=position*(-(u-1.)*(u-2.)*(u-3.)/6.)+pose1*(u*(u-2.)*(u-3.)*.5)+pose2*(-u*(u-1.)*(u-3.)*.5)+pose3*(u*(u-1.)*(u-2.)/6.);m=normalize(mix(normal,normal3,fold));
#endif
vec4 q=vec4(p,1.);vAt=vec3(dot(row0,q),dot(row1,q),dot(row2,q));vN=vec3(dot(row0.xyz,m),dot(row1.xyz,m),dot(row2.xyz,m));vTint=tint;vWhat=what;vWide=length(row0.xyz)*km;vWhat.yz+=vec2(row0.w*7.919,row1.w*6.101)*step(2.5,what.x)*step(what.x,4.5);gl_Position=whole*vec4(vAt,1.);}`;
const FRAGMENT = `${HEAD}precision highp sampler2DShadow;
in vec3 vAt,vN,vTint;in vec4 vWhat;flat in float vWide;out vec4 done;uniform vec3 eye,sun,ground;uniform float point,seconds,awake,km,shaded;uniform highp sampler2DShadow shade;uniform mat4 into;
${AIR}
float mfLines(float x,float w,float p){p=max(p,1e-4);float a=x+w-.5*p,b=a+p;return clamp(((floor(b)-floor(a))*2.*w+min(fract(b),2.*w)-min(fract(a),2.*w))/p,0.,1.);}float lot(vec2 p){p=fract(p*vec2(.1031,.1130));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x*7.13);}
${OWN}
void main(){
  float past_=seenPast(vAt);if(past_<.01)discard;vec3 at=vAt,to=normalize(eye-at),n=normalize(vN);if(dot(n,to)<0.)n=-n;
  int k=int(floor(vWhat.x+.5));vec2 q=vWhat.yz*vWide,p=vec2(length(vec2(dFdx(q.x),dFdy(q.x))),length(vec2(dFdx(q.y),dFdy(q.y))));vec3 c=vTint,own=vec3(0.);float edge=1.-abs(dot(to,n)),rough=.5,metal=0.,high=0.;
  float world=past(at),up=dot(normalize(at),sun),day=smoothstep(-.3,.5,up);
  vec2 big=q/vec2(120.,84.);big.x+=.5*mod(floor(big.y),2.);vec2 small=q/vec2(24.,14.);float n1=smoothstep(.55,.12,max(p.x/120.,p.y/84.)),n2=smoothstep(.55,.12,max(p.x/24.,p.y/14.)),seam=max(mfLines(big.x,.007,p.x/120.),mfLines(big.y,.010,p.y/84.)),seam2=max(mfLines(small.x,.012,p.x/24.),mfLines(small.y,.02,p.y/14.)),own1=lot(floor(big)),own2=lot(floor(small)+7.);
  float plates=(1.+.13*(own1-.5)*n1+.10*(own2-.5)*n2)*(1.-.26*seam*n1)*(1.-.12*seam2*n2);high=-1.6*seam*n1-.45*seam2*n2+.5*own1*n1;
  if(k==0){c*=plates;rough=.42+.18*own1*n1;c*=vec3(1.)+.07*cos(6.2832*(edge*1.1+vec3(0.,.33,.67)));}
  else if(k==1){metal=1.;rough=.27;c*=.96+.04*plates;high=0.;}
  else if(k==2){own=vTint*mix(1.,2.0,awake)*1.5+vec3(1.)*awake*.6;c=vec3(0.);rough=1.;}
  else if(k==3||k==4){vec2 w=q/vec2(7.,9.),pw=p/vec2(7.,9.);float belt=k==4?1.:smoothstep(.30,.42,lot(vec2(floor(q.y/63.),3.)))*mfLines(q.y/63.+.5,.36,p.y/63.),zone=step(.22,lot(floor(q/vec2(210.,63.))+3.)),fine=smoothstep(.9,.3,max(pw.x,pw.y)),pane=mfLines(w.x+.5,.36,pw.x)*mfLines(w.y+.5,k==4?.40:.28,pw.y),id=lot(floor(w)),on=step(k==4?.66:.52,id)*(.5+id),group=lot(floor(q/vec2(56.,63.))+11.);vec3 hue=mix(vec3(1.,.66,.34),vec3(.62,.94,1.),step(.86,fract(id*17.3)));
    float open=mix(.55,1.,fine)*(k==4?1.:belt*zone);c=mix(vTint*plates,vec3(.035,.085,.10),clamp(pane*open*.9,0.,1.));own=hue*pane*open*mix(.20+.55*group*group,on,fine)*(k==4?.62:1.);rough=mix(.46,.16,pane*open);if(k==4)c=mix(c,vec3(.03,.10,.12),.4);}
  else if(k==5){own=vTint*2.2;c=vec3(0.);rough=1.;}
  else if(k==6){vec2 g=q/9.;float t=lot(floor(g)),fine=smoothstep(.7,.2,max(p.x,p.y)/9.);c=mix(vTint*vec3(.40,.27,.26),mix(vec3(.05,.11,.035),vec3(.20,.24,.07),t),.75*fine);c=mix(c,vec3(.05,.12,.12),.12);rough=.34;own=vec3(1.,.78,.44)*step(.93,t)*fine*.9+vec3(.05,.12,.05)*.4;}
  else if(k==7){float grow=q.y/(210.*vWide)+.35*sin(q.y*.0021),ring=mfLines(grow,.03,p.y/(210.*vWide));c*=mix(1.,plates,.55)*(1.-.20*ring)*(1.+.10*(lot(vec2(floor(grow+.5),3.))-.5));rough=.36;high=-.5*seam*n1*n1;float bead=mfLines(q.x/24.,.07,p.x/24.)*mfLines(grow*4.,.020,p.y/(52.*vWide));own+=vec3(1.,.72,.42)*bead;c*=vec3(1.)+.10*cos(6.2832*(edge+q.y*.00016+vec3(0.,.33,.67)));own+=vec3(1.,.62,.30)*vWhat.w*mix(.40,1.1,awake)*(.80+.20*plates);}
  else if(k==9){/* Clear glass over a town: a sheen, and warm light from below by night. */ float f=pow(edge,3.);vec3 r=reflect(-to,n);vec3 o=vec3(.07,.11,.12)*(.1+day)*(.15+f)+vec3(1.27,1.24,1.17)*world*pow(max(dot(r,sun),0.),300.)*4.+vec3(1.,.66,.34)*.05*(1.-day);done=vec4(tone(o)*past_,(.05+.4*f)*past_);return;}
  else{float facet=.35+.65*pow(1.-edge,2.);own=(vec3(.16,.80,.90)*mix(.5,3.,awake)+vec3(1.)*awake*1.5*pow(1.-edge,3.))*facet;c=vec3(.10,.42,.46);rough=.08;high=0.;}
  {/* The seams as grooves. */ vec3 dx=dFdx(at),dy=dFdy(at);vec2 h=vec2(dFdx(high),dFdy(high))*(.001/km);h=clamp(h,-vec2(length(dx),length(dy))*.9,vec2(length(dx),length(dy))*.9);vec3 a=cross(dy,n),b=cross(n,dx);float det=dot(dx,a);if(abs(det)>1e-12)n=normalize(abs(det)*n-sign(det)*(h.x*a+h.y*b));}
  float direct=max(dot(n,sun),0.),sh=world*(direct>0.?own_(at,n):1.),nv=clamp(dot(n,to),.03,1.),s=BALL/length(at),low=.5-.5*dot(n,normalize(at));vec3 F0=mix(vec3(.045),c,metal),r=reflect(-to,n),h=normalize(sun+to);float a2=rough*rough;a2*=a2;float nh=max(dot(n,h),0.),d=nh*nh*(a2-1.)+1.,D=a2/(3.14159*d*d)*.25/mix(max(direct*nv,.02),1.,rough);vec3 F=F0+(max(vec3(1.-rough),F0)-F0)*pow(1.-nv,5.),lamp=vec3(1.34,1.27,1.14)*sh,body=c*(1.-metal);
  vec3 o=body*(lamp*direct+ground*day*s*s*low*2.2+vec3(.060,.062,.066)*(.35+.65*world)+vec3(.085,.070,.050)*max(0.,dot(n,to))*world);
  if(k==7||k==3){float through=max(0.,-dot(normalize(vN)*sign(dot(normalize(vN),to)),sun));o+=c*c*vec3(1.,.74,.46)*through*world*(k==7?.24:0.);}
  float c_=sqrt(max(0.,1.-s*s)),on_=smoothstep(c_-.05-rough*.4,c_+.05+rough*.4,-dot(r,normalize(at)));vec3 sees=mix(vec3(.012,.015,.022)+vec3(.10,.085,.06)*(.3+.7*world)*(1.-abs(r.y)),ground*1.4*day,on_);o+=sees*F+lamp*F*min(D,14.);
  if(metal>.5){float s1=max(dot(r,sun),0.);o+=c*((vec3(1.9,1.75,1.5)*pow(s1,9.)+vec3(.62,.58,.50)*s1*s1)*mix(.22,1.,sh)*world+vec3(.10,.095,.085)*(.35+.65*world));}
  done=vec4(tone(o+own*mix(1.15,.62,world*day))*past_,past_);
}`;
const DARK = "precision highp float;in vec4 vWhat;out vec4 done;void main(){if(vWhat.x>8.5)discard;done=vec4(1.);}";

/** All they are drawn with. `km`: how many kilometres a mil is; `ground`: what colour the ground of the world sends up. */
export const createPaint = ({ km, ground }) => {
  const all = { whole: { value: new Matrix4() }, eye: { value: new Vector3() }, sun: { value: new Vector3(1, 0, 0) }, ground: { value: new Vector3(...ground) }, point: { value: 0.001 }, seconds: { value: 0 }, awake: { value: 0 }, fold: { value: 0 }, km: { value: km }, shade: { value: null }, into: { value: new Matrix4() }, shaded: { value: 0 } }, dim = { whole: { value: new Matrix4() }, km: all.km, fold: all.fold };
  const of = (uniforms, fragmentShader, more = {}) => [false, true].map((opens) => new RawShaderMaterial({ glslVersion: GLSL3, uniforms, vertexShader: VERTEX, fragmentShader, side: DoubleSide, defines: opens ? { OPENS: 1 } : {}, ...more })), [solid, opening] = of(all, FRAGMENT), [dark, darkOpening] = of(dim, DARK, { colorWrite: false }), [glass] = of(all, FRAGMENT, { transparent: true, depthWrite: false, blending: CustomBlending, blendSrc: OneFactor, blendDst: OneMinusSrcAlphaFactor });
  return { all, dim, solid, opening, dark, darkOpening, glass, dispose: () => { for (const one of [solid, opening, dark, darkOpening, glass]) one.dispose(); } };
};

/** Shapes that open: `at(k)` gives the shape at 0, 1/3, 2/3 and 1. */
export const opens = (at) => { const all = [0, 1 / 3, 2 / 3, 1].map(at), [g] = all; for (const k of [1, 2, 3]) g.setAttribute(`pose${k}`, all[k].attributes.position); g.setAttribute("normal3", all[3].attributes.normal); return g; };
/** Rows of a matrix: three axes, as long as the thing is large, and where it stands. */
export const rowsOf = (x, y, z, at, size = 1) => [0, 1, 2].flatMap((k) => [x[k] * size, y[k] * size, z[k] * size, at[k]]);

/** Many of one thing. `fine`: [[shape, up to how far, in its own widths]], finest first; `wide`: how wide it is in mil. */
export const createMany = (paint, fine, most, wide, { opens: folds = false, glass = false } = {}) => {
  const group = new Group(), nets = fine.map(([shape, to]) => { const g = new InstancedBufferGeometry(), rows = [0, 1, 2].map(() => new InstancedBufferAttribute(new Float32Array(most * 4), 4)); g.index = shape.index; for (const [name, a] of Object.entries(shape.attributes)) g.setAttribute(name, a); rows.forEach((a, k) => { a.setUsage(DynamicDrawUsage); g.setAttribute(`row${k}`, a); }); g.instanceCount = 0; const mesh = new Mesh(g, glass ? paint.glass : folds ? paint.opening : paint.solid); mesh.frustumCulled = false; mesh.renderOrder = glass ? 3 : 0; mesh.userData = { glass, folds }; group.add(mesh); return { rows, mesh, to, g }; });
  return { group, wide, begin() { for (const net of nets) net.g.instanceCount = 0; }, put(rows, far) { const net = nets.find(({ to }) => far < to * wide) || nets[nets.length - 1], n = net.g.instanceCount; if (n >= most) return; for (let k = 0; k < 3; k += 1) net.rows[k].array.set(rows.slice(k * 4, k * 4 + 4), n * 4); net.g.instanceCount += 1; }, end() { for (const { mesh, rows, g } of nets) { mesh.visible = g.instanceCount > 0; if (mesh.visible) for (const a of rows) a.needsUpdate = true; } }, dispose() { for (const { g } of nets) g.dispose(); } };
};

// --- Light alone: beams that turn to whoever looks, never thinner than a point of the picture.
const BEAM_V = `${HEAD} in vec3 position,along;in vec4 side;uniform mat4 whole;uniform vec3 eye;uniform float point,reach;out vec4 vSide;out vec3 vAt;void main(){vec3 p=position-along*side.y*(1.-reach),s=normalize(cross(normalize(along),eye-p));float px=distance(p,eye)*point*4.,w=side.z,k=1.;if(w<px){k=.3+.7*w/px;w=px;}p+=s*side.x*w;vSide=vec4(side.xy,side.z,side.w*k);vAt=p;gl_Position=whole*vec4(p,1.);}`;
const BEAM_F = `${HEAD} in vec4 vSide;in vec3 vAt;out vec4 done;uniform vec3 eye,sun;uniform float point;${AIR} void main(){float x=abs(vSide.x),core=exp(-x*x*120.),halo=exp(-x*5.)*.22*(1.-x);done=vec4(tone((vec3(.80,1.,1.)*core*2.6+vec3(.16,.84,.95)*halo*1.6)*vSide.w)*seenPast(vAt),0.);}`;
export const createBeams = (paint) => { const reach = { value: 1 }, look = new RawShaderMaterial({ glslVersion: GLSL3, uniforms: { ...paint.all, reach }, vertexShader: BEAM_V, fragmentShader: BEAM_F, side: DoubleSide, transparent: true, depthWrite: false, blending: CustomBlending, blendSrc: OneFactor, blendDst: OneFactor }), mesh = new Mesh(new BufferGeometry(), look); mesh.frustumCulled = false; mesh.renderOrder = 6; mesh.userData.bare = true; return { mesh, reach, /** Rows of [from, to, half as wide, how bright]. */ lay: (rows) => { mesh.geometry.dispose(); const pos = [], to = [], side = [], index = []; rows.forEach(([a, b, w, much], n) => { for (const t of [0, 1]) for (const s of [-1, 1]) { pos.push(...(t ? b : a)); to.push(b[0] - a[0], b[1] - a[1], b[2] - a[2]); side.push(s, t, w, much); } const f = n * 4; index.push(f, f + 1, f + 2, f + 1, f + 3, f + 2); }); const g = new BufferGeometry(), put = (name, list, size) => g.setAttribute(name, new BufferAttribute(new Float32Array(list), size)); put("position", pos, 3); put("along", to, 3); put("side", side, 4); g.setIndex(index); mesh.geometry = g; mesh.visible = rows.length > 0; }, dispose: () => { mesh.geometry.dispose(); look.dispose(); } }; };
