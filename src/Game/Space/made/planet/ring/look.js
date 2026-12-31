/*! Open Historia — the ring of docks round the Liss' world: what it is drawn with © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// One program for all of it, near and far: cream plates with their seams, storeys of windows, gold, gardens, glass, light. Plain GLSL with every name of its own, so that the flight and the sky over an island
// (three.js) and the map of space (which has no three.js: onMap.js) draw the very same ring. Lengths are mil (plan.js), and everything is lit where it is: by its suns, by the light the sea sends up, by its own lamps,
// with the world's shadow and the ring's own (`shade`) on it. Whatever is finer than a point of the picture goes over into what it is on the whole.
export const VERTEX = `precision highp float;
in vec3 position,normal,dye;in vec4 stuff,laid;in vec4 row0,row1,row2,own;
uniform mat4 whole;uniform vec3 eye;uniform float point;
out vec3 vAt,vN,vDye;out vec4 vStuff,vOwn;out float vDim;
void main(){
  vec3 p=position;vDim=1.;vec4 q=vec4(p,1.);vec3 at=vec3(dot(row0,q),dot(row1,q),dot(row2,q));
  // (A line of light is never thinner than a point of the picture: it grows dimmer instead.)
  if(stuff.x>10.5&&stuff.x<11.5&&laid.w>.5){float px=distance(at,eye)*point*.75,w=length(laid.xyz)*length(row0.xyz);if(w<px&&w>1e-6){float k=px/w;p+=laid.xyz*(k-1.);vDim=1./k;q=vec4(p,1.);at=vec3(dot(row0,q),dot(row1,q),dot(row2,q));}}
  vAt=at;vN=vec3(dot(row0.xyz,normal),dot(row1.xyz,normal),dot(row2.xyz,normal));vDye=dye*dye;vStuff=stuff;vOwn=own;gl_Position=whole*vec4(at,1.);
}`;

export const LIGHT = `
const float BALL=1000.;const vec3 TEAL=vec3(.055,.27,.30);
float hash_(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float soft_(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash_(i),hash_(i+vec2(1.,0.)),f.x),mix(hash_(i+vec2(0.,1.)),hash_(i+vec2(1.,1.)),f.x),f.y);}
vec3 tone(vec3 c){c=max(c,0.)*.8;c=c*(2.51*c+.03)/(c*(2.43*c+.59)+.14);c=clamp(c,0.,1.);return mix(c*12.92,1.055*pow(c,vec3(1./2.4))-.055,step(.0031308,c));}
// How much of its suns reaches a place past the world itself, and how bright the sea is under it.
float past(vec3 at){float a=dot(at,sun);return a>0.?1.:smoothstep(BALL*.985,BALL*1.045,length(at-sun*a));}
float dayUnder(vec3 at){return smoothstep(-.32,.55,dot(normalize(at),sun));}
// What a thing sees in a direction: the world, dark space, and the rest of the ring in the light.
vec3 around(vec3 r,vec3 at,float rough,float day){float d=length(at),s=BALL/d,c=sqrt(max(0.,1.-s*s)),t=-dot(r,at)/d,w=.015+rough*.45,on=smoothstep(c-w,c+w,t);vec3 sea=TEAL*1.5*day+vec3(.55,.60,.58)*day*.35*soft_(r.xz*9.+at.xy*.01);float band=smoothstep(.34+rough*.4,.0,abs(dot(r,axis)));return mix(vec3(.010,.013,.020)+vec3(.30,.26,.20)*band*(.12+.88*day)*.5,sea,on);}
// The air at the edge of the world, before what is behind it; under 0: the world itself hides it.
float seenPast(vec3 at,out float air){vec3 d=at-eye;float l=length(d);d/=l;float t=-dot(eye,d);air=0.;if(t<=0.||t>=l)return 1.;float by=length(eye+d*t);air=exp(-max(0.,by-BALL)/11.);return smoothstep(BALL-.6*l*point,BALL+.6*l*point,by);}`;

export const FRAGMENT = `precision highp float;precision highp int;precision highp sampler2DShadow;
in vec3 vAt,vN,vDye;in vec4 vStuff,vOwn;in float vDim;out vec4 done;
uniform vec3 eye,sun,axis;uniform float point,seconds,bright,clear_;uniform highp sampler2DShadow shade;uniform mat4 into;uniform float shaded;
${LIGHT}
float own_(vec3 at,vec3 n){if(shaded<.5)return 1.;vec3 p=(into*vec4(at+n*shaded*.0016,1.)).xyz;vec2 e=abs(p.xy-.5);if(max(e.x,e.y)>.495||p.z>1.)return 1.;vec2 t=vec2(1.1/2048.);float s=texture(shade,p)+texture(shade,p+vec3(t.x,t.y*.4,0.))+texture(shade,p+vec3(-t.x*.4,t.y,0.))+texture(shade,p+vec3(-t.x,-t.y*.4,0.))+texture(shade,p+vec3(t.x*.4,-t.y,0.));return mix(s*.2,1.,smoothstep(.44,.495,max(e.x,e.y)));}
// How much of a point of the picture lies on lines that stand at every whole number, each w to both sides.
float lines_(float x,float w,float p){p=max(p,1e-4);float a=x+w-.5*p,b=a+p;return clamp(((floor(b)-floor(a))*2.*w+min(fract(b),2.*w)-min(fract(a),2.*w))/p,0.,1.);}
void main(){
  float air,past_=seenPast(vAt,air);if(past_<.01)discard;
  vec3 at=vAt,v=normalize(eye-at),n=normalize(vN);if(dot(n,v)<0.&&!gl_FrontFacing)n=-n;float kind=vStuff.x,far=distance(eye,at)*point;vec2 q=vStuff.yz;
  vec3 c=vDye,lit=vec3(0.);float rough=.5,metal=0.,glass=0.,alpha=1.;
  float world=past(at),day=dayUnder(at),direct=max(dot(n,sun),0.),sh=world*(direct>0.?own_(at,n):1.),night=1.-.62*smoothstep(0.,.35,world*direct*sh);vec2 g=fwidth(q);float px=max(g.x,g.y);
  if(kind>25.5){discard;}
  else if(kind>24.5){/* The inner side of a shell: thin, with its lamps behind it. */ float w=fwidth(q.x),rib=mix(abs(sin(q.x*3.14159)),.64,smoothstep(.3,1.,w));rough=.45;lit=vDye*mix(vec3(1.,.66,.34),vec3(.16,.88,.86),smoothstep(.45,1.,q.y))*(.18+.55*rib)*(.25+.75*q.y)*.85*mix(.55,1.,night);}
  else if(kind>23.5){/* Crystal: flat sides, light deep inside. */ float f=hash_(vec2(q.x,q.y)+3.);rough=.06;metal=.2;vec3 r=refract(-v,n,.66);float deep=pow(.5+.5*sin(dot(r,vec3(3.1,7.3,5.2))*3.+f*9.),3.);lit=mix(vec3(.05,.55,.55),vec3(.75,1.,.92),deep)*(.35+.4*f+vOwn.y*3.)+vec3(1.,.72,.34)*vOwn.y*deep*2.;c=vec3(.10,.30,.32);}
  else if(kind>22.5){/* Clear glass over a garden: its own sheen, and a breath of blue. */ glass=1.;rough=.05;}
  else if(kind>21.5){/* Terraces: lawns, paths, beds, a little water. */
    float s=smoothstep(.9,.25,px),a=soft_(q*.42+7.),b=soft_(q*1.7+vOwn.x*31.);vec2 k=abs(fract(q*vec2(.115,.21)+.5)-.5)/vec2(.115,.21);float path=max(smoothstep(.34+px,.34,min(k.x,k.y)),smoothstep(.10,.06,abs(a-.52))*.8)*s,pool=smoothstep(.70,.74,a)*s,bed=smoothstep(.72,.80,b)*s;
    vec3 lawn=mix(vec3(.050,.115,.028),vec3(.13,.19,.055),b);c=mix(lawn,vec3(.70,.60,.46),path);c=mix(c,mix(vec3(.55,.10,.20),vec3(.85,.62,.24),step(.5,hash_(floor(q*.4)))),bed*.55*(1.-path));c=mix(c,vec3(.02,.20,.22),pool);rough=mix(.85,.12,pool);c=mix(vec3(.20,.21,.13),c,max(s,.35));
    vec2 l=abs(fract(q*.62)-.5);float lamp=smoothstep(.16+px*.6,.0,length(l))*step(.35,hash_(floor(q*.62)));lit=vec3(1.,.70,.36)*mix(.05,lamp*1.5,smoothstep(.9,.3,px))*night+vec3(.05,.75,.72)*pool*.35*night;}
  else if(kind>20.5){/* Storeys of windows between bands of cream; from 100 on a tower's, which is glass from floor to floor. */
    float tall=step(100.,q.y)*step(q.y,199.),bay=mix(.62,.36,tall),up=.52;vec2 s=q/vec2(bay,up),w=g/vec2(bay,up);vec2 id=floor(s),f=fract(s);float fine=smoothstep(.95,.35,max(w.x,w.y)),row=hash_(vec2(id.y,vOwn.x*17.)),room=hash_(id+vOwn.x*7.),on=step(mix(.52,.60,tall),room*.62+.38*hash_(vec2(floor(s.x/7.),id.y)));
    float band=lines_(s.y,mix(.17,.10,tall),w.y),post=lines_(s.x,mix(.13,.05,tall),w.x),wall=max(band,post);c=mix(mix(vec3(.025,.05,.06),vec3(.020,.105,.125),tall),vDye*mix(1.,1.5,tall)*mix(vec3(1.),vec3(.95,.93,.88)/max(vDye,.02),tall),wall);rough=mix(.10,.5,wall);
    vec3 warm=mix(vec3(1.,.66,.32),mix(vec3(1.,.82,.58),vec3(.35,.95,.95),step(.90,hash_(id*3.+5.))),step(.6,hash_(id+9.)));lit=mix(vec3(1.,.72,.40)*mix(.30,.20,tall),warm*on*(.55+.9*room),fine)*(1.-wall)*1.25*night;}
  else if(kind>19.5){/* Plates: broad fields, each cut into smaller ones, a seam between any two; here and there a row of small lights. */
    vec2 F=vec2(5.2,2.6),id=floor(q/F),in_=q-id*F;float k=hash_(id+3.+vOwn.x);vec2 cut=k<.25?vec2(1.):k<.5?vec2(2.,1.):k<.75?vec2(2.):vec2(4.,2.),size=F/cut,one=floor(in_/size),a=in_-one*size,e=min(a,size-a),e2=min(in_,F-in_);float t=hash_(id*7.+one+5.),near=smoothstep(1.6,.5,px),small=smoothstep(.55,.12,px);
    float seam=max(.42*small*(1.-smoothstep(.02,.05+px,min(e.x,e.y))),.55*near*min(1.,.14/px)*(1.-smoothstep(.04,.09+px,min(e2.x,e2.y))));c*=(1.+(hash_(id+11.)-.5)*.16*near)*(1.+(t-.5)*.13*small)*(1.-seam);c*=1.-.10*soft_(q*vec2(.5,.09)+k*9.)*near;rough=mix(.46,.30+.28*t,small);
    if(t>.93){c=mix(c,vec3(.62,.40,.16),.75*small);metal=.6*small;}vec2 h=(fract(q*vec2(1.9,.9))-.5)/vec2(1.9,.9);float lamp=step(.80,hash_(vec2(floor(q.y*.9),7.+floor(q.x/9.))))*smoothstep(.10+px*.5,.02,length(h));lit=vec3(1.,.74,.42)*lamp*small*1.4*night;}
  else if(kind>14.5&&kind<15.5){metal=1.;rough=.27;c=max(c,vec3(.02))*1.12;}
  else if(kind>10.5&&kind<11.5){lit=vDye*vDim*(vOwn.y>.0?1.6+2.4*vOwn.y:1.7)*mix(.62,1.,night)*mix(1.,.8+.2*sin(seconds*.7+at.x*.02),.5);c=vec3(0.);rough=1.;}
  else if(kind>1.5&&kind<2.5){lit=vDye*(.55+.3*night);rough=.2;}
  else if(kind>.5&&kind<1.5){c=vDye*.35;rough=.07;metal=.12;lit=vec3(.06,.30,.30)*.25;}
  else if(kind>2.5&&kind<3.5){rough=.9;c*=.75+.5*soft_(at.xz*3.+at.y);lit=vec3(1.,.66,.30)*.03*night;}
  else {/* Mother of pearl, and paint. */ float t=1.-abs(dot(n,v));c*=mix(vec3(1.),vec3(.95,1.02,1.04),t);rough=.36;}
  // --- Light
  float nv=clamp(dot(n,v),.03,1.);vec3 up=at/length(at),F0=mix(vec3(.045),c,metal),r=reflect(-v,n),h=normalize(sun+v);float a2=rough*rough;a2*=a2;float nh=max(dot(n,h),0.),d=nh*nh*(a2-1.)+1.,D=a2/(3.14159*d*d)*.25/mix(max(direct*nv,.02),1.,rough);vec3 F=F0+(max(vec3(1.-rough),F0)-F0)*pow(1.-nv,5.);
  vec3 light=vec3(1.27,1.24,1.17)*direct*sh,body=c*(1.-metal);float s=BALL/length(at),low=clamp(.5-.5*dot(n,up),0.,1.);
  vec3 o=body*(light+TEAL*day*s*s*low*2.6+vec3(.030,.036,.046)*(.35+.65*day)+vec3(.050,.034,.018)*night*(.5+.5*low)+vec3(.13,.115,.09)*(1.-abs(dot(n,axis)))*world*day);
  o+=around(r,at,rough,day)*F+light*F*min(D,14.)+(metal>.5?c*(vec3(.060,.052,.040)+vec3(.55,.52,.46)*direct*sh*.55):vec3(0.));o+=lit*bright;
  if(glass>.5){float k=pow(1.-nv,3.);alpha=(.055+.62*k)*clear_;o=around(r,at,.05,day)*(.25+2.2*k)+light*min(D,14.)*.25+vec3(.03,.11,.12)*(.3+.7*day)*.55+vec3(1.,.62,.30)*.035*night;o*=1.;done=vec4(tone(o)*past_,alpha*past_);return;}
  o=mix(o,vec3(.10,.26,.55)*(.05+.95*day)*1.1,air*.85);done=vec4(tone(o)*past_,past_);
}`;

/** What throws a shadow, seen from the suns. */
export const SHADE_FRAGMENT = "precision highp float;in vec4 vStuff;out vec4 done;void main(){if(vStuff.x>10.5&&vStuff.x<11.5||vStuff.x>22.5&&vStuff.x<23.5)discard;done=vec4(1.);}";
