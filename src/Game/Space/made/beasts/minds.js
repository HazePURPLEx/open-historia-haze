/*! Open Historia — made worlds: what the animals of a place do, by day and by night © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Pure: nothing here draws. Metres and seconds, x east, z south, `turn` 0 looks north and grows to the right, as walk/walker.js has it. They see him and each other: herds run from him and from hunters, hunters go for the herds, for him, and for what is already dead,
// and the small curious ones follow him and put out their light when a hunter is on its way.
import { clamp, hash, mix } from "../noise.js";
import { KINDS, LIES, THERE } from "./swamp.js";

const TURN = Math.PI * 2, angle = (a) => Math.atan2(Math.sin(a), Math.cos(a)), off = (a, b) => Math.hypot(a.x - b.x, a.z - b.z), heads = (dx, dz) => Math.atan2(dx, -dz), ease = (dt, k) => 1 - Math.exp(-dt * k);
/** `ground(x, z)`: how high it is; `sea`: how high the water stands; `clear(x, z, r)`: where somebody that wide can be instead of x, z; `start`: where he arrives; `dice()`: 0 to 1. `tell(what, one, more)`: "alarm", "runs", "warns", "bites", "hurt", "dies", "eats", "dark", "chirps". */
export const createMinds = ({ ground, sea = 0, clear = (x, z) => ({ x, z }), start, seed = 1, night = false, dice = Math.random, tell = () => {}, there = night ? THERE.night : THERE.day }) => {
  const all = [], groups = [], deep = (x, z) => sea - ground(x, z), living = (one) => one.health > 0; let ids = 0, time = 0;
  const free = (x, z, r) => { const to = clear(x, z, r); return Math.hypot(to.x - x, to.z - z) < 0.02; };
  const level = (x, z, r) => { const y = ground(x, z); return [0, 1, 2, 3, 4, 5].every((k) => Math.abs(ground(x + Math.cos(k * 1.047) * r, z + Math.sin(k * 1.047) * r) - y) < r * 0.45); };
  /** Somewhere between `near` and `far` from a place, in water of that depth (or, without one, on land). */
  const spot = (about, [near, far], water, r, away = null) => { let best = null; for (let n = 0; n < 220; n += 1) { const a = dice() * TURN, d = Math.sqrt(mix(near * near, far * far, dice())), x = about.x + Math.sin(a) * d, z = about.z - Math.cos(a) * d, h = deep(x, z), fits = water ? h > water[0] && h < water[1] : h < -0.25; if (!fits || !level(x, z, 3) || (away && Math.hypot(x - away.x, z - away.z) < away.r)) continue; if (free(x, z, r)) return { x, z }; best ||= { x, z }; } return best; };
  const waterOf = (kind) => KINDS[kind].water || null;
  const put = (kind, group, at, n) => { const say = KINDS[kind], a = n * 2.4, d = n ? 1.6 * say.wide * 4 * Math.sqrt(n) * (kind === "lampkin" ? 1.6 : 1) : 0, to = clear(at.x + Math.sin(a) * d, at.z - Math.cos(a) * d, say.wide); return { id: (ids += 1), kind, group, say, x: to.x, z: to.z, turn: dice() * TURN, speed: 0, rate: 0, luck: hash(ids, n, seed), slot: [Math.sin(a) * d * 1.25, -Math.cos(a) * d * 1.25], health: say.health, dead: 0, does: kind === "lurker" ? "lurks" : "grazes", until: 0, scared: 0, from: null, want: 0, face: null, low: 0, jaw: 0, light: 1, hurt: 0, struck: 0, bitten: 0, run: 0, breath: say.breath?.[0] || 0, prey: null, size: mix(0.88, 1.10, hash(ids, 5, seed)) * (n === 0 && kind === "walker" ? 1.1 : 1), near: false, seen: 0, still: 0, trust: 1, calls: dice() * 9 }; };
  const settle = (group, about, away = null) => { const { kind, many, far } = group, at = spot(about, far, waterOf(kind), KINDS[kind].wide + 0.3, away); if (!at) return false; Object.assign(group, { x: at.x, z: at.z, goal: null, rest: 4 + dice() * 10, home: { ...at } }); for (let n = all.length - 1; n >= 0; n -= 1) if (all[n].group === group) all.splice(n, 1); for (let n = 0; n < many; n += 1) all.push(put(kind, group, at, n)); return true; };
  for (const [kind, sets, many, far] of there) for (let n = 0; n < sets; n += 1) { const span = (far[1] - far[0]) / sets, group = { kind, many, far: [far[0] + span * n, far[0] + span * (n + 1)], x: 0, z: 0, goal: null, rest: 0, home: null }; if (settle(group, start)) groups.push(group); }

  // Turning and going: never through a trunk, never up a wall, and apart from each other.
  const go = (one, dt, want, pace, quick = 1) => {
    const { say } = one; let px = 0, pz = 0; for (const other of all) if (other !== one && other.health > 0 && other.kind === one.kind) { const dx = one.x - other.x, dz = one.z - other.z, d = Math.hypot(dx, dz), room = (one.say.wide + other.say.wide) * 1.7; if (d < room && d > 1e-3) { px += (dx / d) * (1 - d / room); pz += (dz / d) * (1 - d / room); } }
    if (px || pz) { const k = pace > 0.1 ? 1.2 : 0.6; want = heads(Math.sin(want) + px * k, -(-Math.cos(want) + pz * k)) ; if (pace < 0.3 && Math.hypot(px, pz) > 0.25) pace = 0.7; }
    const turned = angle(want - one.turn), most = say.turns * quick * (pace < 0.1 ? 0.5 : 1), by = clamp(turned * 5, -most, most) * dt, rate = by / dt; one.rate += (rate - one.rate) * ease(dt, 8); one.turn = angle(one.turn + (Math.abs(by) > Math.abs(turned) ? turned : by));
    one.speed += (pace * (1 - 0.6 * Math.min(1, Math.abs(turned) / 1.6)) - one.speed) * ease(dt, pace > one.speed ? 3.2 : 4.5); if (one.speed < 0.02) { one.speed = 0; return; } const x = one.x + Math.sin(one.turn) * one.speed * dt, z = one.z - Math.cos(one.turn) * one.speed * dt, to = clear(x, z, say.wide), rise = ground(to.x, to.z) - ground(one.x, one.z), long = Math.hypot(to.x - one.x, to.z - one.z);
    if (Math.hypot(to.x - x, to.z - z) > 0.01) { one.bar = 0.9; one.side ||= dice() < 0.5 ? -1 : 1; one.turn += one.side * dt * 2.4; } else if (one.bar > 0) one.bar -= dt; else one.side = 0;
    if (long < one.speed * dt + say.wide * 2 && (long < 1e-4 || rise / long < 1.3)) { one.x = to.x; one.z = to.z; }
  };
  const goTo = (one, dt, at, pace, quick) => go(one, dt, heads(at.x - one.x, at.z - one.z), pace, quick);
  const awayFrom = (one, at) => heads(one.x - at.x, one.z - at.z);
  const scare = (one, at, seconds, spreads = false) => { const was = one.scared > 0; one.scared = Math.max(one.scared, seconds); one.from = { x: at.x, z: at.z }; one.does = "runs"; if (!was) { tell("runs", one); if (spreads) for (const other of all) if (other.group === one.group && other !== one && living(other) && other.scared <= 0 && off(one, other) < 45) { other.scared = seconds * (0.8 + 0.4 * dice()); other.from = one.from; other.does = "runs"; other.wait = 0.1 + dice() * 0.5; } } };

  const herd = (one, dt, him) => {
    const { say, group } = one, { fears, runs } = say;
    if (one.scared > 0) { one.scared -= dt; one.low += (0 - one.low) * ease(dt, 6); one.light = 1; if (one.wait > 0) { one.wait -= dt; go(one, dt, one.turn, 0); one.face = one.from; return; } one.face = null; const a = awayFrom(one, one.from), mates = Math.sin(time * 0.7 + one.luck * 9) * 0.25, wet = deep(one.x + Math.sin(a) * 9, one.z - Math.cos(a) * 9), aside = wet > 1.6 ? 0.9 * (one.luck > 0.5 ? 1 : -1) : 0; go(one, dt, a + mates + aside, say.pace.run * (0.9 + 0.2 * one.luck), 1.5); if (one.scared <= 0) { one.does = "looks"; one.until = time + 3 + dice() * 3; if (all.every((other) => other.group !== group || !living(other) || other.scared <= 0)) { const mine = all.filter((other) => other.group === group && living(other)); group.x = mine.reduce((s, o) => s + o.x / mine.length, 0); group.z = mine.reduce((s, o) => s + o.z / mine.length, 0); group.goal = null; group.rest = 6; } } return; }
    const d = him ? off(one, him) : 1e9, limit = him ? mix(fears.walking, fears.running, clamp((him.speed - 2.2) / 3)) * (him.speed < 0.3 ? 0.6 : 1) * (night ? 1.25 : 1) : 0;
    if (d < limit) { tell("alarm", one); scare(one, him, mix(...runs, dice()), true); return; }
    if (d < limit * 1.8 && one.does !== "looks") { one.does = "looks"; one.until = time + 2 + dice() * 3; }
    for (const other of all) if (other.kind === "lurker" && living(other) && other.run > 0 && off(one, other) < 24) { tell("alarm", one); scare(one, other, mix(...runs, dice()), true); return; }
    const at = { x: group.x + one.slot[0] * (night ? 0.7 : 1.3), z: group.z + one.slot[1] * (night ? 0.7 : 1.3) }, far = off(one, at); if (time > one.until && one.does !== "walks") { one.does = one.does === "grazes" && dice() < 0.5 ? "looks" : "grazes"; one.until = time + (one.does === "looks" ? 2.5 + dice() * 4 : 7 + dice() * 12); if (one.does === "looks") one.gaze = one.turn + (dice() - 0.5) * 2.4; }
    if (far > 3.2 || (one.does === "walks" && far > 0.8)) { one.does = "walks"; one.face = null; goTo(one, dt, at, far > 14 ? 3.4 : say.pace.walk * (0.9 + 0.4 * one.luck)); } else { if (one.does === "walks") { one.does = "grazes"; one.until = time + 3 + dice() * 10; } one.face = one.does === "looks" ? (d < 60 ? him : { x: one.x + Math.sin(one.gaze ?? 0) * 9, z: one.z - Math.cos(one.gaze ?? 0) * 9 }) : null; go(one, dt, one.turn, 0); }
    one.low += ((one.does === "grazes" ? 1 : 0) - one.low) * ease(dt, 1.8); one.light += ((one.does === "looks" ? 0.7 : 0.35) - one.light) * ease(dt, 2);
  };
  const leads = (group, dt) => { if (group.kind !== "walker") return; if (group.goal) { const d = off(group, group.goal), by = Math.min(d, dt * 0.9); group.x += ((group.goal.x - group.x) / (d || 1)) * by; group.z += ((group.goal.z - group.z) / (d || 1)) * by; if (d < 0.5) { group.goal = null; group.rest = 18 + dice() * 30; } } else if ((group.rest -= dt) < 0) { const to = spot(group, [12, 38], waterOf("walker"), 0.8); if (to) group.goal = to; group.rest = 5; } };

  // A hunter. What it may go for: how it is asked is the same for him and for an animal.
  const may = (one, at, sees, who) => { const d = off(one, at); if (d > sees) return 0; const h = deep(at.x, at.z); if (!night && h < 0.05 && deep(one.x + (at.x - one.x) * 0.7, one.z + (at.z - one.z) * 0.7) < -0.2 && d > one.say.day.leaves) return 0; return (1.2 - d / sees) * who; };
  const choose = (one, him) => {
    const hours = night ? one.say.night : one.say.day; let best = null, most = 0; const offer = (at, much, what) => { if (much > most) { most = much; best = { at, what }; } };
    for (const other of all) { if (other.kind === "lurker") continue; if (living(other)) offer(other, may(one, other, hours.sees * (other.kind === "lampkin" ? 0.5 : 1.15), other.kind === "lampkin" ? 0.5 : 0.8), "prey"); else if (other.dead < LIES - 20 && !other.eaten && off(one, other) < one.say.smells) offer(other, 3 - off(one, other) / one.say.smells, "food"); }
    if (him && !him.down) { const sees = him.speed > 3 ? hours.runningSees : hours.sees; offer(him, may(one, him, sees * (deep(him.x, him.z) > 0.03 ? 1.3 : 1), 1), "him"); } return best;
  };
  const hunter = (one, dt, him) => {
    const { say, group } = one, hours = night ? say.night : say.day; let harm = 0; one.bitten -= dt; one.struck = Math.max(0, one.struck - dt * 9); one.run = Math.max(0, one.run - dt); const wet = deep(one.x, one.z); let jaw = 0, light = 0.22, low = 1;
    const rests = () => { one.breath = Math.min(say.breath[0], one.breath + (dt * say.breath[0]) / say.breath[1]); };
    if (one.scared > 0) { one.scared -= dt; one.does = "hides"; one.prey = null; one.face = null; rests(); one.home ||= group.home; const a = one.scared > say.hides - 3 || off(one, one.home) < 6 ? awayFrom(one, one.from) : heads(one.home.x - one.x, one.home.z - one.z); go(one, dt, a, wet > 0.5 && off(one, one.from) > 30 ? 1.5 : say.pace.run * 0.85, 1.4); }
    else if (one.does === "warns") { /* (Jaws open, all light in its throat, and it stands still: this is the moment to get away.) */ one.until -= dt; jaw = 1; light = 1; low = 0.2; one.face = one.prey?.at; go(one, dt, heads(one.prey.at.x - one.x, one.prey.at.z - one.z), 0.3, 1.6);
      if (one.until <= 0) { const { at, what } = one.prey; one.does = "backs"; one.until = say.rests; one.snap = 0.3; tell("bites", one); if (off(one, at) < say.reach + 0.45 && Math.abs(angle(heads(at.x - one.x, at.z - one.z) - one.turn)) < 1.0) { if (what === "him") harm = say.harm; else if (wounds(at, say.kills, one)) { one.does = "eats"; one.prey = { at, what: "food" }; one.until = say.eats; } } } }
    else if (one.does === "backs") { one.until -= dt; rests(); const at = one.prey?.at; one.face = at || null; light = 0.5; low = 0.5; if (at) go(one, dt, heads(at.x - one.x, at.z - one.z) + (one.luck > 0.5 ? 1.9 : -1.9), say.pace.walk * 1.5); if (one.until <= 0) { one.does = "lurks"; one.until = 0; } }
    else if (one.does === "eats") { one.until -= dt; rests(); const at = one.prey.at, d = off(one, at); one.face = at; if (at.dead >= LIES - 2 || one.until <= 0) { at.eaten = true; one.does = "lurks"; one.prey = null; one.full = 60; } else if (d > 1.9 + at.say.wide * 1.6) { one.until = say.eats; goTo(one, dt, at, d > 12 ? 3.2 : say.pace.walk); } else { go(one, dt, heads(at.x - one.x, at.z - one.z), 0); jaw = 0.35 + 0.3 * Math.sin(time * 5 + one.luck * 9); light = 0.35; low = 0.7; if (dice() < dt * 0.5) tell("eats", one); } /* (At its food it only goes for who comes close.) */ if (him && !him.down && off(one, him) < 5.5 && one.breath > 2) { one.prey = { at: him, what: "him" }; one.does = "comes"; } }
    else {
      one.full = Math.max(0, (one.full || 0) - dt); one.look = (one.look || 0) - dt; if (one.look <= 0) { one.look = 0.35; const got = choose(one, him), keep = one.prey && one.prey.what !== "food" && one.does === "comes" && living_(one.prey, him) && off(one, one.prey.at) < (night ? hours.sees * 1.5 : hours.sees * 1.4); if (got && !(keep && got.what !== one.prey.what) && !(one.full > 0 && got.what === "prey")) one.prey = got; else if (!keep) one.prey = null; if (one.prey?.what === "food") { one.does = "eats"; one.until = say.eats; } }
      if (one.does === "eats") return 0;
      if (one.prey) {
        const { at } = one.prey, d = off(one, at), dry = deep(one.x, one.z) < -0.1, ahead = { x: at.x + (at.vx || 0) * Math.min(0.8, d / 9), z: at.z + (at.vz || 0) * Math.min(0.8, d / 9) }; one.does = "comes"; one.face = at; light = 0.5 + 0.3 * Math.sin(time * 6);
        // (By day it turns back at the bank.)
        if (!night && dry && Math.hypot(one.x - group.home.x, one.z - group.home.z) > 3 && !near(one, hours.leaves)) { one.prey = null; one.does = "lurks"; one.full = 6; one.scared = 2.5; one.from = { x: at.x, z: at.z }; }
        else if (d < say.reach && one.bitten <= 0) { one.does = "warns"; one.until = say.warns; one.bitten = say.warns + say.rests; tell("warns", one); }
        else { const rush = d < (night ? 20 : 12) && one.breath > 0.3 && (one.rushes || one.breath > 2.5); if (rush && !one.rushes) tell("rush", one); one.rushes = rush; if (rush) { one.breath -= dt; one.run = 1; low = 0.35; jaw = 0.25; } else { rests(); low = 0.9; } /* (Something it can't get past lies between them: it gives up.) */ one.held = one.speed > 0.4 && Math.hypot(one.vx || 0, one.vz || 0) < one.speed * 0.3 ? (one.held || 0) + dt : Math.max(0, (one.held || 0) - dt); if (one.held > 3.5) { one.held = 0; one.scared = 5; one.from = { x: at.x, z: at.z }; return 0; } goTo(one, dt, ahead, rush ? say.pace.run : d < 7 && !rush ? say.pace.walk : say.pace.walk * (night ? 2.0 : 1.3), rush ? 1.5 : 1); }
      } else { one.rushes = false; rests(); one.does = "lurks"; one.face = null; one.until -= dt; if (!one.goal || one.until <= 0) { one.until = 9 + dice() * 16; one.goal = spot(night ? group : group.home, [0, night ? 40 : 16], say.water, 0.9) || group.home; } const d = off(one, one.goal); if (night && him && !him.down && dice() < dt * 0.05 && off(one, him) < 110) { const k = off(group, him); group.x += ((him.x - group.x) / (k || 1)) * 14; group.z += ((him.z - group.z) / (k || 1)) * 14; } if (d > 1.5) goTo(one, dt, one.goal, wet < 0.2 ? say.pace.walk * 1.4 : say.pace.walk * 0.6); else go(one, dt, one.turn, 0); }
    }
    one.snap = Math.max(0, (one.snap || 0) - dt); if (one.snap > 0.15) jaw = 0; one.jaw += (jaw - one.jaw) * ease(dt, one.does === "backs" ? 22 : 11); one.light += (light - one.light) * ease(dt, 7); one.low += (low - one.low) * ease(dt, 3); return harm;
  };
  const near = (one, far) => { for (let k = 0; k < 8; k += 1) if (deep(one.x + Math.cos(k * 0.785) * far, one.z + Math.sin(k * 0.785) * far) > 0.1) return true; return deep(one.x, one.z) > 0; };
  const living_ = ({ at, what }, him) => (what === "him" ? him && !him.down : living(at));

  const curious = (one, dt, him) => {
    const { say } = one; let light = 1, low = 0; one.calls -= dt;
    const comes = all.find((other) => other.kind === "lurker" && living(other) && other.scared <= 0 && (other.does === "comes" || other.does === "warns" || other.does === "eats") && off(one, other) < say.warned);
    if (comes) { if (!one.dark) { one.dark = true; tell("dark", one); } } else one.dark = false;
    if (one.scared > 0) { one.scared -= dt; one.does = "runs"; one.face = null; light = 0.3; go(one, dt, awayFrom(one, one.from) + Math.sin(time * 3 + one.luck * 9) * 0.5, say.pace.run, 1.3); if (one.scared <= 0) one.does = "looks"; }
    else if (comes && off(one, comes) < 11) scare(one, comes, 2.5);
    else {
      const d = him ? off(one, him) : 1e9; if (him && him.speed > 3.5 && d < say.fears && Math.cos(heads(one.x - him.x, one.z - him.z) - heads(him.vx, him.vz)) > 0.55) { scare(one, him, 1.6 + dice()); tell("chirps", one); }
      else if (comes) { /* (It ducks, and looks to where the hunter is.) */ light = 0; low = 1; one.does = "ducks"; one.face = comes; const behind = him && d > 3 && d < say.sees; if (behind) goTo(one, dt, him, say.pace.walk * 1.6); else go(one, dt, one.turn, 0); }
      else if (him && d < say.sees && one.trust > 0) {
        one.still = him.speed < 0.35 ? one.still + dt : 0; const wants = one.still > 3 + one.luck * 4 ? say.nears + one.luck * 0.7 : say.keeps + one.luck * 2.2; one.face = him; one.does = "follows";
        const a = heads(one.x - him.x, one.z - him.z) + (one.still > 3 ? Math.sin(time * 0.35 + one.luck * 20) * 0.5 : 0), at = { x: him.x + Math.sin(a) * wants, z: him.z - Math.cos(a) * wants }, gap = off(one, at); if (d > wants + 0.7 || (one.moves && gap > 0.25)) { one.moves = true; goTo(one, dt, at, d > 16 ? 4.6 : d > wants + 3 ? 3.2 : say.pace.walk * 0.8); } else if (d < wants - 1.4) goTo(one, dt, at, say.pace.walk); else { one.moves = false; go(one, dt, heads(him.x - one.x, him.z - one.z), 0); }
        if (one.calls < 0) { one.calls = 5 + dice() * 9; one.hop = 1; tell("chirps", one); }
      } else { one.does = "grazes"; one.face = null; if (!one.goal || time > one.until) { one.until = time + 4 + dice() * 9; one.goal = spot(one.group, [0, 14], null, 0.3) || one.group.home; } if (off(one, one.goal) > 0.8) goTo(one, dt, one.goal, say.pace.walk * 0.7); else go(one, dt, one.turn, 0); }
    }
    one.hop = Math.max(0, (one.hop || 0) - dt * 2.2); one.light += (light - one.light) * ease(dt, light < one.light ? 9 : 2); one.low += (low - one.low) * ease(dt, 6);
  };
  /** Hurts one; true if it dies of it. `by`: who did it, { x, z }. */
  const wounds = (one, harm, by) => {
    if (one.health <= 0) return false; one.health -= harm; one.hurt = 1; one.speed *= Math.max(0.2, 1 - harm / 120);
    if (one.health <= 0) { one.health = 0; one.dead = 1e-3; one.falls = Math.sin(angle(heads(by.x - one.x, by.z - one.z) - one.turn)) > 0 ? -1 : 1; one.face = null; tell("dies", one); for (const other of all) if (living(other) && other !== one && off(other, one) < 30) { if (other.kind === "lurker" && one.kind === "lurker" && other.scared <= 0 && other.does !== "eats") { other.scared = 4; other.from = { x: by.x, z: by.z }; } if (other.kind === "lampkin" && by.him) other.trust = 0; if (other.kind !== "lurker") scare(other, by, 7); } return true; }
    tell("hurt", one); if (one.kind === "lurker") { one.struck += harm; if (one.struck > one.say.flinches) { one.struck = 0; one.scared = one.say.hides; one.from = { x: by.x, z: by.z }; one.rushes = false; } else if (by.him && one.does !== "warns" && off(one, by) < 60) { one.prey = { at: by.at, what: "him" }; one.does = "comes"; one.look = 3; } } else scare(one, by, 8, true); return false;
  };
  return {
    all, groups, night, deep,
    /** One moment. `him`: { x, z, speed, vx, vz, down }, or null. Gives what he was struck with: [{ harm, from }]. */
    step(dt, him) {
      time += dt; const strikes = []; for (const group of groups) leads(group, dt);
      for (const one of all) { const x = one.x, z = one.z; one.hurt = Math.max(0, one.hurt - dt * 3); if (one.health <= 0) { one.dead += dt; one.speed = 0; one.light *= Math.exp(-dt * 1.2); one.jaw += ((one.kind === "lurker" ? 0.5 : 0) - one.jaw) * ease(dt, 2); one.low = 0; continue; } if (one.kind === "walker") herd(one, dt, him && !him.down ? him : null); else if (one.kind === "lurker") { const harm = hunter(one, dt, him); if (harm) strikes.push({ harm, from: one }); /* (It stops in front of him, it doesn't run through him.) */ if (him && !him.down) { const d = off(one, him); if (d < one.say.stops && d > 1e-3) { one.x = him.x + ((one.x - him.x) / d) * one.say.stops; one.z = him.z + ((one.z - him.z) / d) * one.say.stops; } } } else curious(one, dt, him && !him.down ? him : null); one.vx = (one.x - x) / dt; one.vz = (one.z - z) / dt; }
      for (let n = all.length - 1; n >= 0; n -= 1) if (all[n].dead > LIES) all.splice(n, 1);
      // (Who is far behind him is elsewhere the next time: out of his sight, ahead of him or beside him.)
      if (him) for (const group of groups) { const mine = all.filter((one) => one.group === group), d = mine.length ? Math.min(...mine.map((one) => off(one, him))) : 1e9; if (mine.length ? d > 330 : (group.gone = (group.gone || 0) + dt) > LIES) { group.gone = 0; const was = group.far; group.far = [190, 270]; if (!settle(group, him)) group.rest = 9; group.far = was; } }
      return strikes;
    },
    /** A shot, or something else loud, at x, z. */ hear(at, loud = 1) { for (const one of all) if (living(one) && one.kind !== "lurker" && off(one, at) < one.say.hears * loud) scare(one, at, one.kind === "walker" ? mix(...one.say.runs, dice()) : 9, true); else if (night && one.kind === "lurker" && living(one) && !one.prey && one.scared <= 0 && off(one, at) < 120) { one.goal = { x: at.x, z: at.z }; one.until = 14; } },
    wounds, /** He has come round again somewhere else: nobody is after him. */ calm() { for (const one of all) { if (one.kind === "lurker" && living(one)) { one.prey = null; one.does = "lurks"; one.scared = 6; one.from = { ...start }; one.look = 0; } } },
  };
};
