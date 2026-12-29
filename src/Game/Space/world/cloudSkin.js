/*! Open Historia — a giant's clouds as the graphics card has them © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// For the map (zoom/sky.js) and for his ship (fly/planet.js). `skin`: what loadGiant gives (worldMaps.js), or { w, h, data (rgb) }.
import * as THREE from "three";

const inUse = new Map();
const smooth = (map, anisotropy) => { map.wrapS = THREE.RepeatWrapping; map.magFilter = THREE.LinearFilter; map.minFilter = THREE.LinearMipmapLinearFilter; map.generateMipmaps = true; map.anisotropy = anisotropy; map.needsUpdate = true; return map; };
const fourOf = ({ w, h, data, whole = false }) => { if (whole) return new Uint8Array(data.buffer, data.byteOffset, data.length); const four = new Uint8Array(w * h * 4); for (let n = 0; n < w * h; n += 1) { four[n * 4] = data[n * 3]; four[n * 4 + 1] = data[n * 3 + 1]; four[n * 4 + 2] = data[n * 3 + 2]; four[n * 4 + 3] = 255; } return four; };
/** Its picture, and what lets it go. The whirls that many giants wear are on the card once, for as long as one of them is there. */
export const cloudTexture = (skin, anisotropy = 4) => {
  if (!skin.belts) { const map = smooth(new THREE.DataTexture(fourOf(skin), skin.w, skin.h, THREE.RGBAFormat), anisotropy); return { map, gone: () => map.dispose() }; }
  const one = inUse.get(skin.data) || { map: smooth(new THREE.DataTexture(skin.data, skin.w, skin.h, THREE.RGFormat), anisotropy), users: 0 }; inUse.set(skin.data, one); one.users += 1; let mine = true;
  return { map: one.map, gone: () => { if (!mine) return; mine = false; one.users -= 1; if (!one.users) { inUse.delete(skin.data); one.map.dispose(); } } };
};
const NONE = { edges: Array(8).fill(0), paces: Array(9).fill(0), starts: Array(9).fill(0), eyes: Array.from({ length: 8 }, () => [0, 0, 1, 1]), turns: Array(8).fill(0), mirror: 1 }, DARK = { bolt: [0, 0, 0], fine: 1, heart: null, veils: 0 };
/** The numbers of windsGl.js WINDS, and `windy`: 1 where its clouds move. `wear` puts another skin's in; `gone` lets its bands go. */
export const windNumbers = (skin = null) => {
  let own = null; const uniforms = Object.fromEntries(["windy", "edges", "paces", "starts", "eyes", "turns", "mirror", "dyed", "belts", "bolt", "fine", "heart", "veils"].map((name) => [name, { value: null }]));
  const gone = () => { own?.dispose(); own = null; uniforms.belts.value = null; };
  const wear = (next) => {
    gone(); const { winds, belts, dyed = 0, sparks } = next || {}, { bolt, fine, heart, veils } = sparks || DARK, [lng, lat] = (heart || [0, 0]).map((v) => (v * Math.PI) / 180); for (const [name, value] of Object.entries(winds || NONE)) uniforms[name].value = name === "eyes" ? value.map((eye) => new THREE.Vector4(...eye)) : value; uniforms.windy.value = winds ? 1 : 0; uniforms.dyed.value = dyed;
    uniforms.bolt.value = new THREE.Vector3(...bolt); uniforms.fine.value = fine; uniforms.veils.value = veils; uniforms.heart.value = new THREE.Vector4(Math.cos(lat) * Math.cos(lng), Math.cos(lat) * Math.sin(lng), Math.sin(lat), heart ? 1 : 0);
    if (belts) { own = smooth(new THREE.DataTexture(belts.data, 1, belts.rows, THREE.RGBAFormat), 1); own.wrapT = THREE.ClampToEdgeWrapping; uniforms.belts.value = own; }
  };
  wear(skin); return { uniforms, wear, gone };
};
