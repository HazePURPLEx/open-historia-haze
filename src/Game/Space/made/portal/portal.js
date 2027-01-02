/*! Open Historia — made worlds: a great portal of the Liss, put together © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// `createPortal` gives { group, set }: `set({ open, seconds })` has it at rest (0), opening, or open (1). What it takes is told in its own kilometres (shapes.js WIDE); `group.scale` makes it as large as it is to be, and `wide` says the same to the patterns on it.
import { CircleGeometry, Group, InstancedMesh, Matrix4, Mesh, Quaternion, Vector3 } from "three";
import { hash } from "../noise.js";
import { beamLook, beamShape, builtLook, doorLook, sharedOf } from "./look.js";
import { gardenShape, heartOf, HINGE, MANY, onShell, pierShape, poseOf, ringShape, shellShape, spireShape, standsOn, TURN, wayOf, WIDE } from "./shapes.js";

const V = (x = 0, y = 0, z = 0) => new Vector3(x, y, z), part = (a, b, v) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
/** What happens when, while it opens from 0 to 1: the shells fan out, the crystals wake, their beams meet in the middle, the door runs out to the ring. */
export const stepsOf = (open) => ({ shells: part(0, 0.55, open), awake: part(0.35, 0.68, open), reach: part(0.56, 0.68, open), door: part(0.66, 1, open) });

export const createPortal = ({ beyond = null, film = 1, fine = 1, wide = 1, all = sharedOf({ film, wide }) } = {}) => {
  const group = new Group(), built = builtLook(all), own = [], put = (shape, matrices = null) => { const mesh = matrices ? new InstancedMesh(shape, built, matrices.length) : new Mesh(shape, built); matrices?.forEach((m, n) => mesh.setMatrixAt(n, m)); mesh.castShadow = mesh.receiveShadow = true; mesh.frustumCulled = false; group.add(mesh); own.push(shape); return mesh; };
  put(ringShape(fine)); const { spires, gardens, piers } = standsOn(), about = (a) => new Quaternion().setFromAxisAngle(V(0, 0, 1), a), one = V(1, 1, 1);
  for (let kind = 0; kind < 3; kind += 1) put(spireShape(kind, fine), spires.filter((s) => s.kind === kind).map(({ a, z, long, wide: w, turn }) => { const r = WIDE.ring + WIDE.out - 0.05; return new Matrix4().compose(V(Math.cos(a) * r, Math.sin(a) * r, z), about(a).multiply(new Quaternion().setFromAxisAngle(V(1, 0, 0), turn)), V(long, long * 0.62 * w + 0.12, long * 0.62 * w + 0.12)); }));
  put(gardenShape(fine), gardens.map((a) => new Matrix4().makeRotationZ(a)));
  if (fine > 0.3) put(pierShape(fine), piers.map((a) => new Matrix4().compose(V(Math.cos(a) * WIDE.ring, Math.sin(a) * WIDE.ring, -WIDE.deep * 0.98), about(a), one)));
  // The shells: one shape for all seven, made anew while they move.
  let was = -1, shell = null; const shells = put(shellShape(0, fine), Array.from({ length: MANY }, (_, n) => new Matrix4().makeRotationZ(wayOf(n))));
  // (Between them seven smaller ones: under the great ones while it rests, and behind them, so that it is one full flower, while it is open.)
  const LOW = 0.72, lows = put(shellShape(0, fine * 0.7, true), Array.from({ length: MANY }, (_, n) => new Matrix4().makeRotationZ(wayOf(n) + TURN / MANY / 2).multiply(new Matrix4().compose(V(WIDE.ring + 0.04 - HINGE[0] * LOW, 0, 0.30 - HINGE[1] * LOW), new Quaternion(), V(LOW, LOW, LOW)))));
  const stand = (k) => { if (Math.abs(k - was) < 1e-4) return; was = k; shell = shells.geometry; shells.geometry = shellShape(k, fine); shell.dispose(); shell = lows.geometry; lows.geometry = shellShape(k, fine * 0.7, true); shell.dispose(); };
  const door = beyond ? new Mesh(new CircleGeometry(WIDE.door + 0.05, 160), doorLook(all, beyond, WIDE.door + 0.05)) : null; if (door) { door.renderOrder = 2; group.add(door); }
  const light = beamLook(all), beams = new Mesh(beamShape([]), light); beams.frustumCulled = false; beams.renderOrder = 4; group.add(beams);
  return {
    group, all, door, shells, beams,
    /** Where the crystal of one shell is, in the portal's own frame. */
    heart: (n, k) => { const [x, y, z] = heartOf(k), a = wayOf(n), c = Math.cos(a), s = Math.sin(a); return [c * x - s * y, s * x + c * y, z]; },
    set({ open = 0, seconds = 0 }) {
      const at = stepsOf(open); stand(at.shells); all.seconds.value = seconds; all.awake.value = at.awake; if (door) { door.visible = at.door > 0.001; door.material.uniforms.open.value = at.door; }
      // (Once the door stands, the crystals only hold it: their beams go to the ring beside them.)
      const holds = part(0.9, 1, open), rows = []; for (let n = 0; n < MANY; n += 1) { const h = this.heart(n, at.shells); if (at.reach > 0 && holds < 1) rows.push([h, [0, 0, 0], 0.30, (1 - holds) * (0.6 + 0.4 * at.reach)]); if (holds > 0) for (const s of [-1, 1]) { const a = wayOf(n) + (s * TURN) / MANY / 2; rows.push([h, [Math.cos(a) * WIDE.door, Math.sin(a) * WIDE.door, 0.16], 0.10, 0.34 * holds]); } }
      beams.visible = rows.length > 0; if (rows.length) { beams.geometry.dispose(); beams.geometry = beamShape(rows); light.uniforms.reach.value = holds > 0 ? 1 : at.reach; }
    },
    dispose() { for (const g of own) g.dispose(); shells.geometry.dispose(); beams.geometry.dispose(); door?.geometry.dispose(); door?.material.dispose(); built.dispose(); light.dispose(); },
  };
};
export { HINGE, hash, onShell, poseOf, Quaternion };
