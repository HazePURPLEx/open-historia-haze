/*! Open Historia — made worlds, crowds: whoever sits in a city's trains © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Pure. Only the train nearest to him has people in it: the next is hundreds of metres away. They sit where they sit and go along with it; which train it is says who they are and where, so that the
// same ones are there whenever it comes by again. They are drawn with all the others (crowd.js).
import { hash } from "../noise.js";

/** From where on a train has people, and from where on one sees them, faintly and wholly: metres from the middle of their carriage. (Further off it is a simple shape one can't look into: inside/insides.js.) */
const NEAR = 140, SEEN = [30, 26], SWAP = 0.38, wrap = (a) => a - Math.PI * 2 * Math.round(a / (Math.PI * 2));
/** `line`: doings/ride.js createLine's; `tram`: what it was made of; `seats`: { shape of a carriage: [[x, z, turn], …] }, in its own measures; `floor`: how high over the line one's feet are; `people`, `looks`: as mind.js has them. */
/** `sight`: from where on they are seen, faintly and wholly, if not SEEN; `who`: which looks sit there at all; `first`: the number of the first of them, if there are several such lots (a room with guests is a train that stands still). */
export const createRiders = ({ line, tram, seats, floor = 0, people, looks, most = 40, sight = SEEN, first: from_ = 10000, who: of = null }) => {
  const own = people.doing.ride || people.doing.seat, cars = (tram.cars || [[tram.shape, 0]]).map(([shape, ahead, round]) => ({ ahead, turn: round ? Math.PI : 0, seats: seats[shape] || [] })), all_ = cars.flatMap((car, c) => car.seats.map((seat, s) => ({ car: c, seat, key: hash(c, s, 5) }))), fits = looks.map((look, which) => ({ look, which })).filter(({ look }) => people.who(look) > 0 && (!of || of(look)) && !people.once?.[look.name] && look.moves.clips.sits), list = [], p = [0, 0, 0, 0], from = [], [far, whole] = sight; let train = -1;
  for (let n = 0; n < (fits.length ? Math.min(most, all_.length) : 0); n += 1) list.push({ n: from_ + n, which: fits[0].which, look: 0, clips: null, tall: 1, x: 0, y: 0, z: 0, turn: 0, v: 0, rowA: 0, rowB: 0, mix: 0, own: 1, away: true, gone: false, net: undefined, was: 0, part: 1, off: 1e9, state: "does", spot: { sits: true }, name: "", clip: null, clipB: null, phase: 0, phaseB: 0, fade: 1, near: 0, body: null, sees: 0, seesTo: 0, seesHim: 0, smiles: 0, talks: 0, knows: false, next: 0, seat: null });
  const plays = (one, name) => { if (one.name === name || !one.clips[name]) return; one.clipB = one.clip; one.phaseB = one.phase; one.mix = one.clip ? 1 : 0; one.name = name; one.clip = one.clips[name]; one.phase = hash(one.n, name.length, 9); };
  /** Who sits in train `k`, and where: no two of a look while there are enough of them. */
  const fills = (k, now) => { const free = all_.map((it) => ({ ...it, key: hash(it.key * 997, k, 3) })).sort((a, b) => a.key - b.key), who = fits.map((it) => ({ ...it, key: hash(it.which, k, 11) })).sort((a, b) => a.key - b.key); list.forEach((one, n) => { const { look, which } = who[n % who.length]; Object.assign(one, { which, clips: look.moves.clips, tall: look.tall, name: "", clip: null, clipB: null, mix: 0, net: undefined, part: 1, knows: false, seat: free[n], next: now + 15 * hash(n, k, 21) }); plays(one, own.clips[Math.floor(hash(n, k, 23) * own.clips.length)]); }); };
  return {
    list,
    /** `him`: { x, y, z }; `at`: the world's own seconds, by which the trains go; `now`: the crowd's. */
    step(dt, him, at, now) {
      let best = -1, near = NEAR; for (let k = 0; k < line.many; k += 1) { line.at(k, at, p); const [lo, hi] = tram.seen || [0, Infinity], d = Math.hypot(p[0] - him.x, p[2] - him.z); if (p.s > lo - 40 && p.s < hi + 40 && d < near) { best = k; near = d; } }
      if (best < 0) { for (const one of list) { one.away = true; one.own = 1; } train = -1; return; } if (best !== train) { fills(best, now); train = best; }
      // (A carriage that is in the tunnel already isn't drawn: city.js createLanes. Whoever sits in it isn't either, or they would sit in the open over it.)
      const [first, last] = tram.seen || [-Infinity, Infinity]; cars.forEach(({ ahead, turn }, c) => { const it = (from[c] ||= [0, 0, 0, 0]); line.at(best, at, it, ahead); it[3] += turn; it.gone = it.s + ahead < first || it.s + ahead > last; });
      for (const one of list) {
        const [x, y, z, turn] = from[one.seat.car], [a, b, look] = one.seat.seat, c = Math.cos(turn), s = Math.sin(turn), there = from[one.seat.car].gone ? 0 : Math.max(0, Math.min(1, (far - Math.hypot(x - him.x, z - him.z)) / (far - whole))); one.x = x + a * c - b * s; one.y = y + floor; one.z = z + a * s + b * c; one.turn = turn + look; one.away = there <= 0; one.fade = there; one.own = Math.max(1 - there, one.near); one.off = Math.hypot(one.x - him.x, one.z - him.z);
        if (now > one.next) { one.next = now + own.long[0] + (own.long[1] - own.long[0]) * hash(one.n, Math.floor(now), 27); plays(one, own.clips[Math.floor(hash(one.n, Math.floor(now), 29) * own.clips.length)]); }
        if (one.mix > 0) { one.mix = Math.max(0, one.mix - dt / SWAP); one.rowB = one.clipB.from + one.phaseB * one.clipB.many; } one.phase += dt / (one.clip.seconds || 8); one.phase -= Math.floor(one.phase); one.rowA = one.clip.from + one.phase * one.clip.many;
        // (Whoever comes and stands before them is looked at, once.)
        const to = wrap(Math.atan2(him.x - one.x, one.z - him.z) - one.turn); if (one.off > 4) one.knows = false; else if (!one.knows && one.off < 2.4 && Math.abs(to) < 1.2) { one.knows = true; one.seesTo = one.seesHim = now + 2.2; if (hash(one.n, 1, 31) < 0.4) one.smiles = now + 2; } if (one.seesTo > now) one.sees = to; one.look += ((one.seesTo > now ? Math.max(-1.1, Math.min(1.1, one.sees)) : 0) - one.look) * (1 - Math.exp(-dt * 4.5));
      }
    },
  };
};
