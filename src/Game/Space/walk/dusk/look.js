/*! Open Historia — what the Velune build with: silk, paper, pale wood and wings, and amber lamps in the dusk © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// More kinds for ../stuff.js (its `extra`). Cream, lavender and dusk violet; the only light is amber. The sky is always just after sunset; `dusk` says how late (0 early, 1 deep).
import { KIND } from "../shapes.js";


/** `silk`: walls of paper and silk on ribs, lit from inside; `wing`: roofs and sails like their own wings; `wood`; `down`: soft trim; `floor`: the paving; `rock`: the island; `moss`: its soft ground; `strand`: hanging leaves; `petal`; `gauze`: curtains; `moth`. */
export const DUSK = Object.freeze({ silk: 84, wing: 85, wood: 86, down: 87, floor: 88, rock: 89, moss: 90, strand: 91, petal: 92, gauze: 93, moth: 94 });
export const HUES = Object.freeze({ cream: "#efe6d2", lavender: "#b7a6cf", violet: "#5b4a72", amber: "#f0a63c", wood: "#c9b08a", rock: "#7d6f8d", moss: "#6d5f86" });

const LIT = "vec3(1.,.50,.13)", SKY_ = `uniform float dusk;
vec3 duskTo(vec3 d){float u=d.y,s=max(0.,dot(normalize(d.xz+1e-5),normalize(toSun.xz+1e-5))*.5+.5),near_=pow(s,2.2);vec3 high=mix(vec3(.115,.090,.235),vec3(.030,.026,.080),dusk),mid=mix(vec3(.40,.285,.50),vec3(.135,.095,.215),dusk),low=mix(mix(vec3(.50,.33,.50),vec3(1.15,.56,.26),near_),mix(vec3(.18,.115,.235),vec3(.62,.27,.13),near_),dusk);
float t=clamp(abs(u),0.,1.);vec3 c=mix(low,mid,smoothstep(0.,.26,t));c=mix(c,high,smoothstep(.12,.85,t));return (u<0.?mix(c,mid*.62,smoothstep(0.,-.35,u)):c)*mix(.46,.36,dusk);}
vec3 seenDusk(vec3 c,vec3 at,vec3 eye){vec3 v=at-eye;float l=length(v);vec3 d=v/l;return mix(c,duskTo(normalize(vec3(d.x,d.y*.5+.03,d.z)))*.92,1.-exp(-max(0.,l-12.)*.00125));}
`;
export const SKY = SKY_;
const KINDS = `
#define ROUND(s,o) (texture2D(grain,vAt.zy*(s)+(o))*ww_.x+texture2D(grain,vAt.xz*(s)+(o))*ww_.y+texture2D(grain,vAt.xy*(s)+(o))*ww_.z)
vec3 ww_=pow(an,vec3(3.));ww_/=ww_.x+ww_.y+ww_.z;
if(k==84.){// Paper in tall panels between thin ribs; q.x counts panels, q.y is 0 to 1 up the storey. Luck above .85: a dark loft where they sleep.
 float f=fract(q.x)-.5,id=floor(q.x),px=fwidth(q.x),far_=smoothstep(.08,.4,px);float on=step(luck,.85)*(.55+.45*dice(vec2(id,luck*37.)));vec4 pap=ROUND(.55,.1),big=ROUND(.12,.4);c*=.86+.18*pap.r+.10*(big.r-.4);
 float rib=smoothstep(.055+px,.030,abs(abs(f)-.5)),row=abs(fract(q.y*4.+.5)-.5),py=fwidth(q.y*4.),lath=smoothstep(.022+py,.008,row);
 // (Long fibres in the paper, and where it was folded.)
 float fib=smoothstep(.030,.0,abs(ROUND(.42,.7).r-.5))*.6+smoothstep(.024,.0,abs(ROUND(.95,.2).r-.52))*.5,fold=abs(fract(q.y*2.+.13*sin(id*5.)+f*.35)-.5);fib*=close;c*=1.-.16*fib;lean.y+=.10*smoothstep(.05,.0,fold)*close;
 // (Now and then somebody's shape or a leaning shelf stands between the lamp and the paper.)
 float shade=0.;float who=dice(vec2(id*.5,luck*71.));vec2 h=vec2(f+(who-.5)*.4,q.y);if(who>.52){float body=max(abs(h.x)*2.4-(.34-.25*h.y),h.y-.52),head=length((h-vec2(0.,.60))*vec2(1.6,1.))-.085,wings=max(abs(h.x)-.42*smoothstep(.75,.3,h.y)*smoothstep(.0,.25,h.y),h.y-.68);shade=max(smoothstep(.06,-.05,min(body,head)),.45*smoothstep(.06,-.05,wings));}
 if(who<.30){float n_=floor(f*7.),h_=.10+.16*dice(vec2(n_,id+luck*9.));vec2 g_=vec2(fract(f*7.)-.5,q.y-.09);float pot=max(abs(g_.x)-.34*(.7+.3*sin(g_.y*40.+n_*2.)),abs(g_.y-h_*.4)-h_*.5),shelf=abs(q.y-.075)-.012;shade=max(shade,.8*smoothstep(.05,-.05,min(pot,shelf*4.)));}
 float up=q.y,lamp_=exp(-pow((up-.46)*2.5,2.))*(.70+.42*exp(-f*f*7.));c*=vec3(.40,.31,.27);vec3 in_=mix(vec3(.50,.115,.012),vec3(.98,.345,.052),lamp_);glow=in_*(.07+.72*lamp_*lamp_)*on*(1.-.78*shade)*(.80+.35*pap.g)*(1.-.22*fib)*(1.-.20*smoothstep(.035,.0,fold)*close)*(1.-.75*max(rib,lath*.55));
 if(luck>.85){c=mix(vec3(.075,.055,.12),vec3(.13,.10,.19),big.r)*(.8+.4*pap.r);glow=vec3(.05,.02,.01)*lamp_;}
 vec3 bar_=vec3(.30,.20,.115)*(.8+.4*fine.r);c=mix(c,bar_,max(rib,lath*.7)*(1.-far_*.6));lean.x=sin(f*3.14)*.12;rough_=.82;bump_=.05;}
else if(k==85.){// A wing: q.x from -1 to 1 across, q.y from its root to its edge.
 float a=q.x,v=q.y,px=fwidth(q.x)+fwidth(q.y);vec4 n1=texture2D(grain,vec2(a*.35,v*.28)+luck*3.),n2=texture2D(grain,vec2(a*1.9,v*1.4)+luck);float w=v+.05*(n1.r-.45)*2.+.018*sin(a*26.);
 float pa=luck>.98?0.:floor(luck*3.1);// Three patterns: cream with great eyes, lavender with a row of moons, tawny with clear windows.
 vec3 cream=vec3(.80,.715,.575),tan_=vec3(.46,.285,.125),lav=vec3(.40,.31,.56),vio=vec3(.085,.060,.145),pale=cream;if(pa>.5&&pa<1.5){cream=vec3(.47,.385,.60);lav=vec3(.215,.155,.34);tan_=vec3(.76,.67,.54);}else if(pa>1.5){cream=vec3(.52,.375,.235);lav=vec3(.77,.68,.54);tan_=vec3(.20,.125,.13);}c=cream*(.86+.22*n2.r);
 c=mix(c,lav,.75*smoothstep(.34,.18,w)*(.6+.6*n1.g));c=mix(c,tan_,.85*smoothstep(.40,.44,w+.03*sin(a*9.))*smoothstep(.52,.48,w+.03*sin(a*9.)));c=mix(c,lav,.80*smoothstep(.66,.72,w)*smoothstep(.86,.82,w));c=mix(c,tan_*.9,.8*smoothstep(.845,.86,w)*smoothstep(.89,.875,w));c=mix(c,vio,smoothstep(.885,.905,w+.028*abs(sin(a*17.))));c=mix(c,cream,smoothstep(.965,.985,w));
 if(pa<.5){// (Its eye.)
 vec2 e=vec2((a-(fract(luck*31.)>.5?.34:-.34))*(.55+.5*v),(v-.61)*1.05);float d_=length(e)+.008*(n2.g-.5);c=mix(c,vio,smoothstep(.150,.142,d_));c=mix(c,cream,smoothstep(.122,.114,d_));c=mix(c,vec3(.72,.36,.075),smoothstep(.096,.088,d_));c=mix(c,vio*.6,smoothstep(.058,.050,d_));c=mix(c,cream,smoothstep(.016,.010,length(e-vec2(.018,.020))));}
 else if(pa<1.5){vec2 e=vec2((fract(a*3.)-.5)/3.*(.55+.5*v),v-.765);float d_=max(length(e)-.052,.040-length(e-vec2(0.,.030)));c=mix(c,pale,smoothstep(.006,-.004,d_));}
 else{vec2 e=vec2((abs(a)-.40)*(.55+.5*v),(v-.56)*.62);float d_=length(e)+.010*(n2.g-.5);c=mix(c,tan_,smoothstep(.105,.097,d_));c=mix(c,pale*1.05,smoothstep(.078,.070,d_));}
 // (Veins that spread from the root, and fine scales like dust.)
 float vn=abs(fract(a*4.5*(1.+.25*sin(a*2.))+.5)-.5)/4.5,vein=smoothstep(.016+px*.4,.006,vn*(.35+v))*smoothstep(1.4,.2,px*20.);c=mix(c,vec3(.27,.175,.10),vein*.75);c*=.90+.16*texture2D(grain,q*vec2(6.,7.)).r;lean.x+=(smoothstep(.02,.0,vn)-.3)*.10;
 float through=max(0.,dot(-N,toSun));glow=c*(vec3(1.,.55,.25)*through*.55*(1.-dusk*.6)+${LIT}*.30*smoothstep(.75,.0,v)*step(luck,.96));rough_=.72;bump_=.03;}
else if(k==86.){float px=max(fwidth(q.x),fwidth(q.y));float gr=texture2D(grain,vec2(q.x*1.6,q.y*.09)+luck).r,g2=ROUND(.09,.2).r;float ln=sin(q.x*38.+gr*9.)*.5+.5;c*=.70+.30*g2+.22*(gr-.4)+.10*(ln-.5)*smoothstep(.06,.01,px);rough_=.58+.2*fine.r;bump_=.05;}
else if(k==87.){float n_=ROUND(1.6,.0).g,n2=ROUND(.45,.2).r;c*=.72+.40*n2+.22*n_;c+=.10*pow(max(0.,1.-abs(dot(N,look))),2.);rough_=1.;bump_=1.1;}
else if(k==88.){// Pale stone in rings of feathers, and round the middle eight great eyes laid in.
 float r=length(q),a=atan(q.y,q.x),px=max(fwidth(q.x),fwidth(q.y)),R=1.30,row=floor(r/R),y=fract(r/R),cnt=max(5.,floor((row+.5)*R*6.2832/.62)),lean_=mod(row,2.)*2.-1.,t=a/6.2832*cnt+lean_*y*1.05,ca=floor(t),x=fract(t);vec2 id_=vec2(mod(ca,cnt),row);float wide_=(row+.5)*R*6.2832/cnt,side_=min(x,1.-x)*wide_,best=1.-2.*min(y,1.-y);
 float one=dice(id_+luck*17.),gone=smoothstep(.06,.4,px);vec3 st=one<.16?vec3(.20,.15,.29):one<.55?vec3(.40,.345,.30):vec3(.31,.265,.36);st*=.78+.36*mid.r+.12*(fine.r-.5);st*=1.-.10*(1.-gone)*smoothstep(.4,1.,abs(fract(x*4.)-.5)*2.);st=mix(st,vec3(.105,.078,.135),max(smoothstep(.022+px*.5,.008,side_),smoothstep(.966-px,.985,best))*.85*(1.-gone));c=mix(st,vec3(.32,.275,.31)*(.8+.4*mid.r),gone);
 if(luck<.15){float s8=6.2832/8.,b=mod(a+s8*.5,s8)-s8*.5;vec2 e=vec2(cos(b)*r-22.,sin(b)*r);float d_=length(e*vec2(.86,1.));vec3 w_=vec3(.62,.54,.42),v_=vec3(.15,.11,.22),m_=vec3(.36,.20,.075);float t=fwidth(d_);vec3 eye_=d_<1.3?v_*.7:d_<2.5?m_:d_<3.1?w_:v_;float in_=smoothstep(4.0+t,4.0,d_);c=mix(c,eye_*(.8+.4*mid.r)*(1.-.3*smoothstep(.022+px*.5,.008,side_)),in_);float hoop=min(min(abs(r-15.),abs(r-30.)),abs(r-34.4));c=mix(c,mix(v_,w_*.8,smoothstep(.07+px,.05,hoop)),smoothstep(.26+px,.22,hoop));}
 rough_=.50+.28*fine.r;bump_=.10;}
else if(k==89.){float bed_=vAt.y/3.4+ROUND(.03,.0).r*2.2,f=fract(bed_);c*=.55+.35*dice(vec2(floor(bed_),2.))+.50*(ROUND(.06,.3).r-.3);c*=1.-.45*smoothstep(.16,.0,f);rough_=.95;bump_=.9;}
else if(k==90.){float n1=ROUND(.35,.0).g,n2=mid.r;c=mix(c*.72,mix(c*1.25,vec3(.42,.36,.44),.5),n2);c=mix(c,vec3(.255,.215,.335),.6*smoothstep(.46,.62,wide.r+.25*(n2-.45)));c*=.62+.70*n1;c=mix(c,vec3(.50,.44,.42),smoothstep(.66,.78,fine.r)*.4*close);rough_=1.;bump_=1.2;}
else if(k==91.){c*=.62+.55*q.y+.25*(mid.r-.4);glow=c*max(0.,dot(-N,toSun))*.45*vec3(1.2,.7,.5)*(1.-.6*dusk);rough_=.75;}
else if(k==92.){float v=q.y;c=mix(c,c*.55,smoothstep(.45,.0,v));c*=.88+.12*sin(q.x*30.);glow=${LIT}*(.42*smoothstep(.55,.0,v))+c*.03;rough_=.7;}
else if(k==93.){float w=sin(q.x*7.+2.*sin(q.x*2.3+luck*9.)+q.y*.7)*.5+.5;c*=.75+.35*w;c*=.5;glow=vec3(.80,.26,.045)*(.14+.34*w)*exp(-pow((q.y-1.3)*.55,2.));lean.x=(w-.5)*.5;rough_=.85;}
else if(k==94.){float e=abs(q.x);c=mix(vec3(.62,.54,.44),vec3(.33,.25,.48),smoothstep(.55,.9,e));c=mix(c,vec3(.10,.07,.15),smoothstep(.035,.02,abs(length(vec2(e-.55,q.y-.5))-.13)));glow=c*.10+${LIT}*.16*smoothstep(.8,.1,e);rough_=.8;}
`;
export const VELUNE = Object.freeze({ key: "dusk", uses: [KIND.sign], head: SKY_, kinds: KINDS, seen: "seenDusk", chips: 0 });
