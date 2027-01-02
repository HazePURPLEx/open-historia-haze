/*! Open Historia — made worlds in the game: how the ground is drawn © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The game's own pieces of ground (open/scene.js) with a description's colours and surfaces on them. Far off it has the colour the picture from space has there; from close by that same colour with the
// description's own on it: how much lighter, darker, redder each place is than the description's ground is on the whole. So nothing changes its colour as he comes down, and what is dark from
// space is dark underfoot. The light is what the game has there, and its last steps (walk/finish.js) make a picture of it.
import { MeshLambertMaterial, Vector3 } from "three";
import { PERIOD } from "../../open/tiles.js";
import { FAR, SKY } from "../../walk/air.js";
import { SCANNED } from "../../walk/groundLook.js";
import { scans } from "../../walk/scans.js";
import { LAID, sharedOf } from "../look.js";
import { ownOf } from "../ownLook.js";
import { BRIGHT, OWN, WHOLE } from "./colours.js";
import { madeGrain, madeSkins } from "./surfaces.js";
import { UNDERFOOT, underfootOf } from "./underfoot.js";

// (`whole`, a planet whose land is all its description's: from very far off it has the colours of its map alone.)
const NEAR = 1.3;
// (Ripples of sand, as many as go into the stretch after which the grain begins anew; and rock in layers, each as thick as the description says: by how high it lies, so that a layer goes all round a mountain.)
// (Sand that a description says nothing of has been blown over all the same; and what is on the whole one colour is mottled close by: finer and coarser, damper and drier.)
const RIPPLED = 0.6, MOTTLED = `{float m_=smoothstep(.36,.64,some_.g*.55+near_.g*.45);c*=mix(1.,mix(.74,1.16,m_),smoothstep(420.,60.,off)*(1.-steep_));}`;
const wave = (k) => ((Math.round((k * PERIOD) / (2 * Math.PI)) * 2 * Math.PI) / PERIOD).toFixed(6), RIPPLES = `if(ripples>0.){float r_=vSkin.x*(1.-steep_)*smoothstep(90.,14.,off)*ripples*(2.6-1.6*low_);vec2 g_=vec2(${wave(3.6)},${wave(2.2)});float w_=dot(vSpot,g_)+dot(g_,vec2(1.6,1.1))*(some_.r*3.+near_.r*.8);got.rg+=vec2(.85,.52)*cos(w_)*.30*r_;c*=1.+.07*sin(w_)*r_;}`;
const LAYERS = `if(layers>0.&&steep_>.02){float h_=vAt.y+zero+dot(vAt.xz,vAt.xz)/(2.*globe)+5.*(some_.r-.5)+1.3*(near_.r-.5),a_=texture2D(grain,vec2(h_/(layers*21.),wide_.r*.06),-1.).r,b_=texture2D(grain,vec2(h_/(layers*4.7)+.4,wide_.g*.05),-1.).g;c*=1.+steep_*((a_-.5)*1.5+(b_-.5)*.9*smoothstep(2600.,500.,off));lean_h=(b_-.5)*steep_*smoothstep(900.,120.,off);}`;
// (At his feet: underfoot.js. Further on the same grounds are laid out six times as wide, so that bare rock and drifts of stones are still seen there.)
const FEET = `float feet_=footOn*smoothstep(46.,24.,off);if(footOn>0.&&off<260.){vec4 wide1_=texture2D(grain,vSpot*.04+.13),wide2_=texture2D(grain,vSpot*.11+.71);float lvl_=1.-steep_,stones_=smoothstep(.50,.60,wide1_.r*.6+wide2_.g*.4)*lvl_,shows_=smoothstep(.555,.615,wide1_.g*.62+wide2_.r*.38)*lvl_,turns_=texture2D(grain,vSpot*.13+.55).g;vec2 q_=steep_<.5?vSpot:vec2(x_?vSpot.y:vSpot.x,-vAt.y);vec3 ax_=dFdx(vAt),ay_=dFdy(vAt);vec2 qx_=steep_<.5?vec2(dot(ax_,vAlong),dot(ax_,vAcross)):vec2(dot(ax_,x_?vAcross:vAlong),-ax_.y),qy_=steep_<.5?vec2(dot(ay_,vAlong),dot(ay_,vAcross)):vec2(dot(ay_,x_?vAcross:vAlong),-ay_.y);vec3 to_=normalize(cameraPosition-vAt),eye_=vec3(dot(to_,vAlong),dot(to_,vAcross),steep_<.5?dot(to_,out_):0.),sun_=vec3(dot(toSun,vAlong),dot(toSun,vAcross),steep_<.5?dot(toSun,out_):0.);if(steep_>=.5)eye_.xy=vec2(0.);
vec3 h_;vec2 l_,b_s;float n_;if(feet_>0.){under(q_,qx_,qy_,vSkin,vec2(stones_,shows_),turns_,off,eye_,sun_,h_,l_,b_s,n_);float k=feet_*(1.-n_);feet_=k;hue_=mix(hue_,h_,k);got.rg=mix(got.rg,l_,k);got.b*=1.-.8*k;dye_=mix(dye_,mix(dye_,footBed,.45),b_s.x*k);dye_=mix(dye_,mix(dye_,footBed,.8),b_s.y*k);}
float mid1_=smoothstep(16.,30.,off)*smoothstep(260.,110.,off);if(mid1_>0.){underFar(q_/6.,qx_/6.,qy_/6.,vSkin,vec2(stones_,shows_),h_,l_,n_);float k=mid1_*(1.-n_)*.6;hue_*=mix(vec3(1.),h_,k);got.rg+=l_*k*.7;}}`;
// (Each surface is a hair wider or narrower than it was made, so that a whole number of them goes into the stretch after which the ground's grain begins anew: open/tiles.js PERIOD.)
export const evenly = (wide) => PERIOD / (Math.max(1, Math.round(PERIOD / wide / 100)) * 100);
// (made/ownLook.js is written for flat land and its own light. Here the land is a ball, and what comes off it goes into the sky of the game.)
const onBall = (code) => code.replaceAll("vAt.xz", "vSpot").replaceAll("y_=vAt.y+", "y_=vAt.y+zero+dot(vAt.xz,vAt.xz)/(2.*globe)+").replaceAll("up_.y", "LEVEL").replaceAll("up_.x", "N_.x").replaceAll("up_.z", "N_.z").replace(/\bup_\b/g, "N_").replaceAll("LEVEL", "up_").replaceAll("skyAt(", "skyBare(").replace(/\beye\b/g, "cameraPosition").replace(/\bsunlit\b/g, "sunTint");
/** `all`: what the picture of a place shares (walk/scene.js); `made`: made/join/heights.js madeOver; `globe`: { value: half across the world }. */
export const madeGround = (all, { made: say, tone }, globe) => {
  const { whole = false } = say, blown = whole && say.own ? ownOf(say) : null, zero = { value: 0 }, layers = { value: (say.own?.look !== "layered" && say.ground.find((one) => one.steep && one.strata)?.strata) || 0 }, its = sharedOf(say, madeGrain()), m = new MeshLambertMaterial(), feet = whole ? underfootOf(say, evenly) : null, uniforms = { globe, grain: its.grain, skins: madeSkins(), laidAs: its.laidAs, wideAs: { value: its.wideAs.value.map(evenly) }, ripples: whole && !its.ripples.value && say.skins[0] === "sand" ? { value: RIPPLED } : its.ripples, tone: { value: new Vector3(...tone) }, ...(whole ? { zero, layers } : {}), ...(blown ? blown.uniforms : {}), ...(feet ? feet.uniforms : {}) }; m.userData.zero = zero; if (feet) m.addEventListener("dispose", feet.dispose);
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, all, uniforms, { scans });
    s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nattribute vec3 hue;attribute vec2 spot,low;attribute vec4 was,dye,skin;uniform float globe;varying vec3 vAt,vDye,vUp,vHue,vAlong,vAcross;varying vec4 vSkin;varying vec2 vSpot;varying float vOwn;")
      .replace("#include <beginnormal_vertex>", `#include <beginnormal_vertex>
        {vec3 w=(modelMatrix*vec4(position,1.)).xyz,u=normalize(w+vec3(0.,globe,0.));float k=smoothstep(.7*low.y,.96*low.y,length(w-cameraPosition));sinks_=(u*(low.x*k))*mat3(modelMatrix);objectNormal=mix(normal,was.xyz,k*step(.1,dot(was.xyz,was.xyz)));vUp=mat3(modelMatrix)*objectNormal;vHue=hue;vDye=dye.rgb*dye.rgb;vSkin=skin;vSpot=spot;vOwn=dye.a;
        vec3 p=u*mat3(modelMatrix),b=abs(p),r,q;if(b.z>=b.x&&b.z>=b.y){r=vec3(sign(p.z),0.,0.);q=vec3(0.,1.,0.);}else if(b.x>=b.y){r=vec3(0.,0.,-sign(p.x));q=vec3(0.,1.,0.);}else{r=vec3(1.,0.,0.);q=vec3(0.,0.,-sign(p.y));}vAlong=mat3(modelMatrix)*normalize(r-p*dot(p,r));vAcross=mat3(modelMatrix)*normalize(q-p*dot(p,q));}`)
      .replace("void main() {", "vec3 sinks_;\nvoid main() {").replace("#include <begin_vertex>", "#include <begin_vertex>\ntransformed-=sinks_;").replace("#include <project_vertex>", "#include <project_vertex>\nvAt=(modelMatrix*vec4(transformed,1.)).xyz;");
    s.fragmentShader = s.fragmentShader.replace("#include <common>", `#include <common>\n${SKY}${FAR}uniform sampler2D grain;uniform highp sampler2DArray skins,scans;uniform float globe;uniform vec3 tone;varying vec3 vHue,vAlong,vAcross;varying vec2 vSpot;\n${SCANNED}\n${LAID}${whole ? "uniform float zero,layers;" : ""}${blown ? `\n#define ON_BALL\n${blown.head}` : ""}${whole ? UNDERFOOT : ""}`)
      .replace("#include <color_fragment>", `float off=length(vAt-cameraPosition),mid_=smoothstep(520.,60.,off),afar=smoothstep(${say.whole ? "3000.,40000." : "150.,5000."},off);vec4 vast_=texture2D(grain,vSpot*.0004+.2),wide_=texture2D(grain,vSpot*.0031+.6),near_=texture2D(grain,vSpot*.19),some_=texture2D(grain,vSpot*.021);
        vec3 dye_=vDye,hue_=vec3(1.),N_=normalize(vUp),out_=normalize(vAt+vec3(0.,globe,0.));float up_=dot(N_,out_),a_=dot(N_,vAlong),b_=dot(N_,vAcross),steep_=smoothstep(.80,.55,up_);bool x_=abs(a_)>abs(b_);vec4 got=laid(vSpot,vec2(x_?vSpot.y:vSpot.x,-vAt.y),steep_,vSkin,off);
        // (What a description lays there is seen from some way off. At his feet the game's own photographs of crust and gravel lie over it, as on every other world.)
        float level_=1.-steep_,foot_=smoothstep(70.,25.,off)*level_,steps_=smoothstep(5.,18.,off)*smoothstep(190.,70.,off)*level_,sole_=smoothstep(7.,1.5,off)*level_,luck_=texture2D(grain,vSpot*.13+.55).g,patch_=smoothstep(.46,.60,some_.r*.55+near_.g*.45);vec2 gx_=dFdx(vSpot),gy_=dFdy(vSpot),lie_=vec2(0.);float grit_=1.;
        ${whole ? FEET : ""}
        ${whole ? "foot_*=1.-feet_;sole_*=1.-feet_;" : ""}if(foot_>0.){vec4 s_=mix(strewn(vSpot,gx_,gy_,.4,1.,luck_),strewn(vSpot,gx_,gy_,.5,2.,luck_),patch_);grit_*=mix(1.,s_.z,foot_);lie_+=s_.xy*foot_;}
        if(steps_>0.){vec4 s_=strewn(vSpot,gx_,gy_,.0625,1.,luck_);grit_*=mix(1.,s_.z,.8*steps_);lie_+=s_.xy*1.3*steps_;}
        if(sole_>0.){vec4 s_=scan(vSpot,gx_,gy_,1.7,0.);grit_*=mix(1.,s_.z,.8*sole_);lie_+=s_.xy*1.5*sole_;}
        vec3 seen=vHue*vec3(${BRIGHT.map((v) => v.toFixed(3)).join()}),own_=dye_/tone;seen*=.72+.30*some_.r+.26*wide_.r;vec3 c=seen*mix(mix(own_,dye_/max(seen,vec3(.02)),${(whole ? WHOLE.own : OWN).toFixed(2)}),vec3(1.),afar);c*=(1.+.18*(near_.r-.5)*mid_)*(1.+got.b*(1.-.6*afar))*grit_*hue_*mix(${(whole ? WHOLE.near : NEAR).toFixed(2)},1.,smoothstep(40.,4000.,off));${whole ? `float lean_h=0.,low_=mix(.35,1.,smoothstep(.10,.42,toSun.y));lie_*=low_;${MOTTLED}${RIPPLES}${LAYERS}${blown ? `vec2 flat_=vSpot,side_=vec2(x_?vSpot.y:vSpot.x,-vAt.y);${onBall(blown.colour)}` : ""}` : ""}diffuseColor.rgb=c;`)
      .replace("#include <normal_fragment_maps>", `{vec3 lies_=mix(vAlong*got.r+vAcross*got.g,(x_?vAcross:vAlong)*got.r-out_*got.g,steep_)-(vAlong*(near_.b-.5)+vAcross*(near_.a-.5))*.35*mid_+vAlong*lie_.x+vAcross*lie_.y-(vAlong*(some_.b-.5)+vAcross*(some_.a-.5))*${whole ? ".20" : ".55"}*smoothstep(4000.,500.,off)-(vAlong*(wide_.b-.5)+vAcross*(wide_.a-.5))*${whole ? ".25" : ".45"}*smoothstep(16000.,3000.,off)${whole ? "+out_*lean_h*1.6" : ""};normal=normalize(normal+(viewMatrix*vec4(lies_,0.)).xyz);}`)
      .replace("#include <opaque_fragment>", `${blown?.last ? `{const float shore=0.,waterAt=-1e4;${onBall(blown.last)}}` : ""}outgoingLight=seenFar(outgoingLight,vAt,cameraPosition);\n#include <opaque_fragment>`);
  };
  m.customProgramCacheKey = () => `made-open${whole ? `-whole${blown ? `-${blown.key}` : ""}` : ""}`; return m;
};
