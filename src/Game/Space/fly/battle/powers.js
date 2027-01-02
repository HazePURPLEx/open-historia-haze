/*! Open Historia — powers of his own in a battle in space: a bubble round his ship, lightning that leaps, and slow time © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// For battle.js: sums only. Which ones he has comes with his ship (`craft.powers`), by what each DOES, never by its name: "bubble", "leaps", "slows". Without any, a battle is as it was, to the last shot.
// The game gives him those his powers do up there (runtime/powerSpace.js), and every number of them from the Rules & AI page (age/battles.js battleRules).
import * as THREE from "three";
import { METRES } from "../../../../runtime/space/shipSizes.js";

/** Every limit there is, as it is where nobody has changed it: a battle has its own in `state.rules.powers`. `lasts`, `rests`: seconds of his own. `leaps`: `most` ships at the most, the first no further than `reach` from him and within `beside` radians of where he looks, each next one no further than `leap` from the last; `harm` to each, `large` to a large one. `by`: so many times slower. */
export const POWERS = Object.freeze({
  bubble: Object.freeze({ lasts: 10, rests: 60 }),
  leaps: Object.freeze({ lasts: 0, rests: 20, most: 5, reach: 3600 / METRES, leap: 2000 / METRES, beside: (29 * Math.PI) / 180, harm: 45, large: 240 }),
  slows: Object.freeze({ lasts: 10, rests: 30, by: 5 }),
});
const a = new THREE.Vector3(), b = new THREE.Vector3();

/** His, as a battle begins: { <what it does>: { left, rest } }, or null where he has none. */
export const powersOf = (list) => { const his = (Array.isArray(list) ? list : []).filter((key) => Object.hasOwn(POWERS, key)); return his.length ? Object.fromEntries(his.map((key) => [key, { left: 0, rest: 0 }])) : null; };
const lawOf = (state) => state.rules?.powers || POWERS;
const works = (state, key) => Boolean(state.you && !state.you.down && state.powers?.[key]?.left > 0);
/** Whether nothing can hurt his ship just now. */
export const inBubble = (state) => works(state, "bubble");
/** How quickly time goes by for everybody but him: 1, or less while he slows it. */
export const paceOf = (state) => (works(state, "slows") ? 1 / Math.max(1, lawOf(state).slows.by) : 1);
/** For whoever writes it on the screen: { <what it does>: { on: 0 to 1, how much is left of it, ready: 0 to 1, wait: seconds until he can again } }, or null. */
export const powersTold = (state) => (state.powers ? Object.fromEntries(Object.entries(state.powers).map(([key, { left, rest }]) => { const { lasts, rests } = lawOf(state)[key]; return [key, { on: lasts ? left / lasts : 0, ready: left > 0 ? 0 : rests ? 1 - rest / rests : 1, wait: left > 0 ? 0 : Math.ceil(rest) }]; })) : null);

// Whom the lightning strikes, one after the other: first whoever he aims at or has chosen, or else the nearest to where he looks.
const struck = (state, field) => {
  const { you } = state, { reach, leap, most, beside } = lawOf(state).leaps, foes = field.foes(), ahead = b.set(0, 0, -1).applyQuaternion(you.turn).clone(), off = (one, from) => Math.max(0, one.at.distanceTo(from) - (one.k.big ? one.k.half[2] : 0));
  const near = foes.filter((one) => off(one, you.at) < reach && a.copy(one.at).sub(you.at).angleTo(ahead) < beside), side = (one) => a.copy(one.at).sub(you.at).angleTo(ahead);
  if (most < 1) return []; let next = near.find((one) => one === state.aimed) || near.find((one) => one.id === state.chosen) || near.sort((x, y) => side(x) - side(y))[0]; const all = [];
  while (next) { all.push(next); if (all.length >= most) break; const last = next.at; next = null; let gap = leap; for (const one of foes) { if (all.includes(one)) continue; const far = off(one, last); if (far < gap) { gap = far; next = one; } } }
  return all;
};
/** He uses one. What came of it: "" where it works, "rests" while he can't yet again, "nobody" where there is nobody to strike, "none" where he hasn't got it. `field`: { foes(), harm(one, much, at) }. */
export const usePower = (state, key, field) => {
  const has = state.powers?.[key], { you } = state, law = lawOf(state)[key]; if (!has || !you || you.down || state.over || state.ends) return "none"; if (has.left > 0 || has.rest > 0) return "rests";
  if (key === "leaps") {
    const all = struck(state, field); if (!all.length) return "nobody"; const points = [a.set(0, 0, -you.k.half[2]).applyQuaternion(you.turn).add(you.at).clone()];
    for (const one of all) { const at = one.k.big ? a.copy(points.at(-1)).sub(one.at).setLength(Math.min(...one.k.half)).add(one.at).clone() : one.at.clone(); points.push(at); field.harm(one, one.k.big ? law.large : law.harm, at); }
    has.rest = law.rests; state.events.push({ kind: "leapt", points, ships: all, at: you.at.clone() });
  } else has.left = law.lasts;
  state.events.push({ kind: "power", does: key, on: true, ship: you, at: you.at.clone() }); return "";
};
/** A moment goes by, of his own time. `world`: how much of it went by for the others: whatever of his own is kept by the clock of the battle (how long since he was hit, his next dodge, what his crew mends) goes on at his own pace. */
export const stepPowers = (state, own, world) => {
  const { you, powers } = state; if (!powers || !you) return;
  const ahead = own - world; if (ahead > 0) { you.hitAt -= ahead; if (you.dodges) you.dodges -= ahead; if (you.rolls) you.rolls.at -= ahead; for (const key of Object.keys(you.mendsAt || {})) you.mendsAt[key] -= ahead; for (const one of you.hits || []) one.at -= ahead; }
  for (const [key, has] of Object.entries(powers)) { if (has.left > 0) { has.left -= own; if (has.left <= 0) { has.left = 0; has.rest = lawOf(state)[key].rests; state.events.push({ kind: "power", does: key, on: false, ship: you, at: you.at.clone() }); } } else has.rest = Math.max(0, has.rest - own); }
};
