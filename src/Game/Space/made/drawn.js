/*! Open Historia — made worlds: whatever one sees standing there is solid, worked out from the very shapes that are drawn © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Pure. The rounds and boxes beside a shape (stops.js, kit.js) are said by hand, and by hand something is always forgotten: a sail, a rack, the side of a boat. So here every shape is gone through as it is drawn. What of it lies
// between somebody's shins and his head stops him, exactly where he sees it. For each height at which he can stand beside a thing it is kept as a field: how far it is, from any place, to the nearest hard point of it. So
// asking is one look, and he slides along a round wall as smoothly as along a straight one. What lies lower than that carries him: he steps up on it, and on whatever he jumped onto. Leaves, grass, light and water let him through, and so does whatever the wind moves;
// a plant that is all petals and blades (`sheen`) only stops him at its heart, and carries nobody.
import { OF } from "./net.js";

/** What of him has to have room, from his feet up. (What is lower he steps onto.) */
export const SHIN = 0.42, HEAD = 1.72;
// A field covers a square piece of a shape, MANY cells each way: so none of them takes long, however large the shape is. Feet are taken to stand at every eighth of a metre, and shapes to be as large as the nearest power of GROWS.
const CELL = 0.125, MANY = 48, REACH = 0.62, /* (So far under his feet a floor is looked for.) */ UNDER = 1.3, FEET = 0.125, GROWS = 1.25, KEEP = 3000, SOFT = new Set([OF.leaf, OF.leaves, OF.water, OF.light, OF.sheens]), SWAYS = 0.12, HEART = 0.4, AROUND = Math.ceil(REACH / CELL);
/** What is hard of a net: { at: its points, of: its triangles, three of the points each, those from `solid` on are petals, span: how far from its middle it goes, low, high }, or null where nothing is. */
export const hardOf = (drawn) => { const g = drawn.userData?.hard || drawn; 
  const at = g.attributes.position.array, stuff = g.attributes.stuff?.array, index = g.index.array, of = [], petals = [], wide = [0]; let span = 0, low = 1e9, high = -1e9;
  for (let n = 0; n < index.length; n += 3) { const a = index[n], b = index[n + 1], c = index[n + 2]; if (stuff && (SOFT.has(Math.round(stuff[a * 4])) || Math.min(stuff[a * 4 + 3], stuff[b * 4 + 3], stuff[c * 4 + 3]) > SWAYS)) continue; if (stuff && Math.round(stuff[a * 4]) === OF.sheen) { petals.push(a, b, c); wide[0] = Math.max(wide[0], Math.hypot(at[a * 3], at[a * 3 + 2])); continue; } of.push(a, b, c); for (let k = 0; k < 3; k += 1) { const p = index[n + k] * 3; span = Math.max(span, Math.hypot(at[p], at[p + 2])); low = Math.min(low, at[p + 1]); high = Math.max(high, at[p + 1]); } }
  const solid = of.length; for (let n = 0; n < petals.length; n += 3) { if (Math.max(...[0, 1, 2].map((k) => Math.hypot(at[petals[n + k] * 3], at[petals[n + k] * 3 + 2]))) > wide[0] * HEART) continue; for (let k = 0; k < 3; k += 1) { const p = petals[n + k]; of.push(p); span = Math.max(span, Math.hypot(at[p * 3], at[p * 3 + 2])); low = Math.min(low, at[p * 3 + 1]); high = Math.max(high, at[p * 3 + 1]); } }
  return of.length ? { at: at.slice(), of: new Uint32Array(of), solid, span, low, high, squares: new Map(), fields: new Map(), last: null, got: null } : null;
};
// Which triangles come near each square of `wide` metres: "i,j" → [where in `of`, …].
const squaresOf = (it, wide) => {
  if (it.squares.has(wide)) return it.squares.get(wide); const { at, of } = it, all = new Map(), more = (wide / MANY) * (AROUND + 1); it.squares.set(wide, all);
  for (let n = 0; n < of.length; n += 3) { const a = of[n] * 3, b = of[n + 1] * 3, c = of[n + 2] * 3, i0 = Math.round((Math.min(at[a], at[b], at[c]) - more) / wide), i1 = Math.round((Math.max(at[a], at[b], at[c]) + more) / wide), j0 = Math.round((Math.min(at[a + 2], at[b + 2], at[c + 2]) - more) / wide), j1 = Math.round((Math.max(at[a + 2], at[b + 2], at[c + 2]) + more) / wide); for (let i = i0; i <= i1; i += 1) for (let j = j0; j <= j1; j += 1) { const key = `${i},${j}`; if (!all.has(key)) all.set(key, []); all.get(key).push(n); } } return all;
};
// What of a triangle lies between two heights: its corners one after another, [x, y, z, …]; how many.
const cut = new Float64Array(32), other = new Float64Array(32), over = (from, many, to, high, side) => {
  let k = 0; for (let n = 0; n < many; n += 1) { const a = n * 3, b = ((n + 1) % many) * 3, da = (from[a + 1] - high) * side, db = (from[b + 1] - high) * side; if (da >= 0) { to[k] = from[a]; to[k + 1] = from[a + 1]; to[k + 2] = from[a + 2]; k += 3; } if ((da >= 0) !== (db >= 0)) { const t = da / (da - db); to[k] = from[a] + (from[b] - from[a]) * t; to[k + 1] = high; to[k + 2] = from[a + 2] + (from[b + 2] - from[a + 2]) * t; k += 3; } } return k / 3;
};
/** How high the topmost of its triangles is over a, b, all in its own measures. */
const topmost = (it, side, a, b) => { const { at, of } = it, all = squaresOf(it, side).get(`${Math.round(a / side)},${Math.round(b / side)}`); let high = -Infinity; if (all) for (const n of all) { if (n >= it.solid) continue; const i = of[n] * 3, j = of[n + 1] * 3, k = of[n + 2] * 3, ux = at[j] - at[i], uz = at[j + 2] - at[i + 2], vx = at[k] - at[i], vz = at[k + 2] - at[i + 2], area = ux * vz - uz * vx; if (Math.abs(area) < 1e-9) continue; const px = a - at[i], pz = b - at[i + 2], u = (px * vz - pz * vx) / area, v = (ux * pz - uz * px) / area; if (u < 0 || v < 0 || u + v > 1) continue; high = Math.max(high, at[i + 1] + (at[j + 1] - at[i + 1]) * u + (at[k + 1] - at[i + 1]) * v); } return high; };
const NOTHING = { far: null, top: null }, HALF = AROUND * 2 + 2, SIDE = MANY * 2 + HALF * 2 + 1, there = new Uint8Array(SIDE * SIDE);
/** How far it is from everywhere in the square i, j of a shape to the nearest of it that is hard between two heights: a list of (MANY + 1)² numbers in the shape's own measures, up to REACH; and how high it is there, up to `from` and not lower than `under`, or NaN: { far, top }, each null where there is nothing. `wide`: how large it stands there. */
export const fieldOf = (it, from, to, wide, i, j, under = from) => {
  const { at, of } = it, cell = CELL / wide, fine = cell / 2, all = squaresOf(it, cell * MANY).get(`${i},${j}`); if (!all) return NOTHING; const x0 = (i - 0.5) * cell * MANY, z0 = (j - 0.5) * cell * MANY; let some = false, top = null; const row = MANY + 1;
  const put = (x, z) => { const a = Math.round((x - x0) / fine) + HALF, b = Math.round((z - z0) / fine) + HALF; if (a < 0 || b < 0 || a >= SIDE || b >= SIDE) return; if (!some) { there.fill(0); some = true; } there[b * SIDE + a] = 1; };
  for (const n of all) {
    const a = of[n] * 3, b = of[n + 1] * 3, c = of[n + 2] * 3, ya = at[a + 1], yb = at[b + 1], yc = at[c + 1]; if (n < it.solid && under < from && Math.min(ya, yb, yc) <= from && Math.max(ya, yb, yc) >= under) {
      const ax = (at[a] - x0) / cell, az = (at[a + 2] - z0) / cell, ux = (at[b] - x0) / cell - ax, uz = (at[b + 2] - z0) / cell - az, vx = (at[c] - x0) / cell - ax, vz = (at[c + 2] - z0) / cell - az, area = ux * vz - uz * vx;
      if (Math.abs(area) > 1e-9) for (let q = Math.max(0, Math.ceil(az + Math.min(0, uz, vz))), q1 = Math.min(MANY, az + Math.max(0, uz, vz)); q <= q1; q += 1) for (let o = Math.max(0, Math.ceil(ax + Math.min(0, ux, vx))), o1 = Math.min(MANY, ax + Math.max(0, ux, vx)); o <= o1; o += 1) { const px = o - ax, pz = q - az, u = (px * vz - pz * vx) / area, v = (ux * pz - uz * px) / area; if (u < -1e-6 || v < -1e-6 || u + v > 1.000001) continue; const y = ya + (yb - ya) * u + (yc - ya) * v; if (y > from || y < under) continue; top ||= new Float32Array(row * row).fill(NaN); const w = q * row + o; if (!(top[w] >= y)) top[w] = y; }
    }
    if ((ya < from && yb < from && yc < from) || (ya > to && yb > to && yc > to)) continue;
    for (let m = 0; m < 3; m += 1) { cut[m] = at[a + m]; cut[3 + m] = at[b + m]; cut[6 + m] = at[c + m]; } const many = over(other, over(cut, 3, other, from, 1), cut, to, -1);
    // (Only its shadow on the ground counts: a wall is a line there. So it takes no more points than it is long.)
    for (let k = 2; k < many; k += 1) { const x = cut[0], z = cut[2], ux = cut[k * 3 - 3] - x, uz = cut[k * 3 - 1] - z, vx = cut[k * 3] - x, vz = cut[k * 3 + 2] - z, m = Math.max(1, Math.ceil(Math.hypot(ux, uz) / fine)), w = Math.max(1, Math.ceil(Math.hypot(vx, vz) / fine), Math.ceil(Math.hypot(vx - ux, vz - uz) / fine)); for (let q = 0; q <= w; q += 1) { const v = q / w, last = Math.ceil(m * (1 - v)); for (let o = 0; o <= last; o += 1) { const u = last ? ((1 - v) * o) / last : 0; put(x + ux * u + vx * v, z + uz * u + vz * v); } } }
  }
  if (!some) return top ? { far: null, top } : NOTHING; const far = new Float32Array(row * row).fill(REACH / wide);
  for (let b = 1; b < SIDE - 1; b += 1) for (let a = 1; a < SIDE - 1; a += 1) {
    const k = b * SIDE + a; if (!there[k]) continue; const x = (a - HALF) / 2, z = (b - HALF) / 2, deep = there[k - 1] && there[k + 1] && there[k - SIDE] && there[k + SIDE] ? 0 : AROUND, p = Math.round(x), r = Math.round(z);
    for (let q = Math.max(0, r - deep), q1 = Math.min(MANY, r + deep); q <= q1; q += 1) for (let o = Math.max(0, p - deep), o1 = Math.min(MANY, p + deep); o <= o1; o += 1) { const d = Math.sqrt((o - x) * (o - x) + (q - z) * (q - z)) * cell, w = q * row + o; if (d < far[w]) far[w] = d; }
  }
  return { far, top };
};

/** `shape(name)`: its net as it is drawn near by, or null as long as there is none; or tell it with `learns`. */
export const createDrawn = (shape = () => null) => {
  let kept = 0; const known = new Map(), row = MANY + 1, hard = (name) => { let it = known.get(name); if (it === undefined) { const g = shape(name); if (!g) return null; it = hardOf(g); known.set(name, it); } return it; };
  // Where somebody is beside a thing: { far, a, b, cell }: the field there, and where in it, in cells. One and the same each time.
  const here = { far: null, top: null, a: 0, b: 0, cell: 0 }, beside = (one, x, z, feet) => {
    const { name, wide, tall } = one, it = hard(name); here.far = here.top = null; if (!it) return here; const n = Math.round(Math.log(Math.max(0.05, wide)) / Math.log(GROWS)), size = GROWS ** n, k = Math.round((feet - one.y) / FEET), t = Math.round((tall / wide) * 8), high = size * (t / 8 || 0.1), from = (k * FEET + SHIN) / high, to = (k * FEET + HEAD) / high, under = (k * FEET - UNDER) / high; if (under > it.high || to < it.low) return here;
    const dx = (x - one.x) / wide, dz = (z - one.z) / wide, a = one.c * dx + one.s * dz, b = one.c * dz - one.s * dx; if (Math.hypot(a, b) > it.span + REACH / wide) return here; const cell = CELL / size, side = cell * MANY, i = Math.round(a / side), j = Math.round(b / side), key = ((((n + 16) * 256 + Math.min(255, t)) * 1024 + k + 512) * 256 + i + 128) * 256 + j + 128; if (it.last === key) { here.far = it.got.far; here.top = it.got.top; here.a = a / cell - (i - 0.5) * MANY; here.b = b / cell - (j - 0.5) * MANY; here.cell = cell; return here; } let got = it.fields.get(key);
    if (got === undefined) { if (kept > KEEP) { for (const one_ of known.values()) if (one_) { one_.fields.clear(); one_.last = null; } kept = 0; } got = fieldOf(it, from, to, size, i, j, under); it.fields.set(key, got); kept += 1; } it.last = key; it.got = got; here.far = got.far; here.top = got.top; here.a = a / cell - (i - 0.5) * MANY; here.b = b / cell - (j - 0.5) * MANY; here.cell = cell; return here;
  };
  return {
    /** That shape is no more. */ forgets(name) { known.delete(name); },
    /** That shape is no more. */ forgets(name) { known.delete(name); },
    learns(name, g) { if (!known.has(name)) known.set(name, hardOf(g)); }, knows: (name) => known.has(name),
    /** How far around its middle there can be anything hard, in its own measures. */
    span: (name) => hard(name)?.span || 0,
    /** Out of a thing that stands there, the shortest way: whether he was in it. `one`: { name, x, y, z, c, s, wide, tall }. */
    out(one, to, r, feet) {
      const { far, a, b, cell } = beside(one, to.x, to.z, feet); if (!far) return false; const i = Math.min(MANY - 1, Math.max(0, Math.floor(a))), j = Math.min(MANY - 1, Math.max(0, Math.floor(b))), u = a - i, v = b - j, w = j * row + i, p = far[w], q = far[w + 1], m = far[w + row], o = far[w + row + 1], d = (p * (1 - u) + q * u) * (1 - v) + (m * (1 - u) + o * u) * v, least = r / one.wide; if (d >= least || !cell) return false;
      let gx = (q - p) * (1 - v) + (o - m) * v, gz = (m - p) * (1 - u) + (o - q) * u; const l = Math.hypot(gx, gz); if (l < 1e-6) return d < least / 4; /* (Right inside: there is no nearest way out. Nobody gets in.) */ gx /= l; gz /= l; const k = (least - d + 1e-4) * one.wide; to.x += (one.c * gx - one.s * gz) * k; to.z += (one.s * gx + one.c * gz) * k; return true;
    },
    /** How high what lies there is on which he can stand: he can step onto it from `feet`, or falls on it. -Infinity: nothing. */
    floor(one, x, z, feet) {
      const { top, a, b } = beside(one, x, z, feet); if (!top) return -Infinity; const i = Math.min(MANY - 1, Math.max(0, Math.floor(a))), j = Math.min(MANY - 1, Math.max(0, Math.floor(b))), u = a - i, v = b - j, w = j * row + i, p = top[w], q = top[w + 1], m = top[w + row], o = top[w + row + 1], even = (p * (1 - u) + q * u) * (1 - v) + (m * (1 - u) + o * u) * v;
      // (Over an edge it is what lies nearest.)
      const step = (0.3 / one.tall), y = even === even && Math.max(p, q, m, o) - Math.min(p, q, m, o) < step ? even : top[w + (u > 0.5 ? 1 : 0) + (v > 0.5 ? row : 0)]; return y === y ? one.y + y * one.tall : -Infinity;
    },
    /** How high the topmost hard thing of it is over that place. -Infinity: nothing. */
    lid(one, x, z) { const it = hard(one.name); if (!it) return -Infinity; const dx = (x - one.x) / one.wide, dz = (z - one.z) / one.wide, a = one.c * dx + one.s * dz, b = one.c * dz - one.s * dx; if (Math.hypot(a, b) > it.span) return -Infinity; const side = (CELL * MANY) / GROWS ** Math.round(Math.log(Math.max(0.05, one.wide)) / Math.log(GROWS)), high = topmost(it, side, a, b); return one.y + high * one.tall; },
    /** Whether anything of this shape, so tall, stands in his way when he stands where it does. */
    stops(name, tall) { const it = hard(name); return Boolean(it && it.high * tall > SHIN && it.low * tall < HEAD); },
    /** How far away the nearest hard point of a thing is, up to 0.6 metres. */
    away(one, x, z, feet) { const { far, a, b } = beside(one, x, z, feet); if (!far) return REACH; const i = Math.min(MANY - 1, Math.max(0, Math.floor(a))), j = Math.min(MANY - 1, Math.max(0, Math.floor(b))), u = a - i, v = b - j, w = j * row + i; return ((far[w] * (1 - u) + far[w + 1] * u) * (1 - v) + (far[w + row] * (1 - u) + far[w + row + 1] * u) * v) * one.wide; },
    get size() { return kept; },
  };
};
