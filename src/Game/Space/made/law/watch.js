/*! Open Historia — made worlds: how a city answers to what he does with a weapon © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Pure: no picture, no sound, no keys. gun.js says what he did; here it is who saw it, how bad it is by now, who comes for him, whether they see him, and how it ends. The same for every people; the numbers
// are those of the Rules & AI page (runtime/space/age/crimes.js cityRules), and what it costs him afterwards is written down there too (withCrime).
//
//   step    0 nothing, 1 a shot, 2 somebody hurt, 3 somebody killed, 4 a guard or several people killed, 5 a high person attacked: always the worst of it
//   warned  how many seconds he has left to put his weapon away, or null
//
// Nobody saw it: then nothing happens until the body is found. Their weapons stun: with no health left he is caught. Whoever has given himself up isn't shot at.
import { createShield } from "./shield.js";

const REACHES = 2.6, HELD = 1.1, TIRES = 45, OUT = 130, EYES = 1.55, SIGHT = 55, UNARMED = 22, wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
/** `mind`: crowd/mind.js's, or anything with the same calls; `drones`: drones.js's; `open(ax, ay, az, bx, by, bz)`: nothing stands between; `him`: { x, y, z, turn, armed, v, inside }, kept by whoever walks; `me`: { health, after, each }: his health, seconds until it mends, and how fast; `highs`: their high people, each with `houses`: [[x, z]], the doors they get to safety by; `may(x, z)`: whether they can walk there; `tell(what, more)`: "warn", "calm", "step", "bolt", "hurt", "hands", "beam", "died", "over". */
export const createWatch = ({ mind, drones, rules, open, him, me, highs = [], may = () => true, ground = () => 0, tell = () => {}, dice = Math.random }) => {
  const guards = new Map(), last = { x: him.x, y: him.y, z: him.z }, unseen = [], owed = []; let step = 0, warned = null, used = 0, health = me.health, unhurt = 99, lost = 0, seen = false, hands = false, handsFor = 0, over = null, called = 0, looks = 0, minds = 0, seconds = 0, freed = 0, slow = 0;
  const known = { killed: 0, guards: 0, names: [], attacked: "", died: [] }, count = { guards: 0, drones: 0 }, off = (one) => Math.hypot(one.x - him.x, one.z - him.z), sees = (one, far) => off(one) < far && open(one.x, one.y + EYES, one.z, him.x, him.y + 1.2, him.z);
  const alive = () => { let n = 0; for (const [one, g] of guards) if (one.state !== "down" && g.on) n += 1; return n; }, best = () => step >= 4;
  for (const one of highs) Object.assign(one, { shield: createShield(rules.shield), health: 100, state: "stands", beams: null });

  // --- Who saw it, and how bad it is ----------------------------------------------------------------------------------------------------------------------
  /** Whether somebody saw or heard that. */
  const witnessed = (at, loud) => { const near = []; for (const one of mind.list) { if (one.away || one.gone || one.state === "down") continue; const d = Math.hypot(one.x - at.x, one.z - at.z); if (loud && d < rules.hears) return true; if (d < rules.sees) near.push([d, one]); } if (drones.all.some((one) => one.state === "flies" && Math.hypot(one.x - at.x, one.z - at.z) < rules.sees)) return true; for (const [, one] of near.sort((a, b) => a[0] - b[0]).slice(0, 14)) if (open(one.x, one.y + EYES, one.z, at.x, (at.y || 0) + 1.2, at.z)) return true; return false; };
  const spots = () => { Object.assign(last, { x: him.x, y: him.y, z: him.z }); lost = 0; seen = true; };
  const rises = (to, at) => { if (over) return; Object.assign(last, { x: at.x, y: at.y || 0, z: at.z }); lost = 0; if (to <= step) return; const was = step; step = to; warned = null; if (!was) called = 0; for (const [, g] of guards) g.on = true; tell("step", { step, was }); };
  /** Something he did. `puts()`: what is known of it once it is known; `body`: whoever lies there can be found; `sure`: whoever it was done to tells. */
  const deed = (to, at, { loud = true, body = false, sure = false, puts = () => {} } = {}) => { if (over) return false; if (sure || witnessed(at, loud)) { puts(); rises(to, at); return true; } if (body) unseen.push({ to, at: { x: at.x, y: at.y, z: at.z }, puts, till: seconds + rules.found }); return false; };
  const bad = () => (known.guards || known.killed >= rules.many ? 4 : 3);

  // --- The guard -------------------------------------------------------------------------------------------------------------------------------------------
  const bolt = (from, who, d, harm) => { const quick = him.v > 3 ? 0.55 : 1, hit = dice() < Math.max(0.12, 0.82 - d * 0.017) * quick, to = [him.x, him.y + 1.15, him.z]; if (!hit) { const a = dice() * 6.283, r = 0.5 + dice() * 0.9; to[0] += Math.sin(a) * r; to[1] += (dice() - 0.3) * 1.2; to[2] += Math.cos(a) * r; } tell("bolt", { from, to, hit, who }); if (hit) hurtHim(harm, from); };
  const hurtHim = (harm, from) => { if (over || hands) return; health = Math.max(0, health - harm); unhurt = 0; tell("hurt", { harm, from }); if (health <= 0) ends("caught"); };
  // A high person who is attacked: into one of their houses, the one that takes them away from him. Two of those who guard them stay between him and them, the others go for him.
  const withdraws = (one, dt) => {
    const from = (h) => Math.hypot(h[0] - one.x, h[1] - one.z) - Math.hypot(h[0] - him.x, h[1] - him.z); one.house ||= [...(one.houses || [])].sort((a, b) => from(a) - from(b))[0] || null; const dx = one.house ? one.house[0] - one.x : one.x - him.x, dz = one.house ? one.house[1] - one.z : one.z - him.z, l = Math.hypot(dx, dz) || 1; one.v = 0;
    if (one.house && l < 0.8) { one.state = "gone"; tell("inside", { one }); return; } one.aside = one.aside || 0; one.turn += wrap(Math.atan2(dx, -dz) + one.aside - one.turn) * (1 - Math.exp(-dt * 3.5)); const s = Math.sin(one.turn), c = -Math.cos(one.turn), pace = rules.shield.pace;
    if (l < 1.6 || may(one.x + s * 0.7, one.z + c * 0.7)) { one.x += s * pace * dt; one.z += c * pace * dt; one.y = ground(one.x, one.z, one.y); one.v = pace; one.aside *= Math.exp(-dt * 0.4); } else one.aside += (one.aside < 0 ? -1 : 1) * dt * 2.5;
  };
  const leads = (one, own = {}) => {
    const g = { on: true, best: best(), health: best() ? rules.health.best : rules.health.guard, sees: false, look: dice() * 0.3, next: 0.5 + dice(), stands: (best() ? 5 : 9) + (best() ? 4 : 11) * dice(), at: null, roam: 0, post: null, ...own }; guards.set(one, g);
    mind.lead(one, (_, dt, does) => {
      const d = off(one); if ((g.look -= dt) < 0) { g.look = 0.22 + 0.1 * dice(); g.sees = Math.abs(one.y - him.y) < 14 && sees(one, SIGHT); if (g.sees && g.on && step) spots(); }
      if (!g.on) { /* (Beside whom they guard, or the one who has come to say that he must put it away.) */ if (g.post) { const left = does.to(one, dt, g.post.x, g.post.z, { pace: 1.4, move: "walk" }); if (left < 0.5) { does.holds(one, dt, "rifle"); if (warned !== null && g.sees) does.faces(one, dt, him.x, him.z); else does.faces(one, dt, one.x + Math.sin(g.post.turn), one.z - Math.cos(g.post.turn)); } return; } if (d > 5 && warned !== null) does.to(one, dt, him.x, him.z, { pace: 2.6, move: "rifleRuns" }); else { does.holds(one, dt, "rifle"); does.faces(one, dt, him.x, him.z); } return; }
      if (hands) { if (d > REACHES * 0.8 && nearest() === one) does.to(one, dt, him.x, him.z, { pace: d > 9 ? 3.6 : 1.15, move: d > 9 ? "rifleRuns" : "aimsWalk", off: true }); else { does.holds(one, dt, "aims"); does.faces(one, dt, him.x, him.z); } return; }
      if (g.covers && g.covers.state === "backs") { const her = g.covers, wx = him.x - her.x, wz = him.z - her.z, w = Math.hypot(wx, wz) || 1, x = her.x + (wx / w) * 1.5 - (wz / w) * g.side * 0.3, z = her.z + (wz / w) * 1.5 + (wx / w) * g.side * 0.3; if (does.to(one, dt, x, z, { pace: 3.6, move: "rifleRuns", off: true }) < 0.7) does.holds(one, dt, "aims"); const off_ = Math.abs(does.faces(one, dt, him.x, him.z, 6)); if (g.sees && (g.next -= dt) <= 0 && off_ < 0.3) { g.next = 0.75 + 0.3 * dice(); bolt([one.x + (wx / w) * 0.9, one.y + 1.45, one.z + (wz / w) * 0.9], one, d, rules.harm.best); } return; }
      if (g.sees && d < g.stands + (g.stood ? 8 : 0)) { g.stood = true; does.holds(one, dt, "aims"); const off_ = Math.abs(does.faces(one, dt, him.x, him.z, 5)); if ((g.next -= dt) <= 0 && off_ < 0.2) { g.next = g.best ? 0.75 + 0.3 * dice() : 0.9 + 0.4 * dice(); const s = Math.sin(one.turn), c = -Math.cos(one.turn); bolt([one.x + s * 0.9, one.y + 1.45, one.z + c * 0.9], one, d, g.best ? rules.harm.best : rules.harm.guard); } return; }
      g.stood = false; if (seen || Math.hypot(last.x - one.x, last.z - one.z) > 12) { does.to(one, dt, last.x, last.z, { pace: 3.6, move: "rifleRuns" }); g.at = null; } else { /* (He isn't where they saw him last: they look about there.) */ if (!g.at || (g.roam -= dt) < 0) { const a = dice() * 6.283, r = 8 + 22 * dice(); g.at = { x: last.x + Math.sin(a) * r, z: last.z + Math.cos(a) * r }; g.roam = 5 + 4 * dice(); } if (does.to(one, dt, g.at.x, g.at.z, { pace: 1.15, move: "aimsWalk" }) < 1.5) does.holds(one, dt, "aims"); }
    }); return g;
  };
  const nearest = () => { let to = null, least = 1e9; for (const [one, g] of guards) if (g.on && !one.away && one.state !== "down" && off(one) < least) { least = off(one); to = one; } return to; };
  const lets = () => { for (const [one] of guards) if (one.led) mind.free(one); guards.clear(); drones.leave(); };
  const calls = (dt) => {
    for (let n = owed.length - 1; n >= 0; n -= 1) if ((owed[n].in -= dt) <= 0) { count[owed[n].what] -= 1; owed.splice(n, 1); } if ((called -= dt) > 0 || Math.hypot(last.x - him.x, last.z - him.z) > OUT) return; called = 3;
    const need = rules.guards[step] - alive() - count.guards, more = rules.drones[step] - drones.many - count.drones; if (need > 0) for (const one of mind.guards(need, { x: last.x, z: last.z, turn: him.turn })) leads(one); if (more > 0) drones.come(more, last);
  };
  /** Whoever stands beside a high person: there from the start. */
  const escorts = () => { for (const high of highs) { if (high.state !== "stands" || high.escort || Math.hypot(high.x - him.x, high.z - him.z) > 200) continue; const got = mind.guards(rules.escort, { x: high.x, z: high.z, turn: high.turn }); if (!got.length && rules.escort) continue; high.escort = got; got.forEach((one, n) => { const side = n % 2 ? 1 : -1, back = Math.floor(n / 2) * 2.6 - 1.2, s = Math.sin(high.turn), c = Math.cos(high.turn), x = high.x + c * side * 2.3 - s * back, z = high.z + s * side * 2.3 + c * back; leads(one, { on: Boolean(step), best: true, health: rules.health.best, post: { x, z, turn: high.turn + side * 0.9 } }); /* (They stand there already when he comes.) */ if (Math.hypot(x - him.x, z - him.z) > 45 || seconds < 3) Object.assign(one, { x, z, y: high.y, turn: high.turn + side * 0.9, away: false, fade: 1, comes: null, state: "led", net: undefined }); }); } };

  // --- How it ends ----------------------------------------------------------------------------------------------------------------------------------------
  const ends = (ended) => { if (over) return; over = { step, ended, ...known, names: [...known.names], died: [...known.died] }; tell("over", over); lets(); };
  const beaten = (one, g) => { if (g?.on) { owed.push({ what: "guards", in: rules.more }); count.guards += 1; } guards.delete(one); };
  const api = {
    known, last, highs, get step() { return step; }, get warned() { return warned; }, get health() { return health; }, get hands() { return hands; }, get seen() { return seen; }, get over() { return over; }, get guards() { return guards; }, /** Seconds until they stop looking for him. */ get left() { return Math.max(0, rules.lost - lost); }, /** Whether a place is shut for him just now, by its kind (doings/kinds.js). */ shut: (kind) => !over && ((step >= rules.shops && ["arms", "food", "club", "market", "jobs"].includes(kind)) || (step >= rules.shut && (kind === "train" || kind === "beam"))),
    // What he does.
    /** A shot from where he stands; `loud`: not for a blade. */ shot(loud = true) { if (loud) { mind.scare({ x: him.x, z: him.z }, { how: "shot", r: Math.min(rules.hears, 60) }); deed(1, him, { loud }); } },
    /** Somebody of the city is hit: `harm` of the 100 they have, `way` the shot goes, `name`: of somebody with a card. Gives true if they fall. */
    hit(one, harm, way, name = "") {
      const g = guards.get(one), guard = Boolean(g) || one.duty, had = g || one; if (!g && had.hurt === undefined) had.hurt = 100; if (g) g.health -= harm; else had.hurt -= harm; const falls = (g ? g.health : had.hurt) <= 0; if (!falls) { deed(2, one, { sure: true }); mind.scare(one, { how: "shot", r: 14, seconds: 14 }); return false; }
      const at = { x: one.x, y: one.y, z: one.z }; one.hurt = undefined; mind.down(one, { x: way[0] * 0.9, z: way[2] * 0.9 }); beaten(one, g); deed(guard ? 4 : 3, at, { loud: false, body: true, puts: () => { if (guard) known.guards += 1; else known.killed += 1; if (name) known.names.push(name); } }) && rises(bad(), at); mind.scare(at, { how: "shot", r: 24, seconds: 20 }); return true;
    },
    /** A high person is hit. "shield", "hurt" or "dead". */
    high(one, harm) { if (one.state !== "stands" && one.state !== "backs") return ""; one.beams ??= rules.shield.beam; one.state = "backs"; known.attacked ||= one.id; const through = one.shield.hit(harm); deed(5, one, { sure: true }); (one.escort || []).forEach((it, n) => { const g = guards.get(it); if (!g) return; if (!g.on || g.post) Object.assign(g, { on: true, post: null, stands: 5 + 4 * dice(), covers: n < 2 ? one : null, side: n % 2 ? 1 : -1 }); }); if (!through) return "shield"; one.health -= through; if (one.health > 0) return "hurt"; one.state = "down"; known.died.push(one.id); tell("died", { one }); return "dead"; },
    /** A drone is hit: true if it falls. */ drone(one, harm) { if (!drones.hurt(one, harm)) return false; owed.push({ what: "drones", in: rules.more }); count.drones += 1; return true; },
    /** He puts up his hands, or takes them down again. */ gives(on) { if (over || (on && !step)) return; hands = on; handsFor = 0; slow = 0; tell("hands", { on }); },
    /** He is somewhere else at once (a train, a teleporter): whoever was after him is left behind. */ jumped() { guards.clear(); drones.clear(); owed.length = 0; count.guards = count.drones = 0; seen = false; for (const one of highs) one.escort = null; },
    /** He has left the city: with a price on his head, if they were looking for him. */ leaves() { if (step) ends("away"); },
    /** It is over and written down: everything from the beginning. */ again() { lets(); step = 0; warned = null; used = 0; health = me.health; over = null; hands = false; unseen.length = 0; owed.length = 0; count.guards = count.drones = 0; Object.assign(known, { killed: 0, guards: 0, names: [], attacked: "", died: [] }); for (const one of highs) if (one.state === "backs") one.state = "stands"; for (const one of highs) { one.escort = null; one.beams = null; one.house = null; } },
    step_(dt) {
      seconds += dt; unhurt += dt; if (unhurt > me.after) health = Math.min(me.health, health + me.each * dt); if ((minds -= dt) < 0) { minds = 2; escorts(); } for (const one of highs) { one.shield.step(dt); if (one.beams !== null && one.state === "backs" && (one.beams -= dt) <= 0) { one.state = "gone"; tell("beam", { one }); } if (one.state === "backs") withdraws(one, dt); } drones.step(dt, hands || step ? { x: last.x, y: last.y, z: last.z } : last); if (over) return;
      for (let n = unseen.length - 1; n >= 0; n -= 1) if (unseen[n].till < seconds) { const [one] = unseen.splice(n, 1); one.puts(); rises(Math.max(one.to, bad()), one.at); }
      if ((looks -= dt) < 0) { looks = 0.4; if (step) { const eyes = [...guards].some(([, g]) => g.on && g.sees) || drones.all.some((one) => one.state === "flies" && one.sees); seen = eyes; if (!eyes && him.armed && witnessed(him, false)) spots(); } if (him.armed) mind.scare({ x: him.x, z: him.z }, { how: "gun" }); }
      if (!step) {
        const drawn = him.armed && (warned !== null || witnessed(him, false)); if (drawn) { used += dt; if (warned === null) { tell("warn", { left: rules.warn - used }); const [one] = mind.guards(1, him); if (one) leads(one, { on: false }); } warned = Math.max(0, rules.warn - used); freed = 4; if (used >= rules.warn) rises(1, him); }
        else { used = Math.max(0, used - dt); if (warned !== null && !him.armed) { warned = null; tell("calm"); } if (freed > 0 && (freed -= dt) <= 0) for (const [one, g] of [...guards]) if (!g.post) { mind.free(one); guards.delete(one); } } return;
      }
      calls(dt); if (seen) lost = 0; else if ((lost += dt) >= rules.lost) { ends("away"); return; }
      for (const one of drones.all) { if (one.state !== "flies") continue; if ((one.look_ = (one.look_ || 0) - dt) < 0) { one.look_ = 0.25; const d = Math.hypot(one.x - him.x, one.y - him.y - 1, one.z - him.z); one.sees = d < SIGHT && open(one.x, one.y, one.z, him.x, him.y + 1.2, him.z); if (one.sees) spots(); } if (hands || !one.sees || (one.next -= dt) > 0) continue; const d = Math.hypot(one.x - him.x, one.y - him.y - 1, one.z - him.z); if (d > UNARMED + 6) continue; one.next = 0.7 + 0.25 * dice(); one.lit = 1; bolt([one.x, one.y - 0.12, one.z], one, d, rules.harm.drone); }
      if (hands) { if (him.armed) { api.gives(false); return; } const near = nearest(); slow += dt; if ((near && (off(near) < REACHES || /* (as near as they can come to where he stands) */ (off(near) < 9 && near.v < 0.1))) || slow > TIRES) handsFor += dt; else handsFor = 0; if (handsFor > HELD) ends("gaveUp"); }
    },
    dispose() { lets(); },
  };
  return api;
};
