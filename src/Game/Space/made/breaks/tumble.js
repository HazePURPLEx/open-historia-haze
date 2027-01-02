/*! Open Historia — the Fate Engine: pieces that fly, fall, knock against each other, roll and come to rest © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Pure. Stiff bodies, sixty times two a second. Each piece is known by how far it goes in 26 ways (cut.js WAYS) and by up to fourteen of its corners: a corner that is under the ground, or inside another piece, is pushed out of it, and rubs there.
// A piece that has lain still for half a second sleeps and costs nothing until something knocks against it. Never more than `most` are awake: then the slowest are laid to rest where they are nearest the ground.
import { WAYS } from "./cut.js";

const STEP = 1 / 120, RUB = 0.72, SLEEPS = 0.55, ALONG = new Float32Array(WAYS.flat()), CELL = 1.6;
const turned = (q, x, y, z, out) => { const [a, b, c, w] = q, tx = 2 * (b * z - c * y), ty = 2 * (c * x - a * z), tz = 2 * (a * y - b * x); out[0] = x + w * tx + b * tz - c * ty; out[1] = y + w * ty + c * tx - a * tz; out[2] = z + w * tz + a * ty - b * tx; return out; };
const back = (q, x, y, z, out) => { const [a, b, c, w] = q, tx = 2 * (c * y - b * z), ty = 2 * (a * z - c * x), tz = 2 * (b * x - a * y); out[0] = x + w * tx + c * ty - b * tz; out[1] = y + w * ty + a * tz - c * tx; out[2] = z + w * tz + b * tx - a * ty; return out; };
/** Where a line first meets one of them: { far, n }, or null. `b`: { at, turn, out, wide }. */
export const rayOf = (b, from, way, far) => {
  const dx = from[0] - b.at[0], dy = from[1] - b.at[1], dz = from[2] - b.at[2], m = -(dx * way[0] + dy * way[1] + dz * way[2]); if (m < -b.wide || m - b.wide > far || dx * dx + dy * dy + dz * dz - m * m > b.wide * b.wide) return null; const a_ = back(b.turn, dx, dy, dz, [0, 0, 0]), b_ = back(b.turn, way[0], way[1], way[2], [0, 0, 0]); let t0 = 0, t1 = far, side = -1;
  for (let k = 0; k < 26; k += 1) { const at = a_[0] * ALONG[k * 3] + a_[1] * ALONG[k * 3 + 1] + a_[2] * ALONG[k * 3 + 2] - b.out[k], go = b_[0] * ALONG[k * 3] + b_[1] * ALONG[k * 3 + 1] + b_[2] * ALONG[k * 3 + 2]; if (Math.abs(go) < 1e-9) { if (at > 0) return null; continue; } const t = -at / go; if (go < 0) { if (t > t0) { t0 = t; side = k; } } else if (t < t1) t1 = t; if (t0 > t1) return null; }
  return side < 0 ? null : { far: t0, n: turned(b.turn, ALONG[side * 3], ALONG[side * 3 + 1], ALONG[side * 3 + 2], [0, 0, 0]) };
};
/** `ground(x, z)`; `pull`: how strongly the world pulls, in metres a second a second; `lands(body, [x, y, z], how hard)`: one has struck the ground. */
export const createTumble = ({ ground, pull = 9.8, most = 150, lands = () => {} }) => {
  const all = new Set(), awake = new Set(), grid = new Map(), a_ = [0, 0, 0], b_ = [0, 0, 0], c_ = [0, 0, 0], d_ = [0, 0, 0]; let rest = 0, now = 0;
  const keyOf = (i, j, k) => ((i + 32768) * 65536 + (j + 32768)) * 1024 + (k & 1023);
  const cellsOf = (b, tell) => { const r = b.wide, p = b.at; for (let i = Math.floor((p[0] - r) / CELL); i <= Math.floor((p[0] + r) / CELL); i += 1) for (let j = Math.floor((p[2] - r) / CELL); j <= Math.floor((p[2] + r) / CELL); j += 1) for (let k = Math.floor((p[1] - r) / CELL); k <= Math.floor((p[1] + r) / CELL); k += 1) tell(keyOf(i, j, k)); };
  const laid = (b) => { cellsOf(b, (key) => { const list = grid.get(key); if (list) list.push(b); else grid.set(key, [b]); b.cells.push(key); }); }, lifted = (b) => { for (const key of b.cells) { const list = grid.get(key); if (!list) continue; const n = list.indexOf(b); if (n >= 0) list.splice(n, 1); if (!list.length) grid.delete(key); } b.cells.length = 0; };
  // A push at a place r from its middle: how much it changes its going and its turning.
  const spins = (b, rx, ry, rz, px, py, pz) => { const tx = ry * pz - rz * py, ty = rz * px - rx * pz, tz = rx * py - ry * px; back(b.turn, tx, ty, tz, d_); d_[0] *= b.slack[0]; d_[1] *= b.slack[1]; d_[2] *= b.slack[2]; turned(b.turn, d_[0], d_[1], d_[2], d_); return d_; };
  const pushed = (b, rx, ry, rz, px, py, pz) => { if (!b.light) return; b.go[0] += px * b.light; b.go[1] += py * b.light; b.go[2] += pz * b.light; const d = spins(b, rx, ry, rz, px, py, pz); b.spin[0] += d[0]; b.spin[1] += d[1]; b.spin[2] += d[2]; };
  const gives = (b, rx, ry, rz, nx, ny, nz) => { if (!b.light) return 0; const d = spins(b, rx, ry, rz, nx, ny, nz); return b.light + (d[1] * rz - d[2] * ry) * nx + (d[2] * rx - d[0] * rz) * ny + (d[0] * ry - d[1] * rx) * nz; };
  // Where two meet, or one meets the ground: pushed apart, a little thrown back, and rubbed.
  const meets = (b, o, x, y, z, nx, ny, nz, deep, hard, soft) => {
    const rx = x - b.at[0], ry = y - b.at[1], rz = z - b.at[2]; let vx = b.go[0] + b.spin[1] * rz - b.spin[2] * ry, vy = b.go[1] + b.spin[2] * rx - b.spin[0] * rz, vz = b.go[2] + b.spin[0] * ry - b.spin[1] * rx, sx = 0, sy = 0, sz = 0; if (o) { sx = x - o.at[0]; sy = y - o.at[1]; sz = z - o.at[2]; vx -= o.go[0] + o.spin[1] * sz - o.spin[2] * sy; vy -= o.go[1] + o.spin[2] * sx - o.spin[0] * sz; vz -= o.go[2] + o.spin[0] * sy - o.spin[1] * sx; }
    const into = vx * nx + vy * ny + vz * nz, want = Math.min(soft, Math.max(0, deep - 0.008) * 14) + (into < -1.1 ? -into * hard : 0); if (into >= want) return 0; const k = gives(b, rx, ry, rz, nx, ny, nz) + (o ? gives(o, sx, sy, sz, nx, ny, nz) : 0); if (!(k > 0)) return 0; const much = (want - into) / k; pushed(b, rx, ry, rz, nx * much, ny * much, nz * much); if (o) pushed(o, sx, sy, sz, -nx * much, -ny * much, -nz * much);
    let tx = vx - into * nx, ty = vy - into * ny, tz = vz - into * nz; const t = Math.hypot(tx, ty, tz); if (t > 1e-4) { tx /= t; ty /= t; tz /= t; const q = gives(b, rx, ry, rz, tx, ty, tz) + (o ? gives(o, sx, sy, sz, tx, ty, tz) : 0), rub = Math.min(t / q, much * RUB); pushed(b, rx, ry, rz, -tx * rub, -ty * rub, -tz * rub); if (o) pushed(o, sx, sy, sz, tx * rub, ty * rub, tz * rub); } return -into;
  };
  const wakes = (b) => { if (!b.fixed && !awake.has(b) && all.has(b)) { awake.add(b); lifted(b); b.still = 0; } }, sleeps = (b) => { awake.delete(b); b.go.fill(0); b.spin.fill(0); laid(b); b.slept = true; };
  const onGround = (b, hard) => {
    const floor = ground(b.at[0], b.at[2]); if (b.at[1] - b.wide > floor + 1.5) { b.low = false; return; } b.low = true; const { points, at, turn } = b; let hit = 0, px = 0, py = 0, pz = 0, lean = null;
    for (let n = 0; n < points.length; n += 3) { turned(turn, points[n], points[n + 1], points[n + 2], a_); const x = at[0] + a_[0], y = at[1] + a_[1], z = at[2] + a_[2], g = ground(x, z); if (y > g + 0.004) continue; if (!lean) { const e = 0.3, gx = ground(at[0] + e, at[2]) - ground(at[0] - e, at[2]), gz = ground(at[0], at[2] + e) - ground(at[0], at[2] - e), l = Math.hypot(gx, 2 * e, gz); lean = [-gx / l, (2 * e) / l, -gz / l]; } const deep = (g - y) * lean[1], v = meets(b, null, x, y, z, lean[0], lean[1], lean[2], deep, hard, 2.6); if (v > hit) { hit = v; px = x; py = g; pz = z; } b.held += 1; }
    if (hit > 1.6 && now - b.struck > 0.12) { b.struck = now; lands(b, [px, py, pz], hit); } /* (Never right through it.) */ if (b.at[1] < floor - b.wide * 0.4) { b.at[1] = floor + 0.02; if (b.go[1] < 0) b.go[1] = 0; }
  };
  // The corners of one in the other.
  const corners = (b, o, soft) => {
    const { points, at, turn } = b, { out } = o; for (let n = 0; n < points.length; n += 3) {
      turned(turn, points[n], points[n + 1], points[n + 2], a_); const x = at[0] + a_[0], y = at[1] + a_[1], z = at[2] + a_[2]; back(o.turn, x - o.at[0], y - o.at[1], z - o.at[2], b_); let least = 1e9, way = -1; for (let k = 0; k < 26; k += 1) { const room = out[k] - (b_[0] * ALONG[k * 3] + b_[1] * ALONG[k * 3 + 1] + b_[2] * ALONG[k * 3 + 2]); if (room <= 0) { way = -1; break; } if (room < least) { least = room; way = k; } } if (way < 0) continue;
      turned(o.turn, ALONG[way * 3], ALONG[way * 3 + 1], ALONG[way * 3 + 2], c_); const [nx, ny, nz] = c_; const v = meets(b, o, x, y, z, nx, ny, nz, least, 0.12, soft); b.held += 1; o.held += 1; if (v > 1.4) wakes(o);
    }
  };
  const near = new Map();
  const step = () => {
    now += STEP; near.clear(); for (const b of awake) { b.go[1] -= pull * STEP; b.held = 0; b.age += STEP; cellsOf(b, (key) => { const list = near.get(key); if (list) list.push(b); else near.set(key, [b]); }); }
    const done = new Set(); for (const [key, list] of near) {
      for (let n = 0; n < list.length; n += 1) { const b = list[n], tell = (o, still) => { const id = b.id < o.id ? b.id * 1e6 + o.id : o.id * 1e6 + b.id; if (done.has(id)) return; done.add(id); const r = b.wide + o.wide, dx = b.at[0] - o.at[0], dy = b.at[1] - o.at[1], dz = b.at[2] - o.at[2]; if (dx * dx + dy * dy + dz * dz > r * r) return; /* (They fitted into each other a moment ago: they are not thrown apart for it.) */ const fresh = b.of === o.of ? Math.min(b.age, still ? 9 : o.age) : 9; if (fresh < 0.12) return; const soft = fresh < 0.8 ? 0.35 : 1.3; corners(b, o, soft); corners(o, b, soft); }; for (let m = n + 1; m < list.length; m += 1) tell(list[m], false); const lying = grid.get(key); if (lying) for (const o of [...lying]) tell(o, true); }
    }
    for (const b of awake) { onGround(b, 0.16); if (b.low) onGround(b, 0); }
    for (const b of awake) {
      const drag = b.low && b.held ? 0.985 : 0.9995; for (let k = 0; k < 3; k += 1) { b.at[k] += b.go[k] * STEP; b.spin[k] *= drag; } const fast = Math.hypot(...b.spin); if (fast > 30) for (let k = 0; k < 3; k += 1) b.spin[k] *= 30 / fast;
      const q = b.turn, [x, y, z] = b.spin, h = STEP / 2, [a, c, d, w] = q; q[0] += h * (x * w + y * d - z * c); q[1] += h * (y * w + z * a - x * d); q[2] += h * (z * w + x * c - y * a); q[3] += h * (-x * a - y * c - z * d); const l = Math.hypot(...q); for (let k = 0; k < 4; k += 1) q[k] /= l;
      const v = Math.hypot(...b.go), ease = 1 + Math.min(3, b.age * 0.25), calm = b.held && v < (0.16 + b.wide * 0.05) * ease && Math.hypot(...b.spin) * b.wide < (0.22 + b.wide * 0.05) * ease; b.still = calm ? b.still + STEP : 0; if (calm) { const k = 0.93; for (let n = 0; n < 3; n += 1) { b.go[n] *= k; b.spin[n] *= k; } } if (b.still > SLEEPS || b.age > 30 || b.at[1] < -1e4) sleeps(b);
    }
  };
  let next = 1;
  return {
    all, awake, wakes,
    /** A piece: `mid` where its middle is; `much` m³; `two`: how it is spread; `out`, `points`: cut.js's; `heavy`: so many times as much as stone; `of`: which thing it was part of. `fixed`: it stays where it is, others knock against it. */
    add({ mid, much, two, out, points, go = [0, 0, 0], spin = [0, 0, 0], of = 0, heavy = 1, fixed = false, turn = [0, 0, 0, 1] }) {
      let wide = 0; for (let n = 0; n < points.length; n += 3) wide = Math.max(wide, Math.hypot(points[n], points[n + 1], points[n + 2])); const mass = Math.max(4e-3, much * heavy), least = wide * wide * 0.06, b = { id: next, at: [...mid], turn: [...turn], go: [...go], spin: [...spin], light: fixed ? 0 : 1 / mass, slack: fixed ? [0, 0, 0] : [1 / (mass * Math.max(least, two[1] + two[2])), 1 / (mass * Math.max(least, two[0] + two[2])), 1 / (mass * Math.max(least, two[0] + two[1]))], out, points, wide, much, of, fixed, cells: [], still: 0, age: 0, held: 0, low: false, struck: -9, slept: fixed }; next += 1; all.add(b); if (fixed) laid(b); else awake.add(b);
      if (awake.size > most) { const slow = [...awake].filter((o) => o.low && o !== b).sort((p, q) => Math.hypot(...p.go) - Math.hypot(...q.go))[0]; if (slow) sleeps(slow); } return b;
    },
    drop(b) { awake.delete(b); lifted(b); all.delete(b); },
    /** Those within so many metres of a place. */ near(at, far) { return [...all].filter((b) => !b.fixed && Math.hypot(b.at[0] - at[0], b.at[1] - at[1], b.at[2] - at[2]) < far + b.wide); },
    /** What lay on or beside a place that has gone finds out whether it still lies. */ stirs(at, far) { for (const b of this.near(at, far)) wakes(b); },
    step(dt) { rest = Math.min(0.06, rest + dt); while (rest >= STEP) { rest -= STEP; if (awake.size) step(); else now += STEP; } },
    /** Where a line first meets a piece: { b, far, n }, or null. */
    ray(from, way, most_) { let best = null; for (const b of all) { if (b.group) continue; const hit = rayOf(b, from, way, best ? best.far : most_); if (hit) best = { b, ...hit }; } return best; },
  };
};
