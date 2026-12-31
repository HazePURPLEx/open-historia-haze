/*! Open Historia — London: the opening scene, from ten to midnight until the world stands still © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Three places one after the other: his flat, Kingsland Road, London Bridge. The clock moves at checkpoints only, so midnight always falls at the bridge.
import { createBridge } from "./bridge.js";
import { createFlat } from "./flat.js";
import { createStreet } from "./street.js";
import { opened } from "./place.js";
import { strideOf } from "../arms/gait.js";
import { BRIDGE, DOOR, FLAT, RING, STREET, TOLD, TURNED } from "./openingWords.js";

const EYE = 1.62, WALK = 1.75, WIDE = .26, NEAR = 1.15, TOLD_AFTER = 24, soft = (t) => { const k = Math.min(1, Math.max(0, t)); return k * k * (3 - 2 * k); };
// What stands in the flat: [x from, to, z from, to].
const THINGS = [[-1.9, -1.26, -3.42, -1.08], [-1.02, 1.02, -4.6, -3.88], [-.46, .06, -3.80, -3.28], [.92, 1.9, -3.40, -1.20], [1.0, 1.62, -3.95, -3.50]];
/** Keeps somebody at (x, z) within `room` and out of `things` and away from `people` ([x, z]). */
export const kept = ([x, z], room, things = [], people = []) => {
  for (const [a, b, c, d] of things) { const l = x - a + WIDE, r = b + WIDE - x, n = z - c + WIDE, s = d + WIDE - z; if (l <= 0 || r <= 0 || n <= 0 || s <= 0) continue; const least = Math.min(l, r, n, s); if (least === l) x -= l; else if (least === r) x += r; else if (least === n) z -= n; else z += s; }
  for (const [a, b] of people) { const d = Math.hypot(x - a, z - b), far = WIDE + .24; if (d < far && d > 1e-6) { x = a + (x - a) * far / d; z = b + (z - b) * far / d; } }
  return [Math.min(room[1] - WIDE, Math.max(room[0] + WIDE, x)), Math.min(room[3] - WIDE, Math.max(room[2] + WIDE, z))];
};

/**
 * `cast`: { flat, street, bridge } who is where and what drives there; `show`: what the page shows: { clock(text), thinks(text), told(text), can(word or null), dark(0..1), white(0..1), waits(share or null) }.
 * What comes back: begin(), step(seconds, { ahead, back, left, right, use }), look(right, up), size(w, h), draw().
 */
export const createOpening = ({ renderer, base, people, cast, show }) => {
  const me = { x: 0, z: 0, turn: 0, up: 0, foot: 0, still: 0, walked: 0 }; let it = null, stage = "", w = 1280, h = 720, time = 0, held = false, dim = 1, busy = false, told = false, last = -99, after = [], phase = "", since = 0, ground = 0;
  const later = (seconds, does) => after.push([time + seconds, does]), thinks = (text) => { show.thinks(text); last = time; }, seen = new Set();
  const light = async (name) => { try { return await opened(`${base}people-${name}.bin`); } catch { return null; } };
  const enter = async (name) => {
    busy = true; show.can(null); if (it) { it.folk?.dispose(); it.dispose?.(); it = null; } stage = name; phase = "walk"; since = 0; const own = cast[name], less = await light(own.cut);
    if (name === "flat") { it = await createFlat({ renderer, base, people, rows: own.rows, less }); Object.assign(me, { x: .45, z: -1.9, turn: -.10, up: -.06 }); ground = 0; show.clock("23:50"); }
    if (name === "street") { it = await createStreet({ renderer, base, people, rows: own.rows, drives: own.drives, whole: true, less }); Object.assign(me, { x: 9.6, z: 2.5, turn: 0, up: .02 }); ground = it.say.plane; show.clock("23:52"); }
    if (name === "bridge") { it = await createBridge({ renderer, base, people, rows: own.rows, bursts: own.bursts, me: own.me, less }); it.splashes.uniforms.wraps.value.x = 17; Object.assign(me, { x: -19, z: -12.3, turn: 1.5, up: .03 }); ground = it.say.plane; show.clock("23:58"); waiting(true); }
    it.size(w, h); it.camera.fov = 66; it.camera.updateProjectionMatrix(); it.flows(1); place(); it.fireworks.uniforms.show.value = 0; it.rain.uniforms.time.value = it.all.seconds.value = time; it.still(); busy = false; dim = 1;
    if (name === "street") later(2.5, () => thinks(STREET.begins)); if (name === "bridge") later(3, () => thinks(BRIDGE.begins));
  };
  // Before midnight they stand with their arms down and look at the sky; what they hold in the frozen moment is not there yet.
  const party = new Map(), waiting = (on) => {
    for (const view of it.folk.people) { const { row } = view; if (view === it.mine.own) { view.group.visible = false; continue; } if (on) { party.set(view, { arms: row.arms, jump: row.jump, face: row.face, lean: row.lean }); row.arms = row.arms.map((word) => (["shaft", "waist", "neck", "over", "behind"].includes(word) ? word : view.row.luck > .5 ? "pocket" : null)); row.jump = 0; row.lean = 0; view.person.setFace({ ...Object.fromEntries(Object.keys(row.face || {}).map((k) => [k, 0])), smile: .35 }); } else { Object.assign(row, party.get(view)); view.person.setFace(row.face); } }
    for (const thing of it.held.children) thing.visible = !on || Boolean(thing.userData.stays); for (const thing of [it.mine.way, it.ring, it.fireworks.sparks, it.fireworks.smoke, ...it.hangs]) thing.visible = !on; it.mine.way.visible = it.ring.visible = false; it.folk.step(1 / 60, 0);
  };
  const place = () => { const bob = Math.sin(me.foot * Math.PI * 2) * .011 * Math.min(1, me.walked), c = it.camera; c.position.set(me.x, ground + EYE + bob, me.z); c.rotation.set(me.up, -me.turn, 0, "YXZ"); c.updateMatrixWorld(); };
  const others = () => (it.folk?.people || []).filter((view) => view !== it.mine?.own).map((view) => [view.group.position.x, view.group.position.z]);
  const dark = async (name) => { busy = true; for (let n = 1; n <= 20; n += 1) { show.dark(n / 20); await new Promise((done) => setTimeout(done, 30)); } await enter(name); };
  // Off the route: he thinks what he has decided, and turns back.
  const turned = () => { if (time - last > 3) thinks(TURNED); };
  const midnight = () => {
    phase = "white"; since = 0; show.clock("00:00"); show.white(1); waiting(false); it.fireworks.uniforms.show.value = 2.1; it.flows(0); it.fire(cast.bridge.fires); Object.assign(me, { x: 3.2, z: -12.5, turn: -.42, up: .14 }); place(); it.still();
  };
  const moves = (dt, keys) => {
    const f = (keys.ahead || 0) - (keys.back || 0), r = (keys.right || 0) - (keys.left || 0), l = Math.max(1, Math.hypot(f, r)), s = Math.sin(me.turn), c = Math.cos(me.turn), far = WALK * dt / l, to = [me.x + (s * f + c * r) * far, me.z + (-c * f + s * r) * far]; let now = to;
    if (stage === "flat") now = kept(to, [-1.9, 1.9, -4.6, 0], THINGS);
    if (stage === "street") { now = kept(to, [6.95, 12.0, -62, 3.6], [], others()); if (Math.abs(now[0] - to[0]) > 1e-4 && (to[0] < 7.2 || (to[0] > 11.7 && to[1] < -11.6 && to[1] > -18)) || to[1] > 3.35) turned(); }
    if (stage === "bridge") { now = kept(to, phase === "free" ? [-14, 9, -15.75, -10.1] : [-20.5, 6.5, -15.75, -10.1], [], others()); if (phase === "walk" && (to[0] < -20.2 || to[0] > 6.2 || to[1] > -10.4)) turned(); }
    const went = Math.hypot(now[0] - me.x, now[1] - me.z); [me.x, me.z] = now; me.foot += went / strideOf(WALK); me.walked += ((went > .001 ? 1 : 0) - me.walked) * Math.min(1, dt * 6); me.still = went > .001 ? 0 : me.still + dt;
  };
  return {
    me, get stage() { return stage; }, get phase() { return phase; }, get place() { return it; }, get busy() { return busy; }, begin: () => enter("flat"),
    look(right, up) { if (phase === "ring" || phase === "count" || phase === "white") return; me.turn += right; me.up = Math.max(-1.35, Math.min(1.35, me.up + up)); },
    size(a, b) { w = a; h = b; it?.size(a, b); },
    step(dt, keys) {
      if (busy || !it) return; time += dt; since += dt; if (dim > 0) { dim = Math.max(0, dim - dt / 1.4); show.dark(soft(dim)); } after = after.filter(([when, does]) => { if (time < when) return true; does(); return false; });
      if (time - last > 4.5) show.thinks(null); const use = keys.use && !held; held = Boolean(keys.use); let can = null, act = null;
      if (["walk", "free"].includes(phase)) moves(dt, keys);
      if (stage === "flat") {
        const see = FLAT.filter(({ at: [x, z] }) => { const dx = x - me.x, dz = z - me.z, d = Math.hypot(dx, dz); return d < NEAR + .45 && (dx * Math.sin(me.turn) - dz * Math.cos(me.turn)) / d > .86; })[0]; if (see) { can = see.word; act = () => { thinks(see.says); seen.add(see); }; }
        if (!told && (time > TOLD_AFTER || seen.size >= FLAT.length) && time - last > 3) { told = true; show.clock("23:51"); show.told(TOLD); }
        if (told && Math.hypot(me.x + .91, me.z) < NEAR + .2) { can = DOOR.word; act = () => { thinks(DOOR.says); show.told(null); dark("street"); }; }
      }
      if (stage === "street") {
        for (const view of it.folk?.people || []) { const { walks } = view.row; if (!walks) continue; const g = view.group, a = g.rotation.y; g.position.x += Math.sin(a) * walks.speed * dt; g.position.z += Math.cos(a) * walks.speed * dt; walks.step = (walks.step + walks.speed * dt / strideOf(walks.speed)) % 1; if (g.position.z > 8) g.position.z = -66; if (g.position.z < -66) g.position.z = 8; }
        it.cars.forEach((car, n) => { const s = n ? 6.5 : 7.5; car.position.x += Math.cos(car.rotation.y) * s * dt; car.position.z -= Math.sin(car.rotation.y) * s * dt; if (car.position.z > 40) car.position.z = -190; if (car.position.z < -190) car.position.z = 40; });
        if (phase === "walk" && !seen.has("canal") && me.z < -23) { seen.add("canal"); show.clock("23:54"); thinks(STREET.canal); } if (me.z < -56) { show.clock("23:56"); dark("bridge"); }
      }
      if (stage === "bridge") {
        if (phase === "walk" && Math.hypot(me.x - 2.35, me.z + 15.2) < .8) { phase = "count"; since = 0; show.clock("23:59"); thinks(BRIDGE.gap); }
        if (phase === "count") { const k = 1 - Math.exp(-dt * 2.2); me.x += (2.35 - me.x) * k; me.z += (-15.35 - me.z) * k; me.turn += Math.atan2(Math.sin(-me.turn), Math.cos(-me.turn)) * k; me.up += (.06 - me.up) * k; show.waits(Math.ceil(10 - since)); if (since > 10) { show.waits(null); midnight(); } }
        if (phase === "white") { show.white(1 - soft((since - 1.1) / 2.6)); if (since > 3.7) { phase = "free"; since = 0; } }
        if (phase === "free" && since > 9) { can = RING.word; act = () => { phase = "ring"; since = 0; const { own } = it.mine; own.group.visible = it.ring.visible = true; this.from = { up: me.up }; }; }
        if (phase === "ring") { const k = soft(since / 1.5); it.mine.stand(me.x - Math.sin(me.turn) * .05, me.z + Math.cos(me.turn) * .05, Math.PI - me.turn, k); const p = it.ring.position, c = it.camera.position, up = Math.atan2(p.y - c.y, Math.hypot(p.x - c.x, p.z - c.z)); me.up = this.from.up + (up * .55 - this.from.up) * k; it.ringLight(p.toArray(), .016 * soft((since - .9) / 1.2)); it.mine.way.visible = since > 1.7; if (since > 6) { phase = "end"; show.told(RING.last); } }
      }
      show.can(can); if (use && act) act();
      const goesOn = !["white", "free", "ring", "end"].includes(phase); it.all.seconds.value += goesOn ? dt : 0; it.rain.uniforms.time.value = it.all.seconds.value; if (it.splashes) it.splashes.uniforms.time.value = it.all.seconds.value;
      if (it.folk && goesOn) { it.folk.people.forEach((view) => { view.lives = (view.lives || 0) + dt; }); const shown = it.folk.people.filter((view, n) => view !== it.mine?.own && ((n + Math.round(time * 60)) % 2 === 0 || view.group.position.distanceToSquared(it.camera.position) < 36)); it.folk.step(dt, time, shown); }
      place(); it.folk?.far(it.camera.position); it.lights(); it.moved();
    },
    draw() { return it && !busy ? it.render() : null; },
  };
};
