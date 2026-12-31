/*! Open Historia — the ships of a people that travel about its world, drawn © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// What they are and where they go is peoples.js and plan.js; that they never meet, lanes.js. Here their files are fetched as he comes, a little of the work is done between two pictures, and every ship is put where it is at that second.
// Only to look at: nothing here is kept, told to the AI or changes a sum of the game. He goes round them as he does round the ships that keep watch.
import { DataTexture, FloatType, Group, Matrix4, Quaternion, RedFormat, Vector3, Vector4 } from "three";
import { fleetShip, fleetShipsReady } from "../../ships/fleetShips.js";
import { hangs, overOf } from "../../stations/near.js";
import { breathe } from "../../ground/laidOut.js";
import { createBeams, createFlames } from "../battle/fire.js";
import { calmReady, createHulls, FLASHES } from "../battle/models.js";
import { fitted, PERIOD, poseNew, poseOf } from "./lanes.js";
import { PEOPLES } from "./peoples.js";
import { AGAIN, planOf, shipsOf } from "./plan.js";
import { createPolice } from "./police.js";

// How near a ship is drawn with all its small things, how far off it is only a light (for every length of its half), and how long it takes to come out of the dark or go into it.
const CLOSE = 420, LIGHTS = 200, JUMP = 1.7, RAD = Math.PI / 180, V = (x = 0, y = 0, z = 0) => new Vector3(x, y, z), soft = (v) => { const t = Math.max(0, Math.min(1, v)); return t * t * (3 - 2 * t); };
const placeOf = (lng, lat) => { const a = lng * RAD, b = lat * RAD; return V(Math.sin(a) * Math.cos(b), Math.sin(b), Math.cos(a) * Math.cos(b)); };
/** Where the station of a world hangs in its own frame, or where one would, a little east of where one lands first: { at, turn, there }. `place`: as places.js gives it. */
export const middleOf = ({ marks = [], balls: [ball] }) => { const dock = marks.find((one) => one.dock && one.size !== "lair"), one = dock || { lng: (marks[0]?.lng || 0) + 24, lat: Math.max(-55, Math.min(55, (marks[0]?.lat || 0) + 7)) }; return { ...hangs(placeOf(one.lng, one.lat), ball.r + ball.low + overOf(dock?.size)), there: Boolean(dock) }; };

/** `place`: as places.js gives it; `travel`: what travels there (peoples.js travelAt); `light`: fewer of them, for a slow computer; `calm`: he asked for less motion; `nth`: another number has another part of their day begin as he comes. */
export const createTravels = async ({ place, travel, light = false, calm = false, nth = 0 }) => {
  const [ball] = place.balls, station = middleOf(place), plan = planOf({ travel, station, harbour: station.there, begin: place.begin.at, ahead: place.begin.ahead, r: ball.r, low: ball.low, door: travel.door ? { at: travel.door.at.map((v) => v * ball.r), forward: travel.door.forward } : null, light }), work = fitted(plan.rows); let step = work.next(); while (!step.done) { const until = performance.now() + 4; while (!step.done && performance.now() < until) step = work.next(); await breathe(); }
  const ships = shipsOf(step.value), keys = [...new Set([...ships.map((one) => one.ship), ...(plan.quay ? [plan.quay.key] : [])])]; await fleetShipsReady(keys); await calmReady(keys.filter(fleetShip));
  const group = new Group(), none = new DataTexture(new Float32Array([1]), 1, 1, RedFormat, FloatType); none.needsUpdate = true; const all = { sun: { value: V() }, eye: { value: V() }, earth: { value: V() }, below: { value: V() }, seconds: { value: 0 }, reach: { value: 1 }, fill: { value: V(...(PEOPLES[travel.people].light)).multiplyScalar(0.3).addScalar(0.7).multiplyScalar(PEOPLES[travel.people].fill || 0) }, flash: { value: Array.from({ length: FLASHES }, () => new Vector4()) }, flashTint: { value: Array.from({ length: FLASHES }, () => V()) }, near: { value: none }, nearAt: { value: new Matrix4().makeTranslation(9, 9, 9) } };
  const drawn = new Map(); for (const key of keys) { if (!fleetShip(key)) continue; const hulls = createHulls({ [key]: null }, () => Math.max(1, ships.filter((one) => one.ship === key).length), all); group.add(hulls.group); drawn.set(key, { hulls, its: hulls.kinds.get(key) }); await breathe(); }
  const flames = createFlames(all, 420), beams = createBeams(all, 2); group.add(flames.mesh, beams.mesh);
  const there = ships.filter((one) => drawn.has(one.ship)).map((one, n) => ({ ...one, n, coat: plan.people.coats?.[(n * 5 + one.group * 3) % plan.people.coats.length], pose: poseNew(), on: false, size: 1 })), police = createPolice(), rounds = there.filter((one) => one.does === "beat"), { lamp, light: fire } = plan.people, later = AGAIN * (nth % (PERIOD / AGAIN));
  const m = new Matrix4(), size = V(1, 1, 1), spot = V(), back = V(), up = V(), tail = V(), turn = new Quaternion(), him = { at: V(), way: V(), turn: new Quaternion(), busy: false }, stay = V(), tint = [0, 0, 0], apart = [...(station.there ? [{ at: station.at, r: 40 }] : []), ...(plan.quay ? [{ at: plan.quay.at, r: 26 }] : [])], quay = plan.quay && drawn.has(plan.quay.key) ? { ...plan.quay, matrix: new Matrix4() } : null; let been = null, from = null;
  if (quay) quay.matrix.compose(quay.at, quay.turn, size.set(1, 1, 1));
  const shine = (much, by = fire) => { tint[0] = by[0] * much; tint[1] = by[1] * much; tint[2] = by[2] * much; return tint; };
  // (The lanterns, hearts and fires it carries shine out into the dark round them, less where one is close by; a little before the lantern itself, so that it doesn't hide its own light.)
  const glows = (lights, matrix, eye, sparks, k) => { for (const it of lights || []) { spot.fromArray(it.at).applyMatrix4(matrix); const off = spot.distanceTo(eye); spot.addScaledVector(up.copy(eye).sub(spot), Math.min(0.5, (it.r * k * 0.7) / Math.max(0.1, off))); sparks.show(spot, Math.max(it.r * k * 1.15, off * 0.005), shine(0.8 * Math.min(1, off / 12), it.tint)); } };
  return {
    group, ships: there, plan, police, station,
    set({ seconds, camera, sun, below, down, sparks, at, dt, busy = false }) {
      from ??= seconds; const t = seconds - from + later, eye = camera.position; all.sun.value.copy(sun); all.eye.value.copy(eye); all.earth.value.copy(down); all.below.value.copy(below); all.seconds.value = seconds; for (const { hulls } of drawn.values()) hulls.begin(camera); flames.begin(); beams.begin();
      for (const one of there) one.on = poseOf(one, t, one.pose);
      if (been && dt > 0) him.way.copy(at).sub(been).divideScalar(dt); (been ||= V()).copy(at); him.at.copy(at); him.turn.copy(camera.quaternion); him.busy = busy; const now = police.step(rounds, him, dt, apart, ball.r + ball.low + 6), off = now.who >= 0 ? there[now.who] : null; if (off) { off.on = true; off.pose.at.copy(now.at); off.pose.turn.copy(now.turn); off.pose.way.copy(now.way); }
      if (quay) drawn.get(quay.key).hulls.put(quay.key, quay.matrix, { close: eye.distanceTo(quay.at) < CLOSE, seed: 1, mark: plan.people.coats?.[0] });
      if (quay) glows(fleetShip(quay.key).lights, quay.matrix, eye, sparks, 1);
      for (const one of there) {
        if (!one.on) continue; const { pose, way, ends, reach } = one, { hulls, its } = drawn.get(one.ship), far = pose.at.distanceTo(eye), v = pose.way.length(), left = way.seconds - pose.s; let long = 1, jump = 0, thin = 1; one.size = 1; back.set(0, 0, 1).applyQuaternion(pose.turn);
        // (Down to the ground it goes far smaller than he sees this world: so it grows less as it goes under the lowest he can fly. Out of a harbour it comes from inside. And out of the dark it is there at once, drawn out as a line of light.)
        if (one !== off && !way.shut) { const [comes, goes] = ends, first = pose.s < left; if ((first ? comes : goes) === "ground") one.size = 0.02 + 0.98 * soft((pose.at.length() - ball.r - ball.low * 0.12) / (ball.low * 1.1)); else if ((first ? comes : goes) === "harbour" || (first ? comes : goes) === "door") one.size = soft((first ? pose.s : left) / 0.7); else if ((first ? comes : goes) === "far") thin = soft((first ? pose.s : left) / 5); else if ((first ? comes : goes) === "afar") { jump = Math.max(0, 1 - (first ? pose.s : left) / JUMP); if (jump > 0) { long = 1 + 7 * jump; one.size = 1 - jump * 0.6; pose.at.addScaledVector(back, (first ? 1 : -1) * 520 * jump * jump); if (!calm) { sparks.show(tail.copy(pose.at).addScaledVector(back, first ? 260 * jump : 0), 0.35 + far * 0.0011, shine(1.3 * (1 - jump * 0.5), lamp), 1, spot.copy(back).multiplyScalar(-260 * jump)); sparks.show(pose.at, (3 + far * 0.012) * (1 - Math.abs(jump - 0.25)), shine(0.8, lamp)); } } } }
        const k = one.size, burn = Math.min(1, 0.16 + (v / one.v) * 0.62); if (k < 0.03) continue; size.set(k, k, k * long); m.compose(pose.at, pose.turn, size);
        if (far < LIGHTS * reach[2] + 200) hulls.put(one.ship, m, { close: far < Math.min(CLOSE, 60 + reach[2] * 60), seed: one.n * 0.37 + 1, burn, mark: one.coat });
        // (Its engines burn, and leave a thread of light behind it; from far off that is all there is to see of a small one.)
        const near = far < 260 + reach[2] * 30; let wide = 0; for (const it of its.engines) { wide = Math.max(wide, it.r); if (near) { spot.copy(it.at).applyMatrix4(m); flames.add([spot.x, spot.y, spot.z, it.r * 0.9 * k], [pose.turn.x, pose.turn.y, pose.turn.z, pose.turn.w], [it.tint[0], it.tint[1], it.tint[2], burn], [it.r * k * 7 * it.long * (0.05 + burn)]); } }
        if (far < 700) glows(fleetShip(one.ship).lights, m, eye, sparks, k);
        tail.copy(pose.at).addScaledVector(back, reach[2] * 0.92 * k); const road = one.does === "road", trail = (road ? Math.min(84, v * 1.9) : Math.min(34, v * 0.8)) * k, seen = Math.min(1, far / 60) * thin; if (trail > 1) { spot.copy(back).multiplyScalar(-trail); sparks.show(up.copy(tail).addScaledVector(back, trail), Math.max(wide * 0.5 * k, far * (road ? 0.0017 : 0.0014)), shine((road ? 0.95 : 0.7) * burn * seen), 1, spot); } if (far > 40) sparks.show(tail, Math.max(wide * 1.7 * k, far * 0.0065), shine((0.5 + 0.6 * burn) * Math.min(1, (far - 40) / 80) * thin));
        // (And lamps that blink, each in its own time.)
        if (far > 25 && far < 900) { const blink = (t * 0.7 + one.seed) % 1; if (blink < 0.09 || (blink > 0.16 && blink < 0.21)) sparks.show(spot.set(0, reach[1], 0).applyQuaternion(pose.turn).multiplyScalar(k).add(pose.at), Math.max(0.35 * k, far * 0.003), shine(0.9, lamp)); }
      }
      // (The light it runs over his ship: from its bow to him, and what of it lies on his hull.)
      if (off && now.light > 0) { const lens = spot.set(0, 0.02, -off.reach[2] * 0.72).applyQuaternion(off.pose.turn).add(off.pose.at), on = stay.set(0, 0, now.sweep * 2.1).applyQuaternion(him.turn).add(at), flick = calm ? 1 : 0.85 + 0.15 * Math.sin(seconds * 31); beams.add([lens.x, lens.y, lens.z, 0.05], [on.x, on.y, on.z, 0.42 * now.light * flick], [...lamp, 1]); sparks.show(on, 1.5, shine(0.5 * now.light * Math.min(1, on.distanceTo(eye) / 14) ** 2, lamp)); sparks.show(lens, 0.9, shine(1.1 * now.light, lamp)); }
      for (const { hulls } of drawn.values()) hulls.end(); flames.end(); beams.end();
    },
    /** For a door through space (peoples.js `door`): how far it has to stand open `seconds` into this, and for whom: { open: 0 to 1, way: 1 where somebody goes out by it, -1 where somebody comes in }. It begins to open nine seconds before one is there and is shut three and a half after. */
    doorAt(seconds) {
      let open = 0, way = 1; const t = seconds - (from ?? seconds) + later;
      for (const { way: its, from: begins, ends } of there) { if (!ends.includes("door")) continue; const s = (((t - begins) % its.round) + its.round) % its.round; for (const [at, to] of [[0, -1], [its.seconds, 1]]) { const off = ((((s - at) % its.round) + its.round * 1.5) % its.round) - its.round / 2, much = Math.min(soft((off + 9) / 9), soft((3.5 - off) / 2)); if (much > open) { open = much; way = to; } } }
      return { open, way };
    },
    /** Whoever flies into one goes round it: `one` { at }, `r` its own size. */
    keepOff(one, r) {
      const from_ = (it, [w, h, l]) => { const reach = Math.max(w, h, l) + r; if (one.at.distanceToSquared(it.at) > reach * reach) return; spot.copy(one.at).sub(it.at).applyQuaternion(turn.copy(it.turn).invert()); const much = Math.hypot(spot.x / (w + r), spot.y / (h + r), spot.z / (l + r)); if (much >= 1 || much < 1e-4) return; one.at.copy(spot.multiplyScalar(1 / much).applyQuaternion(it.turn).add(it.at)); };
      for (const it of there) if (it.on && it.size > 0.5) from_(it.pose, it.reach);
    },
    dispose() { for (const { hulls } of drawn.values()) hulls.dispose(); flames.dispose?.(); beams.dispose?.(); none.dispose(); },
  };
};
