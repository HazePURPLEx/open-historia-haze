/*! Open Historia — the harbour of a station from inside: his ship at its true size, and a deck to walk round it © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// As large as look.js draws it from outside (HARBOURS): a round hall with a flat deck in it, its mouth at -x shut with glass, and the lift to the street at +x. Metres, y up,
// drawn by the same house as the street (inside.js). His ship is the very one he flies, on its legs, as long as shipSizes.js says.
import { BufferAttribute, BufferGeometry, Color, DirectionalLight, HemisphereLight, Matrix4, Mesh, MeshBasicMaterial, PlaneGeometry, PointLight, Quaternion, Raycaster, Scene, Vector3 } from "three";
import { METRES } from "../../../runtime/space/shipSizes.js";
import { createStanding } from "../land/ship.js";
import { circle, builder, KIND } from "../walk/shapes.js";
import { heap, partsOf } from "../parts/parts.js";
import { createPower } from "../parts/power.js";
import { createStuff } from "../walk/stuff.js";
import { createLamplight, shaftsOf } from "../human/lamplight.js";
import { emptied, paneStuff, signOf } from "./inside.js";
import { HALL } from "./beyond.js";
import { HARBOURS, LOOKS } from "./look.js";
import { POWER, standsOf, wallOf } from "./stands.js";
import { tonesOf } from "./tones.js";
import { casedLamp, createSteel, liftFoot, STEEL } from "./plates.js";
import { joinsReady } from "../zoom/madeReady.js";

const { metal } = KIND, { deck, plate, grate, mark, hazard, cased } = STEEL, LIT = 2.2;
/** Its measures: { r: how far its wall is from its middle line, long, wide: half of the deck, high: of the middle line over the deck }. */
export const hallOf = (size) => { const { r, deep } = HARBOURS[size], round = r * 0.8, wide = round * 0.82; return { r: round, long: deep, wide, high: Math.sqrt(round * round - wide * wide) }; };

// And on the wall between two ribs: [what, how far round (as wallOf counts), how far to the side, how large], one bay after another.
const HANGS = [[["works-pipes", 0.075, 0, 1.7], ["vent", 0.2, 0, 1.5]], [["grille", 0.07, 0, 1.5]], [["canister", 0.07, -0.6, 1.4], ["canister-dark", 0.07, 0.6, 1.4], ["fan", 0.215, 0, 1.6]], [["works", 0.075, 0, 1.9]], [["valve", 0.07, -0.7, 1.4], ["works", 0.07, 0.7, 1.4], ["vent", 0.2, 0, 1.5]]];
const hangsOf = ({ ribs }) => ribs.slice(1).flatMap((x, n) => [0, 1].flatMap((s) => HANGS[(n + s * 2) % HANGS.length].map(([name, round, aside, scale]) => ({ name, m: s ? 1 - round : round, up: s ? -1 : 1, x: (ribs[n] + x) / 2 + aside, scale }))));
const built = (it, { wall: WHITE, foot: GREY, dark: DARK, frame: TIN, rib: RIB, line: BRASS, deck: DECK, grate: GRATE, end: END, shaft, pipes }) => {
  const { r, long, wide, high } = it, b = builder(), half = long / 2, { at, out, round, ribs } = wallOf(it), many = 56, line = (kind, hex, x0, x1, z0, z1, y = 0.012) => b.quad([[x0, y, z1], [x1, y, z1], [x1, y, z0], [x0, y, z0]], kind, hex);
  // The deck, with a grating along both walls, a bright line round where a ship stands, and stripes where one should look out.
  const edge = wide - 0.75, a = half - 5, c = wide - 3.2; line(deck, DECK, -half, half, -edge, edge, 0);
  for (const s of [-1, 1]) { line(grate, GRATE, -half, half, Math.min(s * edge, s * wide), Math.max(s * edge, s * wide), 0); b.box(0, s * edge, half, 0.05, -0.05, 0.03, cased, RIB); line(mark, BRASS, -a, a, s * c - 0.09, s * c + 0.09); line(mark, BRASS, s * a - 0.09, s * a + 0.09, -c, c); }
  line(hazard, BRASS, -half + 0.35, -half + 1.05, -edge, edge); line(hazard, BRASS, half - 5.1, half - 4.5, -2.2, 2.2);
  // The round wall in plates, darker at the foot; ribs; and what runs along between them: pipes, and a tray of cables.
  const rows = Math.round(round / 2.4), cols = Math.round(long / 2.2), foot = 2 / rows; for (const [from, to, hex] of [[0, foot, GREY], [foot, 1 - foot, WHITE], [1 - foot, 1, GREY]]) b.sheet((u, v) => { const [z, y] = at(from + (to - from) * u); return [-half + long * v, y, z]; }, Math.max(4, Math.round((to - from) * many)), 1, plate, hex, { skin: (u, v) => [(from + (to - from) * u) * rows + 1e-4, v * cols] });
  for (const x of ribs) for (let n = 0; n < many; n += 1) { const [p, q] = [n / many, (n + 1) / many], ring = (k, w) => [p, q].map((m) => { const [z, y] = at(m, k); return [x + w, y, z]; }), k = 1 - 0.42 / r, [[a0, a1], [b0, b1], [c0, c1], [d0, d1]] = [ring(1, -0.26), ring(k, -0.16), ring(k, 0.16), ring(1, 0.26)]; for (const [e0, e1, f0, f1] of [[a0, a1, b0, b1], [b0, b1, c0, c1], [c0, c1, d0, d1]]) b.quad([e0, e1, f1, f0], cased, RIB); }
  for (const s of [0, 1]) for (const [n, off, thick, hex] of [[0.135, 0.3, 0.15, pipes[0]], [0.152, 0.24, 0.07, pipes[1]], [0.163, 0.24, 0.07, pipes[2]], [0.3, 0.26, 0.11, pipes[3]]]) { const [z, y] = at(s ? 1 - n : n, 1 - off / r); b.bar([-half, y, z], [half, y, z], thick, thick > 0.1 ? metal : cased, hex, { sides: 12 }); for (const x of ribs) b.bar([x - 0.34, y, z], [x + 0.34, y, z], thick + 0.045, metal, DARK, { sides: 12 }); }
  // (What hangs on the wall sits on a plate of its own, and a pipe goes up from the low ones to those that run along.)
  for (const { m, up, x, scale } of hangsOf({ ribs })) { const tall = (0.62 * scale) / round, w = 0.72 * scale, k = 1 - 0.07 / r, [[z0, y0], [z1, y1]] = [at(m - tall * up, k), at(m + tall * up, k)]; b.quad([[x - w, y0, z0], [x - w, y1, z1], [x + w, y1, z1], [x + w, y0, z0]], cased, RIB, { both: true }); if (Math.min(m, 1 - m) < 0.1) { const [z2, y2] = at(up > 0 ? 0.135 : 0.865, 1 - 0.16 / r), [z3, y3] = at(m, 1 - 0.16 / r); for (const o of [-0.16, 0.16]) b.bar([x + o * scale, y3, z3], [x + o * scale, y2, z2], 0.06, metal, pipes[0], { sides: 10 }); } }
  // The lamps, in their cases.
  for (let n = 1; n < ribs.length; n += 1) for (const turn of [0.33, 0.44, 0.56, 0.67]) { const [z, y] = at(turn, 1 - 0.24 / r); casedLamp(b, [ribs[n - 1] + 1.1, y, z], [ribs[n] - 1.1, y, z], out(turn), { wide: 0.5 }); }
  // The end with the lift in it, and the other with the frame of its glass.
  for (let n = 0; n < many; n += 1) { const [z0, y0] = at(n / many), [z1, y1] = at((n + 1) / many); b.quad([[half, 0, z0], [half, y0, z0], [half, y1, z1], [half, 0, z1]], plate, y0 > 0 ? END : GREY, { both: true }); }
  const across = (y, off) => Math.sqrt(Math.max(0, r * r - (y - high) ** 2)) - off; for (const y of [5.6, high + r * 0.45]) b.box(half - 0.2, 0, 0.2, across(y, 0.3), y, y + 0.45, cased, RIB); for (const s of [-1, 1]) b.box(half - 0.2, s * 5.2, 0.2, 0.22, 0, high + r * 0.45, cased, RIB);
  for (let k = -2; k <= 2; k += 1) { const z = (k * wide) / 2.6, top = high + Math.sqrt(r * r - z * z) - 0.3; b.box(-half, z, 0.16, 0.14, 0, top, metal, TIN); } for (const y of [0.05, high * 0.75, high + r * 0.4]) b.box(-half, 0, 0.18, across(y, 0.2), y, y + 0.28, metal, TIN);
  // The lift: a round shaft that stands out of the wall, open towards the deck.
  const x = half - 0.3; liftFoot(b, x, 2.6, 4.2, [-1], { hex: shaft, dark: RIB, band: BRASS }); b.block(circle(x, 0, 2.92, 48), 4.2, 4.5, cased, RIB, { under: true });
  line(plate, GREY, -half, half, -wide, wide, -0.05); return b.done();
};
/** Everything of the shared parts in it: { crates, metal }, rows for parts.js `heap`. */
const furnished = (it, crates, wares) => {
  const { wide, long } = it, half = long / 2, { at, out, ribs } = wallOf(it), basis = new Matrix4(), X = new Vector3(), Y = new Vector3(), Z = new Vector3();
  const hanging = hangsOf({ ribs }).map(({ name, m, x, scale }) => { const [z, y] = at(m, 1 - 0.07 / it.r); Z.set(...out(m)); Y.set(0, 1, 0).addScaledVector(Z, -Z.y).normalize(); X.crossVectors(Y, Z); return { part: wares.get(name), at: [x, y, z], more: new Quaternion().setFromRotationMatrix(basis.makeBasis(X, Y, Z)), scale }; });
  for (const s of [-1, 1]) hanging.push({ part: wares.get("fan"), at: [half - 0.02, 3.2, s * (wide * 0.62)], turn: -Math.PI / 2, scale: 2.6 }, { part: wares.get("grille"), at: [half - 0.02, 3.2, s * 4], turn: -Math.PI / 2, scale: 1.2 });
  return { crates: heap(standsOf(it, crates)), metal: heap(hanging) };
};

/** `calm`: nothing in it flickers (Reduce motion). `look`: whose harbour it is (look.js LOOKS). `craft`: what fly/scene.js craftOf has, or null where no ship of his lies here. Gives what createInside does, and `ship`: { long, half (of its width), top } in metres, or null. A step at a time (ground/laidOut.js `between`). */
export const makeHall = function* ({ house, size, craft = null, beyond = null, calm = false, look = "" }) {
  const it = hallOf(size), tones = tonesOf(LOOKS[look]), { camera } = house, scene = new Scene(); yield; const shape = tones.hall ? tones.hall(it, wallOf(it)) : built(it, tones); yield; const hall = new Mesh(shape, tones.stuff ? createStuff(house.all, { extra: tones.stuff }) : createSteel(house.all)), half = it.long / 2; yield; hall.castShadow = hall.receiveShadow = true; hall.frustumCulled = false; scene.add(hall); scene.environment = house.env; scene.environmentIntensity = 0.34; scene.add(new HemisphereLight(tones.soft ? new Color(...tones.fill).multiplyScalar(tones.soft) : 0x000000, new Color(...tones.fill), 0.8)); // (What the bright deck throws up again: under the ship it would be black.)
 
  const pos = [], nor = [], z = it.r * 0.99, glass = new BufferGeometry(); for (const v of [[-half, 0, -z], [-half, 0, z], [-half, it.high + z, z], [-half, 0, -z], [-half, it.high + z, z], [-half, it.high + z, -z]]) { pos.push(...v); nor.push(1, 0, 0); } glass.setAttribute("position", new BufferAttribute(Float32Array.from(pos), 3)); glass.setAttribute("normal", new BufferAttribute(Float32Array.from(nor), 3)); const pane = new Mesh(glass, paneStuff()); pane.renderOrder = 5; scene.add(pane);
  const sign = new Mesh(new PlaneGeometry(6, 0.75), new MeshBasicMaterial({ map: signOf("Lift to the street", tones.ink.sign), transparent: true, depthWrite: false })); sign.material.color.setScalar(1.5); sign.position.set(half - 3.2, 4.9, 0); sign.rotation.y = -Math.PI / 2; sign.renderOrder = 6; scene.add(sign);
  const light = new DirectionalLight(new Color(...(tones.hall ? tones.day : [1, 0.95, 0.87])), 0.85), s = it.wide + 3; light.position.set(5, 34, 8); light.castShadow = true; light.shadow.mapSize.set(2048, 2048); light.shadow.bias = -0.0004; light.shadow.normalBias = 0.04; Object.assign(light.shadow.camera, { left: -half - 2, right: half + 2, top: s, bottom: -s, near: 8, far: 50 }); light.shadow.camera.up.set(0, 0, 1); scene.add(light, light.target); 
  // Each pair of lamps under the roof throws a pool on the deck, with darker floor between them; the fire of the power plant lights the corner it stands in.
  const pools = Math.max(2, Math.min(3, Math.round(it.long / 16))), high = it.high + it.r * 0.8, [atX, , atZ] = POWER.at(it), pool = (n, e) => ({ at: [-half + (it.long * (n + 0.5)) / pools, high, e * it.r * 0.42], colour: tones.pool, reach: high * 2.2, spread: 0.31 });
  const over = Array.from({ length: pools }, (_, n) => [pool(n, -1), pool(n, 1)]).flat(); scene.add(shaftsOf(over, { long: high, much: 0.15, ...(tones.air && { hue: tones.air }) }));
  const lamplight = createLamplight([...over, { at: [atX - 3.4, 3.2, atZ - 3], colour: tones.fire ? tones.fire.map((v) => v * 2.3) : [2.8, 1, 0.2], reach: it.long * 0.55, round: true }], { shaded: true });
  // (Its roof would keep all of that light out: only what stands on the deck throws a shadow.)
  hall.castShadow = false; let ship = null, stands = null;
  if (craft) {
    yield; ship = createStanding(craft.make); ship.legs(1); ship.group.scale.setScalar(METRES); ship.group.rotation.y = -Math.PI / 2; ship.group.position.set(-1, ship.stand * METRES, 0); scene.add(ship.group); ship.group.updateMatrixWorld(true); stands = { long: ship.long * METRES, half: ship.half * METRES, x: -1 };
  }
  // The crates, the machines and what hangs on the walls come a moment later, out of their files.
  let gone = false, fresh_ = false; let power = null; const furniture = []; const ready = tones.hall ? Promise.resolve() : Promise.all([partsOf("crates"), partsOf("metal"), createPower({ calm, bright: 0.67, hue: tones.fire })]).then(([crates, wares, its]) => { if (gone) { its.dispose(); return; } power = its; power.body.material.color.setScalar(LIT * 0.67); power.group.position.set(...POWER.at(it)); power.group.rotation.y = POWER.turn; scene.add(power.group); power.group.updateMatrixWorld(true); const made = furnished(it, crates, wares); for (const [shape_, stuff] of [[made.crates, crates.stuff()], [made.metal, wares.stuff()]]) { const mesh = new Mesh(shape_, stuff); stuff.color.setRGB(...tones.tint).multiplyScalar(LIT); stuff.metalness = 0.4; mesh.castShadow = mesh.receiveShadow = true; mesh.frustumCulled = false; furniture.push(mesh); scene.add(mesh); } fresh_ = true; }).catch((e) => console.warn("The harbour's parts:", e)).then(() => { if (!gone) lamplight.over(scene); });
  // What stops somebody on foot: the hull, its legs, and all that stands about. (Read off what is drawn.)
  const into = (solid) => {
    const net = (mesh) => { const g = mesh.geometry, from = g.attributes.position, at = new Float32Array(from.count * 3), v = new Vector3(); for (let n = 0; n < from.count; n += 1) { v.fromBufferAttribute(from, n).applyMatrix4(mesh.matrixWorld); at.set([v.x, v.y, v.z], n * 3); } return { position: at, stuff: new Float32Array(from.count * 4), index: g.index ? g.index.array : Uint32Array.from({ length: from.count }, (_, n) => n) }; };
    const { position, stuff } = shape.attributes; solid.add({ position: position.array, stuff: stuff.array, index: shape.index.array }); if (ship) for (const mesh of ship.hull) if (!mesh.isInstancedMesh) solid.add(net(mesh)); if (ship) for (const [fx, fz] of ship.feet) { const v = new Vector3(fx, 0, fz).applyMatrix4(ship.group.matrixWorld); solid.post(v.x, v.z, 0.3); }
    for (const e of [-1, 1]) { solid.line(-half, e * (it.wide - 0.25), half, e * (it.wide - 0.25)); solid.line(e * (half - 0.3), -it.wide, e * (half - 0.3), it.wide); } ready.then(() => { if (furniture[0]) solid.add(net(furniture[0])); if (power) solid.add(net(power.body)); }); return solid;
  };
  const torch = ship ? new PointLight(0xa8c8ff, 0, 6, 1.6) : null; if (torch) scene.add(torch);
  let shaded = false;
  return {
    scene, tones, ...it, ship: stands, into, /** Once all that stands about is there. */ ready, /** How high his ship is over the deck there; Infinity beside it. */ over: (x, z) => { const [hit] = ship ? new Raycaster(new Vector3(x, 0.4, z), new Vector3(0, 1, 0), 0, 12).intersectObjects(ship.hull.filter((mesh) => !mesh.isInstancedMesh), false) : []; return hit ? hit.point.y : Infinity; }, /** Something new stands there. */ fresh() { fresh_ = true; }, /** Settles once `group`, which stands there unseen, can be seen without a stop. */ joins(group) { lamplight.over(group); return joinsReady(house.renderer, scene, camera, group, { gone: () => gone }); }, /** The lamp of whoever mends his ship (hands.js), dark until then: with one more all of the hall would have to be made ready again. */ torch, lift: { x: half - 3.2, z: 0 }, town: scene, bend: (v) => v,
    see([x, y, z_], turn, up) { camera.position.set(x, y, z_); camera.rotation.set(up, -turn, 0, "YXZ"); camera.updateMatrixWorld(); },
    stand() {},
    render(seconds = 0, fresh = false) { power?.step(house.all.seconds.value); if (beyond) { if (beyond.parent !== scene) scene.add(beyond); beyond.position.copy(camera.position); beyond.material.uniforms.spin.value = 0; beyond.material.uniforms.how.value = HALL; } if (fresh || fresh_ || !shaded) { lamplight.over(scene); fresh_ = false; house.renderer.shadowMap.needsUpdate = true; shaded = true; } return house.draw(scene); },
    dispose() { gone = true; if (beyond?.parent === scene) scene.remove(beyond); power?.dispose(); ship?.dispose(); emptied(scene); },
  };
};
