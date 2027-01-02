/*! Open Historia — made worlds: where on a world its animals have their homes © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// A herd, a hunter or a few lampkins live at one place of the world, whether he is there or not: the world is cut into squares, and what lives in each, and where, comes from its own number. Nothing is kept of the squares he isn't near. Pure.
import { hash } from "../noise.js";

/** How wide a square is, in metres, and how much of all squares each kind has. What stands first is asked first. */
export const SQUARE = 120, SHARES = Object.freeze([["walker", 0.36], ["lurker", 0.36], ["lampkin", 0.24]]);
/** Numbers from 0 to 1, always the same ones for the same place. */
export const rolls = (...from) => { let n = 0; const at = (k) => hash(Math.imul(from[0] | 0, 73) + k * 7, (from[1] | 0) * 31 - k, (from[2] | 0) + (from[3] | 0) * 101); return () => at((n += 1)); };
/** How many places are looked at for each home. */ export const TRIES = 60;
const EDGE = 0.1;
// The flat land of a description is its own map. A globe has more than one (made/join/charts.js): `at(x, z)` says which, and where on it; `back` the other way round.
const PLAIN = { at: (x, z) => ({ id: 0, x, z }), back: (id, x, z) => ({ x, z }) };
export const createHomes = ({ seed = 1, map = PLAIN } = {}) => {
  const squares = new Map();
  // (Where the ground has no place for what should live there, nobody does.)
  const square = (id, i, k, fits) => {
    const key = `${id}/${i}/${k}`; if (squares.has(key)) return squares.get(key); const dice = rolls(i, k, seed, id), what = dice(); let sum = 0, found = null; const kind = SHARES.find(([, much]) => (sum += much) > what)?.[0];
    for (let n = 0; kind && n < TRIES && !found; n += 1) { const x = (i + EDGE + (1 - 2 * EDGE) * dice()) * SQUARE, z = (k + EDGE + (1 - 2 * EDGE) * dice()) * SQUARE, here = map.back(id, x, z); if (here && map.at(here.x, here.z).id === id && fits(kind, here.x, here.z)) found = { key, kind, x, z, map: id, seed: Math.floor(dice() * 1e6) }; }
    squares.set(key, found); return found;
  };
  return {
    /** All homes within `far` of x, z: [{ key, kind, x, z, seed }], where he counts from now. `fits(kind, x, z)`: whether its ground is right there. */
    near(x, z, far, fits) { const at = map.at(x, z), out = []; for (let i = Math.floor((at.x - far) / SQUARE); i <= (at.x + far) / SQUARE; i += 1) for (let k = Math.floor((at.z - far) / SQUARE); k <= (at.z + far) / SQUARE; k += 1) { const one = square(at.id, i, k, fits); if (!one) continue; const here = map.back(one.map, one.x, one.z); if (here && Math.hypot(here.x - x, here.z - z) < far) out.push({ key: one.key, kind: one.kind, seed: one.seed, x: here.x, z: here.z }); } return out; },
  };
};
