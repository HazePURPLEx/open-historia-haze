/*! Open Historia — what the finds of an empty planet are made of: photographed stone, steel, paint and bone, with what is hewn into them © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The engine's own surfaces are for a whole world and are seen from afar. What one walks up to and touches has its own: two pictures a planet (scripts/space-age/finds/matter.py). One material draws all finds,
// and look.js `fitted` gives it the world's sun, shade and air.
import { BufferAttribute, DataArrayTexture, LinearFilter, LinearMipmapLinearFilter, MeshStandardMaterial, RepeatWrapping, RGBAFormat, UnsignedByteType } from "three";
import { createNet, OF } from "../net.js";
import { hash, rgb } from "../noise.js";
import { WIDE } from "../skins.js";

/** What there is on each planet, as it lies in its pictures: surfaces with how many metres one picture covers, and what is cut into them. */
export const MATTER = Object.freeze({ desert: { stuffs: { stone: 2.2, paint: 1.6, steel: 1.3, iron: 0.9, bone: 0.7, brass: 0.35 }, cuts: ["pillar0", "pillar1", "pillar2", "rib", "panel", "etch", "label", "runes"] } });
/** What a shot hears them as (arms/surface.js). */
const HIT = { paint: "metal", steel: "metal", iron: "metal", brass: "metal", bone: "bone" }, NONE = -1, LIGHT = -2, GLASS = -3;

/** A net (net.js) that also knows what each of its sheets is made of: `of("stone", { cut: "rib", dust: 0.5 })` before them. `cut` lies once over each sheet, or as `cutAt(u, v, x, y, z)` says. `shift`: so far along its picture, so that no stone is like the one beside it. */
export const createStuff = (planet) => {
  const net = createNet().as("stone"), spans = [], { stuffs, cuts } = MATTER[planet], names = Object.keys(stuffs); let now = { stuff: names[0], cut: null, dust: 1, cutAt: null, shift: 0 }; const wide = WIDE.stone;
  net.of = (stuff, { cut = null, dust = 1, cutAt = null, shift = 0 } = {}) => { now = { stuff, cut, dust, cutAt, shift }; spans.push([net.many, now]); return net; }; const was = net.done;
  net.done = () => {
    const g = was(), index = g.index.array, many = g.attributes.position.count, stuff = g.attributes.stuff.array, laid = g.attributes.laid.array, skin = g.attributes.skin.array, p = g.attributes.position.array, made = new Float32Array(many * 4), on = new Float32Array(many * 4); let span = -1, k = 0;
    for (let n = 0; n < index.length; n += 1) {
      while (k < spans.length && n >= spans[k][0] * 3) { span = k; k += 1; } const v = index[n], it = span < 0 ? now : spans[span][1], own = stuffs[it.stuff], kind = Math.round(stuff[v * 4]), u_ = stuff[v * 4 + 1], v_ = stuff[v * 4 + 2];
      made.set([kind === OF.light || kind === OF.lamp ? LIGHT : kind === OF.glass ? GLASS : names.indexOf(it.stuff), it.cut ? cuts.indexOf(it.cut) : NONE, it.dust, 0], v * 4);
      let a = laid[v * 4] * Math.abs(laid[v * 4 + 2]) * wide, b = laid[v * 4 + 1] * laid[v * 4 + 3] * wide; if (laid[v * 4 + 2] < 0) a = laid[v * 4] * Math.max(1, Math.round((Math.abs(laid[v * 4 + 2]) * wide) / own)) * own; if (skin[v * 2] < 0) a = b = 0;
      const [c, d] = it.cutAt ? it.cutAt(u_, v_, p[v * 3], p[v * 3 + 1], p[v * 3 + 2]) : [u_, v_]; on.set([a / own + it.shift, b / own + it.shift * 1.7, c, d], v * 4);
    }
    g.userData.stuffs = names.map((name) => HIT[name] || "stone"); g.setAttribute("made", new BufferAttribute(made, 4)); g.setAttribute("on", new BufferAttribute(on, 4)); return g;
  }; return net;
};
/** Each stone of a wall is another one: a hue for block(), a little lighter or darker by its number. */
export const stoneBy = (n, hex = "#8f8175", k = 0.28) => { const own = rgb(hex).map((v) => v * (1 - k / 2 + k * hash(n, 3, 91)) * 1.15); return () => own; };

const array = (data, size, deep) => { const t = new DataArrayTexture(data, size, size, deep); t.format = RGBAFormat; t.type = UnsignedByteType; t.wrapS = t.wrapT = RepeatWrapping; t.magFilter = LinearFilter; t.minFilter = LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 8; t.needsUpdate = true; return t; };
/** What a picture's squares hold, put together: for each [square, which of its colours] a number of each point. */
const read = async (url, deep, wide, packs) => {
  const response = typeof url === "string" ? await fetch(url) : null; if (response && !response.ok) throw new Error(`${url}: ${response.status}`); const picture = await createImageBitmap(response ? await response.blob() : url), size = picture.width / wide, c = new OffscreenCanvas(picture.width, size).getContext("2d", { willReadFrequently: true }), outs = packs.map(() => new Uint8Array(size * size * 4 * deep));
  for (let n = 0; n < deep; n += 1) {
    c.drawImage(picture, 0, -n * size); const from = c.getImageData(0, 0, size * wide, size).data;
    packs.forEach((pack, q) => { const out = outs[q], [[a, a_], [b, b_], [d, d_], [e, e_]] = pack; for (let y = 0, o = n * size * size * 4; y < size; y += 1) { const line = y * size * wide * 4; for (let x = 0; x < size; x += 1, o += 4) { const i = line + x * 4; out[o] = from[i + a * size * 4 + a_]; out[o + 1] = from[i + b * size * 4 + b_]; out[o + 2] = from[i + d * size * 4 + d_]; out[o + 3] = from[i + e * size * 4 + e_]; } } });
    await new Promise((go) => { setTimeout(go, 0); });
  }
  picture.close(); return outs.map((out) => array(out, size, deep));
};
const fromBase = (planet, part) => `${(import.meta.env?.BASE_URL || "/").replace(/\/*$/, "/")}space-age/finds/${planet}${part}.webp`;
/** The pictures of a planet, ready: { dispose }. `urls`: where they lie, or the pictures themselves (a Blob each). */
export const loadMatter = async (planet, urls = [fromBase(planet, ""), fromBase(planet, "-cuts")]) => {
  const { stuffs, cuts } = MATTER[planet], [[hue, lean], [cut]] = await Promise.all([read(urls[0], Object.keys(stuffs).length, 3, [[[0, 0], [0, 1], [0, 2], [2, 0]], [[1, 0], [1, 1], [1, 2], [2, 1]]]), read(urls[1], cuts.length, 2, [[[0, 0], [0, 1], [1, 0], [0, 2]]])]);
  return { planet, metals: Array.from({ length: 8 }, (_, n) => ({ brass: 0.85, steel: 0.4, iron: 0.35, paint: 0.7 })[Object.keys(stuffs)[n]] ?? 0), hue, lean, cut, dispose() { for (const one of [hue, lean, cut]) one.dispose(); } };
};
/** `glow`: { value }: how bright what shines in it is; `dust`: the colour of the ground, [r, g, b]. To be handed to look.js `fitted` before it is first drawn. */
export const matterLook = (matter, { glow = { value: 1 }, dust = [0.4, 0.2, 0.1] } = {}) => {
  const m = new MeshStandardMaterial({ side: 2, roughness: 1, metalness: 1 }); m.userData.glow = glow;
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, { stHue: { value: matter.hue }, stLean: { value: matter.lean }, stCut: { value: matter.cut }, stMetal: { value: matter.metals }, stGlow: glow, stDust: { value: dust } });
    s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nattribute vec3 dye;attribute vec4 made,on;varying vec3 stDye,stUp;varying vec4 stOn;flat varying vec3 stMade;varying float stFoot;")
      .replace("#include <begin_vertex>", "#include <begin_vertex>\nstDye=dye*dye;stOn=on;stMade=made.xyz;stUp=mat3(modelMatrix)*normal;stFoot=position.y;");
    s.fragmentShader = s.fragmentShader.replace("#include <common>", `#include <common>
precision highp sampler2DArray;uniform sampler2DArray stHue,stLean,stCut;uniform float stMetal[8],stGlow;uniform vec3 stDust;varying vec3 stDye,stUp;varying vec4 stOn;flat varying vec3 stMade;varying float stFoot;
vec3 stBend(vec3 n,vec2 on,vec2 by){vec3 px=dFdx(-vViewPosition),py=dFdy(-vViewPosition);vec2 ux=dFdx(on),uy=dFdy(on);vec3 a=cross(py,n),b=cross(n,px),T=a*ux.x+b*uy.x,B=a*ux.y+b*uy.y;float m=max(dot(T,T),dot(B,B));return m>0.?n+(T*by.x+B*by.y)/sqrt(m):n;}`)
      .replace("#include <map_fragment>", `vec4 hue_=vec4(stDye,1.),lean_=vec4(.5,.5,.8,1.),cut_=vec4(.5,.5,0.,1.);float metal_=0.,dusty_=0.;bool light_=stMade.x<-1.5&&stMade.x>-2.5,glass_=stMade.x<-2.5;
if(stMade.x>-.5){/* (A picture begins above, a wall below.) */vec3 at_=vec3(stOn.x,-stOn.y,floor(stMade.x+.5));hue_=texture(stHue,at_);lean_=texture(stLean,at_);float wide_=texture(stHue,vec3(stOn.yx*.137+.31,at_.z)).g;if(at_.z==1.){/* (Paint is scratched in places, not everywhere alike.) */float bare_=smoothstep(.40,.60,texture(stHue,vec3(stOn.xy*.17+stOn.yx*.03+.6,3.)).g+.25*(texture(stHue,vec3(stOn.yx*.61,3.)).g-.35));hue_=mix(vec4(vec3(.70+.14*(wide_-.6)),1.),hue_,bare_);hue_.rgb=mix(vec3(dot(hue_.rgb,vec3(.33))),hue_.rgb,hue_.a*.6+.25);}metal_=stMetal[int(at_.z)]*(at_.z==1.?1.-hue_.a:1.);hue_.rgb*=hue_.rgb;vec3 tint_=stDye*2.4;diffuseColor.rgb=hue_.rgb*mix(vec3(1.),tint_,at_.z==1.?smoothstep(.3,.7,hue_.a):hue_.a)*(.72+.56*wide_);
if(stMade.y>-.5){cut_=texture(stCut,vec3(stOn.z,-stOn.w,floor(stMade.y+.5)));diffuseColor.rgb*=mix(.30,1.,cut_.a);/* (Letters are painted on, they don't shine.) */if(stMade.y>5.5&&stMade.y<6.5){diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.62),cut_.b*hue_.a);cut_.b=0.;}}
// (The ground's dust lies on what looks up, in the hollows first, and against its foot.)
float up_=normalize(stUp).y*(gl_FrontFacing?1.:-1.),low_=smoothstep(1.3,-.1,stFoot);dusty_=clamp(smoothstep(.45,.95,up_+.55*(.6-lean_.a)+.5*(wide_-.5))*.95+low_*.75*smoothstep(1.1,.35,lean_.a*.7+wide_*.6)+(1.-cut_.a)*.45,0.,.92)*stMade.z;diffuseColor.rgb=mix(diffuseColor.rgb,stDust*(1.05+.7*hue_.g),dusty_);diffuseColor.rgb*=mix(.45,1.,lean_.a);metal_*=1.-dusty_;}else if(glass_)diffuseColor.rgb=vec3(.02,.03,.035);else diffuseColor.rgb=vec3(.02);`)
      .replace("#include <roughnessmap_fragment>", "float roughnessFactor=glass_?.08:light_?1.:clamp(mix(lean_.b,.96,dusty_),.16,1.);").replace("#include <metalnessmap_fragment>", "float metalnessFactor=metal_;")
      .replace("#include <normal_fragment_maps>", `if(stMade.x>-.5){vec2 by_=(lean_.rg-.5)*-2.*(1.-.55*dusty_)*(stMade.x<.5&&stMade.y>-.5?.5:1.);normal=stBend(normal,stOn.xy,by_*1.15);if(stMade.y>-.5)normal=stBend(normalize(normal),stOn.zw,(cut_.rg-.5)*-4.);normal=normalize(normal);}`)
      .replace("#include <emissivemap_fragment>", "if(light_)totalEmissiveRadiance=stDye*stGlow*2.2;else if(stMade.x>-.5)totalEmissiveRadiance=vec3(1.5,.72,.20)*cut_.b*cut_.b*stGlow;");
  };
  m.customProgramCacheKey = () => "finds-matter"; return m;
};
