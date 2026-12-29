/*! Open Historia — photographed ground and real broken stones, for the ground near somebody © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Four grounds and four stones, all CC0 (scripts/space-age/ground/ makes them light and names who took them). They hold no colour, only how the ground leans, how light it is and how high:
// the colours stay each world's own (groundLook.js). Until they have come, and where they can't, the ground is even and the stones are the plain ones of outdoors.js.
import { BufferAttribute, BufferGeometry, DataArrayTexture, LinearFilter, LinearMipmapLinearFilter, RepeatWrapping, RGBAFormat } from "three";

const BASE = `${import.meta.env?.BASE_URL || "/"}space-age/ground/`, GROUNDS = ["sand", "crust", "gravel", "rock"], WIDE = 1024;
const layered = (data, wide) => { const t = new DataArrayTexture(data, wide, wide, GROUNDS.length); t.format = RGBAFormat; t.wrapS = t.wrapT = RepeatWrapping; t.magFilter = LinearFilter; t.minFilter = LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 16; t.needsUpdate = true; return t; };
/** For a material: the four grounds, one behind the other. Red and green how it leans (0.5 is level, 4 the whole way), blue how light (0.4 is as light as the rest of it), alpha how high. */
export const scans = { value: layered(new Uint8Array(16).map((_, n) => (n % 4 === 2 ? 102 : 128)), 1) };
const bytes = async (name) => { const answer = await fetch(BASE + name); if (!answer.ok) throw new Error(`${name}: ${answer.status}`); return answer; };
// (A picture is four grey ones, set out two by two: a picture with colours would blur them.)
const readGround = async (name, data, from) => {
  const one = await createImageBitmap(await (await bytes(`${name}.webp`)).blob(), { colorSpaceConversion: "none", premultiplyAlpha: "none" }), canvas = document.createElement("canvas"); canvas.width = canvas.height = WIDE * 2; const pen = canvas.getContext("2d", { willReadFrequently: true }); pen.drawImage(one, 0, 0); one.close();
  for (let part = 0; part < 4; part += 1) { const got = pen.getImageData((part % 2) * WIDE, (part >> 1) * WIDE, WIDE, WIDE).data; for (let n = part, o = 0; o < got.length; n += 4, o += 4) data[from + n] = got[o]; await new Promise((go) => { setTimeout(go); }); }
};
/** The stones' file: [{ whole, plain }], each a shape about 1 wide to either side, its foot under 0; `edge` is how far a point stands out. */
export const readStones = (buffer) => {
  const long = new DataView(buffer).getUint32(0, true), { parts } = JSON.parse(new TextDecoder().decode(new Uint8Array(buffer, 4, long))); let at = 4 + long;
  const shapes = parts.map(([points, corners]) => {
    const take = (Kind, many) => { const part = new Kind(buffer, at, many); at += part.byteLength; return part; }, places = take(Int16Array, points * 4), ways = take(Int8Array, points * 4), net = take(Uint16Array, corners), position = new Float32Array(points * 3), normal = new Float32Array(points * 3), edge = new Float32Array(points); at += (4 - (at % 4)) % 4;
    for (let n = 0; n < points; n += 1) { for (let k = 0; k < 3; k += 1) { position[n * 3 + k] = (places[n * 4 + k] / 32767) * 2; normal[n * 3 + k] = ways[n * 4 + k] / 127; } edge[n] = ways[n * 4 + 3] / 127; }
    const shape = new BufferGeometry(); shape.setAttribute("position", new BufferAttribute(position, 3)); shape.setAttribute("normal", new BufferAttribute(normal, 3)); shape.setAttribute("edge", new BufferAttribute(edge, 1)); shape.setIndex(new BufferAttribute(net, 1)); return shape;
  });
  return Array.from({ length: shapes.length / 2 }, (_, n) => ({ whole: shapes[n * 2], plain: shapes[n * 2 + 1] }));
};
let coming = null;
/** Fetches them once; whoever asks again gets the same. Gives the stones (readStones), or null where they can't be had. */
export const loadScans = () => {
  if (typeof createImageBitmap !== "function" || typeof document === "undefined") return Promise.resolve(null);
  coming ||= (async () => {
    const data = new Uint8Array(WIDE * WIDE * 4 * GROUNDS.length), stones = bytes("stones.bin").then((answer) => answer.arrayBuffer()).then(readStones); stones.catch(() => {});
    for (const [n, name] of GROUNDS.entries()) await readGround(name, data, WIDE * WIDE * 4 * n);
    scans.value.dispose(); scans.value = layered(data, WIDE); return await stones;
  })().catch((error) => { console.warn("[ground] its pictures could not be fetched", error); coming = null; return null; });
  return coming;
};
