/*! Open Historia — what the Ouranth build with: pearl, feathers, thin gold, violet glass and slate © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// More kinds for ../stuff.js (its `extra`), of the same look as their station: pearl that grew in thin layers, its colour going over as one walks past; long feathers with a quill of gold; slate laid in triangles; and windows
// with rooms behind them, some lit warm, some violet, some dark.
import { marks } from "./marks.js";

/** `pearl`; `gold`; `deck`: the streets; `arcade`: the walls that hold the terraces, with a niche every six metres (u along, v up, in metres); `window`: storeys of windows (u round, v up, in metres; luck: whose); `door` (u across -1 to 1, v up 0 to 1); `lamp`; `feather` (u across -1 to 1, v along 0 to 1); `plumage`: many feathers over one another as they look from afar (u: which feather round, v: which row, downward); `sleeper`: violet glass with one of them in it. */
export const SHELL_KIND = Object.freeze({ pearl: 210, gold: 211, deck: 212, arcade: 213, window: 214, door: 215, lamp: 216, plumage: 217, feather: 218, sleeper: 219 });
export const HUES = Object.freeze({ pearl: "#e6e0dc", feather: "#ece6e2", shade: "#9b949c", gold: "#d39c48", slate: "#474c5a", dark: "#23262d", glass: "#b3a2e8", warm: "#ffd9a6", lamp: "#efe6ff" });

const HEAD = `uniform float asleep;uniform sampler2D grown,cracks,rockSkin,rockBumps,deckSkin;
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
  if(in_>0.){float lit=step(.30,r);vec3 hue=mix(vec3(1.,.70,.40),vec3(.66,.52,1.12),step(.72,r));vec3 room_=hue*(.16+.75*exp(-length(p-vec2(0.,4.4))*.42))*lit+vec3(.02,.018,.035);float bars=smoothstep(.05+px,.02,abs(abs(p.x)-.52))*min(1.,.07/max(px,.01));glow=mix(glow,room_*(1.-.7*bars)*1.15*asleep,in_);c=mix(c,vec3(.03),in_);shine_*=1.-in_;}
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
else if(k==219.){float n1=texture2D(grain,vec2(q.x*.09,vAt.y*.07)+luck).r;glow=mix(vec3(.85,.72,1.25),vec3(.20,.11,.52),smoothstep(.95,.35,face_+.35*(n1-.5)))*(.45+.7*n1)*asleep;c=vec3(.03,.02,.06);rough_=.08;}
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
 float bright_=max(smoothstep(9.+gx,9.,ax)*n_,smoothstep(146.5+gx,146.5,R))*floor_*(1.-gild);{vec3 nn=normalize(N+vec3(b_.b-.5,0.,b_.a-.5)*.05+vec3(d_.b-.5,0.,d_.a-.5)*.03*(1.-gone)),to_=reflect(look,nn);to_.y=abs(to_.y);float fr=.05+.95*pow(1.-max(0.,dot(-look,nn)),4.),so=acos(clamp(dot(normalize(to_),heart),-1.,1.));vec3 mir=airTo(normalize(to_))+vec3(1.05,.30,.05)*smoothstep(.150,.095,so);c=mix(c,vec3(.018,.018,.026)*(.7+.6*l1),bright_*.85);glow+=mir*fr*bright_*(.55+.35*l1*.6)*(1.-.5*dust);}rough_=clamp(.55+.20*b_.r+.10*one+.30*dust+.12*(l1-1.),.34,.95);metal_=max(metal_,.15);lean+=(vec2(one,dice(id+9.+up_))-.5)*.03*(1.-gone)+(b_.ba-.5)*.08;bump_=.04;}
else if(k==214.){
 vec2 cell=vec2(2.6,4.2),p=vec2(q.x,q.y-.6)/cell,id=floor(p);vec2 f=(fract(p)-vec2(.5,0.))*cell;float r=dice(id+luck*91.),r2=dice(id+luck*53.+7.),r3=dice(id+luck*17.+3.),wx=max(fwidth(q.x),fwidth(q.y)),e=wx*.75+.012,far_=smoothstep(.35,1.7,wx);
 float w0=.84,y0=.30,ys=2.7,yt=3.86,half_=w0*(f.y<ys?1.:pow(max(0.,cos((f.y-ys)/(yt-ys)*1.5708)),.62)),o=max(abs(f.x)-half_,max(y0-f.y,f.y-yt)),in_=smoothstep(e,-e,o);vec3 own=vec3(.88,.84,.83);PEARLY(own*.78)c*=.72+.34*b_.r;c=mix(c,c*.55,smoothstep(.30,.0,o)*.5);float gild=smoothstep(.055+e,.03,abs(o-.045))*min(1.,.08/max(e,.01));c=mix(c,vec3(.55,.35,.13),gild);metal_=.8*gild;
 vec3 d=vec3(dot(look,T),look.y,max(.08,-dot(look,N)));vec2 deep_=f+d.xy/d.z*3.4,near2=f+d.xy/d.z*1.3;float lit=step(r,LIT)*(.45+.85*r2),violet=step(.72,r3);vec3 hue=mix(mix(vec3(1.,.60,.26),vec3(1.,.76,.46),r2),vec3(.60,.46,1.15),violet);
 vec3 room_=hue*(.10+.85*exp(-length((deep_-vec2((r3-.5)*1.6,3.0))*vec2(.55,.75))))*(.7+.5*texture2D(grain,deep_*.19+r).r);room_*=mix(.45,1.,smoothstep(-.2,1.6,deep_.y));room_*=1.-.55*smoothstep(.10,.0,abs(deep_.y-1.5-r2)-.03)*step(.5,r2);
 // (In some rooms one of them hangs asleep in violet glass, in some stands a table, a plant or a screen.)
 {vec2 s=(near2-vec2((r2-.5)*.9,1.75))/vec2(.46,1.15);float l=length(s*vec2(1.+.35*s.y,1.)),there=step(.80,r2);room_=mix(room_,mix(vec3(.30,.20,.75),vec3(1.15,.95,1.5),exp(-dot(s,s)*2.4)),smoothstep(1.+e*2.,.96,l)*there);float low_=smoothstep(e*2.,-e*2.,near2.y-.95-.6*texture2D(grain,vec2(near2.x*.5+r*7.,r)).r*step(.4,r))*step(r2,.62);room_*=1.-.72*low_;}
 float bar=max(smoothstep(.030+e,.012,abs(f.x))*min(1.,.05/e),smoothstep(.030+e,.012,abs(f.y-ys))*min(1.,.05/e));room_*=1.-.8*bar;vec3 mean_=hue*.62;room_=mix(room_*lit,mean_*lit*.95,far_);room_*=mix(1.,.35,smoothstep(.55,.0,face_));
 glow=room_*in_*1.9*asleep;c=mix(c,mix(vec3(.016,.012,.03),vec3(.05,.035,.09),r3),in_);rough_=mix(rough_,.10,in_);metal_*=1.-in_;shine_*=1.-in_;lean=mix(lean,(vec2(r,r2)-.5)*.03,in_);}
else if(k==215.){float r=length(vec2(q.x*.8,q.y-.35));glow=mix(vec3(.55,.40,1.),vec3(1.5,1.0,.55),smoothstep(1.,.1,r))*(.55+.9*exp(-r*2.2))*asleep;float leaf=smoothstep(.06+fwidth(q.x),.02,abs(q.x));glow*=1.-.6*leaf;c=vec3(.03);rough_=.4;}
else if(k==216.){glow=vTint*7.*asleep;c=vec3(.6);}
}
`;
/** Goes on over createStuff's own: light through what is thin, and the star's own light on what faces it. */
export const layMore = (material) => {
  const lay = material.onBeforeCompile; material.onBeforeCompile = (s, renderer) => { lay(s, renderer); Object.assign(s.uniforms, marks); s.fragmentShader = s.fragmentShader.replace("#include <aomap_fragment>", "if(k>211.5&&k<212.5){reflectedLight.directSpecular*=.22;reflectedLight.directDiffuse*=.8;}if(thin_>0.){float back_=max(0.,-dot(N,toSun));reflectedLight.indirectDiffuse+=material.diffuseContribution*vec3(1.,.90,.96)*back_*thin_*.7;}"); };
  const key = material.customProgramCacheKey; material.customProgramCacheKey = () => `${key()}-shell`; return material;
};
export const ouranth = (crown, lit = 0.6) => ({ key: "shell", head: HEAD, kinds: KINDS.replaceAll("CROWNZ", `(${crown.toFixed(1)})`).replaceAll("LIT", lit.toFixed(2)), seen: "seenFar", chips: 0 });
