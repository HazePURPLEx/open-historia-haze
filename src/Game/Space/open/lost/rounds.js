/*! Open Historia — who still goes his rounds on the lost world © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Rows of empty beds stand under the open sky. A tall machine goes from one to the next, bends over it, does with its hands what it was made to do for whoever lay there, and goes on; there has been nobody for ages.
// Round an empty pen whose gate stands open walks its guard. And in a row of docks others wait with their heads sunk for a word that never comes, while one of them goes along the row and looks each over. Their bodies are files like those of the animals (life/wild/bring.js, scripts/space-age/life/wild/README.md), and they walk as those do (life/wild/gait.js).
import { CircleGeometry, Group, InstancedMesh, Matrix4, Skeleton, SkinnedMesh } from "three";
import { bringThing } from "../../life/wild/bring.js";
import { createGait } from "../../life/wild/gait.js";
import { blobStuff } from "../../life/wild/scene.js";
import { wildStuff } from "../../life/wild/stuff.js";

/** The beds of a ward, from its middle: [x, z, turn]. An aisle runs along x between their feet. */
export const BEDS = Object.freeze([-1, 1].flatMap((side) => [-2.5, -1.5, -0.5, 0.5, 1.5, 2.5].map((n) => [n * 3, side * 2.6, side < 0 ? 0 : Math.PI])));
const BESIDE = 1.12, OUT = 3.4, HALF = Math.PI / 2;
/** The docks of a row, along x from its middle; the last one's own is empty, for he is the one who goes. */
export const DOCKS = Object.freeze([0, 1, 2, 3, 4, 5, 6, 7].map((n) => (n - 3.5) * 2.1));
/** Half of the pen, along x and z. */
export const PEN = Object.freeze([9, 6]);
// `round`: where each goes, from the middle of its place: { x, z, and, where it stays, `to` (which way it looks) and `care` (seconds) }; `tall`: metres; `pace`, `spin`: how fast it goes and turns; `each`: how many to a place, evenly apart; `most`: how many are drawn at all; `wide`: how close he can come; `waits`: where those stand who go nowhere.
const WHO = Object.freeze({
  // (To each bed in turn, in beside it, and out into the aisle again.)
  nurse: { tall: 2.25, pace: 0.85, spin: 1.7, each: 2, most: 4, wide: 0.5, round: [...BEDS.slice(0, 6), ...BEDS.slice(6).reverse()].flatMap(([x, z], n) => [{ x: x + BESIDE, z: 0 }, { x: x + BESIDE, z: z * 0.94, to: -HALF, care: 7 + ((n * 5) % 7) }, { x: x + BESIDE, z: 0 }]) },
  keeper: { tall: 2.05, pace: 0.9, spin: 1.9, each: 1, most: 8, wide: 0.5, waits: DOCKS.slice(0, -1).map((x) => ({ x, z: 0, to: 0, up: 0.11 })), round: [...DOCKS, ...DOCKS.slice(1, -1).reverse()].map((x, n) => ({ x, z: 1.75, to: Math.PI, care: 4 + ((n * 3) % 5) })) },
  // (Along each side, and at each corner it stops and looks out over what it guards against.)
  guard: { tall: 3.3, pace: 1.05, spin: 1.1, each: 1, most: 2, wide: 1.1, round: [[1, 1, Math.PI / 4], [1, -1, 3 * Math.PI / 4], [-1, -1, -3 * Math.PI / 4], [-1, 1, -Math.PI / 4]].map(([a, b, to]) => ({ x: a * (PEN[0] + OUT), z: b * (PEN[1] + OUT), to, care: 6 })) },
});
const SEEN = 230, FINE = [24, 75], TAU = Math.PI * 2, nearer = (from, to) => ((to - from + Math.PI) % TAU + TAU) % TAU - Math.PI;

/** `all`: what the picture of a place shares (walk/scene.js); `name`: which of WHO. `places(rows, height)`: where theirs lie round him, the nearest first, [{ key, x, z, turn }], and how high the ground is; `moves(dt, him)`: they go on; `stand`: where each is now, [x, z, r]. */
export const createRounds = ({ all, name }) => {
  const { tall: TALL, pace: PACE, spin: SPIN, each: EACH, most: MOST, wide: WIDE, round: ROUND, waits: WAITS = [] } = WHO[name], group = new Group(), night = { value: 1 }, held = [], actors = [], round = new CircleGeometry(1, 20).rotateX(-Math.PI / 2), blobs = new InstancedMesh(round, blobStuff(), MOST), put = new Matrix4(); blobs.frustumCulled = false; blobs.count = 0; blobs.renderOrder = 2; group.add(blobs); held.push(round, blobs.material, blobs); let ready = false, gone = false, rows = [], height = () => 0;
  const comes = bringThing(name).then((it) => {
    if (gone) return; const stuff = wildStuff(all, it, { night, many: false }), k = TALL / (it.high.y - it.low.y); held.push(stuff);
    for (let n = 0; n < MOST; n += 1) { const gait = createGait(name, it.bones), holds = new Group(), inner = new Group(), mesh = new SkinnedMesh(it.fine[0], stuff); inner.add(gait.root, mesh); inner.scale.setScalar(k); inner.position.y = -it.low.y * k; holds.add(inner); holds.updateMatrixWorld(true); const skeleton = new Skeleton(gait.bones); mesh.bind(skeleton, mesh.matrixWorld); held.push(skeleton); mesh.frustumCulled = false; mesh.receiveShadow = true; holds.visible = false; group.add(holds); actors.push({ gait, holds, mesh, fine: it.fine, k, on: "", ward: null }); }
    ready = true; give();
  }).catch((error) => { console.warn("[lost]", error); ready = true; });
  // Who has gone out of sight takes up the round of a place that has come into it.
  const give = () => {
    const wanted = rows.slice(0, MOST / (EACH + WAITS.length)).flatMap((ward) => Array.from({ length: EACH + WAITS.length }, (_, n) => ({ on: `${ward.key}:${n}`, ward, n }))), free = actors.filter((one) => !wanted.some(({ on }) => on === one.on));
    for (const { on, ward, n } of wanted) { const old = actors.find((one) => one.on === on); if (old) { old.ward = ward; continue; } const one = free.pop(); if (!one) continue; const spot = WAITS[n - EACH]; if (spot) { Object.assign(one, { on, ward, waits: true, x: spot.x, z: spot.z, turn: spot.to, up: spot.up }); continue; } const at = Math.floor((n * ROUND.length) / EACH) + 1; Object.assign(one, { on, ward, waits: false, up: 0, at, x: ROUND[at].x, z: ROUND[at].z, turn: ROUND[at].to, left: 2 + 4 * n, cares: 1, speed: 0 }); }
    for (const one of free) Object.assign(one, { on: "", ward: null }).holds.visible = false;
  };
  // (How much higher the ground is under a foot than under its middle, in its own measure.)
  const under = (one) => { const { ward, k } = one, turn = one.turn + ward.turn, c = Math.cos(turn), s = Math.sin(turn), C = Math.cos(ward.turn), S = Math.sin(ward.turn), X = ward.x + C * one.x + S * one.z, Z = ward.z - S * one.x + C * one.z, y = height(X, Z); return (x, z) => Math.max(-0.12, Math.min(0.12, (height(X + (c * x + s * z) * k, Z + (c * z - s * x) * k) - y) / k)); };
  const goes = (one, dt) => {
    if (one.waits) { one.gait.pose(dt, { speed: 0, turn: 0, waits: 1 }); return; }
    const to = ROUND[one.at], dx = to.x - one.x, dz = to.z - one.z, far = Math.hypot(dx, dz); let spin = 0, speed = 0, busy = false;
    const turn = (aim) => { const by = nearer(one.turn, aim); spin = Math.max(-SPIN, Math.min(SPIN, by * 3)); one.turn += Math.max(-Math.abs(by), Math.min(Math.abs(by), spin * dt)); return Math.abs(by); };
    if (far > 0.03) { if (turn(Math.atan2(dx, dz)) < 0.35) { speed = Math.min(PACE, 0.25 + far * 1.6); const by = Math.min(far, speed * dt); one.x += (dx / far) * by; one.z += (dz / far) * by; } }
    else if (to.care && one.left > 0) { if (turn(to.to) < 0.06) { one.left -= dt; busy = one.left > 1.2; } }
    else { one.at = (one.at + 1) % ROUND.length; one.left = ROUND[one.at].care || 0; }
    one.speed += (speed - one.speed) * (1 - Math.exp(-6 * dt)); one.cares += ((busy ? 1 : 0) - one.cares) * (1 - Math.exp(-1.6 * dt)); one.gait.pose(dt, { speed: one.speed / one.k, turn: spin, cares: one.cares, ground: under(one) });
  };
  const place = (one, him) => { const { ward } = one, c = Math.cos(ward.turn), s = Math.sin(ward.turn), x = ward.x + c * one.x + s * one.z, z = ward.z - s * one.x + c * one.z, d = Math.hypot(x - him.x, z - him.z); one.at_ = [x, z]; one.holds.visible = d < SEEN; if (!one.holds.visible) return; one.holds.position.set(x, height(x, z) + one.up, z); one.holds.rotation.y = one.turn + ward.turn; one.mesh.geometry = one.fine[d < FINE[0] ? 0 : d < FINE[1] ? 1 : 2]; };
  return {
    group, comes, get ready() { return ready; }, places(next, high) { rows = next; height = high; if (ready) give(); },
    moves(dt, him) { if (!ready) return; for (const one of actors) if (one.ward) { if (dt > 0) goes(one, Math.min(0.1, dt)); place(one, him); } let n = 0; for (const one of actors) if (one.ward && one.holds.visible) { const { x, y, z } = one.holds.position; blobs.setMatrixAt(n++, put.makeScale(TALL * 0.28, 1, TALL * 0.28).setPosition(x, y + 0.03, z)); } blobs.count = n; blobs.instanceMatrix.needsUpdate = true; },
    get stand() { return actors.filter((one) => one.ward && one.at_).map((one) => [...one.at_, WIDE]); }, dispose() { gone = true; for (const one of held) one.dispose(); },
  };
};
