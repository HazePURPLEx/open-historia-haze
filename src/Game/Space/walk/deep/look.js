/*! Open Historia — what the Naiun build with, and how things look through dark water © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// More kinds for ../stuff.js (its `extra`). Deep blue, mauve and sea blue; the only light is light blue and comes from inside. Water stands between everything: red goes first, blue last.
import { KIND } from "../shapes.js";
import { HEART } from "./plan.js";

/** `skin`: grown limbs with rows of small lights; `veil`: thin and lit from behind; `dome`: a clear shell with a room in it; `ribs`: light between dark ribs; `ice`; `coral`; `polyp`: its lit ends; `silt`; `scales`: the paving; `rock`; `weed`; `wing`: rays and fish. */
export const DEEP = Object.freeze({ skin: 72, veil: 73, dome: 74, ribs: 75, ice: 76, coral: 77, polyp: 78, silt: 79, scales: 80, rock: 81, weed: 82, wing: 83 });
export const HUES = Object.freeze({ deep: "#0e1c33", mauve: "#7a6796", sea: "#2f6fa8", light: "#7cd8f5", ice: "#a9d3e6", teal: "#2f7f86", pale: "#c79a96", silt: "#4a5a76", rock: "#46577a", weed: "#2f7f78" });

const LIT = "vec3(.20,.69,.92)", v3 = (row) => `vec3(${row.map((w) => w.toFixed(2)).join(",")})`;
export const WATER = `uniform float day;
vec3 waterTo(vec3 d){float u=d.y;vec3 low=vec3(.0014,.0042,.0100),mid=vec3(.0035,.0135,.032)*(.55+.75*day),up=vec3(.012,.072,.135)*(.25+1.1*day);vec3 c=mix(low,mid,smoothstep(-.6,.12,u));return mix(c,up,pow(smoothstep(.05,1.,u),1.7));}
// (The great tree shines through the water round it.)
vec3 auraTo(vec3 eye,vec3 d,float l){vec3 to=${v3(HEART)}-eye;float t=clamp(dot(to,d),0.,l);vec3 m=(eye+d*t-${v3(HEART)})*vec3(1.,.62,1.);return ${LIT}*.085*exp(-length(m)/17.)*(1.-exp(-t*.03))*exp(-t*.0045);}
vec3 seenDeep(vec3 c,vec3 at,vec3 eye){vec3 v=at-eye;float l=length(v);vec3 d=v/l;return c*exp(-vec3(.036,.0125,.0088)*l)+waterTo(d)*(1.-exp(-.0135*l))+auraTo(eye,d,l);}
`;
const KINDS = `
#define ROUND(s,o) (texture2D(grain,vAt.zy*(s)+(o))*ww_.x+texture2D(grain,vAt.xz*(s)+(o))*ww_.y+texture2D(grain,vAt.xy*(s)+(o))*ww_.z)
vec3 ww_=pow(an,vec3(3.));ww_/=ww_.x+ww_.y+ww_.z;
if(k==72.){float turn_=dot(N,-look);vec3 mauve=vec3(.40,.17,.36),teal=vec3(.035,.150,.170),dark=vec3(.050,.045,.090);float m_=smoothstep(.15,.85,ROUND(.021,.3).r*.75+ROUND(.009,.0).g*.35);c=mix(dark,mix(teal,mauve,smoothstep(.25,.75,m_+.5*(turn_-.6))),.55+.45*turn_);c*=.80+.36*ROUND(.085,.37).r;
 // (Fine creases along the limb, darker in the hollows, and on its back a double row of small lights as deep fish have them.)
 float px=max(fwidth(q.x),fwidth(q.y)),wv=ROUND(.031,.0).r*5.+ROUND(.11,.0).r*1.6,cr=sin(q.x*8.5+wv*1.7)*.6+sin(q.x*19.+wv*3.1+1.)*.4,see=smoothstep(.10,.015,px)*smoothstep(.08,.45,luck);c*=1.-(.10-.10*cr)*see;lean.x+=(cos(q.x*8.5+wv*1.7)*.06+cos(q.x*19.+wv*3.1+1.)*.05)*see;
 rough_=.30+.22*fine.r;bump_=.05;
 if(luck>.6&&px<.25){float s=.46,row=floor(q.y/s),set_=floor(row/9.),in_=row-set_*9.,on=step(.5,dice(vec2(set_,2.)))*step(in_,3.+4.*dice(vec2(set_,5.)));vec2 p=vec2(q.x,(fract(q.y/s)-.5)*s);float big=mix(.075,.028,in_/8.),d_=length(p),spot_=smoothstep(big+px*.7,big-px*.3,d_)*min(1.,big*1.6/max(px,1e-4));glow=${LIT}*(spot_*1.9+.05*exp(-d_*d_*30.))*on*smoothstep(4.,7.,q.y)*smoothstep(.6,.8,luck);}}
else if(k==73.){float turn_=abs(dot(N,look)),wv=ROUND(.017,vec2(0.,seconds*.0012)).r,w2=ROUND(.05,vec2(0.,-seconds*.002)).g,px=fwidth(q.x),f1=sin(q.x*2.1+wv*7.)*.5+.5,f2=sin(q.x*6.7+wv*11.+w2*2.)*.5+.5,f3=mix(.5,sin(q.x*21.+w2*9.)*.5+.5,smoothstep(.12,.02,px));float in_=.50*f1+.32*f2+.18*f3;vec3 one=mix(vec3(.012,.040,.15),vec3(.045,.27,.47),in_);one=mix(one,vec3(.21,.12,.40)*(.5+.8*in_),smoothstep(.40,.75,ROUND(.012,.6).r)*.75);glow=one*(.55+1.0*turn_)+${LIT}*pow(f3*f2,3.)*.16;c=vec3(.03,.05,.09);rough_=.34;lean.x=(f1-.5)*.25;bump_=.03;}
else if(k==74.){float R=max(luck*16.,.5),H=R*.46,r_=min(length(q),R*.999);vec2 o2=normalize(vec2(N.x,N.z)+1e-5);vec3 p=vec3(o2.x*r_,H*sqrt(max(0.,1.-r_*r_/(R*R))),o2.y*r_),d=look;vec2 mid_=vAt.xz-p.xz;float own=dice(floor(mid_*.5+.5));vec3 sc=vec3(1./R,1./H,1./R);vec3 pu=p*sc*.999,du=d*sc;float A=dot(du,du),B=dot(pu,du),C_=dot(pu,pu)-1.,tOut=(-B+sqrt(max(0.,B*B-A*C_)))/A;
 float tf=d.y<-1e-3?-p.y/d.y:1e9,t=min(tOut,tf);vec3 in_=vec3(.012,.035,.065),s=p+d*t;float a_;
 if(tf<tOut){float rr=length(s.xz);a_=atan(s.z,s.x);float ring_=fract(rr/.9);in_=mix(vec3(.05,.12,.20),vec3(.12,.10,.22),step(.5,dice(vec2(floor(rr/.9),floor(a_*rr/.9)))))*(.7+.6*mid.r);in_*=1.-.5*smoothstep(.08,.0,min(ring_,1.-ring_));}else{float rib=abs(fract(atan(s.z,s.x)*1.9099)-.5);in_=mix(in_,vec3(.05,.045,.11),smoothstep(.42,.46,rib));}
 // (Inside: a lit column in the middle, and round it screens, couches and shelves.)
 for(int n=0;n<2;n++){float rad=n==0?R*.60:R*.085;float a=dot(d.xz,d.xz),b=dot(p.xz,d.xz),c_=dot(p.xz,p.xz)-rad*rad,D=b*b-a*c_;if(D<0.)continue;float root=sqrt(D);for(int m=0;m<2;m++){float th=(-b+(m==0?-root:root))/a;if(th<=0.||th>=t)continue;vec3 h=p+d*th;float an_=atan(h.z,h.x),cell_=an_*(n==0?1.4324:9.),id=floor(cell_),f=fract(cell_)-.5,w=dice(vec2(id,own*91.));
  if(n==1){t=th;s=h;in_=vec3(.03,.12,.18)*(.35+.65*texture2D(grain,vec2(an_*.4,h.y*.2-seconds*.01)).r);break;}
  float tall=w<.30?H*.62:w<.62?.95:w<.80?1.75:0.,wide_=w<.30?.46:w<.62?.40:.13;float over=h.y-tall*(1.-pow(abs(f)/wide_,4.)*.35);if(abs(f)<wide_&&over<0.){t=th;s=h;vec3 body=w<.30?mix(vec3(.10,.07,.20),vec3(.16,.13,.34),.5+.5*sin(an_*60.)):w<.62?vec3(.05,.17,.25):vec3(.03,.05,.09);in_=body*(.7+.6*mid.r);if(w<.30)in_+=vec3(.03,.10,.15);break;}}}
 float ls=length(s.xz);in_*=${LIT}*(2.6/(.5+.16*ls*ls)+.25)+.12;glow=in_*1.25;c=vec3(.015,.03,.05);glass_=1.;rough_=.08;bump_=0.;
 // (The clear shell has seams, as a jelly has them.)
 float seam=abs(fract(atan(p.z,p.x)*3.8197)-.5),wd=fwidth(q.x)+fwidth(q.y);glow*=1.-.55*smoothstep(.49-.08*wd/max(r_,.4),.5,seam)*step(.18*R,r_);}
else if(k==75.){float W=.72,f=abs(fract(q.x/W)-.5),px=fwidth(q.x)/W,gap=smoothstep(.27+px,.10-px,f);c=mix(vec3(.075,.060,.135)*(.7+.6*mid.r),vec3(.01,.02,.04),gap);float bar_=smoothstep(.10,.16,abs(fract(q.y/1.15)-.5));glow=mix(${LIT}*.30,vec3(.03,.10,.26),smoothstep(.02,.20,f))*gap*bar_*(.55+.6*wide.g+.3*mid.r);rough_=.36;bump_=.04;}
else if(k==76.){float turn_=abs(dot(N,look));vec3 in_=vec3(0.);vec3 dir=normalize(look-N*.55);
 // (Three sheets of flaws lie under its face, each deeper, so that it moves as he walks by.)
 for(int n=0;n<3;n++){vec3 s=vAt+dir*(.10+.22*float(n));float a=dot(vec3(texture2D(grain,s.zy*.33+luck).r,texture2D(grain,s.xz*.33+luck).r,texture2D(grain,s.xy*.33+luck).r),ww_),b=dot(vec3(texture2D(grain,s.zy*.11+luck).g,texture2D(grain,s.xz*.11+luck).g,texture2D(grain,s.xy*.11+luck).g),ww_);in_+=(smoothstep(.045,.0,abs(a-.5))*.55+smoothstep(.5,.75,b)*.5)*exp(-.55*float(n));}
 float edge=pow(max(0.,1.-turn_),3.);c=mix(vec3(.05,.13,.20),vec3(.25,.40,.48),.3*in_.x+.4*edge);glow=mix(vec3(.022,.125,.21),vec3(.08,.38,.56),clamp(in_*.8,0.,1.))*(.45+.9*turn_)*(.65+.7*luck)+${LIT}*edge*.16;rough_=.10+.12*fine.g;bump_=.06;}
else if(k==77.){float hole=smoothstep(.56,.70,fine.g);c*=.62+.5*mid.r;c=mix(c,c*1.7+.02,hole*.6*close);c*=.55+.45*smoothstep(-.2,.9,vAt.y);rough_=.85;bump_=.8;}
else if(k==78.){glow=vTint*(.75+.35*sin(seconds*.7+luck*40.+vAt.x));c=vTint*.4;rough_=.4;}
else if(k==79.){float rp=sin((g.x*.8+g.y*.35+mid.r*1.5)*4.2)*.5+.5,near_=smoothstep(40.,8.,off);c*=1.10+.30*(mid.r-.4)+.35*(wide.r-.4);c*=mix(1.,.74+.44*rp,near_*.7);c*=1.+.35*smoothstep(.45,.75,fine.g)*close;lean.x=cos((g.x*.8+g.y*.35+mid.r*1.5)*4.2)*.22*near_;rough_=.97;bump_=.5;if(an.y<.72){float bed_=vAt.y/2.1+mid.r*1.3;c=mix(c,vec3(.022,.034,.058)*(.7+.6*dice(vec2(floor(bed_),3.)))*(1.-.5*smoothstep(.14,.0,fract(bed_))),smoothstep(.72,.58,an.y));}}
else if(k==80.){// Scales of dark shell in rings round the middle of the place, each with a paler edge.
 float r=length(q),R=.80,px=max(fwidth(r),1e-4),best=0.;vec2 id_=vec2(0.);float d_=9.;for(int n=0;n<3;n++){float row=floor(r/(R*.5))+float(n)-1.;if(row<0.)continue;float cnt=max(6.,floor(row*3.2)),a=atan(q.y,q.x)/6.2832*cnt+.5*mod(row,2.),ca=floor(a+.5),x=(a-ca)*6.2832*max(r,.3)/cnt,y=r-row*R*.5;float d=length(vec2(x*.95,y));if(d<R*.775){d_=d/(R*.775);id_=vec2(mod(ca,cnt),row);break;}}
 float gone=smoothstep(.10,.5,px),one=dice(id_+luck*13.);vec3 sh=one<.10?vec3(.060,.045,.120):one<.55?vec3(.020,.050,.095):vec3(.028,.075,.115);sh*=.75+.5*mid.r;float rim_=smoothstep(.80,.93,d_);sh=mix(sh,vec3(.10,.19,.27),rim_*.6);c=mix(sh,vec3(.033,.066,.110),gone);c*=.85+.3*wide.r;lean.y=0.;float shine=.5+.5*sin(one*20.+dot(N,-look)*8.);c+=vec3(.012,.02,.035)*shine*(1.-gone);rough_=.26+.22*fine.r;bump_=.03;}
else if(k==81.){c*=.55+.7*mid.r+.25*(fine.g-.5);c*=1.-.4*smoothstep(.5,.8,wide.r);rough_=.9;bump_=1.;}
else if(k==82.){c*=.55+.5*mid.r+.5*smoothstep(0.,14.,q.y);c*=1.-.35*smoothstep(.06,.0,abs(q.x));glow=c*(.10+.10*day);rough_=.45;}
else if(k==83.){float e=abs(q.x);c=mix(vec3(.012,.018,.035),vec3(.05,.045,.10),mid.r)*(1.+.6*step(0.,-N.y));float dots=smoothstep(.10,.05,length(vec2(fract(q.y*7.)-.5,(e-.32-.3*q.y*(1.-q.y))*6.)));glow=${LIT}*(dots*.9+.35*smoothstep(.965,1.,e))*step(.02,luck)+(vec3(.012,.055,.085)+vec3(.02,.012,.04)*mid.r)*max(N.y,0.)*(.6+.6*e);rough_=.35;}
`;
export const NAIUN = Object.freeze({ key: "deep", uses: [KIND.lamp], head: WATER, kinds: KINDS, seen: "seenDeep", chips: 0 });
