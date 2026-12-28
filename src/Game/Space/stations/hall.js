/*! Open Historia — the harbour of a station from inside: his ship at its true size, and a deck to walk round it © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// As large as look.js draws it from outside (HARBOURS): a round hall with a flat deck in it, its mouth at -x shut with glass, and the lift to the street at +x. Metres, y up,
// drawn by the same house as the street (inside.js). His ship is the very one he flies, on its legs, as long as shipSizes.js says.
import { BufferAttribute, BufferGeometry, Color, DirectionalLight, Mesh, MeshBasicMaterial, PlaneGeometry, PointLight, Scene, Vector3 } from "three";
import { METRES } from "../../../runtime/space/shipSizes.js";
import { createStanding } from "../land/ship.js";
import { circle, builder, KIND } from "../walk/shapes.js";
import { createStuff } from "../walk/stuff.js";
import { emptied, paneStuff, signOf } from "./inside.js";
import { HALL } from "./beyond.js";
import { HARBOURS } from "./look.js";

const { panel, metal, lamp, paint, printed, paving } = KIND, WHITE = "#d3d4d2", GREY = "#8d9399", DARK = "#33383d", STEEL = "#9aa1a6", BRASS = "#c79a3f", TAU = Math.PI * 2;
/** Its measures: { r: how far its wall is from its middle line, long, wide: half of the deck, high: of the middle line over the deck }. */
export const hallOf = (size) => { const { r, deep } = HARBOURS[size], round = r * 0.8, wide = round * 0.82; return { r: round, long: deep, wide, high: Math.sqrt(round * round - wide * wide) }; };

const built = ({ r, long, wide, high }) => {
  const b = builder(), half = long / 2, low = Math.asin(-high / r), many = 28, at = (n) => { const a = low + ((Math.PI - 2 * low) * n) / many; return [Math.cos(a) * r, high + Math.sin(a) * r]; };
  // The deck, in plates, with a bright line round where a ship stands.
  for (let x = -half; x < half - 0.01; x += 2) for (let n = 0; n < 6; n += 1) { const z0 = -wide + (n * wide) / 3, z1 = z0 + wide / 3; b.quad([[x, 0, z1], [Math.min(half, x + 2), 0, z1], [Math.min(half, x + 2), 0, z0], [x, 0, z0]], panel, (Math.round(x / 2) + n) % 2 ? "#6f767c" : "#676e74"); }
  const line = (x0, x1, z0, z1) => b.quad([[x0, 0.012, z1], [x1, 0.012, z1], [x1, 0.012, z0], [x0, 0.012, z0]], paint, BRASS), a = half - 5, c = wide - 3.2;
  for (const s of [-1, 1]) { line(-a, a, s * c - 0.09, s * c + 0.09); line(s * a - 0.09, s * a + 0.09, -c, c); for (let x = -a; x < a; x += 2.4) line(x, x + 1.2, s * (wide - 1.4) - 0.05, s * (wide - 1.4) + 0.05); }
  // The round wall, its ribs, and the long lamps along it.
  for (let n = 0; n < many; n += 1) { const [z0, y0] = at(n), [z1, y1] = at(n + 1); for (let x = -half; x < half - 0.01; x += 4) { const e = Math.min(half, x + 4); b.quad([[x, y0, z0], [x, y1, z1], [e, y1, z1], [e, y0, z0]], panel, n < 3 || n > many - 4 ? GREY : WHITE, { both: true }); } }
  for (let x = -half + 0.5; x <= half; x += (long - 1) / Math.round(long / 6)) for (let n = 0; n < many; n += 1) { const [z0, y0] = at(n), [z1, y1] = at(n + 1), k = 0.985, c_ = (z, y) => [x, high + (y - high) * k, z * k]; b.bar(c_(z0, y0), c_(z1, y1), 0.2, metal, STEEL, { sides: 6 }); }
  for (const s of [-1, 1]) for (const turn of [0.5, 1.05]) { const z = s * Math.sin(turn) * (r - 0.5), y = high + Math.cos(turn) * (r - 0.5), u = Math.cos(turn) * 0.35, v = -s * Math.sin(turn) * 0.35; for (let x = -half + 2; x < half - 4; x += 4.5) { b.quad([[x, y + v, z + u], [x + 3.8, y + v, z + u], [x + 3.8, y - v, z - u], [x, y - v, z - u]], lamp, "#fff1dc", { both: true }); b.bar([x - 0.1, y - v * 1.2 + 0.05, z - u * 1.2], [x + 3.9, y - v * 1.2 + 0.05, z - u * 1.2], 0.06, metal, DARK); } }
  // The end with the lift in it, and the other with the frame of its glass.
  const fan = (x, kind, hex) => { for (let n = 0; n < many; n += 1) { const [z0, y0] = at(n), [z1, y1] = at(n + 1); b.quad([[x, 0, z0], [x, y0, z0], [x, y1, z1], [x, 0, z1]], kind, hex, { both: true }); } }; fan(half, panel, GREY);
  for (const y of [5.2, high + r * 0.45]) { const w = Math.sqrt(Math.max(0, r * r - (y - high) ** 2)) - 0.3; b.box(half - 0.15, 0, 0.15, w, y, y + 0.35, metal, STEEL); }
  for (let k = -2; k <= 2; k += 1) { const z = (k * wide) / 2.6, top = high + Math.sqrt(r * r - z * z) - 0.3; b.box(-half, z, 0.16, 0.14, 0, top, metal, STEEL); } for (const y of [0.05, high * 0.75, high + r * 0.4]) { const w = Math.sqrt(Math.max(0, r * r - (y - high) ** 2)) - 0.2; b.box(-half, 0, 0.18, w, y, y + 0.28, metal, STEEL); }
  // The lift: a round shaft that stands out of the wall, open towards the deck.
  const x = half - 1.2, door = 2.6; b.walls(circle(x + 0.9, 0, 2.6, 28), 0, 4.2, panel, WHITE).walls(circle(x + 0.9, 0, 2.66, 28), 3.2, 3.5, metal, BRASS).block(circle(x + 0.9, 0, 2.9, 28), 4.2, 4.5, panel, WHITE, { under: true }).box(x - 1.72, 0, 0.12, 1.5, 0, door + 0.25, metal, DARK).box(x - 1.8, 0, 0.1, 1.25, 0, door, panel, "#a9b0b5").box(x - 1.92, 0, 0.03, 0.03, 0, door, metal, DARK).quad([[x - 1.93, door + 0.02, 1.2], [x - 1.93, door + 0.02, -1.2], [x - 1.93, door + 0.14, -1.2], [x - 1.93, door + 0.14, 1.2]], lamp, "#ffe2b8", { both: true });
  // What stands about in a harbour: boxes in heaps, barrels, a cart, a stair on wheels and a hose on its drum.
  const box = (px, pz, w, h, y, hex) => b.box(px, pz, w, w, y, y + h, printed, hex).box(px, pz, w + 0.02, w * 0.12, y + h * 0.44, y + h * 0.56, metal, DARK);
  for (const s of [-1, 1]) { const z = s * (wide - 1.05); for (const [k, w, hex] of [[-0.78, 0.62, "#8b5a40"], [-0.7, 0.55, "#4d6a70"], [0.42, 0.62, "#8a8f94"], [0.5, 0.6, "#b98a45"], [0.58, 0.5, "#4d6a70"]]) box(k * half * (s > 0 ? 1 : 0.92), z, w, w * 2, 0, hex); box(-0.74 * half * (s > 0 ? 1 : 0.92), z, 0.5, 1, 1.24, "#8a8f94"); for (let k = 0; k < 4; k += 1) b.lathe(half * 0.12 + k * 0.72, z, [[0, 0.28], [0.06, 0.3], [0.44, 0.29], [0.5, 0.3], [0.88, 0.28], [0.9, 0.24], [0.9, 0.01]], printed, k % 2 ? "#a8412c" : "#c6c9ca", { sides: 18 }); }
  b.box(-half * 0.3, wide - 2.3, 1.1, 0.6, 0.32, 0.4, metal, STEEL); for (const i of [-0.8, 0.8]) for (const j of [-0.5, 0.5]) b.bar([-half * 0.3 + i, 0.16, wide - 2.3 + j - 0.05], [-half * 0.3 + i, 0.16, wide - 2.3 + j + 0.05], 0.16, printed, "#1f2225", { sides: 14 }); b.bar([-half * 0.3 - 1.1, 0.4, wide - 2.3], [-half * 0.3 - 1.4, 1.05, wide - 2.3], 0.03, metal, DARK); box(-half * 0.3 + 0.3, wide - 2.3, 0.42, 0.7, 0.4, "#b98a45");
  b.quad([[-half, -0.02, wide], [half, -0.02, wide], [half, -0.02, -wide], [-half, -0.02, -wide]], paving, GREY); return b.done();
};

/** `craft`: what fly/scene.js craftOf has, or null where no ship of his lies here. Gives what createInside does, and `ship`: { long, half (of its width), top } in metres, or null. */
export const createHall = ({ house, size, craft = null, beyond = null }) => {
  const it = hallOf(size), { camera } = house, scene = new Scene(), shape = built(it), hall = new Mesh(shape, createStuff(house.all)), half = it.long / 2; hall.castShadow = hall.receiveShadow = true; hall.frustumCulled = false; scene.add(hall); scene.environment = house.env; scene.environmentIntensity = 0.8;
  const pos = [], nor = [], z = it.r * 0.99, glass = new BufferGeometry(); for (const v of [[-half, 0, -z], [-half, 0, z], [-half, it.high + z, z], [-half, 0, -z], [-half, it.high + z, z], [-half, it.high + z, -z]]) { pos.push(...v); nor.push(1, 0, 0); } glass.setAttribute("position", new BufferAttribute(Float32Array.from(pos), 3)); glass.setAttribute("normal", new BufferAttribute(Float32Array.from(nor), 3)); const pane = new Mesh(glass, paneStuff()); pane.renderOrder = 5; scene.add(pane);
  const sign = new Mesh(new PlaneGeometry(6, 0.75), new MeshBasicMaterial({ map: signOf("Lift to the street"), transparent: true, depthWrite: false })); sign.material.color.setScalar(1.5); sign.position.set(half - 3.2, 4.9, 0); sign.rotation.y = -Math.PI / 2; sign.renderOrder = 6; scene.add(sign);
  const light = new DirectionalLight(new Color(1, 0.96, 0.9), 2.1), s = it.wide + 3; light.position.set(5, 34, 8); light.castShadow = true; light.shadow.mapSize.set(2048, 2048); light.shadow.bias = -0.0004; light.shadow.normalBias = 0.04; Object.assign(light.shadow.camera, { left: -half - 2, right: half + 2, top: s, bottom: -s, near: 8, far: 50 }); light.shadow.camera.up.set(0, 0, 1); scene.add(light, light.target); for (const k of [-0.5, 0.5]) { const soft = new PointLight(new Color(1, 0.95, 0.88), 60, 30, 2); soft.position.set(k * half, it.high + it.r * 0.6, 0); scene.add(soft); }
  // (Its roof would keep all of that light out: only what stands on the deck throws a shadow.)
  hall.castShadow = false; let ship = null, stands = null;
  if (craft) {
    ship = createStanding(craft.make); ship.legs(1); ship.group.scale.setScalar(METRES); ship.group.rotation.y = -Math.PI / 2; ship.group.position.set(-1, ship.stand * METRES, 0); scene.add(ship.group); ship.group.updateMatrixWorld(true); stands = { long: ship.long * METRES, half: ship.half * METRES, x: -1 };
  }
  // What stops somebody on foot: the hull, its legs, and all that stands about. (Read off what is drawn.)
  const into = (solid) => {
    const net = (mesh) => { const g = mesh.geometry, from = g.attributes.position, at = new Float32Array(from.count * 3), v = new Vector3(); for (let n = 0; n < from.count; n += 1) { v.fromBufferAttribute(from, n).applyMatrix4(mesh.matrixWorld); at.set([v.x, v.y, v.z], n * 3); } return { position: at, stuff: new Float32Array(from.count * 4), index: g.index ? g.index.array : Uint32Array.from({ length: from.count }, (_, n) => n) }; };
    const { position, stuff } = shape.attributes; solid.add({ position: position.array, stuff: stuff.array, index: shape.index.array }); if (ship) for (const mesh of ship.hull) if (!mesh.isInstancedMesh) solid.add(net(mesh)); if (ship) for (const [fx, fz] of ship.feet) { const v = new Vector3(fx, 0, fz).applyMatrix4(ship.group.matrixWorld); solid.post(v.x, v.z, 0.3); }
    for (const e of [-1, 1]) { solid.line(-half, e * (it.wide - 0.25), half, e * (it.wide - 0.25)); solid.line(e * (half - 0.3), -it.wide, e * (half - 0.3), it.wide); } return solid;
  };
  let shaded = false;
  return {
    scene, ...it, ship: stands, into, lift: { x: half - 3.2, z: 0 }, town: scene, bend: (v) => v,
    see([x, y, z_], turn, up) { camera.position.set(x, y, z_); camera.rotation.set(up, -turn, 0, "YXZ"); camera.updateMatrixWorld(); },
    stand() {},
    render(seconds = 0, fresh = false) { if (beyond) { if (beyond.parent !== scene) scene.add(beyond); beyond.position.copy(camera.position); beyond.material.uniforms.spin.value = 0; beyond.material.uniforms.how.value = HALL; } if (fresh || !shaded) { house.renderer.shadowMap.needsUpdate = true; shaded = true; } return house.draw(scene); },
    dispose() { if (beyond?.parent === scene) scene.remove(beyond); ship?.dispose(); emptied(scene); },
  };
};
