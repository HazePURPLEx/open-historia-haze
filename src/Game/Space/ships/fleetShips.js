/*! Open Historia — the ships of a navy, as they come out of their files © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// A fleet's ships aren't made of plates (fly/battle/models.js, public/space-age/ships.bin) where there is a found one for them: their shape and their paint come out of public/space-age/fleet-ships, made by
// scripts/space-age/ship-looks/fleet.py. Of each: `<key>.bin`, `<key>-colour.webp`, `<key>-make.webp` (red: what shines, green: how rough, blue: how much of a metal) and `<key>-face.webp` (red and green: which way
// it faces there, blue: how shut in it is). The map (pictures.js) and a battle (fly/battle/models.js) draw the same ones. Whoever can't have them draws the ship it drew before.
import * as THREE from "three";

// Which ship of a navy is which.
export const NAVY = Object.freeze({ flagship: "navy-flagship", cruiser: "navy-cruiser", scout: "navy-escort", fighter: "navy-fighter" });
const FOLDER = `${import.meta.env?.BASE_URL || "/"}space-age/fleet-ships/`, had = new Map(), going = new Map();

// { long, engines: [{ at, r, tint }], lamps: [{ at, tint }], glow, parts: { near, far } } out of the .bin. A part: { places, normals, own (1: its decks are lit, 5: it wears its side's colour), uv (past 1: no picture there, but), tone, rough, corners }.
export const readFleetShip = (buffer) => {
  const view = new DataView(buffer), head = view.getUint32(0, true), told = JSON.parse(new TextDecoder().decode(new Uint8Array(buffer, 4, head))), start = 4 + head, parts = {};
  for (const [name, one] of Object.entries(told.parts)) {
    const { points } = one, at = start + one.at, part = { points, places: new Float32Array(points * 3), normals: new Float32Array(points * 3), own: new Float32Array(points), uv: new Float32Array(points * 2), tone: new Float32Array(points * 3), rough: new Float32Array(points) };
    for (let n = 0, from = at; n < points; n += 1, from += 18) {
      for (let k = 0; k < 3; k += 1) { part.places[n * 3 + k] = (view.getInt16(from + k * 2, true) / 32767) * told.big; part.normals[n * 3 + k] = view.getInt8(from + 6 + k) / 127; part.tone[n * 3 + k] = (view.getUint8(from + 14 + k) / 255) ** 2.2; }
      const u = view.getUint16(from + 10, true), pictured = u < 65535; part.own[n] = view.getUint8(from + 9); part.uv[n * 2] = pictured ? u / 65000 : 9; part.uv[n * 2 + 1] = pictured ? 1 - view.getUint16(from + 12, true) / 65000 : 9; part.rough[n] = view.getUint8(from + 17) / 255;
    }
    part.corners = new Uint32Array(buffer.slice(at + points * 18, at + points * 18 + one.corners * 4)); parts[name] = part;
  }
  return { ...told, parts };
};

const fetched = async (name) => { const answer = await fetch(`${FOLDER}${name}`); if (!answer.ok) throw new Error(`${name}: ${answer.status}`); return answer; };
const picture = async (name) => createImageBitmap(await (await fetched(name)).blob(), { colorSpaceConversion: "none", premultiplyAlpha: "none" });
const fetchOne = (key) => { if (!going.has(key)) going.set(key, Promise.all([fetched(`${key}.bin`).then((one) => one.arrayBuffer()), picture(`${key}-colour.webp`), picture(`${key}-make.webp`), picture(`${key}-face.webp`)]).then(([buffer, colour, make, face]) => { had.set(key, { ...readFleetShip(buffer), pictures: { colour, make, face } }); }).catch((error) => { going.delete(key); console.warn("[fleet ship]", key, error); })); return going.get(key); };
/** Fetches them. Never fails: a ship that couldn't be had isn't there (fleetShip gives undefined). */
export const fleetShipsReady = async (keys) => { await Promise.all([...new Set(keys)].map(fetchOne)); };
export const fleetShip = (key) => had.get(key);

const texture = (image, look = THREE.NoColorSpace) => { const one = new THREE.Texture(image); one.flipY = false; one.colorSpace = look; one.generateMipmaps = true; one.minFilter = THREE.LinearMipmapLinearFilter; one.anisotropy = 8; one.needsUpdate = true; return one; };
/** Its pictures for one renderer: { uniforms, dispose }. */
export const fleetPaint = ({ pictures, glow }) => { const maps = [texture(pictures.colour, THREE.SRGBColorSpace), texture(pictures.make), texture(pictures.face)]; return { uniforms: { colourMap: { value: maps[0] }, makeMap: { value: maps[1] }, faceMap: { value: maps[2] }, glowing: { value: glow } }, dispose: () => { for (const one of maps) one.dispose(); } }; };
/** What a shader needs to look at them: `pictured(uv, at, way, c, rough, metal, face, light)` lays them over what it has, where there is a picture (`at`: where the point is, in any lengths). `plating`: how light each of its plates is, and `windows`: its lit ones, by where on the ship a point is. */
export const PICTURED = `uniform sampler2D colourMap, makeMap, faceMap; uniform float glowing;
vec3 facing(vec2 uv, vec2 to, vec3 at, vec3 way) { vec2 s = to * 2. - 1.; vec3 a = dFdx(at), b = dFdy(at); vec2 u = dFdx(uv), v = dFdy(uv); vec3 x = cross(b, way), y = cross(way, a), t = x * u.x + y * v.x, d = x * u.y + y * v.y; float big = max(dot(t, t), dot(d, d)); if (big < 1e-20) return way; big = inversesqrt(big); return normalize(t * big * s.x - d * big * s.y + way * sqrt(max(.04, 1. - dot(s, s)))); }
void pictured(vec2 uv, vec3 at, vec3 way, inout vec3 c, inout float rough, inout float metal, out vec3 face, inout vec3 light) { vec3 a = texture2D(colourMap, uv).rgb, b = texture2D(makeMap, uv).rgb, f = texture2D(faceMap, uv).rgb; face = way; if (uv.x > 1.5) return; c = a * mix(.45, 1., f.b); rough = clamp(b.g, .16, 1.); metal = b.b; face = facing(uv, f.rg, at, way); light += a * b.r * glowing * 3.; }
float speck(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float plating(vec3 o, vec3 m) { vec3 a = abs(m); vec2 q = a.y > a.x && a.y > a.z ? o.xz : a.x > a.z ? o.zy : o.xy; vec2 big = floor(q * vec2(.9, .55) + .37 * floor(q.y * .55)), small = floor(q * vec2(2.3, 1.7)); return (1. + (speck(big + 11.) - .5) * .5) * (1. + (speck(small + 5.) - .5) * .22) * mix(.62, 1., smoothstep(-.7, .5, m.y)); }
vec3 windows(vec3 o, vec3 m) { vec2 q = (abs(m.x) > abs(m.z) ? o.zy : o.xy) * vec2(7.4, 4.), id = floor(q), k = fract(q) - .5; float far = max(fwidth(q.x), fwidth(q.y)), on = step(.42, speck(id + 3.)) * step(.35, speck(floor(vec2(id.x / 9., id.y)) + 7.)) * step(.4, speck(vec2(id.y, 5.))), seen = smoothstep(.34, .2, abs(k.x)) * smoothstep(.3, .16, abs(k.y)); return mix(vec3(1., .74, .44), vec3(.8, .9, 1.), step(.86, speck(id + 9.))) * on * mix(seen, .22, smoothstep(.45, 1.3, far)) * (.5 + speck(id + 1.)); }`;
