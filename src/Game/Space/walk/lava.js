/*! Open Historia — lava, as it lies between the plates of a molten world © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Its skin cools to black rafts that drift, and where they part one sees how hot it is below. It lights itself. BURNT is what the ground beside it looks like (groundLook.js), HOT the colour of a heat from 0 to 1.
import { Color, MeshStandardMaterial } from "three";
import { FAR, SKY } from "./air.js";
import { OVER } from "./stuff.js";

export const HOT = `uniform vec3 ember,blaze;uniform float rafted;vec3 hot(float t){return mix(mix(ember*vec3(.10,.04,.0),ember,smoothstep(0.,.45,t)),blaze,smoothstep(.4,1.,t))*(.15+3.2*t*t);}
vec2 torn_(vec2 p){return fract(sin(vec2(dot(p,vec2(127.1,311.7)),dot(p,vec2(269.5,183.3))))*43758.5453);}
// How far a place is from where two plates meet, in the size of a plate; and which plate it is.
vec2 plates(vec2 p){vec2 i=floor(p),f=fract(p),to=vec2(0.),by=vec2(0.);float best=9.,edge=9.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 b=vec2(float(x),float(y)),r=b+.15+.7*torn_(i+b)-f;float d=dot(r,r);if(d<best){best=d;to=r;by=b;}}for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 b=by+vec2(float(x),float(y)),r=b+.15+.7*torn_(i+b)-f;if(dot(to-r,to-r)>1e-5)edge=min(edge,dot(.5*(to+r),normalize(r-to)));}return vec2(edge,torn_(i+by).x);}
// How hot lava is at a place of its surface, 0 to 1: the same from the air and from its bank, so that nothing of it changes as he comes nearer. Bright melt with slow streaks of cooler skin; on it here and there a sheet of dark crust (rafted: 0 where a world has none), whose shape no net shows through;
// and in both cracks, large ones and, close by, small ones. px: how much of it a point of the picture covers, in metres. What is smaller than that is there with its mean, and never as single points. there: how much of it is to be seen; its cracks aren't worked out where that is nothing.
float melt(vec2 q,float px,float there){vec2 r_=vec2(q.x*.8-q.y*.6,q.x*.6+q.y*.8);vec4 far_=texture2D(grain,r_*.00061+.3),wide_=texture2D(grain,q*.0023+.1),near_=texture2D(grain,r_*.0127+.7),step_=texture2D(grain,q*.071+.2);
  float cool=smoothstep(.36,.64,far_.b*.4+wide_.g*.4+near_.b*.2),shape=far_.g*.42+wide_.r*.44+near_.g*.12+step_.r*.02,edge=.006+.003*px,crust=smoothstep(.575-edge,.575+edge,shape)*smoothstep(14.,3.,px)*rafted;
  vec2 b_=r_+4.6*sin(r_.yx*vec2(.083,.071)+vec2(0.,2.1))+2.3*sin(q.yx*vec2(.19,.23)+vec2(1.3,.4))+.55*sin(r_.yx*vec2(.83,.71))+.22*sin(q.yx*vec2(2.3,2.7))+(step_.ba-.5)*.5;float skin=mix(.82,.68,cool),dark=.24,seen=there>0.?smoothstep(1.3,.4,px):0.,close_=there>0.?smoothstep(.28,.07,px):0.;
  if(seen>0.){vec2 a=plates(b_*.075);float gap=mix(.16,.06,cool)*(.6+.9*step_.g),lit=smoothstep(gap,gap*.2,a.x);skin=mix(skin,mix(mix(.78,.42,cool)+.12*(a.y-.5)*cool,.96,lit*smoothstep(.0,.35,cool)),seen);dark=mix(dark,mix(.11+.06*a.y,.70,smoothstep(gap*.55,.0,a.x)),seen);}
  if(close_>0.){vec2 a=plates(b_*.38+5.);float lit=smoothstep(.075,.0,a.x);skin=mix(skin,skin+(.18*lit-.12*a.y*(1.-lit))*(.3+.7*cool),close_);dark+=.16*lit*close_;}
  return clamp(mix(skin,dark,crust),.03,1.);}`;
export const BURNT = `{vec3 rock_=c;float up_=vDry+.30*(fine.r-.5)+.10*(tiny.r-.5);
  c=mix(c,beach*(.7+.8*tiny.g),smoothstep(1.0,.1,up_)*.85);vec2 q_=g+vAt.y*vec2(.8,.6)+(mid.ba-.5)*5.+(fine.ba-.5)*.9;vec2 big_=plates(q_*.085),small_=plates(q_*.42+3.);
  float near_=smoothstep(140.,30.,off),wide_=.016+.03*mid.g,thin_=min(fwidth(big_.x),.4),seam=smoothstep(wide_+thin_,.0,big_.x)/(1.+2.*thin_/wide_)*smoothstep(.40,.60,wide.g*.5+mid.b*.5)+smoothstep(.030,.0,small_.x)*near_*smoothstep(.50,.62,mid.r*.5+wide.b*.5)*.7;
  c*=mix(.45,1.,smoothstep(.0,.05,big_.x))*mix(1.,.72+.28*smoothstep(.0,.06,small_.x),near_)*(.8+.4*small_.y);
  lit_=max(seam*(.35+.45*fine.g)*smoothstep(0.,.3,up_+.2),smoothstep(.17,-.03,up_)*(.16+.62*smoothstep(.40,.60,fine.r*.4+mid.g*.3+tiny.g*.3))*smoothstep(.22,.08,steep));
  c=mix(c,rock_,bare);wet_=0.;}`;

/** The colour of a world's lava, dull and at its hottest, for `all` (scene.js): red and orange, or its theme's own. */
export const emberOf = (theme) => { const [low, high] = theme?.bog?.ember || [[1, 0.1, 0.008], [1, 0.56, 0.13]]; return { ember: { value: new Color(...low) }, blaze: { value: new Color(...high) }, rafted: { value: theme?.bog?.rafts || 0 } }; };

/** How far it has run by now, in metres. */
export const RUNS = "vec2(seconds*.16,seconds*.05)";
/** `all`: what everything there is drawn with (scene.js). Each point of its shape has `over`: how deep it is there, in metres, and, with `spot`, where on the globe it lies, as the ground there counts it. */
export const lavaStuff = (all, spot = false) => {
  const m = new MeshStandardMaterial({ roughness: 0.95, metalness: 0, transparent: true, ...OVER });
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, all); s.vertexShader = s.vertexShader.replace("#include <common>", `#include <common>\nattribute float over;varying vec3 vAt;varying float vOver;${spot ? "attribute vec2 spot;varying vec2 vSpot;" : ""}`).replace("#include <project_vertex>", "#include <project_vertex>\nvAt=(modelMatrix*vec4(transformed,1.)).xyz;vOver=over;" + (spot ? "vSpot=spot;" : ""));
    s.fragmentShader = s.fragmentShader.replace("#include <common>", `#include <common>\nvarying vec3 vAt;varying float vOver;${spot ? "varying vec2 vSpot;" : ""}uniform sampler2D grain;${SKY}${FAR}${HOT}`)
      .replace("#include <color_fragment>", `float off=length(vAt-cameraPosition);vec2 g=${spot ? "vSpot" : "vAt.xz"}+${RUNS};vec4 fine=texture2D(grain,g*.41+.1),tiny=texture2D(grain,g*2.3);
        float there_=vOver<-.25?0.:smoothstep(-.06,.06,vOver)*smoothstep(380.,230.,off),heat=melt(g,max(length(dFdx(g)),length(dFdy(g))),there_);diffuseColor.rgb=mix(vec3(.030,.020,.018)*(.6+.9*tiny.g),vec3(.0),smoothstep(.3,.6,heat));diffuseColor.a=there_*smoothstep(.86,.95,abs(normalize(cross(dFdx(vAt),dFdy(vAt))).y));/* (Far off its points lie too far apart: open/lines.js draws the rivers there. And none lies on a steep side.) */vec3 leans=(viewMatrix*vec4(-((tiny.ba-.5)*1.3+(fine.ba-.5)*1.1).x,0.,-((tiny.ba-.5)*1.3+(fine.ba-.5)*1.1).y,0.)).xyz;`)
      .replace("#include <normal_fragment_maps>", "normal=normalize(normal+leans);").replace("#include <opaque_fragment>", "outgoingLight+=hot(heat);outgoingLight=seenFar(outgoingLight,vAt,cameraPosition);\n#include <opaque_fragment>");
  }; m.customProgramCacheKey = () => (spot ? "open-lava" : "still-lava"); return m;
};
