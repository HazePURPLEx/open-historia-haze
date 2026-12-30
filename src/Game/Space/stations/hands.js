/*! Open Historia — those who work in the harbour of a station: one pushes a cart, one is at the ship © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// They are people.js's people. What each does there is `acts` on their row: `step(one, dt, me)` instead of standing or strolling, `pose(x, one)` on top of how they stand or walk. In metres, as hall.js has them.
import { AdditiveBlending, CanvasTexture, Group, Mesh, PointLight, Sprite, SpriteMaterial } from "three";
import { hand, strideOf } from "../arms/gait.js";
import { CL, N, NN } from "../../../SceneMaker/js/move/rig.js";
import { heap, partsOf } from "../parts/parts.js";
import { builder, KIND } from "../walk/shapes.js";
import { breathe } from "../ground/laidOut.js";
import { createStuff } from "../walk/stuff.js";
import { createSteel, STEEL } from "./plates.js";

const RAD = Math.PI / 180, turned = (a) => Math.atan2(Math.sin(a), Math.cos(a)), wayOf = (turn) => [Math.sin(turn), -Math.cos(turn)];
// The cart, its front at -z: how far its middle and whoever pushes it are from the point they turn about.
const AHEAD = 0.62, BEHIND = 0.56, PACE = 0.95, ROUND = 1.3;
const cartShape = () => {
  const b = builder(), { metal } = KIND, { cased, mark } = STEEL; b.box(0, 0, 0.37, 0.62, 0.24, 0.31, cased, "#c79a3f"); b.box(0, 0, 0.33, 0.58, 0.31, 0.325, STEEL.deck, "#6c757c"); for (const s of [-1, 1]) { b.box(s * 0.355, 0, 0.015, 0.62, 0.31, 0.38, metal, "#33383d"); b.bar([s * 0.3, 0.28, 0.58], [s * 0.3, 1, 0.76], 0.018, metal, "#9aa1a6", { sides: 10 }); for (const e of [-1, 1]) { b.bar([s * 0.29 - 0.03, 0.1, e * 0.45], [s * 0.29 + 0.03, 0.1, e * 0.45], 0.1, metal, "#22262a", { sides: 16 }); b.box(s * 0.29, e * 0.45, 0.025, 0.045, 0.1, 0.24, metal, "#747b81"); } }
  b.bar([-0.3, 1, 0.76], [0.3, 1, 0.76], 0.02, metal, "#22262a", { sides: 12 }); b.box(0, -0.605, 0.35, 0.015, 0.31, 0.5, mark, "#c79a3f"); return b.done();
};
/** The longest straight way along the deck where a cart gets through and can be turned at both ends: [from x, to x, z], or null. */
export const laneOf = (solid, { long, wide }) => {
  const free = (x, z, r) => { const to = solid.clear(x, z, r); return Math.hypot(to.x - x, to.z - z) < 1e-3; }; let best = null;
  for (let z = 2 - wide; z <= wide - 2; z += 0.25) { let from = null; for (let x = 4 - long / 2; x <= long / 2 - 2; x += 0.5) { const open = x < long / 2 - 5 && free(x, z, 0.8); if (open && from === null) from = x; if (!open && from !== null) { let a = from, c = x - 0.5; while (a < c && !free(a, z, ROUND)) a += 0.5; while (c > a && !free(c, z, ROUND)) c -= 0.5; if (c - a > 7 && (!best || c - a > best[1] - best[0] + 1)) best = [a, c, z]; from = null; } } }
  return best;
};
const pushes = ([from, to, z], group, block) => {
  let x = from + (to - from) * 0.3, turn = Math.PI / 2, wants = turn, rests = 0, speed = 0;
  const put = (one) => { const [dx, dz] = wayOf(turn); one.x = x - dx * BEHIND; one.z = z - dz * BEHIND; block.x = x + dx * AHEAD; block.z = z + dz * AHEAD; group.position.set(block.x, 0, block.z); group.rotation.y = -turn; };
  return {
    step(one, dt, me) {
      one.seconds += dt; const [dx, dz] = wayOf(turn), far = Math.hypot(me.x - block.x, me.z - block.z), inWay = far < 1.9 && (me.x - block.x) * dx + (me.z - block.z) * dz > -0.3; let wish = 0;
      if (one.talks) { const off = turned(Math.atan2(one.talks.x - one.x, one.z - one.talks.z) - one.turn); one.turn += off * (1 - Math.exp(-dt * 5)); one.speed = speed = 0; return; }
      const back = turned(turn - one.turn); if (Math.abs(back) > 0.05) { one.turn += back * (1 - Math.exp(-dt * 6)); one.speed = speed = 0; return; }
      if (rests > 0) rests -= dt; else if (Math.abs(turned(wants - turn)) > 0.02) { if (far > 1.9) { const step = Math.min(dt * 0.95, Math.abs(turned(wants - turn))); turn += step; one.step += (0.45 * dt) / strideOf(0.45); wish = -1; } } else { turn = wants; const end = dx > 0 ? to : from; if ((end - x) * dx < 0.05) { wants = turned(turn + Math.PI); rests = 3 + 4 * one.luck; } else if (!inWay) wish = PACE * Math.min(1, 0.25 + Math.abs(end - x) / 1.2); }
      speed += (Math.max(0, wish) - speed) * (1 - Math.exp(-dt * 3)); if (speed < 0.02) speed = 0; x += dx * speed * dt; one.step += (speed * dt) / strideOf(speed); one.speed = wish < 0 ? 0.45 : speed; one.turn = turn; put(one);
    },
    pose(row, one) { if (one.talks || Math.abs(turned(turn - one.turn)) > 0.1) return; for (const k of [0, 1]) hand(row, k, [-0.02, -0.66, 0.56], { elbow: 18, bend: 14, palm: 70, shape: "curled" }); row[CL] += 5 * RAD; },
  };
};
// At the ship: both arms up to its hull, `over` his head, with a tool that sparks now and then.
const mends = ({ over, group, glow, light, calm }) => ({
  step(one, dt) { one.seconds += dt; one.speed = 0; const to = one.talks ? Math.atan2(one.talks.x - one.x, one.z - one.talks.z) : one.start.turn; one.turn += turned(to - one.turn) * (1 - Math.exp(-dt * 5)); const t = one.seconds, on = !calm && !one.talks && t % 7 < 3.4 && Math.sin(t * 2.1) > -0.6 ? 0.55 + 0.45 * Math.sin(t * 61) * Math.sin(t * 37) : 0; group.visible = on > 0; const [wx, wy, wz] = one.view.body.P[N["wrist.R"]], a = Math.PI - one.turn, x = one.x + wx * Math.cos(a) + wz * Math.sin(a), z = one.z - wx * Math.sin(a) + wz * Math.cos(a), y = Math.min(over - 0.02, wy + 0.17); glow.position.set(x, y, z); light.position.set(x, y - 0.22, z); glow.material.opacity = on; glow.scale.setScalar(0.16 + 0.16 * on); light.intensity = 5 * on; },
  pose(row, one) { if (one.talks) return; const t = one.seconds, sway = Math.sin(t * 1.7) * 0.03, up = Math.min(0.92, (over - 1.4) / 0.62); hand(row, 1, [-0.1 + sway, up, 0.42], { elbow: 20, bend: 10, palm: 20, shape: "curled" }); hand(row, 0, [-0.02, up - 0.14, 0.4 + sway], { elbow: 25, bend: 20, palm: 40, shape: "curled" }); row[NN] -= 24 * RAD; row[CL] -= 4 * RAD; },
});
const spark = () => { const c = document.createElement("canvas"); c.width = c.height = 64; const at = c.getContext("2d"), data = at.createImageData(64, 64); for (let n = 0; n < 4096; n += 1) { const x = (n % 64) / 31.5 - 1, y = Math.floor(n / 64) / 31.5 - 1, r = Math.hypot(x, y), k = Math.max(0, 1 - r), star = Math.max(0, 1 - Math.abs(x * y) * 60) * k * k; data.data.set([210, 230, 255, 255 * Math.min(1, k ** 4 * 2.4 + star * 0.5)], n * 4); } at.putImageData(data, 0, 0); return new CanvasTexture(c); };

// What they wear to work.
const WORN = [["tee", "mustard", "charcoal"], ["jumper", "navy", "denim"], ["tee", "grey", "olive"], ["jumper", "rust", "charcoal"], ["shirt", "denim", "black"]];
/** How somebody looks at work: their own look, in other clothes. */
export const atWork = (own, n) => { const [top, colour, trousers] = WORN[n % WORN.length]; return { ...own, look: { ...own.look, wear: { ...own.look.wear, onepiece: "none", top, over: "none", bottom: "jeans", shoes: "boots", gloves: n < 2 ? "leather" : "none" }, colours: { ...own.look.colours, top: colour, bottom: trousers, shoes: "black", gloves: "brown" } } }; };

/** `folk`: rows of stationFolk.js; `hall`: hall.js's; `solid`: what stands there, all of it already. Gives `rows` for people.js `fill` (`works`: for atWork; one of another people keeps their own clothes), and `blocks`: [{ x, z, r }], what moves and is in the way. */
export const createHands = async ({ house, hall, solid, folk, calm = false }) => {
  const { ship, wide, scene } = hall, rows = [], blocks = [], [pusher, mender, watcher, ...others] = folk.filter((one, n) => folk.findIndex(({ name }) => name === one.name) === n), lane = pusher && laneOf(solid, hall);
  if (lane) { const group = new Group(), block = { x: lane[0], z: lane[2], r: 0.85 }, own = hall.tones.cart, parts = [new Mesh(own ? own() : cartShape(), own ? createStuff(house.all, { extra: hall.tones.stuff }) : createSteel(house.all))]; if (!own) { const crates = await partsOf("crates"), stuff = crates.stuff(), part = crates.get("crate"), scale = 0.62 / Math.max(...part.size), load = new Mesh(heap([[0, 0, -0.26, 0.06], [0, 0, 0.3, -0.1], [0, 1, -0.05, 0.3]].map(([x, y, z, turn]) => ({ part, at: [x, 0.33 + y * part.size[1] * scale, z], turn, scale }))), stuff); stuff.color.setScalar(2.2); stuff.metalness = 0.4; parts.push(load); } for (const one of parts) { one.castShadow = one.receiveShadow = true; group.add(one); } group.visible = !hall.joins; scene.add(group); await hall.joins?.(group); group.visible = true; blocks.push(block); const x = lane[0] + (lane[1] - lane[0]) * 0.3; rows.push({ ...pusher, stays: true, x: x - BEHIND, z: lane[2], turn: Math.PI / 2, acts: pushes(lane, group, block) }); } else if (pusher) others.push(pusher);
  if (mender && ship) {
    let spot = null; for (let along = 0.2; along > -0.42 && !spot; along -= 0.06) for (let z = ship.half; z > 0.6 && !spot; z -= 0.3) { const x = ship.x + along * ship.long, to = solid.clear(x, z, 0.36); if (Math.hypot(to.x - x, to.z - z) >= 1e-3 || blocks.some((one) => Math.abs(z - one.z) < 1.3)) continue; const over = hall.over(x, z - 0.3); if (over > 1.86 && over < 2.2) spot = { x, z, over }; await breathe(); }
    if (spot) { const group = new Group(), glow = new Sprite(new SpriteMaterial({ map: spark(), blending: AdditiveBlending, transparent: true, depthWrite: false })), light = new PointLight(0xa8c8ff, 0, 6, 1.6); group.add(glow, light); light.visible = !hall.shines; scene.add(group); void hall.shines?.(light); rows.push({ ...mender, stays: true, x: spot.x, z: spot.z, turn: Math.PI, acts: mends({ over: spot.over, group: glow, glow, light, calm }) }); } else others.push(mender);
  } else if (mender) others.push(mender);
  // One stands and looks at the ship, clear of the ends of its wings, and the rest walk about.
  const side = lane && lane[2] < 0 && lane[2] > -(ship?.half || 2) - 2.2 ? 1 : -1; if (watcher) rows.push({ ...watcher, stays: Boolean(ship), x: ship ? ship.x - ship.long * 0.08 : 3, z: side * Math.min(wide - 1.8, (ship ? ship.half : 2) + 2.8), turn: side > 0 ? Math.PI : 0 }); others.forEach((one, n) => rows.push({ ...one, x: 3 + n * 4, z: n % 2 ? -wide * 0.6 : wide * 0.6, turn: n }));
  rows.forEach((one, n) => { one.works = n; }); return { rows, blocks };
};
