/*! Open Historia — made worlds: what stands in the way of somebody walking © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Pure. What walk/solid.js is for a city with an edge, this is for a world without one: it asks what stands near by, wherever that is. What is solid stops him: rounds and boxes that every shape
// has beside it (kit.js), so that whatever looks solid is. Up on the terraces and ways the rails do. It gives what walk/walker.js asks for.
import { ROW } from "./spread.js";

// How high a stone he steps onto without a jump, in metres.
const STEP = 0.16, AROUND = Array.from({ length: 8 }, (_, n) => [Math.sin((n * Math.PI) / 4), Math.cos((n * Math.PI) / 4)]);
const CELL = 8, /* (How far down he goes in one step, in metres.) */ CLIFF = 3, /* (So near a wall is in it.) */ THIN = 0.1, EVEN = 0.35, RAIL = 0.42, UP = -1.2, /* (So wide somebody may be who asks.) */ ROOM = 1.6, TIMES = 16;
/** `land`: land.js's; `wide(name)`: what of a shape is solid, in its own measures, turned and widened with it. 0: nothing; a number: a round in its middle, so many times its width; or a list, each either
 *  a round [x, z, r, up] or a box { x, z, w, d, turn, y, high }: `w` and `d` half as wide and half as deep, `y` where it begins (`up` too), `high` how high it goes in metres (else as high as a man cannot jump); `grows`: `y` and `high` grow with the shape.
 *  `tops(name)`: how high a stone is at each spot (tops.js) and whether it is "whole" or "capped": { top, as }, or null for what isn't stone.
 *  `drawn`: drawn.js's, or null: then whatever one sees of a shape stops him, exactly where it is, and what was said by hand counts only for shots, and for shapes in which nothing hard is drawn. */
export const createStops = (land, wide, { tops = () => null, drawn = null } = {}) => {
  const cells = new Map(), landed = new Set(); let moving = true; const key = (i, j) => `${i},${j}`;
  const spread = (one, r, tell) => { const o = r + ROOM; for (let i = Math.floor((one.x - o) / CELL); i <= Math.floor((one.x + o) / CELL); i += 1) for (let j = Math.floor((one.z - o) / CELL); j <= Math.floor((one.z + o) / CELL); j += 1) tell(key(i, j), one); };
  /** What of a shape is solid where it stands: [x, y, z, turn, wide, tall]. */
  const stands = (k, [x, y, z, turn = 0, w = 1, tall = 1], tell) => {
    if (!k) return; const top = y + Math.max(1.2, tall); if (typeof k === "number") { spread({ x, z, y, r: w * k, high: top }, w * k, tell); return; } const c = Math.cos(turn), s = Math.sin(turn);
    for (const row of k) {
      if (Array.isArray(row)) { const [a, b, r, up = 0] = row; spread({ x: x + (a * c - b * s) * w, z: z + (a * s + b * c) * w, y: y + up, r: r * w, high: top + up }, r * w, tell); continue; }
      const { x: a, z: b, w: half, d, turn: own = 0, y: low = 0, high: over = 0, grows = false } = row, up = low * (grows ? tall : 1), high = over * (grows ? tall : 1); spread({ x: x + (a * c - b * s) * w, z: z + (a * s + b * c) * w, y: y + up, w: half * w, d: d * w, c: Math.cos(turn + own), s: Math.sin(turn + own), high: over ? y + high : top + up }, Math.hypot(half, d) * w, tell);
    }
  };
  // (A stone, as it is drawn: how high it is at a spot. What stands on a foot thinner than what it carries keeps its round there; `core`: how wide it is to a shot.)
  const put = ([x, y, z, turn, w, tall], { top, as }, k, tell) => { const r = top.r * w; spread({ x, z, y, r, high: y + top.high * tall, c: Math.cos(turn), s: Math.sin(turn), w, tall, top, whole: as === "whole", core: as === "whole" && typeof k === "number" ? k * w : 0 }, r, tell); };
  const topAt = (one, x, z) => { const dx = x - one.x, dz = z - one.z; if (dx * dx + dz * dz > one.r * one.r) return -Infinity; return one.y + one.top.at((dx * one.c + dz * one.s) / one.w, (dz * one.c - dx * one.s) / one.w) * one.tall; };
  const here = (x, z) => cells.get(key(Math.floor(x / CELL), Math.floor(z / CELL))) || [];
  const seen = (list, name, tell) => { const far = drawn.span(name); if (far) for (let n = 0; n < list.length; n += ROW) { const w = list[n + 4], turn = list[n + 3]; if (w > 0.02) spread({ name, x: list[n], y: list[n + 1], z: list[n + 2], c: Math.cos(turn), s: Math.sin(turn), wide: w, tall: list[n + 5] }, far * w, tell); } };
  const each = (list, name, tell) => { const k = wide(name), stone = tops(name); if (k || stone) for (let n = 0; n < list.length; n += ROW) { const its = list.subarray(n, n + 6); if (stone) put(its, stone, k, tell); if (k && stone?.as !== "whole") stands(k, its, drawn?.stops(name, list[n + 5]) ? (at, one) => tell(at, { ...one, shots: true }) : tell); } if (drawn) seen(list, name, tell); };
  // (Out of a stone to the side where there is less of it, a little at a time; where that doesn't help he may not go there at all.)
  const outOf = (one, to, r, y) => {
    for (let turn = 0; turn < 10; turn += 1) { let ux = 0, uz = 0, many = topAt(one, to.x, to.z) > y + STEP ? 1 : 0; for (const [a, b] of AROUND) if (topAt(one, to.x + a * r * 0.5, to.z + b * r * 0.5) > y + STEP) { ux -= a; uz -= b; many += 1; } if (!many) return turn > 0; const l = Math.hypot(ux, uz); if (l < 0.1) break; to.x += (ux / l) * 0.05; to.z += (uz / l) * 0.05; }
    to.x += 1; to.tight = true; return false;
  };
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
  const floor = (x, z, y = 0) => { let high = -Infinity; if (!drawn) { for (const one of here(x, z)) if (one.top && one.high > high) { const h = topAt(one, x, z); if (h > high && (one.whole || h <= y + STEP)) high = h; } return high; } for (const one of here(x, z)) if (one.name) high = Math.max(high, drawn.floor(one, x, z, y)); if (high > -1e9) { /* (On what is laid to be walked on, a stair or a deck, the way itself has the last word: it goes up evenly.) */ const tread = (a, b) => land.tread?.(a, b, y) ?? -Infinity, laid = tread(x, z), off = Math.abs(laid - high); /* (Where it is flat a step that lies on it counts, and only what is as low as a board doesn't.) */ if (off < EVEN && (off < 0.08 || Math.abs(tread(x + 0.2, z) - laid) > 0.02 || Math.abs(tread(x, z + 0.2) - laid) > 0.02)) return -Infinity; } return high; };
  /** Whether the way from one place to the next, both free, goes through something that is drawn: when one thing pushes him into another he must not come out behind it. */
  const crosses = (ax, az, bx, bz, y) => {
    const l = Math.hypot(bx - ax, bz - az), many = Math.ceil(l / 0.05), least = (x, z) => { let far = 1; for (const one of cells.get(key(Math.floor(x / CELL), Math.floor(z / CELL))) || []) if (one.name) far = Math.min(far, drawn.away(one, x, z, y)); return far; }; if (!drawn || least(ax, az) < THIN) return false; for (let n = 1; n <= many; n += 1) if (least(ax + ((bx - ax) * n) / many, az + ((bz - az) * n) / many) < THIN) return true; return false;
  };
  /** Whether nobody steps from y down to `then` there: over the edge of a cliff, or through a gap into something hollow. */
  const falls = (x, z, y, then) => { if (!drawn || y - then < 1.2) return false; if (y - then > CLIFF) return true; for (const one of cells.get(key(Math.floor(x / CELL), Math.floor(z / CELL))) || []) if (one.name && drawn.lid(one, x, z) > y + 0.4) return true; return false; };
  return {
    /** What has come to stand there, and what has gone: spread.js's lists. */
    add(own, rows) { for (const [name, list] of rows) each(list, name, (at, one) => { if (!cells.has(at)) cells.set(at, []); cells.get(at).push({ ...one, own }); }); },
    /** What of the things near by is hard, at the height of somebody whose feet are at y: [{ name, x, z, … }] with how far it is from there, up to 0.6 metres. (For tests.) */
    seen: (x, z, y) => (cells.get(key(Math.floor(x / CELL), Math.floor(z / CELL))) || []).filter((one) => one.name).map((one) => ({ one, far: drawn.away(one, x, z, y) })),
    /** Before each picture: nothing has come down here; then `lands` with whatever flies: what of it is low and near `eye` is solid too, from its belly outwards while it sinks. */
    lifts() { landed.clear(); },
    /** As `clear`, but only what always stands there counts: for the ways (doings/way.js), which remember what they were told. A car that has set down for a while isn't in them. */
    still(x, z, r, y) { moving = false; const to = this.clear(x, z, r, y); moving = true; return to; },
    lands(name, list, many, eye) { const k = wide(name); if (k) for (let n = 0; n < many * ROW; n += ROW) if (list[n + 4] > 0 && Math.abs(list[n + 1] - eye.y) < 16 && Math.hypot(list[n] - eye.x, list[n + 2] - eye.z) < 40) stands(k, list.subarray(n, n + 6), (_, one) => landed.add(one)); },
    /** Out from under what comes down on him, also while he stands still. */
    makesRoom(me, r, dt) { if (!landed.size) return; const to = this.clear(me.x, me.z, r, me.y), dx = to.x - me.x, dz = to.z - me.z, k = Math.min(1, (5 * dt) / (Math.hypot(dx, dz) || 1)); me.x += dx * k; me.z += dz * k; },
    /** What stands there for good: [{ x, z, y, r, high }]. */
    fixed(rings) { for (const { x, z, y = 0, r, high = 2.2 } of rings) spread({ x, z, y, r, high }, r, (at, one) => { if (!cells.has(at)) cells.set(at, []); cells.get(at).push({ ...one, own: "fixed" }); }); },
    drop(own, rows) { for (const [name, list] of rows) each(list, name, (at) => { const left = (cells.get(at) || []).filter((one) => one.own !== own); if (left.length) cells.set(at, left); else cells.delete(at); }); },
    /** `loose` is walk/walker.js's, for somebody in the air: here it is the same for him. `rails`: false for what flies: nothing holds it back over water. */
    clear(x, z, r, y = 0, loose = false, rails = true) {
      const held = rails && y > UP, near = (to) => { const here = cells.get(key(Math.floor(to.x / CELL), Math.floor(to.z / CELL))) || []; return landed.size && moving ? [...here, ...landed] : here; }, over = (one) => one.name || (one.top ? one.whole && y < one.high : !one.shots && y <= one.high && y + 1.8 >= one.y), away = (one, to, room) => { if (!one.name) return one.top ? outOf(one, to, room, y) : out(one, to, room); const { x: a, z: b } = to; if (!drawn.out(one, to, room, y)) return false; /* (A lintel or a sill counts for where his feet will be there, a step higher or lower: else he gets in under it and not out again.) */ const own = Math.max(land.height(a, b), land.tread?.(a, b, y) ?? -Infinity, floor(a, b, y)); if (Math.abs(own - y) < 0.06 || Math.abs(own - y) > 0.8) return true; const x1 = to.x, z1 = to.z; to.x = a; to.z = b; if (!drawn.out(one, to, room, own)) return false; to.x = x1; to.z = z1; return true; };
      // (Out of one thing he may come into the next, or over a rail: so a few times round, until nothing pushes any more.)
      const free = (to, wide) => { let moved = true; for (let turn = 0; turn < TIMES && moved; turn += 1) { moved = false; for (const one of near(to)) if (over(one) && away(one, to, wide - 1e-6)) moved = true; if (to.tight) return false; walled(to, wide, y); if (held && (moved || !turn)) { const { x: a, z: b } = to; railed(to, y); if (Math.abs(to.x - a) + Math.abs(to.z - b) > 1e-4) moved = true; } } return !moved; };
      // (Where a little more room would have him elsewhere, or nowhere, it is too narrow for him: `tight` says so, and walk/walker.js doesn't let him in. Else he could slip into a chink and not come out again.)
      const to = { x, z }, more = { x, z }; if (!free(to, r) && to.tight) return to; more.x = to.x; more.z = to.z; if (!free(more, r + 0.03) || Math.hypot(more.x - to.x, more.z - to.z) > 0.15) to.tight = true; return to;
    },
    /** Where the way of a shot first meets one of these, as a part of it (0 to 1); 1: nothing. How high most of them go is not known here: shots.js asks what is drawn as well. */
    struck(ax, ay, az, bx, by, bz) {
      const dx = bx - ax, dy = by - ay, dz = bz - az, l = Math.hypot(dx, dz), many = Math.ceil(l / 3), asked = new Set(); let best = 1; const high = (one, t) => { const y = ay + dy * t; return y >= one.y && y <= one.high; };
      for (let n = 0; n <= many; n += 1) { const t = many ? n / many : 0; for (const one of cells.get(key(Math.floor((ax + dx * t) / CELL), Math.floor((az + dz * t) / CELL))) || []) {
        if (one.name || asked.has(one)) continue; asked.add(one); if (one.top && !one.core) continue; const px = ax - one.x, pz = az - one.z; let t0, t1;
        if (one.r !== undefined) { const a = dx * dx + dz * dz, b = px * dx + pz * dz, c = px * px + pz * pz - (one.core || one.r) ** 2, q = b * b - a * c; if (a < 1e-9 || q <= 0) continue; t0 = (-b - Math.sqrt(q)) / a; t1 = (-b + Math.sqrt(q)) / a; }
        else { const { c, s, w, d } = one, oa = c * px + s * pz, ob = c * pz - s * px, da = c * dx + s * dz || 1e-12, db = c * dz - s * dx || 1e-12, a0 = (-w - oa) / da, a1 = (w - oa) / da, b0 = (-d - ob) / db, b1 = (d - ob) / db; t0 = Math.max(Math.min(a0, a1), Math.min(b0, b1)); t1 = Math.min(Math.max(a0, a1), Math.max(b0, b1)); if (t0 > t1) continue; }
        /* (Whoever stands in one of them shoots out of it; whoever is over it or under it, not.) */ if (t0 < 0 && !high(one, 0)) t0 = 0; if (t0 < 0 || t0 >= best || t1 < 0) continue; if (high(one, t0)) best = t0; else { const over = ((dy < 0 ? one.high : one.y) - ay) / (dy || 1e-12); if (over > t0 && over < t1 && over < best) best = over; }
      } }
      return best;
    },
    /** (walk/walker.js: things stand here as they come, so there are chinks between them.) */ pockets: true,
    /** Whatever stands near a spot, for what is larger than he is: tells each { x, z, r (or w, d, c, s: a box), y, high, whole }, how high it is there, or null where only its round or box counts, and how to ask that of a spot beside it. */
    near(x, z, tell) { for (const one of here(x, z)) tell(one, one.top ? topAt(one, x, z) : null, topAt); },
    crosses, falls, /** Both of them, from a to b and from y to `then`. */ bars: (ax, az, bx, bz, y, then) => falls(bx, bz, y, then) || crosses(ax, az, bx, bz, y),
    /** For walk/walker.js, as its `ground`: the ground, or what is drawn high over it where he is. */
    carries: (ground) => (!drawn ? ground : (x, z, y) => { const low = ground(x, z, y), high = floor(x, z, y); return high > low + 0.9 ? high : low; }),
    /** For walk/walker.js, as its `air`: he stays where he is rather than go over a cliff's edge or through what is drawn. `me`: his; `ground`: as the walker asks for it. */
    stays(me, ground) { let stood = me.y; return (x, z) => { if (!me.air) stood = me.y; if (x === me.x && z === me.z) return { x, z }; return falls(x, z, stood, Math.max(ground(x, z, me.y), floor(x, z, me.y))) || crosses(me.x, me.z, x, z, me.y) ? { x: me.x, z: me.z } : { x, z }; }; },
    /** What he can stand on besides the ground, for somebody whose feet are at y. (Whoever is in the middle of a stone, because it came late, is lifted onto it.) */
    floor, over: () => false,
  };
};
