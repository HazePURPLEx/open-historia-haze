/*! Open Historia — made worlds: who lives in a place, and what moves there © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// For a place made with care (quarter.js): people who go their ways, sell, sit and work, boats, birds and fish. A crowd is simple figures (kitQuarter.js `folk`); whoever of them is near gets
// one of a few real bodies of the game (arms/people.js), always the same for the same somebody. They step aside, look, greet and call out: `say.says`, fixed lines and nothing for the AI.
import { DataTexture, InstancedMesh, Matrix4, MeshBasicMaterial, PlaneGeometry, RedFormat } from "three";
import { hand, strideOf } from "../arms/gait.js";
import { eases, folds, sits, works } from "../aboard/poses.js";
import { N, NN, NT } from "../../../SceneMaker/js/move/rig.js";
import { hash, mix, rgb } from "./noise.js";
import { ROW } from "./spread.js";
import { fitted } from "./look.js";
import { thinned } from "./thinner.js";

const TURN = Math.PI * 2, NEAR = 27, turned = (a) => Math.atan2(Math.sin(a), Math.cos(a)), SEAT = 0.46;
/** `made`: scene.js's; `town`, `here`: a town and one of its places; `crowd`: how many go about; `bodies`: how many of them can be near at once. `people`: async (rows, solid) => arms/people.js's, or null for simple figures only. */
export const createLife = ({ made, town, here, crowd = 72, bodies = 14, people = null, seed = 7 }) => {
  const X = town.x, Z = town.z, says = made.say.says || {}, dyes = (made.say.wears || ["#b5583c", "#e6dabf", "#4f8480", "#cf9a48", "#5d6f8f", "#8f4f5f", "#7d8f5a"]).map(rgb), at = ([x, z]) => [X + x, Z + z], all = [], spoken = []; let folk = null, gone = false, seconds = 0, quiet = 3;
  const roads = here.ways.map((loop) => { const points = loop.map(at), long = [0]; for (let n = 0; n < points.length; n += 1) { const [a, b] = [points[n], points[(n + 1) % points.length]]; long.push(long[n] + Math.hypot(b[0] - a[0], b[1] - a[1])); } return { points, long, whole: long.at(-1) }; });
  const along = (road, t) => { const s = ((t % road.whole) + road.whole) % road.whole; let n = 0; while (road.long[n + 1] < s) n += 1; const a = road.points[n], b = road.points[(n + 1) % road.points.length], k = (s - road.long[n]) / (road.long[n + 1] - road.long[n]), l = road.long[n + 1] - road.long[n]; return [mix(a[0], b[0], k), mix(a[1], b[1], k), (b[0] - a[0]) / l, (b[1] - a[1]) / l]; };
  // Those with a place of their own, each with a body; then those who walk, who share the rest.
  here.stands.forEach((one, n) => { const [x, z] = at([one.x, one.z]); all.push({ n, does: one.does, body: n, x, z, turn: one.turn, home: one.turn, speed: 0, step: 0, look: null, wave: 0 }); });
  for (let n = 0; n < crowd; n += 1) { const lengths = roads.reduce((sum, road) => sum + road.whole, 0); let pick = ((n + hash(n, 1, seed)) / crowd) * lengths, r = 0; while (pick > roads[r].whole) { pick -= roads[r].whole; r += 1; } all.push({ n: all.length, does: "walks", body: here.stands.length + (n % bodies), road: roads[r], t: pick, way: hash(n, 2, seed) > 0.5 ? 1 : -1, pace: 0.85 + 0.55 * hash(n, 3, seed), side: 0.35 + 1.1 * hash(n, 4, seed), aside: 0, rests: 0, x: 0, z: 0, turn: 0, speed: 1, step: hash(n, 5, seed), look: null, wave: 0 }); }
  for (const one of all) Object.assign(one, { her: one.body % 2 === 0, luck: hash(one.body, 6, seed), dye: dyes[one.body % dyes.length], shy: hash(one.n, 7, seed), said: -99, seen: false });
  const slots = Array.from({ length: here.stands.length + bodies }, (_, n) => ({ n, who: n < here.stands.length ? all[n] : null }));
  // What a body does: it goes where its somebody is.
  const acts = (slot) => ({
    step(one, dt) { const who = slot.who; one.seconds += dt; if (!who) { one.awaits = true; return; } one.awaits = !who.near; Object.assign(one, { x: who.x, z: who.z, turn: who.turn, speed: who.speed, step: who.step }); },
    pose(x, one) {
      const { who } = slot; if (!who) return; const { does } = who; let turn = null; if (who.look) turn = turned(Math.atan2(who.look.x - who.x, who.z - who.look.z) - who.turn);
      if (does === "sits") (who.luck > 0.4 ? eases : sits)(x, { ...one, looks: turn }, one.view, SEAT); else if (who.speed < 0.05 && does === "works") works(x, one, one.view); else if (who.speed < 0.05 && does === "folds") folds(x, one.view, { ...one, looks: turn }); else if (who.speed < 0.05 && does === "sells" && !who.wave) works(x, { ...one, seconds: one.seconds * 0.5 }, one.view);
      if (turn !== null && Math.abs(turn) < 1.9 && does !== "sits") { x[NT] = -Math.max(-1.1, Math.min(1.1, turn)); x[NN] = -0.03; }
      if (who.wave > 0) { const k = Math.min(1, who.wave * 3, (2.2 - who.wave) * 4), s = Math.sin(seconds * 9); hand(x, 1, [mix(0.12, 0.34 + 0.09 * s, k), mix(-0.9, 0.62, k), mix(0.1, 0.22, k)], { elbow: 18, bend: -6, palm: 80 * k, shape: "relaxed" }); }
    },
  });
  const nets = { folk0: made.moving("folk0"), folk1: made.moving("folk1"), bird: made.moving("bird"), glider: made.moving("glider"), swims0: made.moving("swims0"), swims1: made.moving("swims1"), fisher0: made.moving("fisher0"), fisher1: made.moving("fisher1"), fisher2: made.moving("fisher2"), boat: made.moving("boat") }, lists = Object.fromEntries(Object.keys(nets).map((name) => [name, { list: new Float32Array(ROW * 160), many: 0 }]));
  // The dim place under whoever stands there, where the sky's light doesn't come.
  const dots = new Uint8Array(1024).map((_, n) => { const d = Math.hypot((n % 32) - 15.5, (n >> 5) - 15.5) / 15.5; return 255 * Math.max(0, 1 - d) ** 1.6; }), round = new DataTexture(dots, 32, 32, RedFormat); round.magFilter = 1006; round.minFilter = 1006; round.needsUpdate = true;
  const flat = new PlaneGeometry(1, 1).rotateX(-Math.PI / 2), dim = new MeshBasicMaterial({ color: "#0a0d14", alphaMap: round, transparent: true, opacity: 0.62, depthWrite: false, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }); dim.onBeforeCompile = (s) => { s.fragmentShader = s.fragmentShader.replace("#include <alphamap_fragment>", "diffuseColor.a*=texture2D(alphaMap,vAlphaMapUv).r;"); };
  const feet = new InstancedMesh(flat, dim, slots.length), where = new Matrix4(); feet.frustumCulled = false; feet.count = 0; feet.renderOrder = 1; made.scene.add(feet);
  const put = (name, x, y, z, turn, wide, tall, tint, luck) => { const to = lists[name], o = to.many * ROW; to.list.set([x, y, z, turn, wide, tall, tint[0], tint[1], tint[2], luck], o); to.many += 1; };
  const speaks = (one, kind) => { const rows = says[kind]; if (!rows?.length || seconds - one.said < 25 || quiet > 0) return false; one.said = seconds; quiet = 2.6 + 2.5 * hash(Math.floor(seconds * 7), one.n, seed); const text = rows[Math.floor(hash(Math.floor(seconds * 13), one.n, seed + 1) * rows.length)]; spoken.push({ one, text, until: seconds + 2.4 + text.length * 0.045 }); return true; };
  const walks = (one, dt, me) => {
    const [x, z, dx, dz] = along(one.road, one.t), wx = dx * one.way, wz = dz * one.way, mx = me.x - one.x, mz = me.z - one.z, far = Math.hypot(mx, mz), ahead = mx * wx + mz * wz, beside = mx * -wz + mz * wx; let wish = one.pace;
    // (He is in the way: they go round him, on the side where he is not; quite close they stand still.)
    let to = 0; if (far < 4.5 && ahead > -0.4 && Math.abs(beside) < 1.3) { to = beside > 0 ? -1.15 : 1.15; if (far < 1.15 && ahead > 0) wish = 0; else wish *= 0.75; if (one.shy < 0.5) speaks(one, "aside"); } one.aside += (to - one.aside) * (1 - Math.exp(-dt * 2.6));
    if (one.rests > 0) { one.rests -= dt; wish = 0; } else if (hash(Math.floor(seconds / 6), one.n, seed + 2) < 0.05 * dt * 6) one.rests = 2 + 4 * one.luck;
    one.speed += (wish - one.speed) * (1 - Math.exp(-dt * 4)); if (one.speed < 0.03) one.speed = 0; one.t += one.way * one.speed * dt; const off = one.side + one.aside, gx = x - wz * off, gz = z + wx * off, was = one.speed > 0 ? Math.atan2(gx - one.x, one.z - gz) : one.turn; if (Math.hypot(gx - one.x, gz - one.z) > 3) { one.x = gx; one.z = gz; one.turn = Math.atan2(wx, -wz); }
    const k = 1 - Math.exp(-dt * 7), free = made.solid().clear(one.x + (gx - one.x) * k, one.z + (gz - one.z) * k, 0.3, 0); one.x = free.x; one.z = free.z; one.step += (one.speed * dt) / strideOf(Math.max(0.3, one.speed)); const face = one.rests > 0.2 && one.look ? Math.atan2(one.look.x - one.x, one.z - one.look.z) : one.speed > 0.1 ? Math.atan2(wx + (gx - one.x) * 0.4, -wz - (gz - one.z) * 0.4) : was; one.turn += turned(face - one.turn) * (1 - Math.exp(-dt * (one.speed > 0.1 ? 5 : 2.5)));
  };
  return {
    all, spoken, get folk() { return folk; },
    /** Settles once their bodies are there. They come one after another; until then they are simple figures. */
    async fill(each) {
      if (!people) return; folk = await people(); if (gone) { folk.dispose(); return; }
      const rows = slots.map((slot) => ({ age: 32, stays: true, lit: 1, kind: "liss", nth: slot.n, drawn: slot.n % 2 ? "him" : "her", name: `${made.say.name} ${slot.n}`, x: (all[slot.n]?.x ?? X) || X, z: (all[slot.n]?.z ?? Z) || Z, turn: 0, acts: acts(slot), slot })); await folk.fill(rows, (row) => { row.slot.has = true; row.body.awaits = true; const { person } = row.body.view, inner = []; person.root.traverse((mesh) => { if (mesh.isMesh && mesh.material.isMeshPhysicalMaterial) inner.push(mesh); }); for (const mesh of inner) mesh.userData.clear = true; person.root.traverse((mesh) => { for (const material of [mesh.material].flat()) fitted(material, made.all); }); thinned(person.root).then((far) => { row.slot.thin = far; }); each?.(row); });
    },
    /** One moment. `me`: { x, z }, where he stands. */
    step(dt, me, camera) {
      seconds += dt; quiet -= dt; for (const to of Object.values(lists)) to.many = 0;
      for (const one of all) { if (one.does === "walks") walks(one, dt, me); one.far = Math.hypot(me.x - one.x, me.z - one.z); one.wave = Math.max(0, one.wave - dt); const close = one.far < 7 && one.far > 0.5; one.look = close && (one.does !== "works" || one.far < 4) ? me : null; if (close && !one.seen) { one.seen = true; if (one.does === "walks" && one.shy > 0.8) one.rests = 2.4; if (one.shy > 0.55) one.wave = 2.2; one.wants = one.does === "sells" ? "sell" : one.shy > 0.62 ? "greet" : one.shy > 0.3 ? "stare" : null; } if (one.far > 14) one.seen = false; if (one.far > 9) one.wants = null; if (one.wants && speaks(one, one.wants)) one.wants = null; if (close && one.does === "sells" && !one.wants && seconds - one.said > 25) one.wants = "sell"; if (["sells", "folds"].includes(one.does)) { const to = one.look && one.wave > 0 ? Math.max(-0.7, Math.min(0.7, turned(Math.atan2(me.x - one.x, one.z - me.z) - one.home))) : 0; one.turn += turned(one.home + to - one.turn) * (1 - Math.exp(-dt * 3)); } }
      // Whose turn it is to have a body: the nearest of those who share it, but not away from somebody he sees near by.
      for (const slot of slots) { if (slot.n >= here.stands.length) { let best = null; for (const one of all) if (one.body === slot.n && (!best || one.far < best.far)) best = one; if (best && best !== slot.who && (!slot.who || slot.who.far > NEAR + 3)) { if (slot.who) slot.who.near = false; slot.who = best; } } const { who } = slot; if (who) who.near = Boolean(slot.has) && who.far < (who.near ? NEAR + 3 : NEAR); if (who?.near) slot.thin?.(who.far); }
      for (const one of all) if (!one.near && one.far < 420) put(one.her ? "folk0" : "folk1", one.x, one.does === "sits" ? -0.42 : 0.02, one.z, one.turn, 1, 1, one.dye, one.speed > 0.05 ? one.step : 0);
      let under = 0; for (const { who } of slots) if (who?.near && who.does !== "sits") { where.makeScale(0.95, 1, 0.95).setPosition(who.x, 0.035, who.z); feet.setMatrixAt(under, where); under += 1; } feet.count = under; feet.instanceMatrix.needsUpdate = true;
      // The boats: those that lie there rock, the others go round.
      for (const [n, one] of here.moored.entries()) { const [x, z] = at([one.x, one.z]); put(`fisher${one.kind}`, x, made.sea + 0.05 * Math.sin(seconds * 1.1 + n * 1.7), z, one.turn + 0.03 * Math.sin(seconds * 0.5 + n), 1, 1, [1, 1, 1], 0.5); }
      for (const [r, loop] of here.sails.entries()) { const road = (loop.road ||= (() => { const points = loop.map(at), long = [0]; for (let k = 0; k < points.length; k += 1) long.push(long[k] + Math.hypot(points[(k + 1) % points.length][0] - points[k][0], points[(k + 1) % points.length][1] - points[k][1])); return { points, long, whole: long.at(-1) }; })()); for (let k = 0; k < 4; k += 1) { const t = seconds * (2.1 + 0.3 * k) + (k / 4) * road.whole + r * 60, [x, z] = [-14, -5, 5, 14].map((d) => along(road, t + d)).reduce((a, b) => [a[0] + b[0] / 4, a[1] + b[1] / 4], [0, 0]), [x2, z2] = [-10, -1, 9, 18].map((d) => along(road, t + d)).reduce((a, b) => [a[0] + b[0] / 4, a[1] + b[1] / 4], [0, 0]); put(k % 2 ? "boat" : `fisher${(k + r) % 3}`, x, made.sea + 0.06 * Math.sin(seconds + k * 2 + r), z, Math.atan2(x2 - x, z - z2), 1, 1, dyes[(k * 2 + r) % dyes.length], 0.5); } }
      for (const [f, flock] of here.birds.entries()) { const [x, z] = at(flock); for (let k = 0; k < 11; k += 1) { const a = seconds * (0.16 + 0.05 * hash(k, f, 8)) * (f % 2 ? 1 : -1) + k * 0.57, r = 24 + 34 * hash(k, f, 9), d = f % 2 ? 1 : -1, glide = Math.sin(seconds * 0.7 + k * 2.1) > 0.25; put("bird", x + Math.cos(a) * r, 13 + 15 * hash(k, f, 10) + 2 * Math.sin(seconds * 0.4 + k), z + Math.sin(a) * r * 0.8, Math.atan2(-Math.sin(a) * d, -Math.cos(a) * d), 1.1, 1.1, [1, 1, 1], glide ? 0.06 : seconds * 2.3 + k * 0.3); } }
      for (let k = 0; k < 6; k += 1) { const [x, z] = at(here.birds[k % 2]), a = seconds * (0.030 + 0.006 * k) + k * 1.9, r = 60 + 26 * k, up = 26 + 9 * ((k * 2) % 5) + 3 * Math.sin(seconds * 0.17 + k), wide = 2.6 + 0.8 * hash(k, 3, seed); put("glider", x + Math.cos(a) * r, up, z + Math.sin(a) * r * 0.75, Math.atan2(-Math.sin(a), -Math.cos(a) * 0.75), wide, wide, dyes[k % dyes.length], seconds * 0.21 + k * 0.37); }
      for (const [f, shoal] of here.shoals.entries()) { const [x, z] = at(shoal); for (let k = 0; k < 16; k += 1) { const a = seconds * 0.22 * (f % 2 ? 1 : -1) + hash(k, f, 11) * 1.8, r = 3.5 + 3 * hash(k, f, 12) + Math.sin(seconds * 0.3 + k), d = f % 2 ? 1 : -1; put(`swims${f % 2}`, x + Math.cos(a) * r, made.sea - 0.5 - 0.9 * hash(k, f, 13), z + Math.sin(a) * r, Math.atan2(-Math.sin(a) * d, -Math.cos(a) * d), 1, 1, [1, 1, 1], seconds * 1.6 + hash(k, f, 14)); } }
      for (const [name, net] of Object.entries(nets)) net(lists[name].list, lists[name].many);
      folk?.step(dt, { threat: null, camera, reach: NEAR + 6 }); for (let n = spoken.length - 1; n >= 0; n -= 1) if (seconds > spoken[n].until || spoken[n].one.far > 14) spoken.splice(n, 1);
    },
    /** Where the head of whoever speaks is, for the words over it. */
    headOf: (one) => { const body = one.near && folk?.all.find((it) => it.row.slot.who === one)?.view.body; return [one.x, body ? body.P[N.head][1] + 0.32 : one.does === "sits" ? 1.5 : 2.05, one.z]; },
    dispose() { gone = true; folk?.dispose(); made.scene.remove(feet); feet.dispose(); flat.dispose(); dim.dispose(); round.dispose(); },
  };
};
