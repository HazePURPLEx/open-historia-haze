/*! Open Historia — made worlds, boarding: how those who fight aboard hold themselves © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Rows for the scene maker's bodies, as crowd/moves.js has them; most are those of there. Down behind something, and the way from one into the next, are made here. Pure.
import { CL, FX, FZ, HX, HY, HZ, KNEE, LEAN, LEG, LIFT, NN, SIZE } from "../../../../SceneMaker/js/move/rig.js";
import { clipsFor } from "../crowd/moves.js";

const RAD = Math.PI / 180, CLIPS = { her: clipsFor("her"), him: clipsFor("him") }, soft = (k) => k * k * (3 - 2 * k);
/** On one knee, head down, the weapon across the chest. */
const kneels = (x, t, build, own) => { own.rifle.row(x, t, build); x[HY] = build.stand * 0.56; x[HZ] = -0.06; x[HX] = 0; x[LEAN] = 9 * RAD; x[CL] += 13 * RAD; x[NN] += 6 * RAD; const [l, r] = LEG; x[l + FX] = build.wide + 0.05; x[l + FZ] = 0.26; x[l + LIFT] = 0; x[l + KNEE] = 10 * RAD; x[r + FX] = -build.wide - 0.04; x[r + FZ] = -0.34; x[r + LIFT] = 52 * RAD; x[r + KNEE] = 8 * RAD; };
/** What somebody does just now: one of the names in `pose`. */
export const nameOf = (one) => (one.state === "yields" ? "handsUp" : one.v > 2.4 ? "rifleRuns" : one.v > 0.05 ? "aimsWalk" : one.low ? "kneels" : one.aims ? "aims" : "rifle");
/** How the weapon is held in it: "aim", "low", or "" for not at all. */
export const holdsIn = (name) => (name === "handsUp" ? "" : name === "aims" || name === "aimsWalk" ? "aim" : "low");
/** One body's own: `row(x, one, build, dt)` puts the row of this moment into `x`. It passes from one thing into the next in a fifth of a second. */
export const createPose = (drawn, luck = 0) => {
  const own = CLIPS[drawn], from = new Float64Array(SIZE), now = new Float64Array(SIZE); let name = "", mix = 1, phase = luck;
  return {
    get name() { return name; },
    row(x, one, build, dt) {
      const next = nameOf(one); if (next !== name) { if (name) { from.set(now); mix = 0; } name = next; } mix = Math.min(1, mix + dt / 0.22); const clip = own[name] || own.rifle; phase += clip.goes ? (one.v * dt) / (clip.stride * (build.stand / 0.95)) : dt / (clip.seconds || 6); const t = phase - Math.floor(phase);
      if (name === "kneels") kneels(x, t, build, own); else clip.row(x, t, build); if (mix < 1) { const k = soft(mix); for (let n = 0; n < SIZE; n += 1) x[n] = from[n] + (x[n] - from[n]) * k; } now.set(x);
    },
  };
};
