/*! Open Historia — a battle in space: who goes where, who shoots whom, and how it ends © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Sums only, as flight.js: no picture and no key is known here. createBattle makes one, stepBattle lets a moment of it go by, scene.js draws what stands in the state and tells of each `events` once.
// There are SIDES, never "ours" and "the pirates": each is { party, name, ships: { kind: how many }, looks (which ship a kind of theirs is, where it has one of its own: kindOf), lead (the kind of the ship the others follow, or ""), against: [numbers of the sides it fights],
// posts ([{ at, up }]: where its turrets stand (battleKinds.js `post`), and its drones round them; it has none without),
// mends (its beaten ships drop out and are mended, and aren't destroyed), guns, shield (so much stronger than usual: 1 where left out) }. He flies for one of them (`you`), or for none. Nothing is kept until it is over: battleOf gives what came of it.
// His own ship moves by flight.js. Every other one is a row of `ships`. Ships point along -z of their own turn.
import * as THREE from "three";
import { sameDice } from "../../../../runtime/space/age/galaxyShape.js";
import { createFlight, groundAt, step } from "../flight.js";
import { armored, arsenalOf, isStalled, letsThrough, stepWeapons } from "../arsenal/inBattle.js";
import { muzzleAt as muzzleOfHis } from "../../made/battle/shots.js";
import { FIGHT, KINDS, kindOf, LAW, LINE, MIX, PARTS, POINT, ROLES, SHIELD, STAGES, WILL, WITS, YOURS } from "../../../../runtime/space/battleKinds.js";
import { classOf, JAM, LOAD, WEAPONS, WEIGHT } from "../../../../runtime/space/weapons.js";
import { aceOf, aceWay, habitOf, slips } from "./aces.js";
import { crippled, goes, gunWorks, partsOf, turns, wear, works } from "./parts.js";
import { cellOf, keepLine, planOf, squadGoal, wallOf } from "./line.js";
import { against, broken, fourSides, mendSides, sideAt, wearSide } from "./shields.js";
import { givesUp, hopeless, launch, lostAboard, roleOf, wait } from "./will.js";
import { inBubble, paceOf, powersOf, stepPowers, usePower } from "./powers.js";
import { chosenOf, rolled, seenWay, think, turnOver, wayOf } from "./wits.js";

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), clamp = (v, low, high) => Math.max(low, Math.min(high, v)), ease = (rate, dt) => 1 - Math.exp(-rate * dt);
// How far under its own floor a turret may shoot, as the sine of it.
const LOW = -0.1;
const a = V(), b = V(), c = V(), d = V(), want = V(), m = new THREE.Matrix4(), q = new THREE.Quaternion(), ZERO = V(), ZEROS = [];
export const frontOf = (one, into = V()) => into.set(0, 0, -1).applyQuaternion(one.turn);
export const there = (one) => !one.gone && !one.dying && !one.out;

// Where a line of length one (`way`) from `from` first meets a ship, or null. A ship is as long, wide and high as its kind says, and round in between. `grow`: so much larger.
const la = V(), lb = V();
export const metShip = (from, way, one, grow = 0) => {
  const [w, h, l] = one.k.half, reach = Math.max(w, h, l) + grow; la.copy(from).sub(one.at); const along = -la.dot(way), off = la.lengthSq() - along * along;
  if (off > reach * reach || along < -reach) return null;
  q.copy(one.turn).invert(); la.applyQuaternion(q); lb.copy(way).applyQuaternion(q); const x = w + grow, y = h + grow, z = l + grow;
  la.set(la.x / x, la.y / y, la.z / z); lb.set(lb.x / x, lb.y / y, lb.z / z);
  const A = lb.lengthSq(), B = la.dot(lb), C = la.lengthSq() - 1; if (C < 0) return 0; const D = B * B - A * C; if (D < 0) return null; const t = (-B - Math.sqrt(D)) / A; return t >= 0 ? t : null;
};
// How far out of a ship a place is: 1 on its skin, 2 twice as far from its middle. `into`: the way out of it.
const outOf = (one, at, room, into) => { const [w, h, l] = one.k.half, x = w + room, y = h + room, z = l + room; q.copy(one.turn).invert(); into.copy(at).sub(one.at).applyQuaternion(q); const far = Math.hypot(into.x / x, into.y / y, into.z / z); into.set(into.x / (x * x), into.y / (y * y), into.z / (z * z)).applyQuaternion(one.turn).normalize(); return far; };

const newShip = (state, kind, side, slot) => {
  const habit = KINDS[kind].ace ? habitOf(state.sides[side], (state.sides[side].flown = (state.sides[side].flown ?? -1) + 1)) : "", k = state.posts[kind] || (habit ? aceOf(habit) : kindOf(kind, state.sides[side].looks?.[kind])), { dice, frame } = state, { face, shield } = state.sides[side], one = { id: (state.last += 1), kind, k, side, at: slot.clone(), slot: slot.clone(), way: V(), turn: new THREE.Quaternion(), up: frame.up.clone(), front: face.clone(), speed: k.speed * 0.4, hull: k.hull, shield: k.shield * shield, full: k.shield * shield, hitAt: -99, goal: 0, near: [], next: dice() * 0.6, mode: "run", until: 0, spot: V(), sway: dice() * 50, turnTo: dice() < 0.5 ? 1 : -1, order: null, comes: 0.2 + (k.big ? 0.9 : 1.6) * dice(), leaves: 0, dying: 0, out: 0, gone: false, guns: k.guns.map((g) => ({ g, cool: g.at.map(() => g.every * (0.3 + dice())), warm: 0, on: 0, goal: 0 })) };
  one.law = state.rules; one.habit = habit; one.parts = partsOf(one); fourSides(one); setTurn(one); return one;
};
const setTurn = (one) => { c.copy(one.front).negate(); d.copy(one.up).cross(c); if (d.lengthSq() < 1e-6) d.set(1, 0, 0); d.normalize(); one.up.copy(c).cross(d).normalize(); one.turn.setFromRotationMatrix(m.makeBasis(d, one.up, c)); };
// What guards a place, as the rules of this battle have it.
const postsBy = (rules) => Object.fromEntries(Object.entries(KINDS).filter(([, k]) => k.post).map(([kind, k]) => { const { hull = k.hull, harm: does, reach, keeps = k.keeps } = rules?.[kind] || {}; return [kind, { ...k, hull, keeps, guns: k.guns.map((g) => ({ ...g, harm: does ?? g.harm, reach: reach ?? g.reach })) }]; }));
const setPosts = (state, side) => {
  const { ships, posts, face } = state.sides[side], { dice } = state, all = [], many = (kind) => (posts.length ? ships[kind] || 0 : 0);
  for (let n = 0; n < many("turret"); n += 1) { const { at, up } = posts[n % posts.length], one = newShip(state, "turret", side, V(...at).addScaledVector(d.set(...up), KINDS.turret.half[1] + Math.floor(n / posts.length) * 7)); one.up.set(...up).normalize(); one.front.copy(face).addScaledVector(one.up, -face.dot(one.up)).normalize(); setTurn(one); one.aim = one.front.clone(); one.comes = 0; one.speed = 0; all.push(one); }
  for (let n = 0; n < many("drone"); n += 1) { const { at, up } = posts[n % posts.length], one = newShip(state, "drone", side, V(...at).addScaledVector(V(...up).normalize(), 40 + 14 * dice()).add(V(dice() - 0.5, dice() - 0.5, dice() - 0.5).multiplyScalar(30))); one.comes = 0; all.push(one); }
  return all;
};
// Where each of a side begins: the large ones side by side, the one that leads in the middle, the fighters in threes before them.
const lineUp = (state, side) => {
  const { frame, dice } = state, { ships, lead, face } = state.sides[side], home = frame.at.clone().addScaledVector(face, -state.rules.apart / 2), across = V().copy(face).cross(frame.up).normalize(), rows = [];
  const large = Object.entries(ships).filter(([kind]) => KINDS[kind].big).flatMap(([kind, many]) => Array(many).fill(kind)).sort((x, y) => (y === lead) - (x === lead) || KINDS[y].half[2] - KINDS[x].half[2]), small = Object.entries(ships).filter(([kind]) => !KINDS[kind].big && !KINDS[kind].post).flatMap(([kind, many]) => Array(many).fill(kind));
  // (The ships of the line in a wall with wide gaps, those with the shorter guns nearer to the others, the fleet carriers far behind it. The small ships before the wall, in squadrons: line.js.)
  const line = large.filter((kind) => !KINDS[kind].bays), bays = large.filter((kind) => KINDS[kind].bays), wall = wallOf(line.length), place = (x, y, z) => home.clone().addScaledVector(across, x).addScaledVector(frame.up, y).addScaledVector(face, z); state.sides[side].wall = wall;
  line.forEach((kind, n) => { const { x, y } = cellOf(n, wall); rows.push([kind, place(x + (dice() - 0.5) * 120, y + (dice() - 0.5) * 130, LINE.ahead(KINDS[kind]) + (dice() - 0.5) * 220), { cell: n }]); });
  bays.forEach((kind, n) => rows.push([kind, place((n - (bays.length - 1) / 2) * LINE.wide * 1.5, LINE.high * 0.5 * (n % 2 ? -1 : 1), -LINE.behind)]));
  const team = small.length >= 18 ? LINE.squad : 3, teams = Math.ceil(small.length / team), spread = large.length ? Math.min(LINE.wide, 2200 / teams) : Math.min(70, 620 / teams);
  small.forEach((kind, n) => { const wing = Math.floor(n / team), k = n % team, mate = (k % 2 ? 1 : -1) * Math.ceil(k / 2) * 8; rows.push([kind, place((wing - (teams - 1) / 2) * spread + mate, (((wing * 0.38) % 1) - 0.4) * (large.length ? 420 : 90) + k * 1.5, (large.length ? 320 : 95) + ((wing * 37) % 60) - Math.abs(mate)), { squad: wing }]); });
  return rows.map(([kind, at, more]) => { const one = Object.assign(newShip(state, kind, side, at), more); if (one.k.big) one.station = at.clone(); return one; });
};

/** `kit`: who seats and moves the ships of a battle on one level, for the view from above (above/kit.js), or nothing: then all is as it was. `rules`: what of FIGHT is another here. `frame`: { at: the middle of it, up, ahead: the way the first side faces }; `balls`: as in flight.js; `sides`: see above; `you`: { side, craft: { key, row, mend (his shield comes back so many times as fast: his engineers) } } or null. */
export const createBattle = ({ seed = 7, frame, balls, sides, you = null, rules = null, kit = null }) => {
  const up = V(...frame.up).normalize(), ahead = V(...frame.ahead); ahead.addScaledVector(up, -ahead.dot(up)).normalize();
  const state = { seed, rules: { ...FIGHT, ...LAW, ...kit?.rules, ...rules }, posts: postsBy(rules?.posts), dice: sameDice(seed), last: 0, seconds: 0, balls, frame: { at: V(...frame.at), up, ahead }, ships: [], byId: new Map(), shots: [], spare: [], beams: [], events: [], you: null, flight: null, power: "even", aimed: null, chosen: 0, behind: 0, order: { do: "free", on: 0 }, down: { ships: [{}, {}], his: 0 }, hit: { bridge: 0, guns: 0, engines: 0, middle: 0 }, over: null, ends: 0, sides: [], kit, line: kit ? { ...LINE, ...kit.line } : LINE }; state.round = state.dice() < 0.5 ? 0 : 1;
  state.sides = sides.map((one, n) => ({ party: one.party, name: one.name || "", ships: { ...one.ships }, looks: one.looks || {}, lead: one.lead || "", pilots: one.pilots || null, age: one.age || 1, stands: Boolean(one.stands), posts: one.posts || [], mends: Boolean(one.mends), guns: one.guns || 1, shield: one.shield || 1, against: one.against || sides.map((_, k) => k).filter((k) => k !== n), face: ahead.clone().multiplyScalar(n % 2 ? -1 : 1), routed: 0 }));
  state.down.ships = state.sides.map(() => ({})); const line = state.sides.some(({ ships }) => Object.entries(ships).some(([kind, many]) => many && KINDS[kind].big && !KINDS[kind].post)); if (line) { const both = state.sides.filter(({ ships }) => Object.entries(ships).some(([kind, many]) => many && KINDS[kind].big && !KINDS[kind].post)).length > 1; state.rules.apart = both ? Math.max(rules?.apart || 0, LINE.apart) : rules?.apart || FIGHT.apartLarge; }
  state.sides.forEach((_, n) => state.ships.push(...lineUp(state, n), ...setPosts(state, n))); wait(state);
  state.sides.forEach((_, n) => state.ships.filter((one) => one.side === n && !one.k.big && !one.k.post && !one.k.ace).forEach((one, at) => { one.role = roleOf(state, n, one.squad ?? at); }));
  state.sides.forEach((side, n) => { side.plan = planOf(state, n); });
  if (you) {
    const face = state.sides[you.side].face, across = V().copy(face).cross(up), large = state.ships.some((one) => one.side === you.side && one.k.big), at = state.frame.at.clone().addScaledVector(face, -state.rules.apart / 2 - (large ? LINE.starts : state.rules.behind)).addScaledVector(across, large ? LINE.wide * 0.5 : 30).addScaledVector(up, large ? LINE.high * 0.25 : 17), { armor = null } = you.craft, has = armored(YOURS[you.craft.key] || YOURS[you.craft.hull] || YOURS.kestrel, armor);
    const flight = createFlight({ ship: you.craft.key, row: you.craft.row, seed, at: at.toArray(), ahead: face.toArray(), balls }); flight.targets = []; flight.waits = []; flight.turn.setFromRotationMatrix(m.lookAt(ZERO, face, up)); state.flight = flight;
    state.you = { id: (state.last += 1), kind: "you", you: true, side: you.side, k: { half: has.half, hull: has.hull, shield: has.shield, worth: 3 }, has, mends: has.mends * (you.craft.mend || 1), mendsBy: you.craft.mend || 1, at: flight.at, way: flight.way, turn: flight.turn, hull: has.hull, shield: has.shield * state.sides[you.side].shield, full: has.shield * state.sides[you.side].shield, hitAt: -99, comes: 0, dying: 0, out: 0, gone: false, down: 0, guns: [], armor }; state.row = armor && armor.turn !== 1 ? { ...you.craft.row, turn: you.craft.row.turn * armor.turn } : you.craft.row; state.arsenal = arsenalOf(you.craft); state.powers = powersOf(you.craft.powers); state.ships.push(state.you);
  }
  for (const one of state.ships) { state.byId.set(one.id, one); if (one.station) { oval(state, one, one.at, one.front); one.speed = LINE.goes; setTurn(one); } }
  kit?.begins(state, HANDS); return state;
};

export { chooseNext, chosenOf, dodge, dodgeReady, rolled } from "./wits.js";
export const isFoe = (state, x, y) => x !== y && state.sides[x].against.includes(y);
const got = (state, id) => { const one = id ? state.byId.get(id) : null; return one && there(one) ? one : null; };
const tell = (state, kind, more) => state.events.push({ kind, ...more });

// --- What he tells his side. `ids`: only these ships, or none for the whole of it. `order`: { do: "free" | "attack" (`on`) | "guard" | "hold" | "back" | "go" (`at`), on, at }.
const ledSide = (state) => state.you?.side ?? state.kit?.side ?? -1;
export const giveOrder = (state, order, ids = null) => { if (ledSide(state) < 0) return; const mine = state.ships.filter((one) => one.side === ledSide(state) && !one.you && !one.k.post), told = mine.filter((one) => one.station && there(one) && (!ids || ids.includes(one.id))), middle = told.reduce((sum, one) => sum.add(one.station), V()).divideScalar(told.length || 1); for (const one of told) one.off = one.station.clone().sub(middle); if (!ids) { state.order = order; for (const one of mine) { one.order = null; one.next = 0; if (order.do === "hold") one.spot0 = one.at.clone(); } return; } for (const one of mine) if (ids.includes(one.id)) { one.order = { ...order }; one.next = 0; if (order.do === "hold") one.spot0 = one.at.clone(); } };
export const pushPower = (state, to) => { state.power = state.power === to ? "even" : to; };
export const powerOf = (state, of) => (state.power === "even" ? 1 : state.power === of ? state.rules.power : state.rules.less);
const orderOf = (state, one) => (one.side === ledSide(state) && !one.k.post ? one.order || state.order : { do: "free", on: 0 });

// --- What a hit does
// The whole of a side leaves. (Whoever has no engines left can't.)
const rout = (state, n, never = false) => { state.sides[n].routed = state.seconds; tell(state, "routed", { side: n, hopeless: never }); for (const it of state.ships) if (it.side === n && there(it) && !it.you && !it.k.post) { if (it.aboard) { it.gone = true; it.fled = true; } else if (works(it, "engines")) it.leaves = state.seconds + 1 + 5 * state.dice(); } };
const downed = (state, one, by) => {
  const row = state.down.ships[one.side]; row[one.kind] = (row[one.kind] || 0) + 1; if (by === state.you?.id && by) state.down.his += 1; else if (state.you && one.goal === state.you.id && one.part === "run" && state.byId.get(by)?.side === state.you.side) tell(state, "saved", { ship: one });
  if (one.you) { one.down = state.seconds; one.out = state.seconds; tell(state, "burst", { ship: one, at: one.at.clone(), way: one.way.clone() }); return; }
  if (state.sides[one.side].mends && !one.k.post) { one.out = state.seconds; tell(state, "beaten", { ship: one }); } else if (one.k.big) { one.dying = state.seconds; tell(state, "dying", { ship: one }); } else { one.gone = true; tell(state, "burst", { ship: one, at: one.at.clone(), way: one.way.clone(), spun: true }); }
  if (one.k.bays) { const many = lostAboard(state, one); tell(state, "hangar", { ship: one, many }); }
  const side = state.sides[one.side]; if (one.k.big && one.kind === side.lead && row[one.kind] >= side.ships[one.kind] && !side.headless) { side.headless = true; side.guns *= state.rules.weaker; tell(state, "leaderless", { side: one.side }); }
  if (!side.routed && givesUp(state, one.side)) rout(state, one.side);
};
// His own ship: engines, guns and what makes his shield (in the middle) each hold so much of his hull, and his crew has them working again after a while.
const hurtHis = (state, you, where, much, at) => { const key = where === "middle" ? "shield" : where === "bridge" ? "guns" : where, has = (you.worn ||= {}); if (has[key] === undefined) has[key] = 0; if (has[key] < 0) return; has[key] += much; if (has[key] < you.k.hull * state.rules.hisPart) return; has[key] = -1; (you.mendsAt ||= {})[key] = state.seconds + state.rules.crewMends / (you.mendsBy || 1); tell(state, "part", { ship: you, part: key, at: at.clone(), his: false }); };
const outOfHis = (you, key) => (you.worn?.[key] ?? 0) < 0;
// How heavy a shot is: a large gun is as heavy as the ship it stands on.
const loadOf = (from, what) => (from?.k.big && what === "slug" ? WEIGHT[from.kind] : LOAD[what] ?? 3);
const harm = (state, one, much, at, by, what, arm = what, side = state.byId.get(by)?.side ?? one.side) => {
  // (Once the last of the others is gone it is won: what is still flying about, or stands there and shoots, takes nothing from him any more.)
  if (!there(one) || one.leaves < 0 || (state.ends && state.you && !state.you.down && one.side === state.you.side)) return; if (one.you) much *= letsThrough(one.armor, what); if (one.k.big && (what === "slug" || what === "missile" || what === "lance" || what === "blast") && state.byId.get(by)?.k.big) much *= state.rules.line;
  if (one.you && inBubble(state)) { tell(state, "hit", { ship: one, at: at ? at.clone() : one.at.clone(), what, arm, much, shield: true, his: false, from: state.byId.get(by)?.side }); return; }
  const his = Boolean(by) && by === state.you?.id, line = one.k.big && state.byId.get(by)?.k.big ? state.rules.bare / (state.rules.line || 1e-9) : 1, shot = { load: loadOf(state.byId.get(by), what), age: state.sides[side].age }, met_ = { weight: WEIGHT[one.kind] || 1, age: state.sides[one.side].age }, toShield = against(arm, false, his) * classOf(shot, met_) || 1e-9, toHull = against(arm, true, his) * classOf(shot, met_, true) * line; let left = much, shielded = one.shield > 0; one.hitAt = state.seconds;
  const jams = WEAPONS[arm]?.jams; if (jams && one.k.big && shot.age >= met_.age) { if (!(one.jammed > state.seconds)) tell(state, "jammed", { ship: one, at: (at || one.at).clone() }); one.jammed = state.seconds + jams; }
  if (shielded && one.sides) { const met = wearSide(one, at || one.at, much * toShield, state.seconds); shielded = met.held; left = (met.left / toShield) * toHull; if (met.broke) tell(state, "broken", { ship: one, side: met.side, at: (at || one.at).clone(), his }); }
  else if (shielded) { const takes = one.you ? powerOf(state, "shield") : 1, holds = (one.shield * takes) / toShield; if (holds >= left) { one.shield -= (left * toShield) / takes; left = 0; } else { left = (left - holds) * toHull; one.shield = 0; tell(state, "bare", { ship: one }); } } else left *= toHull;
  if (left > 0) { const had = one.hull / one.k.hull; one.hull -= left; if (one.k.big && one.hull > 0) for (const [stage, share] of [["burns", STAGES.burns], ["crippled", state.rules.cripples]]) if (had >= share && one.hull < share * one.k.hull) tell(state, "stage", { ship: one, stage, at: (at || one.at).clone() }); const part = one.you ? null : wear(one, at, left); if (part) { if (part.key === "shield") { one.shield = 0; one.full = 0; } tell(state, "part", { ship: one, part: part.key, at: at.clone(), his: by === state.you?.id }); } }
  if (one.you) { one.by = by; const from = state.byId.get(by); (one.hits ||= []).push({ at: state.seconds, from: (from?.at || at || one.at).clone(), hull: left > 0, much }); if (one.hits.length > 12) one.hits.shift(); if (left > 0 && at) { q.copy(one.turn).invert(); c.copy(at).sub(one.at).applyQuaternion(q); const z = c.z / one.k.half[2], x = Math.abs(c.x) / one.k.half[0]; const where = x > 0.6 ? "guns" : z < -0.35 ? "bridge" : z > 0.4 ? "engines" : "middle"; state.hit[where] += left; hurtHis(state, one, where, left, at); } }
  tell(state, "hit", { ship: one, at: at ? at.clone() : one.at.clone(), what, arm, much, shield: shielded && left <= 0, his: by === state.you?.id, from: state.byId.get(by)?.side }); if (one.hull <= 0) { one.hull = 0; downed(state, one, by); }
};
const blast = (state, at, much, wide, but, side, by) => { tell(state, "blast", { at: at.clone(), wide, from: by === state.you?.id ? null : side }); for (const one of state.ships) if (one !== but && there(one) && isFoe(state, side, one.side) && one.at.distanceTo(at) < Math.max(...one.k.half) * 0.6 + wide) harm(state, one, much, at, by, "blast"); };

const shoot = (state, kind, by, side, from, way, quick, harms, lives, { wide = 0, after = 0, his = false, big = false, arm = "" } = {}) => {
  const one = state.spare.pop() || { at: V(), way: V(), to: V() }; one.at.copy(from); one.way.copy(way).multiplyScalar(kind === "missile" ? Math.min(quick, 50) : quick); Object.assign(one, { kind, by, side, quick, harm: harms, left: lives, lives, wide, after, his, big, arm }); one.trace = null; state.shots.push(one); return one;
};
// Where to aim at something that moves, for a shot so quick.
// (`sharp`: an ace sees how he goes just now, and how he is turning, and not how he went a moment ago.)
const leadOn = (from, goal, quick, into, spot = null, sharp = false) => { into.copy(goal.at); if (spot) into.add(b.copy(spot).applyQuaternion(goal.turn)); const t = into.distanceTo(from) / quick; into.addScaledVector(sharp ? goal.way : seenWay(goal), t); if (sharp && goal.bends) into.addScaledVector(goal.bends, 0.5 * t * t); return into; };
const wild = (state, way, much) => { const { dice } = state; way.x += (dice() + dice() - 1) * much * 1.6; way.y += (dice() + dice() - 1) * much * 1.6; way.z += (dice() + dice() - 1) * much * 1.6; return way.normalize(); };

// --- Whom each goes for
// (A turret has only what it can reach from its floor; a drone goes no further from its place than it keeps.)
const inReach = (one, it) => (one.k.still ? it.at.distanceTo(one.at) < one.k.guns[0].reach + 40 && b.copy(it.at).sub(one.at).normalize().dot(one.up) > LOW : it.at.distanceTo(one.slot) < one.k.keeps);
// (The ships of a large fleet beside one another shoot at the same one; where its plan is to take them one by one, all of it does, and always at the nearest of the largest.)
const aims = (state, one, it) => { const side = state.sides[one.side]; if (side.plan === "focus" && side.focus === it.id) return 4; return (state.packs?.get(`${one.side}:${Math.floor((one.cell ?? 0) / 3)}`) === it.id) ? 1.7 : 1; };
const choose = (state, one) => {
  const order = orderOf(state, one), asked = order.do === "attack" ? got(state, order.on) : null; if (asked && isFoe(state, one.side, asked.side)) { one.goal = asked.id; }
  else {
    let best = null, most = -1; const you = state.you, pack = one.squad === undefined ? -1 : squadGoal(state, one, there, isFoe);
    for (const it of state.ships) {
      if (!there(it) || !isFoe(state, one.side, it.side) || state.seconds < it.comes) continue; const far = it.at.distanceTo(one.at); if (one.k.post && !inReach(one, it)) continue; let good = 1 / (far + (one.k.big ? 200 : 90));
      if (one.k.big) { good *= it.k.big ? 1 : it.k.still ? 0.4 : 0.12; if (it.k.big && it.at.distanceTo(one.at) > LINE.reachOf(one.k)) good *= 0.25; if (broken(it, one.at)) good *= SHIELD.draws; good *= aims(state, one, it); } else if (!one.k.still) good *= (it.k.big ? 0.55 : 1) / (1 + 0.45 * (state.after?.get(it.id) || 0)); if (it.own && one.goal !== it.id && (state.after?.get(it.id) || 0) >= state.kit.crowd) good *= 0.05;
      if (one.squad !== undefined && !it.k.big && !it.you) { if (it.squad === pack) good *= 4; if (one.role === "hunt" && state.large.some((its) => its.side === it.side && its.at.distanceTo(it.at) < LINE.flak)) good *= 0.35; }
      if (one.role === "strike") good *= it.k.bays ? 9 : it.k.big ? 6 : 0.35; else if (one.role === "guard") { const home = state.large.find((its) => its.side === one.side && its.kind === (state.sides[one.side].lead || its.kind) && there(its)); if (home) good *= (it.k.big ? 0.1 : 1) * (it.goal === home.id ? 3 : 1) / (1 + it.at.distanceTo(home.at) / 150); }
      if (order.do === "guard" && you && !one.k.big) good *= it.goal === you.id ? 5 : 1 / (1 + it.at.distanceTo(you.at) / 120); if (it.id === one.goal) good *= 1.25;
      // (His own fighters go for whoever is after him first, and for the one he has chosen.)
      if (order.do === "free" && you && one.side === you.side && !one.k.big && !it.k.big && there(you)) { if (it.goal === you.id && it.part === "run") good *= WITS.helps * (1 + Math.max(0, 1 - it.at.distanceTo(you.at) / 300)); if (it.id === state.chosen) good *= 1.4; }
      if (good > most) { most = good; best = it; }
    }
    one.goal = best?.id || 0; if (one.k.big && best) (state.packs ||= new Map()).set(`${one.side}:${Math.floor((one.cell ?? 0) / 3)}`, best.id);
  }
  if (one.k.big) { const reach = Math.max(0, ...one.k.guns.filter((g) => g.small).map((g) => g.reach)) + one.k.half[2]; one.near = reach ? state.ships.filter((it) => !it.k.big && there(it) && isFoe(state, one.side, it.side) && it.at.distanceTo(one.at) < reach).sort((x, y) => x.at.distanceToSquared(one.at) - y.at.distanceToSquared(one.at)).slice(0, 4).map((it) => it.id) : []; }
};

// (Off its shield alone.)
const bare = (state, one, much, at) => { if (!there(one) || one.shield <= 0) return; harm(state, one, Math.min(much, one.sides ? (one.sides[sideAt(one, at)] * one.full) / 4 * 0.999 : one.shield * 0.999), at, state.you?.id, "spark"); };
/** He uses a power of his own (powers.js): what came of it. */
export const power = (state, key) => usePower(state, key, { foes: () => state.ships.filter((one) => !one.you && there(one) && isFoe(state, state.you.side, one.side) && state.seconds > one.comes), harm: (one, much, at) => harm(state, one, much, at, state.you.id, "spark") });
// The weapons fitted beside his own gun (arsenal/): fired with a key of their own.
const secondGun = (state, input, dt) => {
  const { you } = state; if (!state.arsenal || !input) return; const strong = powerOf(state, "guns") * state.rules.his * state.sides[you.side].guns;
  stepWeapons(state, you.down ? { ...input, second: false } : input, { gun: (spot) => gunOfHis(state, spot), meets: metShip, harm: (one, much, at, what) => harm(state, one, much, at, you.id, what), bare: (one, much, at) => bare(state, one, much, at), foes: () => state.ships.filter((one) => !one.you && there(one) && isFoe(state, you.side, one.side) && state.seconds > one.comes), low: (at) => state.balls.some((ball) => at.distanceTo(ball.at) < ball.r), aim: aimOf(state, input.aim), now: state.mine, pace: paceOf(state) }, strong, dt);
};

// --- How they move
const turnTowards = (one, way, most, dt, lean) => { const { front } = one, off = front.angleTo(way), by = Math.min(off, most * dt); if (off > 1e-4) { c.copy(front).cross(way); if (c.lengthSq() < 1e-8) c.copy(one.up); a.copy(way).addScaledVector(front, -front.dot(way)); front.applyAxisAngle(c.normalize(), by).normalize(); } else a.set(0, 0, 0); if (lean) a.multiplyScalar(1.7).add(lean); else return; one.up.lerp(a.normalize(), ease(3.6, dt)); };
const keepOff = (state, one, to) => { for (const ball of state.balls) { const high = one.at.distanceTo(ball.at) - ball.r; if (high < ball.low + 90) to.addScaledVector(a.copy(one.at).sub(ball.at).normalize(), 2.5); } };
const flySmall = (state, one, dt) => {
  const { k } = one, order = orderOf(state, one), goal = got(state, one.goal), you = state.you || state.kit?.flown(state), up = state.frame.up; let speed = k.speed;
  if (one.leaves && state.seconds > one.leaves) { want.copy(one.front).addScaledVector(state.sides[one.side].face, -1.2); speed *= 1.35; }
  else if (k.post && (!goal || one.at.distanceTo(one.slot) > k.keeps)) { const t = state.seconds * 0.35 + one.sway; a.copy(one.slot).sub(one.at); if (a.length() > 70) want.copy(a).normalize(); else want.set(Math.sin(t), Math.sin(t * 1.7) * 0.3, Math.cos(t)).addScaledVector(a, 1 / 60).normalize(); speed *= 0.6; }
  else if (order.do === "go" && one.at.distanceTo(order.at) > 70) want.copy(order.at).sub(one.at).normalize();
  else if (order.do === "hold" && one.at.distanceTo(one.spot0 || one.slot) > 220) want.copy(one.spot0 || one.slot).sub(one.at).normalize();
  else if (order.do === "back" && one.at.distanceTo(one.slot) > 120) want.copy(one.slot).sub(one.at).normalize();
  else if (order.do === "guard" && you && there(you) && one.at.distanceTo(you.at) > 170) { want.copy(you.at).addScaledVector(you.way, 0.8).sub(one.at).normalize(); speed *= 1.6; }
  else if (goal && one.habit) speed = aceWay(state, one, goal, leadOn(one.at, goal, k.guns[0].quick, V(), null, true), want);
  else if (goal) {
    const far = goal.at.distanceTo(one.at), room = goal.k.big ? goal.k.half[2] * 0.75 + 42 : 20;
    const quicker = wayOf(state, one, goal, want);
    if (quicker > 0) speed *= quicker; else if (one.mode === "run") {
      if (quicker < 0) speed *= -quicker;
      leadOn(one.at, goal, k.guns[0].quick, want, goal.k.big ? one.spot : null).sub(one.at).normalize(); if (far > (goal.you ? WITS.hurries : 320)) speed *= 1.35;
      if (far < room || (far < room * 2.2 && one.front.dot(want) < -0.2)) { const { dice } = state; one.mode = "off"; turnOver(one); one.until = state.seconds + 1.4 + 1.6 * dice(); one.off = V(dice() - 0.5, dice() - 0.5, dice() - 0.5).normalize().addScaledVector(one.front, 0.9).normalize(); }
    } else { want.copy(one.off); speed *= 1.15; if (state.seconds > one.until) { one.mode = "run"; const { dice } = state, [w, h, l] = goal.k.half; one.spot.set((dice() - 0.5) * w, (dice() - 0.3) * h, (dice() - 0.5) * 1.5 * l); } }
    // (Shot at a moment ago, it doesn't fly straight.)
    if (state.seconds - one.hitAt < 2.5 || one.mode === "off") { const t = state.seconds * 2.1 + one.sway; a.copy(one.front).cross(up).normalize(); want.addScaledVector(a, Math.sin(t) * 0.55).addScaledVector(up, Math.cos(t * 0.83) * 0.45); }
  } else { a.copy(state.frame.at).sub(one.at); const t = state.seconds * 0.2 + one.sway; want.set(Math.sin(t), Math.sin(t * 1.7) * 0.2, Math.cos(t)).addScaledVector(a, 1 / 260).normalize(); speed *= 0.7; }
  // It keeps clear of the large ones.
  for (const it of state.large) { if (it === one || it.gone) continue; const near = it.k.half[2] + 55; if (it.at.distanceToSquared(one.at) > near * near) continue; const far = outOf(it, one.at, 5, b); if (far < 2.1) want.addScaledVector(b, (2.1 - far) * 1.5); }
  keepOff(state, one, want); if (one.habit) { slips(state, one, dt); speed *= goes(one); } turnTowards(one, want.normalize(), k.turn * (one.habit ? turns(one) : 1), dt, up); one.speed += (speed - one.speed) * ease(1.6, dt); one.way.copy(one.front).multiplyScalar(one.speed);
};
// How the large ones go: each sails a long oval round its own station in the line, all of a fleet side by side, and while one fleet is on the near side of its oval the other is on the far side of theirs. So they never stand still,
// keep the same distance, and never cross one another's way. The stations themselves move slowly (line.js keepLine): to have somebody in reach, to a place he sends them to, or round the others' side.
// (One side is half a round behind the other, and it is worse off for it: which of them, is chance.)
const oval = (state, one, into, way) => {
  const { frame, sides } = state, side = sides[one.side], across = d.copy(side.face).cross(frame.up), { straight, round, goes } = LINE, all = 2 * straight + 2 * Math.PI * round; let at = (state.seconds * goes + ((one.side + state.round) % 2 ? all / 2 : 0)) % all, x = 0, z = 0, wx = 0, wz = 0;
  if (at < straight) { x = at - straight / 2; z = round; wx = 1; } else if ((at -= straight) < Math.PI * round) { const t = at / round; x = straight / 2 + Math.sin(t) * round; z = Math.cos(t) * round; wx = Math.cos(t); wz = -Math.sin(t); } else if ((at -= Math.PI * round) < straight) { x = straight / 2 - at; z = -round; wx = -1; } else { const t = (at - straight) / round; x = -straight / 2 - Math.sin(t) * round; z = -Math.cos(t) * round; wx = -Math.cos(t); wz = Math.sin(t); }
  into.copy(one.station).addScaledVector(across, x).addScaledVector(side.face, z); way.copy(across).multiplyScalar(wx).addScaledVector(side.face, wz); return into;
};
const flyLarge = (state, one, dt) => {
  const { k } = one, { up } = state.frame, side = state.sides[one.side]; let speed = 0;
  if (one.leaves && state.seconds > one.leaves) { want.copy(side.face).negate().addScaledVector(one.front, 0.25); speed = k.speed * 2; }
  else {
    oval(state, one, a, b); const off = a.sub(one.at), behind = off.dot(b), far = off.length(); want.copy(b).multiplyScalar(LINE.looks).add(off); if (want.dot(one.front) < 0 && far < LINE.looks) want.copy(b); speed = clamp(LINE.goes + (far > LINE.looks ? far * 0.1 : behind * 0.12), Math.min(LINE.goes, k.speed) * 0.5, k.speed * 1.5);
    for (const it of state.large) { if (it === one || it.gone) continue; const room = k.half[2] + it.k.half[2] + LINE.room, off_ = it.at.distanceTo(one.at); if (off_ < room) want.addScaledVector(a.copy(one.at).sub(it.at).normalize(), ((room - off_) / room) * Math.max(1, want.length()) * 3); }
  }
  want.addScaledVector(up, -want.dot(up) * 0.4).normalize(); keepOff(state, one, want); if (want.lengthSq() < 1e-6) want.copy(one.front); want.normalize();
  speed *= goes(one); one.rate = (one.rate || 0) + ((one.front.angleTo(want) > 0.03 ? Math.max(k.turn, LINE.turns) * turns(one) : 0) - (one.rate || 0)) * ease(0.9, dt); turnTowards(one, want, one.rate, dt, null); one.up.lerp(up, ease(0.6, dt)); one.speed += (speed - one.speed) * ease(0.35, dt); one.way.copy(one.front).multiplyScalar(one.speed);
};

// --- Its guns
const faces = (one, spot, way) => { const f = spot[3]; if (!f) return true; c.set(0, f, 0).applyQuaternion(one.turn); return c.dot(way) > -0.12; };
const muzzleAt = (one, spot, into) => into.set(spot[0], spot[1], spot[2]).applyQuaternion(one.turn).add(one.at);
const fire = (state, one, dt) => {
  const { dice, you } = state, quicker = you && you.side === one.side && state.flight.ship === "bastion" && there(you) && one.at.distanceTo(you.at) < FIGHT.near ? state.rules.faster : 1, goal = got(state, one.goal);
  // (One that waits for its turn at him, or flies back to its own, doesn't shoot.)
  if (goal?.you && !one.k.big && !one.k.post && !one.habit && (one.part !== "run" || one.mode === "away")) return;
  if (one.role === "strike" && goal?.k.big && state.seconds > (one.loads ||= state.seconds + ROLES.torpedo.every * dice() * 0.5)) {
    const { harm: does, quick, every, from: reach, lives } = ROLES.torpedo, way = V().copy(goal.at).sub(one.at), far = way.length(); if (far < reach && one.front.dot(way.normalize()) > 0.9) { one.loads = state.seconds + every; const from = one.at.clone().addScaledVector(one.up, -one.k.half[1] - 0.6); shoot(state, "missile", one.id, one.side, from, way, quick, does * state.sides[one.side].guns, lives, { wide: 7, after: goal.id }); tell(state, "shot", { what: "missile", at: from, way, ship: one }); }
  }
  for (const [at_, gun] of one.guns.entries()) {
    const { g } = gun; if (!g.small && g.kind !== "missile" && state.kit?.aimsSelf(one)) continue;
    if (g.kind === "lance") { if (!gunWorks(one, at_, 0)) { gun.on = 0; gun.warm = 0; continue; } lance(state, one, gun, goal, dt * quicker); continue; }
    const near_ = g.small && state.inbound.length ? state.inbound.filter((it) => isFoe(state, one.side, it.side) && it.at.distanceTo(one.at) < g.reach + one.k.half[2]) : ZEROS;
    for (let n = 0; n < gun.cool.length; n += 1) {
      gun.cool[n] -= dt * quicker * (one.jammed > state.seconds ? JAM : 1); if (gun.cool[n] > 0) continue; if (one.parts.length && !gunWorks(one, at_, n)) { gun.cool[n] = 99; continue; }
      // (Missiles first, for the small guns.)
      if (near_.length) { const it = near_[Math.floor(dice() * near_.length)], from = muzzleAt(one, g.at[n], a).clone(), way = V().copy(it.at).addScaledVector(it.way, it.at.distanceTo(from) / g.quick).sub(from).normalize(); gun.cool[n] = g.every * (0.85 + 0.3 * dice()); shoot(state, g.kind, one.id, one.side, from, wild(state, way, 0.01), g.quick, 0, g.reach / g.quick, { big: true }); if (dice() < POINT.downs && it.left > 0) { it.left = 0; tell(state, "stopped", { at: it.at.clone(), way: it.way.clone() }); } (gun.ways ||= [])[n] = way; tell(state, "shot", { what: g.kind, at: from, way, big: true, ship: one }); continue; }
      const at = g.small ? got(state, one.near[n % Math.max(1, one.near.length)]) : goal; if (!at || state.seconds < at.comes) { gun.cool[n] = 0.2 + 0.2 * dice(); continue; }
      const from = muzzleAt(one, g.at[n], a).clone(), far = at.at.distanceTo(from) - (at.k.big ? at.k.half[0] : 0), line = one.k.big && at.k.big && !g.small, arm = line && g.kind === "slug" ? (g.mix || one.k.mix || MIX)[n % (g.mix || one.k.mix || MIX).length] : "", as = WEAPONS[arm], quick = g.quick * (line ? state.line.quick : 1) * (as?.quick || 1), reach = g.reach * (line ? state.line.reach : 1) * (as?.reach || 1); if (as?.waits && !g.mix && state.sides[one.side].age <= state.sides[at.side].age && !broken(at, from) && at.full) { gun.cool[n] = 0.3; continue; } if (far > reach) { gun.cool[n] = 0.15 + 0.2 * dice(); continue; }
      const spot = at.k.big ? d.set((dice() - 0.5) * at.k.half[0], (dice() - 0.5) * at.k.half[1], (dice() - 0.5) * 1.5 * at.k.half[2]) : null, way = leadOn(from, at, quick, V(), spot, Boolean(one.habit)).sub(from).normalize();
      if (!one.k.big && one.front.dot(way) < 0.985) { gun.cool[n] = 0.05; continue; } if (!faces(one, g.at[n], way)) { gun.cool[n] = 0.3; continue; }
      gun.cool[n] = g.every * (as?.every || 1) * (crippled(one) ? 1 / STAGES.slow : 1) * (0.85 + 0.3 * dice()); wild(state, way, g.wild * (line ? LINE.wild : 1) * (as?.wild || 1)); if (g.kind === "missile") way.lerp(c.set(0, 1, 0).applyQuaternion(one.turn), 0.7).normalize();
      shoot(state, g.kind, one.id, one.side, from, way, quick, g.harm * (line ? LINE.harm : 1) * (as?.harm || 1) * state.sides[one.side].guns, g.kind === "missile" ? (line ? (reach * 1.3) / quick : 6.5) : (reach * 1.35) / quick, { wide: g.kind === "missile" ? 7 : 0, after: g.kind === "missile" ? at.id : 0, big: Boolean(one.k.big), arm }); if (g.aim) g.aim = null; (gun.ways ||= [])[n] = way; tell(state, "shot", { what: g.kind, arm, at: from, way, big: Boolean(one.k.big), ship: one });
    }
  }
};
// A turret turns to where it would hit, and shoots once it looks there.
const turretStep = (state, one, dt) => {
  const [gun] = one.guns, { g } = gun, goal = got(state, one.goal), from = muzzleOf(one, V()); gun.cool[0] -= dt; if (!goal || state.seconds < goal.comes || !inReach(one, goal)) return;
  const { dice } = state, spot = goal.k.big ? d.set((dice() - 0.5) * goal.k.half[0], (dice() - 0.5) * goal.k.half[1], (dice() - 0.5) * goal.k.half[2]) : null, way = leadOn(from, goal, g.quick, V(), spot).sub(from).normalize(), low = way.dot(one.up); if (low < LOW) way.addScaledVector(one.up, LOW - low).normalize();
  const off = one.aim.angleTo(way); if (off > 1e-4) { c.copy(one.aim).cross(way); if (c.lengthSq() < 1e-8) c.copy(one.up); one.aim.applyAxisAngle(c.normalize(), Math.min(off, one.k.turn * dt)).normalize(); }
  if (state.seconds < state.rules.waits || gun.cool[0] > 0 || off > 0.12 || goal.at.distanceTo(from) > g.reach) return;
  gun.cool[0] = g.every * (0.85 + 0.3 * dice()); wild(state, way.copy(one.aim), g.wild); shoot(state, g.kind, one.id, one.side, from, way, g.quick, g.harm * state.sides[one.side].guns, (g.reach * 1.2) / g.quick); tell(state, "shot", { what: g.kind, at: from, way, ship: one });
};
const muzzleOf = (one, into) => { const [, high, ahead] = one.k.guns[0].at[0]; return into.copy(one.at).addScaledVector(one.up, high).addScaledVector(one.aim, -ahead); };
// The great beam: it warms for all to see, then sweeps along whatever it goes for. Any of the other sides in its way is burnt too.
const lance = (state, one, gun, goal, dt) => {
  const { g } = gun; gun.cool[0] -= dt;
  if (gun.on > 0) {
    gun.on -= dt; const at = state.byId.get(gun.goal); if (!at || gun.on <= 0 || at.gone) { gun.on = 0; gun.cool[0] = g.every; return; }
    const from = muzzleAt(one, g.at[0], V()), t = 1 - gun.on / g.lasts, to = V(0, 0, at.k.half[2] * (t * 1.5 - 0.75)).applyQuaternion(at.turn).add(at.at), way = to.sub(from).normalize(); let end = Math.min(g.reach * state.line.reach * 1.3, groundAt(state, from, way) ?? Infinity), hit = null;
    for (const it of state.ships) if (there(it) && isFoe(state, one.side, it.side)) { const met = metShip(from, way, it, 0.6); if (met !== null && met < end) { end = met; hit = it; } }
    const last = from.clone().addScaledVector(way, end); state.beams.push({ from, to: last, hit: Boolean(hit), much: Math.min(1, t * 8, (1 - t) * 6), side: one.side, wide: 1 }); if (hit) harm(state, hit, (hit.you ? state.rules.lance : 1) * g.harm * state.sides[one.side].guns * dt, last, one.id, "lance"); return;
  }
  if (gun.warm > 0) { gun.warm -= dt; if (gun.warm <= 0) { gun.warm = 0; const at = got(state, gun.goal) || goal; if (at && at.at.distanceTo(one.at) < g.reach * state.line.reach) { gun.goal = at.id; gun.on = g.lasts; tell(state, "lance", { at: muzzleAt(one, g.at[0], V()), ship: one }); } else gun.cool[0] = 2; } return; }
  if (gun.cool[0] <= 0 && goal?.k.big && goal.at.distanceTo(one.at) < g.reach * state.line.reach && one.front.dot(a.copy(goal.at).sub(one.at).normalize()) > -0.3) { gun.goal = goal.id; gun.warm = g.warms; tell(state, "warms", { ship: one, at: muzzleAt(one, g.at[0], V()) }); } else if (gun.cool[0] <= 0) gun.cool[0] = 0.5;
};

/** Where he must aim for a shot of his to meet the one he has chosen, or null where that is too far, or his gun needs no such thing. */
export const aimAhead = (state) => { const one = chosenOf(state), { shot } = state.row, { you } = state; if (!one || !shot.quick || shot.kind === "missile" || one.at.distanceTo(you.at) > shot.quick * Math.min(shot.lives, 1)) return null; return one.at.clone().addScaledVector(one.way, (paceOf(state) * one.at.distanceTo(you.at)) / shot.quick); };
// --- What he aims at with his own guns, as in flight.js: the nearest the pointer's line goes through, each a little larger the further it is, and never one behind the ground.
// (On the place he must aim at to hit the one he has chosen, he is on that one as well. `state.helps`: how far beside it he may be, in radians, where he steers with a thumb.)
const onLead = (state, { from, way }) => { const one = chosenOf(state), at = one && !one.k.big && !one.k.still ? aimAhead(state) : null; if (!one || !at) return null; const near = (to) => a.copy(to).sub(from).angleTo(way) < (state.helps || WITS.onLead); return near(at) || near(one.at) ? one : null; };
const aimOf = (state, { from, way }) => { const ground = groundAt(state, from, way) ?? Infinity; let best = null, off = Math.min(760, ground); for (const one of state.ships) { if (one.you || one.gone || one.dying || one.out || !isFoe(state, state.you.side, one.side) || state.seconds < one.comes) continue; const far = one.at.distanceTo(from), t = metShip(from, way, one, 0.4 + far * (one.k.big ? 0.002 : state.rules.aim)); if (t !== null && t < off) { off = t; best = one; } } if (!best) { best = onLead(state, { from, way }); if (best) { const far = best.at.distanceTo(from); if (ground < far) best = null; else off = far; } } return { on: best, off: Math.min(off, 620) }; };
const nearTo = (state, { from, way }) => { let best = null, most = 0.94; for (const one of state.ships) { if (one.you || !there(one) || !isFoe(state, state.you.side, one.side) || state.seconds < one.comes) continue; const to = a.copy(one.at).sub(from), far = to.length(), near = to.dot(way) / far + (one.k.big ? -0.004 : 0); if (far < 900 && near > most && !((groundAt(state, from, to.divideScalar(far)) ?? Infinity) < far)) { most = near; best = one; } } return best; };
/** Where one of his guns is just now, as his ship is drawn. `spot`: its place on the ship. */
export const gunOfHis = (state, spot) => muzzleOfHis(spot, { turn: state.you.turn, at: state.you.at, bank: state.flight.bank + rolled(state) });
const flyYou = (state, input, dt) => {
  const { you, flight } = state, pace = paceOf(state), base = state.row, { shot } = base, quick = powerOf(state, "engine") * (outOfHis(you, "engines") ? PARTS.hisSlows : 1), strong = powerOf(state, "guns") * (outOfHis(you, "guns") ? PARTS.hisGuns : 1) * state.rules.his * state.sides[you.side].guns;
  if (you.down) { you.at.addScaledVector(you.way, dt); return; }
  flight.row = quick === 1 ? base : { ...base, speed: base.speed * (0.5 + quick / 2), boost: base.boost * (0.5 + quick / 2), turn: base.turn * (0.6 + quick * 0.4) };
  const was = you.at.clone(); step(flight, { ...input, fire: input.fire && shot.kind === "beam" }, dt); flight.events.length = 0; flight.shots.length = 0;
  // (Far from any world there is no "up" but that of the battle: it comes back by itself, unless he looks straight along it.)
  { const front = frontOf(you, a), level = b.copy(front).cross(state.frame.up), sure = level.length(), right = c.set(1, 0, 0).applyQuaternion(you.turn); if (sure > 0.12) { level.divideScalar(sure); const off = Math.atan2(d.copy(right).cross(level).dot(front), right.dot(level)); you.turn.premultiply(q.setFromAxisAngle(front, off * ease(1.1 * sure, dt))).normalize(); } }
  // The large ships are solid, at any speed: whoever would have been through one within this moment is held at its skin.
  const gone = you.at.clone().sub(was), long = gone.length(); if (long > 0) gone.divideScalar(long);
  for (const one of state.large) { if (one.gone) continue; const near = one.k.half[2] + 8 + long; if (one.at.distanceToSquared(you.at) > near * near) continue; const met = metShip(was, gone, one, 1.1); if (met > 0 && met < long) you.at.copy(was).addScaledVector(gone, met); const far = outOf(one, you.at, 1.2, b); if (far < 1) { const way = b.clone(); you.at.addScaledVector(way, (1 - far) * Math.min(...one.k.half) + 0.02); const into = a.copy(you.way).sub(one.way).dot(way); if (into < 0) { you.way.addScaledVector(way, -1.5 * into); if (into < -8) tell(state, "bump", { at: you.at.clone().addScaledVector(way, -1) }); } } }
  const { on, off } = aimOf(state, input.aim); state.aimed = shot.kind === "missile" ? nearTo(state, input.aim) || on : on; flight.cool = Math.max(0, flight.cool);
  const muzzle = (n) => gunOfHis(state, input.muzzles[n % input.muzzles.length]), spot = input.aim.from.clone().addScaledVector(input.aim.way, off);
  if (shot.kind === "beam") {
    flight.beam = null; if (!input.fire || flight.open <= 0.8) return; const from = muzzle(0), way = (on && !on.k.big ? on.at.clone() : spot).sub(from).normalize(); let end = Math.min(shot.reach, groundAt(state, from, way) ?? Infinity), hit = null;
    for (const one of state.ships) if (!one.you && there(one) && isFoe(state, you.side, one.side)) { const t = metShip(from, way, one, 0.3); if (t !== null && t < end) { end = t; hit = one; } }
    flight.beam = { from, to: from.clone().addScaledVector(way, end), hit: Boolean(hit) }; if (hit) harm(state, hit, shot.harm * strong * dt, flight.beam.to, you.id, "beam"); return;
  }
  flight.charge = shot.kind === "slug" ? 1 - flight.cool / shot.every : 0; if (!input.fire || flight.cool > 0) return;
  const from = muzzle(flight.side); flight.side += 1; flight.cool = shot.every; let way;
  if (shot.kind === "missile") way = V(0, 0.35, -1).applyQuaternion(you.turn).normalize(); else way = (on && !on.k.big ? leadOn(from, on, shot.quick, V()).addScaledVector(seenWay(on), ((pace - 1) * on.at.distanceTo(from)) / shot.quick).addScaledVector(on.way, dt * pace) : on ? spot.addScaledVector(on.way, (pace * spot.distanceTo(from)) / shot.quick) : spot).sub(from).normalize();
  const one = shoot(state, shot.kind, you.id, you.side, from, way, shot.quick, shot.harm * strong, shot.lives, { wide: shot.wide, after: state.aimed?.id || 0, his: true }); if (shot.kind === "missile") one.way.add(you.way); else if (shot.kind === "slug") you.way.addScaledVector(way, -14);
  tell(state, "shot", { what: shot.kind, at: from.clone(), way, his: true, ship: you });
};

// Whom the shots of each side can meet just now, and where those are, as bare numbers in one row: every shot looks at every one of them. (None of them moves while the shots fly.)
const metBy = (state) => {
  const all = (state.met ||= state.sides.map(() => ({ ships: [], many: 0, at: new Float64Array(state.ships.length * 4) }))); for (const one of all) one.many = 0;
  for (const it of state.ships) {
    if (it.gone || it.dying || it.out || state.seconds < it.comes) continue; const { x, y, z } = it.at, reach = it.k.half[2] + 1;
    for (let n = 0; n < all.length; n += 1) { if (it.side === n || !state.sides[n].against.includes(it.side)) continue; const row = all[n], k = row.many * 4; row.ships[row.many] = it; row.at[k] = x; row.at[k + 1] = y; row.at[k + 2] = z; row.at[k + 3] = reach; row.many += 1; }
  }
  return all;
};
// (`own`: how much time went by for him: his own shots keep his pace.)
const flyShots = (state, world, own = world) => {
  const { shots } = state; if (!shots.length) return; const all = metBy(state), head = V(); let kept = 0;
  for (let n = 0; n < shots.length; n += 1) {
    const one = shots[n], dt = one.his ? own : world; let goal = null;
    if (one.kind === "missile") { goal = got(state, one.after); const quick = one.way.length(); head.copy(one.way).divideScalar(quick || 1); if (goal && one.lives - one.left > 0.3) { a.copy(goal.at).addScaledVector(goal.way, goal.at.distanceTo(one.at) / one.quick).sub(one.at).normalize(); head.lerp(a, ease(one.his ? 7 : 2.6, dt)).normalize(); } one.way.copy(head).multiplyScalar(quick + (one.quick - quick) * ease(1.8, dt)); }
    const quick = one.way.length(), long = quick * dt; head.copy(one.way).divideScalar(quick || 1); let end = long, hit = null;
    const { ships, many, at } = all[one.side], { x, y, z } = one.at;
    for (let k = 0; k < many; k += 1) {
      const i = k * 4, reach = at[i + 3] + long, dx = at[i] - x, dy = at[i + 1] - y, dz = at[i + 2] - z; if (dx * dx + dy * dy + dz * dz > reach * reach) continue;
      const it = ships[k]; if (it.gone || it.dying || it.out) continue; const t = metShip(one.at, head, it, it.k.big ? 0 : one.his ? 0.7 : 0.15); if (t !== null && t <= end) { end = t; hit = it; }
    }
    if (goal && !hit && one.at.distanceTo(goal.at) < Math.min(...goal.k.half) + 4) hit = goal;
    one.at.addScaledVector(head, end); one.left -= dt; let low = false; for (const ball of state.balls) if (one.at.distanceTo(ball.at) < ball.r) low = true;
    if (hit || one.left <= 0 || low) { if (hit) { if (one.wide) blast(state, one.at, one.harm / 2, one.wide, hit, one.side, one.by); harm(state, hit, one.harm, one.at, one.by, one.kind, one.arm || one.kind); } state.spare.push(one); } else { shots[kept] = one; kept += 1; }
  }
  shots.length = kept;
};

// Once a side has far more small ships in the sky than the others, all of them take torpedoes and go for the large ones. (Those who guard stay with whom they guard.)
const rule = (state) => {
  const fly = state.sides.map((_, n) => state.ships.filter((one) => one.side === n && one.squad !== undefined && there(one) && !one.aboard).length);
  state.sides.forEach((side, n) => { if (side.rules || !fly[n] || fly[n] < state.rules.outnumbers * side.against.reduce((sum, k) => sum + fly[k], 0) || !state.large.some((it) => isFoe(state, n, it.side) && there(it))) return; side.rules = true; for (const one of state.ships) if (one.side === n && one.role === "hunt") { one.role = "strike"; one.next = 0; } tell(state, "rules", { side: n }); });
};
// (Where a side has ships, its turrets and drones alone don't go on with it.)
const counts = (state, one) => !one.k.post || !Object.keys(state.sides[one.side].ships).some((kind) => !KINDS[kind].post);
// What the kit of the view from above works with (above/).
const HANDS = { shoot, harm, tell, muzzleAt, faces, wild, got, isFoe, there, leadOn, metShip, orderOf, setTurn };
/** A moment of it. `input`: as flight.js step takes it, for the ship he flies (left out when he flies none). */
export const stepBattle = (state, input, own) => {
  // (`own`: how much time goes by for him, `dt`: for everybody else. The same, unless he slows it: powers.js.)
  const dt = own * paceOf(state); state.seconds += dt; state.mine = (state.mine || 0) + own; state.step = dt; const now = state.seconds, { ships } = state; state.beams.length = 0; state.large = ships.filter((one) => one.k.big && !one.gone);
  if (!(Math.floor(now * 2) === Math.floor((now - dt) * 2)) || !state.after) { state.after = new Map(); for (const one of ships) if (there(one) && one.goal) state.after.set(one.goal, (state.after.get(one.goal) || 0) + 1); }
  if (!state.planned && now > 2) { state.planned = true; if (state.sides.some(({ plan }) => plan)) tell(state, "plan", { plans: state.sides.map(({ plan }) => plan) }); }
  if (state.large.length && !state.kit?.flat) keepLine(state, { dt, there, isFoe, orderOf, got });
  if (Math.floor(now) !== Math.floor(now - dt) && now > 20) rule(state);
  if (now >= WILL.sees && now - dt < WILL.sees) state.sides.forEach((side, n) => { if (!side.routed && hopeless(state, n)) { tell(state, "hopeless", { side: n }); rout(state, n, true); } });
  if (Math.floor(now * WILL.launches) !== Math.floor((now - dt) * WILL.launches)) launch(state, there); if (state.you) { const { you } = state, was = (you.was ||= V()).copy(you.way); flyYou(state, input, own); (you.bends ||= V()).lerp(was.sub(you.way).multiplyScalar(-1 / own), ease(6, own)); think(state, dt, input); stepPowers(state, own, dt); secondGun(state, input, own); if (there(you) && you.armor?.mends && now - you.hitAt > 1.5) you.hull = Math.min(you.k.hull, you.hull + you.k.hull * you.armor.mends * own); for (const key of Object.keys(you.mendsAt || {})) if (now > you.mendsAt[key]) { delete you.mendsAt[key]; you.worn[key] = 0; tell(state, "mended", { ship: you, part: key }); } if (there(you) && !outOfHis(you, "shield") && now - you.hitAt > state.rules.mendsAfter / powerOf(state, "shield")) you.shield = Math.min(you.full, you.shield + you.mends * powerOf(state, "shield") * own); }
  state.kit?.step(state, input, dt, HANDS);
  // (Now from the first of them, now from the last: whoever moves first would always be a step ahead.)
  const turn = (state.turns = !state.turns); for (let at = 0; at < ships.length; at += 1) {
    const one = ships[turn ? at : ships.length - 1 - at]; if (one.you || one.gone || now < one.comes) continue;
    if (one.dying) { one.at.addScaledVector(one.way, dt); one.way.multiplyScalar(1 - 0.1 * dt); one.turn.multiply(q.setFromAxisAngle(a.set(0.3 * one.turnTo, 0.15, 1).normalize(), 0.09 * dt)); if (now - one.dying > FIGHT.dies) { one.gone = true; tell(state, "burst", { ship: one, at: one.at.clone(), way: one.way.clone() }); } continue; }
    if (one.out) { one.at.addScaledVector(one.way, dt); if (!one.k.big) one.turn.multiply(q.setFromAxisAngle(a.set(0, 0, 1), 1.6 * dt)); if (now - one.out > FIGHT.drops) { one.gone = true; tell(state, "jump", { ship: one, at: one.at.clone(), way: frontOf(one) }); } continue; }
    if (one.leaves && now > one.leaves + FIGHT.flees) { one.gone = true; one.fled = true; tell(state, "jump", { ship: one, at: one.at.clone(), way: frontOf(one) }); continue; }
    if (isStalled(state, one)) { if (one.k.still) continue; one.at.addScaledVector(one.way, dt); one.way.multiplyScalar(1 - (one.k.big ? 0.25 : 0.5) * dt); one.speed = one.way.length(); if (!one.k.big) { one.up.applyAxisAngle(one.front, 1.7 * one.turnTo * dt); setTurn(one); } continue; }
    one.next -= dt; if (one.next <= 0) { one.next = 0.7 + 0.8 * state.dice(); choose(state, one); }
    if (one.k.still) { turretStep(state, one, dt); continue; }
    if (!state.kit?.moves(state, one, dt, HANDS)) (one.k.big ? flyLarge : flySmall)(state, one, dt); one.at.addScaledVector(one.way, dt); state.kit?.settles(state, one, dt); setTurn(one); if (one.sides) mendSides(one, now, dt, state.rules.mendsAfter); else if (!one.habit && now - one.hitAt > state.rules.mendsAfter && one.shield < one.full) one.shield = Math.min(one.full, one.shield + one.full * FIGHT.mends * dt);
  }
  // (They shoot once all of them have moved: whoever shot before the others moved would aim at where they were, and his own fighters, who come first, always missed by that much.)
  state.inbound = state.shots.filter((one) => one.kind === "missile" && !one.his);
  if (now > state.rules.waits) for (let at = 0; at < ships.length; at += 1) { const one = ships[turn ? at : ships.length - 1 - at]; if (!one.you && !one.k.still && there(one) && now >= one.comes && !(one.leaves && now > one.leaves) && !isStalled(state, one)) fire(state, one, dt); }
  flyShots(state, dt, own); state.kit?.after(state, dt, HANDS);
  // It is over when nobody is left to fight, or he has been beaten.
  if (!state.over) { const left = state.sides.map((_, n) => ships.some((one) => one.side === n && there(one) && counts(state, one))); const lost = Boolean(state.you?.down), done = lost || !state.sides.some((side, n) => left[n] && side.against.some((k) => left[k])); if (done && !state.ends) state.ends = now + (lost ? 3.4 : 2.2); if (state.ends && now >= state.ends) state.over = battleOf(state); }
  return state;
};

// Who of a side ran: those who are away, and where he went down himself those who were running then. How many, and which kinds.
const ranOf = (state, n) => { const all = state.ships.filter((it) => it.side === n && (it.fled || (state.you?.down && it.leaves && there(it)))), ran = {}; for (const { kind } of all) ran[kind] = (ran[kind] || 0) + 1; return { fled: all.length, ...(all.length ? { ran } : {}) }; };

/** He leaves, and the others fight on without him: to the end at once, with no picture. What `battleOf` would say of it. `dt`: coarser than while it is seen. */
export const leave = (state) => { const { you } = state; if (!you) return; you.gone = true; state.left = you; state.then = state.down.ships.map((one) => ({ ...one })); state.you = null; state.chosen = 0; state.aimed = null; for (const one of state.ships) { one.order = null; one.part = undefined; if (one.goal === you.id) one.goal = 0; } };
/** His own ship is down (`state.over` says so) and some of his fight on: to the end, as above. He is beaten himself all the same, and whoever of the two sides is left has won. */
export const foughtOn = (state, how) => {
  const { over, you } = state; if (over?.how !== "beaten" || !state.ships.some((one) => one.side === you.side && !one.you && there(one) && counts(state, one))) return over;
  state.over = null; state.ends = 0; const { left: _left, ...rest } = playOut(state, how); return { ...rest, how: "beaten", his: over.his, hit: over.hit };
};
export const playOut = (state, { dt = 1 / 15, most = 1200 } = {}) => { leave(state); while (!state.over && state.seconds < most) { stepBattle(state, null, dt); state.events.length = 0; } return state.over || battleOf(state); };

// What each side has lost since he left, by kind.
const lostSince = (state) => state.down.ships.map((now, n) => Object.fromEntries(Object.entries(now).map(([kind, many]) => [kind, many - (state.then[n][kind] || 0)]).filter(([kind, many]) => kind !== "you" && many > 0)));
/** What came of it: who won (a party, or "" for nobody), what each side lost, by kind, what ran, what he brought down himself, and how hard his own ship was hit and where. */
export const battleOf = (state) => {
  const left = state.sides.map((_, n) => state.ships.some((one) => one.side === n && there(one) && !one.leaves && counts(state, one))), won = state.you?.down ? "" : state.sides.filter((_, n) => left[n]).map((one) => one.party)[0] || "", hits = Object.entries(state.hit).filter(([, much]) => much > 0).sort((x, y) => y[1] - x[1]), all = hits.reduce((sum, [, much]) => sum + much, 0);
  return { won, how: state.you?.down ? "beaten" : state.sides.some((one) => one.routed) ? "fled" : "won", seconds: Math.round(state.seconds), sides: state.sides.map((one, n) => ({ party: one.party, name: one.name, ships: one.ships, downed: Object.fromEntries(Object.entries(state.down.ships[n]).filter(([kind]) => kind !== "you")), ...ranOf(state, n) })), his: state.down.his, hit: { hard: state.you || state.left ? Math.min(100, Math.round((all / (state.you || state.left).k.hull) * 100)) : 0, where: hits.map(([key]) => key) }, ...(state.left ? { left: true, alone: lostSince(state) } : {}) };
};
