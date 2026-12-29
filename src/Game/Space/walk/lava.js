/*! Open Historia — lava, as it lies between the plates of a molten world © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Its skin cools to black rafts that drift, and where they part one sees how hot it is below. It lights itself. BURNT is what the ground beside it looks like (groundLook.js), HOT the colour of a heat from 0 to 1.
import { Color, MeshStandardMaterial } from "three";
import { FAR, SKY } from "./air.js";
import { OVER } from "./stuff.js";

export const HOT = `uniform vec3 ember,blaze;uniform float rafted;vec3 hot(float t){return mix(mix(ember*vec3(.10,.04,.0),ember,smoothstep(0.,.45,t)),blaze,smoothstep(.4,1.,t))*(.15+3.2*t*t);}
vec2 torn_(vec2 p){return fract(sin(vec2(dot(p,vec2(127.1,311.7)),dot(p,vec2(269.5,183.3))))*43758.5453);}
// How far a place is from where two plates meet, in the size of a plate; and which plate it is.
vec2 plates(vec2 p){vec2 i=floor(p),f=fract(p),to=vec2(0.),by=vec2(0.);float best=9.,edge=9.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 b=vec2(float(x),float(y)),r=b+.15+.7*torn_(i+b)-f;float d=dot(r,r);if(d<best){best=d;to=r;by=b;}}for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 b=by+vec2(float(x),float(y)),r=b+.15+.7*torn_(i+b)-f;if(dot(to-r,to-r)>1e-5)edge=min(edge,dot(.5*(to+r),normalize(r-to)));}return vec2(edge,torn_(i+by).x);}
// Large dark rafts of many sizes that lie together on the small ones, so that from above a river is no even net: how much of its light gets past them (rafted: 0 where a world has none).
float rafts(vec2 q){if(rafted<=0.)return 1.;vec2 a=plates(q*.075+9.),b=plates(q*.031+2.);float over=max(step(.74,a.y)*smoothstep(.01,.06,a.x),step(.80,b.y)*smoothstep(.006,.03,b.x)),dim=.35*step(.45,a.y)*smoothstep(.0,.05,a.x);return 1.-max(over,dim)*rafted;}`;
export const BURNT = `{vec3 rock_=c;float up_=vDry+.30*(fine.r-.5)+.10*(tiny.r-.5);
  c=mix(c,beach*(.7+.8*tiny.g),smoothstep(1.0,.1,up_)*.85);vec2 q_=g+vAt.y*vec2(.8,.6)+(mid.ba-.5)*5.+(fine.ba-.5)*.9;vec2 big_=plates(q_*.085),small_=plates(q_*.42+3.);
  float near_=smoothstep(140.,30.,off),wide_=.016+.03*mid.g,thin_=min(fwidth(big_.x),.4),seam=smoothstep(wide_+thin_,.0,big_.x)/(1.+2.*thin_/wide_)*smoothstep(.40,.60,wide.g*.5+mid.b*.5)+smoothstep(.030,.0,small_.x)*near_*smoothstep(.50,.62,mid.r*.5+wide.b*.5)*.7;
  c*=mix(.45,1.,smoothstep(.0,.05,big_.x))*mix(1.,.72+.28*smoothstep(.0,.06,small_.x),near_)*(.8+.4*small_.y);
  lit_=max(seam*(.35+.45*fine.g)*smoothstep(0.,.3,up_+.2),smoothstep(.17,-.03,up_)*(.16+.62*smoothstep(.40,.60,fine.r*.4+mid.g*.3+tiny.g*.3))*smoothstep(.22,.08,steep));
  c=mix(c,rock_,bare);wet_=0.;}`;

/** The colour of a world's lava, dull and at its hottest, for `all` (scene.js): red and orange, or its theme's own. */
export const emberOf = (theme) => { const [low, high] = theme?.bog?.ember || [[1, 0.1, 0.008], [1, 0.56, 0.13]]; return { ember: { value: new Color(...low) }, blaze: { value: new Color(...high) }, rafted: { value: theme?.bog?.rafts || 0 } }; };

/** `all`: what everything there is drawn with (scene.js). Each point of its shape has `over`: how deep it is there, in metres. */
export const lavaStuff = (all) => {
  const m = new MeshStandardMaterial({ roughness: 0.95, metalness: 0, transparent: true, ...OVER });
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, all); s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nattribute float over;varying vec3 vAt;varying float vOver;").replace("#include <project_vertex>", "#include <project_vertex>\nvAt=(modelMatrix*vec4(transformed,1.)).xyz;vOver=over;");
    s.fragmentShader = s.fragmentShader.replace("#include <common>", `#include <common>\nvarying vec3 vAt;varying float vOver;uniform sampler2D grain;${SKY}${FAR}${HOT}`)
      .replace("#include <color_fragment>", `float off=length(vAt-cameraPosition);vec2 g=vAt.xz+vec2(seconds*.16,seconds*.05);vec4 wide=texture2D(grain,g*.011+.2),mid=texture2D(grain,g*.06+.6),fine=texture2D(grain,g*.41+.1),tiny=texture2D(grain,g*2.3);
        vec2 q=g+(mid.ba-.5)*7.+(fine.ba-.5)*1.1;vec2 a=plates(q*.19),b=plates(q*.71+5.);float open_=smoothstep(.62,.40,wide.r*.5+mid.r*.5),gap=mix(.05,.30,open_),big=smoothstep(gap,gap*.25,a.x),little=smoothstep(.11,.0,b.x)*.62,far_=smoothstep(60.,260.,off);
        float heat=max(max(big*(.72+.28*fine.r),little*(1.-far_)),.16+.16*fine.g*mid.g+.30*far_*open_)*rafts(q);heat=mix(heat,.95,smoothstep(.55,.05,vOver)*.45);diffuseColor.rgb=mix(vec3(.030,.020,.018)*(.6+.9*tiny.g),vec3(.0),smoothstep(.3,.6,heat));diffuseColor.a=vOver<-.25?0.:smoothstep(-.06,.06,vOver)*smoothstep(380.,230.,off)*smoothstep(.96,.99,abs(normalize(cross(dFdx(vAt),dFdy(vAt))).y));/* (Far off its points lie too far apart: open/lines.js draws the rivers there. Between two steps it would hang aslant.) */vec3 leans=(viewMatrix*vec4(-((tiny.ba-.5)*1.3+(fine.ba-.5)*1.1).x,0.,-((tiny.ba-.5)*1.3+(fine.ba-.5)*1.1).y,0.)).xyz;`)
      .replace("#include <normal_fragment_maps>", "normal=normalize(normal+leans);").replace("#include <opaque_fragment>", "outgoingLight+=hot(heat);outgoingLight=seenFar(outgoingLight,vAt,cameraPosition);\n#include <opaque_fragment>");
  }; m.customProgramCacheKey = () => "still-lava"; return m;
};
