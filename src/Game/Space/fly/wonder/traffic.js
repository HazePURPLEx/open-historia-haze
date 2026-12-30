/*! Open Historia — other ships on their way, a station being built, and what is left of a ship © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The large ships are those of the battles (battle/models.js), all of a kind in one draw, and two made here: a freighter and a liner with lit decks. Lengths as in shipSizes.js.
import * as THREE from "three";
import { sameDice } from "../../../../runtime/space/age/galaxyShape.js";
import { SHIP_METRES, METRES } from "../../../../runtime/space/shipSizes.js";
import { box, hullOf, tube } from "../shapes.js";
import { createHulls, FLASHES } from "../battle/models.js";
import { createStation, METRE } from "../../stations/look.js";

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), WARM = [1, 0.62, 0.3], BLUE = [0.5, 0.75, 1], RED = [1, 0.16, 0.08], GREEN = [0.3, 1, 0.45], WHITE = [0.95, 0.95, 1];
// (Each written about as long as said here, and brought to its real length.)
const freighter = (the) => {
  the.add(hullOf([{ z: -14, w: 0.7, top: 0.6, low: -0.7 }, { z: -12.4, w: 1.7, top: 1.5, low: -1.5, flat: 0.7, side: 0.4 }, { z: -9.2, w: 1.8, top: 1.7, low: -1.6, flat: 0.7, side: 0.4 }]), "hull"); the.add(box(0, 0.75, -13.1, 2.2, 0.3, 0.7), "windows"); the.add(box(0, 2, -10.6, 2, 0.8, 1.8), "deck"); the.add(box(0, 2.1, -11.6, 1.7, 0.36, 0.2), "windows");
  the.add(box(0, 0, 0, 0.9, 0.9, 19), "gap"); for (const x of [-0.75, 0.75]) for (const y of [-0.75, 0.75]) the.add(tube(x, y, -9.2, 9.6, 0.09, 0.09, 6), "ribs");
  const paints = ["ochre", "brick", "slate", "bone", "old", "under"]; let n = 0; for (let k = 0; k < 8; k += 1) for (const [x, y] of [[-1.9, 1.15], [0, 1.95], [1.9, 1.15], [-1.9, -1.15], [0, -1.95], [1.9, -1.15]]) { n += 1; if ((n * 7) % 11 === 0) continue; const b = box(x, y, -7.9 + k * 2.2, 1.74, 1.5, 2.02); the.add(b, paints[(n * 5 + k) % 6]); the.studs(b, 7, 0.1, () => true, "ribs"); }
  const stern = the.add(hullOf([{ z: 9.4, w: 1.6, top: 1.5, low: -1.5, flat: 0.7, side: 0.4 }, { z: 10.6, w: 2.4, top: 2, low: -2, flat: 0.7, side: 0.5 }, { z: 13.6, w: 2.2, top: 1.9, low: -1.9, flat: 0.7, side: 0.5 }]), "under"); the.studs(stern, 130, 0.24, () => true, "ribs"); for (const x of [-1.15, 1.15]) for (const y of [-0.8, 0.8]) the.engine(x, y, 13.6, 0.72, 1, WARM);
  the.lamp(-2.9, 0, -9, 0.9, RED); the.lamp(2.9, 0, -9, 0.9, GREEN); the.lamp(0, 2.6, 12, 0.9, WHITE);
};
const liner = (the) => {
  const line = [[-20, 0.4, 0.4], [-17, 1.5, 1.3], [-10, 2.5, 2.2], [2, 2.9, 2.6], [12, 2.5, 2.3], [17, 1.7, 1.6]], body = the.add(hullOf(line.map(([z, w, t]) => ({ z, w, top: t, low: -t * 0.85, flat: 0.45, side: t * 0.34 }))), "deck"); the.studs(body, 160, 0.3, (p, n) => Math.abs(n.y) > 0.7, "ribs");
  for (const side of [-1, 1]) for (let d = 0; d < 5; d += 1) for (let k = 0; k < 11; k += 1) { const z = -13 + k * 2.45, at = line.findIndex(([a]) => a > z), [a, w0] = line[at - 1], [b, w1] = line[at], w = w0 + ((w1 - w0) * (z - a)) / (b - a); the.add(box(side * (w - 0.02 - 0.05 * Math.abs(d - 2)), -0.62 + d * 0.31, z, 0.12, 0.2, 2.2), "trench"); }
  the.add(hullOf([{ z: -9, w: 0.6, top: 0.2, y: 2.2 }, { z: -6, w: 1.5, top: 0.9, y: 2.3 }, { z: 5, w: 1.7, top: 1.1, y: 2.5 }, { z: 9, w: 0.8, top: 0.5, y: 2.3 }]), "pale"); for (let k = 0; k < 9; k += 1) the.add(box(0, 3.05 + 0.05 * (4 - Math.abs(4 - k)), -4.6 + k * 1.1, 2.7, 0.3, 0.7), "windows");
  for (const side of [-1, 1]) { the.add(hullOf([{ z: 5, x: side * 4.2, w: 0.5, top: 0.5 }, { z: 7, x: side * 4.2, w: 1, top: 0.95 }, { z: 17, x: side * 4.2, w: 0.9, top: 0.9 }]), "hull"); the.add(box(side * 3.1, 0, 10.5, 1.6, 0.3, 4), "deck"); the.engine(side * 4.2, 0, 17, 0.78, 1.2, BLUE); the.lamp(side * 5.3, 0, 8, 1, side > 0 ? GREEN : RED); } the.engine(0, 0, 17, 1.1, 1.2, BLUE);
};
const LOOKS = { freighter: { make: freighter, size: SHIP_METRES.freighter / METRES / 28.6 }, liner: { make: liner, size: 260 / METRES / 38 }, cruiser: null, kestrel: null, gunboat: null, raider: null, warship: null, flagship: null };

// `made`: what others are made with, by their look, as createHulls has it (convoy.js looksOfFleet).
/** `ships()`: a list of { look, at, front, up, burn, hurt, cut, turn } for this picture (`at` a Vector3 in lengths of flight.js; `turn` in place of `front` for one that tumbles). */
export const createTraffic = (ships, { looks = ["freighter", "liner", "cruiser", "kestrel", "gunboat"], made = {} } = {}) => {
  const all = { sun: { value: V(1) }, eye: { value: V() }, earth: { value: V(0, -1) }, below: { value: V(0.1, 0.13, 0.18) }, seconds: { value: 0 }, reach: { value: 1 }, flash: { value: Array.from({ length: FLASHES }, () => new THREE.Vector4()) }, flashTint: { value: Array.from({ length: FLASHES }, () => V(1, 0.7, 0.4)) }, near: { value: new THREE.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1) }, nearAt: { value: new THREE.Matrix4().makeTranslation(9, 9, 9) } }; all.near.value.needsUpdate = true;
  const hulls = createHulls(Object.fromEntries(looks.map((key) => [key, made[key] ?? LOOKS[key]])), () => 40, all), m = new THREE.Matrix4(), q = new THREE.Quaternion(), side = V(), up = V(), back = V(), one1 = V(1, 1, 1), spot = V(), way = V();
  return {
    group: hulls.group, flash: all.flash.value, flashTint: all.flashTint.value,
    set: ({ camera, sun, seconds, sparks, down, below }) => {
      all.sun.value.copy(sun); all.eye.value.copy(camera.position); all.seconds.value = seconds; if (down) all.earth.value.copy(down); if (below) all.below.value.copy(below); hulls.begin(camera);
      ships(seconds).forEach((one, n) => { if (one.turn) q.copy(one.turn); else { back.copy(one.front).negate().normalize(); side.copy(one.up || camera.up).cross(back).normalize(); up.copy(back).cross(side); q.setFromRotationMatrix(m.makeBasis(side, up, back)); } m.compose(one.at, q, one1); const off = one.at.distanceTo(camera.position), burn = one.burn ?? 0.8, kind = hulls.kinds.get(one.look); hulls.put(one.look, m, { close: off < 700, hurt: one.hurt || 0, seed: (n * 0.37 + 0.1) % 1, burn, cut: one.cut, hot: one.hot || 0, mark: one.mark || [0.36, 0.42, 0.52] }); if (one.dark) return;
        const large = 1 + off / 900; for (const e of kind.engines) { if (burn <= 0) break; spot.copy(e.at).applyMatrix4(m); way.set(0, 0, 1).applyQuaternion(q).multiplyScalar(e.r * 9 * e.long * burn); sparks.show(spot, e.r * 3.4 * large, e.tint.map((v) => v * 0.8 * burn)); /* (A streak is bright at its far end: so this one is drawn from where it thins out to the nozzle.) */ sparks.show(spot.addScaledVector(way, 1), e.r * 0.9 * large, e.tint.map((v) => v * 0.9 * burn), 1, way.clone().negate()); }
        kind.lamps.forEach((l, k) => { const on = 0.35 + 0.65 * Math.max(0, Math.sin(seconds * 2.2 + k * 2 + n)) ** 6; sparks.show(spot.copy(l.at).applyMatrix4(m), l.size * 1.4 * large, l.tint.map((v) => v * on)); }); });
      hulls.end();
    },
    dispose: () => { hulls.dispose(); all.near.value.dispose(); },
  };
};
// A wheel with part of its rim still open, and the arc of the welders along the edge of that.
export const createYard = ({ at, turn, key = "wheel", open = 1.15 }) => {
  const station = createStation(key, { shades: false, open }), dice = sameDice(23), group = new THREE.Group(), spot = V(), welds = Array.from({ length: 16 }, (_, n) => ({ a: (n % 2 ? 1 : -1) * (open + 0.02 + 0.09 * dice()), z: (dice() - 0.5) * 48, r: 108 + 26 * dice(), beat: 5 + 9 * dice(), off: dice() * 30 })); group.add(station.group); station.group.position.copy(at); station.group.quaternion.copy(turn); const wheel = station.group.children.find((one) => one.isGroup);
  return { group, wide: station.wide, set: ({ camera, sun, seconds, sparks, down, below }) => { station.set({ sun, eye: camera.position, earth: down, below, seconds: seconds * 0.35 }); for (const one of welds) { const on = Math.sin(seconds * 0.7 + one.off) > -0.2 && dice() > 0.35; if (!on) continue; const a = one.a - Math.PI / 2; spot.set(Math.cos(a) * one.r, Math.sin(a) * one.r, one.z); (wheel || station.group).localToWorld(spot); sparks.show(spot, 1.9 + dice(), [0.75, 0.9, 1.2]); if (dice() < 0.3) for (let k = 0; k < 3; k += 1) sparks.add({ kind: 1, at: spot.clone(), way: V(dice() - 0.5, dice() - 0.5, dice() - 0.5).multiplyScalar(9), lives: 0.7 * dice() + 0.2, size: 0.05, tint: [1, 0.7, 0.35], streak: 0.07 }); } }, dispose: () => station.dispose() };
};
export { METRE };
