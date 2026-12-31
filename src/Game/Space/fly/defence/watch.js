/*! Open Historia — how the Liss watch over their ring while he flies there © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Sums only: who is called, which cannons open, where the patrol flies and whether it has him. What it costs him is age/defences.js, its picture drawn.js, and the words Flight.jsx has.
//
//   0  nothing: whoever nobody wants comes and goes as he likes
//   1  called ("wanted", "shot" or "war"): the two cannons nearest to him open, and so many seconds run. He pays, puts his weapons away or leaves, and it is over
//   2  the patrol is out for him. Near him its light slows his ship. Held in it so long he is brought in; far enough from the ring and from all of them he has got away
//   3  he has hit something of theirs, or the seconds of a war are over: the cannons open, and the battle begins
//
// Afterwards they leave him alone till he has been away from the ring once, unless he shoots again.
import { byRing, nearestTo, theirsAt } from "./theirs.js";

// How long one sees what is coming before the battle begins; how far behind and beside him the patrol keeps; how soon it turns and gathers speed; how near the ring and the ground it comes.
const SHOWS = 2.6, BESIDE = [[0, 9, 34], [26, 4, 22], [-26, 4, 22]], TURNS = 1.6, CLEAR = 42, LOW = 70, OPENED = 2, LATE = 60;
const add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], less = (a, b) => add(a, b, -1), long = (a) => Math.hypot(...a), unit = (a) => { const l = long(a) || 1; return a.map((v) => v / l); }, dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];

/** `r`: half the world's width; `rules`: age/defences.js watchRules. */
export const createWatch = ({ r, rules }) => {
  const its = theirsAt(r); let at = null, step = 0, why = "", left = 0, shows = 0, calm = false, held = 0, light = 0, since = 0, seen = false, opens = [], ships = []; const open = new Map();
  const over = (still = true) => { step = 0; opens = []; ships = []; held = 0; light = 0; calm = still; }, whole = () => its.cannons.filter(({ n }) => !at?.broken.cannon.includes(n));
  const begins = (reason, him) => { step = 1; why = reason; left = rules.answers; opens = nearestTo(whole(), him).slice(0, OPENED).map(({ n }) => n); };
  const fights = (him) => { step = 3; shows = SHOWS; ships = []; light = 0; opens = nearestTo(whole(), him).slice(0, rules.cannons).map(({ n }) => n); };
  const comesOut = (him) => { step = 2; held = 0; since = 0; seen = false; const [gate] = nearestTo(its.gates, him), up = unit(gate.at); ships = Array.from({ length: rules.patrol }, (_, n) => ({ at: add(add(gate.at, gate.along, (n - (rules.patrol - 1) / 2) * 24), up, 60), way: up.map((v) => v * 20), ahead: up })); };
  const chase = (dt, him, way, front) => {
    const up = unit(him), side = unit(cross(front, up)); let near = Infinity;
    ships.forEach((one, n) => {
      const [x, y, z] = BESIDE[n % 3], row = Math.floor(n / 3), goal = add(add(add(him, side, x * (1 + row * 0.7)), up, y + row * 8), front, -z - row * 14), to = less(goal, one.at), far = long(to), v = Math.min(rules.fast, long(way) + far * 0.9), want = unit(to).map((c) => c * v);
      // (Round the ring and over the ground, not through them.)
      const off = byRing(one.at, r); if (off.off < CLEAR) { const away = unit(less(one.at, nearRing(one.at))); for (let k = 0; k < 3; k += 1) want[k] += away[k] * rules.fast * (1 - off.off / CLEAR) * 1.4; } const high = long(one.at) - r; if (high < LOW) { const out = unit(one.at); for (let k = 0; k < 3; k += 1) want[k] += out[k] * rules.fast * (1 - high / LOW); }
      const much = 1 - Math.exp(-TURNS * dt * 2); one.way = one.way.map((v_, k) => v_ + (want[k] - v_) * much); one.at = add(one.at, one.way, dt); const heads = far < 30 ? front : unit(one.way), turns = 1 - Math.exp(-TURNS * dt * 2); one.ahead = unit(one.ahead.map((v_, k) => v_ + (heads[k] - v_) * turns)); near = Math.min(near, long(less(one.at, him)));
    });
    return near;
  };
  // The nearest place on the middle line of the ring.
  const nearRing = (p) => { const [one] = its.gates, axis = unit(cross(one.at, one.along)), flat = add(p, axis, -dot(p, axis)); return unit(flat).map((v) => v * long(one.at)); };
  return {
    its, rules,
    get step() { return step; }, /** Why they called him, also once it is over. */ get why() { return why; }, get left() { return Math.max(0, left); }, get held() { return held; }, /** How much of his speed their light takes, 0 to 1. */ get slows() { return light * rules.slows; }, get ships() { return ships; },
    /** What they have against him now (age/defences.js defenceAt), or null where they don't guard this world. */
    now(next) { at = next; if (!at) over(false); else if (step === 3 && shows <= 0) over(); else if ((step === 1 || step === 2) && why !== "shot" && !at.price) over(false); },
    /** He pays, or puts his weapons away. */
    settle: () => { if (step === 1 || step === 2) over(false); },
    /** A battle with them has been. */
    rest: () => over(),
    /** Time goes on. `him`: { at, way, front } from the middle of the world; `shot`: he has fired; `hit`: something of theirs was hit. Gives what has happened: "called", "left", "patrol", "held", "away", "attack" (it begins), "fight" (now). */
    turn(dt, { at: him, way, front }, { shot = false, hit = false } = {}) {
      const said = []; for (const n of new Set([...open.keys(), ...opens])) { const was = open.get(n) || 0, now = Math.max(0, Math.min(1, was + (opens.includes(n) ? dt : -dt) / rules.opens)); if (now > 0) open.set(n, now); else open.delete(n); }
      if (!at) return said; const { off } = byRing(him, r), near = off < rules.near; if (!near) calm = false;
      if (hit && step < 3) { fights(him); said.push("attack"); return said; }
      if (step === 0 && near) { if (at.war ? !calm && !at.open : at.price > 0 && !calm) begins(at.war ? "war" : "wanted", him); else if (shot) begins("shot", him); if (step) said.push("called"); }
      else if (step === 1) {
        left -= dt; if (!near) { over(false); said.push("left"); } else if (left <= 0) { if (why === "war") { fights(him); said.push("attack"); } else if (rules.patrol > 0) { comesOut(him); said.push("patrol"); } else over(); }
      } else if (step === 2) {
        since += dt; const to = chase(dt, him, way, front), lit = to < rules.beam; light = Math.max(0, Math.min(1, light + (lit ? dt : -dt) * 1.5)); held = lit ? held + dt : Math.max(0, held - dt * 0.5); if (to < rules.sight) seen = true;
        if (held >= rules.holds) said.push("held"); else if (off > rules.sight && to > rules.sight && (seen || since > LATE)) said.push("away"); if (said.length) over();
      } else if (step === 3 && shows > 0) { shows -= dt; if (shows <= 0) { said.push("fight"); } }
      return said;
    },
    /** What of it is to be seen: { cannons: [{ n, at, up, open }], ships: [{ at, ahead, light: how strongly it shines on him }] }. */
    seen: () => ({ cannons: [...open].map(([n, much]) => ({ ...its.cannons[n], open: much })), ships: ships.map(({ at: p, ahead }) => ({ at: p, ahead })), light }),
  };
};
