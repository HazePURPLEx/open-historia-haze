/*! Open Historia — how the loader and the drill machine walk and work in a colony © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The loader carries a case from one end of a line to the other and back, on the landing field; the drill machine goes between two spots where a colony digs and drills at each. They wait
// for whoever stands before them. Nothing of it is kept or counted: it is work one sees, not goods. Metres, x east, z south; turn 0 looks along +z.
import { ACROSS, plotMiddle } from "./plan.js";
import { hash } from "../ground/land.js";
import { CASE, createFigure, DRILLER, LOADER } from "./walkerShapes.js";

const MOST = { loader: 3, driller: 2 }, LONG = { loader: 11, driller: 9 }, SEEN = 190, PLANT = 0.62, LOW = 0.58;
const ease = (v) => { const t = Math.min(1, Math.max(0, v)); return t * t * (3 - 2 * t); }, mix = (a, b, t) => a + (b - a) * t, turned = (a) => Math.atan2(Math.sin(a), Math.cos(a));
/** The straight line one of them works along on a plot, clear of all that stands there: { from: [x, z], turn }, or null. */
export const lineOn = (plot, kind, solid) => {
  const mid = plotMiddle(plot), long = LONG[kind], room = (kind === "loader" ? LOADER : DRILLER).room + 0.25, free = (x, z) => { for (let k = 0; k < 8; k += 1) { const a = (k * Math.PI) / 4; if (solid.taken(x + Math.cos(a) * room, z + Math.sin(a) * room) || solid.taken(x + Math.cos(a) * room * 0.5, z + Math.sin(a) * room * 0.5)) return false; } return !solid.taken(x, z); };
  for (let n = 0; n < 400; n += 1) { const a = hash(n, plot, 181) * 6.283, r = ACROSS * (0.44 + 0.28 * hash(n, plot, 182)), turn = hash(n, plot, 183) * 6.283, x = mid.x + Math.cos(a) * r, z = mid.z + Math.sin(a) * r, dx = Math.sin(turn), dz = Math.cos(turn); if (Math.hypot(x + dx * (long + 1) - mid.x, z + dz * (long + 1) - mid.z) > ACROSS * 0.74) continue; let good = true; for (let d = -1.2; good && d <= long + 1.2; d += 0.4) good = free(x + dx * d, z + dz * d); if (good) return { from: [x, z], turn }; }
  return null;
};
/** Which plots have one: [{ kind, plot, line }]. The drill machine is where there is a mine, a building site or, without either, a works. */
export const worksOf = (city, solid) => {
  const at = (what) => city.plots.filter((one) => one.what === what).map((one) => one.at), digs = [...at("mine"), ...at("site")], out = [];
  for (const [kind, plots] of [["loader", at("port")], ["driller", digs.length ? digs : at("works").slice(0, 1)]]) { let had = 0; for (const plot of plots) { if (had >= MOST[kind]) break; const line = lineOn(plot, kind, solid); if (line) { out.push({ kind, plot, line }); had += 1; } } } return out;
};

/** Puts its legs where they belong. `phase`: how far through a pair of steps, 0 to 1; `step`: how long those are now; `low`: how far it bends its knees; `lift`: how high its feet go. */
export const stand = (it, { phase = 0, step = 0, low = 0, lift = 1, lean = 0 }) => {
  const { size, hips, legs } = it, { thigh, shin, sole } = size, beat = Math.cos(phase * Math.PI * 4), going = Math.min(1, step / size.step) * lift, down = low + (0.022 + 0.05 * going) * size.hip + 0.012 * size.hip * beat * going; hips.position.y = size.hip - down; hips.position.x = -0.12 * size.half * Math.sin(phase * Math.PI * 2 + 0.6) * going; hips.rotation.set(lean, 0.09 * Math.sin(phase * Math.PI * 2) * going, 0.03 * Math.sin(phase * Math.PI * 2 + 0.6) * going);
  legs.forEach((leg, n) => {
    const t = (phase + n * 0.5) % 1, swing = t > PLANT ? (t - PLANT) / (1 - PLANT) : 0, z = t <= PLANT ? step * (0.5 - t / PLANT) : step * (ease(swing) - 0.5), up = swing ? Math.sin(swing * Math.PI) * size.lift * lift : 0, toe = swing ? Math.sin(swing * Math.PI) * 0.34 * going - 0.1 * going * swing : 0;
    const dy = hips.position.y - sole - up, d = Math.min(thigh + shin - 1e-3, Math.hypot(dy, z)), way = Math.atan2(z, dy), a = Math.acos((thigh * thigh + d * d - shin * shin) / (2 * thigh * d)), k = Math.PI - Math.acos((thigh * thigh + shin * shin - d * d) / (2 * thigh * shin));
    leg.hip.rotation.x = -(way + a) - lean; leg.knee.rotation.x = k; leg.foot.rotation.x = way + a - k + toe; leg.hip.rotation.y = -hips.rotation.y; leg.hip.rotation.z = -hips.rotation.z;
  });
};
const arm = (one, x, elbow, out = 0) => { one.shoulder.rotation.set(x, 0, one.s * out); one.elbow.rotation.x = elbow; };

/** `stuff`: what the houses are drawn with (scene.js); `calm`: they stand still. */
export const createWalkers = ({ town, city, solid, stuff, calm = false }) => {
  const kept = new Map(), all = worksOf(city, solid).map(({ kind, plot, line }) => {
    const it = createFigure(kind, stuff, kept), end = [line.from[0] + Math.sin(line.turn) * LONG[kind], line.from[1] + Math.cos(line.turn) * LONG[kind]]; town.add(it.group); if (it.case) town.add(it.case);
    return { ...it, plot, ends: [line.from, end], turn: line.turn, x: mix(line.from[0], end[0], 0.35), z: mix(line.from[1], end[1], 0.35), to: 1, does: "go", since: 0, phase: hash(plot, 3, 184), pace: 0, full: 1, spin: 0 };
  });
  const loader = (one, dt, waits) => {
    const { size } = one, [tx, tz] = one.ends[one.to], far = Math.hypot(tx - one.x, tz - one.z); let low = 0, hold = one.full, walks = 0, lift = 1;
    if (one.does === "go") { const want = waits ? 0 : Math.min(size.pace, 0.25 + far * 0.8); one.pace += Math.max(-2.2 * dt, Math.min(1.1 * dt, want - one.pace)); const by = Math.min(far, one.pace * dt); one.x += Math.sin(one.turn) * by; one.z += Math.cos(one.turn) * by; walks = one.pace / size.pace; if (far < 0.02) { one.does = one.full ? "down" : "up"; one.since = 0; one.pace = 0; } }
    else if (one.does === "turn") { const from = one.ends[1 - one.to], want = Math.atan2(tx - from[0], tz - from[1]), left = turned(want - one.turn), by = Math.min(Math.abs(left), 0.9 * dt); if (!waits) one.turn += (left < 0 ? -1 : 1) * by; if (Math.abs(left) < 0.01) { one.turn = want; one.does = "go"; one.since = 0; } lift = 0.55; if (!waits) one.phase = (one.phase + dt * 0.8) % 1; }
    else { const t = one.since / 3; low = LOW * Math.sin(Math.min(1, t) * Math.PI) ** 0.8; if (t >= 0.5) one.full = one.does === "up" ? 1 : 0; hold = one.full; if (t >= 1) { one.since = 0; if (one.does === "down") one.does = "wait"; else { one.does = "turn"; one.to = 1 - one.to; } } }
    if (one.does === "wait") { low = 0; if (one.since > 2.5) { one.does = "up"; one.since = 0; } }
    const step = size.step * Math.min(1, walks); one.phase = (one.phase + (one.does === "go" ? (one.pace * dt * PLANT) / Math.max(0.12, step) : 0)) % 1; const lean = 0.03 + 0.5 * low, deep = low / LOW; stand(one, { phase: one.phase, step, low, lift: one.does === "go" ? Math.min(1, walks * 1.6) : one.does === "turn" ? lift : 0, lean });
    // Arms: before it with a case, swinging without one.
    const grips = one.does === "up" || one.does === "down" ? Math.min(1, Math.min(one.since, 3 - one.since) / 0.7) : 0, near = Math.max(hold, grips); const wave = 0.42 * Math.sin(one.phase * Math.PI * 2) * walks; one.arms.forEach((a, n) => arm(a, mix(0.05 + (n ? -wave : wave), mix(-0.62, -0.5, deep) - lean, near), mix(-0.28, mix(-0.98, -0.12, deep), near), mix(0.1, -0.05, near))); one.chest.rotation.y = 0.07 * Math.sin(one.phase * Math.PI * 2) * walks; one.head.rotation.y = one.does === "wait" ? 0.5 * Math.sin(one.since * 2.4) : 0;
    // (The case hangs in its hands, wherever those are; put down, it stays where it lies.)
    if (hold) { const a = one.arms[0].shoulder.rotation.x + lean, c = a + one.arms[0].elbow.rotation.x, far_ = 0.68 * Math.sin(lean) - 0.42 * Math.sin(a) - 0.5 * Math.sin(c), y = one.hips.position.y + 0.68 * Math.cos(lean) - 0.42 * Math.cos(a) - 0.5 * Math.cos(c) - 0.13; one.lies = [one.x + Math.sin(one.turn) * far_, Math.max(CASE.h, y), one.z + Math.cos(one.turn) * far_, one.turn]; } else if (one.lies) one.lies[1] = Math.max(CASE.h, one.lies[1] - dt);
    one.case.position.set(one.lies[0], one.lies[1], one.lies[2]); one.case.rotation.y = one.lies[3];
  };
  const driller = (one, dt, waits) => {
    const { size } = one, [tx, tz] = one.ends[one.to], far = Math.hypot(tx - one.x, tz - one.z); let walks = 0, lift = 1, digs = 0, step = 0;
    if (one.does === "go") { const want = waits ? 0 : Math.min(size.pace, 0.2 + far * 0.6); one.pace += Math.max(-1.6 * dt, Math.min(0.6 * dt, want - one.pace)); const by = Math.min(far, one.pace * dt); one.x += Math.sin(one.turn) * by; one.z += Math.cos(one.turn) * by; walks = one.pace / size.pace; step = size.step * Math.min(1, walks); one.phase = (one.phase + (one.pace * dt * PLANT) / Math.max(0.18, step)) % 1; lift = Math.min(1, walks * 1.6); if (far < 0.02) { one.does = "dig"; one.since = 0; one.pace = 0; } }
    else if (one.does === "turn") { const from = one.ends[1 - one.to], want = Math.atan2(tx - from[0], tz - from[1]), left = turned(want - one.turn), by = Math.min(Math.abs(left), 0.5 * dt); if (!waits) { one.turn += (left < 0 ? -1 : 1) * by; one.phase = (one.phase + dt * 0.5) % 1; } if (Math.abs(left) < 0.01) { one.turn = want; one.does = "go"; one.since = 0; } lift = 0.5; }
    else { digs = ease(one.since / 1.6) * ease((11 - one.since) / 1.6); lift = 0; if (one.since > 11) { one.does = "turn"; one.to = 1 - one.to; one.since = 0; } }
    one.spin += ((digs > 0.2 ? 9 : 0) - one.spin) * Math.min(1, dt * 1.4); for (const a of one.arms) if (a.drill) a.drill.rotation.y -= one.spin * dt; const shake = digs > 0.95 ? 0.004 * Math.sin(one.since * 61) : 0, low = 0.3 * digs, lean = 0.02 + 0.2 * digs + shake; stand(one, { phase: one.phase, step, low, lift, lean });
    const wave = 0.16 * Math.sin(one.phase * Math.PI * 2) * walks; one.arms.forEach((a, n) => (a.drill ? arm(a, mix(0.1 + wave, -0.5 + shake * 3, digs), mix(-0.75, -0.12, digs), 0.06) : arm(a, mix(0.08 - (n ? wave : 0), 0.24, digs), mix(-0.4, -0.7, digs), 0.08))); one.chest.rotation.y = 0.04 * Math.sin(one.phase * Math.PI * 2) * walks + 0.16 * digs;
  };
  const place = (one) => { one.group.position.set(one.x, 0, one.z); one.group.rotation.y = one.turn; };
  for (const one of all) { (one.kind === "loader" ? loader : driller)(one, 0, true); place(one); }
  return {
    all,
    /** `me`: where he is; `others`: [{ x, z }], everybody else on foot. */
    step(dt, me, others) {
      for (const one of all) {
        const near = Math.hypot(one.x - me.x, one.z - me.z) < SEEN; one.group.visible = near; if (one.case) one.case.visible = near; if (!near || calm) continue; const s = Math.sin(one.turn), c = Math.cos(one.turn), room = one.size.room, waits = [me, ...others].some((who) => { const x = who.x - one.x, z = who.z - one.z, on = x * s + z * c; return one.does === "turn" ? Math.hypot(x, z) < room + 0.8 : on > 0 && on < room + 2.4 && Math.abs(x * c - z * s) < room + 0.4; });
        one.since += dt; (one.kind === "loader" ? loader : driller)(one, dt, waits); place(one);
      }
    },
    /** Where he ends up who would stand at x, z: not in one of them. */
    clear(x, z) { for (const one of all) { const dx = x - one.x, dz = z - one.z, far = Math.hypot(dx, dz); if (far < one.size.room && far > 1e-4) return { x: one.x + (dx / far) * one.size.room, z: one.z + (dz / far) * one.size.room }; } return { x, z }; },
    dispose() { for (const one of all) { one.group.removeFromParent(); one.case?.removeFromParent(); } for (const set of kept.values()) for (const shape of Object.values(set)) shape.dispose(); },
  };
};
