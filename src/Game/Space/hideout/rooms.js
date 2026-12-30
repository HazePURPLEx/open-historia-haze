/*! Open Historia — the pirates' hideout as one walks through it: the deck his ship stands on, and the market below © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// What stations/aboard.js needs of a room, twice: both are one picture (hide.js), and the lift goes from the one to the other. It reads and writes no save.
import { Matrix3, Matrix4, Mesh, MeshBasicMaterial, PlaneGeometry, Quaternion, Vector3 } from "three";
import { METRES } from "../../../runtime/space/shipSizes.js";
import { boardOf } from "../stations/inside.js";
import { hangs, overOf } from "../stations/near.js";
import { between } from "../ground/laidOut.js";
import { createHide } from "./hide.js";
import { waySteps } from "./ways.js";
import { BERTHS, BOARD, LIFT, MENDS } from "./yard.js";

const NEAR = 3.4, FACES = 0.45, V = (x = 0, y = 0, z = 0) => new Vector3(x, y, z), RIGHT = Math.PI / 180, LOW = V(0, -0.8, 0.6).normalize();
// How the rock lies over the world it goes round: its mouth looks past the edge of that world, on the side of the Sun. (beyond.js has the picture as a station hangs there.)
const mouthOf = ({ place, mark, sun }) => {
  const a = mark.lng * RIGHT, b = mark.lat * RIGHT, [ball] = place.balls, { at, turn } = hangs(V(Math.sin(a) * Math.cos(b), Math.sin(b), Math.cos(a) * Math.cos(b)), ball.r + ball.low + overOf("lair")), to = at.clone().negate(), wide = Math.asin(Math.min(1, ball.r / to.length())), world = to.normalize().applyQuaternion(turn.clone().invert()), way = V(...sun);
  const first = new Quaternion().setFromUnitVectors(V(-1).multiplyScalar(Math.cos(wide - 0.05)).addScaledVector(LOW, Math.sin(wide - 0.05)), world), edge = V(); let best = first, most = -Infinity;
  for (let k = 0; k < 72; k += 1) { const q = new Quaternion().setFromAxisAngle(world, (k / 72) * Math.PI * 2).multiply(first); edge.set(-1, 0, 0).applyQuaternion(q); const lit = edge.addScaledVector(world, -edge.dot(world)).normalize().dot(way); if (lit > most) { most = lit; best = q; } }
  return new Matrix3().setFromMatrix4(new Matrix4().makeRotationFromQuaternion(best));
};
const nearest = (rows, x, z, y) => rows.reduce((best, one) => { const far = Math.hypot(one.at[0] - x, one.at[2] - z, (one.at[1] - y) * 2); return !best || far < best.far ? { one, far } : best; }, null).one;

/** `beyond`: beyond.js's, with the `place` and `mark` it was made of; `folk(many)`: who lives here, whoever keeps a counter first; the rest as createAboard has it. Gives { harbour, street, dispose }: its two rooms. */
export const createLair = async ({ house, craft, beyond, folk, board, base, calm = false }) => {
  house.camera.far = 1200; house.camera.updateProjectionMatrix(); if (beyond) beyond.mesh.material.uniforms.how.value = mouthOf(beyond); const keeps = {};
  const hide = await createHide({ house, beyond: beyond?.mesh, craft, base, who(all, stalls) {
    const names = folk(all.length), rows = new Map(), drinks = stalls.find((one) => one.drinks), sells = stalls.find((one) => one !== drinks), at = { bar: drinks.keeper, market: sells.keeper, mend: nearest(all, MENDS.x, MENDS.z, 0) };
    for (const one of names) if (at[one.keeps]) { const row = at[one.keeps]; rows.set(row, one); keeps[one.keeps] = one.keeps === "mend" ? { x: row.at[0], z: row.at[2] } : one.keeps === "bar" ? drinks : sells; }
    const rest = names.filter((one) => !at[one.keeps]); let n = 0; return all.map((one) => rows.get(one) || rest[n++] || null);
  } });
  const { camera } = house, { deck, market } = await between(waySteps(hide)), eye = [0, 0, 0], ship = hide.his, half = ship ? ship.half * METRES : 0;
  // His ship and those beside it: their legs, and as much of their hulls as one could walk into.
  const inWay = function* (one) { const v = V(); for (const mesh of one.hull) { if (mesh.isInstancedMesh) continue; const { attributes: { position: from }, index } = mesh.geometry, at = new Float32Array(from.count * 3); for (let n = 0; n < from.count; n += 1) v.fromBufferAttribute(from, n).applyMatrix4(mesh.matrixWorld).toArray(at, n * 3); deck.solid.add({ position: at, stuff: new Float32Array(from.count * 4), index: index ? index.array : Uint32Array.from({ length: from.count }, (_, n) => n) }); yield; } for (const [x, z] of one.feet) { v.set(x, 0, z).applyMatrix4(one.group.matrixWorld); deck.solid.post(v.x, v.z, 0.3); } };
  for (const one of hide.standing) await between(inWay(one)); await between(deck.solid.work());
  const paper = new Mesh(new PlaneGeometry(2.4, 1.69), new MeshBasicMaterial({ map: boardOf(board) })); paper.material.color.setScalar(0.8); paper.position.set(BOARD.x + 0.08, 1.75, BOARD.z); paper.rotation.y = Math.PI / 2; hide.scene.add(paper);
  let waits = 0; const crowd = { get all() { return hide.crew.people.all; }, dispose() {}, step(dt) { hide.step(dt, calm); waits -= dt; if (waits > 0) return; waits = FACES; void hide.crew.near([eye[0], eye[1] - 1.7, eye[2]], { ahead: [Math.sin(-camera.rotation.y), -Math.cos(camera.rotation.y)] }).catch((error) => console.warn("[hideout] somebody could not be fetched", error)); } };
  const drawn = (ground) => ({
    scene: hide.scene, ship: ship ? { long: ship.long * METRES, half, x: BERTHS.own.x } : null, bend: ([x, y, z]) => [x, y + ground(x, z), z], stand() {}, dispose() {},
    see([x, y, z], turn, up) { eye[0] = x; eye[1] = y; eye[2] = z; camera.position.set(x, y, z); camera.rotation.set(up, -turn, 0, "YXZ"); camera.updateMatrixWorld(); },
    board(rows) { paper.material.map.dispose(); paper.material.map = boardOf(rows); }, render: () => hide.render(),
  });
  const room = (name, way, from, back, spots) => ({ name, draw: drawn(way.ground), solid: way.solid, ground: way.ground, people: crowd, from, back, spots, fill: () => hide.crew.near([from.x, way.ground(from.x, from.z), from.z]) }), at = (what) => (keeps[what] ? [{ what, x: keeps[what].x, z: keeps[what].z, r: NEAR }] : []);
  return {
    hide, harbour: room("harbour", deck, { x: 163, z: 16, turn: -0.95 }, { x: LIFT.x + 1.2, z: LIFT.z, turn: Math.PI / 2 }, [{ what: "lift", x: LIFT.x, z: LIFT.z, r: 4 }, { what: "jobs", x: BOARD.x + 1, z: BOARD.z, r: NEAR }, ...at("mend"), ...(ship ? [{ what: "ship", x: BERTHS.own.x, z: BERTHS.own.z, r: half + 3 }] : [])]),
    street: room("street 0", market, { x: LIFT.x - 3, z: LIFT.z, turn: -Math.PI / 2 }, { x: LIFT.x - 3, z: LIFT.z, turn: -Math.PI / 2 }, [{ what: "lift", x: LIFT.x, z: LIFT.z, r: 4 }, ...at("bar"), ...at("market")]),
    dispose() { for (const one of hide.standing) one.dispose(); hide.dispose(); },
  };
};
