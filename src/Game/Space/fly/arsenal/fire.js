/*! Open Historia — the weapons fitted beside a ship's own gun: how each fires, flies and hits © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Sums only: no picture and no key is known here. What there is and how strong is runtime/space/age/gear.js; look.js draws what stands in `things` and tells of each of `events` once.
// It knows neither battles nor asteroids. Whoever has it fire gives a FIELD, and what it does goes through that alone:
//   pace                                     how quickly time goes by for everybody but him (battle/powers.js), 1 where it isn't said
//   now, dice                                the seconds gone by; 0 to 1 by chance
//   ship { at, way, turn, long }             his own ship. (A heavy gun pushes `way` back.)
//   aim { from, way }, off, on               the line of the pointer, how far along it lies what he points at, and that thing, or null
//   muzzle(n)                                where a shot leaves the ship
//   foes()                                   those that can be hit: each has { id, at, way }
//   size(one)                                { big, r (how far from its middle its skin is, about), long }
//   meets(from, way, one, grow)              how far along a line it is met, or null
//   harm(one, much, at, what)                `what`: rail | pellet | missile | blast | spark
//   bare(one, much, at)                      so much off its shield and nothing else
//   stall(one, seconds), pull(one, by)       its engines and guns are off for so long; it is dragged so far
//   low(at)                                  a place is under the ground of a world
import * as THREE from "three";

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), ease = (rate, dt) => 1 - Math.exp(-rate * dt), clamp = (v, low, high) => Math.max(low, Math.min(high, v));
const a = V(), b = V(), c = V(), head = V();
export const frontOf = (ship, into = V()) => into.set(0, 0, -1).applyQuaternion(ship.turn);
// How far the rail gun must be charged before it fires at all.
const LEAST = 0.3;

/** `weapons`: what is fitted, as gear.js weaponNow gives it. */
export const createArsenal = (weapons = []) => ({ rows: weapons.map((one) => ({ ...one, cool: 0 })), at: 0, held: false, charge: 0, marks: [], next: 0, waits: [], things: [], events: [], last: 0 });
/** The one he has chosen, or null. */
export const chosen = (ars) => ars.rows[ars.at] || null;
export const choose = (ars, n) => { if (!ars.rows.length) return; const at = ((n % ars.rows.length) + ars.rows.length) % ars.rows.length; if (at === ars.at) return; Object.assign(ars, { at, charge: 0, marks: [], held: false }); };
/** How ready each is to fire, 0 to 1. */
export const readyOf = (row) => 1 - row.cool / row.every;

const tell = (ars, what, more) => ars.events.push({ kind: "arms", what, ...more });
// (`gun`: where it left the ship, `carry`: how the ship went just then. What it leaves behind it goes on that way, so that it begins at the gun and not somewhere behind the ship.)
const thing = (ars, one, carry) => { const row = { id: (ars.last += 1), age: 0, ...one, gun: one.at.clone(), carry: carry.clone() }; ars.things.push(row); return row; };
const wild = (dice, way, much) => { way.x += (dice() + dice() - 1) * much * 1.6; way.y += (dice() + dice() - 1) * much * 1.6; way.z += (dice() + dice() - 1) * much * 1.6; return way.normalize(); };
// From a muzzle to what he points at, and to where that will be when a shot so quick is there.
const towards = (field, from, quick) => { const { on, off, aim, pace = 1 } = field, large = on && field.size(on).big, to = on && !large ? a.copy(on.at).addScaledVector(on.way, quick ? (pace * on.at.distanceTo(from)) / quick : 0) : a.copy(aim.from).addScaledVector(aim.way, off); if (large && quick) to.addScaledVector(on.way, (pace * to.distanceTo(from)) / quick); return to.sub(from).normalize().clone(); };
// Whatever he sends off flies as much quicker as his ship flies forward just then: otherwise a ship at full burn overtakes its own torpedo.
const sentOff = (field, row) => ({ ...row, quick: row.quick + Math.max(0, frontOf(field.ship).dot(field.ship.way)) });
const gapTo = (field, one, at) => one.at.distanceTo(at) - field.size(one).r;
const blast = (ars, field, at, one, what) => { tell(ars, what, { at: at.clone(), wide: one.wide, his: true }); for (const it of [...field.foes()]) { const gap = gapTo(field, it, at); if (gap < one.wide) field.harm(it, one.harm * (gap < one.wide * 0.25 ? 1 : 0.5), at, "blast"); } };

// --- Letting one go. Each gives whether it fired.
const FIRES = {
  // Everything along its line, however many, all at once.
  rail: (ars, row, field) => {
    const { charge } = ars; if (charge < LEAST) return false; const from = field.muzzle(0), way = towards(field, from, 0), hits = [];
    for (const one of [...field.foes()]) { const t = field.meets(from, way, one, 0.5); if (t !== null && t < row.reach) hits.push([t, one]); }
    hits.sort((x, y) => x[0] - y[0]); const ends = hits.map(([t]) => from.clone().addScaledVector(way, t)); tell(ars, "rail", { at: from, to: from.clone().addScaledVector(way, row.reach), way, hits: ends, much: charge, his: true });
    hits.forEach(([, one], n) => field.harm(one, row.harm * charge, ends[n], "rail")); field.ship.way.addScaledVector(way, -26 * charge); return true;
  },
  scatter: (ars, row, field) => {
    const from = field.muzzle(ars.last), way = towards(field, from, row.quick); for (let n = 0; n < row.pellets; n += 1) { const to = wild(field.dice, way.clone(), row.wild), quick = row.quick * (0.88 + 0.24 * field.dice()); thing(ars, { kind: "pellet", at: from.clone(), way: to.multiplyScalar(quick).add(field.ship.way), harm: row.harm, left: row.reach / quick }, field.ship.way); }
    tell(ars, "scatter", { at: from, way, his: true }); field.ship.way.addScaledVector(way, -7); return true;
  },
  // (One after the other, each out to its own side first.)
  swarm: (ars, row, field) => {
    const foes = new Set(field.foes().map(({ id }) => id)), goals = ars.marks.filter((id) => foes.has(id)); if (!goals.length) return false; const all = Array.from({ length: row.most }, (_, n) => goals[n % goals.length]);
    all.forEach((goal, n) => ars.waits.push({ at: field.now + n * 0.055, row, goal, n })); return true;
  },
  mines: (ars, row, field) => {
    const { ship } = field, back = frontOf(ship).negate(), at = ship.at.clone().addScaledVector(back, ship.long * 0.8); thing(ars, { kind: "mine", at, way: ship.way.clone().multiplyScalar(0.12).addScaledVector(back, 8), row, left: row.lives, turn: ship.turn.clone(), spin: V(field.dice() - 0.5, field.dice() - 0.5, field.dice() - 0.5).normalize() }, ship.way);
    const old = ars.things.filter((one) => one.kind === "mine" && !one.gone); if (old.length > row.most) old[0].left = 0; tell(ars, "dropped", { at: at.clone(), his: true }); return true;
  },
  breaker: (ars, its, field) => { const row = sentOff(field, its), from = field.muzzle(0), way = towards(field, from, row.quick); thing(ars, { kind: "spark", at: from.clone(), way: way.clone().multiplyScalar(row.quick), row, left: row.reach / row.quick }, field.ship.way); tell(ars, "sparked", { at: from, way, his: true }); return true; },
  torpedo: (ars, its, field) => { const { ship } = field, row = sentOff(field, its), from = ship.at.clone().addScaledVector(V(0, -1, 0).applyQuaternion(ship.turn), ship.long * 0.25), way = towards(field, from, row.quick); thing(ars, { kind: "torpedo", at: from.clone(), way: ship.way.clone().addScaledVector(way, 24), row, goal: field.on?.id || 0, head: way.clone(), left: row.lives }, ship.way); tell(ars, "torpedo", { at: from, way, his: true }); return true; },
  well: (ars, its, field) => { const row = sentOff(field, its), from = field.muzzle(0), way = towards(field, from, row.quick), far = clamp(field.off, 90, row.reach); thing(ars, { kind: "seed", at: from.clone(), way: way.clone().multiplyScalar(row.quick), row, left: far / row.quick }, field.ship.way); tell(ars, "seeded", { at: from, way, his: true }); return true; },
};

// While the key is held: the rail gun charges, and the swarm marks one ship after another, those nearest to the pointer first. (A large ship can be marked twice over where there is nobody else.)
const hold = (ars, row, field, dt) => {
  if (row.key === "rail") { if (row.cool <= 0) ars.charge = Math.min(1, ars.charge + dt / row.charges); return; }
  if (row.key !== "swarm" || row.cool > 0 || field.now < ars.next || ars.marks.length >= row.most) return; const { from, way } = field.aim; let best = null, most = 0.93;
  for (const one of field.foes()) { const to = a.copy(one.at).sub(from), far = to.length(), near = to.dot(way) / far - (ars.marks.includes(one.id) ? 2 : 0); if (far < row.reach && near > most) { most = near; best = one; } }
  if (best) { ars.marks.push(best.id); ars.next = field.now + row.marks; tell(ars, "marked", { on: best.id, many: ars.marks.length, his: true }); }
};

// --- What is on its way
const FLY = {
  pellet: (ars, one, field, dt) => { const hit = along(field, one, dt, 0.6); if (hit) { field.harm(hit, one.harm, one.at, "pellet"); return true; } return one.left <= 0; },
  missile: (ars, one, field, dt) => {
    const goal = one.goal && field.foes().find(({ id }) => id === one.goal), quick = one.way.length(); let most = one.row.quick; head.copy(one.way).divideScalar(quick || 1);
    // (Turned away from what it is after it slows down, so that it comes round and doesn't circle it.)
    if (goal) { if (one.age > 0.22) { a.copy(goal.at).addScaledVector(goal.way, ((field.pace ?? 1) * goal.at.distanceTo(one.at)) / one.row.quick).sub(one.at).normalize(); most *= Math.max(0.3, head.dot(a)); head.lerp(a, ease(6.5, dt)).normalize(); } } else if (one.age > 0.5) one.left -= dt * 2;
    // (They weave a little on their way, no two alike.)
    a.set(0, 1, 0).cross(head).normalize(); b.copy(head).cross(a); const t = one.age * 9 + one.sway; head.addScaledVector(a, Math.sin(t) * 0.05).addScaledVector(b, Math.cos(t) * 0.05).normalize(); one.way.copy(head).multiplyScalar(quick + (most - quick) * ease(most < quick ? 5 : 2.4, dt));
    const hit = along(field, one, dt, 1.1) || (goal && !field.size(goal).big && gapTo(field, goal, one.at) < 4 ? goal : null); if (!hit && one.left > 0) return false; tell(ars, "popped", { at: one.at.clone(), hit: Boolean(hit), his: true }); if (hit) field.harm(hit, one.row.harm, one.at, "missile"); return true;
  },
  mine: (ars, one, field, dt) => {
    one.way.multiplyScalar(1 - ease(0.5, dt)); one.live = one.age > one.row.arms; let near = null, gap = one.row.reach; if (one.live) for (const it of field.foes()) { const far = gapTo(field, it, one.at); if (far < gap) { gap = far; near = it; } }
    one.hunts = Boolean(near); if (near) { a.copy(near.at).addScaledVector(near.way, Math.max(0, gap) / 140).sub(one.at).normalize(); one.way.lerp(a.multiplyScalar(one.row.quick), ease(2.6, dt)); } one.at.addScaledVector(one.way, dt);
    one.turn.premultiply(c4.setFromAxisAngle(one.spin, dt * (near ? 3.4 : 0.6))); if ((near && gap < 4.5) || one.left <= 0) { blast(ars, field, one.at, one.row, "mined"); return true; } return false;
  },
  spark: (ars, one, field, dt) => {
    const hit = along(field, one, dt, 3.4); if (!hit) { if (one.left <= 0) tell(ars, "fizzled", { at: one.at.clone(), his: true }); return one.left <= 0; }
    // From the one it hits to the next nearest, and on from there.
    const { row } = one, had = new Set(), points = [one.at.clone()]; let it = hit;
    for (let n = 0; it && n <= row.leaps; n += 1) { had.add(it.id); const { big } = field.size(it), at = it.at.clone(), much = n ? 0.7 : 1; points.push(at); field.bare(it, row.shields * much, at); field.stall(it, row.stalls * (big ? 0.5 : 1) * much); field.harm(it, row.harm, at, "spark"); let next = null, gap = row.leap; for (const other of field.foes()) { const far = other.at.distanceTo(at); if (!had.has(other.id) && far < gap) { gap = far; next = other; } } it = next; }
    tell(ars, "leapt", { at: one.at.clone(), points, his: true }); return true;
  },
  torpedo: (ars, one, field, dt) => {
    const { row } = one, goal = one.goal && field.foes().find(({ id }) => id === one.goal), quick = one.way.length(), live = one.age > row.arms; head.copy(one.head); if (goal && live) { a.copy(goal.at).addScaledVector(goal.way, ((field.pace ?? 1) * goal.at.distanceTo(one.at)) / row.quick).sub(one.at).normalize(); head.lerp(a, ease(0.9, dt)).normalize(); one.head.copy(head); }
    // (It drops clear of the ship first, and only then lights its engine.)
    one.burn = one.age > 0.35 ? 1 : 0; if (one.burn) one.way.lerp(c.copy(head).multiplyScalar(Math.min(row.quick, quick + 160 * dt + 4)), ease(3.5, dt)); one.live = live; const hit = along(field, one, dt, 1.4);
    if (hit && !live) { tell(ars, "dud", { at: one.at.clone(), his: true }); field.harm(hit, row.harm * 0.05, one.at, "slug"); return true; } if (!hit && one.left > 0) return false; blast(ars, field, one.at, row, "wrecked"); return true;
  },
  // (It opens where he pointed, or sooner beside a ship.)
  seed: (ars, one, field, dt) => { const hit = along(field, one, dt, 6), near = hit || field.foes().some((it) => gapTo(field, it, one.at) < 14); if (!near && one.left > 0) return false; const back = head.copy(one.way).normalize(); one.at.addScaledVector(back, hit ? -16 : 0); thing(ars, { kind: "hole", at: one.at.clone(), way: V(), row: one.row, left: one.row.holds, axis: V(back.z, 1.6, -back.x).normalize() }, field.ship.way); tell(ars, "opened", { at: one.at.clone(), his: true }); return true; },
  hole: (ars, one, field, dt) => {
    const { row } = one, strong = Math.min(1, one.age * 3);
    for (const it of field.foes()) { const to = a.copy(one.at).sub(it.at), far = to.length(); if (far > row.pull || far < 1e-3) continue; const { big } = field.size(it), near = 1 - far / row.pull; to.divideScalar(far); if (big) { field.pull(it, to.multiplyScalar(6 * near * strong * dt)); continue; } field.stall(it, 0.25); const round = b.copy(one.axis).cross(to); field.pull(it, to.multiplyScalar((far < 9 ? -0.2 : 34 + 70 * near) * strong * dt).addScaledVector(round, 46 * near * strong * dt)); }
    if (one.left > 0) return false; blast(ars, field, one.at, row, "closed"); return true;
  },
};
const c4 = new THREE.Quaternion();
// One moment along its way: what it meets first, or null. It is moved to there.
const along = (field, one, dt, grow) => {
  const long = one.way.length() * dt; if (long < 1e-6) return null; c.copy(one.way).normalize(); let end = long, hit = null;
  for (const it of field.foes()) { const { r, long: half } = field.size(it), reach = Math.max(r, half) + grow + long; if (it.at.distanceToSquared(one.at) > reach * reach) continue; const t = field.meets(one.at, c, it, grow); if (t !== null && t <= end) { end = t; hit = it; } }
  one.at.addScaledVector(c, end); if (!hit && field.low(one.at)) one.left = 0; return hit;
};

/** A moment of it. `input`: { held (the key of the second weapon is down) }. */
export const stepArsenal = (ars, input, field, dt) => {
  const row = chosen(ars), flying = [...ars.things]; for (const one of ars.rows) one.cool = Math.max(0, one.cool - dt);
  if (row) {
    const { held } = input, let_ = ars.held && !held, waits = row.key === "rail" || row.key === "swarm"; ars.held = Boolean(held); if (held) hold(ars, row, field, dt);
    if ((waits ? let_ : held) && row.cool <= 0 && FIRES[row.key](ars, row, field)) row.cool = row.every; if (!held) { ars.charge = 0; ars.marks = []; }
  }
  while (ars.waits.length && ars.waits[0].at <= field.now) { const { row: its, goal, n } = ars.waits.shift(), { ship } = field, from = field.muzzle(n), t = n * 2.4 + 0.6, out = V(Math.cos(t) * 0.5, Math.abs(Math.sin(t)) * 0.4 + 0.12, -1).applyQuaternion(ship.turn).normalize(); thing(ars, { kind: "missile", at: from.clone(), way: ship.way.clone().addScaledVector(out, 62), row: sentOff(field, its), goal, left: its.lives, sway: n * 1.7 }, ship.way); tell(ars, "swarm", { at: from, way: out, his: true }); }
  // (What left its gun just now flies from the next step on: the ship has already moved in this one.)
  for (const one of flying) { one.age += dt; one.left -= dt; if (FLY[one.kind](ars, one, field, dt)) one.gone = true; }
  if (ars.things.some((one) => one.gone)) ars.things = ars.things.filter((one) => !one.gone);
  return ars;
};
/** The trigger of them, for a screen whose pictures may come further apart than a quick press lasts: `held` is what the picture is told, whose `second` stays on till one has seen it (`seen`, after each). */
export const createTrigger = () => { let fresh = false, over = false; return { down: (held) => { held.second = true; fresh = true; over = false; }, up: (held) => { if (fresh) over = true; else held.second = false; }, seen: (held) => { fresh = false; if (over) { over = false; held.second = false; } } }; };
