/*! Open Historia — made worlds: what stands in the way of somebody walking © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Pure. What walk/solid.js is for a city with an edge, this is for a world without one: it asks what stands near by, wherever that is. What is solid stops him: rounds and boxes that every shape
// has beside it (kit.js), so that whatever looks solid is. Up on the terraces and ways the rails do. It gives what walk/walker.js asks for.
import { ROW } from "./spread.js";

const CELL = 8, RAIL = 0.42, UP = -1.2, /* (So wide somebody may be who asks.) */ ROOM = 1.6, TIMES = 16;
/** `land`: land.js's; `wide(name)`: what of a shape is solid, in its own measures, turned and widened with it. 0: nothing; a number: a round in its middle, so many times its width; or a list, each either
 *  a round [x, z, r, up] or a box { x, z, w, d, turn, y, high }: `w` and `d` half as wide and half as deep, `y` where it begins (`up` too), `high` how high it goes in metres (else as high as a man cannot jump); `grows`: `y` and `high` grow with the shape. */
export const createStops = (land, wide) => {
  const cells = new Map(), landed = new Set(), key = (i, j) => `${i},${j}`;
  const spread = (one, r, tell) => { const o = r + ROOM; for (let i = Math.floor((one.x - o) / CELL); i <= Math.floor((one.x + o) / CELL); i += 1) for (let j = Math.floor((one.z - o) / CELL); j <= Math.floor((one.z + o) / CELL); j += 1) tell(key(i, j), one); };
  /** What of a shape is solid where it stands: [x, y, z, turn, wide, tall]. */
  const stands = (k, [x, y, z, turn = 0, w = 1, tall = 1], tell) => {
    if (!k) return; const top = y + Math.max(1.2, tall); if (typeof k === "number") { spread({ x, z, y, r: w * k, high: top }, w * k, tell); return; } const c = Math.cos(turn), s = Math.sin(turn);
    for (const row of k) {
      if (Array.isArray(row)) { const [a, b, r, up = 0] = row; spread({ x: x + (a * c - b * s) * w, z: z + (a * s + b * c) * w, y: y + up, r: r * w, high: top + up }, r * w, tell); continue; }
      const { x: a, z: b, w: half, d, turn: own = 0, y: low = 0, high: over = 0, grows = false } = row, up = low * (grows ? tall : 1), high = over * (grows ? tall : 1); spread({ x: x + (a * c - b * s) * w, z: z + (a * s + b * c) * w, y: y + up, w: half * w, d: d * w, c: Math.cos(turn + own), s: Math.sin(turn + own), high: over ? y + high : top + up }, Math.hypot(half, d) * w, tell);
    }
  };
  const each = (list, name, tell) => { const k = wide(name); if (k) for (let n = 0; n < list.length; n += ROW) stands(k, list.subarray(n, n + 6), tell); };
  /** Out of one of them, the shortest way: whether he was in it. */
  const out = (one, to, r) => {
    const dx = to.x - one.x, dz = to.z - one.z; if (one.r !== undefined) { const d = Math.hypot(dx, dz), least = one.r + r; if (d >= least) return false; if (d > 1e-4) { to.x = one.x + (dx * least) / d; to.z = one.z + (dz * least) / d; } else to.x = one.x + least; return true; }
    const { c, s, w, d } = one, a = c * dx + s * dz, b = c * dz - s * dx, pa = Math.abs(a) - w, pb = Math.abs(b) - d; if (pa >= r || pb >= r) return false; let na = a, nb = b;
    if (pa > 0 && pb > 0) { const l = Math.hypot(pa, pb); if (l >= r) return false; na = Math.sign(a) * (w + (pa * r) / l); nb = Math.sign(b) * (d + (pb * r) / l); } else if (pa > pb) na = Math.sign(a || 1) * (w + r); else nb = Math.sign(b || 1) * (d + r);
    to.x = one.x + c * na - s * nb; to.z = one.z + s * na + c * nb; return true;
  };
  const railed = (to, y) => {
    // (Up there he stays on what is paved or on planks, unless the ground beside it lies as high.)
    for (let n = 0; n < 3; n += 1) { const off = land.besides(to.x, to.z) + RAIL; if (off <= 0 || land.height(to.x, to.z) > y - 0.7) return; const e = 0.05, gx = land.besides(to.x + e, to.z) - land.besides(to.x - e, to.z), gz = land.besides(to.x, to.z + e) - land.besides(to.x, to.z - e), l = Math.hypot(gx, gz) || 1; to.x -= (gx / l) * off; to.z -= (gz / l) * off; }
  };
  // (The walls of houses in rows: towns.js `places`.)
  const walled = (to, r, y) => { const { towns } = land; if (!towns.say) return; for (const town of towns.near(to.x, to.z)) for (const here of town.places) { if (Math.hypot(to.x - town.x - here.x, to.z - town.z - here.z) > here.r) continue; for (const one of here.walls) { if (y > one.high) continue; const dx = to.x - town.x - one.x, dz = to.z - town.z - one.z, c = Math.cos(one.turn), s = Math.sin(one.turn), a = c * dx + s * dz, b = -s * dx + c * dz, pa = one.w + r - Math.abs(a), pb = one.d + r - Math.abs(b); if (pa <= 0 || pb <= 0) continue; if (pa < pb) { const k = Math.sign(a || 1) * pa; to.x += c * k; to.z += s * k; } else { const k = Math.sign(b || 1) * pb; to.x -= s * k; to.z += c * k; } } } };
  return {
    /** What has come to stand there, and what has gone: spread.js's lists. */
    add(own, rows) { for (const [name, list] of rows) each(list, name, (at, one) => { if (!cells.has(at)) cells.set(at, []); cells.get(at).push({ ...one, own }); }); },
    /** Before each picture: nothing has come down here; then `lands` with whatever flies: what of it is low and near `eye` is solid too, from its belly outwards while it sinks. */
    lifts() { landed.clear(); },
    lands(name, list, many, eye) { const k = wide(name); if (k) for (let n = 0; n < many * ROW; n += ROW) if (list[n + 4] > 0 && Math.abs(list[n + 1] - eye.y) < 16 && Math.hypot(list[n] - eye.x, list[n + 2] - eye.z) < 40) stands(k, list.subarray(n, n + 6), (_, one) => landed.add(one)); },
    /** Out from under what comes down on him, also while he stands still. */
    makesRoom(me, r, dt) { if (!landed.size) return; const to = this.clear(me.x, me.z, r, me.y), dx = to.x - me.x, dz = to.z - me.z, k = Math.min(1, (5 * dt) / (Math.hypot(dx, dz) || 1)); me.x += dx * k; me.z += dz * k; },
    /** What stands there for good: [{ x, z, y, r, high }], or with `w` and `d`, half as wide and half as deep, a box. */
    fixed(rings) { for (const { x, z, y = 0, r, w, d, high = 2.2 } of rings) spread(r === undefined ? { x, z, y, w, d, c: 1, s: 0, high } : { x, z, y, r, high }, r ?? Math.hypot(w, d), (at, one) => { if (!cells.has(at)) cells.set(at, []); cells.get(at).push({ ...one, own: "fixed" }); }); },
    drop(own, rows) { for (const [name, list] of rows) each(list, name, (at) => { const left = (cells.get(at) || []).filter((one) => one.own !== own); if (left.length) cells.set(at, left); else cells.delete(at); }); },
    /** `loose` is walk/walker.js's, for somebody in the air: here it is the same for him. `rails`: false for what flies: nothing holds it back over water. */
    clear(x, z, r, y = 0, loose = false, rails = true) {
      const held = rails && y > UP, near = (to) => { const here = cells.get(key(Math.floor(to.x / CELL), Math.floor(to.z / CELL))) || []; return landed.size ? [...here, ...landed] : here; }, over = (one) => y <= one.high && y + 1.8 >= one.y;
      // (Out of one thing he may come into the next, or over a rail: so a few times round, until nothing pushes any more.)
      const free = (to, wide) => { let moved = true; for (let turn = 0; turn < TIMES && moved; turn += 1) { moved = false; for (const one of near(to)) if (over(one) && out(one, to, wide - 1e-6)) moved = true; walled(to, wide, y); if (held && (moved || !turn)) { const { x: a, z: b } = to; railed(to, y); if (Math.abs(to.x - a) + Math.abs(to.z - b) > 1e-4) moved = true; } } return !moved; };
      // (Where a little more room would have him elsewhere, or nowhere, it is too narrow for him: `tight` says so, and walk/walker.js doesn't let him in. Else he could slip into a chink and not come out again.)
      const to = { x, z }, more = { x, z }; free(to, r); more.x = to.x; more.z = to.z; if (!free(more, r + 0.03) || Math.hypot(more.x - to.x, more.z - to.z) > 0.15) to.tight = true; return to;
    },
    /** Where the way of a shot first meets one of these, as a part of it (0 to 1); 1: nothing. How high most of them go is not known here: shots.js asks what is drawn as well. */
    struck(ax, ay, az, bx, by, bz) {
      const dx = bx - ax, dy = by - ay, dz = bz - az, l = Math.hypot(dx, dz), many = Math.ceil(l / 3), asked = new Set(); let best = 1; const high = (one, t) => { const y = ay + dy * t; return y >= one.y && y <= one.high; };
      for (let n = 0; n <= many; n += 1) { const t = many ? n / many : 0; for (const one of cells.get(key(Math.floor((ax + dx * t) / CELL), Math.floor((az + dz * t) / CELL))) || []) {
        if (asked.has(one)) continue; asked.add(one); const px = ax - one.x, pz = az - one.z; let t0, t1;
        if (one.r !== undefined) { const a = dx * dx + dz * dz, b = px * dx + pz * dz, c = px * px + pz * pz - one.r * one.r, q = b * b - a * c; if (a < 1e-9 || q <= 0) continue; t0 = (-b - Math.sqrt(q)) / a; t1 = (-b + Math.sqrt(q)) / a; }
        else { const { c, s, w, d } = one, oa = c * px + s * pz, ob = c * pz - s * px, da = c * dx + s * dz || 1e-12, db = c * dz - s * dx || 1e-12, a0 = (-w - oa) / da, a1 = (w - oa) / da, b0 = (-d - ob) / db, b1 = (d - ob) / db; t0 = Math.max(Math.min(a0, a1), Math.min(b0, b1)); t1 = Math.min(Math.max(a0, a1), Math.max(b0, b1)); if (t0 > t1) continue; }
        /* (Whoever stands in one of them shoots out of it; whoever is over it or under it, not.) */ if (t0 < 0 && !high(one, 0)) t0 = 0; if (t0 < 0 || t0 >= best || t1 < 0) continue; if (high(one, t0)) best = t0; else { const over = ((dy < 0 ? one.high : one.y) - ay) / (dy || 1e-12); if (over > t0 && over < t1 && over < best) best = over; }
      } }
      return best;
    },
    /** (walk/walker.js: things stand here as they come, so there are chinks between them.) */ pockets: true,
    floor: () => -Infinity, over: () => false,
  };
};
