/*! Open Historia: when a side of a battle gives up, and who of its small ships does what © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// For battle.js: sums only. A side gives up by what it has lost of its whole strength, never because one ship of many is gone. The large ship that leads it counts for more, and the rest shoot worse
// without it. His own side never gives up while he is there: that is his to say ("Fall back"). Turrets and drones count for nothing here, as they can't leave.
import { KINDS, ROLES, WILL } from "../../../../runtime/space/battleKinds.js";
import { EDGE } from "../../../../runtime/space/weapons.js";
import { works } from "./parts.js";

const strength = (ships) => Object.entries(ships).reduce((sum, [kind, many]) => sum + (KINDS[kind]?.post ? 0 : many * (KINDS[kind]?.worth || 0)), 0);
/** How much of its strength a side has lost, 0 to 1, and more where its large lead ship is gone. */
export const lost = (state, n) => { const side = state.sides[n], all = strength(side.ships), down = state.down.ships[n]; return all ? strength(down) / all + (KINDS[side.lead]?.big && down[side.lead] >= side.ships[side.lead] ? state.rules.leads : 0) : 0; };
export const givesUp = (state, n) => !state.sides[n].stands && !(state.you && !state.you.gone && state.you.side === n) && lost(state, n) >= state.rules.gives;

/** How strong a side is now beside another: their ages count as much as their ships. */
export const strongBeside = (state, n, k) => { const now = (i) => state.ships.reduce((sum, one) => sum + (one.side === i && !one.gone && !one.dying && !one.out && !one.k.post ? (one.you ? 3 : KINDS[one.kind]?.worth || 0) : 0), 0), lead = state.sides[n].age - state.sides[k].age, by = EDGE.worth[Math.min(Math.abs(lead), EDGE.worth.length - 1)], theirs = now(k); return theirs ? (now(n) / theirs) * (lead >= 0 ? by : 1 / by) : Infinity; };
/** Whether a side never had a chance against one of those it fights. (His own stays as long as he does.) */
export const hopeless = (state, n) => !state.sides[n].stands && !(state.you && !state.you.gone && state.you.side === n) && state.sides[n].against.some((k) => strongBeside(state, k, n) >= state.rules.hopeless && strongBeside(state, k, n) < Infinity);

/** What a small ship is there for: "hunt" the other small ones, "strike" at the large ones, or "guard" its own. `n`: the how manieth of its side it is. */
export const roleOf = (state, side, n) => {
  const has = (of) => Object.keys(state.sides[of].ships).some((kind) => KINDS[kind].big), role = ROLES.order[n % ROLES.order.length], foes = state.sides[side].against.some(has);
  return (role === "strike" && !foes) || (role === "guard" && !has(side)) ? "hunt" : role;
};
// The fleet carriers of a side that still fly, and those of them whose bays still work.
const carriers = (state, n, there) => state.ships.filter((one) => one.side === n && one.k.bays && there(one)), open = (one) => works(one, "bays");
/** Only so many small ships of a side fly at once; the others wait aboard, each on one of its side's fleet carriers where there are any. `wait` them before the first step, and `launch` now and then. */
export const wait = (state) => { for (let n = 0; n < state.sides.length; n += 1) { const homes = state.ships.filter((one) => one.side === n && one.k.bays); state.ships.filter((one) => one.side === n && !one.k.big && !one.k.post).slice(state.rules.atOnce + WILL.carried * homes.length).forEach((one, k) => { one.comes = Infinity; one.aboard = true; one.home = homes.length ? homes[k % homes.length].id : 0; }); } };
/** How many of a side still wait aboard. */
export const waiting = (state, n) => state.ships.filter((one) => one.side === n && one.aboard && !one.gone).length;
/** What is still aboard a fleet carrier when it falls is lost with it. Gives how many. */
export const lostAboard = (state, home) => { let many = 0; const row = state.down.ships[home.side]; for (const one of state.ships) if (one.home === home.id && one.aboard && !one.gone) { one.gone = true; row[one.kind] = (row[one.kind] || 0) + 1; many += 1; } return many; };
export const launch = (state, there) => {
  for (let n = 0; n < state.sides.length; n += 1) {
    if (state.sides[n].routed) continue; let flies = 0; const ready = []; for (const one of state.ships) { if (one.side !== n || one.k.big || one.k.post || !there(one)) continue; if (!one.aboard) flies += 1; else if (!one.home || open(state.byId.get(one.home))) ready.push(one); }
    if (!ready.length || flies >= state.rules.atOnce + WILL.carried * carriers(state, n, there).filter(open).length) continue;
    const from = state.ships.filter((one) => one.side === n && one.k.big && there(one)), next = ready[Math.floor(state.dice() * ready.length)], home = state.byId.get(next.home) || (from.length ? from[Math.floor(state.dice() * from.length)] : null);
    if (home) { const [w, h, l] = home.k.half; if (home.k.bays) next.at.set((state.dice() < 0.5 ? 1 : -1) * home.k.bays * w, 0, -l * 0.72).applyQuaternion(home.turn).add(home.at); else next.at.copy(home.at).addScaledVector(home.up, -h - 3); next.front.copy(home.front); next.up.copy(home.up); next.speed = next.k.speed * 1.6; } next.aboard = false; next.comes = state.seconds + 0.3; state.events.push({ kind: "launch", ship: next, at: next.at.clone() });
  }
};
