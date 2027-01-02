/*! Open Historia — the finds of an ice planet in a picture of made/scene.js: drawn, solid, heard © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import { fitted } from "../look.js";
import { createGeysers } from "./geyser.js";
import { createGlows } from "./glows.js";
import { HOLE } from "./iceLay.js";
import { createIceOuting, iceAt } from "./iceOuting.js";
import { HALL, SHAPES } from "./shapes.js";
import { createFindSounds } from "./sound.js";
import { createThings } from "./things.js";

/** How high a geyser throws whoever stands where it comes up, in metres: the one under the ice, and those outside. And how fast it carries him aside, so that he comes down beside it. */
const THROWS = [62, 42], ASIDE = [9, 6], /* (Before it breaks out the ground shakes, in hours.) */ WARNS = 0.16;
/** The ice over the hole is ground to whoever is above it: `low`: how high the ground lies at x, z without it, `y`: where his feet are, `bears`: whether it is closed. */
export const overHole = ({ hole }, low, x, z, y, bears) => { const top = hole.y - HOLE.ice; return bears && low < top && y > top - 1.2 && Math.hypot(x - hole.x, z - hole.z) < HOLE.wide + 1 ? top : low; };
/** `made`, `matter`, `places` (iceLay.js's), `walker`, `ride`, `had`: as in onMade.js; `ice`: the ice's surface, a texture; `geysers`: geysersOn's; `hour()`: what hour it is there; `pull`: how hard it pulls; `snow`: what colour lies on everything, [r, g, b]. */
export const createIceFinds = ({ made: into, matter, ice, places, walker, ride = null, geysers, hour, pull, snow, had = null, sounds = createFindSounds() }) => {
  const made = into.fit ? into : Object.assign(Object.create(into), { fit: (look) => fitted(look, into.all) }), outing = createIceOuting(places, { had }), { it } = outing, solid = made.solid(), { hole, hall, mouths, bones, recorder, crates, mast } = places, things = createThings({ made, shapes: SHAPES, matter, dust: snow }), vents = createGeysers({ made, pull, ice, mouths, hole, sized: HOLE }), glows = createGlows({ made });
  let solids = [], said = "", seconds = 0, shown = 0, states = [], now = iceAt(geysers, hour()), key = null, shakes = 0, thrown = null, under = false, loud = 0;
  const stands = (list) => { const is = list.map(([name, rows]) => `${name}${rows.length}`).join(); if (is === said) return; said = is; for (const [id, rows] of solids) solid.drop(id, rows); solids = list.map(([name, rows]) => [`find/${name}`, [[name, Float32Array.from(rows.flatMap(({ x, y, z, turn = 0, size = 1 }) => [x, y, z, turn, size, size, 1, 1, 1, 0.5]))]]]); for (const [id, rows] of solids) solid.add(id, rows); };
  const show = () => {
    const list = { findHall: [hall], findLamp: outing.has("lamp") ? [] : [{ ...hall, y: hall.y + HALL.floor + 1.06, lit: 1.2 + 0.15 * Math.sin(seconds * 1.3) }], findBones: [{ ...bones, y: bones.y - 0.55 }], findRecorder: outing.has("recorder") ? [] : [{ ...recorder, lit: Math.sin(seconds * 4) > 0.2 ? 1.4 : 0.08 }], findBox0: [{ ...crates[0], y: crates[0].y - 0.06 }, { ...crates[2], y: crates[2].y - 0.08 }], findBox1: [{ ...crates[1], y: crates[1].y - 0.05, size: 0.8 }], findMast: [mast] };
    for (const [name, rows] of Object.entries(list)) things.put(name, rows); stands(Object.entries(list).filter(([name, rows]) => rows.length && name !== "findLamp"));
  };
  const spread = Array.from({ length: 70 }, (_, n) => { const u = (n + 0.5) / 70, a = n * 2.39996, y = 1 - 2 * u, r = Math.sqrt(1 - y * y), d = 2.6 + 2.4 * ((n * 0.618) % 1); return [Math.cos(a) * r * d * 1.35, y * d * 0.62, Math.sin(a) * r * d * 1.35, 0.05 + 0.07 * ((n * 0.37) % 1)]; });
  const lights = () => {
    const list = [], beat = 0.85 + 0.15 * Math.sin(seconds * 1.3); if (!outing.has("lamp")) { list.push([hall.x, hall.y + 2.2, hall.z, 1.5, 0.5 * beat, 0.3 * beat, 0.12 * beat], [hall.x, hall.y + 6, hall.z, 15, 0.22 * beat, 0.12 * beat, 0.045 * beat]); }
    states.forEach((one, n) => { const at = mouths[n], k = one.blows ? 1 : Math.max(0, 1 - one.until / WARNS); if (k > 0) list.push([at.x, at.y + 0.8, at.z, n ? 5 : 8, 0.10 * k, 0.28 * k, 0.36 * k]); });
    if (!outing.has("recorder")) { const k = Math.sin(seconds * 4) > 0.2 ? 0.8 : 0.1; list.push([recorder.x, recorder.y + 0.56, recorder.z, 0.3, 1.6 * k, 0.3 * k, 0.15 * k]); }
    shown += ((outing.has("lamp") ? 1 : 0) - shown) * 0.02; if (shown > 0.01) { const a = seconds * 0.09, c = Math.cos(a), s = Math.sin(a); for (const [x, y, z, wide] of spread) list.push([hall.x + (c * x - s * z) * shown, hall.y + 5.4 + y * shown, hall.z + (s * x + c * z) * shown, wide * 1.5, 0.42 * shown, 0.5 * shown, 0.66 * shown]); }
    glows.put(list);
  };
  const inHole = ({ x, y, z }) => y < hole.y - 4 && Math.hypot(x - hole.x, z - hole.z) < HOLE.wide, him = () => { const { me } = walker, driving = Boolean(ride?.driving); return { x: me.x, y: me.y, z: me.z, driving, down: inHole(me) }; };
  const read = () => { const t = hour(); states = mouths.map((_, n) => geysers.at(n, t)); now = iceAt(geysers, t); return states; }; read(); key = states[0].key; show();
  // Whoever is where one blows, he or his rover, is thrown up; over the hole they are carried off it as well.
  const caught = (at, bursts) => { const n = mouths.findIndex((one, k) => states[k].blows && Math.hypot(one.x - at.x, one.z - at.z) < HOLE.mouth * (k ? 0.8 : 1) && at.y < one.y + 2.5); if (n >= 0) return n; return bursts && at.y > hole.y - 3 && at.y < hole.y + 2 && Math.hypot(at.x - hole.x, at.z - hole.z) < HOLE.wide ? 0 : -1; };
  const up = (n, at) => Math.sqrt(2 * pull * (n ? THROWS[1] : at.y > hole.y - 4 ? THROWS[0] - HOLE.deep : THROWS[0])), away = (n, at) => { const one = n ? mouths[n] : hole, x = at.x - one.x, z = at.z - one.z, l = Math.hypot(x, z); return l > 0.3 ? [x / l, z / l, l] : [1, 0, l]; };
  let flung = null;
  return {
    outing, it, places, sounds, things, vents, /** What gives the ground to walker and rover. */ ground: (low, x, z, y) => overHole(places, low, x, z, y, !now.open), get shakes() { return shakes; }, get states() { return states; }, get ice() { return now; }, get down() { return under; },
    warm(render) { for (const { mesh } of vents.sprays) mesh.visible = true; lights(); render(); }, work: () => things.work(),
    /** One moment: gives what happened, by name. */
    step(dt) {
      const { me } = walker, list = [], h = him(); seconds += dt; read(); const bursts = states[0].key !== key; key = states[0].key;
      const d = Math.hypot(me.x - hole.x, me.z - hole.z); if (bursts) { if (d < 1200) list.push("bursts"); shakes = 1 / (1 + d * 0.006); sounds.say("breaks", Math.exp(-d / 260)); } else if (states[0].until < WARNS) shakes = Math.max(shakes, (0.5 * (1 - states[0].until / WARNS)) / (1 + d * 0.02)); shakes = Math.max(0, shakes - dt * 0.5);
      if (!h.driving) { const n = caught(me, bursts); if (n >= 0 && dt > 0) { me.vy = up(n, me); me.air = true; if (!thrown) { list.push("thrown"); sounds.say("lit", 1); } thrown = { n, left: 7 }; } if (thrown) { thrown.left -= dt; const [x, z, l] = away(thrown.n, me), clear = thrown.n || me.y > hole.y + 1.5; if (clear && l < (thrown.n ? 15 : HOLE.wide + 9)) { me.x += x * ASIDE[thrown.n ? 1 : 0] * dt; me.z += z * ASIDE[thrown.n ? 1 : 0] * dt; } if ((!me.air && thrown.left < 6.5) || thrown.left < 0) thrown = null; } } else thrown = null;
      if (ride && dt > 0) { const { car } = ride, n = caught({ x: car.x, y: car.y - 0.8, z: car.z }, bursts); if (n >= 0) { car.v[1] = up(n, { y: car.y - 0.8 }); if (!flung && h.driving) { list.push("thrown"); sounds.say("lit", 1); } flung = { n, left: 7 }; } if (flung) { flung.left -= dt; const [x, z, l] = away(flung.n, car); if ((flung.n || car.y > hole.y + 2) && l < (flung.n ? 15 : HOLE.wide + 9)) { const k = ASIDE[flung.n ? 1 : 0], v = car.v[0] * x + car.v[2] * z; if (v < k) { car.v[0] += x * (k - v) * Math.min(1, dt * 3); car.v[2] += z * (k - v) * Math.min(1, dt * 3); } } if (flung.left < 0 || (car.down && flung.left < 6.5)) flung = null; } }
      const sky = { open: now.open, blows: states[0].blows, until: states[0].until }, was = under; under = h.down; if (under && !was && !h.driving) list.push("fell"); if (under && !now.open && loud !== 1) { list.push("closes"); loud = 1; } if (now.open) loud = 0; list.push(...outing.step(h, sky));
      let near = 0; states.forEach((one, n) => { const a = mouths[n], far = Math.hypot(a.x - me.x, a.z - me.z); if (one.blows) near = Math.max(near, Math.exp(-far / (n ? 60 : 130)) * (n ? 0.7 : 1)); }); sounds.step(seconds, { storm: near, sheltered: false, wall: states[0].until < WARNS ? shakes : 0, stones: under && !outing.has("lamp") ? 0.6 * Math.exp(-Math.hypot(hall.x - me.x, hall.z - me.z) / 20) : 0, side: 0, moves: shakes });
      vents.step(states, now); show(); lights(); return list;
    },
    offers: () => outing.offers(him()), use() { const list = outing.use(him()); for (const one of list) sounds.say(one === "lamp" ? "clock" : "found"); return list; },
    dispose() { glows.dispose(); things.dispose(); vents.dispose(); },
  };
};
