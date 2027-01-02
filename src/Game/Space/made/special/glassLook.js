/*! Open Historia — made worlds: how crystals of glass are drawn in the game © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// A look goes into the glass bent, runs to the face behind (it knows the planes of each form: glassCut.js), part of it goes out there and the rest is thrown back and runs on. What it meets outside is the ground,
// the sun or the sky; where that is open what stands behind is seen itself. On its way the glass takes light away, each poured layer another colour, and it crosses cracks that lie in it. Its worn edges are white.
import { MeshLambertMaterial, MeshDepthMaterial, RGBADepthPacking, Vector3, Vector4 } from "three";
import { FAR, SKY } from "../../walk/air.js";
import { FORMS, forms, PLANES } from "./glassCut.js";

const HEAD = "attribute vec4 dyeAt;attribute vec2 sizes;attribute vec4 dyes,stuff,backA,backB,backC;uniform vec2 reachOf;", PUT = "float ca_=cos(dyeAt.w),sa_=sin(dyeAt.w);vec3 to_=position*sizes.xyx;transformed=vec3(ca_*to_.x-sa_*to_.z,to_.y,sa_*to_.x+ca_*to_.z)+dyeAt.xyz;";
const GLASS = `
#define MANY ${PLANES}
uniform vec4 cuts[${FORMS * PLANES}];uniform vec3 floorTone;uniform sampler2D grain;
varying vec3 vAt,vIn,vFace;varying vec2 vTurn;flat varying vec4 gA,gB,gC;flat varying vec4 gOwn;
vec3 rim_(vec3 n){return normalize(n.x*gA.xyz+n.y*gB.xyz+n.z*gC.xyz);}
vec3 turned(vec3 v){return vec3(vTurn.x*v.x-vTurn.y*v.z,v.y,vTurn.y*v.x+vTurn.x*v.z);}
vec3 world_(vec3 d){return vec3(vTurn.x*d.x+vTurn.y*d.z,d.y,vTurn.x*d.z-vTurn.y*d.x);}
float thrown(float c,float from,float to){float g=sqrt(max(0.,1.-from*from/(to*to)*(1.-c*c))),a=(from*c-to*g)/(from*c+to*g),b=(from*g-to*c)/(from*g+to*c);return g<=0.?1.:clamp(.5*(a*a+b*b),0.,1.);}
// The colour the glass lets through there, by the layer it is in: blue, violet, and thin clear ones.
#ifdef CLEAR
#define BENDS 1.9
vec3 layer(vec3 p){return vec3(.90,.95,.985);}
#else
#define BENDS 1.52
vec3 layer(vec3 p){float s=dot(p,normalize(vec3(.34,1.,.21)))/gOwn.z*9.+gOwn.y*7.+1.1*(texture2D(grain,p.xz/gOwn.z*.35+gOwn.y).r-.5),k=floor(s),f=s-k,a=fract(sin(k*12.9898+3.1)*43758.5),b=fract(sin((k+1.)*12.9898+3.1)*43758.5),h=mix(a,b,smoothstep(.86,1.,f));return mix(mix(vec3(.30,.55,.97),vec3(.58,.38,.96),smoothstep(.42,.62,h)),vec3(.74,.84,1.),smoothstep(.80,.92,h));}
#endif
`;
const TRACE = `
vec3 sunC=vec3(0.);
#if NUM_DIR_LIGHTS > 0
sunC=directionalLights[0].color;
#endif
vec3 to=turned(toSun),v=turned(normalize(vAt-cameraPosition)),n=normalize(vFace);if(dot(n,v)>0.)n=-n;float off=length(vAt-cameraPosition),big=gOwn.z;int form_=int(gOwn.x)*MANY;
vec3 land_=floorTone*(sunC*max(to.y,0.)*.3183+ambientLightColor*.3183);
// (How near it is to the next edge, and whether the edge is struck there: the glass is white with small breaks, and its face bends.)
vec3 q=vec3(dot(gA.xyz,vIn)+gA.w,dot(gB.xyz,vIn)+gB.w,dot(gC.xyz,vIn)+gC.w);float near1=9.,near2=9.;for(int i=1;i<MANY;i++){vec4 c=cuts[form_+i];float d=(c.w-dot(c.xyz,q))/length(c.x*gA.xyz+c.y*gB.xyz+c.z*gC.xyz);if(d<near1){near2=near1;near1=d;}else if(d<near2)near2=d;}
vec2 on_=abs(n.y)>.7?vIn.xz:abs(n.x)>abs(n.z)?vIn.zy:vIn.xy;float unit_=max(big,.3);vec4 g1=texture2D(grain,on_/unit_*1.7+gOwn.y*3.),g2=texture2D(grain,on_/unit_*6.3+gOwn.y),g3=texture2D(grain,on_*.9);float wide_=unit_*(.0025+.0055*smoothstep(.45,.65,g1.r)),px=length(fwidth(vIn)),edge_=smoothstep(wide_+px,wide_*.55,near2)*min(1.,wide_/max(px*.7,1e-4));
float shell_=sin(near2/unit_*210.+g2.r*9.)*edge_;vec3 m=normalize(n+(vec3(g2.b,g1.a,g2.a)-.5)*(.05+.9*edge_)+.10*shell_*vec3(g1.b-.5,.5,g1.a-.5));if(dot(m,v)>-.02)m=n;
float cos_=max(-dot(m,v),.02),F=thrown(cos_,1.,BENDS);
// What a look meets outside: the ground with the line of the horizon, the sky's breath over it, the sun.
#define OUT_(d) (mix(land_*(.55+.45*smoothstep(0.,-.35,(d).y)),land_*.035+skyBare(world_(normalize(vec3((d).x,max((d).y,.02),(d).z))))*.25,smoothstep(-.006,.010,(d).y))+sunC*(pow(max(dot(d,to),0.),900.)*5.+pow(max(dot(d,to),0.),22.)*.34+pow(max(dot(d,to),0.),5.)*.05))
vec3 sum=vec3(0.),left_=vec3(1.)*(1.-F),d=refract(v,m,1./BENDS),at=vIn,spark=vec3(0.);float through=0.,bare=0.;
for(int b=0;b<4;b++){
  vec3 dc=vec3(dot(gA.xyz,d),dot(gB.xyz,d),dot(gC.xyz,d)),pc=vec3(dot(gA.xyz,at)+gA.w,dot(gB.xyz,at)+gB.w,dot(gC.xyz,at)+gC.w);float run=1e6;int hit=0;
  for(int i=0;i<MANY;i++){vec4 c=cuts[form_+i];float k=dot(c.xyz,dc);if(k>1e-5){float t=(c.w-dot(c.xyz,pc))/k;if(t<run&&t>-1e-3*big){run=max(t,0.);hit=i;}}}
  if(run>1e5)break;
  // (Cracks: two sheets in each crystal, seen where they are torn, bright where the sun lies in them.)
  for(int k=0;k<2;k++){float o=gOwn.y*9.+float(k)*3.7;vec3 c=normalize(vec3(sin(o*5.1),.55*sin(o*3.3+1.),cos(o*5.1)));float w=dot(c,dc),t=(.22*sin(o*7.7)+c.y*.40-dot(c,pc-vec3(0.,.0,0.)))/(abs(w)<1e-4?1e-4:w);if(t>0.&&t<run){vec3 h=pc+dc*t;vec3 a_=normalize(cross(c,vec3(0.,1.,.01)));vec2 u=vec2(dot(h,a_),(dot(h,cross(a_,c))-.16-.22*fract(o*.37))*2.1);float s_=.16+.30*fract(o*.73),r_=0.;for(int j=0;j<5;j++){float g_=float(j)*1.2566+o;r_=max(r_,dot(u,vec2(cos(g_),sin(g_)))*(.72+.9*fract(sin(o*3.1+float(j)*7.7)*437.5)));}
    vec2 f_=u+vec2(cos(o),sin(o))*s_*2.1;float l_=length(f_),torn=smoothstep(s_,s_*.985,r_),rim=torn*smoothstep(s_*.955,s_*.99,r_),rib=.5+.5*sin(l_*74.+3.*sin(l_*23.+o)),ray=texture2D(grain,vec2(atan(f_.y,f_.x)*.9+o,l_*.22)).r;float flash=pow(abs(dot(normalize(rim_(c)),normalize(to-d))),9.);vec3 hue=mix(vec3(.80,.88,1.),.66+.34*cos(6.2832*(l_*2.1+abs(w)*.4+vec3(0.,.33,.62))),.35);
    sum+=left_*hue*(sunC*(.018+.50*flash)+land_*.35)*torn*(.10+.09*rib*rib+.34*smoothstep(.48,.72,ray)+.55*rim);left_*=1.-torn*(.16+.30*smoothstep(.5,.7,ray));}}
  // (Three looks at the layers on the way, and the deeper the glass the darker.)
  float part=run/max(gOwn.w,1e-3);vec3 dye_=layer(at+d*run*.17)*layer(at+d*run*.5)*layer(at+d*run*.83);left_*=pow(max(dye_,vec3(1e-3)),vec3(.333*min(part,7.)*.62));at+=d*run;
#ifndef CLEAR
  sum+=left_*sunC*vec3(.10,.16,.50)*.020*min(part,3.)*(1.+2.*pow(max(dot(d,to),0.),3.));
#else
  /* (What one sees in a cut stone is its other sides, most of them dark, a few white.) */ {float t_=fract(sin(float(hit*7+b*3)+gOwn.y*40.)*437.5);sum+=left_*(sunC*.05+land_)*vec3(.80,.93,1.)*(.05+2.1*t_*t_*t_*t_);}
#endif
  if(hit==0){sum+=left_*land_*.9;break;}
  vec3 out_=rim_(cuts[form_+hit].xyz);float c=dot(d,out_),f=thrown(c,BENDS,1.);if(f<.999){vec3 e=refract(d,-out_,BENDS);float up_=smoothstep(-.02,.05,e.y);sum+=left_*(1.-f)*OUT_(e);
#ifdef CLEAR
    /* (Diamond throws each colour out at a slant of its own: fire.) */ sum+=left_*(1.-f)*sunC*.50*pow(max(dot(e,to),0.),14.)*(.5+.5*cos(6.2832*(dot(e,to)*16.+gOwn.y*3.+vec3(0.,.33,.67))));
#endif
    if(b==0){bare=(1.-f)*up_*dot(left_,vec3(.25,.45,.30));}}
  left_*=f;if(left_.b<.012||(b>0&&off>600.))break;d=reflect(d,out_);at+=d*1e-3*big;
}
vec3 r=reflect(v,m),h_=normalize(to-v);float nh=max(dot(m,h_),0.);sum+=F*OUT_(r)+sunC*(.04+.96*pow(1.-max(dot(h_,-v),0.),5.))*pow(nh,420.)*9.;
// (Struck edges throw the light about.)
float white_=clamp(edge_*(.35+.65*g2.g)*.8,0.,1.);vec3 lit_=vec3(.56,.64,.92)*(sunC*(max(dot(m,to),0.)*.3183+.035)+ambientLightColor*.3183+land_*.6*max(0.,.5-m.y*.5));sum=mix(sum,lit_,white_*.62);
float solid_=clamp(1.-bare*(1.-white_),.0,1.);`;

/** `game`: walk/scene.js's shared light; `grain`: the noises; `tone`: the colour of the ground on the whole; `reach`: { value: { x, y } }, from where to where this net is drawn; `clear`: diamond, not poured glass. */
export const glassLook = ({ game, grain, tone, reach, clear = false }) => {
  const m = new MeshLambertMaterial({ transparent: true, depthWrite: true }), uniforms = { cuts: { value: forms.flat().map((c) => new Vector4(...c)) }, floorTone: { value: new Vector3(...tone) }, grain: { value: grain }, reachOf: reach };
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, game, uniforms);
    s.vertexShader = s.vertexShader.replace("#include <common>", `#include <common>\n${HEAD}varying vec3 vAt,vIn,vFace;varying vec2 vTurn;flat varying vec4 gA,gB,gC;flat varying vec4 gOwn;`)
      .replace("#include <begin_vertex>", `#include <begin_vertex>\n${PUT}vAt=transformed;vIn=to_;vTurn=vec2(ca_,-sa_);vec3 by_=1./sizes.xyx;gA=vec4(backA.xyz*by_,backA.w);gB=vec4(backB.xyz*by_,backB.w);gC=vec4(backC.xyz*by_,backC.w);vFace=normalize(normal*by_);gOwn=vec4(floor(stuff.z+.0005),fract(stuff.z+.0005)+dyes.w,1./length(gB.xyz),1./max(length(gA.xyz),length(gC.xyz)));{float d_=distance(dyeAt.xyz,cameraPosition);if(d_<reachOf.x||d_>=reachOf.y)transformed=vec3(0.,-1e7,0.);}`)
      .replace("#include <beginnormal_vertex>", "vec3 objectNormal=vec3(0.,1.,0.);");
    s.fragmentShader = s.fragmentShader.replace("#include <common>", `#include <common>\n${clear ? "#define CLEAR\n" : ""}${SKY}${FAR}${GLASS}`).replace("#include <opaque_fragment>", `${TRACE}\noutgoingLight=seenFar(sum,vAt,cameraPosition);diffuseColor.a=solid_;if(!(outgoingLight.r+outgoingLight.g+outgoingLight.b<1e5))outgoingLight=vec3(0.);\n#include <opaque_fragment>`);
  };
  m.customProgramCacheKey = () => (clear ? "made-diamond" : "made-glass"); return m;
};
/** Its shade. */
export const glassShade = () => { const m = new MeshDepthMaterial({ depthPacking: RGBADepthPacking }); m.onBeforeCompile = (s) => { s.uniforms.reachOf = { value: { x: 0, y: 1, isVector2: true } }; s.vertexShader = s.vertexShader.replace("#include <common>", `#include <common>\n${HEAD}`).replace("#include <begin_vertex>", `#include <begin_vertex>\n${PUT}`); }; m.customProgramCacheKey = () => "made-glass-shade"; return m; };
