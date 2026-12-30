/*! Open Historia — made worlds in the game: how the ground is drawn © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The game's own pieces of ground (open/scene.js) with a description's colours and surfaces on them. Far off it has the colour the picture from space has there; from close by that same colour with the
// description's own on it: how much lighter, darker, redder each place is than the description's ground is on the whole. So nothing changes its colour as he comes down, and what is dark from
// space is dark underfoot. The light is what the game has there, and its last steps (walk/finish.js) make a picture of it.
import { MeshLambertMaterial, Vector3 } from "three";
import { PERIOD } from "../../open/tiles.js";
import { FAR, SKY } from "../../walk/air.js";
import { LAID, sharedOf } from "../look.js";
import { madeGrain, madeSkins } from "./surfaces.js";

// (How bright the picture from space is, against its map; and how much of a description's own colour comes through where the map says otherwise.)
const BRIGHT = [1.24, 1.27, 1.31], OWN = 0.25;
// (Each surface is a hair wider or narrower than it was made, so that a whole number of them goes into the stretch after which the ground's grain begins anew: open/tiles.js PERIOD.)
export const evenly = (wide) => PERIOD / (Math.max(1, Math.round(PERIOD / wide / 100)) * 100);
/** `all`: what the picture of a place shares (walk/scene.js); `made`: made/join/heights.js madeOver; `globe`: { value: half across the world }. */
export const madeGround = (all, { made: say, tone }, globe) => {
  const its = sharedOf(say, madeGrain()), m = new MeshLambertMaterial(), uniforms = { globe, grain: its.grain, skins: madeSkins(), laidAs: its.laidAs, wideAs: { value: its.wideAs.value.map(evenly) }, ripples: its.ripples, tone: { value: new Vector3(...tone) } };
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, all, uniforms);
    s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nattribute vec3 hue;attribute vec2 spot,low;attribute vec4 was,dye,skin;uniform float globe;varying vec3 vAt,vDye,vUp,vHue,vAlong,vAcross;varying vec4 vSkin;varying vec2 vSpot;")
      .replace("#include <beginnormal_vertex>", `#include <beginnormal_vertex>
        {vec3 w=(modelMatrix*vec4(position,1.)).xyz,u=normalize(w+vec3(0.,globe,0.));float k=smoothstep(.7*low.y,.96*low.y,length(w-cameraPosition));sinks_=(u*(low.x*k))*mat3(modelMatrix);objectNormal=mix(normal,was.xyz,k*step(.1,dot(was.xyz,was.xyz)));vUp=mat3(modelMatrix)*objectNormal;vHue=hue;vDye=dye.rgb*dye.rgb;vSkin=skin;vSpot=spot;
        vec3 p=u*mat3(modelMatrix),b=abs(p),r,q;if(b.z>=b.x&&b.z>=b.y){r=vec3(sign(p.z),0.,0.);q=vec3(0.,1.,0.);}else if(b.x>=b.y){r=vec3(0.,0.,-sign(p.x));q=vec3(0.,1.,0.);}else{r=vec3(1.,0.,0.);q=vec3(0.,0.,-sign(p.y));}vAlong=mat3(modelMatrix)*normalize(r-p*dot(p,r));vAcross=mat3(modelMatrix)*normalize(q-p*dot(p,q));}`)
      .replace("void main() {", "vec3 sinks_;\nvoid main() {").replace("#include <begin_vertex>", "#include <begin_vertex>\ntransformed-=sinks_;").replace("#include <project_vertex>", "#include <project_vertex>\nvAt=(modelMatrix*vec4(transformed,1.)).xyz;");
    s.fragmentShader = s.fragmentShader.replace("#include <common>", `#include <common>\n${SKY}${FAR}uniform sampler2D grain;uniform highp sampler2DArray skins;uniform float globe;uniform vec3 tone;varying vec3 vHue,vAlong,vAcross;varying vec2 vSpot;\n${LAID}`)
      .replace("#include <color_fragment>", `float off=length(vAt-cameraPosition),mid_=smoothstep(520.,60.,off),afar=smoothstep(150.,5000.,off);vec4 vast_=texture2D(grain,vSpot*.0004+.2),wide_=texture2D(grain,vSpot*.0031+.6),near_=texture2D(grain,vSpot*.19),some_=texture2D(grain,vSpot*.021);
        vec3 N_=normalize(vUp),out_=normalize(vAt+vec3(0.,globe,0.));float up_=dot(N_,out_),a_=dot(N_,vAlong),b_=dot(N_,vAcross),steep_=smoothstep(.80,.55,up_);bool x_=abs(a_)>abs(b_);vec4 got=laid(vSpot,vec2(x_?vSpot.y:vSpot.x,-vAt.y),steep_,vSkin,off);
        vec3 seen=vHue*vec3(${BRIGHT.map((v) => v.toFixed(3)).join()}),own_=vDye/tone;seen*=.72+.30*some_.r+.26*wide_.r;vec3 c=seen*mix(mix(own_,vDye/max(seen,vec3(.02)),${OWN.toFixed(2)}),vec3(1.),afar);c*=(1.+.18*(near_.r-.5)*mid_)*(1.+got.b*(1.-.6*afar));diffuseColor.rgb=c;`)
      .replace("#include <normal_fragment_maps>", "{vec3 lies_=mix(vAlong*got.r+vAcross*got.g,(x_?vAcross:vAlong)*got.r-out_*got.g,steep_)-(vAlong*(near_.b-.5)+vAcross*(near_.a-.5))*.35*mid_-(vAlong*(some_.b-.5)+vAcross*(some_.a-.5))*.55*smoothstep(4000.,500.,off)-(vAlong*(wide_.b-.5)+vAcross*(wide_.a-.5))*.45*smoothstep(16000.,3000.,off);normal=normalize(normal+(viewMatrix*vec4(lies_,0.)).xyz);}")
      .replace("#include <opaque_fragment>", "outgoingLight=seenFar(outgoingLight,vAt,cameraPosition);\n#include <opaque_fragment>");
  };
  m.customProgramCacheKey = () => "made-open"; return m;
};
