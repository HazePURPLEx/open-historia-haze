/*! Open Historia — made worlds in the game: the ground at his feet, photographed © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Each surface a description names (its `skins`) has a photograph of its own close by, and where stones lie about, gravel and bare rock show through it in patches, each in the world's own colours. The
// pictures (scripts/space-age/ground/underfoot.py) hold no colour of their own but how far each grain is from the rest. Only the few a world needs are fetched, and until they are there the ground is as it is further off.
import { DataArrayTexture, LinearFilter, LinearMipmapLinearFilter, RepeatWrapping, RGBAFormat, UnsignedByteType } from "three";
import { rgb } from "../noise.js";

/** For each: how many metres one picture covers, how deep it goes, in metres, and how strongly it leans. (Grass only where most of the ground is grass: elsewhere it stands for moss and the like.) */
export const GROUNDS = Object.freeze({ sand: [1.9, 0.012, 1.6], gravel: [3, 0.045, 1.3], rock: [2.6, 0.05, 0.75], slate: [2.2, 0.03, 1.5], plates: [2.4, 0.045, 1.5], crust: [3, 0.06, 1.3], salt: [2.6, 0.04, 0.9], snow: [2.4, 0.04, 1.8], ice: [3.2, 0.02, 1], scree: [2.9, 0.05, 1.3], ledge: [3.4, 0.07, 1.4], grass: [2, 0.03, 1.2] });
const RIM = 8, NAMES = 6, NONE = "";
/** Which photographs a world has: those of its four skins, then what lies in patches: loose stones, bare ground. A description without pebbles has neither; one that wants others says so: `underfoot: { scree, ledge }`, by the names above, "" for none; and one whose ground is none of these, such as glass: `underfoot: false`. Pure. */
export const groundsOf = (say) => {
  if (say.underfoot === false) return Array(NAMES).fill(NONE);
  const skins = say.skins || ["sand", "grass", "rock", "gravel"], stony = (say.grows || []).some((one) => one.shape === "pebble"), bare = { salt: NONE, crust: "crust", slate: "slate", plates: "plates", snow: skins.includes("ice") ? "ice" : "ledge" }[skins[0]] ?? "ledge";
  return [...skins, ...(stony ? [say.underfoot?.scree ?? "scree", say.underfoot?.ledge ?? bare] : [NONE, NONE])].map((name) => (GROUNDS[name] && (name !== "grass" || skins[0] === name) ? name : NONE));
};
/** The colour of what shows through: that of the description's steep ground, or half way to it for loose stones. Pure. */
export const bedOf = (say) => { const rows = say.ground || [], it = rows.find((one) => one.steep && !one.within) || rows[rows.length - 1]; return it ? [0, 1, 2].map((k) => it.colours.reduce((sum, hex) => sum + rgb(hex)[k], 0) / it.colours.length) : [0.2, 0.2, 0.2]; };
/** The rows of `grows` with their pebbles as they truly lie: fine ones close together in drifts, and among them some as large as a fist or a head. Nothing is added where a description has none. Pure. */
export const strewn = (grows) => grows.flatMap((one) => (one.shape === "pebble" && one.net === "low" ? [{ ...one, shape: "grit", every: one.every * 0.42, size: [one.size[0] * 0.45, one.size[0] * 2], patch: [7, one.patch[1] + 0.02, one.patch[2]], chance: Math.min(1, one.chance * 1.1) }] : [one])).concat(grows.filter((one) => one.shape === "pebble" && one.net === "low").map((one) => ({ ...one, every: one.every * 1.15, size: [one.size[0] * 1.4, one.size[1] * 1.9], patch: [13, one.patch[1], one.patch[2]] })));

const array = (data, size, deep) => { const t = new DataArrayTexture(data, size, size, deep); t.format = RGBAFormat; t.type = UnsignedByteType; t.wrapS = t.wrapT = RepeatWrapping; t.magFilter = LinearFilter; t.minFilter = LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true; return t; };
const from = (name) => `${(import.meta.env?.BASE_URL || "/").replace(/\/*$/, "/")}space-age/made/underfoot/${name}.webp`, pause = () => new Promise((go) => { setTimeout(go, 0); });
const read = async (names) => {
  let hue = null, lean = null, size = 0;
  for (const [n, name] of names.entries()) {
    const answer = await fetch(from(name)); if (!answer.ok) throw new Error(`${name}: ${answer.status}`); const picture = await createImageBitmap(await answer.blob(), { colorSpaceConversion: "none", premultiplyAlpha: "none" }); if (!hue) { size = picture.width - 2 * RIM; hue = new Uint8Array(size * size * 4 * names.length); lean = new Uint8Array(size * size * 4 * names.length); }
    const pen = new OffscreenCanvas(size, size).getContext("2d", { willReadFrequently: true }), part = (k) => { pen.drawImage(picture, -RIM, -RIM - k * (size + 2 * RIM)); return pen.getImageData(0, 0, size, size).data; }, at = n * size * size * 4; hue.set(part(0), at); await pause(); lean.set(part(1), at); const high = part(2); for (let o = 0; o < high.length; o += 4) hue[at + o + 3] = high[o]; await pause(); picture.close();
  }
  return { hue: array(hue, size, names.length), lean: array(lean, size, names.length) };
};
const even = () => ({ hue: array(new Uint8Array([161, 161, 161, 128]), 1, 1), lean: array(new Uint8Array([128, 128, 255, 255]), 1, 1) });
/** What a material asks for, and `dispose`. `evenly`: a width made to fit the stretch after which the ground's grain begins anew. */
export const underfootOf = (say, evenly) => {
  const names = groundsOf(say), all = [...new Set(names.filter(Boolean))]; let its = even(), gone = false;
  const uniforms = { footHue: { value: its.hue }, footLean: { value: its.lean }, footAs: { value: names.map((name) => all.indexOf(name)) }, footWide: { value: names.map((name) => evenly(GROUNDS[name]?.[0] ?? 3)) }, footDeep: { value: names.map((name) => GROUNDS[name]?.[1] ?? 0) }, footLeans: { value: names.map((name) => GROUNDS[name]?.[2] ?? 0) }, footBed: { value: bedOf(say) }, footOn: { value: 0 } };
  if (all.length && typeof createImageBitmap === "function" && typeof OffscreenCanvas === "function") read(all).then((had) => { if (gone) { had.hue.dispose(); had.lean.dispose(); return; } its.hue.dispose(); its.lean.dispose(); its = had; uniforms.footHue.value = had.hue; uniforms.footLean.value = had.lean; uniforms.footOn.value = 1; }, (error) => console.warn("[made] the ground at his feet didn't come", error));
  return { uniforms, dispose() { gone = true; its.hue.dispose(); its.lean.dispose(); } };
};

// `under`: a place on the ground, in metres, how far on the next point of the picture is, how much of each skin lies there, and the way to the eye and to the sun as seen from it (along, across, up). Gives its colour against the
// rest of it (1: the same), how it leans, how much of it is bare ground or stones (x, y), and how much of it has no photograph.
export const UNDERFOOT = `uniform highp sampler2DArray footHue,footLean;uniform float footAs[${NAMES}],footWide[${NAMES}],footDeep[${NAMES}],footLeans[${NAMES}],footOn;uniform vec3 footBed;
// (Laid down twice, turned, and now the one and now the other, so that nobody sees it begin anew.)
void footOne(vec2 p,vec2 dx,vec2 dy,int n,float luck,out vec4 hue,out vec4 lean){float k=1./footWide[n],as_=footAs[n];const mat2 T=mat2(-.6,.8,-.8,-.6);float m=smoothstep(.47,.53,luck);hue=vec4(0.);lean=vec4(0.);
if(m<1.){vec3 a=vec3(p*k,as_);hue=textureGrad(footHue,a,dx*k,dy*k);lean=textureGrad(footLean,a,dx*k,dy*k);lean.xy-=.5;}if(m>0.){vec3 b=vec3(T*p*k+.37,as_);vec4 h=textureGrad(footHue,b,T*dx*k,T*dy*k),l=textureGrad(footLean,b,T*dx*k,T*dy*k);l.xy=(l.xy-.5)*T;hue=mix(hue,h,m);lean=mix(lean,l,m);}hue.rgb*=hue.rgb*2.5;lean.xy*=4.*footLeans[n];}
float footHigh(vec2 p,vec2 dx,vec2 dy,int n,bool turned){const mat2 T=mat2(-.6,.8,-.8,-.6);float k=1./footWide[n];return turned?textureGrad(footHue,vec3(T*p*k+.37,footAs[n]),T*dx*k,T*dy*k).a:textureGrad(footHue,vec3(p*k,footAs[n]),dx*k,dy*k).a;}
// (Further on: only what there is most of, once.)
void underFar(vec2 p,vec2 dx,vec2 dy,vec4 much,vec2 patches,out vec3 hue,out vec2 lean,out float none){int a=0;float wa=much.x;if(much.y>wa){a=1;wa=much.y;}if(much.z>wa){a=2;wa=much.z;}if(much.w>wa){a=3;wa=much.w;}if(footAs[4]>=0.&&patches.x*1.25>wa){a=4;wa=patches.x*1.25;}if(footAs[5]>=0.&&patches.y*1.5>wa)a=5;
hue=vec3(1.);lean=vec2(0.);none=1.;if(footAs[a]>=0.){float k=1./footWide[a];vec3 at=vec3(p*k,footAs[a]);hue=textureGrad(footHue,at,dx*k,dy*k).rgb;hue*=hue*2.5;lean=(textureGrad(footLean,at,dx*k,dy*k).xy-.5)*4.*footLeans[a];none=0.;}}
void under(vec2 p,vec2 dx,vec2 dy,vec4 much,vec2 patches,float luck,float off,vec3 eye_,vec3 sun_,out vec3 hue,out vec2 lean,out vec2 bare,out float none){
float w[${NAMES}];w[0]=much.x;w[1]=much.y;w[2]=much.z;w[3]=much.w;w[4]=footAs[4]<0.?0.:patches.x*1.25;w[5]=footAs[5]<0.?0.:patches.y*1.5;int a=0,b=1;float wa=-1.,wb=-1.;for(int n=0;n<${NAMES};n++){if(w[n]>wa){b=a;wb=wa;a=n;wa=w[n];}else if(w[n]>wb){b=n;wb=w[n];}}
// (Close by the ground has depth: what stands up hides what lies behind it, and throws the shade of a low sun on it.)
float close_=smoothstep(11.,5.,off),dark=0.;bool turned=luck>.5;if(close_>0.&&footAs[a]>=0.){vec2 way=eye_.xy/max(eye_.z,.35);float h=footHigh(p,dx,dy,a,turned);p+=way*(h-.5)*footDeep[a]*close_;if(sun_.z>.02){h=footHigh(p,dx,dy,a,turned);float l=max(length(sun_.xy),.05);vec2 to=sun_.xy/l;for(int k=1;k<4;k++){float d=footDeep[a]*.8*float(k);dark=max(dark,(footHigh(p+to*d,dx,dy,a,turned)-h)*footDeep[a]-d*sun_.z/l);}dark=smoothstep(0.,footDeep[a]*.3,dark)*close_;}}
vec4 ha=vec4(1.,1.,1.,.5),la=vec4(0.,0.,1.,1.),hb=ha,lb=la;if(footAs[a]>=0.)footOne(p,dx,dy,a,luck,ha,la);float m=0.;if(wb>.04&&wb-wa>-.42){if(footAs[b]>=0.)footOne(p,dx,dy,b,luck,hb,lb);m=smoothstep(-.16,.16,(wb-wa)+.55*(hb.a-ha.a));}
hue=mix(ha.rgb*mix(.55,1.,la.z),hb.rgb*mix(.55,1.,lb.z),m)*(1.-.5*dark);lean=mix(la.xy,lb.xy,m);bare=vec2(a==4?1.-m:b==4?m:0.,a==5?1.-m:b==5?m:0.);none=(footAs[a]<0.?1.-m:0.)+(footAs[b]<0.?m:0.);}
`;
