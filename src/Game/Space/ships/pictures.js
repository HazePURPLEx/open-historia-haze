/*! Open Historia — his ships, drawn from their models from any side © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The planets, the Earth's sky and the Political map are all flat pictures, so a ship is made into one as well: once for each kind, way and size, off
// the 3D model (docs/integration/space-age/look/ships/, saved by save.py), and kept. Forty fleets are then forty times laying down a small picture.
// The plates' joints are worked out from where a point is, as Blender does it for ships.webp. Where there is no 3D, `picture` gives null, and whoever
// asked draws a light instead. With a `design` of his (runtime/space/age/design.js) his Cruisers are that, and the others are in its colours.
import * as THREE from "three";
import { designKey, LIGHTS } from "../../../runtime/space/age/design.js";
import { designShip, hotOf, openOf, paintsOf } from "../fly/design.js";
import { SHIP_METRES } from "../../../runtime/space/shipSizes.js";
import { fleetPaint, fleetShip, fleetShipsReady, NAVY, PICTURED, PLATES } from "./fleetShips.js";

const FILE = `${import.meta.env?.BASE_URL || "/"}space-age/ships.bin`, RAD = Math.PI / 180, DOWN = new THREE.Vector3(0, -1, 0);
export const WAYS = 72, BURNS = 3, SIZES = Object.freeze([24, 40, 64, 104, 168, 272, 440, 640]);

// { paint, ships: { <kind>: { size, places, normals, paints, corners, solid, long, middle, flames } } } out of the file.
export const readShips = (buffer) => {
  const view = new DataView(buffer), length = view.getUint32(0, true), told = JSON.parse(new TextDecoder().decode(new Uint8Array(buffer, 4, length))), start = 4 + length, ships = {};
  for (const [key, one] of Object.entries(told.ships)) {
    const at = start + one.at, places = new Float32Array(one.points * 3), normals = new Float32Array(one.points * 3), paints = new Float32Array(one.points);
    let low = Infinity, high = -Infinity;
    for (let n = 0; n < one.points; n += 1) { for (let k = 0; k < 3; k += 1) { places[n * 3 + k] = view.getInt16(at + n * 12 + k * 2, true) / 32767 * one.big; normals[n * 3 + k] = view.getInt8(at + n * 12 + 8 + k) / 120; } paints[n] = view.getUint8(at + n * 12 + 6); low = Math.min(low, places[n * 3]); high = Math.max(high, places[n * 3]); }
    const from = at + one.points * 12, corners = one.wide ? new Uint32Array(buffer.slice(from, from + one.corners * 4)) : new Uint16Array(buffer.slice(from, from + one.corners * 2));
    ships[key] = { size: one.size, places, normals, paints, corners, solid: one.solid, long: high - low, middle: (high + low) / 2, flames: one.flames };
  }
  return { paint: told.paint, ships };
};

// The same with the navy's own in their places (fleetShips.js), for whoever wants shapes and no pictures: the designer and a monument. Of each: its main colour, its second where it wears one, steel for the small works on it.
export const withNavy = async (told) => {
  await fleetShipsReady(Object.values(NAVY)); const ships = { ...told.ships };
  for (const kind of Object.keys(ships)) {
    const one = fleetShip(NAVY[kind]); if (!one) continue; const { points, places, normals, own, uv, tone, stuff, corners } = one.parts.near, steel = (n) => (stuff ? tone[n * 3] < 0.25 : uv[n * 2] > 1.5), turned = (list) => { const out = new Float32Array(points * 3); for (let n = 0; n < points; n += 1) out.set([-list[n * 3 + 2], -list[n * 3], list[n * 3 + 1]], n * 3); return out; };
    ships[kind] = { size: SHIP_METRES[kind] / SHIP_METRES.cruiser, places: turned(places), normals: turned(normals), paints: Float32Array.from(own, (is, n) => (stuff && is === 5 ? 4 : steel(n) ? 1 : is === 5 ? 4 : 0)), corners, solid: corners.length, long: one.long, middle: 0, flames: one.engines.map(({ at: [x, y, z], r }) => [-z, -x, y, r, r * 6]) };
  }
  return { ...told, ships };
};

const HULL = (paints) => ({
  vertexShader: "attribute float paint; varying vec3 at, face; varying float kind; void main() { at = position; kind = paint; face = normalize(mat3(modelMatrix) * normal); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }",
  fragmentShader: `precision highp float; varying vec3 at, face; varying float kind; uniform vec3 colour[${paints}]; uniform vec4 how[${paints}]; uniform vec3 eye, lit;
float dice(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
vec3 lamp(vec3 way, vec3 light, vec3 n, vec3 c, vec4 h) { float d = max(dot(n, way), 0.), g = 2. / max(h.x * h.x * h.x, .004), s = pow(max(dot(n, normalize(way + eye)), 0.), g) * (g + 8.) * .02; return light * d * (c * (1. - .7 * h.y) + mix(vec3(.05), c, h.y) * min(s, 3.)); }
void main() {
  int k = int(kind + .5); vec3 c = colour[k]; vec4 h = how[k]; vec3 n = normalize(face);
  if (h.w > 0.) { vec3 flat_ = normalize(cross(dFdx(at), dFdy(at))); vec2 p = vec2(at.x, abs(flat_.z) > .6 ? at.y : at.z); float tall = h.w * .55, row = floor(p.y / tall), x = p.x + mod(row, 2.) * h.w * .37, col = floor(x / h.w); vec2 q = vec2(x - col * h.w, p.y - row * tall), wide = max(vec2(length(dFdx(p)), length(dFdy(p))) * .75, vec2(.014)); wide = vec2(max(wide.x, wide.y)); vec2 e = min(q, vec2(h.w, tall) - q);
    float gap = 1. - min(smoothstep(0., wide.x * 1.6, e.x), smoothstep(0., wide.y * 1.6, e.y)); c *= 1. - .14 * dice(vec2(col, row)); c = mix(c, c * vec3(.22, .24, .28), gap * min(1., .022 / wide.x + .06)); }
  vec3 sum = c * vec3(.085, .125, .19) + lamp(lit, vec3(1.22, 1.08, .88), n, c, h) + lamp(normalize(vec3(-lit.x * .7, .35, -.55)), vec3(.13, .30, .52), n, c, h) + lamp(vec3(0., 1., 0.), vec3(.07, .13, .20), n, c, h);
  sum = mix(sum, colour[k] * 1.25, h.z); float a = k == ${paints - 1} ? .26 : 1.; if (k == ${paints - 1}) sum += .5 * pow(1. - abs(dot(n, eye)), 2.5);
  gl_FragColor = vec4(pow(clamp(sum, 0., 1.), vec3(1. / 2.2)) * a, a);
}`,
});
// The same light on a ship out of a file (fleetShips.js). `dyed`: his own colours on it, his main one and his second; without a design it has its own, and a band of dark blue.
const foundHull = (built) => ({
  vertexShader: `${built ? "attribute vec4 stuff; varying vec4 stuff_;" : ""} attribute float own, rough; attribute vec3 tone; varying vec3 at, o, m, face, tone_; varying vec2 uv_; varying float own_, rough_; void main() { ${built ? "stuff_ = stuff;" : ""} o = position; m = normal; uv_ = uv; own_ = own; rough_ = rough; tone_ = tone; at = mat3(modelMatrix) * position; face = normalize(mat3(modelMatrix) * normal); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }`,
  fragmentShader: `precision highp float; varying vec3 at, o, m, face, tone_; varying vec2 uv_; varying float own_, rough_; uniform vec3 eye, lit, main_, second; uniform float dyed; ${built ? `varying vec4 stuff_; ${PLATES}` : PICTURED}
vec3 lamp(vec3 way, vec3 light, vec3 n, vec3 c, float rough, float metal) { float d = max(dot(n, way), 0.), g = 2. / max(rough * rough * rough, .004), s = pow(max(dot(n, normalize(way + eye)), 0.), g) * (g + 8.) * .02; return light * d * (c * (1. - .6 * metal) + mix(vec3(.05), c, metal) * min(s, 3.)); }
void main() { vec3 c = tone_, n = normalize(face), f = n, own = vec3(0.); float rough = rough_, metal = .5;
  ${built ? "metal = stuff_.x; float much = dot(c, vec3(.33)); if (own_ > 4.5) c = second; else c = mix(c, main_ * (.12 + 1.3 * much), dyed * .85 * smoothstep(.25, .45, much) * (1. - metal)); vec3 k_ = plates(o * 2.4, m); c *= .62 * mix(1., k_.x, .6) * (1. - .7 * k_.y) * mix(.45, 1., stuff_.z); own += tone_ * tone_ * stuff_.y * 3. + (c + .02) * vec3(.10, .48, 1.) * stuff_.w * 2.;" : "pictured(uv_, at, n, c, rough, metal, f, own); float much = dot(c, vec3(.33)); if (glowing <= 0.) c *= vec3(.8, .83, .88) * plating(o, m); c = mix(c, main_ * (.12 + 4.2 * much), dyed * .8); if (own_ > 4.5) c = mix(c, second * (.2 + 4. * much), .88 * smoothstep(.08, .15, much)); if (own_ > .5 && own_ < 1.5) own += windows(o, m) * 1.6;"}
  vec3 sum = c * vec3(.10, .135, .19) + lamp(lit, vec3(1.9, 1.7, 1.42), f, c, rough, metal) + lamp(normalize(vec3(-lit.x * .7, .35, -.55)), vec3(.2, .42, .7), f, c, rough, metal) + lamp(vec3(0., 1., 0.), vec3(.1, .17, .26), f, c, rough, metal) + own;
  gl_FragColor = vec4(pow(clamp(sum, 0., 1.), vec3(1. / 2.2)), 1.); }`,
});
const FLAME = {
  vertexShader: "varying vec3 face; varying float along; void main() { along = position.x; face = normalize(mat3(modelMatrix) * normal); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }",
  fragmentShader: "precision highp float; varying vec3 face; varying float along; uniform vec3 eye, fire[3]; void main() { float edge = abs(dot(normalize(face), eye)), a = pow(1. - along, 1.3) * smoothstep(0., .75, edge); vec3 c = mix(fire[0], mix(fire[1], fire[2], smoothstep(.35, 1., along)), smoothstep(0., .4, along)); gl_FragColor = vec4(c * a, a * .55); }",
};

// A flame from its foot to its end; and in the light of his engines.
const FIRE = [new THREE.Vector3(1, 0.94, 0.78), new THREE.Vector3(1, 0.66, 0.25), new THREE.Vector3(1, 0.33, 0.08)], fireOf = (tint) => { const own = new THREE.Vector3(...tint); return [own.clone().lerp(new THREE.Vector3(1, 1, 1), 0.7), own, own.clone().multiplyScalar(0.7)]; };
// Which of the table's paints are his main colour, and which his second.
const BLUE = fireOf([0.45, 0.72, 1]), MAIN = [0, 9], SECOND = [4, 10];

export const createShips = (file, { canvas = document.createElement("canvas"), most = 900 } = {}) => {
  const { paint, ships } = readShips(file), renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, premultipliedAlpha: true }), scene = new THREE.Scene(), turn = new THREE.Group(), camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 1, 200), kept = new Map(), dye = { main_: { value: new THREE.Vector3() }, second: { value: new THREE.Vector3() }, dyed: { value: 0 } }, built = new Map(), eye = new THREE.Vector3(), lit = new THREE.Vector3(), own = [];
  renderer.outputColorSpace = THREE.LinearSRGBColorSpace; renderer.setClearColor(0, 0); renderer.setPixelRatio(1); scene.add(turn); turn.rotation.order = "YZX";
  const uniforms = { eye: { value: eye }, lit: { value: lit }, colour: { value: paint.map(([hex]) => { const c = new THREE.Color(hex); return new THREE.Vector3(c.r, c.g, c.b); }) }, how: { value: paint.map(([, rough, metal, shines, plate]) => new THREE.Vector4(rough, metal, shines, plate)) } };
  const mix = { blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor };
  const hull = new THREE.ShaderMaterial({ ...HULL(paint.length), uniforms, ...mix }), glass = new THREE.ShaderMaterial({ ...HULL(paint.length), uniforms, ...mix, transparent: true, depthWrite: false }), fire = new THREE.ShaderMaterial({ ...FLAME, uniforms: { eye: { value: eye }, fire: { value: FIRE } }, ...mix, transparent: true, depthWrite: false, side: THREE.DoubleSide });
  const cone = new THREE.CylinderGeometry(0.03, 1, 1, 18, 6, true); cone.rotateZ(-Math.PI / 2); cone.translate(0.5, 0, 0);
  { const p = cone.attributes.position; for (let n = 0; n < p.count; n += 1) { const x = p.getX(n), r = Math.hypot(p.getY(n), p.getZ(n)) || 1, wide = x < 0.12 ? 0.92 + x * 0.7 : 1.0 * (1 - ((x - 0.12) / 0.88) ** 0.85) + 0.02; p.setY(n, p.getY(n) / r * wide); p.setZ(n, p.getZ(n) / r * wide); } cone.computeVertexNormals(); }
  own.push(hull, glass, fire, cone);
  // (Blender stands its ships on z; here up is y.)
  const fires = fire.clone(); fires.uniforms = { eye: { value: eye }, fire: { value: FIRE } }; own.push(fires);
  // One out of a file: its nose to -z as in flight, turned to x here.
  const foundOf = (kind, ship) => {
    const part = ship.parts.near, shape = new THREE.BufferGeometry(), paint = fleetPaint(ship), group = new THREE.Group(), body = new THREE.Group(), flames = new THREE.Group(), hull_ = new THREE.ShaderMaterial({ ...foundHull(Boolean(ship.built)), uniforms: { eye: { value: eye }, lit: { value: lit }, ...dye, ...paint.uniforms }, ...mix });
    for (const [name, list, size] of [["position", part.places, 3], ["normal", part.normals, 3], ["own", part.own, 1], ["uv", part.uv, 2], ["tone", part.tone, 3], ["rough", part.rough, 1], ...(ship.built ? [["stuff", part.stuff, 4]] : [])]) shape.setAttribute(name, new THREE.BufferAttribute(list, size)); shape.setIndex(new THREE.BufferAttribute(part.corners, 1));
    const mesh = new THREE.Mesh(shape, hull_); mesh.frustumCulled = false; body.add(mesh); body.rotation.y = -Math.PI / 2; group.add(body);
    for (const { at: [x, y, z], r } of ship.engines) { const l = r * 6, flame = new THREE.Mesh(cone, fires); flame.position.set(-z, y, x); flame.scale.set(-l, r, r); flame.userData.long = l; flame.frustumCulled = false; flame.renderOrder = 2; flames.add(flame); }
    group.add(flames); own.push(shape, hull_, paint); return { group, flames, long: ship.long, size: SHIP_METRES[kind] / SHIP_METRES.cruiser };
  };
  const shipOf = (kind) => {
    if (built.has(kind)) return built.get(kind);
    const found = fleetShip(NAVY[kind]); if (found) { built.set(kind, foundOf(kind, found)); return built.get(kind); }
    const one = ships[kind], shape = new THREE.BufferGeometry(), group = new THREE.Group(), body = new THREE.Group(), flames = new THREE.Group();
    shape.setAttribute("position", new THREE.BufferAttribute(one.places, 3)); shape.setAttribute("normal", new THREE.BufferAttribute(one.normals, 3)); shape.setAttribute("paint", new THREE.BufferAttribute(one.paints, 1)); shape.setIndex(new THREE.BufferAttribute(one.corners, 1)); shape.addGroup(0, one.solid, 0); shape.addGroup(one.solid, one.corners.length - one.solid, 1);
    const mesh = new THREE.Mesh(shape, [hull, glass]); mesh.frustumCulled = false; body.add(mesh);
    for (const [x, y, z, r, l] of one.flames) { const flame = new THREE.Mesh(cone, fire); flame.position.set(x, y, z); flame.scale.set(-l, r, r); flame.userData.long = l; flame.frustumCulled = false; flame.renderOrder = 2; flames.add(flame); }
    body.add(flames); body.rotation.x = -Math.PI / 2; body.position.x = -one.middle; group.add(body); own.push(shape); built.set(kind, { group, flames, long: one.long, size: one.size }); return built.get(kind);
  };
  // His Cruiser, in the middle of its own length, its nose along x. One design is kept at a time. (Without its shadow on itself: the others have none, and small it would only be dark.)
  let his = null;
  const designed = (design) => {
    const key = designKey(design); if (his?.key === key) return his; his?.ship.dispose();
    const ship = designShip(design, { shades: false, simple: true }), group = new THREE.Group(), body = new THREE.Group(), box = new THREE.Box3(); ship.group.updateMatrixWorld(true); ship.set({ burn: 0, open: openOf(design), sun: lit, eye, earth: DOWN, seconds: 0 });
    // (Its fire and its lights are no part of its length.)
    ship.group.traverse((one) => { if (one.isMesh && one.layers.isEnabled(1)) box.expandByObject(one); });
    ship.group.position.z = -(box.min.z + box.max.z) / 2; body.add(ship.group); body.rotation.y = -Math.PI / 2; group.add(body); his = { key, ship, group, long: box.max.z - box.min.z }; return his;
  };
  const dressed = new Map();
  const dress = (design) => {
    const key = design ? `${design.main}-${design.second}-${design.light}` : "";
    if (!dressed.has(key)) { const { grey, pale } = design ? paintsOf(design) : {}, plain = dressed.get(""); dressed.set(key, design ? { colours: plain.colours.map((one, n) => (MAIN.includes(n) ? new THREE.Vector3(...grey.paint) : SECOND.includes(n) ? new THREE.Vector3(...pale.paint) : one)), fire: fireOf(LIGHTS[design.light].tint) } : { colours: uniforms.colour.value, fire: FIRE }); }
    const { colours, fire: own_ } = dressed.get(key); if (design) { const { grey, pale } = paintsOf(design); dye.main_.value.set(...grey.paint); dye.second.value.set(...pale.paint); } else dye.second.value.set(0.035, 0.075, 0.19); dye.dyed.value = design ? 1 : 0; fires.uniforms.fire.value = design ? own_ : BLUE; uniforms.colour.value = colours; fire.uniforms.fire.value = own_;
  };
  dress(null);
  // `kind` seen from `up` degrees above, flying `way` degrees round (0 to the right, 90 away from him), its nose `nose` degrees up, `long` pixels from end to
  // end. `burn`: how hard its engines go, 0 to 1. `flick`: which of the flames' three lengths. { canvas, side, middle: how much of the side is ship }.
  const picture = (kind, { way = 0, up = 35, nose = 0, long = 64, burn = 1, flick = 0, ratio = 1, design = null } = {}) => {
    if (!ships[kind] || renderer.getContext().isContextLost()) return null;
    const turned = ((Math.round(way / 360 * WAYS) % WAYS) + WAYS) % WAYS, want = SIZES.find((size) => size >= long * ratio) || SIZES.at(-1), fire_ = Math.round(burn * 3) / 3, id = `${kind}:${turned}:${Math.round(up)}:${Math.round(nose)}:${want}:${fire_}:${fire_ ? flick % BURNS : 0}:${designKey(design)}`;
    const had = kept.get(id);
    if (had) { kept.delete(id); kept.set(id, had); return had; }
    const own_ = design && kind === "cruiser" ? designed(design) : null, one = own_ || shipOf(kind), share = own_ ? 2.1 : 1.6, side = Math.ceil(want * share), half = one.long * share / 2;
    canvas.width === side && canvas.height === side || renderer.setSize(side, side, false);
    camera.left = -half; camera.right = half; camera.top = half; camera.bottom = -half; camera.position.set(0, Math.sin(up * RAD) * 90, Math.cos(up * RAD) * 90); camera.lookAt(0, 0, 0); camera.updateProjectionMatrix(); eye.copy(camera.position).normalize(); lit.set(0.42, 0.72, 0.55).normalize();
    turn.clear(); turn.add(one.group); turn.rotation.set(0, turned / WAYS * 2 * Math.PI, nose * RAD);
    if (own_) { own_.ship.set({ burn: fire_ * [1, 0.86, 1.1][flick % BURNS], open: openOf(design), charge: hotOf(design), sun: lit, eye: camera.position, earth: DOWN, seconds: 0 }); }
    else { dress(design); one.flames.visible = fire_ > 0; for (const flame of one.flames.children) flame.scale.x = -flame.userData.long * fire_ * [1, 0.86, 1.1][flick % BURNS]; }
    renderer.render(scene, camera);
    const made = document.createElement("canvas"); made.width = side; made.height = side; made.getContext("2d").drawImage(canvas, 0, 0);
    const now = { canvas: made, share }; kept.set(id, now); if (kept.size > most) kept.delete(kept.keys().next().value);
    return now;
  };
  return { picture, sizeOf: (kind) => ships[kind]?.size || 1, kept: () => kept.size, dispose: () => { kept.clear(); his?.ship.dispose(); for (const one of own) one.dispose(); renderer.dispose(); renderer.forceContextLoss(); } };
};

export const shipsFile = () => fetch(FILE).then((answer) => { if (!answer.ok) throw new Error(`The ships: ${answer.status}`); return answer.arrayBuffer(); });
// One maker for the whole page, begun the first time a fleet is to be seen; null where it could not be.
let asked = null;
export const shipPictures = () => (asked ??= Promise.all([shipsFile(), fleetShipsReady(Object.values(NAVY))]).then(([file]) => createShips(file)).catch((error) => { console.warn("[ships]", error); asked = null; return null; }));
