/*! Open Historia — London: the opening scene, from ten to midnight until the world stands still © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Three places one after the other: his flat, Kingsland Road, London Bridge. The clock moves at checkpoints only, so midnight always falls at the bridge.
import { createBridge } from "./bridge.js";
import { createFlat } from "./flat.js";
import { createStreet } from "./street.js";
import { opened } from "./place.js";
import { strideOf } from "../arms/gait.js";
import { BRIDGE, DOOR, FLAT, JAX, LAST, OATH, PHOTO, SELVES, STRANGER, STREET, TOLD, TRUE_SELF, TURNED, VOICEMAIL, YES } from "./openingWords.js";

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
 * `cast`: { flat, street, bridge } who is where and what drives there; `show`: what the page shows: { clock(text), thinks(text), told(text), can(word or null), dark(0..1), white(0..1), waits(number or null), says(who, text), camera(on), fades(0..1), sounds(name, how much) }. `low`: what carries the sadness and can be left out: { bowed, fades }; `woman`: whom Jax greets.
 * What comes back: begin(), step(seconds, { ahead, back, left, right, use }), look(right, up), size(w, h), draw().
 */
export const createOpening = ({ renderer, base, people, cast, show, low = { bowed: true, fades: true }, woman = false }) => {
  const me = { x: 0, z: 0, turn: 0, up: 0, foot: 0, still: 0, walked: 0 }; let it = null, stage = "", w = 1280, h = 720, time = 0, held = false, dim = 1, busy = false, told = false, last = -99, after = [], phase = "", since = 0, ground = 0, reflected = null, bow = 0, beat = -1, stood = "";
  const fades = (much) => show.fades(low.fades ? much : 0), facing = (x, z, k) => { const by = Math.atan2(x - me.x, -(z - me.z)) - me.turn; me.turn += Math.atan2(Math.sin(by), Math.cos(by)) * k; }, wide = (fov, k = 1) => { const c = it.camera; if (Math.abs(c.fov - fov) < .01) return; c.fov += (fov - c.fov) * k; c.updateProjectionMatrix(); };
  const later = (seconds, does) => after.push([time + seconds, does]), thinks = (text) => { show.thinks(text); last = time; }, seen = new Set();
  const light = async (name) => { try { return await opened(`${base}people-${name}.bin`); } catch { return null; } };
  const enter = async (name) => {
    busy = true; show.can(null); if (it) { it.folk?.dispose(); it.dispose?.(); it = null; } stage = name; phase = "walk"; since = 0; reflected = null; beat = -1; stood = ""; bow = low.bowed ? { flat: .03, street: .07, bridge: .10 }[name] : 0; fades({ flat: .12, street: .24, bridge: .42 }[name]); show.says(null); show.sounds("place", name); const own = cast[name], less = await light(own.cut);
    if (name === "flat") { it = await createFlat({ renderer, base, people, rows: own.rows, less }); Object.assign(me, { x: .45, z: -1.9, turn: -.10, up: -.06 }); ground = 0; show.clock("23:50"); }
    if (name === "street") { it = await createStreet({ renderer, base, people, rows: own.rows, drives: own.drives, whole: true, less }); Object.assign(me, { x: 9.6, z: 2.5, turn: 0, up: .02 }); ground = it.say.plane; show.clock("23:52"); }
    if (name === "bridge") { it = await createBridge({ renderer, base, people, rows: own.rows, bursts: own.bursts, me: own.me, less }); it.splashes.uniforms.wraps.value.x = 17; Object.assign(me, { x: -19, z: -12.3, turn: 1.5, up: .03 }); ground = it.say.plane; show.clock("23:58"); waiting(true); }
    it.size(w, h); it.camera.fov = 66; it.camera.updateProjectionMatrix(); it.flows(1); place(); it.fireworks.uniforms.show.value = 0; it.rain.uniforms.time.value = it.all.seconds.value = time; it.still(); busy = false; dim = 1;
    if (name === "street") { reflected = it.folk?.people.find((view) => view.row.reflects) ?? null; later(2.5, () => thinks(STREET.begins)); } if (name === "bridge") later(3, () => thinks(BRIDGE.begins));
  };
  // Before midnight they stand with their arms down and look at the sky; what they hold in the frozen moment is not there yet.
  const party = new Map(), waiting = (on) => {
    for (const view of it.folk.people) { const { row } = view; if (row.light) { shine(view, 0); continue; } if (view === it.mine.own) { view.group.visible = false; continue; } if (on) { party.set(view, { arms: row.arms, jump: row.jump, face: row.face, lean: row.lean }); row.arms = row.arms.map((word) => (["shaft", "waist", "neck", "over", "behind"].includes(word) ? word : view.row.luck > .5 ? "pocket" : null)); row.jump = 0; row.lean = 0; view.person.setFace({ ...Object.fromEntries(Object.keys(row.face || {}).map((k) => [k, 0])), smile: .35 }); } else { Object.assign(row, party.get(view)); view.person.setFace(row.face); } }
    for (const thing of it.held.children) thing.visible = !on || Boolean(thing.userData.stays); for (const thing of [it.mine.way, it.ring, it.fireworks.sparks, it.fireworks.smoke, ...it.hangs]) thing.visible = !on; it.mine.way.visible = it.ring.visible = false; if (on) it.crackle(0, 0); it.folk.step(1 / 60, 0);
  };
  const place = () => { const bob = Math.sin(me.foot * Math.PI * 2) * .011 * Math.min(1, me.walked), c = it.camera; c.position.set(me.x, ground + EYE + bob, me.z); c.rotation.set(me.up - bow * Math.max(0, 1 - Math.abs(me.up) * 3), -me.turn, 0, "YXZ"); c.updateMatrixWorld(); };
  // His own picture in the shop windows on his right, as far behind the glass as he stands before it. It is a little late to look up.
  const GLASS = 12.24, LATE = .35, mirrors = (dt) => {
    const view = reflected; if (!view) return; const near = me.x > 8.4 && me.z < 2 && !(me.z < -11 && me.z > -18.6); view.group.visible = near; (view.late ||= []).push([time, me.up]); while (view.late.length > 1 && view.late[1][0] <= time - LATE) view.late.shift(); if (!near) return;
    view.group.position.set(2 * GLASS - me.x, ground, me.z); view.group.rotation.y = Math.PI + me.turn; view.row.walks = { speed: me.walked * WALK, step: me.foot % 1 }; view.row.head = [0, Math.max(-30, Math.min(30, (view.late[0][1] - bow) * 57)), 0]; it.folk.step(dt, time, [view]);
  };
  const others = () => (it.folk?.people || []).filter((view) => view !== it.mine?.own && !view.row.light && view !== reflected).map((view) => [view.group.position.x, view.group.position.z]);
  const dark = async (name) => { busy = true; for (let n = 1; n <= 20; n += 1) { show.dark(n / 20); await new Promise((done) => setTimeout(done, 30)); } await enter(name); };
  // Off the route: he thinks what he has decided, and turns back.
  const turned = () => { if (time - last > 3) thinks(TURNED); };
  const midnight = () => {
    phase = "white"; since = 0; show.clock("00:00"); show.white(1); show.sounds("bell", 1); show.sounds("still", 1); waiting(false); it.fireworks.uniforms.show.value = 2.1; it.flows(0); it.fire(cast.bridge.fires); shines(1); fades(.18); /* (They have drawn him back from the rail, and stand between.) */ Object.assign(me, { x: cast.bridge.at[0], z: cast.bridge.at[1], turn: 0, up: .03 }); place(); it.still();
  };
  // The three he has been: they stand there from the flash on, with their lightning, until they come to him.
  const them = () => it.folk.people.filter((view) => view.row.light), of = (kind) => them().find((view) => view.row.kind === kind), KINDS = ["warlord", "architect", "paragon"];
  const shine = (view, much) => { view.row.shines.value = much; view.group.visible = much > .02; if (view.lamp) view.lamp.power = .09 * much; if (view.tree) view.tree.visible = much > .35; }, shines = (much) => { for (const kind of KINDS) shine(of(kind), much); };
  // Time stands still, but not for them: they breathe, and whoever speaks makes his one movement.
  const live = (dt, speaks) => { const seen = them().filter((view) => view.group.visible); for (const view of seen) { view.lives = (view.lives || 0) + dt; view.row.clock.value += dt; view.row.says = (view.row.says || 0) + ((view.row.kind === speaks ? 1 : 0) - (view.row.says || 0)) * Math.min(1, dt * 2.6); } it.folk.step(dt, time, seen); };
  const moves = (dt, keys) => {
    const f = (keys.ahead || 0) - (keys.back || 0), r = (keys.right || 0) - (keys.left || 0), l = Math.max(1, Math.hypot(f, r)), s = Math.sin(me.turn), c = Math.cos(me.turn), far = WALK * dt / l, to = [me.x + (s * f + c * r) * far, me.z + (-c * f + s * r) * far]; let now = to;
    if (stage === "flat") now = kept(to, [-1.9, 1.9, -4.6, 0], THINGS);
    if (stage === "street") { now = kept(to, [6.95, 12.0, -62, 3.6], [], others()); if (Math.abs(now[0] - to[0]) > 1e-4 && (to[0] < 7.2 || (to[0] > 11.7 && to[1] < -11.6 && to[1] > -18)) || to[1] > 3.35) turned(); }
    if (stage === "bridge") { now = kept(to, phase !== "walk" ? [-14, 9, -15.75, -10.1] : [-20.5, 6.5, -15.75, -10.1], [], others()); if (phase === "walk" && (to[0] < -20.2 || to[0] > 6.2 || to[1] > -10.4)) turned(); }
    const went = Math.hypot(now[0] - me.x, now[1] - me.z); [me.x, me.z] = now; me.foot += went / strideOf(WALK); me.walked += ((went > .001 ? 1 : 0) - me.walked) * Math.min(1, dt * 6); me.still = went > .001 ? 0 : me.still + dt;
  };
  // Somebody has seen how you look: his head comes round to you, and a little of him with it.
  const minds = ({ group: g, row }, dt) => { const to = Math.atan2(me.x - g.position.x, me.z - g.position.z), k = 1 - Math.exp(-dt * 3); g.rotation.y += (Math.max(-.6, Math.min(.6, to * .45)) - g.rotation.y) * k; row.head[0] += (Math.max(-55, Math.min(55, (to - g.rotation.y) * 57.3)) - row.head[0]) * k; };
  return {
    me, get stage() { return stage; }, get phase() { return phase; }, get place() { return it; }, get busy() { return busy; }, begin: () => enter("flat"), enter,
    look(right, up) { if (["photo", "taken", "asked", "voicemail", "count", "white", "selves", "one"].includes(phase)) return; me.turn += right; me.up = Math.max(-1.35, Math.min(1.35, me.up + up)); },
    size(a, b) { w = a; h = b; it?.size(a, b); },
    step(dt, keys) {
      if (busy || !it) return; time += dt; since += dt; if (dim > 0) { dim = Math.max(0, dim - dt / 1.4); show.dark(soft(dim)); } after = after.filter(([when, does]) => { if (time < when) return true; does(); return false; });
      if (time - last > 4.5) show.thinks(null); const use = keys.use && !held; held = Boolean(keys.use); let can = null, act = null;
      if (["walk", "charged", "ring", "end"].includes(phase)) moves(dt, keys);
      if (stage === "flat") {
        const see = FLAT.filter(({ at: [x, z] }) => { const dx = x - me.x, dz = z - me.z, d = Math.hypot(dx, dz); return d < NEAR + .45 && (dx * Math.sin(me.turn) - dz * Math.cos(me.turn)) / d > .86; }).sort((a, b) => seen.has(a) - seen.has(b))[0]; if (see) { can = see.word; act = () => { thinks(see.says); seen.add(see); if (see.ticks) show.sounds("ticks", 1); }; }
        if (!told && (time > TOLD_AFTER || seen.size >= FLAT.length) && time - last > 3) { told = true; show.clock("23:51"); show.told(TOLD); }
        if (told && Math.hypot(me.x + .91, me.z) < NEAR + .2) { can = DOOR.word; act = () => { thinks(DOOR.says); show.told(null); dark("street"); }; }
      }
      if (stage === "street") {
        for (const view of it.folk?.people || []) { const { walks } = view.row; if (!walks || view === reflected) continue; const g = view.group, a = g.rotation.y; g.position.x += Math.sin(a) * walks.speed * dt; g.position.z += Math.cos(a) * walks.speed * dt;  walks.step = (walks.step + walks.speed * dt / strideOf(walks.speed)) % 1; if (g.position.z > 8) g.position.z = -66; if (g.position.z < -66) g.position.z = 8; }
        it.cars.forEach((car, n) => { const s = n ? 6.5 : 7.5; car.position.x += Math.cos(car.rotation.y) * s * dt; car.position.z -= Math.sin(car.rotation.y) * s * dt; if (car.position.z > 40) car.position.z = -190; if (car.position.z < -190) car.position.z = 40; });
        if (phase === "walk" && !seen.has("canal") && me.z < -19) { seen.add("canal"); show.clock("23:54"); fades(.33); show.sounds("buzz", 1); show.told(STREET.buzzes); later(3, () => { show.told(null); thinks(STREET.ignored); }); }
        // Some friends who want a picture of themselves.
        if (phase === "walk" && !seen.has("photo")) { const by = Math.hypot(me.x - 10.0, me.z + 27.2) < 2.1; if (by) { show.says(null, PHOTO.asks); can = PHOTO.word; act = () => { seen.add("photo"); phase = "photo"; since = 0; show.says(null); show.thinks(null); show.told(null); show.camera(true); }; } else if (seen.has("asked")) show.says(null); seen[by ? "add" : "delete"]("asked"); }
        if (phase === "photo") { const k = 1 - Math.exp(-dt * 4); me.x += (10.15 - me.x) * k; me.z += (-26.75 - me.z) * k; facing(10.42, -29.45, k); me.up += (.02 - me.up) * k; wide(38, k); if (since > 1.6) { can = PHOTO.shoot; act = () => { phase = "taken"; since = 0; show.sounds("click", 1); }; } }
        if (phase === "taken") { show.white(.9 * (1 - soft(since / .35))); if (since > .6) { show.camera(false); show.says(null, PHOTO.thanks); wide(66, Math.min(1, dt * 5)); } if (since > 3.3) { show.says(null); show.white(0); wide(66); phase = "walk"; thinks(PHOTO.after); } }
        // Somebody who asks.
        const one = it.folk?.people.find((view) => view.row.asks);
        if (one && me.z < -37 && !seen.has("stranger")) { const g = one.group, far = me.z - g.position.z, walks = one.row.walks ??= { speed: 0, step: 0 }; walks.speed = 1.25 * soft((far - 2.0) / 2.2); if (far < 5) minds(one, dt); if (phase === "walk" && far < 2.9) { seen.add("stranger"); phase = "asked"; since = 0; show.says(null, STRANGER.asks); } }
        if (one && since < 2.6 && phase === "walk" && seen.has("stranger")) minds(one, dt); else if (one?.goes) { one.row.head[0] *= Math.exp(-dt * 1.6); one.group.rotation.y += (.22 - one.group.rotation.y) * (1 - Math.exp(-dt * 1.6)); one.row.walks.speed += (1.2 - one.row.walks.speed) * (1 - Math.exp(-dt * 1.8)); }
        if (phase === "asked") { if (one) { /* (A step or two nearer.) */ one.row.walks.speed += ((me.z - one.group.position.z > 1.75 ? .7 : 0) - one.row.walks.speed) * (1 - Math.exp(-dt * 5)); minds(one, dt); facing(one.group.position.x, one.group.position.z, 1 - Math.exp(-dt * 4)); } if (since > 1.2) { can = STRANGER.word; act = () => { phase = "walk"; since = 0; show.says(null); later(2.6, () => { thinks(STRANGER.after); if (one) one.goes = true; }); }; } }
        mirrors(dt); if (me.z < -46.5 && phase === "walk") { show.clock("23:56"); dark("bridge"); }
      }
      if (stage === "bridge") {
        if (phase === "walk" && !seen.has("watch") && me.x > -11) { seen.add("watch"); show.sounds("ticks", 1); thinks(BRIDGE.watch); }
        if (phase === "walk" && Math.hypot(me.x - 2.35, me.z + 15.2) < .8) { phase = "voicemail"; since = 0; show.sounds("dull", 1); }
        if (phase === "voicemail" || phase === "count") { const k = 1 - Math.exp(-dt * 2.2); me.x += (2.35 - me.x) * k; me.z += (-15.35 - me.z) * k; facing(me.x, me.z - 1, k); me.up += (.06 - me.up) * k; }
        if (phase === "voicemail") { const { title, lines, long } = VOICEMAIL, now = lines.filter(([at]) => since > at + 1).at(-1); if (now) show.says(title, now[1]); if (since > long + 1) { show.says(null); show.clock("23:59"); phase = "count"; since = 0; } }
        else if (phase === "count") { if (since > 10) { show.waits(null); midnight(); } else show.waits(Math.ceil(10 - since)); }
        else if (phase === "white") { show.white(1 - soft((since - 1.1) / 2.4)); if (since > 4) { phase = "selves"; since = 0; } }
        // The three stop him, one after the other; then he himself speaks, and waits for an answer.
        else if (phase === "selves") {
          const n = Math.floor(since / 6), own = Math.min(n - SELVES.length, TRUE_SELF.length - 1), view = of(KINDS[n]), him = of("self"), after = since - SELVES.length * 6; if (n < SELVES.length) { show.says(...SELVES[n]); if (view) facing(me.x + (view.group.position.x - me.x) * .45, view.group.position.z, 1 - Math.exp(-dt * 2.4)); live(dt, KINDS[n]); } else { /* (The Warlord makes room, and there he stands, as he is.) */ const first = of("warlord"), k = soft(after / 1.4); first.from ??= [first.group.position.x, first.group.position.z]; first.group.position.x = first.from[0] - .44 * k; first.group.position.z = first.from[1] - .22 * k; first.row.rests = k; shine(him, soft((after - .8) / 1.6)); him.row.veins.value = own === TRUE_SELF.length - 1 ? soft((after - own * 6) / 2.5) : 0; facing(me.x, me.z - 1, 1 - Math.exp(-dt * 2)); live(dt, "self"); fades(.18 - .06 * own); if (after > 1.2) show.says("You", TRUE_SELF[own]); if (since > (SELVES.length + TRUE_SELF.length - 1) * 6 + 1.5) { can = YES; act = () => { phase = "one"; since = 0; show.says(null); fades(0); bow = 0; }; } }
        }
        // They come to him and are one.
        else if (phase === "one") {
          const views = them(); for (const one of views) if (phase === "one" && since < .1) one.from = [one.group.position.x, one.group.position.z]; views.forEach((one, n) => { one.from ??= [one.group.position.x, one.group.position.z]; const j = soft((since - (n % 4) * .35) / 2.0); one.group.position.x = one.from[0] + (me.x - one.from[0]) * j; one.group.position.z = one.from[1] + (me.z - one.from[1]) * j; shine(one, 1 - soft((j - .35) / .45)); }); live(dt, null); show.white(.55 * soft((since - 2) / .6) * (1 - soft((since - 2.8) / 1)));
          if (since > 3.8) { phase = "charged"; since = 0; show.white(0); it.mine.own.group.visible = true; show.sounds("lightning", 1); }
        }
        if (["white", "selves", "one"].includes(phase) && Math.floor(time * 14) !== beat) { beat = Math.floor(time * 14); it.crackle(beat, phase === "one" ? 1 - soft(since / .6) : 1); }
        // He looks round. It runs over him; what he swears; the ring; and a voice.
        if (["charged", "ring", "end"].includes(phase)) {
          const much = phase === "charged" ? soft(since / .8) : phase === "ring" ? 1 - .75 * soft(since / 3) : .25, now = [me.x, me.z, me.turn].map((v) => v.toFixed(3)).join(); if (now !== stood) { stood = now; it.mine.stand(me.x - Math.sin(me.turn) * .05, me.z + Math.cos(me.turn) * .05, Math.PI - me.turn, 1); it.bolts.forget(); } if (Math.floor(time * 14) !== beat) { beat = Math.floor(time * 14); it.bolts.charge(beat, much); }
          if (phase === "charged" && since > 7 && !seen.has("oath")) { seen.add("oath"); show.says("You", OATH); } if (phase === "charged" && since > 13) { phase = "ring"; since = 0; show.says(null); it.ring.visible = true; }
          if (phase === "ring") { it.ringLight(it.ring.position.toArray(), .016 * soft((since - .5) / 1.5)); it.mine.way.visible = since > 1.2; if (since > 3.5) show.says("Jax", woman ? JAX.her : JAX.him); if (since > 9) { phase = "end"; show.says(null); show.told(LAST); } }
        }
      }
      show.can(can); if (use && act) act();
      const goesOn = !["white", "selves", "one", "charged", "ring", "end"].includes(phase); it.all.seconds.value += goesOn ? dt : 0; it.rain.uniforms.time.value = it.all.seconds.value; if (it.splashes) it.splashes.uniforms.time.value = it.all.seconds.value;
      if (it.folk && goesOn) { it.folk.people.forEach((view) => { view.lives = (view.lives || 0) + dt; }); const shown = it.folk.people.filter((view, n) => view !== it.mine?.own && !view.row.light && view !== reflected && view.person.root.visible && ((n + Math.round(time * 60)) % 2 === 0 || view.group.position.distanceToSquared(it.camera.position) < 36)); it.folk.step(dt, time, shown); }
      place(); it.folk?.far(it.camera); it.lights(); it.moved();
    },
    draw() { return it && !busy ? it.render() : null; },
  };
};
