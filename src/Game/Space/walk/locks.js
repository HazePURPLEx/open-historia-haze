/*! Open Historia — going out of a dome and in again, through a lock, in a suit © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// While domes stand there is no air outside. A lock has two doors, and never both open: he walks up, the near one sinks into the ground, it shuts behind him,
// the lock empties or fills, and the other one opens. He has his suit on from then until he is in again. Nothing to press, and he can stay out as long as he likes.
// Pure: scene.js draws the doors by `open`, finish.js his visor by `suit`. `l` is measured along a lock, outwards, and `w` across it (city.js draws it so).
import { DOME } from "./plan.js";
import { airIn, PASSAGE, WIDE } from "./solid.js";

/** Where the doors stand, to each side of a lock's middle; how long one takes to open; how long the lock empties or fills. */
export const DOOR = 2.7, OPENS = 0.8, FILLS = 1.6;
const NEAR = 4, LET = 0.85, BESIDE = 3.3;

// Nobody can breathe in the open there, and no dome stands yet: he has his suit on all the time.
const SUITED = { locks: [], suit: 1, now: "out", air: (x, z) => ({ x, z }), step: () => false };
export const needsSuit = (city) => city.roof > 0.01 && !city.domes.length;

/** `at`: { x, z }, where he begins: under a dome, or outside in his suit. Null where one can breathe in the open: there he walks as he likes. */
export const createLocks = (city, at) => {
  const inside = airIn(city); if (!inside) return needsSuit(city) ? SUITED : null;
  // (`from`: the side he came in by, -1 the dome's and 1 the street's; `full`: how far it is filled with air, 0 to 1; `past`: he has been beyond its middle.)
  const locks = city.locks.map((one) => ({ ...one, c: Math.cos(one.turn), s: Math.sin(one.turn), open: [0, 0], full: 1, from: 0, past: false })), out = DOME + 0.5 + WIDE;
  const seen = (one, x, z) => { const dx = x - one.x, dz = z - one.z; return { l: dx * one.c + dz * one.s, w: dz * one.c - dx * one.s }; }, spot = (one, l, w) => ({ x: one.x + one.c * l - one.s * w, z: one.z + one.s * l + one.c * w }), hold = (v, a, b) => Math.min(b, Math.max(a, v));
  const by = (x, z) => { for (const one of locks) { if (Math.abs(x - one.x) > 12 || Math.abs(z - one.z) > 12) continue; const { l, w } = seen(one, x, z); if (Math.abs(l) < NEAR + DOOR && Math.abs(w) < BESIDE) return { one, l, w }; } return null; };
  const domed = (x, z) => { const to = inside(x, z); return Math.hypot(to.x - x, to.z - z) < 1e-6; }, where = (x, z) => { const it = by(x, z); return it && Math.abs(it.l) <= DOOR ? it.one : domed(x, z) ? "in" : "out"; };
  let now = where(at.x, at.z), suit = now === "out" ? 1 : 0; if (typeof now === "object") now.from = -1;
  return {
    locks, get suit() { return suit; }, /** "in", "out" or "lock". */ get now() { return typeof now === "object" ? "lock" : now; },
    /** For createWalker's `air`: the nearest place to x, z where he can be. */
    air(x, z) {
      const it = by(x, z);
      if (it) {
        const { one, l, w } = it, [first, last] = one.open.map((v) => v > LET), half = PASSAGE.half;
        if (now === one) return spot(one, hold(l, first ? -9 : WIDE - DOOR, last ? 9 : DOOR - WIDE), Math.abs(l) > DOOR + 0.6 ? w : hold(w, -half, half));
        if (now === "in" && l > -DOOR - WIDE) return first ? spot(one, l, hold(w, -half, half)) : spot(one, -DOOR - WIDE, w);
        if (now === "out" && l < DOOR + WIDE) return last ? spot(one, l, hold(w, -half, half)) : spot(one, DOOR + WIDE, w);
      }
      if (now !== "out") return inside(x, z);
      for (const one of city.domes) { const dx = x - one.x, dz = z - one.z, d = Math.hypot(dx, dz); if (d < out) return { x: one.x + (dx / d) * out, z: one.z + (dz / d) * out }; } return { x, z };
    },
    /** Some time goes by. Gives whether a door has moved. */
    step(dt, { x, z }) {
      const it = by(x, z), was = now; let moved = false;
      if (it && Math.abs(it.l) <= DOOR) now = it.one; else if (typeof was === "object") now = it && it.l > 0 ? "out" : "in"; if (now !== was && typeof now === "object") { now.from = was === "out" ? 1 : -1; now.past = false; }
      for (const one of locks) {
        const here = it?.one === one, l = here ? it.l : 0, want = [false, false];
        if (now === one) {
          // (He turns round in it: the door he came by opens again.)
          if (l * one.from < 0) one.past = true; else if (one.past && l * one.from > DOOR - 1.2) { one.from = -one.from; one.past = false; }
          const back = one.from < 0 ? 0 : 1, clear = l * one.from < DOOR - WIDE - 0.15, full = back ? 1 : 0; if (!clear) want[back] = one.open[back] > 0; // (It doesn't shut on him.)
          if (clear && one.open[back] === 0) { one.full = hold(one.full + (full ? dt : -dt) / FILLS, 0, 1); suit = full ? Math.min(suit, 1 - one.full) : Math.max(suit, 1 - one.full); if (one.full === full) want[1 - back] = true; }
        } else if (here && now === (l < 0 ? "in" : "out")) want[l < 0 ? 0 : 1] = true;
        for (const k of [0, 1]) { const to = want[k] && one.open[1 - k] === 0 ? 1 : 0; if (one.open[k] !== to) { one.open[k] = hold(one.open[k] + Math.sign(to - one.open[k]) * (dt / OPENS), 0, 1); moved = true; } }
        if (now !== one && (one.open[0] || one.open[1])) one.full = one.open[0] ? 1 : 0;
      }
      if (typeof now === "string") suit = now === "out" ? 1 : 0; return moved;
    },
  };
};
