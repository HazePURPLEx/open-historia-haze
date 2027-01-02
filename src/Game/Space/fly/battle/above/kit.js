/*! Open Historia — a battle on one level, for the view from above: the same fight, flown another way © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Sums only. battle.js fights the battle: whom each goes for, guns, shields, parts, who gives up, and what came of it. This seats its ships on one level, sails the large ones there (sail.js), and adds what one level is good for: heavy weapons (heavy.js),
// wreckage (junk.js), hits that throw ships aside, and that he can go over to any ship of his squad at any moment, his own small one included. createBattle({ …, kit: createKit({ … }) }); `stepBattle(state, { turn, go, fire, arms: [held, held], aim }, dt)`.
import * as THREE from "three";
import { HEAVY_ARMS, WEAPONS } from "../../../../../runtime/space/weapons.js";
import { FIGHT, LINE, MIX, STAGES, YOURS } from "../../../../../runtime/space/battleKinds.js";
import { metShip } from "../battle.js";
import { crippled, gunWorks } from "../parts.js";
import { armsOf, flyThings, itself, work } from "./heavy.js";
import { breakUp, comesOff, drift, strew, tearOff } from "./junk.js";
import { ABOVE } from "./numbers.js";
import { flat, level, meet, sailByHand, sailItself, sailSmall, settle, shove, within } from "./sail.js";

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), a = V(), b = V();
const ahead = (one) => one.at.clone().addScaledVector(one.front, 300);
// The heavy weapons in a battle whose large ships fight from afar.
const far = () => Object.fromEntries(Object.entries(HEAVY_ARMS).map(([key, row]) => [key, { ...row, reach: row.reach * LINE.reach, ...(row.quick ? { quick: row.quick * LINE.quick } : {}) }]));
// Where each side stands at the beginning: its large ships side by side, the largest in the middle; its small ones before them.
const seat = (state) => {
  const { frame } = state; state.sides.forEach((side, n) => {
    const across = V().copy(side.face).cross(frame.up), mine = state.ships.filter((one) => one.side === n && !one.k.post), large = mine.filter((one) => one.k.big).sort((x, y) => y.k.half[2] - x.k.half[2]), small = mine.filter((one) => !one.k.big), put = (one, x, z) => { one.at.copy(frame.at).addScaledVector(across, x).addScaledVector(side.face, -ABOVE.apart / 2 + z); one.slot.copy(one.at); one.front.copy(side.face); one.up.copy(frame.up); one.way.copy(one.front).multiplyScalar(one.speed); one.station = null; one.cell = undefined; };
    large.forEach((one, k) => { one.place = k; put(one, Math.ceil(k / 2) * (k % 2 ? 1 : -1) * ABOVE.gap, one.k.half[2] < 20 ? -130 : -40 * (k % 2)); one.comes = 0.15 + 0.12 * k; }); small.forEach((one, k) => put(one, (k - (small.length - 1) / 2) * 26, 110 + 18 * (k % 2)));
  });
};
/** `side`: the one he leads. `arms`: for each side, which heavy weapons each kind of ship of it has: [{ <kind>: [key, key] }, …], or [[key, key], …] for the first of that kind, the second and so on. `own`: the first fighter of his side is his own ship (ABOVE.own), and he can fly it too. `flat`: false for an ordinary battle with height, where the ships sail as they always do and he flies his own: then it only adds the heavy weapons (they reach as far and go as quickly as large guns do there, battleKinds.js LINE), the wreckage and the pushing. */
export const createKit = ({ side = 0, arms = [], own = false, flat: isFlat = true } = {}) => {
  const kit = {
    side, flat: isFlat, rows: isFlat ? HEAVY_ARMS : far(), line: isFlat ? ABOVE.line : {}, rules: isFlat ? ABOVE.rules : {}, crowd: ABOVE.own.after, pilot: 0, things: [], beams: [], ropes: [], junk: [], halves: new Map(), tore: [], last: 0, aim: null,
    begins: (state, { setTurn }) => { if (isFlat) seat(state); const met = {}; for (const one of state.ships) { const mine = arms[one.side]?.[one.kind] || [], n = (met[`${one.side} ${one.kind}`] = (met[`${one.side} ${one.kind}`] ?? -1) + 1); one.nth = n; one.heavy = one.k.big ? armsOf(Array.isArray(mine[0]) ? mine[n % mine.length] : mine, state.dice) : []; if (isFlat) setTurn(one); } if (isFlat && own) { const one = state.ships.find((it) => it.side === side && it.kind === "fighter"); if (one) { const { mends } = YOURS.kestrel, [hull, shield] = [YOURS.kestrel.hull, YOURS.kestrel.shield].map((much) => much * ABOVE.own.tough); one.own = mends; one.comes = Infinity; one.role = "hunt"; one.k = { ...one.k, hull, shield, speed: ABOVE.own.speed, turn: ABOVE.own.turn }; one.hull = hull; one.full = one.shield = shield * state.sides[side].shield; } } if (isFlat) { strew(kit, state); kit.pilot = kit.squad(state)[0]?.id || 0; } kit.aim = ahead(state.byId.get(kit.pilot) || state.ships[0]); },
    /** His large ships that still fly, and his own small one, in the order his side has them: those he can go over to. */
    squad: (state) => state.ships.filter((one) => one.side === side && (one.k.big || one.own) && !one.gone && !one.dying && !one.out),
    flown: (state) => { const one = state.byId.get(kit.pilot); return one && !one.gone && !one.dying && !one.out ? one : null; },
    /** He goes over to another. False where that one can't be flown. */
    jump: (state, id) => { if (!isFlat) return false; const one = state.byId.get(id); if (!one || id === kit.pilot || !kit.squad(state).includes(one)) return false; const was = kit.flown(state); if (was) { was.next = 0; for (const arm of was.heavy) arm.takes = 9; } if (one.own && one.comes === Infinity) { const by = was || kit.squad(state).find((it) => it.k.big) || one; one.comes = state.seconds; one.front.copy(by.front); one.at.copy(by.at).addScaledVector(a.copy(by.front).cross(state.frame.up).normalize(), by.k.half[0] + 14); one.way.copy(by.way).addScaledVector(one.front, 40); } kit.pilot = id; state.events.push({ kind: "over", ship: one, from: was }); return true; },
    /** What he points at: the nearest of the others that the pointer's line goes through, a small one also where it goes by a little beside it. However high it is: so whatever lies under the pointer can be hit, from above and from behind. */
    pointed: (state, { origin, direction }) => { let best = null, near = Infinity; for (const one of state.ships) { if (one.gone || one.dying || one.out || state.seconds < one.comes || !state.sides[side].against.includes(one.side)) continue; const far = metShip(origin, direction, one, one.k.big ? 2 : 2 + 0.018 * one.at.distanceTo(origin)); if (far !== null && far - (one.k.big ? 0 : 60) < near) { near = far - (one.k.big ? 0 : 60); best = one; } } return best; },
    aimsSelf: (one) => one.id === kit.pilot,
    step: (state, input, dt, hands) => {
      kit.beams.length = 0; kit.ropes.length = 0; if (isFlat && !kit.flown(state)) { const near = kit.squad(state); if (near.length) kit.jump(state, near[0].id); } const his = kit.flown(state); if (isFlat && input?.aim) kit.aim.copy(input.aim); kit.input = input;
      for (const one of state.ships) { if (!one.heavy?.length || !hands.there(one) || state.seconds < one.comes || state.seconds < state.rules.waits) continue; one.heavy.forEach((arm, n) => work(kit, state, one, arm, one === his ? { held: Boolean(input?.arms?.[n]), aim: kit.aim, on: input?.on } : itself(kit, state, one, arm, hands.got(state, one.goal)), dt, hands)); }
      if (his && input) (his.k.big ? guns : lightGuns)(state, his, input, dt, hands);
      for (const one of state.ships) if (one.own && hands.there(one) && state.seconds - one.hitAt > state.rules.mendsAfter) one.shield = Math.min(one.full, one.shield + one.own * dt);
    },
    moves: (state, one, dt, hands) => { if (!isFlat) return false; if (one.own && one.id === kit.pilot && kit.input && !one.leaves) { sailSmall(state, one, kit.input, dt); return true; } if (one.own) return home(kit, state, one, dt); if (!one.k.big) return false; if (one.id === kit.pilot && kit.input && !one.leaves) sailByHand(state, one, kit.input, dt); else sailItself(state, one, { order: hands.orderOf(state, one), goal: hands.got(state, one.goal), led: kit.flown(state) }, dt); return true; },
    settles: (state, one, dt) => settle(state, one, dt),
    after: (state, dt, hands) => {
      if (isFlat) { meet(state, hands); for (const one of state.ships) if (!one.k.big && !one.gone) within(state, one); } flyThings(kit, state, dt, hands); drift(kit, state, dt, hands);
      // Whoever is hit is thrown a little, and what was shot off floats away.
      for (let n = kit.heard; n < state.events.length; n += 1) {
        const it = state.events[n], { ship: one } = it; if (it.kind === "hit" && it.what !== "lance" && it.what !== "giant" && it.what !== "tractor" && it.what !== "mine" && it.what !== "well" && it.what !== "chain" && it.much > 4 && it.at) shove(state, one, a.copy(one.at).sub(it.at).normalize().multiplyScalar((it.much * ABOVE.push * 4) / (one.k.half[2] + 8)).clone(), it.at);
        else if (it.kind === "part" && one.k.big) comesOff(kit, state, one, it.at); else if (it.kind === "stage" && it.stage === "crippled") tearOff(kit, state, one, it.at); else if (it.kind === "burst" && one.k.big) breakUp(kit, state, one);
      }
      kit.heard = state.events.length;
    },
    heard: 0,
    /** The events were taken: the next ones count from the first again. */
    taken: () => { kit.heard = 0; },
  };
  return kit;
};
// His own small ship without him: back to the ship he flies, and aboard.
const home = (kit, state, one, dt) => {
  const to = kit.flown(state); if (!to || one.leaves) return false; a.copy(to.at).sub(one.at); const far = a.length() - to.k.half[2], off = Math.atan2(b.copy(one.front).cross(a).dot(state.frame.up), one.front.dot(a)); if (far < ABOVE.own.near) { one.comes = Infinity; one.hitAt = -99; return true; }
  sailSmall(state, one, { turn: Math.max(-1, Math.min(1, off * 2)), go: Math.abs(off) < 1 ? 1 : 0.4, rise: { to: 0 } }, dt); return true;
};
// The large guns of the ship he flies shoot where he points, as often and as hard as they do by themselves. (What lies under the pointer, `input.on`, is led, and its height seen to: nobody can judge either by eye.)
const guns = (state, one, input, dt, { shoot, tell, muzzleAt, faces, wild, there, leadOn }) => {
  const on = input.on && there(input.on) ? input.on : null;
  for (const [at, gun] of one.guns.entries()) {
    const { g } = gun; if (g.kind !== "slug") continue; const mix = g.mix || one.k.mix || MIX;
    for (let n = 0; n < gun.cool.length; n += 1) {
      gun.cool[n] -= dt * (one.jammed > state.seconds ? 0.35 : 1); if (!input.fire || gun.cool[n] > 0 || state.seconds < state.rules.waits || (one.stalled || 0) > state.seconds || !gunWorks(one, at, n)) continue;
      const arm = mix[n % mix.length], as = WEAPONS[arm], quick = g.quick * state.line.quick * as.quick, from = muzzleAt(one, g.at[n], V()), way = (on && !on.k.big ? leadOn(from, on, quick, V()) : on ? b.copy(input.aim).addScaledVector(on.way, input.aim.distanceTo(from) / quick) : b.copy(input.aim)).clone().sub(from); if (way.lengthSq() < one.k.half[0] ** 2) continue; way.normalize(); if (!faces(one, g.at[n], flat(state, way.clone()).normalize())) continue;
      gun.cool[n] = g.every * as.every * (crippled(one) ? 1 / STAGES.slow : 1) * (0.9 + 0.2 * state.dice()); wild(state, way, g.wild * 0.6 * as.wild); shoot(state, g.kind, one.id, one.side, from, way, quick, g.harm * as.harm * state.sides[one.side].guns, (g.reach * state.line.reach * as.reach * 1.35) / quick, { big: true, arm }); (gun.ways ||= [])[n] = way; tell(state, "shot", { what: g.kind, arm, at: from, way, big: true, ship: one });
    }
  }
};
// His own small ship's: ahead, where he points, as far to the side as they turn.
const lightGuns = (state, one, input, dt, { shoot, tell, muzzleAt, wild, there, leadOn }) => {
  const on = input.on && there(input.on) ? input.on : null;
  for (const gun of one.guns) for (let n = 0; n < gun.cool.length; n += 1) {
    const { g } = gun; gun.cool[n] -= dt; if (!input.fire || gun.cool[n] > 0 || state.seconds < state.rules.waits || (one.stalled || 0) > state.seconds) continue;
    const from = muzzleAt(one, g.at[n], V()), way = (on && !on.k.big ? leadOn(from, on, g.quick, V()) : on ? b.copy(input.aim).addScaledVector(on.way, input.aim.distanceTo(from) / g.quick) : b.copy(input.aim)).clone().sub(from).normalize(), off = way.angleTo(one.front); if (off > ABOVE.own.cone) way.lerp(one.front, 1 - ABOVE.own.cone / off).normalize();
    gun.cool[n] = g.every * (0.9 + 0.2 * state.dice()); wild(state, way, g.wild * 0.5); shoot(state, g.kind, one.id, one.side, from, way, g.quick, g.harm * FIGHT.his * state.sides[one.side].guns, (g.reach * 1.35) / g.quick, { his: true }); tell(state, "shot", { what: g.kind, at: from, way, ship: one });
  }
};
export { level };
