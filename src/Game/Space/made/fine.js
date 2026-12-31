/*! Open Historia — made worlds: what the high graphics add to every material © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Pieces of shader that only stand in a program while `FINE` is set (scene.js `graphics("high")`): the shade of far towers, the light of all lamps in the streets, the light and
// the reflections of what stands around, polished stone, metal, water, and rooms behind the windows. With low graphics none of it is compiled. film.js makes colours of the light.
import { Matrix4, ShaderChunk, ShaderMaterial, Vector2, Vector3, Vector4 } from "three";

/** What these pieces ask for, beside what every world has: far.js, gleam.js and scene.js fill it in. */
export const fineOf = () => ({ mfShade: { value: null }, mfInto: { value: new Matrix4() }, mfCity: { value: null }, mfMirror: { value: null }, mfDots: { value: new Vector2(1, 1) }, mfPoint: { value: new Vector2(500, 300) }, mfDay: { value: 0 }, mfSun: { value: 1 }, mfBelow: { value: new Vector3() }, mfOver: { value: -1e4 }, mfFlat: { value: -1e4 }, mfPool: { value: null }, mfPoolAt: { value: new Vector4(0, 0, 0, 0) }, mfRooms: { value: null }, mfFurnished: { value: 0 }, /* (At dusk: what colour all lamps' light has besides their own, and what the water sends up of itself.) */ mfWarm: { value: new Vector3(1, 1, 1) }, mfTeal: { value: new Vector3() } });
export const FINE_HEAD = `
// (How much of a point of the screen, \`p\` wide, lies on lines that stand at every whole number, each \`w\` to both sides: far off this comes to one even tone instead of dots.)
float mfLines(float x,float w,float p){p=max(p,1e-4);float a=x+w-.5*p,b=a+p;return clamp(((floor(b)-floor(a))*2.*w+min(fract(b),2.*w)-min(fract(a),2.*w))/p,0.,1.);}
uniform sampler2D mfPool;uniform vec4 mfPoolAt;uniform float mfDay;uniform vec3 mfWarm,mfTeal;
// (How open a point lies to all around, 0 to 1: known for things whose light was worked out beforehand.)
float mfAir=1.;
// (In a city by day the shade is lit by bright walls all round as well as by the blue sky, more than the few plain nets of far.js tell: mfDay 1.)
vec3 mfAiry(vec3 c){return mix(c,vec3(dot(c,vec3(.25,.55,.20)))*vec3(1.05,1.,.94)*1.22,.62*mfDay);}
// (All lamps of the streets, laid into one picture from above: how much light falls there. Its slope says from where.)
vec3 mfLamps(vec3 at,vec3 n){
#ifdef NO_LAMPS
return vec3(.05);
#endif
if(mfPoolAt.z<=0.)return vec3(0.);vec2 u=(at.xz-mfPoolAt.xy)*mfPoolAt.zw;if(u.x<=0.||u.y<=0.||u.x>=1.||u.y>=1.)return vec3(0.);vec2 e=mfPoolAt.zw*2.;vec4 l=texture2D(mfPool,u+n.xz*e*.5);if(dot(at-cameraPosition,at-cameraPosition)>25600.)return l.rgb*mfWarm*(1.-.62*mfDay)*(.55+.45*max(n.y,0.))*exp(-max(0.,at.y-3.5)*.22)*.20;float a=l.a+.02;vec2 g=vec2(texture2D(mfPool,u+vec2(e.x,0.)).a-texture2D(mfPool,u-vec2(e.x,0.)).a,texture2D(mfPool,u+vec2(0.,e.y)).a-texture2D(mfPool,u-vec2(0.,e.y)).a)/a;float side=clamp(.42+dot(n.xz,g)*.9,.12,1.3),k=mix(side,1.,max(n.y,0.));k*=n.y<0.?1.+n.y*.55:1.;return l.rgb*mfWarm*(1.-.62*mfDay)*k*exp(-max(0.,at.y-3.5)*.22)*.20;}
#ifdef FINE
uniform highp sampler2DShadow mfShade;uniform mat4 mfInto;uniform highp samplerCube mfCity;uniform float mfSun,mfOver;float mfLit=1.;
float mfFar(vec3 at,vec3 n){if(mfOver>-9e3)return 1.;
#ifdef NO_FAR
return 1.;
#endif
vec3 p=(mfInto*vec4(at+n*1.6,1.)).xyz;if(p.x<.004||p.y<.004||p.x>.996||p.y>.996||p.z>1.)return 1.;vec2 t=vec2(1.7/4096.);float s=texture(mfShade,p)*2.;s+=texture(mfShade,p+vec3(t.x,0.,0.))+texture(mfShade,p-vec3(t.x,0.,0.))+texture(mfShade,p+vec3(0.,t.y,0.))+texture(mfShade,p-vec3(0.,t.y,0.));s+=(texture(mfShade,p+vec3(t,0.))+texture(mfShade,p-vec3(t,0.))+texture(mfShade,p+vec3(t.x,-t.y,0.))+texture(mfShade,p+vec3(-t.x,t.y,0.)))*.5;float e=max(abs(p.x-.5),abs(p.y-.5));return mix(s*.125,1.,smoothstep(.44,.49,e));}
vec3 mfSeen(vec3 r,float rough){
#ifdef NO_AROUND
return vec3(.2);
#endif
return textureLod(mfCity,r,rough*6.).rgb;}
// (In clear glass: what is around is known only every third of a degree, so it is looked up four times close together, else its lines show as steps and blocks.)
vec3 mfClear(vec3 r){vec3 a=normalize(cross(r,abs(r.y)<.9?vec3(0.,1.,0.):vec3(1.,0.,0.)))*.008,b=cross(r,a);return (mfSeen(r+a+b*.4,.2)+mfSeen(r-a-b*.4,.2)+mfSeen(r+b-a*.4,.2)+mfSeen(r-b+a*.4,.2))*.25;}
#endif`;
/** Three's own list of lights, with the first (the sun) kept back where a far tower stands before it. */
export const fineLights = (at) => ShaderChunk.lights_fragment_begin.replace(/(vDirectionalShadowCoord\[ i \] \) : 1\.0;)/, `$1\n#ifdef FINE\n#if UNROLLED_LOOP_INDEX == 0\nmfLit=dot(directLight.color,vec3(1.))/max(dot(directionalLight.color,vec3(1.)),.0001);if(mfLit>.004){float far_=mfFar(${at},inverseTransformDirection(normal,viewMatrix));mfLit*=far_;directLight.color*=far_;}\n#endif\n#endif`);
/** The light that comes from all around: what the city, the sky and the sea send there, and the lamps. */
export const fineAround = (diffuse, at) => `\n#ifdef FINE\n{vec3 n_=inverseTransformDirection(normal,viewMatrix);reflectedLight.indirectDiffuse+=${diffuse}*(mfAiry(mfSeen(n_,.93)*.55+mfSeen(vec3(n_.x,abs(n_.y)*.5+.5,n_.z),1.)*.18)*(1.+.35*mfDay)+mfLamps(${at},n_));}\n#else\nif(mfPoolAt.z>0.)reflectedLight.indirectDiffuse+=${diffuse}*mfLamps(${at},inverseTransformDirection(normal,viewMatrix))*.7;\n#endif\nreflectedLight.indirectDiffuse*=mfAir;\n`;

// What a surface throws back: the city around it, as sharp as it is smooth, and the sun. `F0`: how much it does head on.
export const SHEEN = `
#ifdef FINE
uniform sampler2D mfMirror;uniform vec2 mfDots;uniform float mfFlat;
vec3 mfOpen(vec3 c){return c/max(1.-.4*max(c.r,max(c.g,c.b)),.02);}
vec3 sheen(vec3 n,vec3 v,vec3 F0,float rough){float in_=.2+.8*smoothstep(0.,.45,mfAir);if(mfOver>-9e3)return mfSeen(reflect(v,n),max(rough,.4))*F0*in_;float nv=clamp(-dot(n,v),.03,1.);vec3 r=reflect(v,n),F=F0+(max(vec3(1.-rough),F0)-F0)*pow(1.-nv,5.),h=normalize(toSun-v);float a=max(rough*rough,.003),a2=a*a,nh=max(dot(n,h),0.),d=nh*nh*(a2-1.)+1.,nl=max(dot(n,toSun),0.);return mix(mfSeen(r,rough),mfAiry(mfSeen(r,rough)),smoothstep(.12,.3,rough))*F*in_+sunlit*mfSun*mfLit*nl*min(a2/(3.1416*d*d)*.25/mix(max(nl*nv,.02),1.,a),24.)*F;}
// (Slabs of polished stone, 2.4 by 1.2, each a little of its own: its colour, how it leans and how smooth it is.)
void slabs(vec3 at,vec4 s,inout vec3 c,out vec3 lean,out float rough){
#ifdef NO_SLABS
lean=vec3(0.);rough=.3;return;
#endif
vec2 g=at.xz/vec2(2.4,1.2),w=fwidth(g);g.x+=.5*mod(floor(g.y),2.);vec2 id=floor(g),f=fract(g);float n=fract(sin(dot(id,vec2(12.9898,78.233)))*43758.5),m=fract(n*57.31);vec2 j=min(f,1.-f)*vec2(2.4,1.2);float px=max(w.x*2.4,w.y*1.2),seam=1.-smoothstep(.004,.010+px,min(j.x,j.y)),near=smoothstep(.55,.06,px);
vec4 vein=texture2D(grain,at.xz*.31+n*7.),fleck=texture2D(grain,at.xz*2.7+m*5.);c*=mix(1.,.90+.17*n,near)*(1.+.12*(vein.r-.5))*(1.+.22*(fleck.g-.5)*smoothstep(.10,.01,px))*(1.+s.b*.35*near);c=mix(c,c*vec3(1.03,1.,.95),step(.8,m)*near);c*=1.-.55*seam*near*min(1.,.02/max(px,.004)+.25);
lean=vec3((n-.5)*.006+(vein.b-.5)*.012,0.,(m-.5)*.006+(vein.a-.5)*.012)*near;rough=mix(.30,.20+.16*m+.22*(vein.g-.5)+.10*(fleck.g-.5),near)+.4*seam*near;
// (By evening it is wet: darker, and one long soft light in it, not many small ones.)
if(lamps>.5){c*=.46;lean*=.3;rough=mix(.36,.34+.08*m+.06*(vein.g-.5),near)+.3*seam*near;}}
// (A room behind each window, six metres wide: floor, ceiling with its lights, walls, a blind here and there. \`q\`: where on the wall, in rooms and storeys; \`d\`: the look, the same way, and inwards; \`on_\`: whether its lights burn.)
uniform highp sampler2DArray mfRooms;uniform float mfFurnished;
// (A room with furniture (furnished.js): the eye goes on through the window until it meets something, how deep each thing lies says the picture. Every second one is the other way round; no two have quite the same light.)
vec4 roomAt(vec3 h,float which,float lod){vec2 s=(h.xy-.5)*1.16/(1.16+max(h.z,0.));return textureLod(mfRooms,vec3(.5+s.x,.5-s.y,which),lod);}
vec3 furnished(vec2 q,vec3 d,float n,float on_,float px){vec2 p=fract(q);float which=floor(fract(n*71.7)*8.);if(fract(n*29.3)>.5){p.x=1.-p.x;d.x=-d.x;}vec3 t=vec3(mix(p.x,1.-p.x,step(0.,d.x))/max(abs(d.x),1e-4),mix(p.y,1.-p.y,step(0.,d.y))/max(abs(d.y),1e-4),.84/max(d.z,.02));float k=min(t.x,min(t.y,t.z)),lod=clamp(log2(px*512.)-.4,0.,7.);vec3 a=vec3(p,0.);
// (Walls, floor and ceiling are where the room ends anyway: only what stands or hangs well inside it stops the eye here.)
if(px<.05){float many=px<.006?24.:px<.018?16.:8.,was=0.,thick=.05+d.z*k/many;for(float i=1.;i<=many;i+=1.){float w=k*i/many;vec3 h=a+d*w;float deep=roomAt(h,which,lod).a*.84;if(h.z>deep+.004&&h.z<deep+thick){vec2 at_=abs((h.xy-.5)*(1.16+deep)/(1.16+h.z));if(max(at_.x,at_.y)<.475&&deep<.82){float x=was,y=w;for(int j=0;j<5;j++){float m=(x+y)*.5;vec3 g=a+d*m;if(g.z>roomAt(g,which,lod).a*.84+.004)y=m;else x=m;}k=y;break;}}was=w;}}
vec3 h=a+d*k,c=roomAt(h,which,lod).rgb;c*=c*4.;c*=mix(vec3(1.06,.98,.88),vec3(.92,1.,1.05),fract(n*17.3))*(.75+.6*fract(n*41.));
float day=mix(.95,.30,smoothstep(0.,.8,h.z/.84))*(1.-lamps*.985);c*=day+on_*mix(.40,.56,lamps);float blind=step(1.-.75*fract(n*23.)*step(.76,fract(n*5.)),p.y);return mix(c,vec3(.66,.66,.62)*((1.-lamps*.97)+vec3(1.,.8,.56)*on_*.35)*(.75+.25*step(.5,fract(p.y*14.))),blind*.9);}
vec3 rooms(vec2 q,vec3 d,float n,float on_,float px){float e_=clamp(px*2.5,.004,.16);if(mfOver>-9e3)return vec3(1.,.74,.44)*on_*mix(.12,.45,lamps)*(.5+fract(n*41.))+vec3(.10,.12,.12)*(1.-lamps);
#ifdef NO_ROOMS
return vec3(1.,.74,.44)*on_*.4;
#endif
if(mfFurnished>.5)return furnished(q,d,n,on_,px);
vec2 p=fract(q);float m=fract(n*71.7),deep=.7+.9*m;vec3 t=vec3(mix(p.x,1.-p.x,step(0.,d.x))/max(abs(d.x),1e-4),mix(p.y,1.-p.y,step(0.,d.y))/max(abs(d.y),1e-4),deep/max(d.z,.02));float k=min(t.x,min(t.y,t.z));vec3 h=vec3(p,0.)+d*k;float in_=h.z/deep;vec3 warm_=mix(vec3(1.,.74,.44),mix(vec3(1.,.88,.70),vec3(.62,.95,1.),step(.86,fract(n*3.7))),step(.55,fract(n*17.3))),wall=mix(vec3(.62,.60,.55),mix(vec3(.30,.52,.54),vec3(.66,.50,.34),step(.5,fract(n*13.))),.55*step(.4,fract(n*31.))),c;float lamp_=0.;
if(k==t.y){c=d.y>0.?wall*.8:mix(vec3(.34,.30,.26),vec3(.52,.50,.47),step(.5,fract(n*7.)));lamp_=d.y>0.?smoothstep(.17+e_,.17-e_,abs(fract(h.x*2.)-.5))*smoothstep(.30+e_*2.,.30-e_*2.,abs(fract(h.z*2.5)-.5)):0.;}else if(k==t.z){c=wall;c*=1.-.65*step(abs(h.x-.3-.4*n),.10)*step(h.y,.62);c=mix(c,vec3(.14,.42,.44),step(abs(h.x-.7+.3*m),.13)*step(abs(h.y-.55),.17));}else c=wall*.86;
float day=mix(.85,.16,smoothstep(0.,.8,in_))*(1.-lamps*.985);c*=day+warm_*on_*mix(.30,.62,lamps)*(.45+.75*h.y)*(.55+.45*fract(n*41.));c*=.55+.45*smoothstep(0.,.10,min(h.y,1.-h.y));c+=warm_*lamp_*on_*mix(1.2,3.2,lamps);float blind=step(1.-.75*fract(n*23.)*step(.68,fract(n*5.)),p.y);return mix(c,vec3(.66,.66,.62)*((1.-lamps*.97)+warm_*on_*.35)*(.75+.25*mix(step(.5,fract(p.y*14.)),.5,smoothstep(.006,.025,px))),blind*.9);}
// (The same room from far off: one tone, as bright and as warm as all of it together.)
vec3 room1(vec2 rm,float own){float n=fract(sin(dot(rm,vec2(12.9898,78.233))+own*91.)*43758.5),nf=fract(sin(rm.y*3.17+own*57.)*917.3),nb=fract(sin(dot(vec2(floor(rm.x/5.),rm.y),vec2(7.13,41.7))+own*33.)*5371.7),on_=step(1.-mix(.45,clamp(.07+.50*step(.84,nf)+.38*step(.80,nb),0.,.9),lamps),n);vec3 warm_=mix(vec3(1.,.74,.44),mix(vec3(1.,.88,.70),vec3(.62,.95,1.),step(.86,fract(n*3.7))),step(.55,fract(n*17.3)));return warm_*warm_*on_*mix(.16,.38,lamps)*(.55+.45*fract(n*41.))+vec3(.17,.19,.19)*(1.-lamps*.985);}
#endif`;

/** The great towers of the skyline (wider than 45 metres): every fifteen storeys a garden two storeys high, open to the air; and white walls by night, washed with warm light from every fourth storey. Drawn, not built. */
export const GREAT = (own) => `if(great_>.5){float row_=mod(floor(y_)+floor(${own}*13.),15.),q_=(row_+fract(y_))*.5,wide_=fwidth(y_)*.5;if(row_<1.5){float n_=texture2D(grain,vec2(x_*.61+${own}*5.,floor(y_/15.)*.37)).r*.6+texture2D(grain,vec2(x_*2.3,q_*.31+.4)).g*.5,leaf_=smoothstep(-.10,.10,n_*1.15-.12-q_),post_=mfLines(fract(x_*.5)-.5,.035,fwidth(x_)*.5);vec3 c_=mix(mix(vec3(.05,.085,.085),vec3(1.,.70,.40)*(.10+.34*q_),lamps),mix(vec3(.05,.17,.12),vec3(.30,.46,.33),smoothstep(.3,.8,n_))*(.10+dot(pearl,vec3(.45))+.10*lamps),leaf_*.9);c_=mix(c_,vec3(.42,.27,.09)*(.3+dot(pearl,vec3(.6))),post_*.8);c_+=vec3(1.,.76,.46)*smoothstep(.08+wide_*1.4,.0,abs(q_-.90))*mix(.15,1.3,lamps)/(1.+9.*wide_);outgoingLight=mix(c_,pearl,smoothstep(.05+wide_*.5,.03,q_));}}
if(s_<.5&&lamps>.5){float w_=fract(y_*.25);outgoingLight+=vDye*vec3(1.,.70,.42)*mix(w_*w_*w_*.34,.085,smoothstep(.15,.6,fwidth(y_)*.25))*(1.-pane);}`;
/** Water that falls (glass with the skin [metres across, 12]): white where it breaks up, clear between, and it runs down, the faster the finer. */
export const FALLS = `if(kind==1.&&vStuff.z>10.5){float x_=vStuff.y,y_=vAt.y,wide_=fwidth(x_);float a_=texture2D(grain,vec2(x_*.21+.013*sin(y_*.7+seconds),y_*.021+seconds*.115)).r,b_=texture2D(grain,vec2(x_*.63+.37,y_*.052+seconds*.27)).g,d_=texture2D(grain,vec2(x_*1.9,y_*.11+seconds*.52)).b;float w_=mix(smoothstep(.42,.68,a_*.55+b_*.35+d_*.18*smoothstep(.12,.02,wide_)),.48,smoothstep(.15,.9,wide_));diffuseColor.a=.16+.70*w_;outgoingLight=mix(vec3(.10,.42,.43),vec3(.90,.98,.98),w_)*(outgoingLight/max(vDye,vec3(.05)))*(.75+.45*w_)+vec3(.04,.22,.21)*lamps*w_;}`;
/** A thin shell with light behind it (OF.litshell, with the skin [how much light comes through, 0 to 1, where it lies between its ribs: a rib at every whole number]): ivory from outside, warm from within, brightest between the ribs, and honey-coloured where one looks along it. */
export const LITSHELL = `float g_=clamp(vStuff.y,0.,1.),w_=fwidth(vStuff.z),rib_=1.-smoothstep(.02,.10+w_,min(fract(vStuff.z),1.-fract(vStuff.z)))*smoothstep(.8,.2,w_),t_=1.-edge;vec3 thru_=mix(vec3(1.,.74,.44),vec3(1.,.50,.20),clamp(t_*t_*.9+.45*(1.-rib_)+.35*(1.-g_),0.,1.));outgoingLight=outgoingLight*vec3(1.02,.985,.93)+vDye*thru_*g_*g_*(.55+.45*rib_)*(.80+.30*near_.r)*mix(.22,1.65,lamps);`;
/** All that stands in the city, drawn with it: comes in the place of what look.js does to each kind. */
export const FINE_THINGS = `if(of_==16.){vec2 g=vAt.xz,w=vec2(seconds*.018,seconds*.031);vec4 a=texture2D(grain,g*.035+w*.6),b=texture2D(grain,g*.13-w*1.3),d=texture2D(grain,g*.55+w*2.9);float mid=smoothstep(260.,20.,off),near2=smoothstep(40.,4.,off);vec2 s=(a.ba-.5)*.026+(b.ba-.5)*.030*mid+(d.ba-.5)*.022*near2;vec3 n=normalize(vec3(-s.x,1.,-s.y)),r=reflect(look,n);r.y=abs(r.y);float f=.035+.965*pow(1.-clamp(-dot(n,look),0.,1.),5.);f=mix(f,1.,.10*lamps);
vec2 u=gl_FragCoord.xy/mfDots+vec2(n.x*.30,-n.z*1.5)*mix(1.,.5,smoothstep(30.,260.,off));vec3 c;if(abs(mfFlat-vAt.y)<.4){vec2 e=vec2(0.,.006+.010*smoothstep(4.,60.,off));c=mfOpen(texture2D(mfMirror,clamp(u,.002,.998)).rgb*.4+(texture2D(mfMirror,clamp(u+e,.002,.998)).rgb+texture2D(mfMirror,clamp(u-e,.002,.998)).rgb)*.3);}else c=mfSeen(r,.12);outgoingLight=mix(vDye*(outgoingLight*.8+vec3(.002,.004,.005))+mfTeal*(.75+.5*a.r),c,min(f*1.25,.96))+sunlit*mfSun*mfLit*pow(max(dot(n,normalize(toSun-look)),0.),900.)*1.5;}
else ${FALLS}
else if(kind==1.){vec3 n=N;float f=.05+.95*pow(1.-edge,5.);diffuseColor.a=clamp(mix(vStuff.z<8.?.92:.30,1.,f*1.2+.05),0.,1.);outgoingLight=vDye*(outgoingLight*.35+mfSeen(-N,.8)*.10)+mfClear(reflect(look,n))*f/max(diffuseColor.a,.3)*vec3(.9,1.,1.)+sunlit*mfSun*mfLit*pow(max(dot(reflect(look,n),toSun),0.),500.)*1.2;}
else if(kind==2.)outgoingLight=mix(outgoingLight*.8+vDye*(.32+.3*edge),vDye*4.,lamps);else if(kind==11.){float own_=1.;if(vStuff.z>2.)own_=mix(.05,1.,step(fract(floor(vStuff.w*255.+.5)*.0537+floor(vStuff.y+.5)*.37),.52));outgoingLight=vDye*mix(vStuff.z>1.5&&vStuff.z<1.9?6.5:1.4,4.2,lamps)*own_+vec3(.35)*dot(vDye,vec3(.33))*own_*lamps;outgoingLight*=lined();}
else if(kind==10.){float own=floor(vStuff.w*255.+.5)/255.,s_=floor(vStuff.z+.5);float flow_=step(3.5,s_);bool clear_=s_>2.5&&flow_<.5;if(s_>2.5)s_=1.;float great_=clear_||s_<.5||s_>1.5?0.:step(45.,vShow.z);flow_=max(flow_,great_);float x_=vStuff.y*vShow.z/6.,y_=vAt.y/4.4;y_+=flow_*(.55*sin(vStuff.y*2.+own*40.)+.30*sin(vStuff.y*5.+own*17.));float px=fwidth(x_),py=fwidth(y_);if(px>4.)px=.1;vec4 zone=textureLod(grain,vec2(vStuff.y*.11+own*3.7,vAt.y*.0016+own),0.);
float open_=s_<.5?smoothstep(.40,.52,zone.r+.10*sin(vAt.y*.021+own*40.)):s_<1.5?1.:0.,all_=step(.5,s_)*step(s_,1.5),low_=mix(.20,.12,all_),high_=mix(.92,.985,all_),band=1.-mfLines(y_-(high_+1.+low_)*.5,(1.-high_+low_)*.5,py),x4=x_*mix(4.,1.,flow_),px4=px*mix(4.,1.,flow_),bar=1.-mfLines(x4,mix(.075,.028,flow_),px4)*.92;if(s_<.5)band*=smoothstep(.0,.35,sin(floor(y_)*.9+own*17.)+.75);float pane=open_*band*bar,big_=max(px,py),far_=smoothstep(.35,1.1,big_),flat_=smoothstep(.06,.16,big_);
vec2 rm=floor(vec2(x_,y_)),pn=floor(vec2(x4,y_));float n=fract(sin(dot(rm,vec2(12.9898,78.233))+own*91.)*43758.5),nf=fract(sin(rm.y*3.17+own*57.)*917.3),nb=fract(sin(dot(vec2(floor(x_/5.),rm.y),vec2(7.13,41.7))+own*33.)*5371.7),j=fract(sin(dot(pn,vec2(39.3,11.1))+own*7.)*24634.6);
float chance=mix(.45,clamp(.07+.50*step(.84,nf)+.38*step(.80,nb),0.,.9),lamps),on_=step(1.-chance,n);chance=mix(.45,.22,lamps);
vec3 T=normalize(cross(vec3(0.,1.,0.),N)+vec3(1e-5)),B=cross(N,T);float s=dFdx(x_)*dot(dFdx(vAt),T)+dFdy(x_)*dot(dFdy(vAt),T)<0.?-1.:1.;vec3 d=vec3(dot(look,T)*s/6.,dot(look,B)/4.4,max(-dot(look,N),.02)/6.);
vec3 avg_=mix(vec3(.10,.12,.12)*(1.-lamps*.97),vec3(1.,.62,.32)*.30,mix(.25,chance,lamps)*.8),in_=avg_;if(flat_<1.)in_=rooms(vec2(x_,y_),d,n,on_,big_);
// (From about ten points a room on, a room is one tone of its own, and where two meet they run into each other over a point of the screen; far off all of them are one.)
if(flat_>0.&&far_<1.){vec2 f_=fract(vec2(x_,y_)),o_=vec2(f_.x<.5?-1.:1.,f_.y<.5?-1.:1.),e_=clamp(.5-min(f_,1.-f_)/max(vec2(px,py),1e-4),0.,.5);vec3 t_=room1(rm,own)*(1.-e_.x);if(e_.x>0.)t_+=room1(rm+vec2(o_.x,0.),own)*e_.x;if(e_.y>0.)t_=t_*(1.-e_.y)+(room1(rm+vec2(0.,o_.y),own)*(1.-e_.x)+room1(rm+o_,own)*e_.x)*e_.y;in_=mix(in_,t_*mix(.72+.56*f_.y,1.,smoothstep(.15,.4,py)),flat_);}in_=mix(in_,avg_*(1.+1.5*lamps*smoothstep(400.,1100.,off)),far_);
vec3 n2=normalize(N+(T*(j-.5)+B*(fract(j*17.)-.5))*.022*(1.-smoothstep(.05,.2,px4)));float f0_=clear_?.09:mix(.09,.30,mfDay),f=f0_+(1.-f0_)*pow(1.-edge,5.);vec3 seen=mfSeen(reflect(look,n2),.20+.12*far_);in_*=1.-.4*mfDay;vec3 glass=in_*mix(vec3(.62,.92,.95),vec3(.98,.93,.80),lamps*.8)*(1.-f)*.85+seen*f*mix(vec3(.86,1.,1.02),vec3(.84,1.04,1.12),mfDay)+sunlit*mfSun*mfLit*min(pow(max(dot(reflect(look,n2),toSun),0.),mix(900.,160.,flat_))*mix(20.,3.6,flat_),12.);
glass*=mix(.55+.45*smoothstep(high_,high_-.14,fract(y_)),1.,smoothstep(.1,.4,py));float t=1.-edge;vec3 pearl=outgoingLight*mix(vec3(1.),vec3(1.03,.985,.96)+.055*cos(6.2832*(t*1.2+zone.g*.8+vec3(0.,.33,.67))),.8);
pearl*=1.-.22*(1.-smoothstep(.0,.03+px,min(fract(x_*.25),1.-fract(x_*.25))))*smoothstep(.6,.1,px)-.16*(1.-smoothstep(.0,.04+py,min(fract(y_*.25),1.-fract(y_*.25))))*smoothstep(.6,.1,py);pearl+=sheen(N,look,vec3(.04),.34);
// (Far off by evening a white wall is dim, and what shines from its windows lies on it.)
if(lamps>.5){float o_=smoothstep(400.,1100.,off);pearl=mix(pearl,pearl*.62+vec3(1.,.62,.32)*.055*step(1.-.30-.35*step(.6,nf),fract(n*3.1+.2)),o_*.8);}
if(all_>.5&&!clear_)pearl=mix(pearl,pearl*.35,.8);if(clear_){float a=.16+.84*f;diffuseColor.a=mix(1.,a,pane);glass=(seen*f+vDye*outgoingLight*.05+sunlit*mfSun*mfLit*pow(max(dot(reflect(look,N),toSun),0.),600.)*6.)/max(a,.2);}
outgoingLight=mix(pearl,glass,pane);${GREAT("own")}float led=step(.60,own)*all_*lamps*mfLines((y_+floor(own*50.)-.075)/7.,.045/7.,py/7.);outgoingLight+=led*(clear_?0.:1.)*vec3(.10,.95,.92)*2.2;}
else if(kind==17.){${LITSHELL}outgoingLight+=sheen(N,look,vec3(.045),.34);}
else if(kind!=3.&&kind!=5.&&kind!=8.){vec3 s=sheen(N,look,of_==15.?vec3(.92):F0_,clamp(rough_,.06,.95));
if(of_==14.&&lamps>.5){vec3 to_=vec3(look.x,0.,look.z)*.045;s=(s+sheen(normalize(N+to_),look,F0_,rough_)+sheen(normalize(N-to_),look,F0_,rough_))*.3333;}
// (Gold stays gold: under a teal sky it would else mirror nothing but dark green.)
if(of_==15.)s=(mix(s,vec3(dot(s,vec3(.3,.5,.2))),.78)+mix(.10,.035,lamps))*F0_*1.1;float t=1.-edge;outgoingLight+=s*(kind==4.&&of_!=15.?mix(vec3(1.),vec3(1.05,.97,.93)+.12*cos(6.2832*(t*1.3+vStuff.z*.7+vec3(0.,.33,.67))),.65):vec3(1.));
// (Polished paving mirrors the lamps too: where the look would go up to them, there the picture of all lamps' light is asked, and what is bright in it counts for more: a streak, not a fog.)
if(of_==14.&&mfWarm.x>1.01){float b_=max(0.,outgoingLight.b-max(outgoingLight.r,outgoingLight.g));outgoingLight=outgoingLight*.90+vec3(.14,.15,-.55)*b_;float pink=max(0.,min(outgoingLight.r,outgoingLight.b)-outgoingLight.g);outgoingLight-=vec3(.9,.1,.7)*pink;outgoingLight.r-=.85*max(0.,outgoingLight.r-outgoingLight.g-1.4*max(0.,outgoingLight.g-outgoingLight.b));} // (At dusk the sky would dye it all blue: the stone stays stone, neither blue nor rose. Turquoise and golden light stay as they are.)
if(of_==14.&&lamps>.5&&N.y>.8&&mfPoolAt.z>0.){vec3 r_=reflect(look,N);vec2 up_=r_.xz/max(r_.y,.07);vec3 g_=texture2D(mfPool,(vAt.xz+up_*3.3-mfPoolAt.xy)*mfPoolAt.zw).rgb*.65+texture2D(mfPool,(vAt.xz+up_*4.4-mfPoolAt.xy)*mfPoolAt.zw).rgb*.35;outgoingLight+=g_*mfWarm*smoothstep(1.2,6.5,dot(g_,vec3(.3,.55,.15)))*(.05+.75*pow(1.-clamp(-dot(look,N),0.,1.),4.))*smoothstep(170.,60.,off)*.62;}}`;

/** What far.js draws the whole city with, for reflections: as plain as it can be. `own`: its heap's uniforms (heap.js). */
export const farLook = (all, { set, turned, put, air }, own) => new ShaderMaterial({
  side: 2, extensions: { multiDraw: true }, uniforms: { ...all, ...own }, vertexShader: `${set}attribute vec3 dye;attribute vec4 stuff;varying vec3 vAt,vDye,vN;varying vec4 vStuff;varying float vWide;uniform float seconds,wind;void main(){vec3 transformed=position,n=normal;${turned}n=normalize(n/vec3(sizes.x,sizes.y,sizes.x));vN=vec3(ca_*n.x-sa_*n.z,n.y,sa_*n.x+ca_*n.z);${put}vAt=transformed;vDye=dye*dye*(stuff.x>2.5?dyes.rgb:vec3(1.));vStuff=vec4(stuff.xyz,dyes.w);vWide=sizes.x;gl_Position=projectionMatrix*viewMatrix*vec4(vAt,1.);}`,
  fragmentShader: `precision highp float;varying vec3 vAt,vDye,vN;varying vec4 vStuff;varying float vWide;uniform float mfOver,mfSun,mfDay;uniform vec3 mfBelow;uniform highp sampler2DShadow mfShade;uniform mat4 mfInto;${air}
  void main(){if(vAt.y<mfOver)discard;vec3 look=normalize(vAt-eye),N=normalize(vN);if(dot(N,look)>0.)N=-N;float kind=floor(vStuff.x+.5),s_=floor(vStuff.z+.5);if(s_>2.5)s_=1.;vec3 p=(mfInto*vec4(vAt+N*2.5,1.)).xyz;float lit=p.x<.01||p.y<.01||p.x>.99||p.y>.99?1.:texture(mfShade,p);
  vec3 light=sunlit*mfSun*max(dot(N,toSun),0.)*lit*.3183+mix(mfBelow*.5*(1.-lamps*.8)+rim*.12,mix(rim,top,.35),N.y*.5+.5)*(.62+.3*mfDay),c=vDye*light,r=reflect(look,N);r.y=abs(r.y);vec3 glass=skyAt(r)*(.10+.34*mfDay+(.75-.2*mfDay)*pow(1.-abs(dot(N,look)),3.))+vec3(.02,.10,.11)*light+sunlit*pow(max(dot(r,toSun),0.),90.)*lit*2.;
  if(kind==10.){float x=vStuff.y*vWide/6.,y=vAt.y/4.4+max(step(3.5,floor(vStuff.z+.5)),step(45.,vWide)*step(.5,s_)*step(s_,1.5))*(.55*sin(vStuff.y*2.+vStuff.w*40.)+.30*sin(vStuff.y*5.+vStuff.w*17.)),open_=s_<.5?smoothstep(.40,.52,texture2D(grain,vec2(vStuff.y*.11+vStuff.w*3.7,vAt.y*.0016+vStuff.w)).r+.10*sin(vAt.y*.021+vStuff.w*40.)):s_==2.?0.:1.;float px=fwidth(y),band=mix(smoothstep(.1,.25,fract(y)),s_<.5?.62:.86,smoothstep(.2,.6,px)),n=fract(sin(dot(floor(vec2(x,y)),vec2(12.9898,78.233))+vStuff.w*91.)*43758.5),nf=fract(sin(floor(y)*3.17+vStuff.w*57.)*917.3);glass+=lamps*vec3(1.,.72,.42)*mix(step(1.-(.07+.50*step(.84,nf)),n)*.55,.08,smoothstep(.4,1.5,max(px,fwidth(x))));c=mix(c,glass,open_*band);}else if(kind==1.)c=mix(glass,vDye*light,.25);else if(kind==11.||kind==2.)c=vDye*mix(1.4,5.,lamps);else if(kind==15.)c=vDye*(skyAt(r)*.8+sunlit*mfSun*pow(max(dot(r,toSun),0.),14.)*lit*.5);
  if(!(c.r+c.g+c.b<1e6))c=vec3(0.);gl_FragColor=vec4(clamp(hazed(c,vAt)*thick.z,0.,400.),1.);}`,
});
/** The same, only how far from the sun. */
export const farDepth = (all, { set, turned, put }, own) => new ShaderMaterial({ side: 2, extensions: { multiDraw: true }, uniforms: { ...all, ...own }, vertexShader: `${set}attribute vec4 stuff;uniform float seconds,wind;void main(){vec3 transformed=position;${turned}${put}gl_Position=projectionMatrix*viewMatrix*vec4(transformed,1.);}`, fragmentShader: "void main(){gl_FragColor=vec4(1.);}" });
/** The land itself, only how far from the sun: hills throw their shade over the plain. It bends as look.js landLook does. */
export const hillDepth = (all) => new ShaderMaterial({ side: 2, uniforms: { eye: all.eye }, vertexShader: "attribute float low;attribute float level;uniform vec3 eye;void main(){vec3 at=position+modelMatrix[3].xyz;float s=64.*exp2(level),d=distance(at,eye);gl_Position=projectionMatrix*viewMatrix*vec4(at.x,mix(position.y,low,smoothstep(s*1.4,s*2.05,d))+modelMatrix[3].y,at.z,1.);}", fragmentShader: "void main(){gl_FragColor=vec4(1.);}" });
/** What lies under all of it, to the horizon, in a reflection: the sea, or the ground's own colour. */
export const belowLook = (all, air, ground) => new ShaderMaterial({ side: 2, uniforms: { ...all, ground: { value: ground } }, vertexShader: "varying vec3 vAt;void main(){vAt=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(vAt,1.);}", fragmentShader: `precision highp float;varying vec3 vAt;uniform vec3 ground;${air}void main(){vec3 v=normalize(vAt-eye);float f=.03+.97*pow(1.-abs(v.y),5.);vec3 c=mix(ground,skyAt(vec3(v.x,abs(v.y),v.z)),min(f,.8));gl_FragColor=vec4(hazed(c,vAt)*thick.z,1.);}` });
