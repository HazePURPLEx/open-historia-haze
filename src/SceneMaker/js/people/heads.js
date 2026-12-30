// His own heads, made in Meshy, on our bodies (look.head). tools/scene-maker-heads/head.py makes the files.
// The whole head is one piece: it blinks and smiles, its mouth opens (mouth.js), and its eyes, which are painted on, look aside by the picture `sight`.
import { scaleColours, scalesOff } from "./scales.js";
import { ShaderChunk, BufferGeometry, BufferAttribute, DataTexture, RepeatWrapping, MeshStandardMaterial, SRGBColorSpace, Texture, Vector2, Vector3, Vector4, Color, LinearFilter, RGFormat, LinearMipmapLinearFilter } from "three";
import { bitmapOf } from "./data.js"; import { mouthed } from "./opened.js"; import { opened } from "./opening.js"; import { WHOLE_HEADS } from "./heads-list.js"; import { neckOf } from "./fit.js"; import { across } from "./build.js"; import { EYE_COLOURS, LID_COLOURS, LIP_COLOURS, SKINS } from "./names.js"; import { THROAT_AT, THROAT_BY, HIDE_AT, shadowMaterials } from "./materials.js"; import { BEND, HIDE, JAW } from "./mouth.js";
export { WHOLE_HEADS }; export { fitHead, jawOf } from "./fit.js";

// Heads of a people of the game's own (`apart` in tools/scene-maker-heads/heads.json): nobody is offered them, and only whoever asks for one by its key has it.
const lent = new Map();
export const lendHead = (who, key) => { lent.set(key, who); };
/** The key of a head that this body can wear, or "". */
export const soundHead = (who, key) => (typeof key === "string" && (lent.get(key) === who || WHOLE_HEADS.some((h) => h.key === key && h.who === who)) ? key : "");

const hold = (v) => Math.min(1, Math.max(0, v)), soft = (a, b, x) => { const k = hold((x - a) / (b - a)); return k * k * (3 - 2 * k); };
const BACK = 7;   // (by how many degrees our hair sits further back on another skull, so that the forehead is as high as it should be)

/** The file and its two pictures. */
export const openHead = async (at, key, onBytes, open = opened(at, onBytes)) => {
  const picture = async (name, colour) => { const res = await fetch(`${at}${key}.${name}.webp`); if (!res.ok) throw new Error(`${key}.${name}: ${res.status}`); const blob = await res.blob(); onBytes?.(blob.size); return pictured(blob, colour); };
  const [shape, map, slopes] = await Promise.all([open("shape", key), picture("head-c", true), picture("head-n")]); return { ...shape, map, slopes };
};
export const pictured = async (from, colour) => { const t = new Texture(await bitmapOf(from)); t.flipY = false; t.generateMipmaps = true; t.minFilter = LinearMipmapLinearFilter; t.magFilter = LinearFilter; t.anisotropy = 8; if (colour) t.colorSpace = SRGBColorSpace; t.needsUpdate = true; return t; };
/** The same of a face put together (mixed.js). */
export const headFrom = async ({ data, mouth, colour, slopes }) => ({ mixed: true, data, mouth, map: await pictured(colour, true), slopes: await pictured(slopes) });

/** Which of the body's own neck is under the head: `gone(v)`, not drawn; `sink(positions)`: what is under it is drawn in, so that no turn of the head brings it through. Only skin that is wholly under where
 *  the head can no longer be seen through: a triangle that reaches down out of it would lean in below the head's edge, and the edge would stand out as a step. Such skin only goes in as far as to lie under a thinner neck than ours. */
export const underHead = (figure, fit) => {
  const { pos, data: { bodyV: V, neckTri: T } } = figure, { cut, fade, z0, round } = fit, whole = cut + fade, mine = (p) => Math.abs(pos[p]) < Math.max(.09, fit.half + .01);
  return { gone: (a, b, c) => { const p = V[a] * 3, q = V[b] * 3, r = V[c] * 3; return mine(p) && Math.min(pos[p + 1], pos[q + 1], pos[r + 1]) > whole + .003; },
    sink: (to) => {
      const least = new Map(); for (let t = 0; t < T.length; t += 3) { const y = Math.min(pos[T[t] * 3 + 1], pos[T[t + 1] * 3 + 1], pos[T[t + 2] * 3 + 1]); for (let c = 0; c < 3; c++) if (!(least.get(T[t + c]) <= y)) least.set(T[t + c], y); }
      for (let v = 0; v < V.length; v++) {
        const p = V[v] * 3, y = pos[p + 1]; if (y < cut || y > cut + .16 || !mine(p)) continue; const x = pos[p], z = pos[p + 2] - z0, far = Math.hypot(x, z), low = least.get(V[v]) ?? y;
        const over = Math.min(0, (round(Math.atan2(x, z), y) - UNDER * soft(cut + fade * .7, whole + fade * .4, y)) / far - 1), k = over * soft(cut, cut + fade * .5, y) - .16 * soft(whole - fade * .1, whole + fade * .5, low) - .16 * soft(whole + fade * .5, whole + fade * 1.4, low);
        to[v * 3] = pos[p] * (1 + k); to[v * 3 + 2] = pos[p + 2] + z * k;
      } } };
};
/** How far out the skin that is seen is, where our own neck is `r` from its middle (`mid`, z) in the direction `a` at height `y`: less where the head's neck covers it (as `sink` has it). */
export const slimOn = ({ cut, fade, z0, round }, a, y, r, mid) => {
  const k = soft(cut, cut + fade * .5, y); if (!k) return r; const s = Math.sin(a), c = Math.cos(a); let to = r;
  for (let i = 0; i < 4; i++) { const x = s * to, z = mid + c * to - z0; to = Math.min(r, to * round(Math.atan2(x, z), y) / Math.hypot(x, z)); } return r + (to - r) * k;
};
const UNDER = .0012;   // (metres our neck lies under the head's, where both are there)

/** Where the painted eyes of a head look (`look` of its material): `x`, `y` as a face has them (lookX, lookY: -1 to 1), `near`: one over how many metres away what they look at is, as two eyes turn in to something near. In halves of the distance between the eyes, from an eyeball .39 of that wide. */
export const lookOf = (x = 0, y = 0, near = 0) => [.39 * Math.sin(x * .5), .39 * Math.sin(Math.min(.55, y) * .42), Math.min(.06, .012 * near)];

/** The mouth of a head, made once: `got`, as openHead or headFrom gave it, then has one that opens. */
export const openMouth = (got) => { if (got.mouth === undefined) Object.assign(got, mouthed(got.data)); return got.mouth; };
/** Its shadow, for one whose mouth opens: it opens too, or the jaw would lie in the shade of where it was. Nothing inside throws one: it would fall on the ears. */
export const headShadow = (head) => { const { u } = head.userData, s = shadowMaterials(); head.addEventListener("dispose", () => { s.depth.dispose(); s.dist.dispose(); }); for (const m of [s.depth, s.dist]) { const was = m.onBeforeCompile; m.onBeforeCompile = (p, r) => { was(p, r); Object.assign(p.uniforms, { jaw: u.jaw, hinge: u.hinge, unit: u.unit }); p.vertexShader = p.vertexShader.replace("#include <common>", `#include <common>\nattribute vec3 hp;uniform float unit;${JAW}`).replace("#include <begin_vertex>", `#include <begin_vertex>\n${BEND}`).replace("#include <project_vertex>", "#include <project_vertex>\nif(lips.z>.1&&(lips.z<.9||jaw.x>=.004))gl_Position=vec4(0.,0.,9.,1.);"); }; m.customProgramCacheKey = () => "whole-head-shadow"; } return s; };

/** Everything of a head but where it stands: its shape for the graphics card. */
export const headGeometry = ({ data: H }) => {
  const g = new BufferGeometry(), n = H.pos.length / 3; g.setIndex(new BufferAttribute(n < 65536 ? Uint16Array.from(H.I) : H.I, 1)); g.setAttribute("position", new BufferAttribute(new Float32Array(n * 3), 3)); g.setAttribute("normal", new BufferAttribute(Int8Array.from(H.nor), 3, true)); g.setAttribute("uv", new BufferAttribute(Uint16Array.from(H.uv), 2, true)); g.setAttribute("hp", new BufferAttribute(Float32Array.from(H.pos), 3));
  g.setAttribute("skinIndex", new BufferAttribute(new Uint8Array(n * 4), 4)); g.setAttribute("skinWeight", new BufferAttribute(new Uint8Array(n * 4), 4, true)); g.setAttribute("dark", new BufferAttribute(H.dark ? Uint8Array.from(H.dark) : new Uint8Array(n), 1, true)); g.setAttribute("under", new BufferAttribute(new Uint8Array(n), 1, true)); g.setAttribute("low", new BufferAttribute(new Uint8Array(n), 1, true)); g.setAttribute("beardy", new BufferAttribute(new Uint8Array(n), 1, true)); if (H.lips) g.setAttribute("lips", new BufferAttribute(Uint8Array.from(H.lips), 4, true)); return g;
};

/** The colour of our body's neck when its skin is set to `tone`, as materials.js has it. */
const neckTone = ({ r, g, b }) => {
  const lum = (r + g + b) * .33, deep = soft(.05, .50, .55 - lum), gold = soft(2.1, 2.8, r / Math.max(b, .001)) * (1 - deep), at = (k, ...to) => to.map((v) => 1 + (v - 1) * k), pale = at(soft(.22, .70, lum), .88, .745, .672), dim = at(soft(.006, .05, lum) * soft(-.27, -.15, -lum), .93, 1.015, 1.15), warm = at(gold * soft(.25, .42, lum), .985, 1.005, .95), dark = [2.95, 2.60, 1.85];
  return [r, g, b].map((v, i) => v * pale[i] * (1 + dark[i] * Math.exp(-30 * lum)) * dim[i] * warm[i]);
};

// a man's throat is a little darker than a woman's in the same skin (his body's own picture): without it a line of light lay across the neck where the two meet
const THROAT = { him: .87 };
/** A face put together stands on a neck of one colour: where hers was made paler than that, or with less red in it, it is brought to it (what each of red, green and blue is multiplied by). */
const asNeck = (tone, neck) => { const [r, g, b] = tone.map((v, i) => v / neck[i]), pale = 1 / Math.max(1, .30 * r + .59 * g + .11 * b), red = Math.sqrt(Math.max(1, 1.02 * g / r)); return [pale * red, pale / red, pale]; };
/** What is set on this head: the colour of its skin (the body's goes with it) and of its eyes; missing, its own; how far its brows take the colour of the hair (`brows`, 0 to 1); and its make-up, as our own face has it (names.js): `makeup`, one amount for all of it, or each kind apart in `paint`. Gives the colour of the skin. */
export const paintHead = (material, { mixed, data: { meta, rims } }, { skin, eyes, brows, makeup, paint } = {}) => {
  const u = material.userData.u, hex = (list, k) => (k?.[0] === "#" ? k : list.find((c) => c.key === k)?.hex), own = new Color(meta.skin), to = new Color(hex(SKINS, skin) ?? meta.skin), eye = meta.iris && hex(EYE_COLOURS, eyes); const now = neckTone(to), was = neckTone(own); const like = mixed && meta.tone && !meta.scaly ? asNeck(meta.tone, was) : [1, 1, 1]; u.skinBy.value.set(...now.map((v, i) => v / was[i] * like[i])); u.neck.value.set(...now.map((v) => v * (THROAT[meta.who] ?? 1))); if (meta.scaly) scaleColours(u, meta, u.skinBy.value.toArray());
  u.brows.value = Math.min(1, Math.max(0, +brows || 0));
  if (eye) { const c = new Color(eye); u.irisBy.value.set(c.r, c.g, c.b, meta.iris[3]); } else u.irisBy.value.w = 0;
  const much = (k) => { const v = rims ? +(paint?.[k] ?? makeup ?? 0) : 0; return Number.isFinite(v) ? hold(v) : 0; }; u.made.value.set(much("liner"), much("shadow"), much("cheeks"), much("lips")); u.madeLash.value = much("lashes"); u.lipTone.value.set(hex(LIP_COLOURS, paint?.lipColour) ?? hex(LIP_COLOURS, "rose")); u.lidTone.value.set(hex(LID_COLOURS, paint?.shadowColour) ?? hex(LID_COLOURS, "taupe")); u.madeOn.value.set(...now, was[0] * .30 + was[1] * .59 + was[2] * .11); return to;
};

/** Make-up, laid on the skin of a head: `c`, its colour there; `l`, how light it was made; `shut`, how far this eye is; `lid`, how much of the shut lid is there. All of it goes by the edges of its own eyes and lips (`rims`), in the measures of the head as it was made, so that it goes
    along with the sliders and with a smile; and the edge of the upper lid comes down as it shuts, with the line and the shadow on it. What is dark on the skin already, lashes most, stays dark: a shadow only tints what is there. */
const MADE = `uniform sampler2D rims;uniform vec4 made,madeOn,mouth;uniform float madeLash;uniform vec3 lipTone,lidTone;uniform vec2 lit;
vec4 rimAt(float t,float row){return texture2D(rims,vec2((clamp(t,0.,1.)*47.+.5)/48.,(row+.5)/3.));}
vec3 madeUp(vec3 c,float l,float shut,float lid,out float gloss){
float x=abs(vHead.x),y=vHead.y,front=smoothstep(1.6,2.4,vHead.z),deep=smoothstep(.50,.05,dot(madeOn.rgb,vec3(.33)));
{vec2 q=vec2(x-1.66,y+.98-.42*(x-1.66))/vec2(.62,.34);c=mix(c,mix(c*vec3(1.03,.60,.62),vec3(.62,.17,.15),.16+.10*deep),exp(-dot(q,q))*front*made.z*.32);}
if(x>.3&&x<1.9&&y>-.45&&y<.7){vec4 t=rimAt((x-.36)/1.32,vHead.x>0.?0.:1.);float up=t.x*.8-.35,low=t.y*.8-.35,a=.36+1.32*t.z,s=(x-a)/(1.32*(t.w-t.z)),e=(x-1.)/.526,r=max(0.,1.-e*e),mid=.0195*e;
float edge=mix(up,mix(mid+.208*pow(r,.75),mid-.172*pow(r,.7),shut),smoothstep(0.,.25,shut)),h=y-up,o=y-edge,over=smoothstep(-.014,.004,o),below=y-mix(low,min(low,edge),shut),under=smoothstep(.004,-.012,below);
vec3 to=clamp(mix(lidTone,madeOn.rgb*lidTone*1.7,.45)/madeOn.rgb,0.,1.7);
c*=mix(vec3(1.),to,made.y*.80*smoothstep(-.14,.12,s)*max(over*smoothstep(.31+.09*s,.08,h)*smoothstep(1.55,1.02,s-.5*max(0.,h)),.45*under*smoothstep(-.10,-.02,below)*smoothstep(.3,.8,s)*smoothstep(1.35,1.0,s)));
float hairy=1.-smoothstep(.22,.72,mix(l/madeOn.w,1.,lid));c*=1.-.55*madeLash*hairy*smoothstep(-.15,0.,s)*smoothstep(1.55,1.25,s)*max(over*smoothstep(.30,.14,h),under*smoothstep(-.19,-.12,below));
float wide=mix(.014,.052,smoothstep(.0,.95,s))*smoothstep(1.22,1.,s);c=mix(c,vec3(.010,.007,.007),made.x*.94*mix(.12,1.,smoothstep(.0,.35,s))*smoothstep(-.06,.04,s)*max(over*smoothstep(wide+.014,wide-.006,o)*smoothstep(1.2,1.04,s),.38*under*smoothstep(-.032,-.014,below)*smoothstep(.25,.75,s)*smoothstep(1.06,.98,s)));}
{vec2 q=vec2(vHead.x*mouth.y,y-mouth.x-mouth.z*(vHead.x*vHead.x)/(mouth.w*mouth.w));if(abs(q.x)<1.2&&abs(q.y)<.68){vec4 t=rimAt(q.x/2.5+.5,2.);vec3 at=t.xyz*1.4-.7;float on=smoothstep(.014,-.016,q.y-at.x)*smoothstep(-.014,.016,q.y-at.y)*smoothstep(.2,.8,t.w)*front,fold=pow(clamp(l/mix(lit.y,lit.x,smoothstep(-.03,.03,q.y-at.z)),0.,2.4),.72);
gloss=on*made.w;c=mix(c,mix(lipTone,lipTone*vec3(.42,.34,.36)+c*.25,deep)*fold,gloss*.80);}}
return c;}`;

/** An open mouth: the dark line between the lips, part of the picture, goes from their edges as they part; and the colours of what is inside. */
/** The pattern of the skin (Hair and skin, Pattern: `HIDE_AT` in materials.js) runs on over the neck and the face: it goes by where on the body a point is, so there is no line. Eyes, lips and what is in the mouth stay free, and brows, lashes and a beard, which are painted on the skin here, lie over it.
    `rel`: how light the skin is here beside the rest of it, for its lines and shadows show through. */
const SCALED = `if(scaled>0.){float own=smoothstep(.02,.6,vLow),keep=1.;if(vHead.z>1.6&&lidOn<1.)keep=max(lidOn,1.-max((1.-smoothstep(.13,.33,rel))*smoothstep(1.05,.85,y)*smoothstep(-.9,-.6,y),(1.-smoothstep(.30,.62,rel))*smoothstep(-1.6,-1.9,y)*smoothstep(2.,1.6,x)*(1.-vLow)));
float much=mix(max(texture2D(normalMap,vNormalMapUv).a,.5*lidOn),1.,own)*max(min(free,keep),lidOn);scalesAt(vRest,scaled);diffuseColor.rgb*=mix(1.,mix(.30,1.,smoothstep(.10,.36,scaleDeep))*(.40+1.45*scaleDeep),much);diffuseColor.rgb=mix(diffuseColor.rgb,scaleSkin*clamp(rel*1.05,.6,1.1),own);scaleTilt*=much;}
`;
const PATTERNED = (skin) => `if(hideKind>0||scaled>0.){float x=abs(vHead.x),y=vHead.y,rel=l/max(.004,dot(skinOf,vec3(.30,.59,.11))),on=${skin};
if(vHead.z>1.6){if(x>.3&&x<1.9&&abs(y)<.6){vec4 t=rimAt((x-.36)/1.32,vHead.x>0.?0.:1.);float s=(x-.36-1.32*t.z)/(1.32*(t.w-t.z));on*=1.-(1.-lidOn)*smoothstep(.02,-.004,y-t.x*.8+.35)*smoothstep(-.02,.004,y-t.y*.8+.35)*smoothstep(-.06,.0,s)*smoothstep(1.06,1.,s);}
vec2 q=vec2(vHead.x*mouth.y,y-mouth.x-mouth.z*(vHead.x*vHead.x)/(mouth.w*mouth.w));if(abs(q.x)<1.2&&abs(q.y)<.68){vec4 t=rimAt(q.x/2.5+.5,2.);vec3 at=t.xyz*1.4-.7;on*=1.-smoothstep(.02,-.012,q.y-at.x)*smoothstep(-.02,.012,q.y-at.y)*smoothstep(.2,.8,t.w)*smoothstep(1.6,2.4,vHead.z);}
}float free=on;if(vHead.z>1.6)on*=mix(smoothstep(.22,.52,rel),1.,max(lidOn,vLow));
${SCALED}if(hideKind>0){
hideP=hideAt(vRest)*on;rel=mix(clamp(rel,.3,1.5),1.,.8*vLow);diffuseColor.rgb=mix(diffuseColor.rgb,hideB*(.30+.70*rel)*(1.-.25*hideP.y),hideP.x*hideSet.x);diffuseColor.rgb*=1.-.35*hideP.y*hideSet.x;}}
`;
/** Stubble (look.beard), as our own face has it (materials.js): a soft shadow under the skin first, then short fine hairs in it, close enough together at the end to be the ground a full beard stands on. None on the lips. */
const BRISTLY = `float bristle(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);vec4 a=vec4(0.,1.,57.,58.)+dot(i,vec3(1.,57.,113.));vec4 l=fract(sin(a)*43758.5453),h=fract(sin(a+113.)*43758.5453);vec4 m=mix(l,h,f.z);vec2 n=mix(m.xz,m.yw,f.x);return mix(n.x,n.y,f.y);}`;
const STUBBLE = (skin) => `if(beard>0.&&vBeard>.01&&${skin}){float a=vBeard*beard*mix(1.,2.3-2.*smoothstep(1.95,2.15,abs(vHead.x)),smoothstep(.5,1.,beard)),grown=smoothstep(.45,.68,beard),fair=smoothstep(.06,.42,dot(hairTone,vec3(.33))),deep=smoothstep(.05,.50,.55-dot(skinOf*skinBy,vec3(.33)));
vec2 q=vec2(vHead.x*mouth.y,vHead.y-mouth.x-mouth.z*(vHead.x*vHead.x)/(mouth.w*mouth.w));if(abs(q.x)<1.2&&abs(q.y)<.68&&vHead.z>1.6){vec4 t=rimAt(q.x/2.5+.5,2.);vec3 at=t.xyz*1.4-.7;a*=1.-smoothstep(.015,-.03,q.y-at.x)*smoothstep(-.015,.03,q.y-at.y)*smoothstep(.2,.8,t.w);}
vec3 p=vRest*vec3(2700.,820.,2700.);float w=smoothstep(1.1,.35,length(fwidth(p))),w2=smoothstep(2.4,.7,length(fwidth(p))),n=mix(mix(.5,bristle(p*.55+3.),w2*.6),bristle(p)*.6+bristle(p*2.3+7.)*.4,w),hairs=smoothstep(.30,.74,n);a*=smoothstep(mix(.05,.35,grown),mix(1.05,.85,grown),vBeard+(n-.5)*.5);
vec3 ht=hairTone*mix(vec3(1.),vec3(.62,.55,.48),fair),c=diffuseColor.rgb;c=mix(c,c*mix(vec3(.74,.69,.67),vec3(.66,.63,.62),deep)+ht*.12,clamp(a*mix(1.5,.3,grown),0.,1.));diffuseColor.rgb=mix(c,ht+c*.10,clamp(a*grown*1.35+hairs*clamp(a*2.1,0.,.85),0.,.95));}
`;
/** The brows (look.heads[key].brows, 0 as they were made to 1): as far as they are darker than the skin they take the colour of the hair, and get finer. */
const BROWS = `if(brows>0.&&vHead.z>1.6){float x=abs(vHead.x),own=max(.01,dot(skinOf*skinBy,vec3(.30,.59,.11))),k=dot(diffuseColor.rgb,vec3(.30,.59,.11))/own,on=smoothstep(.34,.44,vHead.y)*smoothstep(1.04,.88,vHead.y)*smoothstep(.12,.30,x)*smoothstep(2.05,1.8,x)*(1.-lidOn)*smoothstep(.82,.45,k)*brows;
vec3 w=vec3(.30,.59,.11),skin=skinOf*skinBy;float much=max(.004,dot(hairTone,w)),fair=smoothstep(.10,.32,much);vec3 tone=mix(hairTone,skin*much/own,.55*fair);tone*=mix(1.,min(1.,own*.62/much),fair);vec3 to=mix(tone*(.50+.75*k),skin*.82,.30*smoothstep(.25,.6,k)+.12);diffuseColor.rgb=mix(diffuseColor.rgb,to,on*.92);}
`;
const LINED = `if(vKind<.5&&jaw.x>0.&&abs(vHead.x*mouth.y)<1.2&&vHead.z>1.6){float x=vHead.x*mouth.y,o=vHead.y-mouth.x-mouth.z*(vHead.x*vHead.x)/(mouth.w*mouth.w);vec4 t=texture2D(rims,vec2((clamp(x/2.5+.5,0.,1.)*47.+.5)/48.,2.5/3.))*1.4-.7;float was=dot(diffuseColor.rgb,vec3(.30,.59,.11)),to=mix(lit.y,lit.x,step(t.z,o))*.8;diffuseColor.rgb*=mix(1.,clamp(to/max(was,.004),1.,2.6),smoothstep(1.,.65,abs(x))*smoothstep(.09,.03,abs(o-t.z))*smoothstep(.01,.08,jaw.x));}`;
/** The eyes in a laugh: the lower lids come up, and the upper ones down a little. */
const SQUINT = `if(squint>0.&&vKind<.5&&hp.z>2.){vec2 q=vec2((abs(hp.x)-1.)/.62,hp.y);transformed.y+=unit*squint*exp(-q.x*q.x)*(.105*exp(-pow((q.y+.20)/.17,2.))-.040*exp(-pow((q.y-.24)/.13,2.)));}`;
const INSIDE = `if(vKind>.5&&vKind<5.5){float back=smoothstep(3.45,2.65,vHead.z);if(vKind<1.5)diffuseColor.rgb*=mix(vec3(1.),vec3(.80,.52,.50),smoothstep(0.,.6,vKind));else if(vKind<2.5)diffuseColor.rgb=mix(diffuseColor.rgb*vec3(.5,.25,.24),vec3(.022,.006,.005),smoothstep(1.,1.8,vKind));else if(vKind<4.5){vec2 at=vMapUv;float gap=smoothstep(0.,.10,min(at.x,1.-at.x));diffuseColor.rgb=mix(mix(vec3(.74,.67,.57),vec3(.40,.15,.13),smoothstep(.66,.84,at.y)),vec3(.10,.06,.05),back)*mix(vec3(.62,.50,.42),vec3(1.),gap)*(1.-.45*smoothstep(.15,.75,at.y))*(1.-.5*smoothstep(.30,.80,abs(vHead.x)));}else diffuseColor.rgb=mix(vec3(.33,.095,.08),vec3(.05,.014,.012),smoothstep(3.1,1.9,vHead.z));}`;

/** What is this much neck (`low` in fit.js) begins to fade where the head goes over into the body, and does so wholly. What is less of it is face, and stays: with a short neck the underside of the chin comes down to where they meet, and the wall showed through it. */
export const WHOLLY = [".30", ".70"];
/** Its skin and hair. The lids are painted over the open eyes as they shut (`blink`, his left and right); a smile lifts the corners of the mouth and the cheeks. The edge at the neck fades into the skin of the body. */
export const headMaterial = ({ data: { meta, dark, shut, lie, ring, rims, lit, sight, irises, lips, hinge }, map, slopes }, like = null) => {
  const lids = new DataTexture(shut, 64, 88); lids.colorSpace = SRGBColorSpace; lids.minFilter = lids.magFilter = LinearFilter; lids.needsUpdate = true;   // (the skin over each eye when it is shut: tools/scene-maker-heads/lids.py)
  const lay = new DataTexture(lie ?? new Uint8Array([128, 128]), lie ? 64 : 1, lie ? 88 : 1, RGFormat); lay.minFilter = lay.magFilter = LinearFilter; lay.needsUpdate = true;   // (and how that skin is turned)
  const m = new MeshStandardMaterial({ map, normalMap: slopes, roughnessMap: slopes, metalness: 0, roughness: 1, transparent: true }); m.normalScale.set(1, -1).multiplyScalar(meta.slopes ?? 1);   // (Meshy's pictures lie the other way up from three's, flipY: read as they are, up and down change places, and a line shows wherever two pieces of the picture meet)
  const round = new DataTexture(ring, 24, 1); round.colorSpace = SRGBColorSpace; round.minFilter = round.magFilter = LinearFilter; round.wrapS = RepeatWrapping; round.needsUpdate = true;
  const edges = new DataTexture(rims ?? new Uint8Array(4), rims ? 48 : 1, rims ? 3 : 1); edges.minFilter = edges.magFilter = LinearFilter; edges.needsUpdate = true;
  const seen = new DataTexture(sight ?? new Uint8Array(4), sight ? 96 : 1, sight ? 144 : 1); seen.colorSpace = SRGBColorSpace; seen.minFilter = seen.magFilter = LinearFilter; seen.needsUpdate = true;   // (the eyes without their irises, and the irises: tools/scene-maker-heads/sight.py)
  const u = m.userData.u = { sight: { value: seen }, irisL: { value: new Vector3(...(sight ? irises[0] : [1, 0, 0])) }, irisR: { value: new Vector3(...(sight ? irises[1] : [1, 0, 0])) }, look: { value: new Vector3() }, jaw: { value: new Vector4() }, squint: { value: 0 }, hideKind: { value: 0 }, hideB: { value: new Color() }, hideGlow: { value: new Color() }, hideSet: { value: new Vector4(.6, 1, .5, 0) }, ...scalesOff(), hinge: { value: new Vector2(...(hinge ?? [0, 0])) }, ring: { value: round }, neck: { value: new Vector3() }, cut: { value: new Vector2(-9, .01) }, throat: { value: new Vector2(9, 9) }, blink: { value: new Vector2() }, smile: { value: 0 }, unit: { value: .0286 }, lids: { value: lids }, corner: { value: new Vector2(...meta.corner) }, hairTone: { value: new Vector3() }, beard: { value: 0 }, brows: { value: 0 }, nose: { value: dark ? meta.sides ?? 1 : 0 }, lashes: { value: meta.lashes ? 1 : 0 }, cropped: { value: 0 }, lay: { value: lay }, laid: { value: lie ? 1 : 0 }, skinBy: { value: new Vector3(1, 1, 1) }, skinOf: { value: new Color(meta.skin) }, iris: { value: new Vector3(...(meta.iris ?? [1, 0, 0])) }, irisBy: { value: new Vector4() }, rims: { value: edges }, made: { value: new Vector4() }, madeLash: { value: 0 }, madeOn: { value: new Vector4(1, 1, 1, 1) }, lipTone: { value: new Color() }, lidTone: { value: new Color() }, lit: { value: new Vector2(...(lit ?? [1, 1])) }, mouth: { value: new Vector4(meta.at.lips[1], ...(meta.mouth ?? [1, 0, 1])) }, ...like };
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, u);
    s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\n" + THROAT_AT + "varying vec3 vHead,vRest,vFaces;varying float vUp;attribute vec3 hp;varying vec3 vLid;attribute float under,dark,low,beardy;uniform vec2 throat;varying float vUnder,vDark,vSide,vLow,vBeard;uniform float smile,unit,nose,laid;uniform sampler2D lay;uniform vec2 corner;")
      .replace("#include <begin_vertex>", `#include <begin_vertex>
vHead=hp;vRest=position;vFaces=normal;vLow=low;vBeard=beardy;vThroat=max(low*atThroat(vec3(position.x,position.yz-throat)),smoothstep(1.7,1.1,abs(hp.x))*smoothstep(1.3,.8,hp.y)*smoothstep(1.9,2.5,hp.z));vUnder=under;vDark=dark;vSide=nose*(1.-smoothstep(0.,.62,normal.z));vSide*=smoothstep(.85,.6,abs(hp.x))*smoothstep(-1.75,-1.5,hp.y)*smoothstep(-.2,-.6,hp.y)*smoothstep(2.9,3.3,hp.z);vUp=position.y;if(smile>0.&&hp.z>2.){float side=sign(hp.x);vec2 q=vec2(abs(hp.x),hp.y)-corner;transformed+=smile*unit*exp(-dot(q,q)/.095)*vec3(side*.0768,.1257,-.0559);q-=vec2(.373,.990);transformed+=smile*unit*exp(-dot(q,q)/.178)*vec3(side*.014,.0489,.0384);}`);
    // a shut lid is round and smooth, whatever lashes Meshy modelled on the open one (`lashes`): how it is turned comes from the skin round the eye and the round of the eyeball (`lay`; without it, from the round alone), and not from them
    s.vertexShader = s.vertexShader.replace("#include <skinnormal_vertex>", "#include <skinnormal_vertex>\nvAhead=vec3(0.,0.,1.);\n#ifdef USE_SKINNING\nvAhead=(skinMatrix*vec4(vAhead,0.)).xyz;\n#endif\nvAhead=normalMatrix*vAhead;\n{vec3 l=normalize(vec3(sign(hp.x)*(.16+(abs(hp.x)-1.)*.62),(hp.y-.02)*.75+.04,1.));\nif(laid>.5&&hp.z>2.){vec2 at=(vec2(abs(hp.x),hp.y)-vec2(.30,-.52))/vec2(1.56,1.08);if(at==clamp(at,0.,1.)){vec2 q=(texture2D(lay,vec2(at.x,(clamp(at.y*44.,.5,43.5)+(hp.x>0.?0.:44.))/88.)).rg*255.-128.)/80.;l=normalize(vec3(sign(hp.x)*q.x,q.y,1.));}}\n#ifdef USE_SKINNING\nl=(skinMatrix*vec4(l,0.)).xyz;\n#endif\nvLid=normalMatrix*l;}");
    // the neck is drawn as if it stood 4 mm nearer, so that ours below it never comes through where the two are laid on each other
    s.vertexShader = s.vertexShader.replace("#include <project_vertex>", "#include <project_vertex>\n{float k=min(1.,low*2.);vec4 q=projectionMatrix*vec4(mvPosition.xyz*(1.-.004*k/length(mvPosition.xyz)),1.);gl_Position.z=q.z/q.w*gl_Position.w;}");
    s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\n" + THROAT_BY + HIDE_AT + "varying vec3 vHead,vLid,vRest;varying float vUp;varying float vUnder,vDark,vSide,vLow,vBeard;uniform float beard,brows;uniform vec2 cut,blink;uniform sampler2D lids,ring;uniform vec3 neck,hairTone,skinBy,skinOf,iris;uniform vec4 irisBy;uniform float lashes,cropped;uniform sampler2D sight;uniform vec3 irisL,irisR,look;" + MADE + BRISTLY + "\nvec3 dyed(vec3 c){if(skinBy==vec3(1.))return c;vec3 w=vec3(.30,.59,.11);return mix(c,skinOf*dot(c,w)/dot(skinOf,w),.68*(1.-min(1.,dot(skinBy,w))))*skinBy;}")
      .replace("#include <map_fragment>", `#include <map_fragment>
float lidOn=0.,lash=0.,rim=0.,even=0.,gloss=0.;{float e=(abs(vHead.x)-1.)/.526,r=max(0.,1.-e*e),mid=.0195*e,shut=vHead.x>0.?blink.x:blink.y;vec2 at=(vec2(abs(vHead.x),vHead.y)-vec2(.30,-.52))/vec2(1.56,1.08);
vec2 go=irisL.z>0.?vec2(look.x*(vHead.x>0.?1.:-1.)-look.z,look.y):vec2(0.),here=vec2(abs(vHead.x),vHead.y),t=(here-vec2(.42,-.26))/vec2(1.16,.58);
if(dot(go,go)>1e-7&&vHead.z>2.1&&t==clamp(t,0.,1.)){float other=vHead.x>0.?0.:48.;vec3 round=vHead.x>0.?irisL:irisR;vec4 white=texture2D(sight,vec2(t.x,(clamp(t.y*48.,.5,47.5)+other)/144.)),of=vec4(0.);vec2 q=(here-go-round.xy)/(round.z*1.25);
if(max(abs(q.x),abs(q.y))<1.)of=texture2D(sight,vec2((clamp(q.x*24.+24.,.5,47.5)+other)/96.,(96.+clamp(q.y*24.+24.,.5,47.5))/144.));diffuseColor.rgb=mix(diffuseColor.rgb,mix(white.rgb,of.rgb,of.a),white.a*smoothstep(0.,.02,length(go)));}
float open=vHead.z>2.1&&abs(e)<1.?smoothstep(-.012,.012,mid+.182*pow(r,.75)-vHead.y)*smoothstep(-.012,.012,vHead.y-mid+.149*pow(r,.7)):0.,l=dot(diffuseColor.rgb,vec3(.30,.59,.11));
if(irisBy.w>0.){float d=distance(here-go,iris.xy)/iris.z,on=open*smoothstep(1.10,.94,d)*(1.-smoothstep(3.2,5.,l/irisBy.w));diffuseColor.rgb=mix(diffuseColor.rgb,irisBy.rgb*.58*min(2.4,pow(l/irisBy.w,1.25)),on*.94);}
if(shut>.01&&vHead.z>2.1&&at.x>0.&&at.x<1.&&at.y>0.&&at.y<1.){vec4 skin=texture2D(lids,vec2(at.x,(clamp(at.y*44.,.5,43.5)+(vHead.x>0.?0.:44.))/88.));float low=mid-.172*pow(r,.7),edge=mix(mid+.208*pow(r,.75),low,shut),y=vHead.y-edge,crease=mid+.05+.215*pow(r,.6);
lidOn=skin.a*smoothstep(-.0097,.0097,y)*smoothstep(0.,.25,shut);even=lashes*lidOn*smoothstep(0.,.30,1.-e*e*.62-pow((vHead.y-mid)/.47,2.));skin.rgb*=(1.+.10*r*smoothstep(low,mid+.05,vHead.y)*smoothstep(crease,mid+.05,vHead.y))*(1.-.22*smoothstep(.05,0.,abs(vHead.y-crease))*smoothstep(0.,.35,r));skin.rgb*=mix(vec3(1.),mix(vec3(.86,.83,.82),vec3(.92,.90,.89),smoothstep(.02,.30,r)*smoothstep(low+.32,low+.10,vHead.y)),lashes);diffuseColor.rgb=mix(diffuseColor.rgb,skin.rgb,lidOn);
lash=smoothstep(.034+.016*madeLash,.008,abs(y+.006))*smoothstep(1.04,.80,abs(e))*.92*smoothstep(.05,.3,shut);rim=smoothstep(.075,.03,abs(y+.01))*smoothstep(1.12,.95,abs(e))*smoothstep(.6,1.,shut);}
diffuseColor.rgb=mix(dyed(diffuseColor.rgb),diffuseColor.rgb,open*(1.-lidOn));
${BROWS}if(vHead.z>1.6&&(madeLash>0.||made!=vec4(0.)))diffuseColor.rgb=madeUp(diffuseColor.rgb,l,shut,lidOn,gloss);
if(vLow>0.&&scaled==0.){vec3 was=dyed(texture2D(ring,vec2(atan(vHead.x,vHead.z)/6.28319+.5,.5)).rgb);diffuseColor.rgb*=mix(vec3(1.),clamp(neck/was,.5,2.),vLow);}
${PATTERNED(lips ? "1.-step(.5,vKind)*step(vKind,5.5)" : "1.")}${STUBBLE(lips ? "vKind<.5" : "true")}diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.022,.014,.011),lash);
{float fair=smoothstep(.04,.30,dot(hairTone,vec3(.30,.59,.11)));diffuseColor.rgb=mix(diffuseColor.rgb,hairTone*mix(mix(.45,.34,cropped),mix(.74,.86,cropped),fair),vUnder*mix(mix(.72,.93,cropped),.78,fair));}diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.018,.006,.004),smoothstep(.40,.68,vDark)*.97);diffuseColor.a*=max(smoothstep(cut.x,cut.x+cut.y,vUp),1.-smoothstep(${WHOLLY.join()},vLow));if(diffuseColor.a<.004)discard;}`)
      .replace("#include <lights_fragment_begin>", ShaderChunk.lights_fragment_begin.replace(/RE_Direct\( directLight/g, "directLight.color*=pastNeck(directLight.direction);RE_Direct( directLight"))   // (a light behind the head reaches neither the throat nor the front of the face: the one from the window shone on the side of the nose, through the head)
      .replace("#include <lights_fragment_end>", "#include <lights_fragment_end>\nif(scaled>0.)reflectedLight.directSpecular*=mix(1.,.30,smoothstep(0.,.3,texture2D(normalMap,vNormalMapUv).a)*(1.-gloss));{float k=(1.-.92*smoothstep(.10,.42,vDark))*(1.-.85*vSide);reflectedLight.directDiffuse*=k;reflectedLight.directSpecular*=k*(1.-rim);reflectedLight.indirectSpecular*=1.-rim;}")   // (in the nostrils and behind the sides of the nose, where no shadow is fine enough)
      .replace("#include <roughnessmap_fragment>", "float roughnessFactor=mix(roughness*texture2D(roughnessMap,vRoughnessMapUv).b,.66,max(lidOn,lash));roughnessFactor=mix(roughnessFactor,.72,vLow*.85);roughnessFactor*=1.-.18*gloss;if(hideKind>0)roughnessFactor=clamp(roughnessFactor+(.5-hideSet.z)*.62*(1.-max(lash,gloss))+.10*hideP.y,.10,.95);")
      .replace("#include <opaque_fragment>", "if(hideKind>0&&hideSet.w>0.)outgoingLight+=hideGlow*hideSet.w*hideP.x*1.1;\n#include <opaque_fragment>")
      .replace("#include <normal_fragment_maps>", "{vec2 q=(texture2D(normalMap,vNormalMapUv).xy*2.-1.)*(1.-lidOn);normal=normalize(tbn*vec3(q*normalScale,sqrt(max(.04,1.-dot(q,q)))));normal=normalize(mix(normal,normalize(vLid),even));if(scaled>0.){normal=scalesTurn(normal,-vViewPosition,vRest);roughnessFactor=scalesDull(mix(roughnessFactor,.68,(1.-lidOn)*.6),normal);}}");
    if (lips) {   // (a mouth that opens: mouth.js)
      s.vertexShader = s.vertexShader.replace("#include <common>", `#include <common>\n${JAW}varying float vKind;uniform float squint;`).replace("#include <morphtarget_vertex>", `#include <morphtarget_vertex>\nvKind=lips.z*6.375;${BEND}${SQUINT}`).replace("#include <project_vertex>", `#include <project_vertex>\n${HIDE}`);   // (before the bones take it along: after them the jaw went forward and back by the room, not by the head)
      s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nvarying float vKind;uniform vec4 jaw;").replace("#include <map_fragment>", `#include <map_fragment>\n${LINED}`).replace("diffuseColor.a*=max(", `${INSIDE}diffuseColor.a*=max(`).replace("{vec2 q=(texture2D(normalMap,vNormalMapUv).xy*2.-1.)*(1.-lidOn);", "{vec2 q=(texture2D(normalMap,vNormalMapUv).xy*2.-1.)*(1.-lidOn)*(1.-smoothstep(.2,.8,vKind)*step(vKind,5.5));").replace("roughnessFactor*=1.-.18*gloss;", "roughnessFactor*=1.-.18*gloss;if(vKind>.5&&vKind<5.5)roughnessFactor=vKind<1.5?mix(roughnessFactor,.42,.7):vKind<2.5?.9:vKind<4.5?.5:.8;");
    }
  }; m.customProgramCacheKey = () => (lips ? "whole-head-mouth" : "whole-head"); m.addEventListener("dispose", () => { for (const t of [lids, lay, round, edges, seen]) t.dispose(); }); return m;
};

/** This head as a hat meets it (skullOf in wear.js), with the head's joint at `hd`: { pos, ids (its points above the neck), mouth }. A hat comes as far down as on our own faces: to a little over the brows, and to the tops of the ears; on hair of the head's own it sits level, above what is tied up behind. */
export const hatOn = ({ pos, lies, unit, skull }, [, hy, hz], bald = true) => {
  const ids = [], over = lies.eye[1] + 1.6 * unit, top = lies.lobe[1] + (bald ? 1.95 : 2.75) * unit; let front = -9; const many = skull ? skull.many * 3 : pos.length; for (let i = 0; i < many; i += 3) { const y = pos[i + 1] - hy; if (y > .03) ids.push(i / 3); if (Math.abs(y - over) < .15 * unit && Math.abs(pos[i]) < .3 * unit) front = Math.max(front, pos[i + 2] - hz); }
  return { pos, ids, mouth: { forehead: [0, over, front], earL: [lies.lobe[0], top, lies.lobe[2]], earR: [-lies.lobe[0], top, lies.lobe[2]] } };
};

/** An arctangent (of y over x, all the way round) good to a hundred thousandth, in a third of the time: enough to know which of `seat`'s places a point is in, but at the very edge of one. */
const arc = (y, x) => { const a = Math.abs(y), b = Math.abs(x), t = a < b ? a / b : b / (a || 1e-30), q = t * t, v = t * (.99997726 + q * (-.33262347 + q * (.19354346 + q * (-.11643287 + q * (.05265332 - q * .01172120))))), w = a < b ? v : Math.PI / 2 - v, r = x < 0 ? Math.PI - w : w; return y < 0 ? -r : r; };

/** A bald head wears our hair, which was made round our own skull: `seat(figure, fit, head, was)` (`was`: an earlier one, whose `skull` is kept) gives (positions of hair) => moved in place so that every lock stands as far from this skull as it stood from ours,
    and hangs as it hung; and `tint(edge)`: how much of the hair's colour is on the skin of each corner of the head, as the style has it on ours. */
export const seat = (f, fit, { data: H }, was = null) => {
  const ROWS = 60, ROUND = 120, D = f.data, h = D.meta.bones.indexOf("head") * 6, hy = f.joints[h + 1], hz = f.joints[h + 2], ours = [], theirs = [], n = fit.pos.length / 3, own = H.skull?.I ?? H.I; for (const v of D.headV) if (f.pos[v * 3 + 1] > hy - .03) ours.push(v); for (let i = 0; i < (H.skull?.many ?? n); i++) if (fit.pos[i * 3 + 1] > hy - .03) theirs.push(i);
  // the middle of each skull: a little above the eyes, halfway from the forehead to the back of the head
  const mid = (P, ids, eye) => { let a = -9, b = 9; for (const i of ids) if (Math.abs(P[i * 3 + 1] - eye - .045) < .012 && Math.abs(P[i * 3]) < .03) { a = Math.max(a, P[i * 3 + 2]); b = Math.min(b, P[i * 3 + 2]); } return [eye + .03, (a + b) / 2]; }, [y0, z0] = mid(f.pos, ours, hy + f.eyes.left[1]), [y1, z1] = mid(fit.pos, theirs, hy + fit.lies.eye[1]);
  const at = (x, y, z) => { const r = Math.hypot(x, y, z) || 1e-9; return [(Math.asin(y / r) / Math.PI + .5) * (ROWS - 1), (Math.atan2(x, z) / (2 * Math.PI) + 1) % 1 * ROUND, r]; };
  // how far out the skin is, all the way round: filled triangle by triangle, at 21 points of each. The corners first, asked once each. Nothing of a triangle is further out than its furthest corner, so its inside
  // is asked only where that could still tell: not where it lies well within one place, nor where all it can touch is filled further out already. (Round the poles, and across the seam, it is always asked.)
  const round = (P, I, V, cy, cz, down = hy - .06) => {
    const out = new Float32Array(ROWS * ROUND), m = V ? V.length : P.length / 3, R = new Float64Array(m), G = new Float64Array(m), F = new Float64Array(m).fill(-1), left = [];
    for (let t = 0; t < I.length; t += 3) {
      let low = 9; for (let k = 0; k < 3; k++) low = Math.min(low, P[(V ? V[I[t + k]] : I[t + k]) * 3 + 1]); if (low < down) continue; left.push(t);
      for (let k = 0; k < 3; k++) { const i = I[t + k]; if (F[i] >= 0) continue; const v = (V ? V[i] : i) * 3, x = P[v], y = P[v + 1] - cy, z = P[v + 2] - cz, d = F[i] = Math.hypot(x, y, z) || 1e-9, r = R[i] = (Math.asin(y / d) / Math.PI + .5) * (ROWS - 1), g = G[i] = (Math.atan2(x, z) / (2 * Math.PI) + 1) % 1 * ROUND, o = Math.round(r) * ROUND + Math.round(g) % ROUND; if (d > out[o]) out[o] = d; }
    }
    for (const t of left) {
      const i = I[t], j = I[t + 1], e = I[t + 2], r0 = Math.min(R[i], R[j], R[e]), r1 = Math.max(R[i], R[j], R[e]), g0 = Math.min(G[i], G[j], G[e]), g1 = Math.max(G[i], G[j], G[e]); let least = 0;
      if (r0 > 5 && r1 < ROWS - 6 && r1 - r0 < 2 && g1 - g0 < 2) {
        const a = Math.round(r0 - .1), b = Math.round(r1 + .1), c = Math.round(g0 - .01), q = Math.round(g1 + .01); if (a === b && c === q) continue;
        const most = Math.max(F[i], F[j], F[e]) * (1 + 1e-9); least = 9; for (let r = a; r <= b; r++) for (let g = c; g <= q; g++) least = Math.min(least, out[r * ROUND + (g + ROUND) % ROUND]); if (least >= most) continue;
      }
      const p = (V ? V[i] : i) * 3, s = (V ? V[j] : j) * 3, w3 = (V ? V[e] : e) * 3, x0 = P[p], y0_ = P[p + 1] - cy, z0_ = P[p + 2] - cz, x1 = P[s], y1_ = P[s + 1] - cy, z1_ = P[s + 2] - cz, x2 = P[w3], y2 = P[w3 + 1] - cy, z2 = P[w3 + 2] - cz, N = 5;
      for (let a = 0; a <= N; a++) for (let b = 0; b <= N - a; b++) { const u = a / N, w = b / N, q = 1 - u - w, x = x0 * u + x1 * w + x2 * q, y = y0_ * u + y1_ * w + y2 * q, z = z0_ * u + z1_ * w + z2 * q, d = Math.sqrt(x * x + y * y + z * z) || 1e-9; if (d <= least) continue; let r = (arc(y, Math.sqrt(x * x + z * z)) / Math.PI + .5) * (ROWS - 1), g = (arc(x, z) / (2 * Math.PI) + 1) % 1 * ROUND;
        if (Math.abs(r - Math.floor(r) - .5) < .002) r = (Math.asin(y / d) / Math.PI + .5) * (ROWS - 1); if (Math.abs(g - Math.floor(g) - .5) < .002) g = (Math.atan2(x, z) / (2 * Math.PI) + 1) % 1 * ROUND; const o = Math.round(r) * ROUND + Math.round(g) % ROUND; if (d > out[o]) out[o] = d; }
    }
    for (let go = 0; go < 60; go++) { let holes = 0; const was = out.slice(); for (let r = 0; r < ROWS; r++) for (let g = 0; g < ROUND; g++) if (!was[r * ROUND + g]) { let s = 0, m = 0; for (const [a, b] of [[r - 1, g], [r + 1, g], [r, g - 1], [r, g + 1]]) if (a >= 0 && a < ROWS) { const v = was[a * ROUND + (b + ROUND) % ROUND]; if (v) { s += v; m++; } } if (m) out[r * ROUND + g] = s / m; else holes++; } if (!holes) break; } return out; };
  const blur = (A, times) => { let a = A; for (let go = 0; go < times; go++) { const b = new Float32Array(a.length); for (let r = 0; r < ROWS; r++) for (let g = 0; g < ROUND; g++) { let s = 0, w = 0; for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) { const q = r + i; if (q < 0 || q >= ROWS) continue; const k = (2 - Math.abs(i)) * (2 - Math.abs(j)); s += k * a[q * ROUND + (g + j + ROUND) % ROUND]; w += k; } b[r * ROUND + g] = s / w; } a = b; } return a; };
  const read = (A, r, g) => { const a = Math.min(ROWS - 2, Math.floor(r)), b = Math.floor(g) % ROUND, u = r - a, v = g - Math.floor(g), c = (b + 1) % ROUND; return (A[a * ROUND + b] * (1 - v) + A[a * ROUND + c] * v) * (1 - u) + (A[(a + 1) * ROUND + b] * (1 - v) + A[(a + 1) * ROUND + c] * v) * u; };
  const O = blur(round(f.pos, D.headI, D.headV, y0, z0), 1), M = was?.skull ?? blur(round(fit.pos, own, null, y1, z1), 1), far = blur(M.map((v, i) => v - O[i]), 14), near = M.map((v, i) => v - O[i]);
  const back = BACK * Math.PI / 180, C = Math.cos(back), S_ = Math.sin(back);
  // what runs inside our neck, unseen, stays in it: the neck is ours, whoever's head is on it, and only the hair round the skull goes along with the skull
  // (not what is near the nape: the hair over that goes along with the skull, and what stayed behind came out through it, as black patches at her shoulders)
  const neck = D.neckTri && neckOf(f.pos, D.neckTri, hy - .135, hy - .05, 0, fit.z0), inNeck = (x, y, z) => (neck && y < hy - .055 && y > hy - .16 ? (1 - soft(.001, .006, Math.hypot(x, z - fit.z0) - neck(Math.atan2(x, z - fit.z0), y))) * (1 - soft(hy - .075, hy - .055, y)) * soft(-.04, -.02, z - fit.z0) : 0);
  // how much of the hair's colour is on the skin, all the way round our own skull
  let shaded = null; const shade = (edge, from) => {
    if (shaded && shaded.edge === edge && shaded.from === from) return shaded.T;
    const sum = new Float32Array(ROWS * ROUND), all = new Float32Array(ROWS * ROUND), S = D.headScalp, wide = Boolean(edge?.some((v) => v)); D.headV.forEach((v, i) => { if (f.pos[v * 3 + 1] < hy - .03 || D.headPart[i]) return; const [r, g] = at(f.pos[v * 3], f.pos[v * 3 + 1] - y0, f.pos[v * 3 + 2] - z0), e = wide ? soft(from, .62, edge[i] / 255) * soft(0, .06, S[i] / 255) : soft(.75, 1, S[i] / 255); for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) { const q = Math.round(r) + a; if (q < 0 || q >= ROWS) continue; const o = q * ROUND + (Math.round(g) + b + ROUND) % ROUND, w = 1 / (1 + 4 * (a * a + b * b)); sum[o] += e * w; all[o] += w; } });
    for (let go = 0; go < 40; go++) { let holes = 0; const s = sum.slice(), l = all.slice(); for (let r = 0; r < ROWS; r++) for (let g = 0; g < ROUND; g++) if (!l[r * ROUND + g]) { let q = 0, m = 0; for (const [a, b] of [[r - 1, g], [r + 1, g], [r, g - 1], [r, g + 1]]) if (a >= 0 && a < ROWS) { const o = a * ROUND + (b + ROUND) % ROUND; if (l[o]) { q += s[o] / l[o]; m++; } } if (m) { sum[r * ROUND + g] = q / m; all[r * ROUND + g] = 1; } else holes++; } if (!holes) break; }
    const T = blur(sum.map((v, i) => v / (all[i] || 1)), 1); shaded = { edge, from, T }; return T; };
  // Hair cut close to the skin (`close`) has nothing to hang from: it lies on the skin itself, on the skull and down the nape, where the skin is another's (or it stood off it, in the air behind his neck).
  // On the skull that is outward from its middle, and on the neck straight outward at the height it was at. What stands out less than a hand's width across, an ear, is no skin to lie on.
  let skins = null; const flat = (A) => { const go = (a, best) => a.map((_, i) => { const r = Math.floor(i / ROUND) * ROUND, g = i - r; let v = a[i]; for (let q = -5; q < 6; q++) v = best(v, a[r + (g + q + ROUND) % ROUND]); return v; }); return go(go(A, Math.min), Math.max); };
  const lie = (P, i, T) => {
    skins ??= [flat(round(f.pos, D.headI, D.headV, y0, z0, hy - .13)), flat(round(fit.pos, own, null, y1, z1, hy - .13)), neckOf(f.pos, [...Array.from(D.headI, (v) => D.headV[v]), ...(D.neckTri ?? [])], hy - .13, hy + .05, 0, z0, .2), neckOf(fit.pos, own, hy - .13, hy + .05, 0, z1, .2)];
    const x = P[i], y = P[i + 1] - y0, z = P[i + 2] - z0, [r, g, d] = at(x, y, z), b = soft(-.62, -.30, y / d), a = Math.atan2(x, z), wide = Math.hypot(x, z) || 1e-9, out = d - read(skins[0], r, g), side = wide - skins[2](a, P[i + 1]), off = side + (out - side) * b, k = soft(-.014, -.010, off) * (1 - soft(.006, .012, off)); if (k <= 0) return null; const rise = Math.max(off, .0006) - .004 * (1 - soft(.08, .40, read(T, r, g)));   // (a tuft on skin that has none of the hair's colour is out by itself, past the edge of the hair: it goes under)
    const Y = y * C + z * S_, Z = z * C - y * S_, [r1, g1, d1] = at(x, Y, Z), up = (read(skins[1], r1, g1) + rise) / d1, over = (skins[3](a, P[i + 1]) + rise) / wide;
    return [x * (over + (up - over) * b), P[i + 1] + (Y * up + y1 - P[i + 1]) * b, z * over + z1 + (Z * up - z * over) * b, k]; };
  // Ears that stand out further than anybody's (put on by ears.js) have the hair behind them: seen from the side, no lock lies further out than the back of the ear there, and round it that goes over softly. Null where they don't. Hair that hangs over the whole ear (`over`: it lies on the lower half too) stays as it falls, and only the tip comes through it.
  const WILD = .020, CELL = .0015, WIDE = 100, behind = !H.skull ? null : [1, -1].map((s) => {
    const back = new Float32Array(WIDE * WIDE).fill(9), from = H.skull.many, y2 = hy + fit.lies.lobe[1] - .03, z2 = hz + fit.lies.lobe[2] - .09, off = (i) => { const [r, g, d] = at(fit.pos[i * 3], fit.pos[i * 3 + 1] - y1, fit.pos[i * 3 + 2] - z1); return d - read(M, r, g); }; let most = 0;
    for (let t = 0; t < H.I.length; t += 3) { const c = [H.I[t], H.I[t + 1], H.I[t + 2]]; if (c.some((i) => i < from || H.skull.far[i - from] !== 0 || fit.pos[i * 3] * s < 0)) continue; most = Math.max(most, Math.min(...c.map(off))); for (let a = 0; a < 4; a++) for (let b = 0; b < 4 - a; b++) { const w = [a / 3, b / 3, 1 - (a + b) / 3], [x, y, z] = [0, 1, 2].map((k) => w.reduce((sum, v, j) => sum + v * fit.pos[c[j] * 3 + k], 0)), q = Math.round((y - y2) / CELL), e = Math.round((z - z2) / CELL); if (q >= 0 && q < WIDE && e >= 0 && e < WIDE) back[q * WIDE + e] = Math.min(back[q * WIDE + e], x * s); } }
    if (most < WILD) return null; const rows = [], low = new Set(), spot = (q, e) => (q / 3 | 0) * WIDE + (e / 3 | 0); back.forEach((v, i) => { if (v < 9) rows.push(i / WIDE | 0); }); const half = rows[0] + (rows.at(-1) - rows[0]) * .4; back.forEach((v, i) => { if (v < 9 && i / WIDE < half) low.add(spot(i / WIDE | 0, i % WIDE)); }); const skin = back.slice();
    const step = CELL * 1.1; for (const go of [1, -1]) for (let n_ = 0; n_ < WIDE * WIDE; n_++) { const i = go > 0 ? n_ : WIDE * WIDE - 1 - n_, e = i % WIDE; for (const [a, b] of [[0, -go], [-go, 0], [-go, -go], [-go, go]]) { const j = i + a * WIDE + b; if (e + b < 0 || e + b >= WIDE || j < 0 || j >= WIDE * WIDE) continue; back[i] = Math.min(back[i], back[j] + step * (a && b ? 1.414 : 1)); } }
    const spotOf = (y, z) => { const q = Math.round((y - y2) / CELL), e = Math.round((z - z2) / CELL); return q < 0 || e < 0 || q >= WIDE || e >= WIDE ? -1 : q * WIDE + e; };
    return { most: (y, z) => { const i = spotOf(y, z); return i < 0 ? 9 : back[i] - .007; }, over: (P) => { const hit = new Set(); for (let i = 0; i < P.length; i += 3) { if (P[i] * s < 0) continue; const j = spotOf(P[i + 1], P[i + 2]); if (j < 0 || skin[j] === 9 || P[i] * s < skin[j]) continue; const o = spot(j / WIDE | 0, j % WIDE); if (low.has(o)) hit.add(o); } return hit.size > low.size * .25; } };
  });
  const tuck = (P) => { if (!behind) return; behind.forEach((ear, side) => { if (!ear || ear.over(P)) return; const s = side ? -1 : 1; for (let i = 0; i < P.length; i += 3) if (P[i] * s > 0) P[i] = s * Math.min(P[i] * s, ear.most(P[i + 1], P[i + 2])); }); };
  return { skull: M, move: (P, close = null) => { const T = close && shade(close, .34); for (let i = 0; i < P.length; i += 3) { const was = [P[i], P[i + 1], P[i + 2]], stay = inNeck(...was), on = close ? lie(P, i, T) : null, x = P[i], y = P[i + 1] - y0, z = P[i + 2] - z0, [r, g, d] = at(x, y, z), off = d - read(O, r, g), k = soft(.006, .045, off), hang = soft(-.62, -.30, y / d), go = (read(near, r, g) * (1 - k) + read(far, r, g) * k) * hang; P[i] = x + x / d * go; P[i + 1] = y + y / d * go; P[i + 2] = z + z / d * go; const b = soft(-.62, -.30, y / d), Y = P[i + 1], Z = P[i + 2]; P[i + 1] = Y + (Y * C + Z * S_ - Y) * b + y1; P[i + 2] = Z + (Z * C - Y * S_ - Z) * b + z1; if (on) for (let c = 0; c < 3; c++) P[i + c] += (on[c] - P[i + c]) * on[3]; else if (stay) for (let c = 0; c < 3; c++) P[i + c] += (was[c] - P[i + c]) * stay; } tuck(P); },
    // (the hair's colour on the skin under it, and a shade of it that fades out over a centimetre of the skin before the hair)
    tint: (edge, from = .34, stubble = null) => {
      // (`stubble`: where the tufts of a close cut have come to lie on this head. The skin has the hair's colour wherever they are, or those at the temple are dashes on bare skin)
      const skull = flat(M); let under = null; if (stubble) { const on = new Float32Array(ROWS * ROUND); for (let i = 0; i < stubble.length; i += 3) { const [r, g, d] = at(stubble[i], stubble[i + 1] - y1, stubble[i + 2] - z1), o = Math.round(r) * ROUND + Math.round(g) % ROUND; if (stubble[i + 1] > hy - .035 && Math.abs(d - skull[o]) < .008) on[o] = 1; } under = blur(on, 1).map((v) => hold(v * 3.6)); }
      const T = shade(edge, from), soft_ = blur(T, 7), out = new Uint8Array(n); for (let i = 0; i < n; i++) { const y = fit.pos[i * 3 + 1]; if (y < hy - .03) continue; const Y = y - y1, Z = fit.pos[i * 3 + 2] - z1, [r, g] = at(fit.pos[i * 3], Y * C - Z * S_, Z * C + Y * S_), [r1, g1, d] = at(fit.pos[i * 3], Y, Z); out[i] = 255 * hold(Math.max(read(T, r, g), under ? read(under, r1, g1) : 0, from < .3 ? 0 : 2.4 * read(soft_, r, g))) * (1 - soft(.004, .008, d - read(skull, r1, g1))) * soft(hy - .032, hy - .020, y); /* (none on an ear) */ } return out; } };
};
