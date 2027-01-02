/*! Open Historia — ships he found, as they come out of their files © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The Orionis, the Raptor and the Kestrel aren't made of plates here (ships.js): their shape, their paint with its wear, their glass and whoever sits behind it come out of files in
// public/space-age/found-ships, made by scripts/space-age/ship-looks/bake.py. Of each: `<key>.bin`, `<key>-colour.webp`, `<key>-make.webp` (red: what shines, green: how rough, blue: how much of a
// metal) and `<key>-face.webp` (red and green: which way it faces there, blue: how shut in it is). `foundReady(keys)` fetches them, and whoever has waited for that has the whole ship at once;
// one made before then fills up as soon as they are there. One that was built anew plate by plate (`built`, scripts/space-age/ship-looks/build.py) is a .bin alone, without a picture to it.
import * as THREE from "three";
import { LOOPED, NOISE } from "../works/real/kit.js";
import { allDirected } from "../directions.js";

export const FOUND = Object.freeze(["orionis", "raptor", "kestrel", "anvil", "splinter", "bastion"]), BUILT = Object.freeze(["orionis", "raptor", "kestrel", "anvil", "splinter", "bastion"]);
// What a design of his own can be made of: four hulls with their guns and engines, and the two other kinds of engines (scripts/space-age/ship-looks/drives.py).
const DESIGNED = Object.freeze(["kestrel", "anvil", "splinter", "bastion", "drives"]);
const FOLDER = `${import.meta.env?.BASE_URL || "/"}space-age/found-ships/`, had = new Map(), going = new Map();

// { long, engines: [{ at, r, long }], muzzles, glow, parts: { hull, glass, rest } } out of the .bin, each part a shape. `hull` and `glass` lie on the pictures (`uv`); `rest`, and all of one that was built, has its own colour (`tone`) and what it is like (`stuff`: rough, metal, light, and of one that was built how open it lies there; `lamp`: how much of its own lamps falls on it).
export const readFound = (buffer) => {
  const view = new DataView(buffer), head = view.getUint32(0, true), told = JSON.parse(new TextDecoder().decode(new Uint8Array(buffer, 4, head))), start = 4 + head, parts = {};
  for (const [name, one] of Object.entries(told.parts)) {
    const at = start + one.at, places = new Float32Array(one.points * 3), normals = new Float32Array(one.points * 3), shape = new THREE.BufferGeometry(), pictured = name !== "rest" && !told.built, much = told.built ? 4 : 3, uv = pictured && new Float32Array(one.points * 2), tone = !pictured && new Float32Array(one.points * 3), stuff = !pictured && new Float32Array(one.points * much), lamp = told.built && new Float32Array(one.points), whose = told.built && new Uint8Array(one.points);
    for (let n = 0, from = at; n < one.points; n += 1, from += 18) {
      for (let k = 0; k < 3; k += 1) { places[n * 3 + k] = (view.getInt16(from + k * 2, true) / 32767) * told.big; normals[n * 3 + k] = view.getInt8(from + 6 + k) / 127; if (!pictured) { tone[n * 3 + k] = (view.getUint8(from + 10 + k) / 255) ** 2.2; stuff[n * much + k] = view.getUint8(from + 13 + k) / 255; } }
      if (told.built) { stuff[n * 4 + 3] = view.getUint8(from + 16) / 255; lamp[n] = view.getUint8(from + 17) / 255; whose[n] = view.getUint8(from + 9); }
      if (pictured) { uv[n * 2] = view.getUint16(from + 10, true) / 65535; uv[n * 2 + 1] = 1 - view.getUint16(from + 12, true) / 65535; }
    }
    shape.setAttribute("position", new THREE.BufferAttribute(places, 3)); shape.setAttribute("normal", new THREE.BufferAttribute(normals, 3)); if (pictured) shape.setAttribute("uv", new THREE.BufferAttribute(uv, 2)); else { shape.setAttribute("tone", new THREE.BufferAttribute(tone, 3)); shape.setAttribute("stuff", new THREE.BufferAttribute(stuff, much)); } if (lamp) shape.setAttribute("lamp", new THREE.BufferAttribute(lamp, 1));
    const corners = at + one.points * 18; shape.setIndex(new THREE.BufferAttribute(new Uint32Array(buffer.slice(corners, corners + one.corners * 4)), 1)); allDirected(places, normals, shape.index.array); if (whose) shape.userData.whose = whose; parts[name] = shape;
  }
  return { ...told, parts };
};

const fetched = async (name) => { const answer = await fetch(`${FOLDER}${name}`); if (!answer.ok) throw new Error(`${name}: ${answer.status}`); return answer; };
const picture = async (name) => createImageBitmap(await (await fetched(name)).blob(), { colorSpaceConversion: "none", premultiplyAlpha: "none" });
const fetchOne = (key) => { if (!going.has(key)) going.set(key, Promise.all([fetched(`${key}.bin`).then((one) => one.arrayBuffer()), ...(BUILT.includes(key) || DESIGNED.includes(key) ? [] : ["colour", "make", "face"].map((name) => picture(`${key}-${name}.webp`)))]).then(([buffer, colour, make, face]) => { const one = { ...readFound(buffer), pictures: { colour, make, face } }; had.set(key, one); return one; }).catch((error) => { going.delete(key); throw error; })); return going.get(key); };
/** `keys`: of ships, or of a design of his own ("design", or a key that begins so), which brings every hull it could have. */
export const foundReady = async (keys) => { await Promise.all([...new Set(keys.flatMap((key) => (String(key).startsWith("design") ? DESIGNED : FOUND.includes(key) ? [key] : [])))].map(fetchOne)); };

// Which way it faces, by its picture: that is a turn of the face it lies on, found from how the picture runs over the screen. (`w`: where a point is in the world, from the ship's middle: near enough to 0 to be sharp.)
const FACING = `vec3 facing(vec2 at, vec3 way) { vec2 s = at * 2. - 1.; vec3 a = dFdx(w_), b = dFdy(w_); vec2 u = dFdx(uv_), v = dFdy(uv_); vec3 x = cross(b, way), y = cross(way, a), t = x * u.x + y * v.x, d = x * u.y + y * v.y; float big = max(dot(t, t), dot(d, d)); if (big < 1e-20) return way; big = inversesqrt(big); return normalize(t * big * s.x - d * big * s.y + way * sqrt(max(.04, 1. - dot(s, s)))); }`;
// What the world below sends up, seen in the metal; and the light of its own, by its colour.
const SHINES = "{ float g_ = 1. - rough; own += c * vec3(.05, .065, .09) + mix(vec3(.04), c, metal_) * vec3(.10, .13, .18) + mix(vec3(.05), c + .03, metal_) * below * 2.4 * g_ * g_ * smoothstep(-.25, .6, dot(reflect(-v, f), earth)) * (.25 + .75 * day_()); }";
const HULL = `vec3 c_ = texture2D(colour, uv_).rgb, k_ = texture2D(make, uv_).rgb, s_ = texture2D(face, uv_).rgb; c = c_ * mix(.55, 1., s_.b); rough = clamp(k_.g, .16, 1.); float metal_ = k_.b; f = facing(s_.rg, f); own += mix(vec3(.02, .24, 1.), vec3(.42, .8, 1.), smoothstep(.25, .85, c_.b)) * k_.r * glow_; ${SHINES}`;
const REST = `c = tone_; rough = clamp(stuff_.x, .16, 1.); float metal_ = stuff_.y; own += tone_ * stuff_.z * 2.2; ${SHINES}`;
// One that was built: its edges and gaps are its own shape. Only what is finer than those is made here, and it stays fine however near one comes: hair scratches, dust where it is shut in, soot towards its engines, streaks the wind of its flying leaves; and the shine changes over every plate.
// `around`: what lies round the ship as its metal shows it, the dark, the world below and the bright rim of its air, sharper the smoother the metal is.
export const AROUND = `float lines_(vec3 q) { float w = max(fwidth(q.x), max(fwidth(q.y), fwidth(q.z))), a = wave(q); return smoothstep(.80, .90, a) * (1. - smoothstep(.35, 1., w)); }
vec3 around(vec3 r, float g) { float t = dot(r, earth), w = .015 + g * .6, day = day_(), rim = (t - .06) / (.03 + w); vec3 land = below * (2.1 + 2.6 * (1. - g) * (cloudy(r * 5. + 3., 4) - .42)); return mix(vec3(.010, .014, .026), land * day, smoothstep(.05 - w, .07 + w, t)) + vec3(.26, .58, 1.) * exp(-rim * rim) * day * .9 / (1. + g * 5.) + tint * pow(max(0., dot(r, sun)), 6. + 90. * (1. - g)) * (1. - g) * .7 * shade_; }`;
// What the years leave on a hull that is flown and looked after (`lived_`: how much of it; the pirates' have their own, battle/models.js): its paint is faded, dust and oil are drawn out along it by its flying, and at the rims of its plates and where it flies ahead the paint has chipped down to the metal. `gone`: where it has.
export const LIVED = `vec3 lived(vec3 o, float open_, float pale_, float metal_, float size_, float run_, float much, vec3 c, out float gone) {
  vec3 m_ = normalize(cross(dFdx(o), dFdy(o)) + 1e-12); float where_ = cloudy(o * vec3(3.6, 4.2, 2.1) + 17., 4), ahead_ = smoothstep(.12, .7, -m_.z), rim_ = smoothstep(.97, .60, open_), stain_ = smoothstep(.30, .78, where_), drawn_ = smoothstep(.42, .80, wave(vec3(o.x * 58., o.y * 58., o.z * 2.1) + 5.)) * smoothstep(.30, .62, where_);
  float line_ = .83 - .09 * smoothstep(.40, .70, where_) - .11 * ahead_ - .20 * rim_ + .05 * (1. - pale_); gone = smoothstep(line_, line_ + .015 + size_ * 14., cloudy(o * vec3(74., 86., 47.) + 3., 4)) * much * smoothstep(.002, .02, dot(c, vec3(.33)));
  c = mix(c, vec3(dot(c, vec3(.30, .55, .15))) * vec3(1.02, 1., .95), (.10 + .22 * where_) * much); c *= 1. - much * (.35 + .65 * pale_) * min(vec3(.72), .26 * stain_ * vec3(.88, 1., 1.14) + .22 * drawn_ + .14 * ahead_ + .16 * rim_ + max(0., run_) * .9);
  return mix(c, mix(vec3(.17, .168, .165), vec3(.075, .073, .072), max(1. - pale_, smoothstep(.4, .6, wave(o * 11.)))), gone * .85 * (1. - metal_ * .6)); }`;
export const PLATED = `float open_ = stuff_.w, metal_ = stuff_.y, size_ = length(fwidth(o)), near_ = 1. - smoothstep(.0004, .004, size_), pale_ = smoothstep(.25, .6, dot(tone_, vec3(.33))) * (1. - metal_); c = tone_;
  vec3 warp_ = vec3(wave(o * 5.), wave(o * 5. + 9.), wave(o * 5. + 21.)) - .5; f = normalize(f + warp_ * .05 * (1. - pale_ * .6));
  float film_ = cloudy(o * vec3(7., 7., 3.), 4) - .5, run_ = cloudy(o * vec3(60., 60., 2.4), 3) - .5, hair_ = near_ > 0. ? max(lines_(vec3(dot(o, vec3(.83, .2, .52)) * 26., dot(o, vec3(-.52, .3, .8)) * 900., o.y * 40.)), lines_(vec3(dot(o, vec3(.3, .1, .95)) * 20., dot(o, vec3(.94, .3, -.3)) * 1100., o.y * 30. + 7.))) : 0., wide_ = lines_(vec3(dot(o, vec3(.55, .1, .83)) * 9., dot(o, vec3(.83, .2, -.55)) * 760., 4.));
  float soot_ = smoothstep(soot.x, soot.y, o.z) * smoothstep(-.25, .3, film_ + run_ * .8 + .12), grime_ = smoothstep(.85, .3, open_);
  c *= 1. + film_ * .2 + run_ * .2; c = mix(c, c * vec3(.46, .43, .41), max(soot_ * .75, grime_ * .55) * (.35 + .65 * pale_)); c = mix(c, c * mix(1.9, .62, pale_), (hair_ * .55 + wide_ * .3) * .5);
  float gone_ = 0.; if (lived_ > 0.) c = lived(o, open_, pale_, metal_, size_, run_, lived_, c, gone_);
  c *= mix(.5, 1., open_); rough = clamp(stuff_.x + film_ * .40 + run_ * .30 + soot_ * .35 + grime_ * .2 + hair_ * .3 + wide_ * .2 - gone_ * .12, .07, 1.); shade *= smoothstep(.04, .4, open_) * smoothstep(.0, .16, dot(f, sun)); shade_ = shade;
  own += tone_ * tone_ * stuff_.z * 5. + (c * 1.4 + .012 + .16 * metal_) * vec3(.10, .48, 1.) * lamp_ * 2.6;
  { vec3 r_ = reflect(-v, f); float edge_ = pow(1. - max(0., dot(f, v)), 5.); own += c * vec3(.055, .07, .10) * open_ + (mix(vec3(.05), .22 + c * .8, metal_) + (1. - metal_ * .4) * edge_ * (1. - rough) * .7) * around(r_, rough) * mix(.25, 1., open_); }`;
const PANE = `c = tone_; shade_ = shade; float metal_ = .2, thin_ = pow(1. - max(0., dot(f, v)), 4.), line_ = 0.; rough = .1; own += around(reflect(-v, f), .08) * (.10 + .9 * thin_);`;
const GLASS = `vec3 c_ = texture2D(colour, uv_).rgb; float line_ = smoothstep(.1, .3, min(c_.r, c_.g)) * .9, thin_ = pow(1. - max(0., dot(f, v)), 4.); c = c_ * line_; rough = mix(.1, .4, line_); float metal_ = .2; own += below * (.12 + .9 * thin_) * smoothstep(-.6, .7, dot(reflect(-v, f), earth)) * (.25 + .75 * day_());`;

/** One that is here already, or nothing. */
export const foundNow = (key) => had.get(key);
// Of one that was built: whose each corner is (`whose`: 1 his first colour, 2 his second, and 4 more of its guns, 8 more of its engines, 12 more of a piece that turns by itself, as a blade of the Splinter, 16 more of what only the whole ship has, as the turrets on the Bastion). `paints`: { main, second } of a design of his own, which keeps the light and shade its plates have among each other; `guns`, `drive`: whether it has those it was built with. `only`: that piece of it alone (1 its guns, 2 its engines, 3 one that turns), for another hull, `size` as large and moved by `move`, and what lies on either side `apart` further out. `tint`: the colour of the light in its engines. `dead`: it drifts without power.
const kept = (piece, { paints = null, guns = true, drive = true, only = 0 }) => (only ? piece === only : piece !== 3 && (piece !== 4 || !paints) && (piece !== 1 || guns) && (piece !== 2 || drive)), set = (at, { size = 1, move, apart = 0 }) => (move ? [at[0] * size + Math.sign(Math.round(at[0] * 50)) * apart + move[0], at[1] * size + move[1], at[2] * size + move[2]] : at);
const bright = (list, n) => 0.21 * list[n * 3] + 0.72 * list[n * 3 + 1] + 0.07 * list[n * 3 + 2];
export const foundShape = (one, name, { paints = null, guns = true, drive = true, only = 0, size = 1, move = null, apart = 0, tint = null, dead = false } = {}) => {
  const shape = one.parts[name].clone(), { whose } = one.parts[name].userData; if (!whose) return shape;
  if (!guns || !drive || only || whose.some((v) => v > 11)) { const from = shape.index.array, left = []; for (let n = 0; n < from.length; n += 3) if (kept(whose[from[n]] >> 2, { paints, guns, drive, only })) left.push(from[n], from[n + 1], from[n + 2]); shape.setIndex(new THREE.BufferAttribute(new Uint32Array(left), 1)); }
  if (move) { const { array } = shape.attributes.position; for (let n = 0; n < array.length; n += 3) array.set(set([array[n], array[n + 1], array[n + 2]], { size, move, apart }), n); }
  // (White in the middle and of that colour at the rim, as it was built in blue.)
  if (tint) { const { tone, stuff } = shape.attributes; for (let n = 0; n < stuff.count; n += 1) if (stuff.getZ(n) > 0.2 && whose[n] >> 2 && (whose[n] >> 2 === 2 || only)) { const much = Math.max(tone.getX(n), tone.getY(n), tone.getZ(n)), white = Math.min(1, tone.getX(n) / much / 0.62); tone.setXYZ(n, ...tint.map((v) => much * (white + (1 - white) * v ** 1.6))); } }
  // (One that has lost its power: no light of its own, and its paint is burnt.)
  if (dead) { const { tone, stuff, lamp } = shape.attributes; for (let n = 0; n < stuff.count; n += 1) { stuff.setZ(n, 0); lamp.setX(n, 0); tone.setXYZ(n, tone.getX(n) * 0.5, tone.getY(n) * 0.47, tone.getZ(n) * 0.45); } }
  if (paints) {
    const tone = shape.attributes.tone.array, sums = [0, 0, 0], many = [0, 0, 0]; for (let n = 0; n < whose.length; n += 1) { sums[whose[n] & 3] += bright(tone, n); many[whose[n] & 3] += 1; }
    // (The thin orange lines are a darker shade of his second colour.)
    for (let n = 0; n < whose.length; n += 1) { const role = whose[n] & 3; if (!role) continue; const line = role === 2 && tone[n * 3] > tone[n * 3 + 2], much = role === 1 ? Math.min(1.3, Math.max(0.6, bright(tone, n) / (sums[1] / many[1]))) : line ? 0.45 : 1; (role === 1 ? paints.main : paints.second).forEach((v, k) => { tone[n * 3 + k] = v * much; }); }
  }
  return shape;
};

const texture = (image, own, look = THREE.NoColorSpace) => { const one = new THREE.Texture(image); one.flipY = false; one.colorSpace = look; one.generateMipmaps = true; one.minFilter = THREE.LinearMipmapLinearFilter; one.anisotropy = 8; one.wrapS = one.wrapT = THREE.RepeatWrapping; one.needsUpdate = true; own.push(one); return one; };
// Standing on the ground it is in the light of the place (land/ship.js), in three's own material, which keeps what shines and how shut in it is elsewhere than we do.
const standing = (name, maps, glow) => {
  if (name === "glass") return new THREE.MeshStandardMaterial({ color: "#0b1a24", roughness: 0.12, metalness: 0.3, transparent: true, opacity: 0.55 });
  const m = name === "hull" ? new THREE.MeshStandardMaterial({ map: maps.colour, roughnessMap: maps.make, metalnessMap: maps.make, normalMap: maps.face, roughness: 1, metalness: 0.8, normalScale: new THREE.Vector2(1, -1) }) : new THREE.MeshStandardMaterial({ color: "#1c1e21", roughness: 0.5, metalness: 0.5 });
  if (name === "hull") m.onBeforeCompile = (made) => { made.fragmentShader = made.fragmentShader.replace("#include <normal_fragment_maps>", THREE.ShaderChunk.normal_fragment_maps.replace(/texture2D\( normalMap, vNormalMapUv \)\.xyz \* 2\.0 - 1\.0/g, "vec3( texture2D( normalMap, vNormalMapUv ).xy * 2. - 1., 1. )")).replace("#include <emissivemap_fragment>", `totalEmissiveRadiance += vec3( .1, .42, 1. ) * texture2D( roughnessMap, vRoughnessMapUv ).r * ${glow.toFixed(3)};`); };
  return m;
};

// (Its dark works are of metal, which shows only what is round it, and down here nothing says what that is: so most of it takes the light of the sky and of the ground as paint does, or its belly would be black.)
const standingBuilt = (name) => {
  if (name === "glass") return standing(name); const m = new THREE.MeshStandardMaterial({ roughness: 1, metalness: 1 });
  m.onBeforeCompile = (made) => {
    made.uniforms.still = { value: 0 }; made.vertexShader = made.vertexShader.replace("#include <common>", "#include <common>\nattribute vec3 tone; attribute vec4 stuff; varying vec3 tone_, o_; varying vec4 stuff_;").replace("#include <begin_vertex>", "#include <begin_vertex>\ntone_ = tone; stuff_ = stuff; o_ = position;");
    made.fragmentShader = made.fragmentShader.replace("#include <common>", `#include <common>\nvarying vec3 tone_, o_; varying vec4 stuff_; ${LOOPED} ${LIVED}`).replace("#include <color_fragment>", "float gone_ = 0.; diffuseColor.rgb = (lived(o_, stuff_.w, smoothstep(.25, .6, dot(tone_, vec3(.33))) * (1. - stuff_.y), stuff_.y, length(fwidth(o_)), cloudy(o_ * vec3(60., 60., 2.4), 3) - .5, 1., tone_, gone_) * (1. + stuff_.y) + .07 * stuff_.y) * mix(.4, 1., stuff_.w);").replace("#include <roughnessmap_fragment>", "float roughnessFactor = max(.2, stuff_.x);").replace("#include <metalnessmap_fragment>", "float metalnessFactor = stuff_.y * .25;").replace("#include <emissivemap_fragment>", "totalEmissiveRadiance += tone_ * tone_ * stuff_.z * 1.8;");
  };
  return m;
};

// Puts one into a ship that is being made. `plate`: ships.js's way to make a material (`base`: what a point is made of); `into(shape, material, { solid })`: puts a part in, one that throws a shadow or not. `halo(rows)`: the light that hangs about its lamps. Gives `dispose`.
export const putFound = (key, { plate, into, halo, ...how }) => {
  const own = []; let gone = false;
  const fill = (one) => {
    if (gone) return; const maps = one.built ? null : { colour: texture(one.pictures.colour, own, THREE.SRGBColorSpace), make: texture(one.pictures.make, own), face: texture(one.pictures.face, own) }, uniforms = maps && { colour: { value: maps.colour }, make: { value: maps.make }, face: { value: maps.face }, glow_: { value: one.glow * 0.45 } };
    for (const [name, base] of one.built ? [["rest", PLATED], ["glass", PANE]] : [["hull", HULL], ["rest", REST], ["glass", GLASS]]) {
      if (!one.parts[name] || (how.only && name === "glass")) continue; const pictured = maps && name !== "rest", stuff = one.built ? "vec4" : "vec3", m = plate({ base, uniforms: pictured ? uniforms : one.built ? { still: { value: 0 }, soot: { value: new THREE.Vector2(...(one.soot || [99, 100])) } } : {}, seams: 0 });
      m.vertexShader = m.vertexShader.replace("void main() {", `varying vec3 w_; ${pictured ? "varying vec2 uv_;" : `attribute vec3 tone; attribute ${stuff} stuff; varying vec3 tone_; varying ${stuff} stuff_; ${one.built ? "attribute float lamp; varying float lamp_;" : ""}`} void main() { w_ = mat3(modelMatrix) * position; ${pictured ? "uv_ = uv;" : `tone_ = tone; stuff_ = stuff; ${one.built ? "lamp_ = lamp;" : ""}`}`);
      if (one.built) m.fragmentShader = m.fragmentShader.replace(NOISE, LOOPED); m.fragmentShader = m.fragmentShader.replaceAll("how.y", "metal_").replace("void main() {", `varying vec3 w_; ${pictured ? `varying vec2 uv_; uniform sampler2D colour, make, face; uniform float glow_; ${FACING}` : `varying vec3 tone_; varying ${stuff} stuff_; ${one.built ? `varying float lamp_; float shade_ = 1.; const float lived_ = 1.; uniform vec2 soot; ${AROUND} ${LIVED}` : ""}`} void main() {`);
      // (One looks through its glass: more where it shines, and not at all through its frame.)
      if (name === "glass") { m.transparent = true; m.depthWrite = false; m.fragmentShader = m.fragmentShader.replace("gl_FragColor = vec4(seenAs(light) * much * whole, much * whole);", "vec3 seen_ = seenAs(light); gl_FragColor = vec4(seen_, max(max(line_, .34 + .5 * thin_), max(seen_.r, max(seen_.g, seen_.b))));"); }
      const mesh = into(foundShape(one, name, how), m, { solid: name !== "glass" }); mesh.userData.stands = () => (one.built ? standingBuilt(name) : standing(name, maps, one.glow * 0.08)); if (name === "glass") mesh.renderOrder = 4;
    }
    const lamps = (one.lamps || []).filter(({ of = 0 }) => kept(of, how)).map((lamp) => ({ ...lamp, at: set(lamp.at, how), size: lamp.size * (how.size || 1) })); if (lamps.length && !how.dead) halo(lamps);
  };
  const now = had.get(key); if (now) fill(now); else if (typeof createImageBitmap === "function") fetchOne(key).then(fill).catch((error) => console.warn("[ship]", key, error));
  return { dispose: () => { gone = true; for (const one of own) one.dispose(); } };
};
