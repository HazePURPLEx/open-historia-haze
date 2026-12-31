/*! Open Historia — the ships of a navy, as they come out of their files © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// A fleet's ships aren't made of plates (fly/battle/models.js, public/space-age/ships.bin) where there is a found one for them: their shape and their paint come out of public/space-age/fleet-ships, made by
// scripts/space-age/ship-looks/fleet.py. Of each: `<key>.bin`, `<key>-colour.webp`, `<key>-make.webp` (red: what shines, green: how rough, blue: how much of a metal) and `<key>-face.webp` (red and green: which way
// it faces there, blue: how shut in it is). The map (pictures.js) and a battle (fly/battle/models.js) draw the same ones. Whoever can't have them draws the ship it drew before.
import * as THREE from "three";

// Which ship of a navy is which.
export const NAVY = Object.freeze({ flagship: "navy-flagship", cruiser: "navy-cruiser", scout: "navy-escort", fighter: "navy-fighter", freighter: "hauler-freighter", ark: "hauler-ark", builder: "hauler-builder" });
// The pirates' ships by the names they have in a battle (battleKinds.js `look`): built over the same outline, so whoever has the file draws that and nothing else about them changes (scripts/space-age/ship-looks/pirates.py).
export const PIRATES = Object.freeze({ raider: "pirate-raider", gunboat: "pirate-gunboat", warship: "pirate-warship", flagship: "pirate-flagship" });
// Those that travel about the peoples' homes (fly/traffic/peoples.js), made by scripts/space-age/traffic/ships.
export const TRAVELLERS = Object.freeze(["liss-ray", "liss-pearl", "liss-watch", "liss-ferry", "liss-carrier", "liss-great", "liss-quay", "hurn-great", "hurn-hauler", "hurn-hall", "hurn-spark", "hurn-warden", "hurn-quay", "kessari-great", "kessari-trader", "kessari-tug", "kessari-stall", "kessari-caravan", "kessari-watch", "kessari-quay", "ordin-great", "ordin-bar", "ordin-cell", "ordin-unit", "ordin-rule", "ordin-quay", "ouranth-thought", "ouranth-great", "ouranth-pilgrim", "ouranth-warder", "thrum-great", "thrum-drone", "thrum-mule", "thrum-hunter", "thrum-hive", "naiun-great", "naiun-lantern", "naiun-whale", "naiun-squid", "naiun-orca", "naiun-whale", "naiun-squid", "naiun-lantern", "naiun-reef", "green-great", "green-samara", "green-gourd", "green-pod", "green-beetle", "green-tree", "velune-great", "velune-moth", "velune-barge", "velune-lamp", "velune-guard", "velune-barge", "velune-lamp", "velune-moth", "velune-candle"]);
// Those of them that are joined out of found ones, and have pictures as they do (scripts/space-age/traffic/ships/found.py).
const JOINED = Object.freeze(["hurn-warden", "hurn-hauler", "hurn-hall", "hurn-spark", "hurn-quay", "ouranth-pilgrim", "ouranth-warder", "ouranth-thought", "hurn-great", "ouranth-great", "ordin-quay", "thrum-hive", "naiun-reef", "velune-candle", "naiun-great", "naiun-orca", "naiun-whale", "naiun-squid", "naiun-lantern", "velune-great", "velune-guard", "velune-barge", "velune-lamp", "velune-moth", "thrum-great", "thrum-hunter", "thrum-drone", "thrum-mule", "ordin-great", "ordin-rule", "ordin-bar", "ordin-cell", "ordin-unit"]);
// Those that were built plate by plate, and have no pictures.
const BUILT = Object.freeze([...TRAVELLERS.filter((key) => !JOINED.includes(key)), ...Object.values(PIRATES), "navy-cruiser", "navy-flagship", "navy-fighter", "navy-escort", "sovereign", "shadow", "saucer", "drone", "hauler-freighter", "hauler-ark", "hauler-builder"]);
const FOLDER = `${import.meta.env?.BASE_URL || "/"}space-age/fleet-ships/`, had = new Map(), going = new Map();

// { long, engines: [{ at, r, tint }], bare (its engines have their own mouths), lamps: [{ at, tint }], glow, shines (the colour its windows and lanterns have from far off), lights: [{ at, r, tint }] (what shines out into the dark round it: fly/traffic draws it), smooth (grown or poured as one: no plates are drawn on it), forged (every plate of it is there in its shape, so none are drawn on it, but dirt and scratches are), shut (its `tone` says how open it lies there), silk (how far from its middle its wings begin that let the sun through, for whoever has such), parts: { near, far } } out of the .bin. A part: { places, normals, own (1: its decks are lit, 5: it wears its side's colour), uv (past 1: no picture there, but), tone, rough, corners }. One that was built plate by plate (`built`, build.py there) has no pictures: a part has `stuff` instead (how much of a metal, its own light, how open it lies there, how much of its own lamps falls on it).
export const readFleetShip = (buffer) => {
  const view = new DataView(buffer), head = view.getUint32(0, true), told = JSON.parse(new TextDecoder().decode(new Uint8Array(buffer, 4, head))), start = 4 + head, parts = {};
  for (const [name, one] of Object.entries(told.parts)) {
    const { points } = one, at = start + one.at, part = { points, places: new Float32Array(points * 3), normals: new Float32Array(points * 3), own: new Float32Array(points), uv: new Float32Array(points * 2), tone: new Float32Array(points * 3), rough: new Float32Array(points), stuff: told.built && new Float32Array(points * 4) };
    for (let n = 0, from = at; n < points; n += 1, from += 18) {
      for (let k = 0; k < 3; k += 1) { part.places[n * 3 + k] = (view.getInt16(from + k * 2, true) / 32767) * told.big; part.normals[n * 3 + k] = view.getInt8(from + 6 + k) / 127; part.tone[n * 3 + k] = (view.getUint8(from + 14 + k) / 255) ** 2.2; }
      part.own[n] = view.getUint8(from + 9);
      if (told.built) { for (let k = 0; k < 3; k += 1) part.tone[n * 3 + k] = (view.getUint8(from + 10 + k) / 255) ** 2.2; part.rough[n] = view.getUint8(from + 13) / 255; for (let k = 0; k < 4; k += 1) part.stuff[n * 4 + k] = view.getUint8(from + 14 + k) / 255; continue; }
      const u = view.getUint16(from + 10, true), pictured = u < 65535; part.uv[n * 2] = pictured ? u / 65000 : 9; part.uv[n * 2 + 1] = pictured ? 1 - view.getUint16(from + 12, true) / 65000 : 9; part.rough[n] = view.getUint8(from + 17) / 255;
    }
    part.corners = new Uint32Array(buffer.slice(at + points * 18, at + points * 18 + one.corners * 4)); parts[name] = part;
  }
  return { ...told, parts };
};

const fetched = async (name) => { const answer = await fetch(`${FOLDER}${name}`); if (!answer.ok) throw new Error(`${name}: ${answer.status}`); return answer; };
const picture = async (name) => createImageBitmap(await (await fetched(name)).blob(), { colorSpaceConversion: "none", premultiplyAlpha: "none" });
const fetchOne = (key) => { if (!going.has(key)) going.set(key, Promise.all([fetched(`${key}.bin`).then((one) => one.arrayBuffer()), ...(BUILT.includes(key) ? [] : ["colour", "make", "face"].map((name) => picture(`${key}-${name}.webp`)))]).then(([buffer, colour, make, face]) => { had.set(key, { ...readFleetShip(buffer), pictures: { colour, make, face } }); }).catch((error) => { going.delete(key); console.warn("[fleet ship]", key, error); })); return going.get(key); };
/** Fetches them. Never fails: a ship that couldn't be had isn't there (fleetShip gives undefined). */
export const fleetShipsReady = async (keys) => { await Promise.all([...new Set(keys)].map(fetchOne)); };
export const fleetShip = (key) => had.get(key);

const texture = (image, look = THREE.NoColorSpace) => { const one = new THREE.Texture(image); one.flipY = false; one.colorSpace = look; one.generateMipmaps = true; one.minFilter = THREE.LinearMipmapLinearFilter; one.anisotropy = 8; one.needsUpdate = true; return one; };
/** Its pictures for one renderer: { uniforms, dispose }. */
export const fleetPaint = ({ pictures, glow, built, shut }) => { if (built) return { uniforms: {}, dispose: () => {} }; const maps = [texture(pictures.colour, THREE.SRGBColorSpace), texture(pictures.make), texture(pictures.face)]; return { uniforms: { colourMap: { value: maps[0] }, makeMap: { value: maps[1] }, faceMap: { value: maps[2] }, glowing: { value: glow }, shut_: { value: shut ? 1 : 0 } }, dispose: () => { for (const one of maps) one.dispose(); } }; };
/** How its hull is laid out in plates, by where on the ship a point is. */
export const PLATES = `float speck(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
// Its hull is laid out in fields, each cut into plates of its own size. x: how light a plate is, y: how deep its seam is here, z: whether it is one of bare metal.
vec3 plates(vec3 o, vec3 m) {
  vec3 a = abs(m); vec2 q = (a.y > a.x && a.y > a.z ? o.xz : a.x > a.z ? o.yz : o.xy).yx, field = vec2(4.6, 2.3); q.x += 1.7 * floor(q.y / field.y); vec2 id = floor(q / field), in_ = q - id * field; float kind = speck(id + 3.);
  vec2 cut_ = kind < .22 ? vec2(1.) : kind < .45 ? vec2(3., 1.) : kind < .65 ? vec2(2.) : kind < .82 ? vec2(1., 3.) : vec2(6., 3.), size = field / cut_, one = floor(in_ / size), at = in_ - one * size, e = min(at, size - at), e2 = min(in_, field - in_); float w = max(fwidth(q.x), fwidth(q.y)), tone = speck(id * 7. + one + 5.), thin = min(1., .035 / w), wide = min(1., .075 / w);
  float seam_ = max(.62 * thin * (1. - smoothstep(.012, .02 + w, min(e.x, e.y))), wide * (1. - smoothstep(.03, .04 + w, min(e2.x, e2.y))));
  if (tone > .72 && size.x > 1.) { vec2 r = abs(at - size * .5) - size * .5 + .22; seam_ = max(seam_, .5 * thin * (1. - smoothstep(.01, .02 + w, abs(max(r.x, r.y))))); }
  return vec3((1. + (speck(id + 11.) - .5) * .34) * (1. + (tone - .5) * .34), seam_, step(.93, speck(id * 3. + one + 9.)));
}
float plating(vec3 o, vec3 m) { vec3 k = plates(o, m); return k.x * (1. - .6 * k.y) * mix(.62, 1., smoothstep(-.7, .5, m.y)); }
// Its blocks with crisp edges: what is only softly round becomes faces that meet at an edge. (Not from far away, where they would only flicker.)
vec3 crisp(vec3 o, vec3 m) { vec3 n = normalize(m), r = floor(n * 1.8 + .5); float far = fwidth(o.x) + fwidth(o.y) + fwidth(o.z); return normalize(mix(n, normalize(r), .8 * (1. - smoothstep(.25, .8, far)))); }
vec3 windows(vec3 o, vec3 m) { vec2 q = (abs(m.x) > abs(m.z) ? o.zy : o.xy) * vec2(7.4, 4.), id = floor(q), k = fract(q) - .5; float far = max(fwidth(q.x), fwidth(q.y)), on = step(.42, speck(id + 3.)) * step(.35, speck(floor(vec2(id.x / 9., id.y)) + 7.)) * step(.4, speck(vec2(id.y, 5.))), seen = smoothstep(.34, .2, abs(k.x)) * smoothstep(.3, .16, abs(k.y)); return mix(vec3(1., .74, .44), vec3(.8, .9, 1.), step(.86, speck(id + 9.))) * on * mix(seen, .22, smoothstep(.45, 1.3, far)) * (.5 + speck(id + 1.)); }`;
/** What a shader needs to look at them: `pictured(uv, at, way, c, rough, metal, face, light)` lays them over what it has, where there is a picture (`at`: where the point is, in any lengths). `plating`: how light each of its plates is, and `windows`: its lit ones, by where on the ship a point is. */
export const PICTURED = `uniform sampler2D colourMap, makeMap, faceMap; uniform float glowing, shut_;
vec3 facing(vec2 uv, vec2 to, vec3 at, vec3 way) { vec2 s = to * 2. - 1.; vec3 a = dFdx(at), b = dFdy(at); vec2 u = dFdx(uv), v = dFdy(uv); vec3 x = cross(b, way), y = cross(way, a), t = x * u.x + y * v.x, d = x * u.y + y * v.y; float big = max(dot(t, t), dot(d, d)); if (big < 1e-20) return way; big = inversesqrt(big); return normalize(t * big * s.x - d * big * s.y + way * sqrt(max(.04, 1. - dot(s, s)))); }
void pictured(vec2 uv, vec3 at, vec3 way, inout vec3 c, inout float rough, inout float metal, out vec3 face, inout vec3 light) { vec3 a = texture2D(colourMap, uv).rgb, b = texture2D(makeMap, uv).rgb, f = texture2D(faceMap, uv).rgb; face = way; if (uv.x > 1.5) return; c = a * mix(.45, 1., f.b); rough = clamp(b.g, .16, 1.); metal = b.b; face = facing(uv, f.rg, at, way); light += a * b.r * glowing * 3.; }
${PLATES}`;
