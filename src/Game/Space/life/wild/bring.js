/*! Open Historia — the plants and animals of other worlds, as they are kept in public/space-age/wild © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Each has three files: its shape in three finenesses (and its bones, if it walks), its colours, and its bumps. How they were made: scripts/space-age/life/wild/README.md. Fetched once, when a world needs them.
import { BufferAttribute, BufferGeometry, DataTexture, RepeatWrapping, SRGBColorSpace, TextureLoader, Vector3 } from "three";
import { allDirected } from "../../directions.js";
import { gladeThing } from "./glade.js";
import { reefThing } from "./reef.js";

const BASE = `${import.meta.env?.BASE_URL || "/"}space-age/wild/`, held = new Map();
/** What a .bin holds: { low, high, bones, fine: [geometry, the finest first] }. In a geometry `position` has a fourth number, `much` (how much of it glows). */
export const readThing = (data) => {
  const long = new DataView(data).getUint32(0, true), head = JSON.parse(new TextDecoder().decode(new Uint8Array(data, 4, long)).trim()), from = 4 + long, low = new Vector3(...head.low), size = new Vector3(...head.high).sub(low);
  const fine = head.fine.map(({ points, faces, p, n, u, f, b, s }) => {
    const shape = new BufferGeometry(), tight = new Uint16Array(data, from + p, points * 4), at = new Float32Array(points * 3), much = new Float32Array(points); for (let k = 0; k < points; k += 1) { at[k * 3] = low.x + (tight[k * 4] / 65535) * size.x; at[k * 3 + 1] = low.y + (tight[k * 4 + 1] / 65535) * size.y; at[k * 3 + 2] = low.z + (tight[k * 4 + 2] / 65535) * size.z; much[k] = tight[k * 4 + 3] / 65535; }
    shape.setAttribute("position", new BufferAttribute(at, 3)); shape.setAttribute("much", new BufferAttribute(much, 1)); shape.setAttribute("normal", new BufferAttribute(new Int8Array(data, from + n, points * 4), 4, true)); shape.setAttribute("uv", new BufferAttribute(new Uint16Array(data, from + u, points * 2), 2, true)); shape.setIndex(new BufferAttribute(new Uint16Array(data, from + f, faces * 3), 1));
    allDirected(at, shape.attributes.normal.array, shape.index.array, { wide: 4, full: 127 });
    if (b !== undefined) { shape.setAttribute("skinIndex", new BufferAttribute(new Uint8Array(data, from + b, points * 4), 4)); shape.setAttribute("skinWeight", new BufferAttribute(new Uint8Array(data, from + s, points * 4), 4, true)); }
    return shape;
  });
  return { low, high: new Vector3(...head.high), bones: head.bones || null, fine };
};
const picture = async (file, colour) => { const map = await new TextureLoader().loadAsync(`${BASE}${file}.webp`); map.flipY = false; map.anisotropy = 4; if (colour) map.colorSpace = SRGBColorSpace; return map; };
/** One of them, by its name: readThing's, with `map` (its colours, and in their alpha how much it glows) and `slopes` (its bumps, and in the blue how rough it is). */
export const bringThing = async (name) => {
  const own = reefThing(name) || gladeThing(name); if (own) return own;
  if (!held.has(name)) held.set(name, Promise.all([fetch(`${BASE}${name}.bin`).then((answer) => { if (!answer.ok) throw new Error(`${name}: ${answer.status}`); return answer.arrayBuffer(); }), picture(name, true), picture(`${name}-slopes`, false)]).then(([data, map, slopes]) => ({ name, ...readThing(data), map, slopes })).catch((error) => { held.delete(name); throw error; }));
  return held.get(name);
};
/** Each fir as it looks from two sides, one picture for all of them, for those far off (stuff.js flatStuff). */
export const bringFlat = () => { if (!held.has("flat")) held.set("flat", picture("firs-flat", true).catch((error) => { held.delete("flat"); throw error; })); return held.get("flat"); };

/** The bark all of them share from close by (stuff.js): { value }, plain until its picture has come. */
export const bringBark = () => {
  if (!held.has("bark")) { const plain = new DataTexture(new Uint8Array([128, 128, 128, 255]), 1, 1), bark = { value: plain }; plain.needsUpdate = true; held.set("bark", bark); picture("bark", false).then((map) => { map.wrapS = map.wrapT = RepeatWrapping; map.anisotropy = 8; bark.value = map; }).catch((error) => { held.delete("bark"); console.warn("[wild]", error); }); }
  return held.get("bark");
};
