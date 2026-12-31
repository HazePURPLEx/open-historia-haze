/*! Open Historia — the places of the Liss' home world as they are seen from space © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// A piece of the drawing of their ball (world/homesGl.js, 15), made from the list in liss.js. For each point of the ball it says how high the ground is made there (`up_`: under .55 is sea, the deeper
// the darker; over .578 is land), what colour is laid over it, and what of it shines after dark. No noise of its own (Windows' compiler): coasts are bent by the noise that is there already.
import { PLACES, pointOf } from "./liss.js";

const f = (v) => { const text = String(Number(v.toFixed(5))); return /[.e]/.test(text) ? text : `${text}.`; };
// Each in its own frame: `q` east and north of its middle, 1 where its waters end; `l`, `a` the same as a distance and a way; `w` how much it is still its own water there; `bend`, `m` noise from -.5 to .5.
const DRAWN = {
  capital: "up_=mix(up_,.525,w);",
  seyara: "float thick=.30*st(.45,1.7,abs(a)),d=abs(length(q+vec2(.12,0.))-.60);up_=mix(up_,.505,w);up_=mix(up_,.65,st(1.2,.30,d/max(.03,thick))*st(.03,.09,thick));",
  velisse: "float d=min(min(length(q-vec2(-.34,.22))-.40,length(q-vec2(.46,-.05))-.26),length(q-vec2(-.02,-.62))-.16);up_=mix(up_,.50,w);up_=mix(up_,.68,st(.16,-.26,d));tint_=vec4(mix(vec3(.15,.30,.06),vec3(.38,.43,.13),step(.5,fract(d*15.+m*.9))),.75*st(.590,.612,up_));",
  oravel: "float d=length(q*vec2(.8,1.25))-.40;vec2 k_=vec2(q.x*.94+q.y*.34,q.y*.94-q.x*.34);float bars_=max(max(k_.y,-k_.y-.80),max(abs(k_.x)-.52,abs(fract(k_.x*4.)-.5)*.25-.022));bars_=min(bars_,max(abs(k_.x)-.62,abs(k_.y+.40)-.030));up_=mix(up_,.47,w);up_=mix(up_,.63,st(.12,-.16,d));float quay_=st(.012,-.004,bars_);tint_=vec4(mix(vec3(.42,.36,.24),vec3(.84,.79,.67),max(quay_,step(.60,hs(ivec3(ivec2(floor(k_*15.)),5))))),max(quay_*w,.80*st(.582,.592,up_)));shines_=vec4(1.,.70,.34,tint_.a*.9*step(.45,hs(ivec3(ivec2(floor(k_*26.)),4))));",
  neritha: "vec2 k_=vec2(q.x*.96-q.y*.26,q.y*.96+q.x*.26);float d=max(abs(k_.x)-.70,abs(k_.y)-.46)+m*.26;up_=mix(up_,.525,w);up_=mix(up_,.585,st(.16,-.02,d));vec2 g_=k_*vec2(6.,7.),c_=floor(g_);float h_=hs(ivec3(ivec2(c_),8)),wall_=max(abs(fract(g_.x)-.5),abs(fract(g_.y)-.5));tint_=vec4(mix(h_<.40?vec3(.90,.89,.85):h_<.70?vec3(.34,.76,.72):h_<.82?vec3(.86,.62,.56):vec3(.62,.84,.80),vec3(.92,.91,.86),st(.34,.42,wall_)),st(.05,-.06,d));",
  auralis: "up_=mix(up_,.24,1.-st(.55,1.5,l));up_=mix(up_,.525,.8*st(.13,.03,abs(l-.46))*st(.2,.5,abs(a-1.)));up_=mix(up_,.62,st(.22,.09,l));tint_=vec4(.88,.82,.68,.8*st(.055,.03,l));shines_=vec4(1.,.80,.42,st(.08,.02,l)*2.6+.30*exp(-l*l*16.)+.30*exp(-abs(sin(a-.4))*l*30.)*st(1.2,.1,l));",
  "ivory-teeth": "up_=mix(up_,.545,w);vec2 g_=q*10.,c_=floor(g_);vec3 h_=h3(ivec3(ivec2(c_),6));float d=length(fract(g_)-.5-(h_.xy-.5)*.6);float tooth=st(.05+.26*h_.z,.02+.18*h_.z,d)*step(.42,h_.z)*st(1.02,.70,l+m*.7);tint_=vec4(mix(vec3(.42,.78,.70),vec3(.91,.87,.77),tooth),max(tooth,.40*w));",
  "vaelors-heart": "up_=mix(up_,.33,1.-st(.7,1.4,l));up_=mix(up_,.70,st(.60,.08,l+m*.25));float dark_=st(1.05,.45,l+m*.5),vein_=st(.17,.03,abs(sin(a*2.5+l*4.+m*5.)))*st(.05,.2,l)*st(.60,.30,l)+st(.10,.05,l);tint_=vec4(mix(vec3(.010,.022,.028),vec3(.040,.034,.034),st(.565,.60,up_)),dark_);tint_.rgb=mix(tint_.rgb,vec3(1.25,.20,.03),vein_*.8);shines_=vec4(1.,.22,.04,vein_*1.6);vec2 s_=vec2(q.x*.90+q.y*.44,q.y*.90-q.x*.44);float smoke=st(.10+.26*s_.x,.0,abs(s_.y+m*.5*s_.x))*st(-.02,.12,s_.x)*st(1.3,.25,s_.x);tint_=mix(tint_,vec4(.27,.25,.25,1.),smoke*.72);",
  "singing-hollow": "float d=min(min(length(q-vec2(-.10,.16))-.30,length(q-vec2(.44,-.22))-.15),min(length(q-vec2(-.46,-.32))-.12,length(q-vec2(.36,.46))-.09));up_=mix(up_,.52,w);up_=mix(up_,.67,st(.12,-.14,d));float lit_=st(.16,.0,abs(d-.02))*st(.35,.75,m+.5)*(1.-st(.57,.59,up_));shines_=vec4(.06,.95,.88,.60*lit_);tint_=vec4(.10,.74,.68,.50*lit_);",
  "rose-spiral": "float t_=a-7.5*log(max(l,.02)),arm=st(.40,.92,.5+.5*cos(t_*2.+m*1.6)),in_=arm*st(1.08,.80,l+m*.4)*st(.02,.08,l);up_=mix(up_,.44,w);up_=mix(up_,.55,in_);tint_=vec4(mix(vec3(.52,.07,.13),vec3(.86,.32,.32),st(.45,1.,arm+m*.9)),.92*in_);shines_=vec4(1.,.34,.46,in_*.07);",
  "drowned-council": "up_=mix(up_,.522,w);float r_=l*4.6,n_=floor(r_),part_=floor((a+PI)*(n_*2.5+4.)/PI),wall_=st(.15,.05,abs(fract(r_)-.5))*step(.5,r_)*st(1.02,.96,l)*step(.42,hs(ivec3(int(n_),int(part_),7)));wall_=max(wall_,st(.13,.09,l)*st(.02,.05,l));wall_*=st(-.34,.05,m);tint_=vec4(mix(vec3(.36,.52,.40),vec3(.76,.74,.62),st(-.15,.3,m)),wall_*.80);",
  "twin-veils": "float d=length(q*vec2(1.,1.2))-.50,hole=length((q-vec2(.10,-.06))*vec2(1.,1.4))-.15;up_=mix(up_,.51,w);up_=mix(up_,.72,st(.14,-.30,d));up_=mix(up_,.47,st(.06,-.04,hole));tint_=vec4(vec3(.020,.105,.030)*(1.+1.2*(m+.5)),.88*st(.590,.602,up_));",
};
// How far its coasts are bent: straight quays and an even spiral less than an island.
const BENT = { auralis: 0.14, oravel: 0.10, "rose-spiral": 0.20, "drowned-council": 0.22, neritha: 0.26 };
const rows = PLACES.map((one) => ({ ...one, to: pointOf(one), text: DRAWN[one.drawn] }));
/** Before the drawing: the places as they lie on the ball. */
export const PLACES_HEAD = `const float BENT[${rows.length}]=float[${rows.length}](${rows.map(({ drawn }) => f(BENT[drawn] || 0.42)).join(",")});const vec4 SPOTS[${rows.length}]=vec4[${rows.length}](${rows.map(({ to, wide }) => `vec4(${[...to, wide].map(f).join(",")})`).join(",")});
    void places_(vec3 w_,vec2 bend,inout float up_,inout vec4 tint_,inout vec4 shines_){int i=-1;for(int n=0;n<${rows.length}+still;n++)if(dot(w_,SPOTS[n].xyz)>1.-1.35*SPOTS[n].w*SPOTS[n].w)i=n;if(i<0)return;
      vec3 c=SPOTS[i].xyz,e_=normalize(vec3(-c.z,0.,c.x));vec2 q=vec2(dot(w_,e_),dot(w_,cross(e_,c)))/SPOTS[i].w+bend*BENT[i];float m=bend.x,l=length(q),a=atan(q.y,q.x),w=1.-st(.55,1.35,l+m*.4);
      ${rows.map(({ text }, n) => `if(i==${n}){${text}}`).join("\n      else ")}}
    vec4 tint_=vec4(0.),shines_=vec4(0.);`;
