/*! Open Historia — mining from the ship: the beam, the rock that gives way, and the pieces drawn in © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Sums only, as in flight.js, and given that flight's own state: the rocks that drift there are those it moves, and some of them have ore (`ore`: { good, left, all }). A beam held on one
// steadies it and heats it, and piece after piece breaks loose (`pieces`), drifts off, is drawn in once the ship is near, and is aboard as it gets there. Shot to pieces with the guns a rock
// is only rubble. What lies in which rock, and how hard it is, is ores.js's, what fits in the hold hold.js's.
import * as THREE from "three";
import { HARD, oreBy, partAt, piecesIn } from "../../../../runtime/space/age/ores.js";
import { lumpOf } from "../../zoom/rocks.js";
import { broken, groundAt, metAt } from "../flight.js";

export const MINE = Object.freeze({ reach: 260, skims: 420, pulls: 190, lets: 0.7, quick: 95, lives: 180, far: 900 });
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), ease = (rate, dt) => 1 - Math.exp(-rate * dt), back = new THREE.Quaternion(), spin = new THREE.Quaternion();
// How far out the stone of a shape goes, any way from its middle: the beam ends on it, not inside it.
const skins = new Map(), skinOf = (lump, n) => { if (!skins.has(lump)) skins.set(lump, new Map()); const own = skins.get(lump); if (!own.has(n)) { const g = lump(n, 6), p = g.attributes.position, all = Array.from({ length: p.count }, (_, k) => { const v = V().fromBufferAttribute(p, k), far = v.length(); return { v: v.divideScalar(far), far }; }); g.dispose(); own.set(n, all); } return own.get(n); };
const outAt = (rock, way, lump = lumpOf) => { let best = -2, far = 1; for (const one of skinOf(lump, rock.shape % 5)) { const d = one.v.dot(way); if (d > best) { best = d; far = one.far; } } return far * rock.r; };
/** Where a line first meets the stone of a rock, or null: { at, way (from the middle of the rock, as it is turned) }. `lump`: whose shapes they are. */
export const stoneAt = (rock, from, way, lump = lumpOf) => {
  const turned = back.copy(rock.turn).invert(), a = from.clone().sub(rock.at).applyQuaternion(turned), b = way.clone().applyQuaternion(turned), near = metAt(from, way, rock.at, rock.r * 1.45); if (near === null) return null;
  const p = V(), step = (rock.r * 2.9) / 36; for (let t = near, n = 0; n <= 36; n += 1, t += step) { p.copy(a).addScaledVector(b, t); const far = p.length(); if (far < outAt(rock, p.clone().divideScalar(far || 1), lump)) return { at: from.clone().addScaledVector(way, t), way: p.normalize().clone(), off: t }; } return null;
};
// The smallest and the largest rocks that drift about (flight.js).
const LEAST = 3, MOST = 16;

// `place()`: the place he is at; `room(good)`: how many pieces of it still fit; `dice`: 0 to 1; `took(good)`: a piece is aboard.
// `skims()`: whether he is at a giant, whose clouds hold helium-3: the beam on them brings it up without a rock.
export const createMine = ({ place, room, took = () => {}, skims = () => false, pace = () => 1, dice = Math.random }) => {
  const own = { pieces: [], beam: null, on: null, full: false, skim: null }; let drawn = 0; let last = 0;
  const known = (state) => { const at = place(), part = partAt(at); for (const one of state.targets) if (one.kind === "rock" && one.ore === undefined) { const good = !one.piece && dice() < part ? oreBy(at, dice()) : "", all = good && piecesIn(good, (one.r - LEAST) / (MOST - LEAST)); one.ore = good ? { good, left: all, all, done: 0, hot: V(), heat: 0 } : null; } };
  // The rock the pointer is on, a little larger than it looks: { on, at (where the line meets it) }.
  const aimed = (state, { from, way }) => { const ground = groundAt(state, from, way) ?? Infinity; let on = null, off = ground; for (const one of state.targets) { if (one.kind !== "rock") continue; const t = metAt(from, way, one.at, one.r + one.at.distanceTo(from) * 0.012); if (t !== null && t < off) { off = t; on = one; } } return on; };
  const loose = (state, rock) => {
    const { ore } = rock, out = ore.hot.clone().multiplyScalar(outAt(rock, ore.hot)).applyQuaternion(rock.turn), from = rock.at.clone().add(out); ore.left -= 1; ore.done = 0;
    own.pieces.push({ id: (last += 1), good: ore.good, at: from, way: rock.way.clone().addScaledVector(out.normalize(), 7 + 5 * dice()).add(V(dice() - 0.5, dice() - 0.5, dice() - 0.5).multiplyScalar(7)), turn: new THREE.Quaternion().random(), axis: V(dice() - 0.5, dice() - 0.5, dice() - 0.5).normalize(), spin: 0.8 + 2 * dice(), r: 0.62 + 0.3 * dice(), shape: Math.floor(dice() * 5), seed: dice(), age: 0 });
    state.events.push({ kind: "bump", at: from.clone() }); if (ore.left <= 0) { rock.ore = null; broken(state, rock); } else rock.r *= 0.98;
  };
  return Object.assign(own, {
    /** `held`: the beam is on; `aim`: { from, way }, the line of the pointer into the world; `muzzle`: where the beam leaves the ship. */
    step: (dt, state, { held = false, aim, muzzle }) => {
      known(state); own.on = aimed(state, aim); own.beam = null; own.skim = null; const good = own.on?.ore?.good; own.full = Boolean(good) && room(good) - own.pieces.filter((one) => one.good === good).length <= 0;
      if (held) {
        const rock = own.on, near = rock && rock.at.distanceTo(state.at) - rock.r < MINE.reach, seen = near ? stoneAt(rock, aim.from, aim.way)?.at || rock.at : null, to = near ? seen.clone() : aim.from.clone().addScaledVector(aim.way, MINE.reach), way = to.sub(muzzle).normalize(), hits = near ? stoneAt(rock, muzzle, way) || stoneAt(rock, muzzle, rock.at.clone().sub(muzzle).normalize()) : null, off = near ? hits?.off ?? rock.at.distanceTo(muzzle) : Math.min(MINE.reach, groundAt(state, muzzle, way) ?? MINE.reach);
        own.beam = { from: muzzle.clone(), to: hits?.at || muzzle.clone().addScaledVector(way, off), rock: near ? rock : null };
        if (!near && skims()) { const down = groundAt(state, muzzle, way); if (down !== null && down <= MINE.skims) { own.beam.to = muzzle.clone().addScaledVector(way, down); own.full = room("helium3") <= 0; if (!own.full) drawn += (dt * pace()) / HARD.helium3.ship; if (drawn >= 1) { drawn = 0; took("helium3"); } own.skim = { done: drawn }; } }
        // (The beam holds it as well: it stops turning and drifting under it.)
        if (near) { rock.spin *= Math.exp(-dt * 1.6); rock.way.multiplyScalar(Math.exp(-dt * 0.8)); const { ore } = rock; if (ore) { const hit = hits?.way || own.beam.to.clone().sub(rock.at).normalize().applyQuaternion(back.copy(rock.turn).invert()); if (ore.heat < 0.02) ore.hot.copy(hit); else ore.hot.lerp(hit, ease(2.2, dt)).normalize(); ore.heat += (1 - ore.heat) * ease(1.1, dt); if (!own.full) { ore.done += (dt * pace()) / HARD[ore.good].ship; if (ore.done >= 1) loose(state, rock); } } }
      }
      for (const one of state.targets) if (one.ore && !(own.beam?.rock === one)) one.ore.heat *= Math.exp(-dt * 0.45);
      for (const one of [...own.pieces]) {
        one.age += dt; one.turn.multiply(spin.setFromAxisAngle(one.axis, one.spin * dt)); const to = state.at.clone().sub(one.at), far = to.length();
        if (one.age > MINE.lets && far < MINE.pulls && room(one.good) > 0) { const want = to.divideScalar(far || 1).multiplyScalar(Math.min(MINE.quick, 26 + far * 0.9)).add(state.way); one.way.lerp(want, ease(1.9, dt)); if (far < state.row.long * 0.45 + 1.2) { own.pieces.splice(own.pieces.indexOf(one), 1); took(one.good); continue; } } else one.way.multiplyScalar(Math.exp(-dt * 0.5));
        one.at.addScaledVector(one.way, dt); if (one.age > MINE.lives || far > MINE.far) own.pieces.splice(own.pieces.indexOf(one), 1);
      }
      return own;
    },
    /** All that flies about is turned about 0 and then moved (scene.js `shift`). */
    shift: (turn, by) => { for (const one of own.pieces) { one.at.applyQuaternion(turn).add(by); one.way.applyQuaternion(turn); one.turn.premultiply(turn); } },
    clear: () => { own.pieces.length = 0; own.beam = null; own.on = null; own.skim = null; },
  });
};
