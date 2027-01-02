/*! Open Historia — made worlds: what the trial street of the Ordin is made of © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Brushed steel, cast stone with water running down it, black lacquer, cloth, glass one can't see through: surfaces of their own for the shapes of ordinKit.js, drawn inside the engine's own look for things (look.js).
// Everything here lies square to the street and never moves, so each surface is laid by where a point is in the world: nothing stretches, and two shapes beside each other go on into one another.
// A surface mirrors what shines along the street (the armoury's window, the tram, the lines in the ground and under the brow) by sums and not by a picture, so steel gets its long soft lights for next to nothing.
import { Vector4 } from "three";
import { OF } from "../net.js";
import { ARMOURY, ROOFS, STREET, TRAM } from "./ordinPlan.js";

const named = (code, u = 0) => Object.freeze({ kind: OF.metal, more: Object.freeze({ skin: () => [u, 20 + code] }) });
/** What box() and quad() of ordinKit.js take for a surface. `steel(1.6)`: with a seam every 1.6 metres. */
export const S = Object.freeze({ steel: (seam = 0) => named(1, seam), dark: (seam = 0) => named(2, seam), stone: named(3), pale: (seam = 0) => named(4, seam), cloth: named(5), floor: named(6), black: named(7), stairs: named(3), /** White with a lamp near: `lit(u, v)` says how far off the lamp is, 0 to 1. */ lit: (lit) => Object.freeze({ kind: OF.metal, more: { skin: (u, v) => [lit(u, v), 28] } }) });

/** The roofs the rain doesn't come through, for a shader: open_(p) is 1 under the open sky. */
export const roofs = () => ({ roofAt: { value: ROOFS.map(([a, b, c, d]) => new Vector4(a, b, c, d)) }, roofUp: { value: ROOFS.map((one) => one[4]) } });
export const ROOF = `uniform vec4 roofAt[${ROOFS.length}];uniform float roofUp[${ROOFS.length}];float open_(vec3 p){float k=1.;for(int i=0;i<${ROOFS.length};i++){vec4 r=roofAt[i];if(p.x>r.x&&p.z>r.y&&p.x<r.z&&p.z<r.w&&p.y<roofUp[i])k=0.;}return k;}`;
const f = (v) => Number(v).toFixed(3), glassy = TRAM.x + TRAM.half;
/** What shines along the street, as a look `r` from `p` meets it: a wall of light behind the armoury's glass, the tram's windows, three long lines. `w`: how rough what it is seen in is. */
export const SHINES = `float band_(float x,float a,float b,float w){return smoothstep(a-w,a+w,x)*(1.-smoothstep(b-w,b+w,x));}
float line_(vec3 p,vec3 r,vec2 at,float z0,float z1,float wide,float w){vec2 d=at-p.xy;float l=max(length(r.xy),1e-3),t=dot(d,r.xy)/(l*l);if(t<=0.)return 0.;float off_=abs(d.x*r.y-d.y*r.x)/l,s=wide+w*t*.55,z=p.z+r.z*t;return wide/s*exp(-off_*off_/(s*s))*band_(z,z0,z1,.5+w*t);}
/* (What the tree of light throws on what stands round it.) */
vec3 treeLit_(vec3 p,vec3 n){if(p.z<2.)return vec3(0.);vec3 d=vec3(0.,11.,46.)-p;float l=dot(d,d);return vec3(.80,.91,1.)*(.30+.70*max(0.,dot(n,d/sqrt(l))))*330./(l+90.)*smoothstep(2.,9.,p.z);}
vec3 shines_(vec3 p,vec3 r,float w){vec3 c=vec3(0.);
if(r.x>.01&&p.x<${f(STREET.east - 0.02)}){float t=(${f(STREET.east + 0.6)}-p.x)/r.x,y=p.y+r.y*t,z=p.z+r.z*t,s=.05+w*t*.5;float post=mix(.72,1.,smoothstep(.02,.10+s,abs(fract((z-(${f(ARMOURY.z0)}))/${f(ARMOURY.bay)})-.5)*-2.+1.));c+=vec3(1.,.985,.95)*.75*post*band_(y,${f(ARMOURY.low)},${f(ARMOURY.high - 0.4)},s)*band_(z,${f(ARMOURY.z1)},${f(ARMOURY.z0)},.1+s);}
if(r.x<-.01&&p.x>${f(glassy + 0.02)}){float t=(${f(glassy)}-p.x)/r.x,y=p.y+r.y*t,z=p.z+r.z*t,s=.05+w*t*.5;c+=vec3(1.,.97,.92)*.42*band_(y,1.05,2.85,s)*band_(z,${f(TRAM.z - TRAM.car * TRAM.cars)},${f(TRAM.z)},.1+s);}
if(p.z>-4.){/* (The tree of light, as a soft ball.) */vec3 q=(vec3(0.,11.5,46.)-p)/vec3(15.,7.5,11.),k=normalize(r/vec3(15.,7.5,11.));float b=dot(q,k),d2=dot(q,q)-b*b;if(b>0.)c+=vec3(.82,.92,1.)*.55*(1.-smoothstep(.55-w*.4,1.05+w,d2))/(1.+w*2.);}
c+=vec3(.97,.985,1.)*1.7*(line_(p,r,vec2(${f(STREET.kerb + 0.52)},.02),-700.,6.,.08,w)+line_(p,r,vec2(${f(STREET.east - 0.7)},5.05),${f(ARMOURY.z1 - 4)},6.,.07,w)+.6*line_(p,r,vec2(${f(STREET.east - 1.62)},6.9),${f(ARMOURY.z1 - 4)},6.,.03,w));return c;}`;

const HEAD = `${ROOF}\n${SHINES}
vec3 lot_(vec2 p){vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));q+=dot(q,q.yxz+33.33);return fract((q.xxy+q.yzz)*q.zyx);}
/* (Where two plates meet: \`x\` along them, one every \`long_\`; no thinner than a point of the screen, but fainter.) */
float seam_(float x,float long_,float px){float e=abs(fract(x/long_+.5)-.5)*long_;return (1.-smoothstep(.003,.005+px,e))*min(1.,.007/max(px,.002));}
/* (Drops that hang on it: how one leans the light, and whether there is one.) */
vec3 drops_(vec2 q,float cell,float much){vec2 g=q/cell,i=floor(g);vec3 a=lot_(i+17.);vec2 d=fract(g)-(.25+.5*a.xy);d.y*=mix(1.,.72,a.z);float r=.10+.16*a.z*a.z,l=length(d);float on=step(1.-much,fract(a.x*7.3+a.y*3.1))*(1.-smoothstep(r*.8,r,l));return vec3(d/r*on,on);}`;
const BODY = `if(of_==15.&&vStuff.z>19.5){float is_=floor(vStuff.z+.5)-20.,px_=1.;vec3 n_=normalize(cross(dFdx(vAt),dFdy(vAt)));if(dot(n_,look)>0.)n_=-n_;vec3 a_=abs(n_),U_,V_;vec2 q_;
if(a_.y>.72){q_=vAt.zx;U_=vec3(0.,0.,1.);V_=vec3(1.,0.,0.);}else if(a_.x>a_.z){q_=vAt.zy;U_=vec3(0.,0.,1.);V_=vec3(0.,1.,0.);}else{q_=vAt.xy;U_=vec3(1.,0.,0.);V_=vec3(0.,1.,0.);}
px_=max(length(dFdx(q_)),length(dFdy(q_)));float near2=smoothstep(.02,.004,px_),near3=smoothstep(.006,.0015,px_),wet_=open_(vAt+n_*.06),up2=step(.72,a_.y);
vec3 dye_=vDye,F_=vec3(.045),n2=n_;float rough2=.5,more_=1.;vec2 lean2=vec2(0.);vec4 big_=texture2D(grain,q_*.11),mid2=texture2D(grain,q_*.63+.3);float long2=vStuff.y;
if(is_<1.5){/* Brushed steel: fine scratches all one way, each plate brushed a little lighter or darker, drops and runs where it rains. */
 float b1=texture2D(grain,q_*vec2(.5,17.)).g-.5,b2=texture2D(grain,q_*vec2(1.7,53.)+.4).g-.5,hair=(b1*.9+b2*.8)*near2;vec3 each=lot_(vec2(floor((long2>0.?q_.x/long2:q_.x*.2)+.5),floor(q_.y*.3)));
 rough2=.30+.14*(big_.r-.5)+.10*hair+.05*(each.x-.5);F_=min(vDye*1.45+.04,vec3(.75))*(.90+.22*each.y)*(1.+.30*hair);dye_=vDye*.16;lean2.y=hair*.10+(mid2.a-.5)*.03;lean2.x=(mid2.b-.5)*.02;}
else if(is_<2.5){/* Black lacquer on metal. */ vec3 each=lot_(vec2(floor((long2>0.?q_.x/long2:q_.x*.2)+.5),3.));rough2=.34+.20*(big_.g-.5)+.06*(each.x-.5);F_=vec3(.055)+vDye*.25;dye_=vDye*(.8+.3*each.y);lean2=(mid2.ba-.5)*.03;}
else if(is_<3.5){/* Stone cast in tall boards: joints, the marks of the ties, water that has run down it for a very long time. */
 vec2 dx=dFdx(q_),dy=dFdy(q_);vec4 s1=textureGrad(skins,vec3(q_/2.4,4.),dx/2.4,dy/2.4)-.5,s2=textureGrad(skins,vec3(q_/7.,14.),dx/7.,dy/7.)-.5;float run=texture2D(grain,vec2(q_.x*.83,q_.y*.011)).g*.6+texture2D(grain,vec2(q_.x*3.1,q_.y*.035+.2)).r*.5,damp=smoothstep(.44,.66,run+.12*s1.b)*(1.-up2);
 vec3 each=lot_(floor(vec2(q_.x/1.2,q_.y/3.6)));vec2 tie=abs(fract(q_/vec2(1.2,1.8))-.5)*vec2(1.2,1.8);float hole=(1.-smoothstep(.018,.024+px_,length(tie-vec2(.35,.5))))*near2;
 dye_=vDye*1.5*(1.+1.5*s1.b+.5*s2.b)*(.86+.28*each.x)*mix(1.,.50,damp*wet_);dye_*=1.-.55*max(seam_(q_.x,1.2,px_),seam_(q_.y,3.6,px_))-.6*hole;rough2=mix(.62,.20,damp*wet_)+.3*s1.b;lean2=s1.rg*.55*mix(1.,.35,damp)*smoothstep(.05,.008,px_);F_=vec3(mix(.04,.075,damp));}
else if(is_<4.5){/* White enamel. */rough2=.26+.16*(big_.g-.5);dye_*=.94+.12*mid2.r;lean2=(mid2.ba-.5)*.014;}
else if(is_<5.5){/* Woven cloth. */vec2 w_=sin(q_*vec2(1900.,1900.))*smoothstep(.0011,.0004,px_);rough2=.95;F_=vec3(.02);dye_*=(.86+.28*mid2.r)*(1.+.25*w_.x*w_.y*near3);}
else if(is_<6.5){/* A floor of small grains, trodden smooth. */float fl=texture2D(grain,q_*23.).g,f2=texture2D(grain,q_*41.+.5).r;dye_*=1.+near2*(.5*smoothstep(.60,.68,fl)-.45*smoothstep(.62,.7,f2));dye_*=1.-.4*max(seam_(q_.x,1.3,px_),seam_(q_.y,.75,px_));rough2=.24+.16*(big_.r-.5);F_=vec3(.05);}
else if(is_<7.5){/* Black glass. */rough2=.05;F_=vec3(.055);dye_*=.35;}
else{/* White with a lamp close by. */rough2=.6;}
if(long2>0.&&is_<4.5){float s_=seam_(q_.x,long2,px_);dye_*=1.-.7*s_;F_*=1.-.75*s_;}
/* Rain on it: beads near by, threads that run down what stands upright, a film of water on what lies flat. */
if(wet_>.5&&is_!=3.&&is_<7.5){float k=smoothstep(.0045,.0012,px_);vec3 d1=drops_(q_,.021,.34)+drops_(q_*1.13+4.,.043,.22);vec4 th=texture2D(grain,vec2(q_.x*5.3,q_.y*.16+seconds*.03));float thread=smoothstep(.62,.72,th.g)*(1.-up2);lean2+=(-d1.xy*.55)*k+vec2(th.b-.5,0.)*.5*thread*near2;rough2=mix(rough2,.08,max(min(1.,d1.z)*k,thread*near2*.8));rough2=mix(rough2,rough2*.55,up2);}
n2=normalize(n_+U_*lean2.x+V_*lean2.y);float nv=clamp(-dot(n2,look),.03,1.);vec3 r_=reflect(look,n2),Fr=F_+(max(vec3(1.-rough2),F_)-F_)*pow(1.-nv,5.);
vec3 lamp_=mfLamps(vAt+n_*.3,n2),around_,back_;
#ifdef FINE
around_=mfAiry(mfSeen(n2,.93))*.70;back_=mfSeen(r_,clamp(rough2,.05,.95));back_=mix(back_,vec3(dot(back_,vec3(.3,.5,.2))),.55);
#else
around_=(rim*.30+top*.20)*(.6+.4*n2.y);back_=skyAt(vec3(r_.x,abs(r_.y)*.6+.1,r_.z))*.35;
#endif
back_+=shines_(vAt+n_*.02,r_,rough2);if(is_==1.)back_+=lamp_*.35;
outgoingLight=dye_*(around_+lamp_*1.15+treeLit_(vAt,n2)+sunlit*.10*max(0.,dot(n2,toSun)))+back_*Fr;
if(is_>7.5){float l_=1.-clamp(vStuff.y,0.,1.);outgoingLight=vDye*(.16+1.25*l_*l_+.25*l_)*(1.+.05*(mid2.r-.5))+back_*Fr*.2;}}`;

/** Before the engine's look for things is first made ready: our surfaces go into it. Gives nothing; what it is given is the scene's own `add`ed heaps. */
export const surfaced = (look) => {
  if (look.userData.ordin) return; look.userData.ordin = true; const was = look.onBeforeCompile, key = look.customProgramCacheKey(), END = "outgoingLight=wetted(outgoingLight,vAt);";
  look.onBeforeCompile = (s, r) => { was.call(look, s, r); Object.assign(s.uniforms, roofs()); if (!s.fragmentShader.includes(END)) throw new Error("the look for things has changed: ordinSkin.js finds no place in it"); s.fragmentShader = s.fragmentShader.replace("void main() {", `${HEAD}\nvoid main() {`).replace(END, `${BODY}\n${END}`); }; look.customProgramCacheKey = () => `${key}-ordin`; look.needsUpdate = true;
};
