/*! Open Historia — the fitted weapons in a battle: what fire.js knows of it © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import { chosen, createArsenal, stepArsenal } from "./fire.js";

/** What his ship brings into a battle: its weapons ready to fire, or null where none is fitted. */
export const arsenalOf = (craft) => (craft?.weapons?.length ? createArsenal(craft.weapons) : null);
/** What his armor makes of what his ship can take (battleKinds.js YOURS): { hull, shield, mends }. */
export const armored = (has, armor) => (armor ? { ...has, hull: has.hull * armor.hull, shield: has.shield * armor.shield } : has);
/** How much of a hit gets through it. */
export const letsThrough = (armor, what) => armor?.takes[what] ?? 1;

const SMALL = 0.8, LARGE = 0.6;
/** A moment of them, beside a battle `state` (battle/battle.js). `does`: { gun(spot) (where one of his guns is), meets, harm, foes(), low, bare } of it; `strong`: how much more his shots do there. */
export const stepWeapons = (state, input, { gun, meets, harm, bare, foes, low, aim, now = state.seconds, pace = 1 }, strong, dt) => {
  const { you, arsenal } = state, all = foes(), { on, off } = aim; // (Those that fall meanwhile are left out as they do.)
  const field = {
    now, pace, dice: state.dice, ship: you, long: state.row.long, aim: input.aim, on, off, foes: () => all.filter((one) => !one.gone && !one.dying && !one.out),
    muzzle: (n) => gun(input.muzzles[n % input.muzzles.length]),
    size: (one) => ({ big: Boolean(one.k.big || one.k.still), r: Math.max(...one.k.half) * (one.k.big ? LARGE : SMALL), long: Math.max(...one.k.half) }),
    meets, harm: (one, much, at, what) => harm(one, much * strong, at, what), bare: (one, much, at) => bare(one, much * strong, at), low,
    stall: (one, seconds) => { one.stalled = Math.max(one.stalled || 0, state.seconds + seconds); }, pull: (one, by) => { if (!one.k.still) one.at.add(by); },
  };
  you.long = state.row.long; stepArsenal(arsenal, { held: input.second }, field, dt); for (const one of arsenal.events.splice(0)) state.events.push({ ...one, ship: you });
};
/** Whether it is shut down just now: it drifts, and neither turns nor shoots. */
export const isStalled = (state, one) => (one.stalled || 0) > state.seconds;
/** What the screen shows of them: { at, charge, marks, rows: [{ key, name, grade, ready }] }, or null. */
export const weaponsTold = (arsenal) => arsenal && { at: arsenal.at, charge: arsenal.charge, marks: arsenal.marks, key: chosen(arsenal)?.key || "", rows: arsenal.rows.map((one) => ({ key: one.key, name: one.name, grade: one.grade, ready: 1 - one.cool / one.every })) };
