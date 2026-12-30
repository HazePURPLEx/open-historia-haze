/*! Open Historia — mining from the ship: the beam, the rock that gives way, and the pieces drawn in © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Sums only, as in flight.js, and given that flight's own state: the rocks that drift there are those it moves, and some of them have ore (`ore`: { good, loads, all }). A beam held on one
// steadies it and heats it, and each load breaks loose as a piece (`pieces`) that drifts off, is drawn in once the ship is near, and is aboard as it gets there. Shot to pieces with the guns
// a rock is only rubble. What lies in which rock is ores.js's, what fits in the hold hold.js's.
import * as THREE from "three";
import { HARD, oreBy, partAt } from "../../../../runtime/space/age/ores.js";
import { broken, groundAt, metAt } from "../flight.js";

export const MINE = Object.freeze({ reach: 260, pulls: 190, lets: 0.7, quick: 95, lives: 180, far: 900, swarm: 58 });
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), ease = (rate, dt) => 1 - Math.exp(-rate * dt), back = new THREE.Quaternion(), spin = new THREE.Quaternion();
/** How many loads a rock has: one in the smallest, five in the largest. */
export const loadsIn = (r) => Math.max(1, Math.min(5, Math.round(r / 3.2)));

// `place()`: the place he is at; `room()`: how many loads still fit; `dice`: 0 to 1; `took(good)`: a piece is aboard.
export const createMine = ({ place, room, took = () => {}, dice = Math.random }) => {
  const own = { pieces: [], beam: null, on: null, full: false }; let last = 0;
  const known = (state) => { const at = place(), part = partAt(at); for (const one of state.targets) if (one.kind === "rock" && one.ore === undefined) one.ore = !one.piece && dice() < part ? { good: oreBy(at, dice()), loads: loadsIn(one.r), all: loadsIn(one.r), done: 0, hot: V(), heat: 0 } : null; };
  // The rock the pointer is on, a little larger than it looks: { on, at (where the line meets it) }.
  const aimed = (state, { from, way }) => { const ground = groundAt(state, from, way) ?? Infinity; let on = null, off = ground; for (const one of state.targets) { if (one.kind !== "rock") continue; const t = metAt(from, way, one.at, one.r + one.at.distanceTo(from) * 0.012); if (t !== null && t < off) { off = t; on = one; } } return on; };
  const loose = (state, rock) => {
    const { ore } = rock, out = ore.hot.clone().applyQuaternion(rock.turn).multiplyScalar(rock.r), from = rock.at.clone().add(out); ore.loads -= 1; ore.done = 0;
    own.pieces.push({ id: (last += 1), good: ore.good, at: from, way: rock.way.clone().addScaledVector(out.normalize(), 7 + 5 * dice()).add(V(dice() - 0.5, dice() - 0.5, dice() - 0.5).multiplyScalar(7)), turn: new THREE.Quaternion().random(), axis: V(dice() - 0.5, dice() - 0.5, dice() - 0.5).normalize(), spin: 0.8 + 2 * dice(), r: 0.5 + 0.22 * dice(), shape: Math.floor(dice() * 5), seed: dice(), age: 0 });
    state.events.push({ kind: "bump", at: from.clone() }); if (ore.loads <= 0) { rock.ore = null; broken(state, rock); } else rock.r *= 0.94;
  };
  return Object.assign(own, {
    /** `held`: the beam is on; `aim`: { from, way }, the line of the pointer into the world; `muzzle`: where the beam leaves the ship. */
    step: (dt, state, { held = false, aim, muzzle }) => {
      known(state); own.on = aimed(state, aim); own.beam = null; const coming = own.pieces.length, left = room() - coming; own.full = left <= 0;
      if (held) {
        const rock = own.on, near = rock && rock.at.distanceTo(state.at) - rock.r < MINE.reach, to = near ? rock.at.clone() : aim.from.clone().addScaledVector(aim.way, MINE.reach), way = to.sub(muzzle).normalize(), off = near ? metAt(muzzle, way, rock.at, rock.r * 0.86) ?? rock.at.distanceTo(muzzle) : Math.min(MINE.reach, groundAt(state, muzzle, way) ?? MINE.reach);
        own.beam = { from: muzzle.clone(), to: muzzle.clone().addScaledVector(way, off), rock: near ? rock : null };
        // (The beam holds it as well: it stops turning and drifting under it.)
        if (near) { rock.spin *= Math.exp(-dt * 1.6); rock.way.multiplyScalar(Math.exp(-dt * 0.8)); const { ore } = rock; if (ore) { const hit = own.beam.to.clone().sub(rock.at).normalize().applyQuaternion(back.copy(rock.turn).invert()); if (ore.heat < 0.02) ore.hot.copy(hit); else ore.hot.lerp(hit, ease(2.2, dt)).normalize(); ore.heat += (1 - ore.heat) * ease(1.1, dt); if (!own.full) { ore.done += dt / HARD[ore.good].ship; if (ore.done >= 1) loose(state, rock); } } }
      }
      for (const one of state.targets) if (one.ore && !(own.beam?.rock === one)) one.ore.heat *= Math.exp(-dt * 0.45);
      for (const one of [...own.pieces]) {
        one.age += dt; one.turn.multiply(spin.setFromAxisAngle(one.axis, one.spin * dt)); const to = state.at.clone().sub(one.at), far = to.length();
        if (one.age > MINE.lets && far < MINE.pulls && room() > 0) { const want = to.divideScalar(far || 1).multiplyScalar(Math.min(MINE.quick, 26 + far * 0.9)).add(state.way); one.way.lerp(want, ease(1.9, dt)); if (far < state.row.long * 0.45 + 1.2) { own.pieces.splice(own.pieces.indexOf(one), 1); took(one.good); continue; } } else one.way.multiplyScalar(Math.exp(-dt * 0.5));
        one.at.addScaledVector(one.way, dt); if (one.age > MINE.lives || far > MINE.far) own.pieces.splice(own.pieces.indexOf(one), 1);
      }
      return own;
    },
    /** All that flies about is turned about 0 and then moved (scene.js `shift`). */
    shift: (turn, by) => { for (const one of own.pieces) { one.at.applyQuaternion(turn).add(by); one.way.applyQuaternion(turn); one.turn.premultiply(turn); } },
    clear: () => { own.pieces.length = 0; own.beam = null; own.on = null; },
  });
};
