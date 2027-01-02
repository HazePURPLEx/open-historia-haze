/*! Open Historia — the people in a city he walks through: standing, strolling, running for the passages, gasping, going down © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// What they do and where a shot meets them; how they look and move is people.js and gait.js. Pure: metres and seconds, `turn` 0 looks north (walk/walker.js).
import { DOME } from "../walk/plan.js";
import { strideOf } from "./gait.js";

export const FOLK = Object.freeze({ health: 100, stroll: 1.25, run: 4.7, hears: 90, calms: 22 });
// From how far off somebody who strolls begins to go round another, how far to the side they pass, and how near they come at the most.
const MEETS = 3.4, PASSES = 1.05, ROOM = 0.8;
const CELL = 1, HALF = Math.ceil(DOME) + 2, SIDE = HALF * 2 + 1, FAR = 65535, angle = (a) => Math.atan2(Math.sin(a), Math.cos(a));

/** The ground under one dome in squares, and the way over it: `field(x, z)` gives how far every square is from there, on foot. `free(x, z)`: whether somebody can stand there. */
export const createWays = (dome, free) => {
  const open = new Uint8Array(SIDE * SIDE), at = (x, z) => { const i = Math.round((x - dome.x) / CELL) + HALF, j = Math.round((z - dome.z) / CELL) + HALF; return i < 0 || j < 0 || i >= SIDE || j >= SIDE ? -1 : j * SIDE + i; }, spots = [];
  for (let j = 0; j < SIDE; j += 1) for (let i = 0; i < SIDE; i += 1) { const x = dome.x + (i - HALF) * CELL, z = dome.z + (j - HALF) * CELL; if (Math.hypot(x - dome.x, z - dome.z) < DOME - 1.4 && free(x, z)) { open[j * SIDE + i] = 1; spots.push([x, z]); } }
  const field = (x, z) => {
    const far = new Uint16Array(SIDE * SIDE).fill(FAR); let start = at(x, z); if (start < 0 || !open[start]) { let best = Infinity; for (const [sx, sz] of spots) { const d = Math.hypot(sx - x, sz - z); if (d < best) { best = d; start = at(sx, sz); } } } if (start < 0) return far; far[start] = 0; const row = [start];
    for (let n = 0; n < row.length; n += 1) { const c = row[n], i = c % SIDE; for (const [d, go] of [[c - 1, i > 0], [c + 1, i < SIDE - 1], [c - SIDE, c >= SIDE], [c + SIDE, c < SIDE * (SIDE - 1)]]) if (go && open[d] && far[d] === FAR) { far[d] = far[c] + 1; row.push(d); } } return far;
  };
  // (Houses are walls with nothing in them: only the largest piece of open ground is where people are.)
  { let left = [...spots], most = []; while (left.length) { const far = field(...left[0]), here = left.filter(([x, z]) => far[at(x, z)] !== FAR); if (here.length > most.length) most = here; const rest = left.filter(([x, z]) => far[at(x, z)] === FAR); if (rest.length <= most.length) break; left = rest; } open.fill(0); for (const [x, z] of most) open[at(x, z)] = 1; spots.splice(0, spots.length, ...most); }
  return { spots, field, /** Which way to go from there, as [x, z], or null when it is reached or can't be. */
    down(far, x, z) { const c = at(x, z); if (c < 0) return null; const own = far[c]; let gx = 0, gz = 0, best = own === FAR ? FAR - 1 : own; for (let r = 1; r <= 2; r += 1) for (let j = -r; j <= r; j += 1) for (let i = -r; i <= r; i += 1) { const d = at(x + i * CELL, z + j * CELL); if (d >= 0 && far[d] < best && (r === 1 || open[at(x + (i / 2) * CELL, z + (j / 2) * CELL)])) { best = far[d]; gx = i; gz = j; } } return gx || gz ? [gx, gz] : null; }, reached: (far, x, z) => { const c = at(x, z); return c >= 0 && far[c] <= 1; } };
};
export const createOne = ({ id, x, z, turn = 0, luck = 0.5, stays = false }) => ({ id, x, z, turn, luck, /** They have a place there, and leave it only when they are afraid. */ stays, /** Whom they talk to: { x, z }. */ talks: null, health: FOLK.health, dead: 0, way: 1, speed: 0, step: luck, seconds: luck * 40, gasps: 0, waits: 1 + luck * 5, afraid: 0, field: null, out: null, safe: false });
// Who strolls goes round others who are in the way, on the side with more room (`others`: [{ x, z }]), and slowly where they are close. Gives the way to go and how much of the pace is left.
const roundThem = (one, want, others) => {
  const l = Math.hypot(...want) || 1, ux = want[0] / l, uz = want[1] / l; let gx = ux, gz = uz, pace = 1;
  for (const { x, z } of others) { const dx = x - one.x, dz = z - one.z, far = Math.hypot(dx, dz), ahead = dx * ux + dz * uz; if (far > MEETS || far < 1e-6 || ahead <= 0) continue; const off = dz * ux - dx * uz; if (Math.abs(off) > PASSES) continue; const more = (1 - Math.abs(off) / PASSES) * (1 - far / MEETS) * 3, side = off > 0.02 ? -1 : 1; gx -= uz * side * more; gz += ux * side * more; if (far < 1.3) pace = Math.min(pace, 0.45); }
  return [[gx, gz], pace];
};
/** Where one step gets somebody: a wall in the way they go along, feeling to both sides for a way that is free. (`clear` gives the nearest free place, and close to a wall that can lie half a metre off: they would hop there. Whoever stands where nobody can stand walks there.) */
export const along = (from, dx, dz, clear) => {
  const long = Math.hypot(dx, dz), near = (to, x, z) => Math.hypot(to.x - x, to.z - z) <= long * 0.5 + 0.02, straight = clear(from.x + dx, from.z + dz); if (near(straight, from.x + dx, from.z + dz)) return straight; const here = clear(from.x, from.z), off = Math.hypot(here.x - from.x, here.z - from.z); if (off > 1e-6) { const k = Math.min(1, Math.max(long, 0.03) / off); return { x: from.x + (here.x - from.x) * k, z: from.z + (here.z - from.z) * k }; }
  for (const by of [0.5, -0.5, 1, -1, 1.5, -1.5]) { const c = Math.cos(by), s = Math.sin(by), x = from.x + (dx * c - dz * s) * c, z = from.z + (dx * s + dz * c) * c, to = clear(x, z); if (near(to, x, z)) return to; } return from;
};
/** One moment. `ways`: createWays; `air`: leak.js; `exits`: [{ way, field, x, z }] the passages of their dome; `threat`: { x, z } who shoots, `clear`: walls, `others`: whoever they go round, himself among them. */
export const stepOne = (one, dt, { ways, air, exits, dome, threat, clear, others = [] }) => {
  one.seconds += dt; if (one.health <= 0) { one.dead += dt; one.speed = 0; return; }
  const left = air.airAt(one.x, one.z), leaking = air.domes[dome].open.length > 0, breath = left < 0.55 ? (0.55 - left) / 0.35 : 0; one.gasps = Math.min(1, Math.max(0, breath)); one.health -= air.chokes(one.x, one.z, dt); if (one.health <= 0) { fall(one, 1); one.choked = true; return; }
  one.afraid = Math.max(0, one.afraid - dt); if (leaking && !one.safe) one.afraid = 5; let want = null, wish = 0; const running = FOLK.run * (0.88 + one.luck * 0.24) * (1 - one.gasps * 0.75);
  if (one.out) { // through the passage, and some way into the next dome
    const { way } = one.out, side = one.out.side, l = (one.x - way.x) * Math.cos(way.turn) * side + (one.z - way.z) * Math.sin(way.turn) * side; if (way.shut && l < 0.5) one.out = null; else if (l > 15) { one.out = null; one.safe = true; one.afraid = 0; } else { const to = Math.max(l + 3, -6); want = [way.x + Math.cos(way.turn) * side * to - one.x, way.z + Math.sin(way.turn) * side * to - one.z]; wish = running; }
  } else if (!one.safe) {
    const doors = exits.filter(({ way }) => !way.shut);
    if (one.afraid > 0 && doors.length) { if (!doors.includes(one.goal)) { const cost = (door) => Math.hypot(door.x - one.x, door.z - one.z) - (threat ? 0.8 * Math.min(40, Math.hypot(door.x - threat.x, door.z - threat.z)) : 0); one.goal = doors.reduce((a, b) => (cost(b) < cost(a) ? b : a)); } want = ways.down(one.goal.field, one.x, one.z); wish = running; if (Math.hypot(one.goal.x - one.x, one.goal.z - one.z) < 3.5) { one.out = one.goal; want = null; } }
    else if (one.afraid > 0) { if (!one.field || ways.reached(one.field, one.x, one.z)) one.field = away(ways, threat, one); want = ways.down(one.field, one.x, one.z); wish = running; }
    else if (one.talks) { want = null; const to = angle(Math.atan2(one.talks.x - one.x, one.z - one.talks.z) - one.turn); one.turn += to * (1 - Math.exp(-dt * 5)); } else if (one.stays) { if (one.waits !== -1) { one.waits = -1; one.faces = one.turn; } one.turn += angle(one.faces - one.turn) * (1 - Math.exp(-dt * 2)); }
    else if (one.waits > 0) { one.waits -= dt; one.goal = null; } else { if (!one.field) { const near = ways.spots.filter(([x, z]) => { const d = Math.hypot(x - one.x, z - one.z); return d > 8 && d < 32; }), to = near[Math.floor(Math.random() * near.length)] || [one.x, one.z]; one.field = ways.field(...to); } want = ways.down(one.field, one.x, one.z); wish = FOLK.stroll * (0.85 + one.luck * 0.3); if (!want || ways.reached(one.field, one.x, one.z)) { one.field = null; one.waits = 3 + Math.random() * 8; want = null; } }
  }
  if (want && wish < 2 && others.length) { const [way, pace] = roundThem(one, want, others); want = way; wish *= pace; }
  if (want) { const to = angle(Math.atan2(want[0], -want[1]) - one.turn), most = (wish > 2 ? 6 : 2.6) * dt; one.turn += Math.max(-most, Math.min(most, to * Math.min(1, dt * 8))); wish *= 1 - 0.7 * Math.min(1, Math.abs(to) / 1.6); } else wish = 0;
  one.speed += (wish - one.speed) * (1 - Math.exp(-dt * 5)); if (one.speed < 0.02) one.speed = 0; const drag = air.pull(one.x, one.z), from = { x: one.x, z: one.z }; let to = along(from, (Math.sin(one.turn) * one.speed + drag[0] * 0.5) * dt, (-Math.cos(one.turn) * one.speed + drag[1] * 0.5) * dt, clear); if (one.speed > 0 && one.speed < 2) for (const { x, z } of others) { const dx = to.x - x, dz = to.z - z, far = Math.hypot(dx, dz); if (far < ROOM && far > 1e-4) { const by = clear(x + (dx / far) * ROOM, z + (dz / far) * ROOM); if (Math.hypot(by.x - to.x, by.z - to.z) < 0.12) to = by; } } to = air.stopped(from, to.x, to.z); one.x = to.x; one.z = to.z; one.step += (one.speed * dt) / strideOf(one.speed);
};
const away = (ways, threat, one) => { let best = ways.spots[0], far = -1; for (let n = 0; n < 24; n += 1) { const s = ways.spots[Math.floor(Math.random() * ways.spots.length)], d = threat ? Math.hypot(s[0] - threat.x, s[1] - threat.z) - 0.3 * Math.hypot(s[0] - one.x, s[1] - one.z) : Math.random(); if (d > far) { far = d; best = s; } } return ways.field(...best); };
/** They hear a shot. */
export const hears = (one, from, within = FOLK.hears) => { if (one.health > 0 && !one.safe && !one.steady && Math.hypot(one.x - from.x, one.z - from.z) < within) one.afraid = FOLK.calms; };
const fall = (one, way) => { one.health = 0; one.dead = 1e-4; one.way = way; };
/** Hurt by so much, by a shot that flies along `push` ([x, z]). Gives whether that was the end of them. */
export const hurtOne = (one, by, push = [0, 0]) => { if (one.health <= 0) return false; one.health -= by; one.afraid = one.steady ? 0 : FOLK.calms; if (one.health > 0) return false; const along = push[0] * Math.sin(one.turn) - push[1] * Math.cos(one.turn); fall(one, along >= 0 ? 1 : -1); return true; };
