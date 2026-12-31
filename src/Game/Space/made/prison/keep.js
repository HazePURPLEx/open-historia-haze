/*! Open Historia — made worlds: who keeps a prison, their rounds, what they see, and how somebody gets past them © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Pure: no picture, no sound, no keys. A prison says where its guards go (doings/<people>/prison.js `keep`), and the numbers are those of the Rules & AI page (runtime/space/age/prison.js prisonRules).
//
//   On the walk he may be, and nobody minds him there. On the way to the lift he may not: a guard who has him before their eyes for a moment calls the others, every door shuts, and they come and take him back to his cell.
//   Whoever runs there is heard close by, and a guard turns to look. Behind a pump or a chest nobody sees him.
//   Every so often a bell rings and those on the way go off: through the great door on to the walk, where he can count them, or up in the lift. For a while nobody is there; then the bell rings again and others come.
//
// `keep`:
//   shut(x, z)   whether no prisoner may be there
//   rounds       [{ way: [[x, z, seconds he stands there, where he looks], …], from: [x, z], to: [x, z], out: [[x, z], …] }]: a guard's round on the way to the lift, where they come from, where they go off, and which way they then walk before his eyes
//   walk         [{ way, from: which of its points they begin at }]: those on the walk
const EYES = 1.62, HALF = 1.05, PACE = 1.35, OFF = 1.75, RUNS = 4.4, TAKES = 1.7, LATEST = 25, LOOKS = 2.6, HELD = 1.7, SLOW = 60, wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a)), clamp = (v) => Math.max(0, Math.min(1, v));

/** `mind`: crowd/mind.js's, whose people are all guards; `rules`: prisonRules, and `times`: how many times as many guards stand there as usual; `open(ax, ay, az, bx, by, bz)`: nothing stands between; `him`: { x, y, z, turn, v }, kept by whoever walks; `tell(what, more)`: "goes" (the bell, they go off), "comes" (the bell, others come), "alarm", "over". */
export const createRounds = ({ mind, keep, rules, open, him, tell = () => {}, dice = Math.random }) => {
  const all = [], pool = mind.list.filter((one) => !one.led); let clock = 0, phase = "stand", rested = 0, turn = 0, alarm = 0, over = 0, told = false, seen = null, many = 0, times = rules.times ?? 1;
  /** Somebody for a round: who looks like `who`, or, if nobody is named, not like one of those named, and like whom the fewest are there already. */ const named = new Set(keep.walk.map(({ who }) => who).filter(Boolean)), there = new Map(), takes = ({ who } = {}) => { const like = (one) => mind.named(one), had = (one) => there.get(like(one)) || 0, fits = pool.filter((one) => (who ? like(one) === who : !named.has(like(one)))).sort((a, b) => had(a) - had(b)), one = fits[0] || pool[0]; if (!one) return null; pool.splice(pool.indexOf(one), 1); there.set(like(one), (there.get(like(one)) || 0) + 1); return one; }, off = (one) => Math.hypot(one.x - him.x, one.z - him.z), ahead = (one) => wrap(Math.atan2(him.x - one.x, -(him.z - one.z)) - one.turn);
  /** How that one goes on a round. (A found model has one walk; the game's own people have several.) */ const walks = (one) => (one.clips.walk ? "walk" : "proud");
  /** Whether that one has him before their eyes. */
  const has = (one) => { const d = off(one); return !one.away && d < rules.sees && Math.abs(ahead(one)) < HALF && open(one.x, one.y + EYES, one.z, him.x, him.y + 1.25, him.z); };
  const puts = (g, x, z, turned = 0) => { Object.assign(g.one, { x, z, y: 0, turn: turned, v: 0, away: false, fade: 0, state: "led", net: undefined, aim: null, stuck: 0 }); }, goes = (g) => { g.one.away = true; g.one.v = 0; g.is = "off"; g.sees = 0; g.has = false; };
  const comes = (g, late) => { g.is = "waits"; g.wait = late; g.k = 0; g.dir = 1; g.sees = 0; g.has = false; };
  /** One step on their round: to the next point, a while there, and at its end back again. */
  const round = (g, dt, does) => {
    const { one, way } = g, [x, z, long = 0, looks = null] = way[g.k]; if (g.stands > 0) { g.stands -= dt; does.holds(one, dt, way.length > 1 ? "rifle" : named.has(mind.named(one)) ? "folds" : "behind"); if (looks !== null) does.faces(one, dt, one.x + Math.sin(looks), one.z - Math.cos(looks), 2.2); if (g.stands <= 0) g.next(); return; }
    const left = does.to(one, dt, x, z, { pace: PACE, move: walks(one), off: true }); g.slow = left < (g.left ?? 1e9) - 0.02 ? 0 : (g.slow || 0) + dt; g.left = left; if (left < 0.45 || g.slow > 3) { g.left = 1e9; g.slow = 0; if (long) g.stands = long * (0.85 + 0.3 * dice()); else g.next(); }
  };
  const step = (g) => (one, dt, does) => {
    /* (In the middle of their ways: beside it stand pumps and chests.) */ one.lane = one.aside = 0;
    if (g.is === "off") { one.away = true; return; } if (g.is === "waits") { one.away = true; if ((g.wait -= dt) > 0) return; const [x, z] = g.from, [a, b] = g.way[0]; puts(g, x, z, Math.atan2(a - x, -(b - z))); g.is = "round"; }
    if (g.is !== "off" && one.fade < 1 && !g.fades) one.fade = Math.min(1, one.fade + dt * 2.2);
    if (over) { if (g.after) { does.holds(one, dt, one.clips.covers ? "covers" : "aims"); does.faces(one, dt, him.x, him.z, 5); } else does.holds(one, dt, "rifle"); return; }
    if (g.after) { const d = off(one); if (d > TAKES) does.to(one, dt, him.x, him.z, { pace: d > 4 ? RUNS : 2.4, move: "rifleRuns", off: true }); else { does.holds(one, dt, one.clips.covers ? "covers" : "aims"); does.faces(one, dt, him.x, him.z, 6); } return; }
    /* (They think they saw somebody: they stop and look there.) */ if (g.sees > 0.25 && g.minds) { does.holds(one, dt, "rifle"); does.faces(one, dt, him.x, him.z, 2.4); return; }
    if (g.hears > 0) { g.hears -= dt; does.holds(one, dt, "rifle"); does.faces(one, dt, g.heard[0], g.heard[1], 2.6); return; }
    if (g.is === "goes") { const [x, z] = g.to, left = does.to(one, dt, x, z, { pace: OFF, move: "brisk", off: true }); g.fades = left < 0.9; if (g.fades) one.fade = clamp(left / 0.7); g.gone += dt; if (left < 0.3 || g.gone > SLOW) { g.fades = false; if (!g.out?.length) { goes(g); return; } const [[a, b]] = g.out; puts(g, a, b, Math.atan2(g.out[1][0] - a, -(g.out[1][1] - b))); g.is = "out"; g.k = 1; } return; }
    if (g.is === "out") { const [x, z] = g.out[g.k], left = does.to(one, dt, x, z, { pace: PACE + 0.15, move: walks(one), off: true }), last = g.k === g.out.length - 1; g.fades = last && left < 0.9; if (g.fades) one.fade = clamp(left / 0.7); if (left < (last ? 0.3 : 0.6)) { if (last) { g.fades = false; goes(g); } else g.k += 1; } return; }
    round(g, dt, does);
  };
  const adds = (row, more) => { const one = takes(row); if (!one) return null; const g = { one, way: row.way, from: row.from, to: row.to, out: row.out, k: 0, dir: 1, stands: 0, sees: 0, has: false, hears: 0, heard: null, gone: 0, look: dice() * 0.15, is: "off", after: false, ...more }; g.next = () => { if (g.way.length < 2) { g.stands = 5; return; } if (g.k + g.dir < 0 || g.k + g.dir >= g.way.length) g.dir = -g.dir; g.k += g.dir; }; one.plain = row.way.length > 1 && named.has(mind.named(one)); /* (a found model can only stand) */ mind.lead(one, step(g)); one.led ||= step(g); one.state = "led"; one.away = true; all.push(g); return g; };
  // (Nobody but guards at their work is seen: whoever isn't needed waits out of sight.)
  for (const one of pool) { const waits = (it) => { it.away = true; }; mind.lead(one, waits); one.led ||= waits; one.state = "led"; one.away = true; }
  // Those on the walk, who stay; and two watches that take turns on the way to the lift.
  for (const { way, from = 0, who } of keep.walk) { const g = adds({ way, who }, { minds: false, shift: -1 }); if (!g) continue; g.k = from; const [x, z, , looks = 0] = way[from]; puts(g, x, z, looks ?? 0); g.is = "round"; g.one.fade = 1; g.stands = 2 * dice(); }
  /** So many stand there as the rules say now. */
  const fills = () => { many = Math.min(keep.most ?? 24, Math.round(rules.guards * times)); for (const shift of [0, 1]) for (let n = all.filter((g) => g.shift === shift).length; n < many; n += 1) { const row = keep.rounds[n % keep.rounds.length], back = Math.floor(n / keep.rounds.length) % 2; adds(back ? { ...row, way: [...row.way].reverse() } : row, { minds: true, shift, n }); } };
  const watch = (shift = turn) => all.filter((g) => g.shift === shift && g.n < many);
  /** They stand on their rounds already. */
  const begins = () => { fills(); for (const g of all) { if (g.shift < 0) continue; g.after = false; g.hears = 0; g.fades = false; goes(g); } for (const g of watch()) { const k = (g.n * 2 + Math.floor(dice() * 2)) % g.way.length, [x, z, , looks = 0] = g.way[k]; puts(g, x, z, looks ?? 0); g.one.fade = 1; g.k = k; g.is = "round"; g.stands = 1 + 2 * dice(); } clock = 0; phase = "stand"; rested = 0; };
  begins();
  const changes = (dt) => {
    clock += dt; if (phase === "stand") { if (clock < rules.every || !many) return; phase = "goes"; clock = 0; for (const g of watch()) if (g.is !== "off") { g.is = "goes"; g.gone = 0; g.stands = 0; } tell("goes"); return; }
    if (phase === "goes") { if (watch().some((g) => g.is === "goes" || g.is === "waits")) return; phase = "away"; rested = 0; return; }
    if ((rested += dt) < rules.away) return; turn = 1 - turn; phase = "stand"; const late = {}; for (const g of watch()) { const key = g.from.join(); late[key] = (late[key] ?? -1.6) + 1.6; comes(g, late[key]); } tell("comes");
  };
  return {
    all, /** "stand", "goes" or "away": what the watch on the way to the lift does. */ get phase() { return phase; }, get alarm() { return alarm > 0; }, /** They have him. */ get over() { return over > 0; }, /** Whether any guard has him before their eyes, also where he may be. */ get seen() { return Boolean(seen); }, /** How sure the surest of them is, 0 to 1. */ get sure() { return all.reduce((most, g) => (g.minds ? Math.max(most, g.sees) : most), 0); }, get takes() { return over || alarm ? all.filter((g) => g.after).sort((a, b) => off(a.one) - off(b.one))[0]?.one || null : null; },
    /** He is back in his cell, and they on their rounds; `more`: how many times as many of them by now. */ again(more = times) { times = more; alarm = 0; over = 0; told = false; seen = null; begins(); },
    step(dt) {
      if (over) { over += dt; if (over > HELD && !told) { told = true; tell("over"); } return; }
      const there = keep.shut(him.x, him.z), loud = there && him.v > 3; seen = null; for (const g of all) { const { one } = g; if (one.away || g.is === "off") { g.has = false; g.sees = 0; continue; } if ((g.look -= dt) < 0) { g.look = 0.12 + 0.05 * dice(); g.has = has(one); } if (g.has) seen = g; if (!g.minds) continue; const d = off(one); if (g.has && there) g.sees = Math.min(1, g.sees + dt / (0.35 + (0.5 * d) / Math.max(1, rules.sees))); else g.sees = Math.max(0, g.sees - dt * 0.8); if (loud && d < rules.hears && g.hears < LOOKS - 0.4) { g.hears = LOOKS; g.heard = [him.x, him.z]; } if (g.sees >= 1 && !alarm) { alarm = 1e-6; tell("alarm"); } }
      if (alarm) { alarm += dt; let near = 1e9; for (const g of all) { if (!g.minds || g.one.away || g.is === "off" || g.is === "out") continue; g.after = true; near = Math.min(near, off(g.one)); } if (near < TAKES + 0.15 || alarm > LATEST) { over = 1e-6; } return; }
      changes(dt);
    },
    dispose() { for (const one of [...all.map((g) => g.one), ...pool]) if (one.led) mind.free(one); all.length = 0; },
  };
};
