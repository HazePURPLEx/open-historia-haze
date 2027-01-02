/*! Open Historia — people walking along the pavements of a real town © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// A few grown people of the scene maker near him. Each keeps to one side of the street and turns the corner with it, so nobody has to cross a road; where a house stands in the way, or he does, they turn back.
// Nobody of them is in the save and nothing is remembered of them.
import { Group } from "three";
import { v3 } from "../../../SceneMaker/js/move/math.js";
import { Body, FY, LEG, SIZE } from "../../../SceneMaker/js/move/rig.js";
import { newcomer } from "../../../SceneMaker/js/people/newcomer.js";
import { roughly } from "./coarse.js";
import { createCast } from "../people/castOf.js";
import { goes, strideOf } from "../arms/gait.js";
import { hash } from "../ground/land.js";

const OFF = 2, to = v3(), BOTH = ["him", "her"];
const hangFree = (person) => person.root.traverse((mesh) => { if (mesh.isSkinnedMesh) { mesh.bindMode = "detached"; mesh.matrixWorldAutoUpdate = false; mesh.matrixWorld.identity(); mesh.bindMatrixInverse.copy(mesh.bindMatrix).invert(); } if (mesh.isMesh) { mesh.castShadow = mesh.receiveShadow = true; mesh.frustumCulled = false; } });

/** The way along one side of a road and on round the corner. `net`: ways.js netOf; `off(x, z)`: how far the nearest house is. Pure. */
export const createPavements = ({ edges, nodes }, off) => {
  const lines = new Map(), wayOf = (id, on, end) => { const { points } = edges[id], n = points.length, [a, b] = (on > 0) === (end === 0) ? [0, 3] : [n - 3, n - 6], s = end === 0 ? 1 : -1, x = (points[b] - points[a]) * s, z = (points[b + 1] - points[a + 1]) * s, l = Math.hypot(x, z) || 1; return [x / l, z / l]; };
  /** The line for a road, gone along `on` (1 or -1) on the left (`side` 1) or the right of it: [x, z, y, …], or null where one can't walk. */
  const line = (id, on, side) => {
    const key = `${id}/${on}/${side}`; if (lines.has(key)) return lines.get(key); const { points, half, long } = edges[id], many = points.length / 3, out = [], by = side * (half + OFF), room = (k) => (nodes.get(k).length < 2 ? 0 : Math.max(...nodes.get(k).map(([other]) => (other === id ? 0 : edges[other].half))) + OFF), ends = edges[id].ends, [r0, r1] = on > 0 ? [room(ends[0]), room(ends[1])] : [room(ends[1]), room(ends[0])]; let gone = 0, good = long > r0 + r1 + 2;
    for (let n = 1; good && n < many; n += 1) { const a = (on > 0 ? n - 1 : many - n) * 3, b = (on > 0 ? n : many - 1 - n) * 3, dx = points[b] - points[a], dz = points[b + 1] - points[a + 1], l = Math.hypot(dx, dz); if (l < 0.01) continue; const steps = Math.max(1, Math.ceil(l / 3)); for (let m = 0; m <= steps; m += 1) { const at = gone + (l * m) / steps; if (at < r0 || at > long - r1) continue; const t = m / steps, x = points[a] + dx * t + (dz / l) * by, z = points[a + 1] + dz * t - (dx / l) * by; if (off(x, z) < 0.45) { good = false; break; } out.push(x, z, points[a + 2] + (points[b + 2] - points[a + 2]) * t); } gone += l; }
    const made = good && out.length >= 6 ? out : null; lines.set(key, made); return made;
  };
  /** The road round the corner on the same side: [road, which way]. */
  const next = (id, on, side) => { const k = edges[id].ends[on > 0 ? 1 : 0], [vx, vz] = wayOf(id, on, 1); let best = null, most = -Infinity; for (const [other, end] of nodes.get(k)) { const go = end ? -1 : 1; if (other === id && go === -on) continue; const [wx, wz] = wayOf(other, go, 0), left = Math.atan2(vz * wx - vx * wz, vx * wx + vz * wz) * side; if (left > most) { most = left; best = [other, go]; } } return best; };
  return { line, next };
};

/** `scene`: where they are hung; `base`: where the scene maker's files are; `many`: how many at once; `cast`: whom they are made of (people/castOf.js), if more than one crowd is, and then whoever has it lets go of it; `named`: whose faces they have; `dress(who, { shape, look })`: what they have on instead; `ready(group)`: settles once what is hung there can be drawn without a stop (zoom/madeReady.js joinsReady), and only then that one comes. */
export const createStrollers = ({ scene, base, many = 13, cast = null, named = "Passer", dress = (_, its) => its, ready = null }) => {
  const all = [], own = cast ? null : createCast(base); let begun = false, gone = false, net = null, paves = null, near = [], was = null, seed = 1;
  const luck = () => hash((seed += 1), 7, 57), length = (line) => { let sum = 0; for (let n = 3; n < line.length; n += 3) sum += Math.hypot(line[n] - line[n - 3], line[n + 1] - line[n - 2]); return sum; };
  let there = false; const come = async () => {
    let from; try { from = await (cast || own).open(); } catch { there = true; return; } const made = [];
    for (let n = 0; n < many && !gone; n += 1) { const who = BOTH[n % 2], its = dress(who, newcomer(who, `${named} ${n * 7 + 3}`, { age: 21 + Math.floor(hash(n, 3, 58) * 46) })), person = from.create(who, its); await person.settled; if (gone) { person.dispose(); return; } const group = new Group(), body = new Body(who).attach(person); group.add(person.root); group.visible = false; scene.add(group); const one = { person, group, body, x: new Float64Array(SIZE), stand: body.stand, wide: Math.abs(body.l[0].wide), speed: 0, step: hash(n, 1, 58), seconds: n * 3, luck: (n * 0.37 + 0.13) % 1, line: null }; hangFree(person); one.rough = roughly(person.root, 0.035); if (ready) made.push(ready(group).then(() => { if (!gone) all.push(one); else { one.rough.dispose(); person.dispose(); } })); else all.push(one); await new Promise((go) => { setTimeout(go, 0); }); } await Promise.all(made); there = true;
  };
  const start = (one, line, road, s = 0) => { one.line = line; one.road = road; one.long = length(line); one.s = s; one.at = 0; one.gone = 0; };
  const place = (one, him, far0, far1) => { for (let n = 0; n < 24 && near.length; n += 1) { const id = near[Math.floor(luck() * near.length)], on = luck() < 0.5 ? 1 : -1, side = luck() < 0.5 ? 1 : -1, line = paves.line(id, on, side); if (!line) continue; start(one, line, [id, on, side]); one.s = luck() * one.long; walk(one, 0); const d = Math.hypot(one.px - him[0], one.pz - him[1]); if (d < far0 || d > far1 || all.some((other) => other !== one && other.line && Math.hypot(other.px - one.px, other.pz - one.pz) < 3)) { one.line = null; continue; } return; } };
  const walk = (one, by) => {
    one.s += by; const { line } = one; while (one.at < line.length / 3 - 2) { const n = one.at * 3, l = Math.hypot(line[n + 3] - line[n], line[n + 4] - line[n + 1]); if (one.s <= one.gone + l) break; one.gone += l; one.at += 1; } const n = one.at * 3, dx = line[n + 3] - line[n], dz = line[n + 4] - line[n + 1], l = Math.hypot(dx, dz) || 1, t = Math.min(1, (one.s - one.gone) / l); one.px = line[n] + dx * t; one.pz = line[n + 1] + dz * t; one.py = line[n + 2] + (line[n + 5] - line[n + 2]) * t; const want = Math.atan2(dz, dx); one.way ??= want; const off = Math.atan2(Math.sin(want - one.way), Math.cos(want - one.way)); one.way += by ? off * Math.min(1, by * 3) : off;
    if (one.s < one.long) return; const [id, on, side] = one.road, to_ = paves.next(id, on, side), line2 = to_ && paves.line(to_[0], to_[1], side); if (line2) start(one, [one.px, one.pz, one.py, ...line2], [to_[0], to_[1], side]); else back(one);
  };
  const back = (one) => { const [id, on, side] = one.road, line = paves.line(id, -on, -side); if (!line) { one.line = null; return; } let best = 0, least = Infinity; for (let n = 0; n < line.length; n += 3) { const d = Math.hypot(line[n] - one.px, line[n + 1] - one.pz); if (d < least) { least = d; best = n; } } const rest = line.slice(Math.min(best + 3, line.length - 3)); start(one, [one.px, one.pz, one.py, ...rest], [id, -on, -side]); };
  return {
    all, /** They are fetched and dressed now, not when he first comes near. Gives whether all of them are there. */ come() { if (!begun) { begun = true; void come(); } return there; }, get many() { return all.filter(({ line }) => line).length; },
    /** The streets they have: a net, and how far the nearest house is from a spot. */
    over(next, off) { net = next; paves = net ? createPavements(net, off) : null; was = null; near = []; for (const one of all) { one.line = null; one.group.visible = false; } },
    /** `him`: [x, z] on the net's map; `foot`: he stands there; `here(x, z, y, out)`: where that is in the picture. */
    step(dt, him, foot, here) {
      if (!begun) { begun = true; void come(); } if (!net) return; const first = !was; if (first || Math.hypot(was[0] - him[0], was[1] - him[1]) > 25) { was = him; near = net.edges.flatMap(({ points }, id) => { for (let n = 0; n < points.length; n += 3) if (Math.hypot(points[n] - him[0], points[n + 1] - him[1]) < 110) return [id]; return []; }); }
      for (const one of all) {
        if (one.line && Math.hypot(one.px - him[0], one.pz - him[1]) > 95) one.line = null; if (!one.line) { place(one, him, one.shown ? 45 : 5, one.shown ? 90 : 48); one.shown = Boolean(one.line); one.group.visible = one.shown; if (!one.line) continue; }
        const ox = him[0] - one.px, oz = him[1] - one.pz, ahead = foot && ox * Math.cos(one.way) + oz * Math.sin(one.way) > 0 && Math.hypot(ox, oz) < 1.2, want = ahead ? 0 : 1.12 + 0.34 * one.luck; one.speed += Math.max(-3 * dt, Math.min(1.6 * dt, want - one.speed)); if (dt === 0 || first) one.speed = want; one.waits = ahead ? (one.waits || 0) + dt : 0; if (one.waits > 2.5) { back(one); one.waits = 0; if (!one.line) continue; }
        one.rough.far(Math.hypot(ox, oz) > 24); one.seconds += dt; one.step += (one.speed * dt) / strideOf(Math.max(0.3, one.speed)); walk(one, one.speed * dt); if (!one.line) continue; const { x, body, group, person } = one; goes(x, one, one); for (const l of LEG) x[l + FY] = Math.max(0, x[l + FY]); body.x.set(x); body.trunk(); for (let k = 0; k < 2; k += 1) { body.handGoal(to, k); body.arm(k, to); body.leg(k); } body.write();
        const p = here(one.px, one.pz, one.py + 0.14), q = here(one.px + Math.cos(one.way), one.pz + Math.sin(one.way), one.py + 0.14); group.position.set(p[0], p[1], p[2]); group.rotation.y = Math.atan2(q[0] - p[0], q[2] - p[2]); group.updateMatrixWorld(true); person.update?.(dt);
      }
    },
    hide() { for (const one of all) one.group.visible = false; }, show() { for (const one of all) one.group.visible = Boolean(one.line); },
    clear(x, z, r) { for (const one of all) { if (!one.line) continue; const dx = x - one.px, dz = z - one.pz, d = Math.hypot(dx, dz), room = r + 0.28; if (d < room && d > 1e-4) { x += (dx / d) * (room - d); z += (dz / d) * (room - d); } } return [x, z]; },
    dispose() { gone = true; for (const { person, group, rough } of all) { group.removeFromParent(); rough.dispose(); person.dispose(); } all.length = 0; own?.dispose(); },
  };
};
