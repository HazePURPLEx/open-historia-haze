/*! Open Historia — what the hideout is made of, drawn close © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The walk's own material (walk/stuff.js) with this place's kinds after its last one, and the light of its lamps (light.js) on all of them. `lit` gives that light and the smoky air to anything else that
// stands here: ships, machines, people.
import { createStuff } from "../walk/stuff.js";
import { LIT } from "./light.js";
import { HAZE } from "./rock.js";

/** ribbed steel of a container, plates of a deck, cloth, a sign, a lit window, a lamp, steel with rust, worn paint on a floor, a drain, spilt oil, a hull, rope */
export const OF = Object.freeze({ ribs: 20, deck: 21, cloth: 22, sign: 23, window: 24, lamp: 25, steel: 26, worn: 27, drain: 28, oil: 29, hull: 30, rope: 31, plank: 9 });
/** For `more` of `lit`: in this light a red cloth would shine; here it has faded. */
export const FADED = "{vec3 d=diffuseColor.rgb;float l=dot(d,vec3(.3,.59,.11)),loud=smoothstep(.62,.88,(d.r-min(d.g,d.b))/max(.02,d.r));diffuseColor.rgb=mix(d,l*vec3(2.,.6,.45),loud*.8);}";

const HEAD = `uniform sampler2D deckSkin,deckBumps;${LIT}${HAZE}vec3 aired(vec3 c,vec3 at,vec3 eye){return hazed(c,at);}
vec3 along_(vec3 N,vec2 q){vec3 a=dFdx(vAt),b=dFdy(vAt);vec2 da=dFdx(q),db=dFdy(q);vec3 t=a*db.y-b*da.y;t-=N*dot(t,N);float l=length(t);return l>1e-9?t/l*sign(da.x*db.y-db.x*da.y+1e-20):vec3(0.);}
// Rust: where it runs down from the seams, and in blots.
float rust_(vec2 g,vec4 mid,vec4 wide){float run=texture2D(grain,vec2(g.x*.31,g.y*.021)).r;return smoothstep(.50,.72,run*.45+mid.r*.35+wide.g*.25);}`;
const KINDS = `
else if(k==20.){vec3 T=along_(N,q);float w=fwidth(q.x),s=fract(q.x/.28),near=1.-smoothstep(.05,.16,w);float up=smoothstep(.10,.16,s)*smoothstep(.34,.28,s),dn=smoothstep(.60,.66,s)*smoothstep(.84,.78,s),deep=smoothstep(.2,.3,s)*smoothstep(.75,.65,s);
 float r=rust_(g,mid,wide);r=max(r,smoothstep(.62,.3,fine.r+mid.g*.4+smoothstep(0.,.5,min(q.y,.5)))*.6);c*=(.80+.34*mid.r+.22*(wide.r-.5))*(1.-.10*(fine.g-.5));c=mix(c,vec3(.17,.065,.025)*(.55+.9*fine.r),r*.88);c*=mix(1.,.72+.28*deep,near);vec3 sl=T*(up-dn)*.75*near;lean=-vec2(dot(sl,gu),dot(sl,gv));rough_=mix(.52,.95,r);metal_=.15*(1.-r);bump_=.10;}
else if(k==21.){vec2 big=vec2(8.,6.),b=floor(g/big),e=min(fract(g/big),1.-fract(g/big))*big,p=g*.25+vec2(dice(b),dice(b.yx+7.));float d=min(e.x,e.y),pw=max(fwidth(g.x),fwidth(g.y)),tone=dice(b+3.),seam=smoothstep(.03+pw,.008,d)*min(1.,.06/max(pw,.001));vec3 plate=texture2D(deckSkin,p).rgb;vec2 way_=texture2D(deckBumps,p).xy*2.-1.;
 c=mix(plate,plate*c/vec3(.06),.35)*(1.05+.45*tone)*(.75+.5*wide.r);float shine=smoothstep(.03,.16,plate.g),damp=smoothstep(.60,.70,texture2D(grain,g*.021+.5).r*.7+mid.g*.3);c*=(1.-.7*seam)*(1.-.4*damp);rough_=mix(mix(.78,.42,shine),.12,damp);metal_=.5*shine;bump_=.04;lean-=way_*.9*(1.-.7*damp);}
else if(k==22.){vec2 h=q/.012;float near=smoothstep(.006,.002,max(fwidth(q.x),fwidth(q.y)));c*=.82+.25*mid.r+.16*(fine.r-.5)+near*.05*(sin(h.x*3.14)*sin(h.y*3.14));if(luck>.5)c=mix(c,vec3(.62,.56,.46),step(.5,fract(q.x*1.55))*.85);rough_=.95;bump_=.25;vec3 s_,h_;lampsAt(vAt,-N,-look,.9,s_,h_);glow+=c*s_*.38;}
else if(k==23.){float n=floor(luck*31.+.5);vec2 cell=vec2(q.x*(2.+mod(n,3.)),q.y),id=floor(cell);vec2 p=fract(cell);p=(p-.5)*vec2(1.25,1.35)+.5;float on=0.,w=max(fwidth(p.x),fwidth(p.y)),t=.055;
 for(int i=0;i<4;i++){vec2 a=floor(vec2(dice(id+n+float(i)*3.1),dice(id.yx+n*2.+float(i)*7.7))*3.)/2.,b=floor(vec2(dice(id+n*3.+float(i)*5.3+9.),dice(id.yx+n+float(i)*2.9+4.))*3.)/2.;a=.12+a*.76;b=.12+b*.76;vec2 d=b-a;float l=clamp(dot(p-a,d)/max(dot(d,d),1e-4),0.,1.);on=max(on,smoothstep(t+w,t-w*.5,length(p-a-d*l)));}
 float edge=smoothstep(.05,.03,min(min(q.x,1.-q.x),min(q.y,1.-q.y)));on=max(on,edge*.8);glow=vTint*(on*3.4+.16);c=vec3(.03);rough_=.35;}
else if(k==24.){vec3 T=normalize(cross(vec3(0.,1.,0.),N));vec3 d=normalize(vec3(dot(look,T),look.y,max(.05,-dot(look,N))));vec2 e=min(q,1.-q);float w=max(fwidth(q.x),fwidth(q.y));if(min(e.x,e.y)<.07||abs(q.x-.5)<.022){c=vec3(.05,.05,.055);rough_=.5;metal_=.4;}else{float on=step(.18,luck);vec3 warm=mix(vec3(1.,.60,.27),vec3(1.,.78,.50),fract(luck*17.));if(fract(luck*41.)>.88)warm=vec3(1.,.70,.22);vec3 in_=room(vec2(.55,.75)+q*vec2(1.4,1.05),vec3(2.5,2.35,2.6),d,.6+.4*fract(luck*9.))*warm*3.1;float cur=fract(luck*23.);if(cur>.45){float fold=.75+.25*sin((q.x+.05*sin(q.y*3.))*46.);float hang=cur>.75?step(q.x,.40)+step(.72,q.x):step(.42+cur*.3,q.y);in_=mix(in_,mix(vec3(.9,.34,.14),vec3(.86,.62,.34),fract(luck*7.))*fold*warm*.62,min(1.,hang)*.92);}
 in_=mix(in_,warm*.42,smoothstep(.05,.22,w));glow=in_*mix(.05,1.,on)*vTint;c=vec3(.015);rough_=.12;}}
else if(k==25.){float f=max(0.,dot(N,-look));glow=mix(vTint*vec3(1.5,1.1,.8),vec3(1.9,1.35,.75)*(.35+vTint),smoothstep(.55,1.,f)*step(.3,vTint.g))*1.6*(.12+.88*step(.01,vTint.r+vTint.g));c=vec3(.2);}
else if(k==26.){float r=rust_(g*1.4,mid,wide);r=max(r,smoothstep(.60,.75,fine.r*.5+mid.g*.6)*.7);c*=.8+.35*mid.r;c=mix(c,vec3(.16,.06,.025)*(.6+.8*fine.r),r*.85);rough_=mix(.42,.95,r);metal_=.55*(1.-r);bump_=.12;}
else if(k==27.){float gone=fine.r*.45+mid.r*.5+wide.r*.28+luck*.25;if(gone>.68)discard;c*=.7+.5*mid.r;rough_=.7;bump_=.06;}
else if(k==28.){float s=fract(q.x/.09),w=fwidth(q.x)/.09;c=mix(vec3(.012),c*(.7+.4*mid.r),mix(smoothstep(.5,.62,s),.45,smoothstep(.3,1.2,w)));vec2 e=vec2(q.y,0.);rough_=.5;metal_=.5;}
else if(k==29.){vec2 p=q*2.-1.;float r=length(p)+(mid.r-.5)*1.1+(fine.r-.5)*.25;if(r>.80)discard;c=mix(vec3(.012,.011,.010),vec3(.05,.045,.04),smoothstep(.45,.8,r));rough_=mix(.07,.5,smoothstep(.4,.8,r));metal_=0.;}
else if(k==30.){vec2 p=q/vec2(1.9,1.25);p.y+=.37*floor(p.x);vec2 id=floor(p),f=min(fract(p),1.-fract(p))*vec2(1.9,1.25);float pw=max(fwidth(q.x),fwidth(q.y)),seam=smoothstep(.02+pw,.004,min(f.x,f.y))*min(1.,.04/max(pw,.001)),t=dice(id+luck*31.);c*=.74+.4*t+.2*(mid.r-.5);if(t>.86)c=mix(c,vec3(.20,.21,.22),.7);float r=rust_(g,mid,wide);c=mix(c,vec3(.12,.055,.03),r*.62);c*=1.-.6*seam;rough_=mix(.4+.2*t,.9,r);metal_=.4*(1.-r);bump_=.07;}
else if(k==31.){float s=sin((q.y*42.+q.x*30.));c*=.75+.25*s*smoothstep(.02,.004,fwidth(q.y));rough_=.95;}
if(k!=25.&&k!=23.&&k!=24.){vec3 soft_,shine_,Nl=normalize(N-gu*lean.x-gv*lean.y-(gu*(fine.b-.5)+gv*(fine.a-.5))*bump_*.8);lampsAt(vAt,Nl,-look,rough_,soft_,shine_);glow+=c*(1.-metal_*.8)*soft_+shine_*mix(vec3(.05),c,metal_);}
else if(k==24.){vec3 soft_,shine_;lampsAt(vAt,N,-look,.12,soft_,shine_);glow+=shine_*.05;}
`;
export const createMade = (all) => createStuff(all, { extra: { key: "hideout", head: HEAD, kinds: KINDS, seen: "aired" } });

/** The lamps' light and the air, for a material of three.js. `more`: GLSL that may change diffuseColor, roughnessFactor and `own_` (light of its own); `o_` is where on the thing itself. */
export const lit = (m, all, { key = "", vary = null, more = "", much = 1 } = {}) => {
  const before = m.onBeforeCompile;
  m.onBeforeCompile = (s, renderer) => {
    before?.call(m, s, renderer); for (const name of ["lampLight", "lampWay", "lampLow", "lampSpan", "lampMuch", "haze"]) s.uniforms[name] = all[name]; s.uniforms.hideGrain = all.grain;
    s.vertexShader = s.vertexShader.replace("#include <common>", `#include <common>\nvarying vec3 lAt,o_;${vary ? vary.put + vary.both : ""}`).replace("#include <project_vertex>", `#include <project_vertex>\n{vec4 q=vec4(transformed,1.);\n#ifdef USE_INSTANCING\nq=instanceMatrix*q;\n#endif\nlAt=(modelMatrix*q).xyz;o_=position;${vary ? vary.go : ""}}`);
    s.fragmentShader = s.fragmentShader.replace("#include <common>", `#include <common>\nvarying vec3 lAt,o_;uniform sampler2D hideGrain;${LIT}${HAZE}${vary ? vary.both : ""}`)
      .replace("#include <emissivemap_fragment>", `#include <emissivemap_fragment>\n{vec3 own_=vec3(0.),Nw=normalize((vec4(normal,0.)*viewMatrix).xyz),s_,h_;${more}lampsAt(lAt,Nw,normalize(cameraPosition-lAt),roughnessFactor,s_,h_);totalEmissiveRadiance+=(diffuseColor.rgb*(1.-metalnessFactor*.75)*s_+h_*mix(vec3(.05),diffuseColor.rgb,metalnessFactor))*${much.toFixed(2)}+own_;}`)
      .replace("#include <opaque_fragment>", "outgoingLight=hazed(outgoingLight,lAt);\n#include <opaque_fragment>");
  };
  m.customProgramCacheKey = () => `hide-lit-${key}`; return m;
};
