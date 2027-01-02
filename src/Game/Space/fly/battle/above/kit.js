/*! Open Historia — a battle on one level, for the view from above: the same fight, flown another way © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Sums only. battle.js fights the battle: whom each goes for, guns, shields, parts, who gives up, and what came of it. This seats its ships on one level, sails the large ones there (sail.js), and adds what one level is good for: heavy weapons (heavy.js),
// wreckage (junk.js), hits that throw ships aside, and that he can go over to any ship of his squad at any moment. createBattle({ …, kit: createKit({ … }) }); `stepBattle(state, { turn, go, fire, arms: [held, held], aim }, dt)`.
import * as THREE from "three";
import { HEAVY_ARMS, WEAPONS } from "../../../../../runtime/space/weapons.js";
import { LINE, MIX, STAGES } from "../../../../../runtime/space/battleKinds.js";
import { crippled, gunWorks } from "../parts.js";
import { armsOf, flyThings, itself, work } from "./heavy.js";
import { breakUp, comesOff, drift, strew, tearOff } from "./junk.js";
import { ABOVE } from "./numbers.js";
import { flat, level, meet, sailByHand, sailItself, settle, shove } from "./sail.js";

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
/** `side`: the one he leads. `arms`: for each side, which heavy weapons each kind of ship of it has: [{ <kind>: [key, key] }, …], or [[key, key], …] for the first of that kind, the second and so on. `flat`: false for an ordinary battle with height, where the ships sail as they always do and he flies his own: then it only adds the heavy weapons (they reach as far and go as quickly as large guns do there, battleKinds.js LINE), the wreckage and the pushing. */
export const createKit = ({ side = 0, arms = [], flat: isFlat = true } = {}) => {
  const kit = {
    side, flat: isFlat, rows: isFlat ? HEAVY_ARMS : far(), line: isFlat ? ABOVE.line : {}, rules: isFlat ? ABOVE.rules : {}, pilot: 0, things: [], beams: [], ropes: [], junk: [], halves: new Map(), tore: [], last: 0, aim: null,
    begins: (state, { setTurn }) => { if (isFlat) seat(state); const met = {}; for (const one of state.ships) { const mine = arms[one.side]?.[one.kind] || [], n = (met[`${one.side} ${one.kind}`] = (met[`${one.side} ${one.kind}`] ?? -1) + 1); one.nth = n; one.heavy = one.k.big ? armsOf(Array.isArray(mine[0]) ? mine[n % mine.length] : mine, state.dice) : []; if (isFlat) setTurn(one); } if (isFlat) { strew(kit, state); kit.pilot = kit.squad(state)[0]?.id || 0; } kit.aim = ahead(state.byId.get(kit.pilot) || state.ships[0]); },
    /** His large ships that still fly, in the order his side has them: those he can go over to. */
    squad: (state) => state.ships.filter((one) => one.side === side && one.k.big && !one.gone && !one.dying && !one.out),
    flown: (state) => { const one = state.byId.get(kit.pilot); return one && !one.gone && !one.dying && !one.out ? one : null; },
    /** He goes over to another. False where that one can't be flown. */
    jump: (state, id) => { if (!isFlat) return false; const one = state.byId.get(id); if (!one || id === kit.pilot || !kit.squad(state).includes(one)) return false; const was = kit.flown(state); if (was) { was.next = 0; for (const arm of was.heavy) arm.takes = 9; } kit.pilot = id; state.events.push({ kind: "over", ship: one, from: was }); return true; },
    aimsSelf: (one) => one.id === kit.pilot,
    step: (state, input, dt, hands) => {
      kit.beams.length = 0; kit.ropes.length = 0; if (isFlat && !kit.flown(state)) { const near = kit.squad(state); if (near.length) kit.jump(state, near[0].id); } const his = kit.flown(state); if (isFlat && input?.aim) kit.aim.copy(input.aim); kit.input = input;
      for (const one of state.ships) { if (!one.heavy?.length || !hands.there(one) || state.seconds < one.comes || state.seconds < state.rules.waits) continue; one.heavy.forEach((arm, n) => work(kit, state, one, arm, one === his ? { held: Boolean(input?.arms?.[n]), aim: kit.aim } : itself(kit, state, one, arm, hands.got(state, one.goal)), dt, hands)); }
      if (his && input) guns(state, his, input, dt, hands);
    },
    moves: (state, one, dt, hands) => { if (!isFlat || !one.k.big) return false; if (one.id === kit.pilot && kit.input && !one.leaves) sailByHand(state, one, kit.input, dt); else sailItself(state, one, { order: hands.orderOf(state, one), goal: hands.got(state, one.goal), led: kit.flown(state) }, dt); return true; },
    settles: (state, one, dt) => settle(state, one, dt),
    after: (state, dt, hands) => {
      if (isFlat) meet(state, hands); flyThings(kit, state, dt, hands); drift(kit, state, dt, hands);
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
// The large guns of the ship he flies shoot where he points, as often and as hard as they do by themselves. (A small ship near the pointer is led, as nobody can hit those by hand from so far.)
const guns = (state, one, input, dt, { shoot, tell, muzzleAt, faces, wild, there, isFoe, leadOn }) => {
  const small = input.fire ? state.ships.filter((it) => !it.k.big && there(it) && isFoe(state, one.side, it.side) && it.at.distanceTo(input.aim) < 22).sort((x, y) => x.at.distanceTo(input.aim) - y.at.distanceTo(input.aim))[0] : null;
  for (const [at, gun] of one.guns.entries()) {
    const { g } = gun; if (g.kind !== "slug") continue; const mix = g.mix || one.k.mix || MIX;
    for (let n = 0; n < gun.cool.length; n += 1) {
      gun.cool[n] -= dt * (one.jammed > state.seconds ? 0.35 : 1); if (!input.fire || gun.cool[n] > 0 || state.seconds < state.rules.waits || (one.stalled || 0) > state.seconds || !gunWorks(one, at, n)) continue;
      const arm = mix[n % mix.length], as = WEAPONS[arm], quick = g.quick * state.line.quick * as.quick, from = muzzleAt(one, g.at[n], V()), way = (small ? leadOn(from, small, quick, V()) : b.copy(input.aim)).clone().sub(from); if (way.lengthSq() < one.k.half[0] ** 2) continue; way.normalize(); if (!faces(one, g.at[n], flat(state, way.clone()).normalize())) continue;
      gun.cool[n] = g.every * as.every * (crippled(one) ? 1 / STAGES.slow : 1) * (0.9 + 0.2 * state.dice()); wild(state, way, g.wild * 0.6 * as.wild); shoot(state, g.kind, one.id, one.side, from, way, quick, g.harm * as.harm * state.sides[one.side].guns, (g.reach * state.line.reach * as.reach * 1.35) / quick, { big: true, arm }); (gun.ways ||= [])[n] = way; tell(state, "shot", { what: g.kind, arm, at: from, way, big: true, ship: one });
    }
  }
};
export { level };
