/*! Open Historia — made worlds: how the large animal of the open sea goes its way © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// It lies on top of the water with its petals open and drifts on; after a minute or two it lays them down, dives, and comes up again further on. Whoever comes slowly may come quite near. Before whoever comes fast it dives early, and waits below until he has gone.
import { clamp, hash, mix } from "../noise.js";
import { EACH } from "./light.js";
import { roundOf } from "./shoals.js";

const TURN = Math.PI * 2, turned = (a) => a - TURN * Math.round(a / TURN), toward = (v, to, by) => v + clamp(to - v, -by, by);
/** `say`: { size: its length in metres, way: [[x, z], …], deep: how far down it dives, speed, up: [least, most] seconds on top, down: the same below, water, first: where on its way it begins, 0 to 1 }. */
export const createRoamer = (say, seed) => {
  const { size, way: points, deep = 9, speed = 1.6, up = [80, 150], down = [30, 55], water = 0 } = say, way = roundOf(points), list = new Float32Array(EACH), p = [0, 0], q = [0, 0], h = (n) => hash(n, 3, seed);
  const middle = points.reduce((sum, [x, z]) => [sum[0] + x / points.length, sum[1] + z / points.length], [0, 0]), reach = Math.max(...points.map(([x, z]) => Math.hypot(x - middle[0], z - middle[1]))) + size;
  const it = { s: (say.first ?? h(1)) * way.long, y: 0, open: 1, dives: false, until: 0, head: 0, bend: 0, pace: speed, nose: 0, go: h(2), turns: 0, last: 1e9, ex: 0, ez: 0 }; let begun = false;
  const lay = (t, dim) => { way.at(it.s, p); list[0] = p[0]; list[1] = water + it.y + 0.006 * size * Math.sin(t * 0.5) * clamp(1 + it.y); list[2] = p[1]; list[3] = it.head; list[4] = it.nose + 0.012 * Math.sin(t * 0.43 + 1); list[5] = it.bend; list[6] = size * dim; list[7] = it.go; list[8] = it.open; list[9] = h(4); list[10] = water; list[11] = clamp((it.pace - speed) / speed); };
  const heads = () => { way.at(it.s - 1, p); way.at(it.s + 1, q); return Math.atan2(q[0] - p[0], p[1] - q[1]); };
  return {
    list, many: 1, middle, reach, water, it, size, sleep() { it.last = 1e9; },
    step(t, dt, _fears, _count, dim, eye) {
      if (!begun || dt > 0.5 || dt < 0) { if (!begun) { begun = true; it.head = heads(); } it.until = Math.max(it.until, t + mix(up[0], up[1], h(5)) * 0.6); it.last = 1e9; lay(t, dim); return; } if (dt === 0) return;
      // (How soon he would be there, as fast as he comes now: nobody is faster than 60 m/s, that was a jump. Its own way doesn't count. Whoever looks down from a hill isn't near.)
      way.at(it.s, p); const off = Math.max(0, Math.hypot(p[0] - eye.x, p[1] - eye.z) - size * 0.42), near = Math.abs(eye.y - water) < 9, away = Math.hypot(p[0] - eye.x, p[1] - eye.z) || 1, comes = it.last < 1e8 ? ((eye.x - it.ex) * (p[0] - eye.x) + (eye.z - it.ez) * (p[1] - eye.z)) / away / dt : 0, soon = near && (off < size * 0.20 || (comes > 4 && comes < 60 && off / comes < 4.5)); it.last = off; it.ex = eye.x; it.ez = eye.z;
      if (!it.dives && (soon || t > it.until)) { it.dives = true; it.turns += 1; it.until = t + mix(down[0], down[1], hash(it.turns, 6, seed)); } else if (it.dives && t > it.until && !(near && off < size * 1.4)) { it.dives = false; it.turns += 1; it.until = t + mix(up[0], up[1], hash(it.turns, 7, seed)); }
      // (First the petals, then the body; and the other way round when it comes up.)
      // (Quicker when somebody is right beside it, so that no boat goes through its petals.)
      const quick = near && off < size * 0.35 ? 1 : 0; it.open = toward(it.open, it.dives ? 0 : it.y > -0.6 ? 1 : 0, dt * (it.dives ? 0.30 + 0.60 * quick : 0.11)); const to = it.dives ? (it.open < 0.25 ? -deep : 0) : 0, was = it.y, sinks = it.dives ? 2.0 + 1.6 * quick : 1.1; it.y += clamp((to - it.y) * 0.55, -sinks, sinks) * dt; if (!it.dives && it.y > -0.02) it.y = 0; it.nose += (clamp((it.y - was) / dt / 7, -0.16, 0.16) - it.nose) * (1 - Math.exp(-dt * 0.9));
      it.pace += ((it.dives ? speed * (near && off < 90 ? 3.2 : 2.2) : speed) - it.pace) * (1 - Math.exp(-dt * 0.5)); it.s = (it.s + it.pace * dt) % way.long; it.go = (it.go + dt * (0.16 + 0.10 * it.pace / speed)) % 640; const want = heads(), by = turned(want - it.head) * (1 - Math.exp(-dt * 0.8)); it.head += by; it.bend += (clamp((by / dt) * -2.2, -0.5, 0.5) - it.bend) * (1 - Math.exp(-dt * 0.7)); lay(t, dim);
    },
  };
};
