/*! Open Historia — what the Ouranth build with: pearl, feathers, thin gold, violet glass and slate © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// More kinds for ../stuff.js (its `extra`), of the same look as their station: pearl that grew in thin layers, its colour going over as one walks past; long feathers with a quill of gold; slate laid in triangles; and windows
// with rooms behind them, some lit warm, some violet, some dark.
import { Color, ShaderChunk } from "three";
import { marks } from "./marks.js";
import { CROWN, HALL } from "./plan.js";

/** `pearl`; `gold`; `deck`: the streets; `arcade`: the walls that hold the terraces, with a niche every six metres (u along, v up, in metres); `window`: storeys of windows (u round, v up, in metres; luck: whose); `door`: a way in, with a hall behind it (u across -1 to 1, v up 0 to 1); `lamp`, or a small dim star where luck is above a half; `feather` (u across -1 to 1, v along 0 to 1); `plumage`: many feathers over one another as they look from afar (u: which feather round, v: which row, downward); `sleeper`: violet glass with one of them in it (v: from its lowest point up, 0 to 1). */
export const SHELL_KIND = Object.freeze({ pearl: 210, gold: 211, deck: 212, arcade: 213, window: 214, door: 215, lamp: 216, plumage: 217, feather: 218, sleeper: 219 });
export const HUES = Object.freeze({ pearl: "#e6e0dc", feather: "#ece6e2", shade: "#9b949c", gold: "#d39c48", slate: "#565a6b", street: "#75788a", steps: "#cbc5c8", dark: "#23262d", glass: "#b3a2e8", warm: "#ffd9a6", lamp: "#efe6ff" });

const HEAD = `uniform float asleep;uniform sampler2D grown,sleepers,cracks,rockSkin,rockBumps,deckSkin;
vec4 threeWays(sampler2D m,vec3 p,vec3 w){return texture2D(m,p.zy)*w.x+texture2D(m,p.xz)*w.y+texture2D(m,p.xy)*w.z;}
`;
const KINDS = `
float thin_=0.;
if(k>209.&&k<219.5){vec3 tw=pow(an,vec3(3.));tw/=tw.x+tw.y+tw.z;float px=max(fwidth(vAt.x),max(fwidth(vAt.y),fwidth(vAt.z))),face_=clamp(-dot(look,N),0.,1.);
vec4 a_=threeWays(grain,vAt*.055+.3,tw),b_=threeWays(grain,vAt*.27+.8,tw),d_=threeWays(grain,vAt*1.7+.1,tw);vec3 T=normalize(cross(vec3(0.,1.,0.),N)+vec3(1e-4,0.,0.));float shine_=0.;
#define PEARLY(base) {vec3 p_=base*mix(.84,1.05,smoothstep(.28,.66,a_.r));p_=mix(p_,base*vec3(.68,.64,.76),.50*smoothstep(.46,.74,a_.g));p_=mix(p_,base*vec3(.92,.78,.60),.40*smoothstep(.48,.68,b_.g*.5+a_.b*.5));float film_=fract((1.-face_)*1.5+.8*a_.r+.3*b_.r+luck*.4);vec3 hue_=.5+.5*cos(6.2832*(film_+vec3(0.,.36,.66)));shine_=1.;c=p_*mix(vec3(1.),.66+.68*hue_*vec3(1.04,.90,1.06),.34+.46*(1.-face_)*(1.-face_));float old_=smoothstep(.50,.72,texture2D(grain,vAt.xz*.021+vAt.yy*.017+.6).r);c=mix(c,c*vec3(.74,.68,.70),.45*old_);rough_=.26+.30*b_.r+.22*old_;bump_=.05;}
if(k==210.||k==213.){
 PEARLY(vTint)
 // (It was laid down a little at a time: faint lines lie round it, and in old places fine cracks.)
 float run_=vAt.y*1.3+1.8*a_.r,far_=smoothstep(.05,.4,px);vec4 m=threeWays(grown,vAt/7.,tw);c*=(.88+.24*m.b)*(1.+.07*sin(run_*7.)*(1.-far_));lean.y+=cos(run_*7.)*.10*(1.-far_);lean+=(m.rg*2.-1.)*.35*(1.-far_)*step(an.y,.8);float cr=threeWays(cracks,vAt/19.,tw).r;c*=1.-.45*smoothstep(.72,.95,cr)*(1.-far_);
 // (Rain and dust have run down it.)
 float wash=smoothstep(.48,.74,texture2D(grain,vec2(dot(vAt,T)*.21,vAt.y*.014+luck)).r)*(1.-an.y);c=mix(c,c*vec3(.60,.55,.57),wash*.45);
 if(k==213.){float S=6.;vec2 p=vec2((fract(q.x/S)-.5)*S,q.y);float id=floor(q.x/S),r=dice(vec2(id,floor(vAt.y/17.)+3.)),wd=1.55,top=9.4;float arch=max(abs(p.x)-wd*(p.y<6.2?1.:pow(max(0.,cos((p.y-6.2)/(top-6.2)*1.5708)),.7)),max(.25-p.y,p.y-top)),e=px*.8+.02;float in_=smoothstep(e,-e,arch),rim=smoothstep(.34+e,.30,arch)*(1.-in_),gild=smoothstep(.10+e,.05,abs(arch-.42))*min(1.,.14/max(px,.01));c=mix(c,c*.62,smoothstep(1.4,.3,arch)*.35);c=mix(c,vTint*.75,rim);c=mix(c,vec3(.50,.32,.12),gild);metal_=gild*.8;
  if(in_>0.){float lit=step(.30,r);vec3 hue=mix(vec3(1.,.66,.36),vec3(.62,.48,1.10),step(.72,r));
   // (A deep porch: its sides and its vault are pearl, and at its back stands a door of two leaves with light in it.)
   vec3 aU=cross(vec3(0.,1.,0.),N);float su=sign(dFdx(q.x)*dot(dFdx(vAt),aU)+dFdy(q.x)*dot(dFdy(vAt),aU));vec2 slope=vec2(dot(look,aU)*su,look.y)/max(.10,-dot(look,N));const float DEEP=1.5;vec2 b2=p+slope*DEEP;
   #define ARCH(v) max(abs((v).x)-wd*((v).y<6.2?1.:pow(max(0.,cos(((v).y-6.2)/(top-6.2)*1.5708)),.7)),max(.25-(v).y,(v).y-top))
   float back_=smoothstep(e,-e,ARCH(b2)),t0=0.;{float lo=0.,hi=1.;for(int n=0;n<6;n++){float m=(lo+hi)*.5;if(ARCH(p+slope*DEEP*m)<0.)lo=m;else hi=m;}t0=lo;}
   vec3 side_=vTint*(.75+.4*b_.r)*(hue*lit*(.10+.42*t0*t0)+vec3(.030,.026,.040)*(1.-t0))*(1.+.25*step(.5,fract(t0*3.)));
   float leaf=abs(b2.x),quill=smoothstep(.05+px,.015,abs(leaf-.80-.35*sin(b2.y*.42)))*min(1.,.05/max(px,.01)),frame_=smoothstep(.34+e,.28,-ARCH(b2)),seam=smoothstep(.05+px,.015,leaf)*min(1.,.05/max(px,.01));float barb=texture2D(grain,vec2((b2.y*.55-leaf*1.1)*.5,floor(b2.x+9.)*.37+r)).r;
   vec3 door_=hue*lit*(.26+.95*exp(-length(vec2(b2.x,b2.y-3.4))*.34))*(.45+.95*barb)+vec3(.030,.024,.046)*(.6+barb);door_=mix(door_,vec3(.30,.17,.05)*(.25+lit),max(quill,seam)*.8);door_=mix(door_,vTint*(.10+.24*lit*hue),frame_*.85);
   float far_n=smoothstep(.12,.7,px);glow=mix(glow,mix(mix(side_,door_,back_),hue*lit*.55+vec3(.02),far_n)*1.15*asleep,in_);c=mix(c,vec3(.03),in_);shine_*=1.-in_;}
  // (A cornice, and slate at the foot where water stands.)
  c*=1.-.35*smoothstep(.16+px,.05,abs(q.y-15.2));c=mix(c,vec3(.10,.10,.12)*(.6+.8*b_.r),smoothstep(.9,.5,q.y+.3*b_.r));}}
else if(k==218.){
 PEARLY(vTint)
 float e=abs(q.x),far_=smoothstep(.010,.06,fwidth(q.y)),barb=texture2D(grain,vec2((q.y*9.-e*1.9)*.55+luck*3.,luck*7.+sign(q.x)*.23)).r,fine2=texture2D(grain,vec2((q.y*9.-e*1.9)*2.3+luck*5.,luck*3.+sign(q.x)*.4+e*.15)).r;c*=mix((.70+.56*barb)*(.80+.40*fine2),1.,far_);lean.x+=(sign(q.x)*((barb-.5)*.7+(fine2-.5)*.4)*(1.-far_)-q.x*.22);
 float w_=fwidth(q.x),quill=smoothstep(.040+w_,.018,e)*step(q.y,.88)*min(1.,.10/max(w_,.01));c=mix(c,vec3(.50,.32,.12)*(.6+.8*b_.r),quill*.85);metal_=.7*quill;c*=mix(.34,1.,smoothstep(.0,.45,q.y));c=mix(c,c*vec3(1.02,.84,.94),.55*smoothstep(.45,1.,q.y));
 float hem=smoothstep(.88-w_,.95,e)*step(.35,luck)*min(1.,.16/max(w_,.01));c=mix(c,vec3(.60,.39,.14),hem*.9);metal_=max(metal_,.75*hem);float edge_=smoothstep(.90,.97,texture2D(grain,vec2(q.y*3.+luck*9.,sign(q.x)*.2+luck)).r+.35*e);c*=1.-.3*edge_;thin_=.55;}
else if(k==217.){
 PEARLY(vTint)
 vec2 w_=fwidth(q);float far_=smoothstep(.15,.7,max(w_.x,w_.y)),i=floor(q.y),t=q.y-i;vec2 at_;float id,al;{float u=q.x+.5*mod(i-1.,2.),n=floor(u),x=u-n-.5,hw=.52*pow(max(0.,cos(t*1.5708)),.62);if(abs(x)<hw){at_=vec2(x/max(hw,.12),x);id=n+(i-1.)*57.;al=.5+.5*t;}else{u=q.x+.5*mod(i,2.);n=floor(u);x=u-n-.5;at_=vec2(x/.5,x);id=n+i*57.;al=.5*t;}}
 float own=dice(vec2(id,luck*31.)),e=abs(at_.x),barb=texture2D(grain,vec2((al*6.-e*1.6)*.55+own*3.,own*7.+sign(at_.x)*.23)).r;vec3 c0=c*.92;c*=(.86+.22*own)*mix(.70+.56*barb,1.,far_);c*=mix(.42,1.,smoothstep(.0,.42,al));c=mix(c,vec3(.52,.33,.12),smoothstep(.10+w_.x*2.,.03,abs(at_.y))*.65*min(1.,.05/max(w_.x,.01)));c=mix(c,vec3(.60,.39,.14),smoothstep(.80,.95,e)*step(.5,al)*step(.4,own)*.7*(1.-far_));c=mix(c,c*vec3(1.02,.84,.94),.5*smoothstep(.6,1.,al));c=mix(c,c0,far_*.6);lean.x-=at_.x*.30*(1.-far_);lean.y+=(al-.5)*.35*(1.-far_);thin_=.3;}
else if(k==219.){
 // Violet glass, and light in it that comes and goes as slowly as they breathe. In it hangs one of them, asleep: a picture of the real body (sleepers.webp) upright in the middle of the glass, always the side that is turned to whoever looks.
 float whose=floor(255.*(1.055*pow(vTint.r/GLASSR,1./2.4)-.055)+.5)+floor(luck*97.),r1=dice(vec2(whose,3.)),r2=dice(vec2(whose,11.)),r3=dice(vec2(whose,29.)),breath=.84+.16*sin(seconds*.35+r1*40.),S_=pow(max(0.,sin(3.1416*pow(clamp(1.-q.y,.001,.999),.86))),.9)*.48;
 vec2 flat_=normalize(look.xz+vec2(1e-5,0.)),out_=normalize(N.xz+vec2(1e-5,0.));float side_=out_.x*-flat_.y+out_.y*flat_.x,deep_=S_*sqrt(max(0.,1.-side_*side_));vec2 m=vec2(side_*S_,q.y*2.-1.+deep_*look.y/max(.25,length(look.xz)));
 float haze_=texture2D(grain,vec2(m.x*.42+r1,m.y*.10-seconds*.002)).r*.6+texture2D(grain,vec2(m.x*1.1,m.y*.25+r2*3.+seconds*.003)).r*.4,far_=smoothstep(.10,.5,fwidth(q.y));m+=(haze_-.5)*.035;
 // (Eight sides, one going over into the next; four ways to sleep, and each of them the other way round as well.)
 float hand_=r3>.5?1.:-1.,a_h=fract(atan(-flat_.x,-flat_.y)*hand_/6.2832+r1)*8.,n_=floor(a_h),go_=smoothstep(.2,.8,a_h-n_),row_=floor(r2*3.999);vec2 at_=vec2(clamp(m.x*hand_+.5,.01,.99),clamp((m.y*.5-.02)/.94+.5,.004,.996)),soft_=vec2(.0013,.00085)*(.3+1.7*haze_),gx_=max(abs(dFdx(at_))*vec2(.125,.25)*1.3,vec2(soft_.x,0.)),gy_=max(abs(dFdy(at_))*vec2(.125,.25)*1.3,vec2(0.,soft_.y));
 #define SLEEPS(n) textureGrad(sleepers,vec2((mod(n,8.)+at_.x)/8.,(3.-row_+at_.y)/4.),gx_,gy_).rgb
 vec3 who=mix(SLEEPS(n_),SLEEPS(n_+1.),go_);float in_=exp(-dot(m*vec2(3.,.9),m*vec2(3.,.9))*1.2),light_=who.r*who.r,seen_=smoothstep(.1,.9,who.b)*mix(.22,.97,smoothstep(.30,.72,who.g))*(1.-.48*smoothstep(.40,.74,haze_))*(.55+.45*smoothstep(-.95,-.1,m.y));
 vec3 its=mix(vec3(.020,.012,.070),vec3(.24,.16,.56),clamp(in_*(.10+1.35*haze_)*(.70+.45*m.y),0.,1.)),skin_=mix(vec3(.040,.024,.115),vec3(.78,.66,1.04),smoothstep(.01,.40,light_))+vec3(.60,.54,.42)*smoothstep(.35,.90,light_);its=mix(its,skin_+vec3(.05,.035,.12)*haze_,seen_);its=mix(its,vec3(.26,.20,.52),far_);
 glow=(its*(.45+.65*face_)+vec3(.24,.18,.50)*pow(1.-face_,3.)*.7)*breath*1.35*asleep;c=vec3(.03,.025,.05);rough_=.07;bump_=0.;}
else if(k==211.){c*=.55+.75*b_.r;c=mix(c,c*vec3(.55,.46,.42),smoothstep(.50,.75,a_.r)*.7);metal_=.92;rough_=.26+.25*b_.g;bump_=.05;}
else if(k==212.){
 // Slate in great triangles, laid so close that only a line shows, rubbed smooth where most have passed; lines of gold go along the avenue and round the crown.
 float S=4.6;vec2 P=vAt.xz,p=P/S,st=vec2(p.x-p.y*.57735,p.y*1.1547),id=floor(st),f=st-id;float up_=step(1.,f.x+f.y);vec3 b=up_>.5?vec3(1.-f.x,1.-f.y,f.x+f.y-1.):vec3(f.x,f.y,1.-f.x-f.y);float e=min(b.x,min(b.y,b.z))*S*.866,one=dice(id+up_*37.),gx=max(fwidth(P.x),fwidth(P.y)),gone=smoothstep(.2,1.8,gx);
 vec3 d1=texture2D(deckSkin,P/5.3+one*3.).rgb;float l1=dot(d1*d1,vec3(.30,.55,.15))/.075;c*=mix(.60+.75*one,.98,gone*.8)*(.60+.45*a_.r+.25*(b_.r-.4))*(.55+.45*l1);c*=1.-.62*smoothstep(.030+gx,.012,e)*(1.-gone);float in2_=smoothstep(.014+gx,.004,abs(e-.24))*min(1.,.03/max(gx,.004))*step(.84,one)*(1.-gone);
 float floor_=step(vAt.y,1.),R=length(P-vec2(0.,CROWNZ)),ax=abs(P.x),n_=step(CROWNZ+150.,P.y),gild=0.;
 #define LINE_(d,w) (smoothstep((w)+gx,(w)*.6,abs(d))*min(1.,(w)*1.6/max(gx,.001)))
 gild=max(LINE_(ax-9.,.09),LINE_(ax-9.5,.04))*n_*floor_;gild=max(gild,max(LINE_(R-150.,.35),LINE_(R-146.5,.14))*floor_);{float w=abs(fract(P.y/44.+.5)-.5)*44.-ax*.0;gild=max(gild,LINE_(abs(ax-4.5)+abs(w)-4.5,.12)*n_*floor_*step(ax,9.));}gild=max(gild,in2_)*smoothstep(.80,.60,texture2D(grain,P*.31).r);c=mix(c,vec3(.56,.36,.13)*(.5+.5*l1),gild);metal_=.85*gild;
 float dust=smoothstep(.50,.76,a_.g*.6+b_.r*.35);c=mix(c,vec3(.19,.17,.18)*(.7+.6*b_.r),dust*.30);
 // (Down the middle of the avenue and round the crown the slate is black and polished: the star, the sky and what stands at the end of the way lie in it.)
 float hall_=smoothstep(66.+gx,66.,R)*step(12.,vAt.y)*step(vAt.y,13.4);{float a_h=atan(P.x,P.y-CROWNZ),star_=abs(fract(a_h*16./6.2832)-.5);float g2=max(max(LINE_(R-62.,.22),LINE_(R-60.8,.07)),max(LINE_(R-34.,.16),LINE_(R-15.,.12)));g2=max(g2,smoothstep(.16+gx,.06,abs(star_-mix(.0,.5,smoothstep(34.,60.,R)))*R*.39)*step(34.,R)*step(R,60.));c=mix(c,vec3(.70,.45,.16),g2*hall_);metal_=max(metal_,.85*g2*hall_);gild=max(gild,g2*hall_);}float bright_=max(max(smoothstep(9.+gx,9.,ax)*n_,smoothstep(146.5+gx,146.5,R))*floor_,hall_)*(1.-gild);{vec3 nn=normalize(N+vec3(b_.b-.5,0.,b_.a-.5)*.05+vec3(d_.b-.5,0.,d_.a-.5)*.03*(1.-gone)),to_=reflect(look,nn);to_.y=abs(to_.y);float fr=.05+.95*pow(1.-max(0.,dot(-look,nn)),4.),so=acos(clamp(dot(normalize(to_),heart),-1.,1.));vec3 mir=airTo(normalize(to_))+vec3(1.05,.30,.05)*smoothstep(.150,.095,so);if(hall_>0.){vec3 o_=vAt-vec3(0.,EMBERY,CROWNZ),r_=normalize(to_);float b_h=dot(o_,r_),d_h=sqrt(max(0.,dot(o_,o_)-b_h*b_h));vec2 w_h=o_.xz;float B=dot(w_h,r_.xz),A=max(dot(r_.xz,r_.xz),1e-4),t_h=(-B+sqrt(max(0.,B*B-A*(dot(w_h,w_h)-2500.))))/A;vec3 h_=o_+r_*t_h;float pod=fract(atan(h_.x,h_.z)*16./6.2832+.18*sin(floor((h_.y+EMBERY-20.)/13.)*2.4))-.5,row_=(fract((h_.y+EMBERY-20.)/13.)-.5)*1.9*step(20.,h_.y+EMBERY);mir=vec3(.050,.038,.075)+vec3(.55,.42,1.05)*smoothstep(.36,.05,length(vec2(pod*2.6,row_)))*step(20.,h_.y+EMBERY)*.22+vec3(3.0,.95,.20)*smoothstep(9.5,7.0,d_h)*step(b_h,0.)+vec3(.8,.26,.06)*exp(-max(0.,d_h-8.)*.16)*step(b_h,0.);}c=mix(c,vec3(.018,.018,.026)*(.7+.6*l1),bright_*mix(.85,.28,hall_));glow+=mir*fr*bright_*(.55+.35*l1*.6)*(1.-.5*dust);}rough_=clamp(.55+.20*b_.r+.10*one+.30*dust+.12*(l1-1.),.34,.95);metal_=max(metal_,.15);lean+=(vec2(one,dice(id+9.+up_))-.5)*.03*(1.-gone)+(b_.ba-.5)*.08;bump_=.04;}
else if(k==214.){
 vec2 cell=vec2(2.6,4.2),p=vec2(q.x,q.y-.6)/cell,id=floor(p);vec2 f=(fract(p)-vec2(.5,0.))*cell;float r=dice(id+luck*91.),r2=dice(id+luck*53.+7.),r3=dice(id+luck*17.+3.),wx=max(fwidth(q.x),fwidth(q.y)),e=wx*.75+.012,far_=smoothstep(.35,1.7,wx),near_w=1.-smoothstep(.10,.45,wx);
 #define WIN(v) max(abs((v).x)-.84*((v).y<2.7?1.:pow(max(0.,cos(((v).y-2.7)/1.16*1.5708)),.62)),max(.30-(v).y,(v).y-3.86))
 float o=WIN(f),in_=smoothstep(e,-e,o);vec3 own=vec3(.88,.84,.83);PEARLY(own*.78)c*=.72+.34*b_.r;c=mix(c,c*.55,smoothstep(.30,.0,o)*.5);vec3 pearl_=c;float gild=smoothstep(.055+e,.03,abs(o-.045))*min(1.,.08/max(e,.01));c=mix(c,vec3(.55,.35,.13),gild);metal_=.8*gild;
 // (The glass lies as deep as a forearm in the wall: past the gold one sees the pearl of the reveal, and the bars before the room.)
 float su=sign(dFdx(q.x)*dot(dFdx(vAt),T)+dFdy(q.x)*dot(dFdy(vAt),T));vec2 d=vec2(dot(look,T)*su,look.y)/max(.10,-dot(look,N));vec2 g_=f+d*.42;float pane=smoothstep(e,-e,WIN(g_)),sill_=0.;{float lo=0.,hi=1.;for(int n=0;n<5;n++){float m=(lo+hi)*.5;if(WIN(f+d*.42*m)<0.)lo=m;else hi=m;}sill_=lo;}
 float lit=step(r,LIT)*(.45+.85*r2),violet=step(.72,r3);vec3 hue=mix(mix(vec3(1.,.60,.26),vec3(1.,.76,.46),r2),vec3(.60,.46,1.15),violet);
 // (Behind it a real room: floor, ceiling, side walls and a back wall in their places, a lamp that hangs in it, and what stands there.)
 vec3 ray=vec3(d,1.),from=vec3(g_,0.);float side2=ray.x>0.?1.22:-1.22,tx=abs(ray.x)<1e-3?99.:(side2-from.x)/ray.x,ty=(ray.y>0.?4.0-from.y:.12-from.y)/(abs(ray.y)<1e-3?1e-3:ray.y),tz=2.6+1.6*r2,tr=min(tx,min(ty,tz));vec3 hit=from+ray*tr;float back2=step(tz-.001,tr),flat2=step(ty-.001,tr);vec3 bulb=vec3((r3-.5)*1.1,3.15,tz*.55);float gap=length(hit-bulb),shade2=flat2>.5?(ray.y<0.?.62:.95):back2>.5?.95:.74;
 vec3 room_=hue*shade2*(.16+1.25/(1.+.75*gap*gap));float stuff_=texture2D(grain,vec2(hit.x+hit.z,hit.y)*.21+r).r;room_*=.62+.66*stuff_;if(flat2<.5){float shelf=step(.45,r2)*back2,rib=smoothstep(.10,.03,abs(fract(hit.x*.8+hit.z*.8+r)-.5));room_*=1.-.30*rib*(1.-shelf)-.55*shelf*step(.62,fract(hit.y*1.35))*step(hit.y,2.6)*(.5+.5*step(.4,dice(floor(hit.xy*vec2(3.1,1.35))+id)));room_*=mix(.55,1.,smoothstep(.1,.7,hit.y));}
 {vec2 l=from.xy+ray.xy*bulb.z-bulb.xy;float n=length(l*vec2(1.,.72));room_+=hue*(2.2*smoothstep(.17+e,.12,n)+.35*exp(-n*3.2));}
 // (In some one of them hangs asleep in violet glass, in others stand a table and seats.)
 {float z2=tz*.72;vec2 at2=from.xy+ray.xy*z2;vec2 s=(at2-vec2((r2-.5)*.9,1.75))/vec2(.46,1.15);float l=length(s*vec2(1.+.35*s.y,1.)),there=step(.80,r2);room_=mix(room_,mix(vec3(.30,.20,.75),vec3(1.15,.95,1.5),exp(-dot(s,s)*2.4)),smoothstep(1.+e*2.,.96,l)*there);vec2 at3=from.xy+ray.xy*tz*.45;float low_=smoothstep(e*2.,-e*2.,at3.y-.80-.5*texture2D(grain,vec2(at3.x*.35+r*7.,r)).r*step(.4,r))*step(r2,.62)*step(.3,abs(at3.x+r3-.5)+r*.6);room_*=1.-.72*low_;}
 float bar=max(smoothstep(.036+e,.016,abs(g_.x))*min(1.,.05/e),smoothstep(.036+e,.016,abs(g_.y-2.7))*min(1.,.05/e));float seen2=mix(.16+.10*r3,1.,step(r,LIT));vec3 see_=mix(room_*(step(r,LIT)>.5?lit:1.)*seen2,vec3(.30,.18,.07)*(.10+.5*lit),bar*.92);
 // (By day and night the sky lies in the glass, most where one looks along the wall.)
 float along_=pow(1.-face_,4.);see_*=1.-.6*along_;vec3 side3=pearl_*(hue*lit*(.25+.9*sill_)*.55+vec3(.09,.08,.12)*(1.-.6*sill_));see_=mix(side3,see_,pane);vec3 mean_=hue*.62*lit*.95;see_=mix(see_,mean_,1.-near_w);see_=mix(see_,mean_,far_);see_*=mix(1.,.45,smoothstep(.40,.0,face_));
 glow=see_*in_*1.7*asleep;c=mix(c,mix(vec3(.016,.012,.03),vec3(.05,.035,.09),r3),in_);rough_=mix(rough_,mix(.6,.10,pane),in_);metal_*=1.-in_;shine_*=1.-in_;lean=mix(lean,(vec2(r,r2)-.5)*.03,in_*pane);}
else if(k==215.){
 // (A way in: a hall behind it, arch after arch of pearl, a dark floor, a small star far back. u is in half widths of the door, v in its heights.)
 vec3 aU=cross(vec3(0.,1.,0.),N);float su=sign(dFdx(q.x)*dot(dFdx(vAt),aU)+dFdy(q.x)*dot(dFdy(vAt),aU));vec2 sl=vec2(dot(look,aU)*su*.42,look.y*.15)/max(.12,-dot(look,N)),p=q;vec3 col=vec3(0.);float done=0.;
 for(int n=1;n<6;n++){float f_=float(n),t=f_*1.5;vec2 h=p+sl*t;float wide_=1.02-.10*f_,o=max(abs(h.x)-wide_*pow(max(0.,cos(clamp(h.y/(1.-.05*f_),0.,1.)*1.5)),.55),h.y-1.+.05*f_),w=fwidth(p.x)*1.5+.015;float solid_=max(smoothstep(-w,w,o),step(h.y,0.)),edge_=smoothstep(.13,.0,o)*step(0.,h.y);vec3 there=h.y<0.?vec3(.035,.03,.045)+vec3(.62,.30,.10)*exp(-abs(h.x)*1.6)*.05*f_:mix(vec3(.34,.23,.18),vec3(.30,.22,.42),f_*.18)*(.07+.10*f_)*(.6+.8*texture2D(grain,h*vec2(.5,.2)+f_*.21).r)+vec3(.85,.52,.24)*edge_*(.06+.07*f_);col+=there*solid_*(1.-done);done=max(done,solid_);}
 vec2 e_=(p+sl*9.-vec2(0.,.46))*vec2(.45,1.);float r_=length(e_);col+=(1.-done)*(vec3(.16,.09,.12)+vec3(1.,.40,.12)*exp(-r_*7.)*.7+vec3(2.4,.85,.20)*smoothstep(.105,.085,r_));glow=col*1.25*asleep;c=vec3(.03);rough_=.6;bump_=0.;}
else if(k==216.){glow=vTint*7.*asleep;c=vec3(.6);
 // (With luck above a half it is no lamp but a small dim star, embers and spots, darker toward its rim.)
 if(luck>.5){vec3 d_=normalize(N);vec2 s_=vec2(atan(d_.x,d_.z)*.32,d_.y*.5)+luck;float u_=texture2D(grain,s_*1.1+seconds*.002).r,v_=texture2D(grain,s_*3.7+u_*.35-seconds*.004).r,w_=texture2D(grain,s_*9.+v_*.3).r,h_=v_*.6+w_*.4,spot2=smoothstep(.60,.72,u_+.16*(v_-.5));glow=mix(vec3(.75,.11,.012),vec3(2.4,.74,.12),smoothstep(.24,.74,h_));glow+=vec3(1.7,.75,.18)*smoothstep(.66,.86,w_)*.6;glow=mix(glow,vec3(.20,.024,.004),spot2*.75);glow*=.14+1.05*pow(face_,.75);glow+=vec3(1.1,.22,.03)*pow(1.-face_,2.5)*.55;c=vec3(.02);rough_=.9;}}
}
`;
// (Where the round hall stands, and the star that hangs in it.)
// (The red of their glass, by which one tells whose it is: see plan.js ABOUT.)
const placed = (text) => text.replaceAll("GLASSR", new Color(HUES.glass).r.toFixed(5)).replaceAll("CROWNZ", `(${CROWN.z.toFixed(1)})`).replaceAll("EMBERY", `(${HALL.ember.toFixed(1)})`);
// One sun with two shadows, as in the Hurn's city: a fine one round whoever walks there, and beyond it one for the whole valley. The second light has no brightness of its own (scene.js).
const DIRECT = "#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )", SUNS = ShaderChunk.lights_fragment_begin.replace(DIRECT, `${DIRECT}\nfloat near_ = 0.;\n#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 1\nvec3 nearAt = abs( vDirectionalShadowCoord[ 0 ].xyz - .5 );\nnear_ = receiveShadow ? smoothstep( .5, .44, max( nearAt.x, max( nearAt.y, nearAt.z ) ) ) : 1.;\n#else\nnear_ = 1.;\n#endif`)
  .replace("getDirectionalLightInfo( directionalLight, directLight );", "getDirectionalLightInfo( directionalLight, directLight );\nif ( UNROLLED_LOOP_INDEX == 0 ) directLight.color *= near_;\nif ( UNROLLED_LOOP_INDEX == 1 ) directLight.color = directionalLights[ 0 ].color * ( 1. - near_ );");
/** Goes on over createStuff's own: light through what is thin, and in the round hall the light of the small star instead of the sky's. */
export const layMore = (material) => {
  const lay = material.onBeforeCompile; material.onBeforeCompile = (s, renderer) => { lay(s, renderer); Object.assign(s.uniforms, marks); s.fragmentShader = s.fragmentShader.replace("#include <lights_fragment_begin>", SUNS).replace("#include <aomap_fragment>", placed("{float R_=length(vAt.xz-vec2(0.,CROWNZ)),in_h=smoothstep(69.,67.,R_)*step(12.3,vAt.y)*step(vAt.y,108.);if(in_h>0.){vec3 to=vec3(0.,EMBERY,CROWNZ)-vAt;float l=length(to);vec3 E=vec3(3.6,1.35,.42)*(.25+.75*max(0.,dot(N,to/l)))*620./(l*l+260.)*.55+vec3(.20,.15,.34)*(.55+.45*N.y)*1.1;reflectedLight.indirectDiffuse*=mix(1.,.16,in_h);reflectedLight.indirectSpecular*=mix(1.,.30,in_h);reflectedLight.indirectDiffuse+=material.diffuseContribution*E*in_h*.55;}}if(k>211.5&&k<212.5){reflectedLight.directSpecular*=.22;reflectedLight.directDiffuse*=.8;}if(thin_>0.){float back_=max(0.,-dot(N,toSun));reflectedLight.indirectDiffuse+=material.diffuseContribution*vec3(1.,.90,.96)*back_*thin_*.7;}")); };
  const key = material.customProgramCacheKey; material.customProgramCacheKey = () => `${key()}-shell`; return material;
};
export const ouranth = (lit = 0.6) => ({ key: "shell", head: HEAD, kinds: placed(KINDS).replaceAll("LIT", lit.toFixed(2)), seen: "seenFar", chips: 0 });
