/*! Open Historia — made worlds, boarding: what those who fight aboard do © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Pure: who sees whom, who goes where, who shoots at whom and whether it hits. Sides are numbers, never "ours" and "theirs"; `him` is the one who plays, whose place comes from outside.
// Everybody fights alike, whichever side they are on: they go behind something, come up, aim, shoot a few times and are down again. What differs is the `task`:
//   holds   keeps the room they are in, until somebody is seen or heard there          storms   goes through the ship to `goal`, room by room          follows   stays with `him` and fights whoever he meets
import { COVERS, open, roomAt, way } from "./plan.js";

/** All numbers of it. `harm`: each hit, of the 100 he has; `mends`: he is whole again by so much a second, once nobody has hit him for so long; `gives`: a side gives up once whoever leads it and everybody in the leader's room is down. */
export const RULES = Object.freeze({
  health: { him: 100, hand: 100, lead: 220 }, mends: { after: 5, each: 14 }, arms: Object.freeze({
    rifle: Object.freeze({ harm: 6, many: 1, shots: 4, every: 0.12, rests: [0.7, 1.5] }), pistol: Object.freeze({ harm: 9, many: 1, shots: 2, every: 0.34, rests: [0.6, 1.3] }), shotgun: Object.freeze({ harm: 4, many: 7, shots: 1, every: 0.9, rests: [0.9, 1.7] }),
  }),
  /** How far off a shot goes at the one it is meant for, in metres: so much, and so much more for each metre between them; `runs`: times that, at somebody who runs; `first`: times that, the first time somebody shoots at all. */ misses: { least: 0.17, each: 0.03, runs: 1.7, first: 2 }, wide: 0.27,
  aims: [0.5, 0.9], hides: [0.7, 1.7], pace: { runs: 3.6, goes: 1.5 }, sees: 34, hears: 15, gives: true, guards: 2.6,
});
const EYE = 1.55, LOW = 0.95, between = ([a, b], dice) => a + (b - a) * dice(), off = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
const bell = (dice) => (dice() + dice() + dice() + dice() - 2) * 1.73;

/** `rows`: [{ id, side, x, z, turn, arm, task, lead, goal }]; `him`: { side } or null; `first(from, to)`: how much of that way is free, 0 to 1; `tell(what, more)`: "shot" ({ one, from, to, hit }), "hurt" (him, by), "down" ({ one }), "beaten", "gives" ({ side }). */
export const createWits = ({ rows, him = null, dice = Math.random, rules = RULES, tell = () => {}, first = null }) => {
  const me = him ? { id: "him", him: true, side: him.side, x: 0, z: 0, y: 0, v: 0, health: rules.health.him, unhurt: 99, state: "stands" } : null, all = rows.map((row, n) => ({ ...row, n, y: 0, v: 0, tall: 1, turn: row.turn || 0, health: row.health ?? (row.lead ? rules.health.lead : rules.health.hand), most: row.health ?? (row.lead ? rules.health.lead : rules.health.hand), state: "stands", does: "waits", home: roomAt(row.x, row.z), until: dice() * 0.5, path: null, spot: null, fires: 0, rest: 0, fresh: true, low: false, aims: false, asks: dice() * 0.3, seen: null, warned: row.task !== "holds" }));
  const known = new Map(), gone = new Set(); let seconds = 0, over = "";
  const fights = (one) => one.state === "stands" && !gone.has(one.side), body = (one) => (one.him ? 1.7 : one.low ? LOW : 1.72), foes = (one) => [...(me && me.side !== one.side && me.state === "stands" ? [me] : []), ...all.filter((other) => other.side !== one.side && fights(other))];
  const clear = (ax, ay, az, bx, by, bz) => open(ax, ay, az, bx, by, bz), sees = (one, to, high = EYE) => off(one, to) < rules.sees && clear(one.x, one.y + high, one.z, to.x, to.y + body(to) - 0.25, to.z);
  /** Goes on along a path; whether they are there. */
  const walks = (one, dt, pace) => { let left = pace * dt; one.v = pace; while (left > 0 && one.path?.length) { const [x, z] = one.path[0], l = Math.hypot(x - one.x, z - one.z); if (l <= left) { one.x = x; one.z = z; left -= l; one.path.shift(); continue; } const k = left / l; faces(one, Math.atan2(x - one.x, -(z - one.z)), dt, 9); one.x += (x - one.x) * k; one.z += (z - one.z) * k; left = 0; } if (!one.path?.length) { one.v = 0; return true; } return false; };
  const faces = (one, to, dt, rate = 7) => { const by = Math.atan2(Math.sin(to - one.turn), Math.cos(to - one.turn)), most = rate * dt; one.turn += Math.max(-most, Math.min(most, by)); return Math.abs(by) < 0.16; }, looks = (one, at, dt) => faces(one, Math.atan2(at.x - one.x, -(at.z - one.z)), dt);
  /** Whether a place hides them from somebody while they are down, and lets them shoot once they are up. */
  const good = (spot, to) => !clear(to.x, to.y + EYE, to.z, spot.x, LOW - 0.3, spot.z) && clear(spot.x, EYE, spot.z, to.x, to.y + body(to) - 0.25, to.z), taken = (one, spot) => all.some((other) => other !== one && other.state === "stands" && Math.hypot((other.spot || other).x - spot.x, (other.spot || other).z - spot.z) < 1.1);
  const cover = (one, to) => {
    let best = null, least = 1e9; const near = one.task === "follows" && me ? me : one, reach = one.task === "follows" ? 9 : one.task === "storms" ? 12 : 10; for (const spot of COVERS) { const d = Math.hypot(spot.x - near.x, spot.z - near.z), far = Math.hypot(spot.x - to.x, spot.z - to.z); if (d > reach || far < 2.5 || (one.task === "holds" && spot.room !== one.home)) continue; const own = Math.hypot(spot.x - one.x, spot.z - one.z), cost = own + Math.abs(far - (one.arm === "shotgun" ? 5 : 9)) * 0.5 + (one.spot && Math.hypot(spot.x - one.spot.x, spot.z - one.spot.z) < 0.6 ? 2.5 : 0) + dice() * 2.5; if (cost >= least || taken(one, spot) || !good(spot, to)) continue; best = spot; least = cost; } return best;
  };
  const goes = (one, x, z) => { one.path = way(one.x, one.z, x, z); return Boolean(one.path); }, hides = (one, longer = 1) => { one.does = "hides"; one.low = true; one.aims = false; one.v = 0; one.until = seconds + between(rules.hides, dice) * longer; };
  const falls = (one, by) => { one.health = 0; one.state = "down"; one.aims = false; one.path = null; one.v = 0; tell("down", { one, by }); const mates = all.filter((other) => other.side === one.side), lead = mates.find((other) => other.lead); if (!gone.has(one.side) && ((rules.gives && lead && lead.state === "down" && !mates.some((other) => other.state === "stands" && other.home === lead.home)) || mates.every((other) => other.state === "down")) && (!me || me.side !== one.side)) { gone.add(one.side); for (const other of mates) if (other.state === "stands") { other.state = "yields"; other.path = null; other.v = 0; other.low = other.aims = false; } tell("gives", { side: one.side }); } };
  const api = {
    all, me, rules, get seconds() { return seconds; }, /** Sides that have given up. */ gone, get over() { return over; },
    /** Somebody is hit for so much, by whoever did it. Whether that was the end of them. */
    hurt(one, harm, by = null) { if (one.state !== "stands" || over === "beaten") return false; one.health -= harm; if (one.him) { one.unhurt = 0; tell("hurt", { by, harm }); if (one.health <= 0) { one.health = 0; one.state = "down"; over = "beaten"; tell("beaten", { by }); } return one.health <= 0; } one.warned = true; if (by) known.set(one.side, { at: { x: by.x, z: by.z }, when: seconds }); if (one.health <= 0) { falls(one, by); return true; } if (one.does !== "goes") hides(one, 0.8); return false; },
    /** He has shot, or something burst: whoever is near hears it. */
    hears(at, side) { for (const one of all) if (one.side !== side && fights(one) && off(one, at) < rules.hears) one.warned = true; },
    /** He stands there now: { x, y, z, v }. */
    step(dt, now = null) {
      seconds += dt; if (me && now) Object.assign(me, now); if (me && me.state === "stands") { me.unhurt += dt; if (me.unhurt > rules.mends.after) me.health = Math.min(rules.health.him, me.health + rules.mends.each * dt); } if (over) return;
      for (const one of all) if (fights(one)) thinks(one, dt);
    },
  };
  const shoots = (one, to) => {
    const arm = rules.arms[one.arm], { least, each, runs, first: begins } = rules.misses, far = off(one, to) || 1, wild = (least + each * far) * (to.v > 3 ? runs : 1) * (one.fresh ? begins : 1), from = [one.x, one.y + 1.42, one.z], ux = (to.x - one.x) / far, uz = (to.z - one.z) / far;
    for (let n = 0; n < arm.many; n += 1) {
      const a = bell(dice) * wild * (arm.many > 1 ? 1.5 : 1), b = bell(dice) * wild * (arm.many > 1 ? 1.2 : 0.7), high = to.y + body(to) * 0.66, at = [to.x - uz * a, high + b, to.z + ux * a], k = first ? first(from, at) : clear(...from, ...at) ? 1 : 0.5, hit = k >= 0.999 && Math.abs(a) < rules.wide && at[1] > to.y + 0.05 && at[1] < to.y + body(to) + 0.06;
      // (Past whoever it was meant for it flies on, to the next wall.)
      const long = hit ? 1 : k >= 0.999 ? 1 + 24 / far : k, end = from.map((v, c) => v + (at[c] - v) * long); tell("shot", { one, n, from, to: end, hit, at: to, on: !hit && k >= 0.999 }); if (hit) api.hurt(to, arm.harm, one);
    }
    one.fresh = false;
  };
  const thinks = (one, dt) => {
    one.asks -= dt; if (one.asks <= 0) {
      // (Whom they see: looked for a few times a second, not with every picture.)
      one.asks = 0.18 + dice() * 0.1; const list = foes(one), room = roomAt(one.x, one.z), near = list.filter((to) => sees(one, to) || (one.does === "hides" && one.spot && off(one, to) < rules.sees && clear(one.x, EYE, one.z, to.x, to.y + body(to) - 0.25, to.z))).sort((a, b) => off(one, a) - off(one, b)); one.seen = near[0] || null;
      if (one.seen) { one.warned = true; known.set(one.side, { at: { x: one.seen.x, z: one.seen.z, y: one.seen.y }, when: seconds }); for (const mate of all) if (mate.side === one.side && roomAt(mate.x, mate.z) === room) mate.warned = true; } else if (!one.warned && list.some((to) => roomAt(to.x, to.z) === room)) one.warned = true;
    }
    const to = one.seen && one.seen.state === "stands" ? one.seen : null, last = known.get(one.side), fresh = last && seconds - last.when < 9 ? last.at : null;
    if (one.does === "goes") { const runs = one.warned && (Boolean(to) || Boolean(fresh) || one.task === "storms"); if (walks(one, dt, runs ? rules.pace.runs : rules.pace.goes)) { if (one.spot) hides(one, 0.5); else { one.does = "waits"; one.until = seconds + 0.2; } } else if (to && !one.spot && off(one, to) < 16) { one.path = null; one.does = "waits"; one.until = 0; } return; }
    if (one.does === "hides") { one.v = 0; if (to || fresh) looks(one, to || fresh, dt); if (seconds < one.until) return; one.low = false; one.does = "aims"; one.aims = true; one.until = seconds + between(rules.aims, dice) * (one.fresh ? 1.6 : 1); return; }
    if (one.does === "aims") {
      one.aims = true; if (to) { const on = looks(one, to, dt); if (seconds < one.until || !on) return; const arm = rules.arms[one.arm]; shoots(one, to); one.fires += 1; if (one.fires >= arm.shots) { one.fires = 0; one.rest = between(arm.rests, dice); if (one.spot && good(one.spot, to)) hides(one); else { one.does = "waits"; one.until = seconds + one.rest * 0.4; } } else one.until = seconds + arm.every; return; }
      one.fires = 0; if (fresh) looks(one, fresh, dt); if (seconds > one.until + 1.4) { one.does = "waits"; one.until = seconds + dice() * 0.4; } return;
    }
    // Waits: what next?
    one.v = 0; if (to) looks(one, to, dt); else if (fresh && one.warned) looks(one, fresh, dt); if (seconds < one.until) return; one.until = seconds + 0.35 + dice() * 0.3; if (!one.warned) return;
    if (to) { const spot = cover(one, to); if (spot && goes(one, spot.x, spot.z)) { one.spot = spot; one.does = "goes"; one.low = false; one.aims = false; return; } one.spot = null; one.low = false; one.does = "aims"; one.until = seconds + between(rules.aims, dice) * (one.fresh ? 1.6 : 1); return; }
    one.aims = one.warned && Boolean(fresh); one.low = false; one.spot = null;
    if (one.task === "follows" && me) { if (off(one, me) > rules.guards + one.n * 0.35) { const a = Math.atan2(one.x - me.x, one.z - me.z) + (one.n % 2 ? 0.5 : -0.5), x = me.x + Math.sin(a) * 1.9, z = me.z + Math.cos(a) * 1.9; if (goes(one, x, z)) { one.does = "goes"; one.aims = false; } } return; }
    const wants = one.task === "storms" ? fresh || one.goal : fresh && roomAt(fresh.x, fresh.z) === one.home ? fresh : null; if (wants && Math.hypot((wants.x ?? wants[0]) - one.x, (wants.z ?? wants[1]) - one.z) > 2.2 && goes(one, wants.x ?? wants[0], wants.z ?? wants[1])) { one.does = "goes"; one.aims = false; }
  };
  return api;
};
