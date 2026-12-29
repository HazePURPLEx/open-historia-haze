/*! Open Historia — what stands about in a ship that is a model of its own © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The bridge's console, the armoury's bench (its screen: bench.js), the white ball with the computer's mind, the hyperdrive's core, the desk and the cell screen of the medical bay, and the head of the ship's computer (vesper.js). They are the player's own models, CC0,
// made light (docs/integration/space-age/next/aboard.md): public/space-age/aboard/<name>.bin and its pictures. Where each stands is plan.js `things`.
import { BufferAttribute, BufferGeometry, Color, Group, Mesh, MeshStandardMaterial, SRGBColorSpace, TextureLoader } from "three";

const BASE = `${import.meta.env?.BASE_URL || "/"}space-age/aboard/`;
/** One .bin as its points, for whoever draws it: { geometry, parts: [how many corners each part has], low, wide }. */
export const readThing = (buffer) => {
  const long = new DataView(buffer).getUint32(0, true), { points, corners, low, wide, parts } = JSON.parse(new TextDecoder().decode(new Uint8Array(buffer, 4, long))), geometry = new BufferGeometry(); let at = 4 + long;
  const take = (Kind, many) => { const part = new Kind(buffer, at, many); at += part.byteLength; return part; }, places = take(Uint16Array, points * 4), position = new Float32Array(points * 3);
  for (let n = 0; n < points; n += 1) for (let k = 0; k < 3; k += 1) position[n * 3 + k] = low[k] + (places[n * 4 + k] / 65535) * wide;
  geometry.setAttribute("position", new BufferAttribute(position, 3)); geometry.setAttribute("normal", new BufferAttribute(take(Int8Array, points * 4), 4, true)); geometry.setAttribute("uv", new BufferAttribute(take(Uint16Array, points * 2), 2, true)); geometry.setIndex(new BufferAttribute(take(points > 65535 ? Uint32Array : Uint16Array, corners), 1));
  return { geometry, parts };
};
export const loadThing = async (name) => { const answer = await fetch(`${BASE}${name}.bin`); if (!answer.ok) throw new Error(`${name}: ${answer.status}`); return readThing(await answer.arrayBuffer()); };
export const loadPicture = async (name, coloured = false) => { const one = await new TextureLoader().loadAsync(`${BASE}${name}.webp`); one.flipY = false; one.anisotropy = 8; if (coloured) one.colorSpace = SRGBColorSpace; return one; };

// Whatever on it is bright and has a colour gives light of its own, `much` of it.
// (`from`: a glow that is turned into the one light people's ships have, with its shades kept: "violet" or "yellow". The models came with lights of all colours.)
const LIGHT = "vec3(.12,.51,1.)", OTHER = { violet: "max(min(own.r,own.b)-.6*own.g,.5*own.b-own.g)", yellow: "min(own.r,own.g)-own.b" };
const shines = (stuff, much, from = "") => {
  const turned = from ? `{vec3 own=diffuseColor.rgb;float hi=max(own.r,max(own.g,own.b)),lo=min(own.r,min(own.g,own.b));diffuseColor.rgb=mix(own,hi*mix(vec3(1.),${LIGHT},(hi-lo)/max(hi,.001)),smoothstep(.02,.22,(${OTHER[from]})/max(hi,.001)));}` : "";
  stuff.onBeforeCompile = (made) => { made.uniforms.shines = much; made.fragmentShader = `uniform float shines;\n${made.fragmentShader}`.replace("#include <map_fragment>", `#include <map_fragment>\n${turned}`).replace("#include <emissivemap_fragment>", "vec3 its = diffuseColor.rgb; totalEmissiveRadiance += its * smoothstep(.10, .32, max(its.r, max(its.g, its.b)) - min(its.r, min(its.g, its.b))) * shines;"); };
  stuff.customProgramCacheKey = () => `aboard-${from}`; return stuff;
};
const FROM = { console: "yellow", core: "violet", arms: "violet" };
const stuffOf = async (name, more, much) => { const [map, normalMap, rough] = await Promise.all([loadPicture(`${name}-base`, true), ...(BARE.has(name) ? [] : [loadPicture(`${name}-nor`), loadPicture(`${name}-mr`)])]); return shines(new MeshStandardMaterial({ map, normalMap: normalMap || null, roughnessMap: rough || null, metalnessMap: rough || null, roughness: 1, metalness: 0.6, envMapIntensity: 1.2, ...more }), much, FROM[name]); };
const LOOKS = { console: [{}, 2.6], core: [{ metalness: 0.75, envMapIntensity: 1.6 }, 1.5], jump: [{ metalness: 0.55, envMapIntensity: 1.5 }, 1.5], lab: [{ metalness: 0.3 }, 0.15], cell: [{ metalness: 0.2 }, 0.5], wall: [{ metalness: 0.3 }, 1.6], jelly: [{ metalness: 0 }, 0.35], arms: [{ metalness: 0.15, roughness: 0.72, envMapIntensity: 0.9 }, 1.5], aura: [{ metalness: 0.4 }, 0.9] };
// (These came with their colours only.)
const BARE = new Set(["arms"]);
// The core's crystal, its rings and its stones, each turning by itself: how fast, once round in so many seconds.
const TURNS = [0, 26, -40, 34];

/** One of them where it stands. `one`: { what, x, y, z, size, turn }. { group, step(seconds, runs), dispose() }; `runs`: 0 to 1, how hard the hyperdrive works. */
export const createThing = async (one, { calm = false } = {}) => {
  const [{ geometry, parts }, stuff] = await Promise.all([loadThing(one.what), stuffOf(one.what, LOOKS[one.what][0], { value: LOOKS[one.what][1] })]), group = new Group(), held = [geometry, stuff, stuff.map, stuff.normalMap, stuff.roughnessMap], soft = one.what === "jelly", turning = [], much = { value: 2.2 }; let from = 0, bright = null;
  group.position.set(one.x, one.y, one.z); group.scale.setScalar(one.size); group.rotation.y = one.turn;
  for (const [n, many] of parts.entries()) {
    const part = new BufferGeometry(); for (const key of ["position", "normal", "uv"]) part.setAttribute(key, geometry.attributes[key]); part.setIndex(new BufferAttribute(geometry.index.array.subarray(from, from + many), 1)); from += many; held.push(part);
    if (n && !bright) { bright = shines(new MeshStandardMaterial({ map: stuff.map, normalMap: stuff.normalMap, roughness: 0.12, metalness: 0.1, envMapIntensity: 2.4, emissive: new Color("#0b2238") }), much, FROM[one.what]); held.push(bright); }
    const mesh = new Mesh(part, n ? bright : stuff); mesh.castShadow = n < 2; mesh.receiveShadow = !n; group.add(mesh); if (n) turning.push({ mesh, round: TURNS[n], at: 0 });
  }
  from = 0;
  return {
    group,
    step(dt, runs = 0) {
      // (The little one on the console is made of jelly.)
      if (soft && !calm) { from += dt; const a = Math.sin(from * 5.1) * (0.4 + 0.6 * Math.max(0, Math.sin(from * 0.7))); group.rotation.z = 0.05 * a; group.scale.set(one.size * (1 - 0.03 * a), one.size * (1 + 0.04 * a), one.size); }
      much.value = 2.2 + 2.6 * runs; for (const its of turning) { its.at += (dt / its.round) * Math.PI * 2 * (1 + 7 * runs); its.mesh.rotation.y = its.at; }
    },
    dispose() { group.removeFromParent(); for (const its of held) its?.dispose?.(); },
  };
};
