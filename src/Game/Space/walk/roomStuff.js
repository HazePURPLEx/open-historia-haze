/*! Open Historia — how a room one looks into is drawn: lit by its own lamps and by what comes in from outside, behind real glass © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The light itself is worked out before (roomLight.js, the attribute `lit`: [lamps, daylight]). For a shop (shops.js) and the hall of the government (hall.js).
import { FrontSide, ShaderMaterial } from "three";
import { FAR, SKY } from "./air.js";
import { createStuff } from "./stuff.js";

// The room has its light from `lit`, not from the sky and the Sun over the city; the lamps shine back from whatever is smooth.
/** `lamps`: [[x, y, z, how strong], …] in the room's own metres. `extra`: kinds of its own, as createStuff takes them. `glow`: light of its own besides (GLSL). */
export const roomStuff = (all, { key, lamps, head = "", kinds = "", glow = "" }) => {
  const m = createStuff(all, { extra: { key: `${key}-room`, head, kinds } }), was = m.onBeforeCompile;
  m.onBeforeCompile = (s) => {
    was(s); s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nattribute vec2 lit;varying vec2 vLit;varying vec3 vIn,vSide,vEye;").replace("#include <project_vertex>", "#include <project_vertex>\nvLit=lit;vIn=position;vSide=normal;{mat4 to=modelMatrix*instanceMatrix;vEye=transpose(mat3(to))*(cameraPosition-to[3].xyz);}");
    s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nvarying vec2 vLit;varying vec3 vIn,vSide,vEye;").replace("#include <lights_fragment_end>", `#include <lights_fragment_end>
      {vec3 warm=vec3(1.,.80,.56)*(.95+lamps*.55),day=vec3(.95,1.,1.05)*indoors*3.6,n=normalize(vSide+leansIn),v=normalize(vEye-vIn);if(dot(n,v)<0.)n=-n;reflectedLight.directDiffuse=vec3(0.);reflectedLight.directSpecular=vec3(0.);reflectedLight.indirectDiffuse=diffuseColor.rgb*(warm*vLit.x+day*vLit.y);
      float gloss=exp2(10.*(1.-rough_)+1.),shines=0.,fr=.04+.96*pow(1.-max(0.,dot(n,v)),5.);vec3 spec=mix(vec3(.05),diffuseColor.rgb,metal_);${lamps.map(([x, y, z, much = 1]) => `{vec3 l=vec3(${x.toFixed(2)},${y.toFixed(2)},${z.toFixed(2)})-vIn;float d=length(l);vec3 h=normalize(l/d+v);shines+=pow(max(0.,dot(n,h)),gloss)*(gloss+2.)*${(0.11 * much).toFixed(3)}/(.4+d*d);}`).join("")}
      float win=smoothstep(.0,.5,reflect(-v,n).z)*(1.-rough_);reflectedLight.indirectSpecular=min(vec3(4.),(spec+fr*.25*(1.-rough_))*(warm*shines*smoothstep(.05,.5,vLit.x)+day*win*.5*(vLit.y*.8+.2)+warm*.10*metal_));${glow}}`).replace("vec3 leans=", "vec3 leansIn=-gu*lean.x-gv*lean.y;vec3 leans=");
  };
  m.customProgramCacheKey = () => `walk-${key}-room`; return m;
};
/** Its glass. */
export const paneStuff = (all) => new ShaderMaterial({ uniforms: { ...all }, transparent: true, premultipliedAlpha: true, depthWrite: false, side: FrontSide, vertexShader: "attribute vec4 stuff;varying vec3 vAt,vN;varying float vLuck;void main(){mat4 to=modelMatrix*instanceMatrix;vec4 q=to*vec4(position,1.);vAt=q.xyz;vN=normalize(mat3(to)*normal);vLuck=stuff.y;gl_Position=projectionMatrix*viewMatrix*q;}",
  fragmentShader: `precision highp float;varying vec3 vAt,vN;varying float vLuck;uniform sampler2D grain;uniform float lamps;${SKY}${FAR}
  void main(){vec3 v=normalize(vAt-cameraPosition),n=normalize(vN+(vec3(fract(vLuck*17.),fract(vLuck*41.),fract(vLuck*73.))-.5)*.02);float f=.05+.95*pow(1.-clamp(dot(n,-v),0.,1.),5.);vec3 r=reflect(v,n);float houses=smoothstep(.16,.26,r.y+.12*(texture2D(grain,vec2(atan(r.x,r.z)*.6,.3)).r-.5));vec3 c=mix(skyBare(vec3(r.x,abs(r.y)+.05,r.z))*.22,skyBare(r),houses);
  float dirt=.012+.03*smoothstep(.5,.8,texture2D(grain,vAt.xy*.31+vAt.z*.27).r);float a=clamp(f+dirt,0.,1.);gl_FragColor=vec4(seenFar(c*f/a+vec3(.05)*dirt/a,vAt,cameraPosition)*a,a);}` });
