/*! Open Historia: when a side of a battle gives up, and who of its small ships does what © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// For battle.js: sums only. A side gives up by what it has lost of its whole strength, never because one ship of many is gone. The large ship that leads it counts for more, and the rest shoot worse
// without it. His own side never gives up while he is there: that is his to say ("Fall back"). Turrets and drones count for nothing here, as they can't leave.
import { KINDS, ROLES, WILL } from "../../../../runtime/space/battleKinds.js";

const strength = (ships) => Object.entries(ships).reduce((sum, [kind, many]) => sum + (KINDS[kind]?.post ? 0 : many * (KINDS[kind]?.worth || 0)), 0);
/** How much of its strength a side has lost, 0 to 1, and more where its large lead ship is gone. */
export const lost = (state, n) => { const side = state.sides[n], all = strength(side.ships), down = state.down.ships[n]; return all ? strength(down) / all + (KINDS[side.lead]?.big && down[side.lead] >= side.ships[side.lead] ? WILL.leads : 0) : 0; };
export const givesUp = (state, n) => !state.sides[n].stands && !(state.you && !state.you.gone && state.you.side === n) && lost(state, n) >= WILL.gives;

/** What a small ship is there for: "hunt" the other small ones, "strike" at the large ones, or "guard" its own. `n`: the how manieth of its side it is. */
export const roleOf = (state, side, n) => {
  const has = (of) => Object.keys(state.sides[of].ships).some((kind) => KINDS[kind].big), role = ROLES.order[n % ROLES.order.length], foes = state.sides[side].against.some(has);
  return (role === "strike" && !foes) || (role === "guard" && !has(side)) ? "hunt" : role;
};
/** Only so many small ships of a side fly at once; the others leave their ships as there is room. `wait` them before the first step, and `launch` now and then. */
export const wait = (state) => { for (let n = 0; n < state.sides.length; n += 1) state.ships.filter((one) => one.side === n && !one.k.big && !one.k.post).slice(WILL.atOnce).forEach((one) => { one.comes = Infinity; one.aboard = true; }); };
export const launch = (state, there) => {
  for (let n = 0; n < state.sides.length; n += 1) {
    let flies = 0, next = null; for (const one of state.ships) { if (one.side !== n || one.k.big || one.k.post || !there(one)) continue; if (!one.aboard) flies += 1; else next ||= one; }
    if (!next || flies >= WILL.atOnce || state.sides[n].routed) continue; const from = state.ships.filter((one) => one.side === n && one.k.big && there(one)), home = from.length ? from[Math.floor(state.dice() * from.length)] : null;
    if (home) { next.at.copy(home.at).addScaledVector(home.up, -home.k.half[1] - 3); next.front.copy(home.front); } next.aboard = false; next.comes = state.seconds + 0.3; state.events.push({ kind: "launch", ship: next, at: next.at.clone() });
  }
};
