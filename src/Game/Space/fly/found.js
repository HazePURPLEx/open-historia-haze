/*! Open Historia — ships he found, as they come out of their files © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The Orionis and the Raptor aren't made of plates here (ships.js): their shape, their paint with its wear, their glass and whoever sits behind it come out of files in
// public/space-age/found-ships, made by scripts/space-age/ship-looks/bake.py. Of each: `<key>.bin`, `<key>-colour.webp`, `<key>-make.webp` (red: what shines, green: how rough, blue: how much of a
// metal) and `<key>-face.webp` (red and green: which way it faces there, blue: how shut in it is). `foundReady(keys)` fetches them, and whoever has waited for that has the whole ship at once;
// one made before then fills up as soon as they are there.
import * as THREE from "three";

export const FOUND = Object.freeze(["orionis", "raptor"]);
const FOLDER = `${import.meta.env?.BASE_URL || "/"}space-age/found-ships/`, had = new Map(), going = new Map();

// { long, engines: [{ at, r, long }], muzzles, glow, parts: { hull, glass, rest } } out of the .bin, each part a shape. `hull` and `glass` lie on the pictures (`uv`); `rest` has its own colour (`tone`) and what it is like (`stuff`: rough, metal, light).
export const readFound = (buffer) => {
  const view = new DataView(buffer), head = view.getUint32(0, true), told = JSON.parse(new TextDecoder().decode(new Uint8Array(buffer, 4, head))), start = 4 + head, parts = {};
  for (const [name, one] of Object.entries(told.parts)) {
    const at = start + one.at, places = new Float32Array(one.points * 3), normals = new Float32Array(one.points * 3), shape = new THREE.BufferGeometry(), pictured = name !== "rest", uv = pictured && new Float32Array(one.points * 2), tone = !pictured && new Float32Array(one.points * 3), stuff = !pictured && new Float32Array(one.points * 3);
    for (let n = 0, from = at; n < one.points; n += 1, from += 18) {
      for (let k = 0; k < 3; k += 1) { places[n * 3 + k] = (view.getInt16(from + k * 2, true) / 32767) * told.big; normals[n * 3 + k] = view.getInt8(from + 6 + k) / 127; if (!pictured) { tone[n * 3 + k] = (view.getUint8(from + 10 + k) / 255) ** 2.2; stuff[n * 3 + k] = view.getUint8(from + 13 + k) / 255; } }
      if (pictured) { uv[n * 2] = view.getUint16(from + 10, true) / 65535; uv[n * 2 + 1] = 1 - view.getUint16(from + 12, true) / 65535; }
    }
    shape.setAttribute("position", new THREE.BufferAttribute(places, 3)); shape.setAttribute("normal", new THREE.BufferAttribute(normals, 3)); if (pictured) shape.setAttribute("uv", new THREE.BufferAttribute(uv, 2)); else { shape.setAttribute("tone", new THREE.BufferAttribute(tone, 3)); shape.setAttribute("stuff", new THREE.BufferAttribute(stuff, 3)); }
    const corners = at + one.points * 18; shape.setIndex(new THREE.BufferAttribute(new Uint32Array(buffer.slice(corners, corners + one.corners * 4)), 1)); parts[name] = shape;
  }
  return { ...told, parts };
};

const fetched = async (name) => { const answer = await fetch(`${FOLDER}${name}`); if (!answer.ok) throw new Error(`${name}: ${answer.status}`); return answer; };
const picture = async (name) => createImageBitmap(await (await fetched(name)).blob(), { colorSpaceConversion: "none", premultiplyAlpha: "none" });
const fetchOne = (key) => { if (!going.has(key)) going.set(key, Promise.all([fetched(`${key}.bin`).then((one) => one.arrayBuffer()), picture(`${key}-colour.webp`), picture(`${key}-make.webp`), picture(`${key}-face.webp`)]).then(([buffer, colour, make, face]) => { const one = { ...readFound(buffer), pictures: { colour, make, face } }; had.set(key, one); return one; }).catch((error) => { going.delete(key); throw error; })); return going.get(key); };
export const foundReady = async (keys) => { await Promise.all(keys.filter((key) => FOUND.includes(key)).map(fetchOne)); };

// Which way it faces, by its picture: that is a turn of the face it lies on, found from how the picture runs over the screen. (`w`: where a point is in the world, from the ship's middle: near enough to 0 to be sharp.)
const FACING = `vec3 facing(vec2 at, vec3 way) { vec2 s = at * 2. - 1.; vec3 a = dFdx(w_), b = dFdy(w_); vec2 u = dFdx(uv_), v = dFdy(uv_); vec3 x = cross(b, way), y = cross(way, a), t = x * u.x + y * v.x, d = x * u.y + y * v.y; float big = max(dot(t, t), dot(d, d)); if (big < 1e-20) return way; big = inversesqrt(big); return normalize(t * big * s.x - d * big * s.y + way * sqrt(max(.04, 1. - dot(s, s)))); }`;
// What the world below sends up, seen in the metal; and the light of its own, by its colour.
const SHINES = "{ float g_ = 1. - rough; own += c * vec3(.05, .065, .09) + mix(vec3(.04), c, metal_) * vec3(.10, .13, .18) + mix(vec3(.05), c + .03, metal_) * below * 2.4 * g_ * g_ * smoothstep(-.25, .6, dot(reflect(-v, f), earth)) * (.25 + .75 * day_()); }";
const HULL = `vec3 c_ = texture2D(colour, uv_).rgb, k_ = texture2D(make, uv_).rgb, s_ = texture2D(face, uv_).rgb; c = c_ * mix(.55, 1., s_.b); rough = clamp(k_.g, .16, 1.); float metal_ = k_.b; f = facing(s_.rg, f); own += mix(vec3(.02, .24, 1.), vec3(.42, .8, 1.), smoothstep(.25, .85, c_.b)) * k_.r * glow_; ${SHINES}`;
const REST = `c = tone_; rough = clamp(stuff_.x, .16, 1.); float metal_ = stuff_.y; own += tone_ * stuff_.z * 2.2; ${SHINES}`;
const GLASS = `vec3 c_ = texture2D(colour, uv_).rgb; float line_ = smoothstep(.1, .3, min(c_.r, c_.g)) * .9, thin_ = pow(1. - max(0., dot(f, v)), 4.); c = c_ * line_; rough = mix(.1, .4, line_); float metal_ = .2; own += below * (.12 + .9 * thin_) * smoothstep(-.6, .7, dot(reflect(-v, f), earth)) * (.25 + .75 * day_());`;

const texture = (image, own, look = THREE.NoColorSpace) => { const one = new THREE.Texture(image); one.flipY = false; one.colorSpace = look; one.generateMipmaps = true; one.minFilter = THREE.LinearMipmapLinearFilter; one.anisotropy = 8; one.wrapS = one.wrapT = THREE.RepeatWrapping; one.needsUpdate = true; own.push(one); return one; };
// Standing on the ground it is in the light of the place (land/ship.js), in three's own material, which keeps what shines and how shut in it is elsewhere than we do.
const standing = (name, maps, glow) => {
  if (name === "glass") return new THREE.MeshStandardMaterial({ color: "#0b1a24", roughness: 0.12, metalness: 0.3, transparent: true, opacity: 0.55 });
  const m = name === "hull" ? new THREE.MeshStandardMaterial({ map: maps.colour, roughnessMap: maps.make, metalnessMap: maps.make, normalMap: maps.face, roughness: 1, metalness: 0.8, normalScale: new THREE.Vector2(1, -1) }) : new THREE.MeshStandardMaterial({ color: "#1c1e21", roughness: 0.5, metalness: 0.5 });
  if (name === "hull") m.onBeforeCompile = (made) => { made.fragmentShader = made.fragmentShader.replace("#include <normal_fragment_maps>", THREE.ShaderChunk.normal_fragment_maps.replace(/texture2D\( normalMap, vNormalMapUv \)\.xyz \* 2\.0 - 1\.0/g, "vec3( texture2D( normalMap, vNormalMapUv ).xy * 2. - 1., 1. )")).replace("#include <emissivemap_fragment>", `totalEmissiveRadiance += vec3( .1, .42, 1. ) * texture2D( roughnessMap, vRoughnessMapUv ).r * ${glow.toFixed(3)};`); };
  return m;
};

// Puts one into a ship that is being made. `plate`: ships.js's way to make a material (`base`: what a point is made of); `into(shape, material, { solid })`: puts a part in, one that throws a shadow or not. Gives `dispose`.
export const putFound = (key, { plate, into }) => {
  const own = []; let gone = false;
  const fill = (one) => {
    if (gone) return; const maps = { colour: texture(one.pictures.colour, own, THREE.SRGBColorSpace), make: texture(one.pictures.make, own), face: texture(one.pictures.face, own) }, uniforms = { colour: { value: maps.colour }, make: { value: maps.make }, face: { value: maps.face }, glow_: { value: one.glow * 0.45 } };
    for (const [name, base] of [["hull", HULL], ["rest", REST], ["glass", GLASS]]) {
      const pictured = name !== "rest", m = plate({ base, uniforms: pictured ? uniforms : {}, seams: 0 });
      m.vertexShader = m.vertexShader.replace("void main() {", `varying vec3 w_; ${pictured ? "varying vec2 uv_;" : "attribute vec3 tone, stuff; varying vec3 tone_, stuff_;"} void main() { w_ = mat3(modelMatrix) * position; ${pictured ? "uv_ = uv;" : "tone_ = tone; stuff_ = stuff;"}`);
      m.fragmentShader = m.fragmentShader.replaceAll("how.y", "metal_").replace("void main() {", `varying vec3 w_; ${pictured ? `varying vec2 uv_; uniform sampler2D colour, make, face; uniform float glow_; ${FACING}` : "varying vec3 tone_, stuff_;"} void main() {`);
      // (One looks through its glass: more where it shines, and not at all through its frame.)
      if (name === "glass") { m.transparent = true; m.depthWrite = false; m.fragmentShader = m.fragmentShader.replace("gl_FragColor = vec4(seenAs(light) * much * whole, much * whole);", "vec3 seen_ = seenAs(light); gl_FragColor = vec4(seen_, max(max(line_, .34 + .5 * thin_), max(seen_.r, max(seen_.g, seen_.b))));"); }
      const mesh = into(one.parts[name].clone(), m, { solid: name !== "glass" }); mesh.userData.stands = () => standing(name, maps, one.glow * 0.08); if (name === "glass") mesh.renderOrder = 4;
    }
  };
  const now = had.get(key); if (now) fill(now); else if (typeof createImageBitmap === "function") fetchOne(key).then(fill).catch((error) => console.warn("[ship]", key, error));
  return { dispose: () => { gone = true; for (const one of own) one.dispose(); } };
};
