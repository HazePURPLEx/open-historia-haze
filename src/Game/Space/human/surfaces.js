/*! Open Historia — the worn surfaces that what people build is made of © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Seven scans (scripts/space-age/human/surfaces.mjs), one upon the other in two pictures that all of walk/stuff.js shares: streets, stations and the rooms of ships. They are fetched once, by the first who asks; until they
// are there `worn` is 0 and everything is drawn as it was without them. SURFACES (GLSL) has `worked(where, which)`: it sets `skin` (1 is the middle of its colour), `lies` (which way it leans) and `dull` (how rough).
import { DataArrayTexture, LinearFilter, LinearMipmapLinearFilter, RepeatWrapping } from "three";

/** Which is which, in the order they lie upon each other, and how many metres one of them covers. */
export const LAYERS = Object.freeze({ layers: [0, 2], render: [1, 2], plate: [2, 2.5], stones: [3, 1.8], slab: [4, 2], cast: [5, 2.7], turf: [6, 1.6] });
const FROM = `${import.meta.env?.BASE_URL || "/"}space-age/human/`, WIDE = 1024, NAMES = Object.keys(LAYERS);
const pile = (data, side) => { const map = new DataArrayTexture(data, side, side, NAMES.length); map.wrapS = map.wrapT = RepeatWrapping; map.magFilter = LinearFilter; map.minFilter = LinearMipmapLinearFilter; map.generateMipmaps = true; map.anisotropy = 8; map.needsUpdate = true; return map; };
const still = () => new Uint8Array(NAMES.length * 4).fill(128);
/** What every material made of them hangs on: the same three for all. */
export const surfaces = { skins: { value: pile(still(), 1) }, leans: { value: pile(still(), 1) }, worn: { value: 0 } };

let coming = null;
const pixelsOf = async (what) => {
  const all = new Uint8Array(WIDE * WIDE * 4 * NAMES.length), side = document.createElement("canvas"); side.width = side.height = WIDE; const flat = side.getContext("2d", { willReadFrequently: true, colorSpace: "srgb" }), pictures = await Promise.all(NAMES.map(async (name) => { const answer = await fetch(`${FROM}${name}-${what}.webp`); if (!answer.ok) throw new Error(`The surfaces: ${answer.status}`); return createImageBitmap(await answer.blob(), { colorSpaceConversion: "none", premultiplyAlpha: "none" }); }));
  pictures.forEach((one, n) => { flat.drawImage(one, 0, 0); one.close(); all.set(flat.getImageData(0, 0, WIDE, WIDE).data, n * WIDE * WIDE * 4); }); return all;
};
/** Fetches them, once. Whoever wants them there from its first picture waits for this; without them all is drawn plainer, so it never fails. */
export const surfacesReady = () => {
  if (typeof document === "undefined") return Promise.resolve(false);
  coming ??= Promise.all([pixelsOf("colour"), pixelsOf("lie")]).then(([skins, leans]) => { const old = [surfaces.skins.value, surfaces.leans.value]; surfaces.skins.value = pile(skins, WIDE); surfaces.leans.value = pile(leans, WIDE); surfaces.worn.value = 1; for (const one of old) one.dispose(); return true; }).catch((error) => { console.warn("The surfaces didn't come", error); coming = null; return false; });
  return coming;
};

export const SURFACES = `uniform sampler2DArray skins,leans;uniform float worn;vec3 skin=vec3(1.);vec2 lies=vec2(0.);float dull=.5;
void worked(vec2 p,float which,float wide){vec3 at=vec3(p.x,-p.y,0.)/wide;at.z=which;skin=texture(skins,at).rgb;skin*=skin*4.;vec3 l=texture(leans,at).rgb;lies=-(l.rg*2.-1.);dull=l.b;}
`;
