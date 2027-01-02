/*! Open Historia — a battle on one level: the eight heavy weapons, who fires them and what they do © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Sums only; the numbers are weapons.js HEAVY_ARMS (`kit.rows`), and what each does to a shield and a hull its row in WEAPONS. Every ship of any side fires them by the same rules: by hand (`held`, and where he points: `aim`), or by itself (`itself`).
// What flies or stands about is a row of `kit.things`, and everything that happens is told once as { kind: "heavy", what, … }: made/battle/heavy.js shows it.
import * as THREE from "three";
import { HEAVY_ARMS, WEAPONS } from "../../../../../runtime/space/weapons.js";
import { middleOf } from "../../../made/battle/halves.js";
import { flat, highOf, level, shove } from "./sail.js";

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), a = V(), b = V(), c = V(), clamp = (v, low, high) => Math.max(low, Math.min(high, v)), ease = (rate, dt) => 1 - Math.exp(-rate * dt);
/** What a ship has of them: [{ key, cool, … }]. */
export const armsOf = (keys = [], dice) => keys.map((key) => ({ key, cool: HEAVY_ARMS[key].every * (0.15 + 0.35 * dice()), on: 0, warm: 0, was: false }));
/** How ready one is, 0 to 1. */
export const readyOf = (arm) => 1 - Math.max(0, arm.cool) / HEAVY_ARMS[arm.key].every;
/** The bow of a ship. */
export const bowOf = (one, into = V()) => into.copy(one.front).multiplyScalar(one.k.half[2] * (one.torn ? 0.5 : 0.98)).add(one.at);
const tell = (state, what, more) => state.events.push({ kind: "heavy", what, ...more });
const skin = (one, at) => Math.max(0, one.at.distanceTo(at) - Math.max(one.k.half[0], one.k.half[2] * 0.62));
const foesOf = (state, side, { there, isFoe }) => state.ships.filter((one) => there(one) && isFoe(state, side, one.side) && state.seconds > one.comes);
const burst = (state, hands, { at, side, by }, key, { wide, harm }) => { for (const one of foesOf(state, side, hands)) { const far = skin(one, at); if (far > wide) continue; a.copy(one.at).sub(at).normalize(); const near = 1 - 0.6 * (far / wide), spot = one.k.big ? one.at.clone().addScaledVector(a, -Math.min(one.k.half[2], one.at.distanceTo(at)) * 0.6) : one.at.clone(); shove(state, one, a.multiplyScalar((near * harm * 2.2) / (one.k.half[2] + 6)), spot); hands.harm(state, one, harm * near, spot, by, key, key, side); } };
// How far along a line meets one. (`any`: a small ship over or under the level as if it lay on it: for what is so large that it takes them all along.)
const meets = (state, from, way, one, grow, { metShip }, any = false) => metShip(any && state.kit.flat && !one.k.big ? c.copy(from).addScaledVector(state.frame.up, highOf(state, one) - c.copy(from).sub(state.frame.at).dot(state.frame.up)) : from, way, one, grow);
// On one level a beam tilts to the height of the nearest small ship it sweeps over, or of the one he points at; where it goes by a large one it stays on the level.
const tilted = (state, one, arm, from, foes, on, reach, dt, hands) => {
  let goal = on && !on.k.big ? on : null; if (!goal) { let near = reach; for (const it of foes) { const t = meets(state, from, arm.way, it, it.k.big ? 1.5 : 5, hands, true); if (t !== null && t < near) { near = t; goal = it; } } } const far = goal && !goal.k.big ? Math.max(20, goal.at.distanceTo(from)) : 0;
  arm.tilt = (arm.tilt || 0) + ((far ? clamp(highOf(state, goal) / far, -0.5, 0.5) : 0) - (arm.tilt || 0)) * ease(14, dt); return arm.way.clone().addScaledVector(state.frame.up, arm.tilt).normalize();
};

const START = {
  sweep: (kit, state, one, arm, aim) => { arm.on = kit.rows.sweep.lasts; const way = flat(state, a.copy(aim).sub(one.at)).normalize(); arm.way = way.clone(); tell(state, "sweep", { ship: one, at: bowOf(one) }); return true; },
  swarm: (kit, state, one, arm, aim, hands) => {
    const row = kit.rows.swarm, all = foesOf(state, one.side, hands).filter((it) => it.at.distanceTo(one.at) < row.reach + it.k.half[2]).map((it) => [it.at.distanceTo(aim), it]).sort((x, y) => x[0] - y[0]); if (!all.length) return false;
    const near = all.filter(([far]) => far < row.wide), goals = (near.length ? near : all.slice(0, 1)).flatMap(([, it]) => Array(it.k.big ? 3 : 1).fill(it.id)); arm.goals = goals; arm.left = row.many; arm.next = state.seconds; return true;
  },
  mine: (kit, state, one) => {
    const row = kit.rows.mine, { dice, frame } = state, across = V().copy(one.front).cross(frame.up); for (let n = 0; n < row.many; n += 1) { const off = (n / (row.many - 1) - 0.5) * 2; kit.things.push({ kind: "mine", id: (kit.last += 1), at: level(state, one.at.clone().addScaledVector(one.front, -one.k.half[2])), way: one.way.clone().multiplyScalar(0.2).addScaledVector(one.front, -34 - 14 * dice()).addScaledVector(across, off * 42), side: one.side, by: one.id, age: 0, seed: dice(), lasts: row.lasts }); }
    tell(state, "laid", { at: one.at.clone().addScaledVector(one.front, -one.k.half[2]) }); return true;
  },
  chain: (kit, state, one, arm, aim, hands) => {
    const row = kit.rows.chain, foes = foesOf(state, one.side, hands), from = bowOf(one), near = foes.filter((it) => skin(it, one.at) < row.reach).sort((x, y) => skin(x, aim) - skin(y, aim)); let next = near[0], much = row.harm; if (!next) return false; const points = [from], hit = [];
    while (next && hit.length < row.most) { hit.push(next); const last = next; a.copy(points.at(-1)).sub(last.at).normalize(); const at = last.k.big ? last.at.clone().addScaledVector(a, last.k.half[0] * 0.8) : last.at.clone(); points.push(at); hands.harm(state, last, much, at, one.id, "chain", "chain", one.side); if (!last.k.big) last.stalled = Math.max(last.stalled || 0, state.seconds + 2); much *= row.less; next = null; let gap = row.leap; for (const it of foes) { if (hit.includes(it) || !hands.there(it)) continue; const far = skin(it, last.at); if (far < gap) { gap = far; next = it; } } }
    tell(state, "chained", { points, ships: hit, ship: one }); return true;
  },
  well: (kit, state, one, arm, aim) => { const row = kit.rows.well, from = bowOf(one), to = flat(state, a.copy(aim).sub(from)), far = clamp(to.length(), 30, row.reach); kit.things.push({ kind: "seed", id: (kit.last += 1), at: from, way: to.normalize().clone().multiplyScalar(row.quick), side: one.side, by: one.id, age: 0, lasts: far / row.quick }); tell(state, "seeded", { at: from.clone(), ship: one }); return true; },
  drones: (kit, state, one) => { const row = kit.rows.drones; for (let n = 0; n < row.many; n += 1) { const s = n % 2 ? 1 : -1, across = V().copy(one.front).cross(state.frame.up); kit.things.push({ kind: "drone", id: (kit.last += 1), at: one.at.clone().addScaledVector(across, s * one.k.half[0]).addScaledVector(one.front, (n - 2.5) * 5), way: one.way.clone().addScaledVector(across, s * 70), side: one.side, by: one.id, age: -n * 0.12, n, lasts: row.lasts, goal: 0, cool: 0.5 + 0.1 * n, seed: state.dice() }); } tell(state, "launched", { at: one.at.clone(), ship: one }); return true; },
  giant: (kit, state, one, arm) => { arm.warm = kit.rows.giant.warms; tell(state, "warms", { ship: one }); return true; },
};
// What goes on after it was let go: the beam that burns, the swarm that leaves one by one, the cannon that warms, and the tractor beam for as long as it is held.
const GOES = {
  sweep: (kit, state, one, arm, { aim, on = null }, dt, hands) => {
    if (arm.on <= 0) return; const row = kit.rows.sweep, { up } = state.frame; arm.on -= dt; const to = flat(state, a.copy(aim).sub(one.at)).normalize(), off = arm.way.angleTo(to); b.copy(arm.way).cross(to); if (b.lengthSq() < 1e-9) b.copy(up); arm.way.applyAxisAngle(b.normalize(), Math.min(off, row.swings * dt)).normalize();
    // (It comes out of the bow while it points ahead, and out of the side it points to otherwise.)
    const from = one.at.clone().addScaledVector(arm.way, Math.max(one.k.half[0], one.k.half[2] * Math.abs(arm.way.dot(one.front))) * 0.92), hits = [], foes = foesOf(state, one.side, hands), beam = kit.flat ? tilted(state, one, arm, from, foes, on, row.reach, dt, hands) : arm.way; for (const it of foes) { const t = meets(state, from, beam, it, kit.flat && !it.k.big ? 4 : 1.5, hands); if (t !== null && t < row.reach) { const at = from.clone().addScaledVector(beam, t); hits.push(at); hands.harm(state, it, row.harm * dt, at, one.id, "lance", "sweep", one.side); } }
    for (const it of kit.things) if (it.side !== one.side && (it.kind === "mine" || it.kind === "drone") && near(from, arm.way, it.at, row.reach) < 5) it.hit = true; for (const it of state.shots) if (it.kind === "missile" && it.side !== one.side && near(from, arm.way, it.at, row.reach) < 4 && it.left > 0) { it.left = 0; state.events.push({ kind: "stopped", at: it.at.clone(), way: it.way.clone() }); }
    kit.beams.push({ from, to: from.clone().addScaledVector(beam, row.reach), hits, much: Math.min(1, (row.lasts - arm.on) * 6, arm.on * 5), side: one.side, by: one.id });
  },
  swarm: (kit, state, one, arm, _, dt, hands) => {
    const row = kit.rows.swarm; while (arm.left > 0 && state.seconds >= arm.next) { const n = row.many - arm.left, s = n % 2 ? 1 : -1; arm.left -= 1; arm.next += row.apart; const goal = arm.goals[n % arm.goals.length], across = a.copy(one.front).cross(state.frame.up), way = across.multiplyScalar(s * (0.7 + 0.5 * state.dice())).addScaledVector(one.front, 0.8 - 1.5 * (n / row.many)).normalize().clone(), from = one.at.clone().addScaledVector(way, one.k.half[0] * 0.8).addScaledVector(one.front, (0.5 - n / row.many) * one.k.half[2]); hands.shoot(state, "missile", one.id, one.side, from, way, row.quick, row.harm, row.lives, { wide: 6, after: goal, big: true, arm: "swarm" }); tell(state, "swarm", { at: from.clone(), way: way.clone(), ship: one }); }
  },
  giant: (kit, state, one, arm, { aim }, dt) => {
    if (arm.warm <= 0) return; arm.warm -= dt; if (arm.warm > 0) return; const row = kit.rows.giant, from = bowOf(one); let way = flat(state, a.copy(aim).sub(from)).normalize().clone(); const off = way.angleTo(one.front); if (off > 0.7) way = one.front.clone().lerp(way, 0.7 / off).normalize();
    kit.things.push({ kind: "shell", id: (kit.last += 1), at: from, way: way.clone().multiplyScalar(row.quick), side: one.side, by: one.id, age: 0, lasts: row.reach / row.quick, had: new Set() }); shove(state, one, way.clone().multiplyScalar(-2600 / one.k.half[2])); tell(state, "giant", { at: from.clone(), way, ship: one });
  },
  tractor: (kit, state, one, arm, { aim, held }, dt, hands) => {
    const row = kit.rows.tractor; let it = arm.holds && kit.junk.find(({ id }) => id === arm.holds); if (!it) arm.holds = 0;
    if (!it && held && arm.cool <= 0) { let gap = row.grabs; for (const other of kit.junk) { if (other.held) continue; const mid = middleOf(other, b), far = Math.max(0, mid.distanceTo(aim) - other.r); if (far < gap && mid.distanceTo(one.at) < row.reach) { gap = far; it = other; } } if (it) { arm.holds = it.id; it.held = one.id; it.thrown = null; tell(state, "grabbed", { at: middleOf(it).clone(), ship: one }); } else if (!arm.was) tell(state, "empty", { ship: one }); }
    if (!it) return; const mid = middleOf(it), to = flat(state, a.copy(aim).sub(one.at)), far = Math.min(to.length(), row.reach * 0.6), least = one.k.half[2] + it.r + 14;
    if (held) { const spot = to.normalize().multiplyScalar(Math.max(least, far)).add(one.at), pull = spot.sub(mid); const quick = Math.min(pull.length() * 2.2, 190); it.way.lerp(pull.normalize().multiplyScalar(quick), ease(5, dt)); kit.ropes.push({ from: one.at.clone().addScaledVector(one.front, one.k.half[2] * 0.3), to: mid.clone(), r: it.r, side: one.side }); return; }
    it.held = 0; arm.holds = 0; arm.cool = row.every; const way = flat(state, a.copy(arm.throwAt || aim).sub(mid)); if (way.lengthSq() < 400) way.copy(mid).sub(one.at); way.normalize(); it.way.copy(way).multiplyScalar(row.quick); it.spin = 2.2 * Math.sign(it.spin || 1); it.thrown = { by: one.id, side: one.side, had: new Set() }; arm.throwAt = null; tell(state, "threw", { at: mid.clone(), way: way.clone(), r: it.r, ship: one });
  },
};
const near = (from, way, at, reach) => { c.copy(at).sub(from); const along = c.dot(way); return along < 0 || along > reach ? Infinity : Math.sqrt(Math.max(0, c.lengthSq() - along * along)); };
/** One moment of one weapon. `input`: { held, aim }. Gives true where it has just been let go. */
export const work = (kit, state, one, arm, input, dt, hands) => {
  const rest = one.jammed > state.seconds ? 0.35 : 1; arm.cool -= dt * rest; let did = false; const stalled = (one.stalled || 0) > state.seconds;
  if (arm.key !== "tractor" && input.held && arm.cool <= 0 && !stalled && START[arm.key](kit, state, one, arm, input.aim, hands)) { arm.cool = kit.rows[arm.key].every; did = true; }
  GOES[arm.key]?.(kit, state, one, arm, stalled ? { ...input, held: false } : input, dt, hands); arm.was = input.held; return did;
};
/** What a ship that nobody flies does with one of its weapons: { held, aim }. */
export const itself = (kit, state, one, arm, goal) => {
  const row = kit.rows[arm.key]; if (!goal || one.leaves) return { held: false, aim: arm.aim || one.at }; const far = skin(goal, one.at); let aim = goal.at, held = false;
  if (arm.key === "sweep") { aim = a.copy(goal.front).multiplyScalar(goal.k.half[2] * 0.8 * Math.sin(state.seconds * 1.7)).add(goal.at).clone(); held = far < row.reach * 0.8 && goal.k.big; }
  else if (arm.key === "swarm") held = far < row.reach * 0.85; else if (arm.key === "chain") held = far < row.reach * 0.95; else if (arm.key === "mine") held = far < row.reach; else if (arm.key === "drones") held = far < row.reach * 0.7;
  else if (arm.key === "well") { aim = goal.at.clone().addScaledVector(goal.way, one.at.distanceTo(goal.at) / row.quick); held = far < row.reach * 0.8; }
  else if (arm.key === "giant") { aim = goal.at.clone().addScaledVector(goal.way, one.at.distanceTo(goal.at) / row.quick + (arm.warm > 0 ? arm.warm : row.warms)); held = far < row.reach * 0.7 && goal.k.big && flat(state, a.copy(goal.at).sub(one.at)).angleTo(one.front) < 0.9; }
  else if (arm.key === "tractor") { if (arm.holds) { arm.takes = (arm.takes || 0) + state.step; held = arm.takes < 1.3; aim = held ? one.at.clone().addScaledVector(a.copy(goal.at).sub(one.at).normalize(), one.k.half[2] + 40) : goal.at; if (!held) { const it = kit.junk.find(({ id }) => id === arm.holds); arm.takes = 0; arm.throwAt = goal.at.clone().addScaledVector(goal.way, it ? it.at.distanceTo(goal.at) / row.quick : 0); } } else if (arm.cool <= 0 && far < 620) { let gap = 330; for (const it of kit.junk) { const mid = middleOf(it, b), off = mid.distanceTo(one.at); if (!it.held && !it.thrown && off < gap) { gap = off; aim = mid.clone(); held = true; } } } }
  arm.aim = aim; return { held, aim };
};

// --- What flies or stands about
const FLY = {
  mine: (kit, state, one, dt, hands) => {
    const row = kit.rows.mine; one.way.multiplyScalar(Math.exp(-1.1 * dt)); one.live = one.age > row.arms; let goal = null, gap = row.hunts; if (one.live) for (const it of foesOf(state, one.side, hands)) { const far = skin(it, one.at); if (far < gap) { gap = far; goal = it; } } one.hunts = Boolean(goal);
    if (goal) one.way.lerp(a.copy(goal.at).sub(one.at).normalize().multiplyScalar(row.quick), ease(2.4, dt)); one.at.addScaledVector(one.way, dt); if (!(goal && gap < 5) && !one.hit && one.age < one.lasts) return false; burst(state, hands, one, "mine", row); tell(state, "mined", { at: one.at.clone(), wide: row.wide }); return true;
  },
  seed: (kit, state, one, dt, hands) => { one.at.addScaledVector(one.way, dt); if (one.age < one.lasts) return false; kit.things.push({ kind: "hole", id: (kit.last += 1), at: one.at.clone(), side: one.side, by: one.by, age: 0, lasts: kit.rows.well.lasts }); tell(state, "opened", { at: one.at.clone() }); return true; },
  hole: (kit, state, one, dt, hands) => {
    const row = kit.rows.well, strong = Math.min(1, one.age * 2), { up } = state.frame;
    for (const it of foesOf(state, one.side, hands)) { const to = flat(state, a.copy(one.at).sub(it.at)), far = to.length(); if (far > row.pull || far < 4) continue; to.divideScalar(far); const light = Math.min(1, 24 / it.k.half[2]), hard = row.drags * strong * (1.15 - far / row.pull) * light; it.at.addScaledVector(to, Math.min(far, hard * dt)); it.at.addScaledVector(b.copy(up).cross(to), hard * 0.45 * dt); if (!it.k.big) { if (!it.own) it.stalled = Math.max(it.stalled || 0, state.seconds + 0.2); } else it.way.multiplyScalar(Math.exp(-0.9 * dt)); }
    for (const it of kit.junk) { if (it.held || it.thrown) continue; const mid = middleOf(it, c), to = flat(state, a.copy(one.at).sub(mid)), far = to.length(); if (far > row.pull || far < 4) continue; to.divideScalar(far); it.way.addScaledVector(to, row.drags * 1.6 * strong * (1.1 - far / row.pull) * dt).addScaledVector(b.copy(up).cross(to), 60 * strong * dt).multiplyScalar(Math.exp(-0.8 * dt)); }
    // (Shots and missiles of the others bend towards it as well.)
    for (const it of state.shots) { if (it.side === one.side) continue; const to = flat(state, a.copy(one.at).sub(it.at)), far = to.length(); if (far < row.pull && far > 2) it.way.addScaledVector(to.divideScalar(far), 420 * strong * (1 - far / row.pull) * dt); if (far < 14) it.left = 0; }
    if (one.age < one.lasts) return false; burst(state, hands, one, "well", row); for (const it of kit.junk) { const to = flat(state, a.copy(middleOf(it, c)).sub(one.at)), far = to.length(); if (far < row.wide * 1.6 && far > 0) it.way.addScaledVector(to.divideScalar(far), 130 * (1 - far / (row.wide * 1.6))); } tell(state, "closed", { at: one.at.clone(), wide: row.wide }); return true;
  },
  drone: (kit, state, one, dt, hands) => {
    const row = kit.rows.drones, home = state.byId.get(one.by); let goal = one.goal ? hands.got(state, one.goal) : null; if (!goal || state.seconds > (one.looks || 0)) { one.looks = state.seconds + 1.2; let gap = Infinity; goal = null; const asked = home && hands.got(state, home.goal); for (const it of foesOf(state, one.side, hands)) { const far = skin(it, one.at) * (it === asked ? 0.4 : 1); if (far < gap && far < row.reach) { gap = far; goal = it; } } one.goal = goal?.id || 0; }
    const t = state.seconds * 1.15 + one.n * 1.05, about = goal || home; if (about) { const r = about.k.half[2] * 0.7 + 42; a.copy(state.frame.ahead).multiplyScalar(Math.cos(t) * r).addScaledVector(b.copy(state.frame.ahead).cross(state.frame.up), Math.sin(t) * r).add(about.at).sub(one.at); const far = a.length(); one.way.lerp(a.divideScalar(far || 1).multiplyScalar(Math.min(row.quick, far * 2.4 + 20)).addScaledVector(about.way, 0.8), ease(2.6, dt)); }
    one.at.addScaledVector(one.way, dt); level(state, one.at); one.cool -= dt;
    if (goal && one.cool <= 0 && skin(goal, one.at) < 120) { one.cool = row.shoots * (0.85 + 0.3 * state.dice()); const way = a.copy(goal.at).addScaledVector(b.copy(goal.front), (state.dice() - 0.5) * goal.k.half[2]).sub(one.at).normalize().clone(); hands.shoot(state, "bolt", one.by, one.side, one.at, way, 420, row.harm, 0.5, { arm: "drones" }); one.shotAt = state.seconds; }
    // (Small guns of the others bring one down now and then.)
    if (one.looked !== Math.floor(state.seconds * 2)) { one.looked = Math.floor(state.seconds * 2); const guns = foesOf(state, one.side, hands).filter((it) => it.k.big && skin(it, one.at) < 150).length; if (guns && state.dice() < 1 - (1 - row.downs) ** (guns * 0.5)) one.hit = true; }
    if (!one.hit && one.age < one.lasts) return false; tell(state, "popped", { at: one.at.clone() }); return true;
  },
  shell: (kit, state, one, dt, hands) => {
    const row = kit.rows.giant, long = row.quick * dt, way = a.copy(one.way).normalize().clone(); let hit = null, end = long; for (const it of foesOf(state, one.side, hands)) { if (one.had.has(it.id)) continue; const t = meets(state, one.at, way, it, row.wide * 0.6, hands, true); if (t !== null && t <= end) { end = t; hit = it; } } one.at.addScaledVector(way, end);
    // (Small ships it goes straight through; a large one stops it.)
    if (hit) { one.had.add(hit.id); const at = hit.k.big ? one.at.clone() : hit.at.clone(); shove(state, hit, way.clone().multiplyScalar(4200 / (hit.k.half[2] + 8)), at); hands.harm(state, hit, row.harm, at, one.by, "giant", "giant", one.side); if (!hit.k.big) return false; tell(state, "struck", { at, way, ship: hit }); return true; } return one.age >= one.lasts;
  },
};
/** A moment of all that flies or stands about. */
export const flyThings = (kit, state, dt, hands) => { for (const one of [...kit.things]) { one.age += dt; if (one.age >= 0 && FLY[one.kind](kit, state, one, dt, hands)) one.gone = true; } if (kit.things.some((one) => one.gone)) kit.things = kit.things.filter((one) => !one.gone); };
/** What one does to whom, in a word, for the page that lists them. */
export const nameOf = (key) => WEAPONS[key].name;
