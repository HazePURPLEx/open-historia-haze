/*! Open Historia — a battle on one level: wreckage that floats, is dragged and thrown, and the pieces that break off © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Sums only. Each piece: { id, at, way, turn, axis, spin, r (how far round, in lengths), look ("" for a half of a ship: `of` has which), big (a half), held (who has hold of it), thrown: { by, side } while it was thrown and still flies fast, born }.
import * as THREE from "three";
import { HEAVY_ARMS } from "../../../../../runtime/space/weapons.js";
import { ABOVE } from "./numbers.js";
import { flat, level, shove } from "./sail.js";

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), a = V(), q = new THREE.Quaternion(), LOOKS = ["plate", "lump", "frame"], FAST = 70;
const any = (dice) => V(dice() - 0.5, dice() - 0.5, dice() - 0.5).normalize();
const room = (kit) => { if (kit.junk.length < ABOVE.most) return; const n = kit.junk.findIndex((one) => !one.held && !one.thrown); if (n >= 0) kit.junk.splice(n, 1)[0].gone = true; };
const put = (kit, state, more) => { room(kit); const { dice } = state, one = { id: (kit.last += 1), way: V(), turn: new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), any(dice)), axis: any(dice), spin: 0.15 + 0.6 * dice(), held: 0, thrown: null, born: state.seconds, hot: 1, ...more }; flat(state, one.way); level(state, one.at); kit.junk.push(one); return one; };
/** A piece of plating, frame or works, `r` across. */
export const chunk = (kit, state, at, way, r, hot = 1) => put(kit, state, { at: at.clone(), way: way.clone(), r, look: LOOKS[Math.floor(state.dice() * LOOKS.length)], hot });
// A cut through a ship: what is on the side its normal points to stays, `w` from its middle.
const half = (kit, state, one, cut, way, r) => { const mid = a.set(cut.x, cut.y, cut.z).multiplyScalar(Math.abs(cut.w) + r * 0.3).applyQuaternion(one.turn).clone(); return put(kit, state, { at: one.at.clone(), turn: one.turn.clone(), way, r, big: true, look: "", cut, mid, of: one.id, axis: state.frame.up.clone().addScaledVector(any(state.dice), 0.4).normalize(), spin: (state.dice() < 0.5 ? -1 : 1) * (0.06 + 0.1 * state.dice()) }); };
/** What floats about from some older fight before this one begins: halves of ships of the kinds that are here, and plates and frames. */
export const strew = (kit, state) => {
  const { dice, frame } = state, across = V().copy(frame.ahead).cross(frame.up), kinds = [...new Set(state.ships.filter((one) => one.k.big && one.k.half[2] < 100).map((one) => one.k))].sort((x, y) => x.half[2] - y.half[2]).slice(0, 2);
  for (let n = 0; n < ABOVE.wrecks; n += 1) {
    const at = level(state, frame.at.clone().addScaledVector(across, (n / (ABOVE.wrecks - 1) - 0.5) * 820 + (dice() - 0.5) * 60).addScaledVector(frame.ahead, (dice() - 0.5) * 300)), k = n % 3 ? null : kinds[(n / 3) % kinds.length | 0]; if (!k) { chunk(kit, state, at, any(dice).multiplyScalar(3), 8 + 10 * dice() ** 2, 0); continue; }
    const s = dice() < 0.5 ? 1 : -1, cut = V((dice() - 0.5) * 0.5, 0, 1).normalize().multiplyScalar(s), old = { k, id: 0, at, turn: new THREE.Quaternion().setFromAxisAngle(frame.up, dice() * 6.283) }; Object.assign(half(kit, state, old, new THREE.Vector4(cut.x, cut.y, cut.z, 0), V(), k.half[2] * 0.42), { old, hot: 0, spin: 0.03 });
  }
};
/** A large ship breaks in two, and scatters pieces of itself. */
export const breakUp = (kit, state, one) => {
  const { dice } = state, l = one.k.half[2], cut = V((dice() - 0.5) * 0.5, 0, 1).normalize(), off = (dice() - 0.5) * l * 0.5, had = one.torn, along = a.set(0, 0, -1).applyQuaternion(one.turn).clone(), list = [];
  for (const s of [1, -1]) list.push(half(kit, state, one, new THREE.Vector4(cut.x * s, cut.y * s, cut.z * s, off * s), one.way.clone().multiplyScalar(0.4).addScaledVector(along, -s * (4 + 5 * dice())), l * 0.42));
  const many = Math.round(2 + l / 16); for (let n = 0; n < many; n += 1) { const out = flat(state, any(dice)).normalize(); chunk(kit, state, one.at.clone().addScaledVector(out, l * 0.4 * dice()), one.way.clone().multiplyScalar(0.5).addScaledVector(out, 10 + 22 * dice()), 5 + l * 0.12 * dice()); }
  kit.halves.set(one.id, had ? list.slice(0, 1) : list);
};
/** A part of a ship was shot out: a piece of it comes off there. */
export const comesOff = (kit, state, one, at) => { const out = flat(state, a.copy(at).sub(one.at)).normalize().clone(); chunk(kit, state, at, one.way.clone().multiplyScalar(0.6).addScaledVector(out, 14 + 10 * state.dice()), Math.max(4, one.k.half[2] * 0.13)); };
/** It can hardly fight on: its bow goes, or a strip of the side where it was hit last, and the guns that stood there with it. */
export const tearOff = (kit, state, one, at) => {
  if (one.torn) return; const [w, , l] = one.k.half; a.copy(at).sub(one.at).applyQuaternion(q.copy(one.turn).invert()); const side = Math.sign(a.x) || 1, ahead = a.z < l * 0.1, cut = ahead ? new THREE.Vector4(-side * 0.42, 0, 0.907, -l * (0.4 + 0.1 * state.dice())) : new THREE.Vector4(-side, 0, 0, -w * 0.45);
  one.torn = cut; const out = V(ahead ? side * 0.5 : side, 0, ahead ? -0.8 : 0.1).applyQuaternion(one.turn); half(kit, state, one, new THREE.Vector4(-cut.x, -cut.y, -cut.z, -cut.w), one.way.clone().multiplyScalar(0.7).addScaledVector(out, 11), l * (ahead ? 0.24 : 0.2)); kit.tore.push({ id: one.id, of: kit.junk.at(-1) });
  for (const it of one.parts) if (it.gun !== undefined && it.at.x * cut.x + it.at.y * cut.y + it.at.z * cut.z < cut.w) it.out = true;
};
/** Where a piece is, to take hold of or to hit: a half of a ship turns about the ship's middle, and lies to one side of it. */
export const middleOf = (one, into = V()) => (one.big ? into.set(one.cut.x, one.cut.y, one.cut.z).multiplyScalar(one.cut.w + one.r * 0.7).applyQuaternion(one.turn).add(one.at) : into.copy(one.at));
/** A moment of all of them. */
export const drift = (kit, state, dt, { harm, tell, isFoe, there }) => {
  for (const one of kit.junk) {
    one.at.addScaledVector(one.way, dt); one.turn.premultiply(q.setFromAxisAngle(one.axis, one.spin * dt)); one.hot = Math.max(0, one.hot - dt * 0.08); const quick = one.way.length(); if (!one.held) one.way.multiplyScalar(Math.exp(-(quick > 30 ? 0.22 : 0.05) * dt));
    a.copy(one.at).sub(state.frame.at); const out = a.length(); if (out > ABOVE.field * 1.25) { one.gone = true; continue; }
    if (!one.thrown) continue; if (quick < FAST) { one.thrown = null; continue; } const mid = middleOf(one);
    for (const it of state.ships) {
      if (!there(it) || state.seconds < it.comes || !isFoe(state, one.thrown.side, it.side) || one.thrown.had.has(it.id)) continue; q.copy(it.turn).invert(); a.copy(mid).sub(it.at).applyQuaternion(q); const [w, , l] = it.k.half; if (Math.hypot(a.x / (w + one.r), a.z / (l + one.r)) > 1) continue;
      one.thrown.had.add(it.id); const much = HEAVY_ARMS.tractor.harm * (one.r / 10) * Math.min(1.3, quick / HEAVY_ARMS.tractor.quick), at = it.k.big ? mid.clone().lerp(it.at, 0.3) : it.at.clone(); shove(state, it, one.way.clone().multiplyScalar(Math.min(1, (one.r * 1.6) / it.k.half[2])), at); harm(state, it, much, at, one.thrown.by, "tractor", "tractor", one.thrown.side); tell(state, "heavy", { what: "crashed", at, r: one.r });
      if (it.k.big) { one.way.multiplyScalar(-0.18); one.thrown = null; break; }
    }
  }
  if (kit.junk.some((one) => one.gone)) kit.junk = kit.junk.filter((one) => !one.gone);
};
