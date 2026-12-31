/*! Open Historia — made worlds, crowds: what they do when somebody draws a weapon or shoots, and guards whom others lead © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Pure, a part of mind.js. What is a crime, who is called for it and what he pays is not known here: whoever makes those rules says "a weapon is out there", "a shot fell there", "this one is hit",
// and leads the guards. A weapon: whoever sees it goes back some metres and watches. A shot: they run to a door or away and stay there until it is calm; some only crouch down.
const TURN = Math.PI * 2, wrap = (a) => a - TURN * Math.round(a / TURN), clamp = (v, a, b) => (v < a ? a : v > b ? b : v), nearLine = (x, z, ax, az, bx, bz) => { const dx = bx - ax, dz = bz - az, t = clamp(((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1), 0, 1); return Math.hypot(x - ax - dx * t, z - az - dz * t); };
// How long somebody lies there before they are taken away while he isn't near; and at the latest.
const LIES = 55, GONE = 80;

/** `inner`: what mind.js lets it use. */
export const createAlarm = ({ place, people, looks, all, now, used, luck, among, plays, walkOf, drop, wants, starts, about, goes, along, moves, turns, clipOf, SEES }) => {
  const alarms = [], doors = place.by.door || [], { edges } = place;
  /** Until when there is shooting. */
  const calm = () => alarms.reduce((till, it) => (it.how === "shot" ? Math.max(till, it.until) : till), 0), near = (x, z) => alarms.some((it) => it.how === "shot" && it.until > now() && Math.hypot(x - it.x, z - it.z) < it.r * 0.7);
  const alone = (one) => { const { mate } = one; if (mate) { mate.mate = one.mate = null; mate.leads = one.leads = true; } }, forgets = (one) => { one.fear = null; one.hurry = false; one.led = null; one.duty = false; one.comes = null; one.aim = null; };
  /** Crouches down where they are, or, in a robe to the floor or without that movement, goes back step by step. */
  const crouches = (one) => Boolean(one.clips.cowers && !people.upright?.includes(looks[one.which].name)), ducks = (one) => { one.hurry = false; one.state = crouches(one) ? "cowers" : "backs"; };
  /** Back to their own business from wherever they stand. */
  const calmed = (one) => { one.fear = null; one.hurry = false; one.stuck = 0; one.v = Math.max(0, one.v); one.edge = place.edgeAt(one.x, one.z) ?? one.edge; wants(one); starts(one); };
  /** Runs to a door, not past where the danger is; or, if there is none (or `back`: their way led them up to it), only away. */
  const runs = (one, back = false) => {
    const { it } = one.fear, away = (x, z) => Math.hypot(x - it.x, z - it.z), past = (x, z) => (nearLine(it.x, it.z, one.x, one.z, x, z) < Math.min(9, away(one.x, one.z) * 0.8) ? 130 : 0); drop(one); alone(one); one.hurry = true; one.stuck = 0; let best = null, least = 150;
    if (!back) for (const door of doors) { const d = Math.hypot(door.x - one.x, door.z - one.z); if (d > 110) continue; if (past(door.x, door.z)) continue; const cost = d + (away(door.x, door.z) < 14 ? 80 : 0) + 18 * luck(); if (cost < least) { least = cost; best = door; } }
    if (best) one.spot = one.goal = best; else { let to = null, most = -1e9; for (let n = 0; n < 9; n += 1) { const e = about(one.x, one.z), x = (e.ax + e.bx) / 2, z = (e.az + e.bz) / 2, v = away(x, z) - past(x, z) + 10 * luck(); if (v > most) { most = v; to = e; } } if (most < away(one.x, one.z) + 4 && (crouches(one) || !to || one.fear.dares)) { /* (nowhere to run to that isn't past it; whoever can't crouch dares it once) */ ducks(one); return; } if (most < away(one.x, one.z) + 4) one.fear.dares = true; one.goal = { edge: to.n, s: to.long * among(0.2, 0.8), stroll: true }; }
    one.edge = place.edgeAt(one.x, one.z) ?? one.edge; walkOf(one, "flees"); starts(one);
  };
  /** Whoever ran and has come where there is no door: waits there, or runs on. */
  const arrives = (one) => { const { it } = one.fear || {}; if (!it || it.until < now()) { calmed(one); return; } if (Math.hypot(one.x - it.x, one.z - it.z) < 45) { runs(one); return; } ducks(one); };
  const begins = (one) => {
    const { fear } = one, { it } = fear, { spot } = one, at = one.state === "does" || one.state === "settles"; fear.began = true;
    if (it.how === "gun") { if (at && spot?.sits) return; /* (whoever sits stays and looks) */ if (one.state === "rises") return; alone(one); fear.shut = Boolean(spot?.post); if (!fear.shut) drop(one); one.state = "backs"; return; }
    if (at && spot?.post) { fear.shut = true; ducks(one); return; } const d = Math.hypot(one.x - it.x, one.z - it.z); if (crouches(one) && luck() < (at && spot?.sits ? 0.35 : d < 14 ? 0.24 : 0.1)) { alone(one); fear.from = at && spot?.sits ? { x: spot.fx, z: spot.fz } : null; drop(one); ducks(one); return; } runs(one);
  };
  /** What a weapon makes them do: { x, z } is where it is. Say it again while it goes on: then it moves along. `r`: how far it is seen or heard; `seconds`: how long they mind it from now. */
  const scare = ({ x, z }, { how = "shot", r = how === "gun" ? 18 : 60, seconds = how === "gun" ? 4 : 30 } = {}) => {
    const t = now(); for (let n = alarms.length - 1; n >= 0; n -= 1) if (alarms[n].until < t - 12) alarms.splice(n, 1); let it = alarms.find((one) => one.how === how && Math.hypot(one.x - x, one.z - z) < 15); if (!it) { it = { how }; alarms.push(it); } Object.assign(it, { x, z, r, until: Math.max(it.until || 0, t + seconds) });
    for (let n = 0; n < used(); n += 1) { const one = all[n]; if (one.away || one.gone || one.state === "down" || one.led || one.duty) continue; const d = Math.hypot(one.x - x, one.z - z); if (d > r) continue; if (one.fear && (one.fear.it === it || how === "gun" || one.fear.it.how === "shot")) { const { it: old } = one.fear; /* (He has come nearer since, or somebody else shoots right here: that is what they run from now.) */ if (old.until < t || (old !== it && how === "shot" && d < Math.hypot(one.x - old.x, one.z - old.z) - 6)) { one.fear.it = it; if (how === "shot") one.fear.again = 0; } continue; } if (how === "gun" && d > 4 && Math.abs(wrap(Math.atan2(x - one.x, -(z - one.z)) - one.turn)) > 1.9) continue; one.fear = { it, at: t + 0.15 + d * 0.012 + luck() * (how === "gun" ? 0.9 : 0.5), began: false }; }
  };
  const holds = (one, name, dt) => { one.v = 0; plays(one, name); one.phase += dt / (one.clip.seconds || 8); }, looksAt = (one, x, z) => { one.sees = wrap(Math.atan2(x - one.x, -(z - one.z)) - one.turn); one.seesTo = now() + 0.3; };
  /** The movements a leader has for whoever they lead: `lead(one, step)` calls step(one, dt, these) in each picture. */
  const hands = {
    /** Goes to a point, by the ways if it is further off or something stands between: metres still to go. `pace`: metres a second; `move`: the movement (flees, rifleRuns, aimsWalk, brisk, …); `off`: the last metres also where nobody walks otherwise. */
    to(one, dt, x, z, { pace = 1.5, move = "brisk", off = false } = {}) {
      const left = Math.hypot(x - one.x, z - one.z); let straight = left < 9; if (straight) for (let k = 0.5; k < left; k += 0.5) { const px = one.x + ((x - one.x) * k) / left, pz = one.z + ((z - one.z) * k) / left; if ((!off && !place.paved(px, pz)) || !place.free(px, pz)) { straight = false; break; } } one.walk = one.clips[move] ? move : clipOf(one, move) === one.clips.walk ? "walk" : move;
      if (straight) { one.aim = null; goes(one, x, z, pace, dt, null, 1.2); } else { const e = place.edgeAt(x, z); if (e !== null && (!one.aim || Math.hypot(one.aim.x - x, one.aim.z - z) > 2)) { const to = edges[e]; one.aim = { x, z, edge: e, s: clamp((x - to.ax) * to.dx + (z - to.az) * to.dz, 0, to.long), stroll: true }; one.goal = one.aim; one.edge = place.edgeAt(one.x, one.z) ?? one.edge; starts(one); one.state = "led"; } if (one.aim) { one.goal = one.aim; along(one, dt, pace); } }
      one.y = place.level(one.x, one.z, one.y, one.edge); if (one.v > 0.12) { plays(one, one.walk, one.clip?.goes ? one.phase : luck()); one.phase += (one.v * dt) / (one.clip.stride * one.tall); } return left;
    },
    /** Stands and does that (stand, rifle, aims, handsUp, …). */ holds: (one, dt, name) => holds(one, name, dt), /** Turns to look to a point: how far they are still off it, in radians. */ faces: (one, dt, x, z, rate = 4) => turns(one, Math.atan2(x - one.x, -(z - one.z)), dt, rate),
  };
  /** From now on `step(one, dt, hands)` says what this one does. (Whoever comes out of a door comes out first.) */
  const lead = (one, step) => { if (one.state === "down") return; one.led = step; one.fear = null; if (one.state === "in" || (one.duty && one.state === "back")) return; drop(one); alone(one); one.hurry = false; one.aim = null; one.state = "led"; one.stuck = 0; }, free = (one) => { if (one.state === "down") return; const inside_ = one.state === "in"; forgets(one); if (!inside_) calmed(one); };
  const recast = (one, which) => { const look = looks[which]; Object.assign(one, { which, clips: look.moves.clips, tall: look.tall, name: "", clip: null, clipB: null, mix: 0, net: undefined, own: 0 }); };
  /** `n` of the guard come running out of doors 40 to 80 m from `him` ({ x, z, turn }), one after the other, with a rifle, and wait until somebody leads them. Gives them; fewer if there are no doors. */
  const guards = (n, him) => {
    const which = looks.findIndex((look) => look.name === people.guard), out = []; if (which < 0) return out; const off = (one) => Math.hypot(one.x - him.x, one.z - him.z), hidden = (one, a = 0.9) => Math.abs(wrap(Math.atan2(one.x - him.x, -(one.z - him.z)) - (him.turn ?? 0))) > a; let from = []; for (const [a, b] of [[40, 80], [28, 120]]) { from = doors.filter((one) => off(one) >= a && off(one) <= b); if (from.length) break; } if (!from.length) return out; from = from.map((one) => ({ one, v: luck() + (hidden(one) ? 0 : 0.7) })).sort((a, b) => a.v - b.v).slice(0, Math.max(1, Math.ceil(n / 2))).map(({ one }) => one);
    // (Whoever isn't seen just now is one of them: guards first, then anybody indoors, far off or behind him.)
    const could = []; for (let k = 0; k < used(); k += 1) { const one = all[k]; if (one.led || one.duty || one.state === "down" || (!one.away && one.off < SEES && !(off(one) > 25 && hidden(one, 1.3)))) continue; could.push({ one, v: (one.which === which ? 0 : 1000) - (one.away ? 500 : Math.min(400, one.off)) }); } could.sort((a, b) => a.v - b.v);
    for (const { one } of could.slice(0, n)) { drop(one); alone(one); forgets(one); if (one.which !== which) recast(one, which); Object.assign(one, { duty: true, away: true, state: "in", until: now() + 0.4 + Math.floor(out.length / from.length) * 0.9 + 0.3 * luck(), comes: from[out.length % from.length] }); out.push(one); } return out;
  };
  /** Whom a shot meets, the nearest first: [{ one, far, part }], `part`: "head", "body" or "legs". `from` and `way` (one long): [x, y, z]. Walls aren't asked about. */
  const met = (from, way, far = 200) => {
    const out = [], [ox, oy, oz] = from, [wx, wy, wz] = way, flat = wx * wx + wz * wz; for (let n = 0; n < used(); n += 1) {
      const one = all[n]; if (one.away || one.gone || one.state === "down") continue; const dx = one.x - ox, dz = one.z - oz, t0 = flat > 1e-6 ? (dx * wx + dz * wz) / flat : 0, miss = Math.hypot(dx - wx * t0, dz - wz * t0); if (miss > 0.32) continue;
      const tall = looks[one.which].top || 1.75, high = one.state === "cowers" ? tall * 0.5 : one.spot?.sits && one.state === "does" ? tall * 0.74 : tall, deep = (r) => (flat > 1e-6 ? Math.sqrt(Math.max(0, r * r - miss * miss) / flat) : 0), hits = []; for (const [part, r, a, b] of [["head", 0.13, high - 0.27, high], ["body", 0.25, high === tall ? tall * 0.47 : 0.35, high - 0.27], ["legs", 0.19, 0, high === tall ? tall * 0.47 : 0.35]]) { if (miss > r) continue; const t = t0 - deep(r), t1 = t0 + deep(r), y = oy + wy * t - one.y, y1 = oy + wy * t1 - one.y; if (Math.max(y, y1) < a || Math.min(y, y1) > b || t < 0 || t > far) continue; hits.push({ one, far: t, part }); } if (hits.length) out.push(hits.sort((a, b) => a.far - b.far)[0]);
    } return out.sort((a, b) => a.far - b.far);
  };
  /** That one is hit and falls, the way `push` ({ x, z }) goes, and lies still; after about a minute they are gone. */
  const down = (one, push = { x: 0, z: 0 }) => {
    if (one.state === "down" || one.away) return false; const s = Math.sin(one.turn), c = -Math.cos(one.turn), room = (k) => place.free(one.x + s * k, one.z + c * k, 0.2); let on = push.x * s + push.z * c > 0; if (on ? !room(1.2) && room(-1.2) : !room(-1.2) && room(1.2)) on = !on; const { spot } = one, from = spot?.sits && one.state === "does" ? { x: spot.fx, z: spot.fz } : null, l = Math.hypot(push.x, push.z) || 1, k = Math.min(1.6, l); drop(one); alone(one); forgets(one);
    Object.assign(one, { state: "down", v: 0, sees: 0, seesTo: 0, near: one.near, falls: { on: on ? "Front" : "Back", at: now(), x: (push.x / l) * k, z: (push.z / l) * k, from } }); plays(one, `falls${one.falls.on}`, 0); return true;
  };
  const lying = (one, dt) => {
    const { falls } = one, age = now() - falls.at; one.v = 0; if (falls.from) { const m = 1 - Math.exp(-dt * 5); one.x += (falls.from.x - one.x) * m; one.z += (falls.from.z - one.z) * m; } else if (age < 0.8) moves(one, falls.x * dt * (1 - age), falls.z * dt * (1 - age));
    if (one.name === `falls${falls.on}`) { one.phase += dt / one.clip.seconds; if (one.phase > 0.97) { one.phase = 0.97; plays(one, `lies${falls.on}`, 0); } } else one.phase = 0; if (age > GONE || (age > LIES && one.off > 35)) { one.fade = Math.max(0, one.fade - dt * 0.8); if (!one.fade) { /* (somebody else comes out of a door in their place) */ one.away = true; one.state = "in"; one.until = now() + among(15, 60); one.falls = null; recast(one, people.guard && looks[one.which].name === people.guard ? one.which : pickOther(one.which)); } }
  };
  const pickOther = (which) => { for (let n = 0; n < 9; n += 1) { const k = Math.floor(luck() * looks.length); if (k !== which && looks[k].kind !== "found" && people.who(looks[k]) > 0) return k; } return which; };
  /** Before mind.js thinks for somebody: whether that is seen to here. */
  const takes = (one, dt) => {
    if (one.state === "down") { lying(one, dt); return true; } if (one.state === "led") { if (one.led) one.led(one, dt, hands); else if (one.duty) holds(one, "rifle", dt); else calmed(one); return true; }
    const { fear } = one; if (!fear) { if (one.state === "backs" || one.state === "cowers") calmed(one); /* (Whoever comes along or out of a door while there is shooting hears of it as well.) */ if (alarms.length && one.state !== "in" && !one.duty && (one.listens = (one.listens || 0) - dt) < 0) { one.listens = 0.5; const t = now(), it = alarms.find((it) => it.how === "shot" && it.until > t && Math.hypot(one.x - it.x, one.z - it.z) < it.r * 0.7); if (it) one.fear = { it, at: t + 0.4 * luck(), began: false }; } return false; } const { it } = fear, t = now(); if (!fear.began) { if (t < fear.at || one.state === "in") return false; begins(one); }
    if (one.state !== "backs" && one.state !== "cowers") { if (it.how === "gun") { if (it.until < t) one.fear = null; else looksAt(one, it.x, it.z); } else if (it.until < t && one.state !== "go" && one.state !== "leg") one.fear = null; else if (one.hurry && it.until > t && t > fear.at + 1.5 && one.state === "go" && one.v > 1) { /* (their way would lead them right up to it: they turn back, and the second time they stay where they are) */ const dx = it.x - one.x, dz = it.z - one.z, d = Math.hypot(dx, dz); if (d < 13 + 12 * one.minds && (dx * Math.sin(one.turn) - dz * Math.cos(one.turn)) / d > 0.5) { if (fear.back) { drop(one); if (luck() < 0.35) ducks(one); else { one.hurry = false; one.state = "backs"; } return true; } fear.back = true; runs(one, true); fear.at = t; return one.state !== "go"; } } return false; }
    if (it.until + one.minds * 5 < t) { if (fear.shut) { one.fear = null; one.state = "does"; plays(one, one.acts); } else calmed(one); return true; }
    if (one.state === "cowers") { if (fear.from) { const m = 1 - Math.exp(-dt * 6); one.x += (fear.from.x - one.x) * m; one.z += (fear.from.z - one.z) * m; } holds(one, "cowers", dt); return true; }
    const dx = one.x - it.x, dz = one.z - it.z, d = Math.hypot(dx, dz) || 1e-6, room = it.how === "gun" ? 6 + 5 * one.minds : 26; /* (Shots, and they stand there in the open: they run as soon as there is a way.) */ if (it.how === "shot" && !fear.shut && d < 40 && it.until > t && t > (fear.again || 0)) { fear.again = t + 2 + 2 * one.minds; runs(one); if (one.state !== "backs" && one.state !== "cowers") return one.state !== "go"; } turns(one, Math.atan2(-dx, dz), dt, 4.5); if (fear.shut) { holds(one, "wary", dt); return true; } if (d > room) fear.stands = true; else if (d < room - 1.4) fear.stands = false;
    if (!fear.stands) { const pace = 1.15 * one.tall, x = one.x, z = one.z; moves(one, (dx / d) * pace * dt, (dz / d) * pace * dt); const went = Math.hypot(one.x - x, one.z - z) / dt; if (went > 0.2) { one.v = -went; one.y = place.level(one.x, one.z, one.y); plays(one, "backs", 0.5); one.phase -= (went * dt) / (one.clip.stride * one.tall); return true; } }
    holds(one, it.how === "shot" ? (d < 14 && one.clips.handsUp ? "handsUp" : "wary") : d < 16 ? "wary" : "stand", dt); return true;
  };
  return { scare, met, down, lead, free, guards, takes, runs, arrives, forgets, calm, near };
};
