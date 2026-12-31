/*! Open Historia — the ring of docks round the Liss' world: what it is drawn with © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// One program for all of it, near and far: cream plates with their seams, storeys of windows, gold, gardens, glass, light. Plain GLSL with every name of its own, so that the flight and the sky over an island
// (three.js) and the map of space (which has no three.js: onMap.js) draw the very same ring. Lengths are mil (plan.js), and everything is lit where it is: by its suns, by the light the sea sends up, by its own lamps,
// with the world's shadow and the ring's own (`shade`) on it. Whatever is finer than a point of the picture goes over into what it is on the whole.
export const VERTEX = `precision highp float;
in vec3 position,normal,dye;in vec4 stuff,laid;in vec4 row0,row1,row2,own;
uniform mat4 whole;uniform vec3 eye,axis;uniform float point,thin;
out vec3 vAt,vN,vDye;out vec4 vStuff;flat out vec4 vOwn;out float vDim,vDeep;
void main(){
  vec3 p=position;vDim=1.;vDeep=stuff.x>10.5&&stuff.x<11.5?(laid.w>.9?abs(laid.w-2.):0.):clamp(laid.x,0.,1.);vec4 q=vec4(p,1.);vec3 at=vec3(dot(row0,q),dot(row1,q),dot(row2,q));
  // (A line of light is never thinner than a point of the picture: it grows dimmer instead.)
  if(stuff.x>10.5&&stuff.x<11.5&&laid.w>.5){float px=distance(at,eye)*point*.75,w=length(laid.xyz)*length(row0.xyz);if(w<px&&w>1e-6){float k=px/w;p+=laid.xyz*(k-1.);vDim=1./k;q=vec4(p,1.);at=vec3(dot(row0,q),dot(row1,q),dot(row2,q));}}
  if(thin<1.){float h=dot(at,axis);vec3 o=at-axis*h;float l=length(o);at=o/l*(1450.+(l-1450.)*thin)+axis*h*thin;}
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
in vec3 vAt,vN,vDye;in vec4 vStuff;flat in vec4 vOwn;in float vDim,vDeep;out vec4 done;
uniform vec3 eye,sun,axis,fill;uniform float sunny,point,seconds,bright,clear_;uniform highp sampler2DShadow shade;uniform mat4 into;uniform float shaded;
// (Ships under way, sailing.js: \`own.z\`: they have a shadow map of their own, made anew with every picture; \`own.w\`: they go through the portal, whose door is this plane.)
uniform highp sampler2DShadow shade2;uniform mat4 into2;uniform float shaded2;uniform vec4 door;
${LIGHT}
float ship_(vec3 at,vec3 n){if(shaded2<.5)return 1.;vec3 p=(into2*vec4(at+n*shaded2*.0030,1.)).xyz;vec2 e=abs(p.xy-.5);if(max(e.x,e.y)>.495||p.z>1.||p.z<0.)return 1.;float s=0.;for(int i=-1;i<2;i++)for(int j=-1;j<2;j++)s+=texture(shade2,p+vec3(vec2(i,j)*(1.15/2048.),0.));return mix(s/9.,1.,smoothstep(.42,.495,max(e.x,e.y)));}
float own_(vec3 at,vec3 n){if(shaded<.5)return 1.;vec3 p=(into*vec4(at+n*shaded*.0016,1.)).xyz;vec2 e=abs(p.xy-.5);if(max(e.x,e.y)>.495||p.z>1.)return 1.;vec2 t=vec2(1.1/2048.);float s=texture(shade,p)+texture(shade,p+vec3(t.x,t.y*.4,0.))+texture(shade,p+vec3(-t.x*.4,t.y,0.))+texture(shade,p+vec3(-t.x,-t.y*.4,0.))+texture(shade,p+vec3(t.x*.4,-t.y,0.));return mix(s*.2,1.,smoothstep(.44,.495,max(e.x,e.y)));}
// How much of a point of the picture lies on lines that stand at every whole number, each w to both sides.
float lines_(float x,float w,float p){p=max(p,1e-4);float a=x+w-.5*p,b=a+p;return clamp(((floor(b)-floor(a))*2.*w+min(fract(b),2.*w)-min(fract(a),2.*w))/p,0.,1.);}
// Lamps that shine on the ring's own white: warm ones along the foot of all that stands on the keel, turquoise ones out of the gates and under the harbours' shells.
vec3 floods(vec3 at,vec3 n){float h=dot(at,axis),out_=length(at-axis*h)-1450.,D=length(vec2(h,out_));if(D>130.)return vec3(0.);vec3 along=normalize(cross(axis,at)),in_=-normalize(axis*h+normalize(at-axis*h)*out_);float a=atan(dot(at,vec3(.31,.0,.95)),dot(at,vec3(.95,.0,-.31))),pool=.45+.55*pow(.5+.5*cos(a*630.),2.),up_=exp(-max(0.,abs(h)-11.)*.055);
  float gate=smoothstep(52.,66.,D),dock=smoothstep(20.,40.,out_)*(1.-gate);vec3 o=vec3(1.,.62,.32)*.20*pool*up_*(1.-gate)*(.35+.65*(1.-abs(dot(n,axis))));o+=vec3(.10,.62,.62)*gate*(.10+.34*max(0.,dot(n,in_))+.10*(1.-abs(dot(n,along))));o+=mix(vec3(1.,.66,.36),vec3(.12,.70,.70),.45)*dock*.17*(.4+.6*max(0.,-dot(n,axis)*sign(h)));return o;}
void main(){
  float air,past_=seenPast(vAt,air);if(past_<.01)discard;float sinks=0.;if(vOwn.w>.5){float d=dot(vAt,door.xyz)+door.w;if(d<0.)discard;sinks=exp(-d*.55);}
  vec3 at=vAt,v=normalize(eye-at),n=normalize(vN);if(dot(n,v)<0.&&!gl_FrontFacing)n=-n;float kind=vStuff.x,far=distance(eye,at)*point;vec2 q=vStuff.yz;
  vec3 c=vDye,lit=vec3(0.);float rough=.5,metal=0.,glass=0.,alpha=1.;
  float world=past(at),day=dayUnder(at),direct=max(dot(n,sun),0.),sh=world*(direct>0.?(vOwn.z>.5?ship_(at,n):own_(at,n)):1.),deep_=kind>10.5&&kind<11.5?0.:vDeep,open_=1.-deep_*deep_*(3.-2.*deep_)*.88,night=1.-.80*sunny*smoothstep(0.,.30,world*direct*sh);vec2 g=fwidth(q);float px=max(g.x,g.y);
  if(kind>25.5){discard;}
  else if(kind>24.5){/* The inner side of a shell: thin, with its lamps behind it. */ float w=fwidth(q.x),rib=mix(abs(sin(q.x*3.14159)),.64,smoothstep(.3,1.,w));rough=.45;lit=vDye*mix(vec3(1.,.66,.34),vec3(.16,.88,.86),smoothstep(.45,1.,q.y))*(.18+.55*rib)*(.25+.75*q.y)*.85*mix(.55,1.,night);}
  else if(kind>23.5){/* Crystal: flat sides, light deep inside. */ float f=hash_(floor(q+.5)+3.);rough=.06;metal=.2;vec3 r=refract(-v,n,.66);float deep=pow(.5+.5*sin(dot(r,vec3(3.1,7.3,5.2))*3.+f*9.),3.);lit=mix(vec3(.05,.55,.55),vec3(.75,1.,.92),deep)*(.35+.4*f+vOwn.y*3.)+vec3(1.,.72,.34)*vOwn.y*deep*2.;c=vec3(.10,.30,.32);}
  else if(kind>22.5){/* Clear glass over a garden: its own sheen, and a breath of blue. */ glass=1.;rough=.05;}
  else if(kind>21.5){/* Terraces: lawns, paths, beds, a little water. */
    float s=smoothstep(.9,.25,px),a=soft_(q*.42+7.),b=soft_(q*1.7+vOwn.x*31.);vec2 k=abs(fract(q*vec2(.115,.21)+.5)-.5)/vec2(.115,.21);float path=max(smoothstep(.34+px,.34,min(k.x,k.y)),smoothstep(.10,.06,abs(a-.52))*.8)*s,pool=smoothstep(.80,.82,a)*s,bed=smoothstep(.72,.80,b)*s;
    vec3 lawn=mix(vec3(.050,.135,.032),vec3(.12,.23,.060),b);c=mix(lawn,vec3(.70,.60,.46),path);c=mix(c,mix(vec3(.55,.10,.20),vec3(.85,.62,.24),step(.5,hash_(floor(q*.4)))),bed*.55*(1.-path));c=mix(c,vec3(.02,.20,.22),pool);rough=mix(.85,.12,pool);c=mix(vec3(.19,.25,.13),c,max(s,.35));
    vec2 l=fract(q*.42)-.5;float n_=step(.30,hash_(floor(q*.42))),d_=length(l),fall=n_*exp(-d_*d_*22.);lit=vec3(1.,.66,.32)*mix(vec3(.10),(c+.05)*1.6*fall+n_*smoothstep(.045+px*.5,.0,d_)*1.6,smoothstep(1.2,.4,px))*night*night+vec3(.04,.42,.42)*pool*.30*night*night;}
  else if(kind>20.5){/* Storeys behind long ribbons of dark glass, a band of cream at each floor; from 100 on a tower's, which is glass from floor to floor. */
    float tall=step(100.,q.y)*step(q.y,199.),bay=mix(.56,.34,tall),up=mix(.44,.36,tall);vec2 s=q/vec2(bay,up),w=g/vec2(bay,up);vec2 id=floor(s);float fine=smoothstep(1.2,.5,max(w.x,w.y)),room=hash_(id+floor(vOwn.x*97.)),flat_=hash_(vec2(floor(s.x/5.+hash_(vec2(id.y,1.))*5.),id.y+floor(vOwn.x*61.))),on=smoothstep(.60,.66,flat_*.7+room*.3);
    float band=lines_(s.y,mix(.17,.050,tall),w.y),post=lines_(s.x,mix(.030,.024,tall),w.x)*mix(.6,.9,tall),wall=max(band,post);c=mix(mix(vec3(.022,.050,.062),vec3(.014,.095,.135),tall)*(.8+.4*room),mix(vDye,vec3(.86,.82,.74),tall),wall);rough=mix(.07,.42,wall);
    vec3 warm=mix(vec3(1.,.62,.27),mix(vec3(1.,.80,.54),vec3(.35,.95,.95),step(.93,hash_(id*3.+5.))),step(.55,hash_(id+9.)));vec2 two=s/vec2(7.,3.),w2=w/vec2(7.,3.);float some=hash_(floor(two)+floor(vOwn.x*53.)),mid=smoothstep(1.2,.5,max(w2.x,w2.y));lit=mix(vec3(1.,.66,.33)*mix(.15,.02+.52*some*some*some,mid),warm*mix(.035,.40+.75*room,on),fine)*(1.-wall)*1.1*night*night*mix(1.,.8,tall);}
  else if(kind>19.5){/* Broad plates of pearl, laid like tiles of a shell: a fine groove between two, a finer one across; every plate a shade of its own. */
    vec2 F=vec2(8.4,4.4),id=floor(q/F);id.x=floor(q.x/F.x+.5*mod(id.y,2.));vec2 in_=q-vec2(id.x-.5*mod(id.y,2.),id.y)*F,e2=min(in_,F-in_);float k=hash_(id+3.+floor(vOwn.x*41.)),near=smoothstep(2.6,.8,px),small=smoothstep(.40,.10,px),t=hash_(id*7.+floor(in_/vec2(2.1,1.1)));
    float seam=.55*near*min(1.,.10/px)*(1.-smoothstep(.03,.07+px,min(e2.x,e2.y)));vec2 a=abs(fract(in_/vec2(2.1,1.1))-.5);seam=max(seam,.22*small*smoothstep(.49-px*.5,.5,max(a.x,a.y)));c*=(1.+(k-.5)*.24*near)*(1.+(t-.5)*.10*small)*(1.-seam);c*=mix(vec3(1.),mix(vec3(1.03,.98,.90),vec3(.94,.99,1.02),k),near);
    // (Wear: long streaks away from the seams, dull places where ships come close, a plate here and there that is newer than the rest.)
    float streak=soft_(vec2(q.x*2.6+k*17.,q.y*.22+k*5.))*smoothstep(3.5,.0,in_.y),dull=soft_(q*.19+floor(vOwn.x*23.));c*=1.-near*(.16*streak*streak+.15*smoothstep(.45,.95,dull));if(t>.94)c=mix(c,c*vec3(.80,.77,.72),small);rough=mix(.42,.24+.22*k+.25*smoothstep(.4,.9,dull),near);
    vec2 h=(fract(q*vec2(.55,.45))-.5)/vec2(.55,.45);float lamp=step(.86,hash_(vec2(floor(q.y*.45),7.+floor(q.x/9.))))*smoothstep(.12+px*.5,.03,length(h));lit=vec3(1.,.74,.42)*lamp*small*1.6*night*night;}
  else if(kind>14.5&&kind<15.5){metal=1.;rough=.27;c=max(c,vec3(.02))*1.12;}
  else if(kind>10.5&&kind<11.5){/* A line of light: white in its middle, its colour to both sides. */ float core=smoothstep(.75,.0,vDeep);lit=mix(vDye*1.15,vDye*.9+vec3(.75),core*core)*vDim*(1.35+2.4*vOwn.y)*mix(.55,1.05,night)*(.92+.08*sin(seconds*.7+at.x*.02));c=vec3(0.);rough=1.;}
  else if(kind>1.5&&kind<2.5){lit=vDye*(.55+.3*night);rough=.2;}
  else if(kind>.5&&kind<1.5){c=vDye*.35;rough=.07;metal=.12;lit=vec3(.06,.30,.30)*.25;}
  else if(kind>2.5&&kind<3.5){rough=.95;float f_=smoothstep(1.4,.3,far*1.),l1=soft_(vec2(dot(at,vec3(1.7,.9,.3)),dot(at,vec3(-.4,1.1,1.6)))*1.6),l2=soft_(vec2(dot(at,vec3(1.1,-.9,1.3)),dot(at,vec3(-1.4,.6,1.1)))*4.2);c*=mix(.62,(.30+.85*l1)*(.45+1.1*l2),f_);}
  else {/* Mother of pearl, and paint: bands of growth in it, as on a shell, and a little of what the years left. */ float t=1.-abs(dot(n,v)),g1=soft_(vec2(at.x+at.z*.7,at.y*1.3-at.z*.4)*.16),g2=soft_(vec2(at.x-at.y*.6,at.z+at.y*.8)*1.3);c*=mix(vec3(1.),vec3(.93,1.02,1.05),t);c*=.90+.12*g1;c*=1.-.10*smoothstep(1.2,.4,far)*smoothstep(.5,.9,g2);rough=.32+.16*g1;}
  // --- Light
  float nv=clamp(dot(n,v),.03,1.);vec3 up=at/length(at),F0=mix(vec3(.045),c,metal),r=reflect(-v,n),h=normalize(sun+v);float a2=rough*rough;a2*=a2;float nh=max(dot(n,h),0.),d=nh*nh*(a2-1.)+1.,D=a2/(3.14159*d*d)*.25/mix(max(direct*nv,.02),1.,rough);vec3 F=F0+(max(vec3(1.-rough),F0)-F0)*pow(1.-nv,5.);
  vec3 light=vec3(1.27,1.24,1.17)*direct*sh*sunny,body=c*(1.-metal);float s=BALL/length(at)*(vOwn.z>.5?.78:1.),low=clamp(.5-.5*dot(n,up),0.,1.);
  vec3 o=(body+c*metal*.45)*fill*open_*(.62+.38*max(dot(n,v),0.))+body*(light+TEAL*day*s*s*low*2.6*open_+(vec3(.026,.032,.042)*(.35+.65*day)+vec3(.075,.068,.054)*(1.-abs(dot(n,axis)))*world*day)*open_+(vec3(.022,.050,.062)*(.7+.3*dot(n,axis))+vec3(.115,.070,.036)*deep_*deep_+floods(at,n)*(kind>20.5&&kind<21.5?.35:1.))*night*night*bright);
  o+=around(r,at,rough,day)*F*mix(1.,open_,.8)+light*F*min(D,14.);if(metal>.5){/* (Gold lives from what it mirrors: its suns' broad sheen, the bright pearl on one side of it, dark space on the other.) */ float s1=max(dot(r,sun),0.),pearl=smoothstep(.15,-.35,dot(r,up)),side_=smoothstep(.25,.75,abs(dot(r,axis)));vec3 hot=vec3(1.9,1.75,1.5)*pow(s1,9.)+vec3(.55,.52,.46)*s1*s1;o+=c*((hot+vec3(.50,.46,.40)*pearl*(1.-side_))*world*mix(.22,1.,sh)*(.35+.65*open_)+vec3(.035,.036,.040)*open_+vec3(.080,.055,.030)*night*night*bright);}o+=lit*bright+vec3(.10,.95,.92)*sinks*2.2;
  if(glass>.5){float k=pow(1.-nv,3.);alpha=(.055+.62*k)*clear_;o=around(r,at,.05,day)*(.25+2.2*k)+light*min(D,14.)*.25+vec3(.010,.035,.040)*(.3+.7*day)+vec3(1.,.62,.30)*.03*night*night;done=vec4(tone(o)*past_,alpha*past_);return;}
  // (What is far off fades a little into the light of the world's air.)
  o=mix(o,vec3(.035,.085,.120)*(.15+.85*day),.55*(1.-exp(-max(0.,distance(eye,at)-250.)*.00035))*step(distance(eye,at),9000.));o=mix(o,vec3(.10,.26,.55)*(.05+.95*day)*1.1,air*.85);done=vec4(tone(o)*past_,past_);
}`;

/** What throws a shadow, seen from the suns. */
export const SHADE_FRAGMENT = "precision highp float;in vec4 vStuff;out vec4 done;void main(){if(vStuff.x>10.5&&vStuff.x<11.5||vStuff.x>22.5&&vStuff.x<23.5)discard;done=vec4(1.);}";

// --- What is only light: beams, flashes, halos. One flat strip each, turned to him, laid over what is there.
export const GLARE_VERTEX = `precision highp float;
in vec2 position;in vec4 from_,to_,tint_;uniform mat4 whole;uniform vec3 eye,axis;uniform float point,thin;out vec2 q;out vec4 tint;out vec3 at;flat out float form;out float thick;
void main(){
  vec3 a=from_.xyz,b=to_.xyz;float w=from_.w,much=1.;q=position;tint=tint_;form=to_.w;vec3 p;thick=1.;
  // form 0: a halo round \`from\`; 1: a beam from one to the other; 2: a star of light (six rays) round it; 3: a disc that lies across the way \`to\` (a gate's skin of light); 4: what burns behind an engine, from one to the other.
  if(form<.5||form>1.5&&form<2.5){vec3 v=eye-a;float l=length(v);v/=l;float px=l*point*1.4;if(w<px){much=w*w/(px*px);w=px;}vec3 s=normalize(cross(vec3(.02,1.,.03),v)),u=cross(v,s);p=a+(s*position.x+u*position.y)*w+v*min(w*.35,l*.2);}
  else if(form<1.5||form>3.5){float k=position.y*.5+.5;p=mix(a,b,k);vec3 d=normalize(b-a),v=normalize(eye-p),s=normalize(cross(d,v));float px=distance(p,eye)*point*5.;if(w<px){much=.35+.65*w/px;w=px;}p+=s*position.x*w;q.y=k*distance(a,b)/w;thick=distance(a,b)/w;}
  else{vec3 d=normalize(b),s=normalize(cross(vec3(.013,1.,.02),d)),u=cross(d,s);p=a+(s*position.x+u*position.y)*w;}
  if(thin<1.){float h=dot(p,axis);vec3 o=p-axis*h;float l=length(o);p=o/l*(1450.+(l-1450.)*thin)+axis*h*thin;}tint.w*=much;at=p;gl_Position=whole*vec4(p,1.);
}`;
export const GLARE_FRAGMENT = `precision highp float;in vec2 q;in vec4 tint;in vec3 at;flat in float form;in float thick;out vec4 done;uniform vec3 eye,sun,axis;uniform float point,seconds;
${LIGHT}
void main(){float air,past_=seenPast(at,air);if(past_<.01)discard;vec3 o;float r=length(q);
  if(form<.5){float k=max(0.,1.-r);o=tint.rgb*(k*k*k*.55+exp(-r*r*60.)*.9);}
  else if(form<1.5){/* White gold in the middle, turquoise round it, light that spills far to both sides, and knots that run along it. */ float x=abs(q.x),ends=smoothstep(0.,1.2,q.y)*smoothstep(0.,1.2,thick-q.y),core=exp(-x*x*420.),coat=exp(-x*x*46.),spill=pow(max(0.,1.-x),3.2),knot=.72+.28*sin(q.y*1.3-seconds*30.)*sin(q.y*.37-seconds*11.);o=(vec3(1.,.95,.80)*core*5.+tint.rgb*coat*1.5*knot+tint.rgb*spill*.26)*mix(.5,1.,ends);}
  else if(form>3.5){float u=clamp(q.y/thick,0.,1.),x=abs(q.x)/mix(.80,.22,sqrt(u)),k=1.-u;o=tint.rgb*exp(-x*x*3.2)*pow(k,1.8)*1.25+vec3(.80,1.,.98)*exp(-x*x*16.)*pow(k,3.4)*2.4*smoothstep(-.02,.05,u);}
  else if(form<2.5){float a=atan(q.y,q.x),ray=pow(abs(cos(a*3.)),60.)*max(0.,1.-r)*exp(-r*2.2)+pow(abs(sin(a*3.)),140.)*max(0.,1.-r*1.6)*.6;o=vec3(1.,.95,.82)*exp(-r*r*50.)*2.2+tint.rgb*(ray*1.1+pow(max(0.,1.-r),3.)*.5);}
  else{/* A gate's skin of light: drawn inward from its rim in fine threads, rings of ripples on it, white where it opens. */ if(r>1.)discard;float a=atan(q.y,q.x),in_=1.-r,t=fract(tint.w),rings=pow(.5+.5*sin(r*46.+seconds*2.4+sin(a*3.)*.35),6.),thread=pow(.5+.5*sin(a*90.+sin(r*9.)*1.5),10.)*exp(-in_*5.);
    float fine=smoothstep(.5,.12,fwidth(r)*46./6.28);rings=mix(.27,rings,fine);o=tint.rgb*(exp(-in_*16.)*1.0+rings*(.10+.35*exp(-in_*4.))+thread*.7+.05)+vec3(.80,1.,.97)*exp(-r*r*mix(60.,3.4,tint.w))*tint.w*tint.w*1.2;o*=min(1.,tint.w*1.6);done=vec4(pow(o/(1.+o*.35),vec3(1./1.5))*past_,min(.75,tint.w*(.12+.55*exp(-r*r*3.)))*past_);return;}
  o*=tint.w;done=vec4(pow(o/(1.+o*.30),vec3(1./1.6))*past_,0.);}`;

// --- The shield: nothing at all until something strikes it; then rings go out over it as over still water, and its cells show where they pass.
export const SHIELD_VERTEX = `precision highp float;in vec3 position;uniform mat4 whole;uniform float high;out vec3 at;void main(){at=position*high;gl_Position=whole*vec4(at,1.);}`;
export const SHIELD_FRAGMENT = `precision highp float;in vec3 at;out vec4 done;uniform vec3 eye,sun,axis;uniform float point,seconds;uniform vec4 hits[8];
${LIGHT}
float cells_(vec3 w,out float edge){/* Six-sided cells, laid out from the place that was struck. */ vec2 q=w.xy*62.;vec2 r=vec2(1.,1.7320508),h=r*.5,a=mod(q,r)-h,b=mod(q-h,r)-h,g=dot(a,a)<dot(b,b)?a:b;vec2 c=abs(g);edge=.5-max(dot(c,normalize(r)),c.x);return hash_(floor(q-g+.5));}
void main(){
  float air,past_=seenPast(at,air);if(past_<.01)discard;vec3 n=normalize(at),v=normalize(eye-at);float lit=0.,near=0.,cell=0.,crests=0.,px=length(fwidth(n));
  for(int i=0;i<8;i++){float age=hits[i].w;if(age<0.||age>7.)continue;vec3 h=hits[i].xyz;float d=acos(clamp(dot(n,h),-1.,1.)),front=age*.20,gone=exp(-age*.62);if(d>front+.05)continue;
    float gone_=gone/(1.+d*1.3),behind_=max(0.,front-d),w0=.0035+px*1.3;
    // (The first ring is thin and bright; behind it finer and fainter ones, closer and closer.)
    for(int k=0;k<5;k++){float at_=front-.020*float(k)*(1.+.35*float(k)),x=(d-at_)/(w0*(1.+.25*float(k)));if(at_<0.)break;crests+=exp(-x*x)*gone_*pow(.52,float(k))*min(1.,.0035*1.6/w0+.25);}
    float in_=smoothstep(front+.004,front-.02,d);lit+=in_*exp(-behind_*7.)*gone_;near+=exp(-d*d*9000./(1.+age*3.))*exp(-age*3.2)*1.8;
    // (Where it was struck its weave shows, finer than anything else out here.)
    vec3 s=normalize(cross(vec3(.1,1.,.05),h)),u=cross(h,s);float e,k=cells_(vec3(dot(n,s),dot(n,u),0.)*2.3,e),w=fwidth(e)+.001,line=(1.-smoothstep(.015,.02+w,e))*smoothstep(.60,.15,w),round_=exp(-d*d*110./(1.+age*.8))*in_*exp(-age*.7);cell+=(line*.8+step(.80,k)*.30*(.5+.5*sin(k*90.+seconds*6.)))*round_;}
  if(lit+near<.002)discard;float rim=pow(1.-abs(dot(n,v)),2.2);
  // (It is seen where one looks along it: over the edge of the world its curve stands by itself.)
  vec3 o=vec3(.14,.92,.90)*(crests*1.7+cell+lit*.10+rim*lit*1.1)+vec3(1.,.97,.88)*(near+crests*crests*.9);o=o/(1.+o*.40);done=vec4(pow(o,vec3(1./1.55))*past_,min(.5,lit*.10+crests*.3+near*.3)*past_);
}`;
