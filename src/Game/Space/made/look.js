/*! Open Historia — made worlds: how everything on them is drawn © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Five things to draw with for a whole world, whatever stands on it: the land, the sea, all that is put down on the land, the sky and its clouds. One sun with shadows,
// light from the sky, and an air that turns far things into its own colour. No picture is fetched. No loops, and each noise asked for in few places: Windows writes those out.
import { BufferAttribute, BufferGeometry, Color, DataTexture, LinearFilter, LinearMipmapLinearFilter, MeshDepthMaterial, MeshLambertMaterial, RepeatWrapping, RGBADepthPacking, RGBAFormat, ShaderChunk, ShaderMaterial, UnsignedByteType, Vector2, Vector3 } from "three";
import { TOOK } from "./heap.js";
import { rgb, soft } from "./noise.js";
import { SKINS, WIDE } from "./skins.js";
import { PETAL, FALLS, GREAT, LITSHELL, fineAround, fineLights, FINE_HEAD, FINE_THINGS, fineOf, SHEEN } from "./fine.js";

/** Four soft noises beside each other in one small picture that repeats: wide, middling, and two leans. */
export const grainOf = (size = 256) => {
  const data = new Uint8Array(size * size * 4), high = new Float32Array(size * size), wrap = (x, y, cells, seed) => { const u = (x / size) * cells, v = (y / size) * cells, i = Math.floor(u), j = Math.floor(v), f = u - i, g = v - j, a = f * f * (3 - 2 * f), b = g * g * (3 - 2 * g), at = (p, q) => soft(((p + cells) % cells) + 0, ((q + cells) % cells) + 0, seed); return (at(i, j) * (1 - a) + at(i + 1, j) * a) * (1 - b) + (at(i, j + 1) * (1 - a) + at(i + 1, j + 1) * a) * b; };
  for (let y = 0; y < size; y += 1) for (let x = 0; x < size; x += 1) { high[y * size + x] = wrap(x, y, 8, 1) * 0.5 + wrap(x, y, 16, 2) * 0.26 + wrap(x, y, 32, 3) * 0.15 + wrap(x, y, 64, 4) * 0.09; data[(y * size + x) * 4 + 1] = 255 * (wrap(x, y, 16, 5) * 0.55 + wrap(x, y, 32, 6) * 0.28 + wrap(x, y, 96, 7) * 0.17); }
  const at = (x, y) => high[((y + size) % size) * size + ((x + size) % size)]; for (let y = 0; y < size; y += 1) for (let x = 0; x < size; x += 1) { const o = (y * size + x) * 4; data[o] = 255 * at(x, y); data[o + 2] = 127.5 + 900 * (at(x + 1, y) - at(x - 1, y)); data[o + 3] = 127.5 + 900 * (at(x, y + 1) - at(x, y - 1)); }
  const t = new DataTexture(data, size, size, RGBAFormat, UnsignedByteType); t.wrapS = t.wrapT = RepeatWrapping; t.magFilter = LinearFilter; t.minFilter = LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true; return t;
};
const vec = (hex, k = 1) => new Vector3(...rgb(hex).map((v) => v * k));
/** A way in the sky, [height, compass], both in degrees, as an arrow. */
export const dir = ([high, way]) => { const h = (high * Math.PI) / 180, w = (way * Math.PI) / 180; return new Vector3(Math.cos(h) * Math.sin(w), Math.sin(h), -Math.cos(h) * Math.cos(w)); };
/** What every shader of a world shares, from its description. */
export const sharedOf = (say, grain) => {
  const { sky, sea } = say, two = sky.suns[1] || sky.suns[0];
  return { ledge: { value: say.sea?.ledge ?? 0 }, /* (How much foam a sea has at its shore: 1 as much as any, less: thinner, and torn into threads.) */ froth: { value: say.sea?.froth ?? 1 }, calm: { value: new Vector3(...(say.sea?.calm || [0, 0, -1e3])) }, seconds: { value: 0 }, eye: { value: new Vector3() }, toSun: { value: dir(sky.light.from) }, sunA: { value: dir(sky.suns[0].from) }, sunB: { value: dir(two.from) }, glowA: { value: vec(sky.suns[0].colour) }, glowB: { value: vec(two.colour, sky.suns[1] ? 1 : 0) }, wideOf: { value: new Vector3(sky.suns[0].wide, two.wide, sky.airless ? 1 : 0) }, top: { value: vec(sky.top) }, rim: { value: vec(sky.rim) }, warm: { value: vec(sky.warm) }, thick: { value: new Vector3(1 / sky.far, 1 / sky.deep, sky.show ?? 1) }, grain: { value: grain }, skins: { value: null }, art: { value: null }, laidAs: { value: (say.skins || ["sand", "grass", "rock", "gravel"]).map((one) => SKINS.indexOf(one)) }, wideAs: { value: (say.skins || ["sand", "grass", "rock", "gravel"]).map((one) => WIDE[one]) }, ripples: { value: say.sky.ripples ?? 0 }, room: { value: 1 }, waterAt: { value: sea ? sea.at : -1e4 }, lowest: { value: sea ? sea.at : say.base }, drink: { value: sea ? new Vector3(...sea.drink) : new Vector3() }, milk: { value: vec(sea ? sea.colour : "#000000") }, foam: { value: vec(sea ? sea.foam || "#ffffff" : "#ffffff") }, wind: { value: sky.wind ?? 1 }, fall: { value: sky.fall ?? 3.4 }, sunlit: { value: vec(sky.light.colour, sky.light.dim ?? 1) }, lamps: { value: sky.lamps ?? 0 }, lavaUp: { value: sea?.look === "lava" ? 1 : 0 }, /* (How much of its clouds is seen: hours.js.) */ cloudy: { value: 1 }, film: { value: 0 }, ...fineOf(), mfWarm: { value: new Vector3(...(sky.glow || [1, 1, 1])) }, mfTeal: { value: new Vector3(...(sky.teal || [0, 0, 0])) }, mfLate: { value: 0 }, mfOn: { value: new Vector2(1, sky.lamps ?? 0) } };
};
// The sky without its clouds, the air between, water before something, and how light becomes what a screen shows.
export const AIR = `uniform float seconds,waterAt,lowest,wind,fall;uniform vec3 eye,toSun,sunA,sunB,glowA,glowB,wideOf,top,rim,warm,thick,drink,milk,foam,sunlit;uniform sampler2D grain;uniform highp sampler2DArray skins;uniform float film,lamps;
vec3 skyAt(vec3 w){float y=max(w.y,0.);vec3 c=mix(rim,top,1.-exp(-y*fall));float s=max(dot(w,toSun),0.);c+=warm*(pow(s,6.)*.22+pow(s,48.)*.35)*(1.-.55*y);return c;}
vec3 hazed(vec3 c,vec3 at){vec3 v=at-eye;float off=length(v),low=exp(-max(0.,min(at.y,eye.y)-lowest)*thick.y*.6);vec3 w=v/max(off,.001);float k=max(1.-exp(-pow(off*thick.x,1.35)*low),smoothstep(5000.,8100.,length(v.xz))*(1.-wideOf.z));return mix(c,skyAt(vec3(w.x,abs(w.y)*.35,w.z)),k);}
float netted(vec2 p){float a=texture2D(grain,p).r,b=texture2D(grain,p*1.31+.41).g;return pow(clamp(1.-abs(a-b)*4.2,0.,1.),6.);}
vec3 wetted(vec3 c,vec3 at){if(at.y>=waterAt||eye.y<=waterAt)return c;vec3 v=at-eye;float down=waterAt-at.y,run=down*(1.+.75*(1.-abs(v.y)/length(v)));float net=netted(at.xz*.045+vec2(seconds*.010,-seconds*.007))+.6*netted(at.xz*.021-vec2(seconds*.005,seconds*.006));c*=1.+net*1.1*smoothstep(0.,.8,down)*exp(-down*.16)*smoothstep(220.,40.,length(v));c*=exp(-drink*run*1.3);return mix(c,milk*(1.-.30*smoothstep(4.,16.,down)),1.-exp(-.036*run));}
vec3 shown(vec3 c){c*=thick.z;if(film>.5){if(!(c.r+c.g+c.b<1e6))c=vec3(0.);c=clamp(c,0.,400.);return c/(1.+.4*max(c.r,max(c.g,c.b)));}float l=max(c.r,max(c.g,c.b)),k=(l*(1.+l*.045))/(1.+l*.62);c*=k/max(l,1e-4)*1.32;float m=dot(c,vec3(.25,.6,.15));return clamp(mix(vec3(m),c,1.10),0.,1.);}`;
const DITHER = "float dither_(){return fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));}";
// (three.js turns its few looks into the shadow picture differently at every point, which shows as dots on plain surfaces. Here all are turned the same way.)
const SHADOWS = ShaderChunk.shadowmap_pars_fragment.replaceAll("interleavedGradientNoise( gl_FragCoord.xy ) * PI2", "0.7");
/** Whatever a world is drawn with: scene.js gives all of it the high graphics or takes them away. */
const looksOf = new WeakMap(); export const noted = (material, all) => { if (!looksOf.has(all)) looksOf.set(all, new Set()); looksOf.get(all).add(material); material.addEventListener("dispose", () => looksOf.get(all).delete(material)); material.userData.plainly = { ...material.defines }; defines_(material, all); return material; };
const without = new WeakMap(), defines_ = (m, all) => { m.defines = { ...m.userData.plainly }; if (all.film.value > 0.5) { m.defines.FINE = 1; for (const one of without.get(all) || []) m.defines[one] = 1; } m.needsUpdate = true; };
/** `leave`: names of pieces that are left out while high graphics are on (fine.js: NO_…), to measure what each costs. */
export const refine = (all, on, leave = null) => { all.film.value = on ? 1 : 0; if (leave) without.set(all, leave); for (const m of looksOf.get(all) || []) defines_(m, all); };
const patched = (material, all, key, { vertexHead, normal = "", place, put = "", head = "", colour, last = "" }) => {
  material.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, all, material.userData.own || {});
    s.vertexShader = s.vertexShader.replace("#include <common>", `#include <common>\n${vertexHead}`).replace("#include <beginnormal_vertex>", `#include <beginnormal_vertex>\n${normal}`).replace("#include <begin_vertex>", `#include <begin_vertex>\n${place}`).replace("#include <project_vertex>", `#include <project_vertex>\n${put}`);
    s.fragmentShader = s.fragmentShader.replace("#include <common>", `#include <common>\n${AIR}\n${DITHER}\n${FINE_HEAD}\n${head}`).replace("#include <shadowmap_pars_fragment>", SHADOWS).replace("#include <lights_fragment_begin>", fineLights("vAt")).replace("#include <lights_fragment_end>", `#include <lights_fragment_end>${fineAround("diffuseColor.rgb", "vAt")}`).replace("#include <color_fragment>", colour.colour).replace("#include <normal_fragment_maps>", colour.normal || "").replace("#include <opaque_fragment>", `${last}\noutgoingLight=wetted(outgoingLight,vAt);outgoingLight=shown(hazed(outgoingLight,vAt));\n#include <opaque_fragment>`);
  };
  material.toneMapped = false; material.customProgramCacheKey = () => `made-${key}`; return noted(material, all);
};
// What the ground is laid with: up to four surfaces of the world, the higher grains of one over the lower of another. Twice as large far off, where the small ones would only shimmer. Gives how it leans, how much lighter it is and how high.
export const LAID = `varying vec3 vAt;varying vec3 vDye;varying vec3 vUp;varying vec4 vSkin;uniform float laidAs[4],wideAs[4],ripples;
vec4 one_(vec2 a,vec2 dx,vec2 dy,float as_,float wide,float far_){vec2 p=a/wide,q=p*.19+.37;vec4 s=textureGrad(skins,vec3(p,as_),dx/wide,dy/wide),t=textureGrad(skins,vec3(q,as_),dx*.19/wide,dy*.19/wide);return vec4(mix(s.rg-.5,t.rg-.5,.25+.6*far_)*vec2(1.5),mix(s.b,t.b,.30+.5*far_)-.5,s.a);}
vec4 laid(vec2 a,vec2 b,float steep,vec4 much,float off){float far_=smoothstep(18.,110.,off),all_=0.;vec2 ax_=dFdx(a),ay_=dFdy(a),bx_=dFdx(b),by_=dFdy(b);bool up=steep<.5;vec2 p_=up?a:b,dx_=up?ax_:bx_,dy_=up?ay_:by_;vec4 sum=vec4(0.);
if(much.x>.02){vec4 s=one_(p_,dx_,dy_,laidAs[0],wideAs[0],far_);float w=much.x*much.x*(.15+s.a);sum+=s*w;all_+=w;}if(much.y>.02){vec4 s=one_(p_,dx_,dy_,laidAs[1],wideAs[1],far_);float w=much.y*much.y*(.15+s.a);sum+=s*w;all_+=w;}
if(much.z>.02){vec4 s=one_(p_,dx_,dy_,laidAs[2],wideAs[2],far_);float w=much.z*much.z*(.15+s.a);sum+=s*w;all_+=w;}if(much.w>.02){vec4 s=one_(p_,dx_,dy_,laidAs[3],wideAs[3],far_);float w=much.w*much.w*(.15+s.a);sum+=s*w;all_+=w;}
sum/=max(all_,1e-4);sum.b*=mix(2.3,1.3,smoothstep(60.,1200.,off));sum.rg*=smoothstep(700.,40.,off);return sum;}
#ifdef FINE
// (The ground has depth close by: what lies in front hides what lies behind, and every grain and crack throws the shade a low sun gives it. By the height of the surface there is most of.)
float high_(vec2 p,float as_,float wide,vec2 dx,vec2 dy){return textureGrad(skins,vec3(p/wide,as_),dx/wide,dy/wide).a;}
vec2 sunk(inout vec2 a,vec3 v,vec4 much,float off){float most=max(max(much.x,much.y),max(much.z,much.w));int n=much.x>=most?0:much.y>=most?1:much.z>=most?2:3;float as_=laidAs[n],wide=wideAs[n],tall=wide*.022,near=smoothstep(42.,16.,off);vec2 dx=dFdx(a),dy=dFdy(a),way=v.xz/max(-v.y,.22);float h=high_(a,as_,wide,dx,dy);a-=way*(.5-h)*tall*-1.*near;h=high_(a,as_,wide,dx,dy);
float flat_=max(length(toSun.xz),.05),up=toSun.y/flat_,dark=0.;vec2 to=toSun.xz/flat_;for(int k=1;k<5;k++){float d=wide*.007*float(k)*float(k)*.6+wide*.004;dark=max(dark,(high_(a+to*d,as_,wide,dx,dy)-h)*tall-d*up);}return vec2(smoothstep(0.,tall*.42,dark)*near,smoothstep(.5,.2,h)*near);}
#endif
`;
// (The same under names of its own, for shaders that have others by these.)
const OURS = AIR.replace(/\b(seconds|waterAt|lowest|wind|fall|eye|toSun|sunA|sunB|glowA|glowB|wideOf|top|rim|warm|thick|drink|milk|foam|sunlit|film|lamps|grain|skins|skyAt|hazed|netted|wetted|shown)\b/g, "mw_$1"), OUR = [...new Set(OURS.match(/mw_\w+/g))];
/** Somebody or something that is drawn with a material of its own, seen through this world's air and with this world's light turned into colours. To call before it is first drawn. */
export const fitted = (material, all) => {
  if (!(material?.isMeshStandardMaterial || material?.isMeshLambertMaterial) || material.userData.fitted) return; material.userData.fitted = true; material.toneMapped = false; const was = material.onBeforeCompile, key = material.customProgramCacheKey();
  material.onBeforeCompile = (s, r) => {
    was.call(material, s, r); for (const name of OUR) if (all[name.slice(3)]) s.uniforms[name] = all[name.slice(3)]; for (const name of Object.keys(fineOf())) s.uniforms[name] = all[name];
    s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 mw_at;").replace("#include <project_vertex>", "#include <project_vertex>\n#ifdef USE_INSTANCING\nmw_at=(modelMatrix*instanceMatrix*vec4(transformed,1.)).xyz;\n#else\nmw_at=(modelMatrix*vec4(transformed,1.)).xyz;\n#endif");
    s.fragmentShader = s.fragmentShader.replace("#include <common>", `#include <common>\nvarying vec3 mw_at;\n${OURS}\n${FINE_HEAD}`).replace("#include <lights_fragment_begin>", fineLights("mw_at")).replace("#include <lights_fragment_end>", `#include <lights_fragment_end>${fineAround(material.isMeshStandardMaterial ? "material.diffuseColor" : "diffuseColor.rgb", "mw_at")}`).replace("#include <opaque_fragment>", "outgoingLight=mw_shown(mw_hazed(outgoingLight*.88,mw_at));\n#include <opaque_fragment>");
  };
  material.customProgramCacheKey = () => `${key}-fitted`; material.needsUpdate = true; noted(material, all);
};
/** The land. `own`: what its ground does by itself (ownLook.js), or null. */
export const landLook = (all, own = null) => patched(Object.assign(new MeshLambertMaterial(), { userData: { own: own?.uniforms } }), all, own ? `land-${own.key}` : "land", {
  vertexHead: "attribute float low;attribute float level;attribute vec4 dye;attribute vec4 skin;varying vec3 vAt;varying vec3 vDye;varying vec3 vUp;varying vec4 vSkin;varying float vOwn;uniform vec3 eye;", normal: "vUp=objectNormal;",
  place: "vec3 at_=transformed+modelMatrix[3].xyz;float s_=64.*exp2(level),d_=distance(at_,eye);transformed.y=mix(transformed.y,low,smoothstep(s_*1.4,s_*2.05,d_));vAt=transformed+modelMatrix[3].xyz;vDye=dye.rgb*dye.rgb;vSkin=skin;vOwn=dye.a;",
  head: LAID + (own?.head || ""), last: own?.last || "",
  colour: { colour: `float off=length(vAt-eye);if(wideOf.z>.5&&length(vAt.xz-eye.xz)>7600.)discard;
#ifdef FINE
if(vAt.y<mfOver)discard;
#endif
vec4 wide_=texture2D(grain,vAt.xz*.011),near_=texture2D(grain,vAt.xz*.19);float close=smoothstep(90.,14.,off),mid_=smoothstep(520.,60.,off);/* (lies_: which way the piece itself lies, not what its corners are smoothed to; else a wall is painted from the wrong side near a bend, and its picture is drawn out to streaks.) */vec3 up_=normalize(vUp),lies_=abs(normalize(cross(dFdx(vAt),dFdy(vAt))));bool east_=lies_.x>lies_.z;float steep_=smoothstep(.80,.55,up_.y-.5*max(0.,up_.y-lies_.y)*smoothstep(260.,120.,off)),shore=vAt.y-waterAt;
    vec2 flat_=vAt.xz,side_=east_?vec2(vAt.z,-vAt.y):vec2(vAt.x,-vAt.y);
#ifdef FINE
vec2 sunk_=vec2(0.);if(off<42.&&steep_<.5)sunk_=sunk(flat_,(vAt-eye)/off,vSkin,off);
#endif
vec4 got=laid(flat_,side_,steep_,vSkin,off);vec3 c=vDye*(1.+.20*(wide_.r-.5)+.18*(near_.r-.5)*mid_)*(1.+got.b);
    c*=1.-.34*smoothstep(.55,.0,shore+.3*(near_.r-.5))*step(0.,shore);if(ripples>0.){float r_=vSkin.x*(1.-steep_)*close*ripples;vec2 g_=vAt.xz+vec2(1.6,1.1)*(wide_.r*9.+near_.r*1.1);float w_=sin(dot(g_,vec2(3.6,2.2)));got.rg+=vec2(.85,.52)*cos(dot(g_,vec2(3.6,2.2)))*.30*r_;c*=1.+.07*w_*r_;}${own?.colour || ""}
#ifdef FINE
got.rg*=mix(.5,1.,smoothstep(.10,.42,toSun.y));c*=(1.-.44*sunk_.x)*(1.-.12*sunk_.y);
#endif
diffuseColor.rgb=c;`, normal: "normal=normalize(normal+(viewMatrix*vec4(mix(vec3(got.r,0.,got.g),east_?vec3(0.,-got.g,got.r):vec3(got.r,-got.g,0.),steep_)+vec3(near_.b-.5,0.,near_.a-.5)*-.35*mid_,0.)).xyz);" },
});

// (A ship, ships.js: its last number is 2 or more, and in place of a colour it says how far it leans to its side and how far its nose is up.)
// (All that stands on a made world is drawn out of one heap, and each point finds its row by itself: heap.js.)
const SET = `${TOOK}vec3 leant(vec3 p){if(dyes.w<1.9)return p;float a=sin(dyes.x),b=cos(dyes.x),c=sin(dyes.y),d=cos(dyes.y);p.xy=vec2(p.x*b-p.y*a,p.x*a+p.y*b);p.yz=vec2(p.y*d-p.z*c,p.y*c+p.z*d);return p;}
vec3 swum(vec3 p,float now){if(dyes.w<1.9||dyes.z<1.0015)return p;float l=(dyes.z-1.)*1000.,w=now*8.5/sqrt(l)+dyes.w*60.,t=clamp(p.z/l+.5,0.,1.),o=abs(p.x);p.x+=l*.07*t*t*sin(w-t*3.2);p.y+=o*.34*smoothstep(.16*l,.46*l,o)*sin(w*.8+1.-t*1.6);return p;}`;
// (Where only a few shapes lie about, each is a net of its own with its rows beside it, as many times as there are rows: join/things.js, on the ground of the game.)
const BESIDE = "attribute vec4 dyeAt;attribute vec2 sizes;attribute vec4 dyes;uniform vec2 reachOf;void took(){}", SET_ = SET.replace(TOOK, BESIDE);
const TOOK_ = "took();", TURNED = "float ca_=cos(dyeAt.w),sa_=sin(dyeAt.w);";
// (`stuff.w` under 0: it moves of itself, by the instance's own number: legs that swing (to -1), wings that beat (-1 to -2), a fish's tail (under -2).)
const PUT = `if(stuff.w<0.){float go_=dyes.w*6.2832;if(stuff.w>-1.)transformed.z+=stuff.w*sin(go_)*sign(transformed.x);else if(stuff.w>-2.)transformed.y+=(-stuff.w-1.)*sin(go_);else transformed.x+=(-stuff.w-2.)*sin(go_+transformed.z*4.);}transformed=leant(swum(transformed*vec3(sizes.x,sizes.y,sizes.x),seconds));transformed=vec3(ca_*transformed.x-sa_*transformed.z,transformed.y,sa_*transformed.x+ca_*transformed.z);if(stuff.w>0.){float t_=seconds*1.7+dot(dyeAt.xz,vec2(.071,.053));transformed+=vec3(sin(t_)+.45*sin(t_*2.7+position.y*1.3+dyes.w*6.),.12*sin(t_*2.1+position.x*2.),.6*cos(t_*.83)+.3*sin(t_*3.1+position.x))*stuff.w*wind*.11;}transformed+=dyeAt.xyz;`;
export const draws = () => ({ draws_: { value: 0 }, draw_: { value: 0 } });
// The wall of a great tower. `vStuff.y`: how far round, in its own widths; `vStuff.z`: 0 pearl with bands of windows, 1 glass all over, 2 bare pearl. A storey is 4.4 metres, whatever its size.
// (`own_` is made whole again: on its way to a point it changes by a hair, and what is drawn by lot from it would change with every picture.)
const HULL = `float own_=floor(vStuff.w*255.+.5)/255.,warm_=step(4.5,vStuff.z);float s_=floor(vStuff.z+.5)>2.5?1.:floor(vStuff.z+.5),x_=vStuff.y*vShow.z/6.,great_=warm_<.5&&s_>.5&&s_<1.5&&abs(floor(vStuff.z+.5)-3.)>.5?step(45.,vShow.z):0.,y_=vAt.y/4.4+max(great_,step(3.5,floor(vStuff.z+.5))*(1.-warm_))*(.55*sin(vStuff.y*2.+own_*40.)+.30*sin(vStuff.y*5.+own_*17.)),px=fwidth(x_),py=fwidth(y_);if(px>4.)px=.1;vec4 zone=textureLod(grain,vec2(vStuff.y*.11+own_*3.7,vAt.y*.0016+own_),0.);
float open_=s_<.5?smoothstep(.40,.52,zone.r+.10*sin(vAt.y*.021+own_*40.)):s_<1.5?1.:0.,all_=step(.5,s_)*step(s_,1.5),low_=mix(.20,.05,all_),high_=mix(.92,.985,all_),band=1.-mfLines(y_-(high_+1.+low_)*.5,(1.-high_+low_)*.5,py),bar=1.-mfLines(x_,.018,px)*mix(.55,.30,all_);
if(s_<.5)band*=smoothstep(.0,.35,sin(floor(y_)*.9+own_*17.)+.75);float pane=open_*band*bar,id=fract(sin(dot(floor(vec2(x_*.5,y_)),vec2(12.9898,78.233))+own_*91.)*43758.5),far_=smoothstep(.35,1.1,max(px*.5,py));
vec3 r=reflect(look,N);r.y=abs(r.y)*.92+.05;float f=.10+.80*pow(1.-edge,3.);vec3 h=reflect(look,N);float t=1.-edge,spec=pow(max(dot(h,toSun),0.),60.);
vec3 pearl=outgoingLight*mix(vec3(1.),vec3(1.03,.985,.96)+.055*cos(6.2832*(t*1.2+zone.g*.8+vec3(0.,.33,.67))),.8);pearl*=1.-.10*(1.-smoothstep(.0,.05+px,min(fract(x_*.25),1.-fract(x_*.25))))*smoothstep(.6,.1,px)-.07*(1.-smoothstep(.0,.06+py,min(fract(y_*.25),1.-fract(y_*.25))))*smoothstep(.6,.1,py);pearl+=sunlit*spec*.25+vDye*skyAt(r)*(.03+.25*t*t*t);
vec3 inner=mix(vec3(.015,.135,.16),vec3(.13,.17,.15),mix(id,.5,far_)*.7)*(.5+.5*length(sunlit)*.4),on_=mix(vec3(1.,.70,.40),vec3(.55,.92,1.),step(mix(.72,.93,warm_),fract(id*7.3)));id=fract(sin(dot(vec2(floor(x_*.25+7.*fract(sin(floor(y_)*3.1)*51.)),floor(y_)),vec2(12.9898,78.233))+own_*91.)*43758.5);mfHere=mfTurn(id);vec2 w_=vec2(x_*.25+7.*fract(sin(floor(y_)*3.1)*51.),y_),f_=fract(w_),o_=vec2(f_.x<.5?-1.:1.,0.);float e_=clamp(.5-min(f_.x,1.-f_.x)/max(px*.25,1e-4),0.,.5),i_=fract(sin(dot(floor(w_)+o_,vec2(12.9898,78.233))+own_*91.)*43758.5),lit_=mix(mix(mix(step(.38,id)*(.45+.6*id),step(.38,i_)*(.45+.6*i_),e_),.45,far_),mix(mix(step(mix(.80-.14*warm_,.92,mfLate),id)*(1.4*id-.75+.06*warm_),step(mix(.80-.14*warm_,.92,mfLate),i_)*(1.4*i_-.75+.06*warm_),e_),(.09+.09*warm_)*(1.-.62*mfLate),far_),mfHere);inner*=1.-.85*mfHere;vec3 glass=mix(inner+vec3(.02,.17,.19)*(.35*rim+outgoingLight*.55),skyAt(r)*vec3(.62,1.,1.03),f)+sunlit*pow(max(dot(h,toSun),0.),220.)*2.+on_*lit_*mix(.10,1.5,mfHere);outgoingLight=mix(pearl,glass,pane);mfHere=mfTurn(own_);${GREAT("own_")}`;
/** All that is put down on the land. `rows_`: { value }: heap.js's picture of what stands where; or none, and `reach`: { value }: from where to where a net is drawn that has its rows beside it. */
export const thingLook = (all, rows_, reach = null) => {
  const m = new MeshLambertMaterial({ side: 2, alphaToCoverage: true }); if (!reach) m.extensions = { multiDraw: true }; m.userData.own = reach ? { reachOf: reach } : { rows_, ...draws() };
  return patched(m, all, reach ? "thing-beside" : "thing", {
    vertexHead: `${reach ? SET_ : SET}attribute vec3 dye;attribute vec4 stuff;attribute vec4 laid;attribute vec2 skin;varying vec3 vAt;varying vec3 vDye;varying vec4 vStuff;varying vec3 vShow;varying vec3 vLaid;varying vec4 vLit;uniform vec3 eye;uniform vec2 mfPoint;uniform float seconds,wind,room;`,
    normal: `${TOOK_}${TURNED}objectNormal=leant(normalize(objectNormal/vec3(sizes.x,sizes.y,sizes.x)));objectNormal=vec3(ca_*objectNormal.x-sa_*objectNormal.z,objectNormal.y,sa_*objectNormal.x+ca_*objectNormal.z);`,
    place: `${PUT}vAt=transformed;vDye=dye*dye*(stuff.x>2.5&&dyes.w<1.9?dyes.rgb:vec3(1.));vStuff=vec4(stuff.xyz,floor(dyes.w*255.+.5)/255.);{float a_=laid.z*sizes.x,b_=laid.w*mix(sizes.x,sizes.y,skin.y);if(a_<0.)a_=max(1.,floor(-a_+.5));vLaid=vec3(laid.x*a_,laid.y*b_+dyes.w*3.7,skin.x);}vLit=skin.x<-1.5?laid:vec4(0.,0.,0.,1.);float d_=distance(dyeAt.xyz,eye);float r0_=reachOf.x*room,r1_=abs(reachOf.y)*room;float in_=skin.x<-1.5?.94:.80;vShow=vec3(reachOf.x>0.?smoothstep(r0_*in_,r0_,d_):1.,1.-smoothstep(r1_*(reachOf.y<0.?.55:in_),r1_,d_),sizes.x);`,
    // (A line of light never gets thinner than a point of the screen, or it would break into dots that come and go; it gets fainter instead. And it is drawn a little nearer than it is: far off its wall is no longer told apart from it.)
    put: `if(laid.w>.5&&stuff.x>10.5&&stuff.x<11.5){float w_=0.;vec3 a_=leant(swum(laid.xyz*vec3(sizes.x,sizes.y,sizes.x),seconds));a_=vec3(ca_*a_.x-sa_*a_.z,a_.y,sa_*a_.x+ca_*a_.z);vec4 p_=gl_Position,m_=p_-projectionMatrix*viewMatrix*vec4(a_,0.);vShow.z=1.;if(p_.w>1.&&m_.w>1.){vec2 q_=m_.xy/m_.w,e_=p_.xy/p_.w-q_;float l_=length(e_*mfPoint);w_=l_;if(l_<.75){vShow.z=l_/.75;w_=.75;}w_+=laid.w>.9?.5:0.;p_.xy=(q_+e_*(w_/max(l_,.03)))*p_.w;float n_=p_.w*.9985;p_.z=(-projectionMatrix[2][2]*n_+projectionMatrix[3][2])/n_*p_.w;gl_Position=p_;}if(laid.w>.9)vLaid=vec3(laid.w-2.,0.,-2.);}else if(stuff.x>10.5&&stuff.x<11.5)vShow.z=1.;`,
    head: `uniform sampler2D art,leaves;uniform float lavaUp;${SHEEN}\nvarying vec3 vAt;varying vec3 vDye;varying vec4 vStuff;varying vec3 vShow;varying vec3 vLaid;varying vec4 vLit;\n// (How bright a line of light is here: fainter if it is thinner than a point, and soft over the last point to its edge.)\nfloat lined(){return pow(vShow.z,.8)*(vLaid.z<-1.5?mix(.22,1.,smoothstep(0.,1.1,(1.-abs(vLaid.x))/max(fwidth(vLaid.x),1e-4))):1.);}
// (By day, when it is off, fainter would be black: there it covers less of the point instead, and what is behind it shows, as with leaves.)
#ifdef FINE
float shares(){return mfOver<-9e3?1.:0.;}
#else
float shares(){return 0.;}
#endif`,
    colour: {
      colour: `
#ifdef FINE
if(vAt.y<mfOver)discard;
#endif
mfAir=vLit.a;mfHere=mfOn.y*mfGate(mix(mfWave(vAt.xz),fract(vStuff.w*7.13),max(smoothstep(30.,60.,vAt.y),smoothstep(-2.,-6.,vAt.y))));float show_=dither_();if(vShow.x<1.&&show_<1.-vShow.x)discard;if(vShow.y<1.&&show_>=vShow.y)discard;float kind=floor(vStuff.x+.5),of_=kind,off=length(vAt-eye);vec3 look=(vAt-eye)/off;float rag_=vStuff.y;
if(kind==15.)kind=4.;else if(kind==14.)kind=0.;else if(kind==16.)kind=1.;
float leafy_=1.;float gloss_=0.;if(kind>17.5&&kind<19.5){gloss_=1.;rag_=0.;kind=kind<18.5?3.:9.;}
vec3 leaf_=vec3(1.);if(kind>8.5&&kind<9.5){vec4 l_=textureGrad(leaves,vStuff.yz,dFdx(vStuff.yz),dFdy(vStuff.yz));float n_=max(length(dFdx(vStuff.yz)),length(dFdy(vStuff.yz)))*1024.;float cut_=mix(.45,.22,smoothstep(1.,6.,n_));
// (Not cut off hard at the edge, or each point of the screen would be leaf in one picture and none in the next: so much of it is leaf as the edge covers, and the four samples share that out. The water has a single sample, and keeps the hard edge.)
#ifdef FINE
if(mfOver<-9e3){float w_=max(fwidth(l_.a),.001);leafy_=smoothstep(cut_-w_*.5,cut_+w_*.5,l_.a);if(leafy_<=.001)discard;}else
#endif
if(l_.a<cut_)discard;leaf_=l_.rgb*l_.rgb*2.05;kind=3.;rag_=0.;}vec4 near_=texture2D(grain,vAt.xz*.23+vAt.y*vec2(.19,.13)),tiny=texture2D(grain,vAt.zy*.9+vAt.x*.37);float close=smoothstep(45.,5.,off);vec3 c=vDye*leaf_*(1.+.16*(near_.r-.5)+.16*(tiny.g-.5)*close),glow_=vec3(0.);if((kind==0.||kind==6.)&&vStuff.z>=8.&&vStuff.z<10.){float row=floor(vStuff.y),t=(vStuff.z-8.)*2.1+.5*mod(row,2.),py=fwidth(vStuff.y),px=fwidth(t),j=min(min(fract(vStuff.y),1.-fract(vStuff.y)),min(fract(t),1.-fract(t))*1.1),id=fract(sin(dot(vec2(row+floor(vStuff.w*50.),floor(t)),vec2(12.9898,78.233)))*43758.5);c*=mix(1.,.84+.28*id,smoothstep(.7,.2,py));c*=1.-.42*(1.-smoothstep(.015,.03+py,j))*smoothstep(.5,.1,py);}if(kind==0.&&vStuff.z>=10.){float r=(vStuff.z-(vStuff.z<200.?10.:200.))*vShow.z/1.15,row=floor(r),n=max(6.,floor(row*4.2)),t=vStuff.y*n+.5*mod(row,2.),px=fwidth(r),j=min(min(fract(r),1.-fract(r)),min(fract(t),1.-fract(t))*6.2832*r/n),id=fract(sin(dot(vec2(row,floor(mod(t,n))),vec2(12.9898,78.233)))*43758.5);c*=mix(1.,.86+.24*id,smoothstep(.7,.2,px));c*=1.-.42*(1.-smoothstep(.015,.03+px,j))*smoothstep(.5,.1,px);}vec4 skin_=vec4(0.);vec2 on_=vLaid.xy;if(vStuff.z>=8.&&(kind==0.||kind==6.))on_=vAt.xz*.42;if(vLaid.z>=0.){vec2 a_=dFdx(on_),b_=dFdy(on_);skin_=textureGrad(skins,vec3(on_,floor(vLaid.z+.5)),a_,b_)-.5;float k_=smoothstep(260.,20.,off);skin_*=1.-(fract(vLaid.z+.5)-.5)*2.6;c*=1.+skin_.b*mix(1.1,1.9,k_);skin_.rg*=k_;}if(of_==18.&&vStuff.z>0.){float x_=abs(vStuff.y-.5)*2.,t_=vStuff.z*13.-x_*2.2,w_=fwidth(t_);c*=mix(1.,.80+.34*smoothstep(.0,.35,abs(fract(t_)-.5)),smoothstep(.5,.12,w_))*(1.-.18*smoothstep(.55,1.,x_)*tiny.g);}if(kind>6.5&&kind<8.5){vec4 art_=textureGrad(art,vStuff.yz,dFdx(vStuff.yz),dFdy(vStuff.yz));c=mix(c,art_.rgb*art_.rgb*(1.+skin_.b*.7)*(.9+.2*near_.r),art_.a);}
#ifdef FINE
vec3 F0_=vec3(.04),lean_=vec3(0.);float rough_=.42;if(of_==14.){vec2 g_=vAt.xz/2.4;c=vDye;slabs(vAt,textureGrad(skins,vec3(g_,4.),dFdx(g_),dFdy(g_))-.5,c,lean_,rough_);}else if(of_==15.){F0_=c;rough_=.30+.10*(near_.g-.5)+.05*(tiny.g-.5)*close;c*=.30;}else if(kind==0.||kind==6.){float bare_=floor(vLaid.z+.5);rough_=bare_==2.||bare_==3.||bare_>8.5?.94:.72;skin_.rg*=.35;}else if(kind==4.||kind==17.){rough_=.36+.16*(near_.g-.5);skin_.rg*=.22;c=mix(c,vDye,.35);}
#else
if(of_==14.){vec2 g_=vAt.xz/vec2(1.6,.8);g_.x+=.5*mod(floor(g_.y),2.);vec2 f_=min(fract(g_),1.-fract(g_))*vec2(1.6,.8);float w_=max(fwidth(g_.x)*1.6,fwidth(g_.y)*.8);c*=1.-.4*(1.-smoothstep(.006,.014+w_,min(f_.x,f_.y)))*smoothstep(.6,.05,w_);}
#endif
diffuseColor.rgb=c;diffuseColor.a*=leafy_;`,
      normal: `if(vLaid.z>=0.&&skin_.r!=0.){vec3 px_=dFdx(-vViewPosition),py_=dFdy(-vViewPosition);vec2 ux_=dFdx(on_),uy_=dFdy(on_);vec3 q1=cross(py_,normal),q0=cross(normal,px_),T_=q1*ux_.x+q0*uy_.x,B_=q1*ux_.y+q0*uy_.y;float m_=max(dot(T_,T_),dot(B_,B_));if(m_>0.)normal=normalize(normal+(T_*skin_.r+B_*skin_.g)/sqrt(m_)*1.25);}vec3 N=inverseTransformDirection(normal,viewMatrix);float edge=abs(dot(N,look));if(kind==3.){if(rag_>.5){float rim_=edge-.42*tiny.g-.18*near_.r;if(rim_<-fwidth(rim_))discard;}N=normalize(N+vec3(0.,.55,0.)+(vec3(near_.b,tiny.g,near_.a)-.5)*.7*rag_);normal=normalize((viewMatrix*vec4(N,0.)).xyz);diffuseColor.rgb*=.82+.5*near_.g;glow_=diffuseColor.rgb*sunlit*(pow(max(dot(look,toSun),0.),3.)*.9+.10)*(1.-.55*gloss_);
#ifdef FINE
glow_+=diffuseColor.rgb*mfLamps(vAt,-N)*.45;
#endif
}else if(kind==4.){glow_=vDye*vDye*sunlit*vec3(1.15,.86,.66)*max(0.,dot(-N,toSun))*.62;}else if(kind==5.||kind==8.){glow_=diffuseColor.rgb*sunlit*max(0.,dot(-N,toSun))*.55;}else normal=normalize(normal+(viewMatrix*vec4(near_.b-.5,tiny.b-.5,near_.a-.5,0.)).xyz*(of_==14.?0.:kind==4.?.05:.16)*close);
#ifdef FINE
if(of_==14.){normal=normalize(normal+(viewMatrix*vec4(lean_,0.)).xyz);N=normalize(N+lean_);}
#endif`,
    },
    last: `
if(lavaUp>0.){float up_=max(vAt.y-waterAt,0.);outgoingLight+=(diffuseColor.rgb*.8+.012)*vec3(1.,.27,.045)*(exp(-up_*.16)*2.6+exp(-up_*.034)*.5)*(1.1-max(N.y,0.));}
#ifdef FINE
${FINE_THINGS}
#else
${FALLS}else if(kind==1.){vec3 r=reflect(look,N);if(of_==16.){/* (Still water without the mirror: small waves of its own, so that one sees it lie and pass.) */ vec4 a_=texture2D(grain,vAt.xz*.05+vec2(seconds*.011,seconds*.019)),b_=texture2D(grain,vAt.xz*.21-vec2(seconds*.027,-seconds*.013));vec2 s_=(a_.ba-.5)*.16+(b_.ba-.5)*.22*close;r=reflect(look,normalize(vec3(s_.x,1.,s_.y)));edge=clamp(edge+(s_.x+s_.y)*.9*close,0.,1.);}r.y=abs(r.y)*.9+.04;vec3 deep_=vDye*.45;if(vStuff.z<8.&&of_!=16.){float col=fract(vStuff.y),row=vAt.y/3.6,px=fwidth(vStuff.y),py=fwidth(row),bar=max(1.-smoothstep(.05,.05+px*1.5,min(col,1.-col)),1.-smoothstep(.05,.05+py*1.5,min(fract(row),1.-fract(row))));bar*=1.-smoothstep(.25,.7,max(px,py));float id=fract(sin(dot(vec2(floor(vStuff.y),floor(row)),vec2(12.9,78.2))+floor(vStuff.w*97.+.5))*43758.5);deep_=mix(deep_*(.6+.8*id),vec3(1.,.72,.42)*.55,step(.80,id)*.7);outgoingLight=mix(deep_,skyAt(r)*.85,.22+.68*pow(1.-edge,3.));outgoingLight=mix(outgoingLight,vec3(.86,.62,.42)*.65,bar*.75);}else{float f_=.15+.8*pow(1.-edge,4.);outgoingLight=mix(deep_*1.6,skyAt(r),f_);if(of_==16.)outgoingLight+=vec3(.010,.165,.175)*(1.-lamps)*(1.-f_)*(.8+.4*near_.r);if(of_==1.)diffuseColor.a=clamp(.25+f_,0.,1.);else if(lamps>.05){vec2 g_=vAt.xz*.05+vec2(0.,seconds*.012);vec3 l_=mfLamps(vec3(sign(vAt.x)*17.5,0.,vAt.z+(texture2D(grain,g_).r-.5)*9.),vec3(0.,1.,0.));outgoingLight=outgoingLight*mix(1.,.55,smoothstep(.05,.7,lamps))+l_*(.25+.9*smoothstep(3.,14.,abs(vAt.x)))*smoothstep(.42,.60,texture2D(grain,vAt.xz*vec2(.05,.23)+seconds*.01).g);}}}
    else if(kind==2.)outgoingLight=mix(outgoingLight*.8+vDye*(.32+.3*edge),vDye*2.6,mfHere);else if(kind==11.){float k_=lined(),day_=(1.-mfHere)*shares();outgoingLight=vDye*mix(vStuff.z>1.5&&vStuff.z<1.9?6.5:1.5,3.4,mfHere)*mix(k_,1.,day_);diffuseColor.a*=mix(1.,k_,day_);}else if(kind==10.){if(vStuff.z>5.5){${PETAL("skyAt(reflect(look,N))")}}else{${HULL}}}else if(kind==4.){float t=1.-edge;vec3 h=reflect(look,N);float s=pow(max(dot(h,toSun),0.),40.);outgoingLight+=sunlit*s*.30+vDye*skyAt(h)*(.05+.40*t*t*t);outgoingLight*=mix(vec3(1.),vec3(1.05,.97,.93)+.09*cos(6.2832*(t*1.3+vStuff.z*.7+vec3(0.,.33,.67))),.65);}else if(kind==17.){${LITSHELL}}
#endif
    /* (The light of its own lamps, worked out beforehand: street/laid.js.) */ outgoingLight+=vLit.rgb*mix(.12,1.,mfHere);
    if(kind==12.){float t_=clamp(vStuff.y*(.75+.5*near_.r),0.,1.);outgoingLight+=vec3(1.,.13,.012)*t_*1.5+vec3(1.,.40,.05)*t_*t_*2.6+vec3(.8,.75,.35)*t_*t_*t_*t_*2.2;if(vStuff.z>.5){vec3 h=normalize(toSun-look);outgoingLight+=skyAt(reflect(look,N))*(.05+.55*pow(1.-edge,4.))+sunlit*pow(max(dot(N,h),0.),160.)*1.6;}}else if(kind==13.){vec3 h=normalize(toSun-look);float thin_=pow(1.-edge,2.);outgoingLight=mix(outgoingLight,skyAt(reflect(look,N)),.08+.42*pow(1.-edge,4.));outgoingLight+=vDye*sunlit*(.08+.45*vStuff.y+.16*thin_+.30*max(0.,dot(-N,toSun)))+sunlit*pow(max(dot(N,h),0.),160.)*1.6;}
    // (Leaves smooth as wax: the sky lies on them, and the sun in one small spot.)
    if(gloss_>0.){vec3 h=normalize(toSun-look),n_=normalize(N+(vec3(near_.g,tiny.b,near_.r)-.5)*.5);float lit_=clamp(dot(outgoingLight,vec3(.33))/max(dot(diffuseColor.rgb,vec3(.33)),.01)*.6,.12,1.1),f_=.035+.42*pow(1.-abs(dot(n_,look)),3.);outgoingLight+=(skyAt(reflect(look,n_))*f_*.55+sunlit*pow(max(dot(n_,h),0.),42.)*.34)*lit_*(.4+.6*leaf_.g);}
    // (Clear crystal: what lies in it is found where a look bent at its face comes to, at two depths: veils, cracks, the light of its other sides. It is deeper red the longer the way through it, and at its foot there is still heat.)
    else if(kind==20.){float up_=vStuff.y,own_=vStuff.z;vec3 r_=refract(look,N,.62),p_=(vAt+r_*.10*vShow.z)/vShow.z,q_=(vAt+r_*.34*vShow.z)/vShow.z;float veil_=texture2D(grain,p_.xy*.9+p_.z*.6+own_).r*.6+texture2D(grain,q_.zy*1.7+q_.x*.8+own_).g*.4,crack_=smoothstep(.035,.0,abs(texture2D(grain,q_.xz*.8+q_.y*.45+own_*3.).b-.5))*smoothstep(.45,.62,veil_),far_=fract(sin(dot(floor(r_*vec3(3.1,2.3,3.1)+own_*9.),vec3(12.9,78.2,37.7)))*43758.5),way_=.50+.75*edge-.34*up_;
      vec3 deep_=mix(vDye*vec3(1.25,.95,.75),vDye*vDye*vec3(.50,.10,.06),clamp(way_,0.,1.)),amb_=rim*.55+sunlit*(.16+.30*far_);vec3 in_=deep_*amb_*(.30+1.15*far_*far_)*(.35+1.1*veil_)+vec3(1.,.55,.28)*amb_*crack_*.30+skyAt(r_)*vDye*.13*smoothstep(.35,1.,up_);float heat_=exp(-up_*5.2)*(.35+.65*edge)*(.65+.7*veil_);in_+=vec3(1.,.13,.012)*heat_*1.7+vec3(1.,.42,.06)*heat_*heat_*2.4;
      vec3 h=normalize(toSun-look);outgoingLight=mix(in_,skyAt(reflect(look,N)),.04+.60*pow(1.-edge,4.))+sunlit*pow(max(dot(N,h),0.),220.)*2.2*(.4+.6*near_.g);}
    // (A ship: plates in its hull, gold that stays gold by night, and the light that comes up from the city it flies over, which goes along its belly as it passes: here a square's turquoise, there a street's pale lamps.)
    if(vStuff.w>1.9&&kind!=11.&&kind!=2.&&vAt.y<waterAt){outgoingLight*=1.-.45*lamps;outgoingLight+=vDye*vec3(.13,.33,.34)*lamps*(.35+.65*max(0.,N.y));}else if(vStuff.w>1.9&&kind!=11.&&kind!=2.){float up_=max(0.,-N.y);
if(kind==4.&&of_!=15.&&vLaid.z>=0.){vec2 q_=vLaid.xy*vec2(1.7,.8);q_.y+=.5*mod(floor(q_.x),2.);vec2 w_=max(fwidth(vLaid.xy)*vec2(1.7,.8),1e-4);float n_=fract(sin(dot(floor(q_),vec2(12.9898,78.233)))*43758.5),seen_=smoothstep(.55,.12,max(w_.x,w_.y));vec2 e_=min(fract(q_),1.-fract(q_));float seam_=max(1.-smoothstep(.012,.02+w_.x,e_.x),1.-smoothstep(.008,.014+w_.y,e_.y));outgoingLight*=(1.-.42*seam_*seen_)*mix(1.,.90+.18*n_,seen_);}
float a_=texture2D(grain,vAt.xz*.0017).r,b_=texture2D(grain,vAt.zx*.0031+.3).r;vec3 city_=mix(vec3(.035,.175,.195),vec3(.15,.19,.185),smoothstep(.42,.66,a_))*(.45+1.0*smoothstep(.34,.68,b_));outgoingLight*=1.-.60*lamps*(kind==1.?.4:1.);outgoingLight+=vDye*mix(vec3(.15,.19,.19)*up_,city_*(.20+1.3*up_*up_),lamps)*(kind==1.?.3:1.);if(of_==15.)outgoingLight+=vDye*vec3(.34,.21,.09)*lamps*(.4+.6*edge);}
    outgoingLight+=glow_;`,
  });
};
export const thingShade = (all, rows_ = null) => { const m = new MeshDepthMaterial({ depthPacking: RGBADepthPacking, side: 2 }); if (rows_) m.extensions = { multiDraw: true }; m.onBeforeCompile = (s) => { Object.assign(s.uniforms, all, rows_ ? { rows_, ...draws() } : { reachOf: { value: { x: 0, y: 1, isVector2: true } } }); s.vertexShader = s.vertexShader.replace("#include <common>", `#include <common>\n${rows_ ? SET : SET_}attribute vec4 stuff;varying vec3 vLeaf;uniform float seconds,wind;`).replace("#include <begin_vertex>", `#include <begin_vertex>\n${TOOK_}vLeaf=stuff.xyz;${TURNED}${PUT}`); s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nvarying vec3 vLeaf;uniform sampler2D leaves;").replace("#include <map_fragment>", "if(vLeaf.x>8.5&&(vLeaf.x<9.5||(vLeaf.x>18.5&&vLeaf.x<19.5))&&texture2D(leaves,vLeaf.yz).a<.4)discard;"); }; m.customProgramCacheKey = () => (rows_ ? "made-shade" : "made-shade-beside"); return m; };

/** The sea: drawn on the land's own nets, which know how deep it is. What lies under it has been coloured by the water already. */
export const seaLook = (all) => noted(new ShaderMaterial({
  uniforms: all, transparent: true, depthWrite: false, premultipliedAlpha: true, blending: 5, blendSrc: 201, blendDst: 205,
  vertexShader: "attribute float low;varying vec3 vAt;varying float vDeep,vLean;uniform float waterAt,seconds;uniform vec3 eye;void main(){vec3 p=position+modelMatrix[3].xyz;vDeep=waterAt-p.y;vLean=max(length(normal.xz)/max(normal.y,.1),.035);float off=distance(p,eye);p.y=waterAt+(sin(p.x*.21+seconds*.9)+sin(p.z*.27-seconds*1.1+p.x*.07))*.045*smoothstep(260.,60.,off)*smoothstep(.1,1.6,vDeep);vAt=p;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}",
  fragmentShader: `precision highp float;varying vec3 vAt;varying float vDeep,vLean;uniform vec3 calm; /* (A still water, as in a cave: x, z, how wide round it no surf is.) */ uniform float ledge,froth; /* (1: a wall that ends under the water makes no surf.) */ ${AIR}
#ifdef FINE
uniform sampler2D mfMirror;uniform highp samplerCube mfCity;uniform vec2 mfDots;uniform float mfSun,mfFlat;uniform vec3 mfTeal;vec3 mfOpen(vec3 c){return c/max(1.-.4*max(c.r,max(c.g,c.b)),.02);}
#endif
  void main(){if(vDeep<-.6)discard;vec3 v=vAt-eye;float off=length(v);v/=off;vec2 g=vAt.xz,w=vec2(seconds*.012,seconds*.008);vec4 a=texture2D(grain,g*.018+w*.6),b=texture2D(grain,g*.083-w*1.7),c_=texture2D(grain,g*.37+w*3.3);float mid=smoothstep(500.,60.,off),close=smoothstep(80.,8.,off);
  vec2 s=(a.ba-.5)*.42+(b.ba-.5)*.5*mid+(c_.ba-.5)*.30*close;s*=mix(.34,.16,smoothstep(80.,1500.,off));vec3 n=normalize(vec3(-s.x,1.,-s.y));float f=.03+.97*pow(1.-max(dot(n,-v),0.),5.);f=min(f,.80);vec3 r=reflect(v,n);r.y=abs(r.y);vec3 c=skyAt(r);
#ifdef FINE
vec2 u_=gl_FragCoord.xy/mfDots+n.xz*vec2(.55,-.9)*vec2(.35,.5);{/* (Under each sun the waves break its picture into a path of glitter: what is mirrored there is taken from far above and below, in lying strokes that keep their place as one turns.) */vec2 l_=normalize(v.xz+1e-5);float path_=max(smoothstep(.955,.996,dot(l_,normalize(sunA.xz+1e-5))),smoothstep(.955,.996,dot(l_,normalize(sunB.xz+1e-5))))*smoothstep(8.,60.,off)*(1.-smoothstep(.5,.8,-v.y));float turn_=atan(l_.y,l_.x);vec4 q_=texture2D(grain,vec2(turn_*2.3,-v.y*21.+seconds*.021)),o_=texture2D(grain,vec2(turn_*5.7-seconds*.013,-v.y*47.-seconds*.034));u_+=vec2((o_.b-.5)*.05,(q_.b-.5)*.42+(o_.a-.5)*.34)*path_;}c=abs(mfFlat-waterAt)<.5?mfOpen(texture2D(mfMirror,clamp(u_,.002,.998)).rgb):textureLod(mfCity,r,1.).rgb;
#endif
vec3 h=normalize(toSun-v);float glint=pow(max(dot(n,h),0.),mix(420.,130.,smoothstep(40.,900.,off)))*step(0.,toSun.y);
  float rag=b.r*.7+c_.g*.5,shore=vDeep/vLean,line=shore+2.2*(rag-.6),swell=sin(shore*.75+seconds*.95+a.r*9.);float white=smoothstep(1.1,.35,line)+smoothstep(.80,.97,swell+.5*(rag-.6))*smoothstep(13.,2.,shore)*.8;white=clamp(white,0.,1.)*mix(1.,.6,smoothstep(100.,900.,off))*smoothstep(-.6,-.1,vDeep);white*=1.-ledge*smoothstep(.16,.42,vLean)*smoothstep(.16,.34,vDeep);white*=smoothstep(calm.z,calm.z+9.,distance(vAt.xz,calm.xy));white*=mix(smoothstep(.34,.74,rag)*.8,1.,smoothstep(0.,1.,froth*2.-1.))*mix(.45,1.,froth);
  vec3 light=c*f+sunlit*glint*1.6;float solid=f;
#ifdef FINE
{float t_=smoothstep(0.,.08,mfTeal.g);light*=mix(vec3(1.),vec3(.50,.86,.92),t_*.8);}light+=mfTeal*(1.-f);solid=mix(solid,1.,.8*smoothstep(0.,.08,mfTeal.g));
#endif
light=mix(light,foam*(sunlit*1.15+rim*.45),white*.88);solid=mix(solid,1.,white*.88);solid=clamp(solid,0.,1.);
  vec3 out_=light/max(solid,.02);out_=shown(hazed(out_,vAt));float veil=max(1.-exp(-pow(off*thick.x,1.35)),smoothstep(5000.,8100.,length(vAt.xz-eye.xz)));solid=clamp(max(solid,veil),0.,1.);if(eye.y<waterAt){out_=milk;solid=.6;}
  gl_FragColor=vec4(out_,1.);\n#include <colorspace_fragment>\ngl_FragColor=vec4(gl_FragColor.rgb*solid,solid);}`,
}), all);

/** The sky: its light, its suns and what hangs in it (`hangs`: a piece of shader, vec3 hangs(vec3 c, vec3 w)). */
/** `over`: { value: how much of it is seen, 0 to 1 }, while it is drawn over another sky (hours.js). */
export const skyLook = (all, hangs = "", own = null, over = null) => new ShaderMaterial({
  uniforms: own || over ? { ...all, ...own, ...(over ? { over } : {}) } : all, transparent: Boolean(over), side: 2, depthWrite: false, depthTest: true, vertexShader: "varying vec3 vWay;void main(){vWay=position;vec4 p=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.);gl_Position=p.xyww;}",
  fragmentShader: `precision highp float;varying vec3 vWay;${over ? "uniform float over;" : ""}${AIR}${hangs || "vec3 hangs(vec3 c,vec3 w){return c;}"}
  vec3 sun_(vec3 c,vec3 w,vec3 to,vec3 hue,float wide){float d=acos(clamp(dot(w,to),-1.,1.))/wide,e=fwidth(d);c+=hue*(1.5*exp(-d*.75)+.16*exp(-d*.10));float big=smoothstep(.03,.07,wide);vec3 face=mix(hue*1.4+4.5,hue*hue*vec3(2.7,1.75,1.0)*(.34+.66*sqrt(max(0.,1.-d*d*.94)))*(.93+.14*texture2D(grain,vec2(dot(w,vec3(1.,.3,.2)),w.y)*1.7).r),big);return mix(c,face,smoothstep(mix(1.12,1.015,big)+e,mix(.72,.985,big)-e,d));}
  void main(){vec3 w=normalize(vWay),c=skyAt(vec3(w.x,w.y<0.?-w.y*.35:w.y,w.z));if(w.y>-.02-.3*wideOf.z){c=hangs(c,w);${hangs.includes("dkHide") ? "vec3 bare=c;" : ""}${own ? "" : "c=sun_(c,w,sunA,glowA,wideOf.x);if(glowB.r+glowB.g+glowB.b>0.)c=sun_(c,w,sunB,glowB,wideOf.y);"}${hangs.includes("dkHide") ? "c=mix(c,bare+(c-bare)*.06,dkHide);" : ""}}gl_FragColor=vec4(shown(c),${over ? "over" : "1."});\n#include <colorspace_fragment>\n}`,
});
/** Heaped clouds: how thick one is at a place, and again a little nearer to the sun, says how light it is there. */
export const cloudLook = (all) => new ShaderMaterial({
  uniforms: all, transparent: true, depthWrite: false, side: 2,
  vertexShader: "attribute vec4 dyeAt;attribute vec2 sizes;varying vec2 vOn,vSize;varying float vOwn;varying vec3 vAt,vSide;uniform vec3 eye;uniform float seconds;void main(){vec3 out_=normalize(vec3(dyeAt.x,0.,dyeAt.z)),side=vec3(-out_.z,0.,out_.x);vOn=position.xy;vSize=sizes;vOwn=dyeAt.w;vSide=side;vAt=dyeAt.xyz+vec3(eye.x,0.,eye.z)+side*position.x*sizes.x+vec3(0.,position.y*sizes.y,0.);gl_Position=projectionMatrix*viewMatrix*vec4(vAt,1.);}",
  fragmentShader: `precision highp float;varying vec2 vOn,vSize;varying float vOwn;varying vec3 vAt,vSide;${AIR}
  uniform float cloudy;float heap(vec2 p){vec2 q=p*vSize*.00042+vec2(vOwn*.37,vOwn*.11);vec4 a=texture2D(grain,q),b=texture2D(grain,q*3.3+seconds*.0006);float x=p.x*p.x,top_=(1.-x)*(.34+.95*a.r);return (top_-p.y)*1.25+(b.r-.5)*.62+(b.g-.5)*.16;}
  void main(){float d=heap(vOn);float base_=smoothstep(.0,.30,vOn.y+.16*(d-.3)),solid=pow(smoothstep(-.02,.46,d),1.5)*base_*smoothstep(1.,.72,abs(vOn.x));if(solid<.004)discard;vec3 v=normalize(vAt-eye);vec2 to=normalize(vec2(dot(toSun,vSide),toSun.y+.35))*vec2(vSize.y/vSize.x,1.)*.17;float lit=smoothstep(-.10,.30,d-heap(vOn+to));lit=mix(lit,1.,.35*smoothstep(.45,.0,d));lit*=.55+.45*smoothstep(.0,.55,vOn.y);
  vec3 c=mix(mix(rim,top,.18)*1.02+.10*(1.-lamps),sunlit*1.35+.12*(1.-lamps),lit);c+=warm*pow(max(dot(v,toSun),0.),8.)*(1.-solid)*.6;float off=length(vAt.xz-eye.xz);c=mix(c,skyAt(vec3(v.x,abs(v.y)*.5,v.z)),smoothstep(2500.,13000.,off)*.62);gl_FragColor=vec4(shown(c),solid*.96*cloudy);\n#include <colorspace_fragment>\n}`,
});
/** For far.js: the pieces every net of points is put down with. */
export const PARTS = { set: SET, turned: `${TOOK_}${TURNED}`, put: PUT, air: AIR };
export const domeOf = () => { const g = new BufferGeometry(), pos = [], index = [], N = 24, M = 12; for (let j = 0; j <= M; j += 1) for (let i = 0; i <= N; i += 1) { const a = (i / N) * Math.PI * 2, e = (j / M - 0.5) * Math.PI; pos.push(Math.cos(a) * Math.cos(e), Math.sin(e), Math.sin(a) * Math.cos(e)); } for (let j = 0; j < M; j += 1) for (let i = 0; i < N; i += 1) { const a = j * (N + 1) + i; index.push(a, a + 1, a + N + 1, a + 1, a + N + 2, a + N + 1); } g.setAttribute("position", new BufferAttribute(new Float32Array(pos), 3)); g.setIndex(index); return g; };
export { Color };
