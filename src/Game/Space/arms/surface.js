/*! Open Historia — where exactly a shot meets what is drawn, and what that is made of © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The walls he walks against are rough: rounds and boxes. A hole must lie on the wall itself, so here a shot is followed to the very triangle it meets. It reads the shapes as they are drawn and
// changes nothing in them: the many shapes of a made world (made/spread.js: put down over and over, by a list), whatever is an ordinary mesh, and what is put down with a matrix each.
import { BackSide, FrontSide, Matrix4, Vector3 } from "three";

const PIECE = 48, FROM = 1e-3;
/** What a thing is made of, as far as a shot minds: "stone", "metal", "glass", "light" (it shines), "leaf", "cloth", "water". A shape whose points say it themselves (attribute `made`) has the names for that in `userData.stuffs`; there is "bone" as well. */
const MADE = ["stone", "glass", "light", "leaf", "metal", "cloth", "stone", "stone", "cloth", "leaf", "metal", "light", "stone", "glass", "stone", "metal", "water"];
/** The kinds of walk/shapes.js, which count otherwise. */
const WALK = { 2: "metal", 3: "glass", 8: "light", 10: "water", 11: "glass", 15: "leaf", 17: "light", 18: "glass", 40: "cloth", 103: "glass", 116: "glass" };

// (Some shapes keep their points as small whole numbers.)
const measured = (from) => { if ((from.data?.array || from.array) instanceof Float32Array) return plain(from); const out = new Float32Array(from.count * 3); for (let n = 0; n < from.count; n += 1) { out[n * 3] = from.getX(n); out[n * 3 + 1] = from.getY(n); out[n * 3 + 2] = from.getZ(n); } return { array: out, step: 3, first: 0 }; };
/** What each triangle of a shape is made of and its colour, four small numbers each: for shapes whose own are let go of once the graphics card has them (walk/letGo.js). Gives the shape. */
export const remembers = (g) => { const { stuff, tint } = g.attributes, order = g.index, many = Math.floor((order ? order.count : g.attributes.position.count) / 3); if (!stuff || !many) return g; const kept = new Uint8Array(many * 4); for (let n = 0; n < many; n += 1) { const v = order ? order.getX(n * 3) : n * 3; kept[n * 4] = Math.max(0, Math.min(255, Math.round(stuff.getX(v)))); if (tint) for (let c = 0; c < 3; c += 1) kept[n * 4 + 1 + c] = Math.max(0, Math.min(255, Math.sqrt(Math.max(0, [tint.getX(v), tint.getY(v), tint.getZ(v)][c])) * 255)); } g.userData.madeOf = kept; return g; };

const plain = ({ isInterleavedBufferAttribute: laid, data, array, offset = 0, itemSize, normalized = false }) => { const from = laid ? data.array : array; return { array: from, step: laid ? data.stride : itemSize, first: laid ? offset : 0, part: normalized ? 1 / ({ Uint8Array: 255, Int8Array: 127, Uint16Array: 65535, Int16Array: 32767 }[from.constructor.name] || 1) : 1 }; };
// The triangles of a large shape in such an order that neighbours are together: by which of 1,024 slices each way they lie in, the three numbers laced into one.
const laced = (v) => { let n = v; n = (n | (n << 16)) & 0x030000ff; n = (n | (n << 8)) & 0x0300f00f; n = (n | (n << 4)) & 0x030c30c3; return (n | (n << 2)) & 0x09249249; };
const inOrder = (p, step, first, order, many) => {
  const mid = (n, a) => { const k = n * 3; return p[first + (order ? order[k] : k) * step + a] + p[first + (order ? order[k + 1] : k + 1) * step + a] + p[first + (order ? order[k + 2] : k + 2) * step + a]; }, low = [1e9, 1e9, 1e9], high = [-1e9, -1e9, -1e9]; for (let n = 0; n < many; n += 1) for (let a = 0; a < 3; a += 1) { const v = mid(n, a); if (v < low[a]) low[a] = v; if (v > high[a]) high[a] = v; }
  const wide = Math.max(high[0] - low[0], high[1] - low[1], high[2] - low[2], 1e-9), keys = new Float64Array(many); for (let n = 0; n < many; n += 1) { let key = 0; for (let a = 0; a < 3; a += 1) key += laced(Math.min(1023, Math.max(0, Math.floor(((mid(n, a) - low[a]) / wide) * 1023)))) * 2 ** a; keys[n] = key * 4194304 + n; } keys.sort(); const out = new Uint32Array(many); for (let n = 0; n < many; n += 1) out[n] = keys[n] % 4194304; return out;
};
// Each shape once: which stretch of its triangles lies in which box, so that a shot looks only at those it comes by.
const kept = new WeakMap(), known = (g) => kept.has(g);
const boxesOf = (() => {
  return (g) => {
    let it = kept.get(g); const from = g.attributes.position, many = (from.data?.array || from.array).length ? Math.floor((g.index ? g.index.count : from.count) / 3) : 0; /* (Of some shapes nothing is left here once the card has them: those can't be asked.) */ if (it && it.of === from && it.many === many && it.version === (from.version ?? 0)) return it;
    const { array: p, step, first } = measured(from), order = g.index?.array || null, sorted = many > 1500 ? inOrder(p, step, first, order, many) : null, pieces = Math.ceil(many / PIECE), box = new Float32Array(pieces * 6), whole = [1e9, 1e9, 1e9, -1e9, -1e9, -1e9];
    for (let n = 0; n < pieces; n += 1) { const o = n * 6; box.fill(1e9, o, o + 3); box.fill(-1e9, o + 3, o + 6); for (let c = n * PIECE * 3; c < Math.min(many, (n + 1) * PIECE) * 3; c += 1) { const k = sorted ? sorted[(c / 3) | 0] * 3 + (c % 3) : c, v = first + (order ? order[k] : k) * step; for (let a = 0; a < 3; a += 1) { const w = p[v + a]; if (w < box[o + a]) box[o + a] = w; if (w > box[o + 3 + a]) box[o + 3 + a] = w; } } for (let a = 0; a < 3; a += 1) { whole[a] = Math.min(whole[a], box[o + a]); whole[a + 3] = Math.max(whole[a + 3], box[o + a + 3]); } }
    const told = g.userData.madeOf || null, stuff = !told && g.attributes.stuff?.array?.length ? plain(g.attributes.stuff) : null, dye = told ? null : g.attributes.dye || g.attributes.tint || null; it = { of: from, version: from.version ?? 0, many, p, step, first, order, box, pieces, whole, sorted, told, stuff, dye: dye?.array?.length || dye?.data ? plain(dye) : null, wide: Math.max(-whole[0], whole[3], -whole[2], whole[5]) }; kept.set(g, it); return it;
  };
})();
// (Where a line enters a box, or -1.)
const enters = (b, o, x, y, z, ix, iy, iz, most) => { let a = 0, c = most, t0 = (b[o] - x) * ix, t1 = (b[o + 3] - x) * ix; if (t0 > t1) [t0, t1] = [t1, t0]; if (t0 > a) a = t0; if (t1 < c) c = t1; t0 = (b[o + 1] - y) * iy; t1 = (b[o + 4] - y) * iy; if (t0 > t1) [t0, t1] = [t1, t0]; if (t0 > a) a = t0; if (t1 < c) c = t1; t0 = (b[o + 2] - z) * iz; t1 = (b[o + 5] - z) * iz; if (t0 > t1) [t0, t1] = [t1, t0]; if (t0 > a) a = t0; if (t1 < c) c = t1; return a <= c ? a : -1; };
const safe = (v) => (Math.abs(v) < 1e-9 ? (v < 0 ? -1e-9 : 1e-9) : v);

/** How far a line goes until it meets one of some large shapes, as three.js's Raycaster would say it, but without looking at each of their triangles: a town has hundreds of thousands. Gives wall(from, way, far): { far, n }, `n` towards whoever looks, or null. */
export const wallsOf = (meshes) => {
  const inv = new Matrix4(), v = new Vector3(), w = new Vector3();
  return (from, way, far) => {
    let best = far, n = null; for (const mesh of meshes) {
      const b = boxesOf(mesh.geometry); if (!b.many) continue; const stuff = Array.isArray(mesh.material) ? mesh.material[0] : mesh.material, side = stuff?.side ?? FrontSide; inv.copy(mesh.matrixWorld).invert(); v.set(...from).applyMatrix4(inv); w.set(way[0] + from[0], way[1] + from[1], way[2] + from[2]).applyMatrix4(inv).sub(v);
      const { x, y, z } = v, { x: dx, y: dy, z: dz } = w, ix = 1 / safe(dx), iy = 1 / safe(dy), iz = 1 / safe(dz), { p, step, first, order } = b; if (enters(b.whole, 0, x, y, z, ix, iy, iz, best) < 0) continue;
      for (let q = 0; q < b.pieces; q += 1) {
        if (enters(b.box, q * 6, x, y, z, ix, iy, iz, best) < 0) continue; const last = Math.min(b.many, (q + 1) * PIECE);
        for (let c = q * PIECE; c < last; c += 1) {
          const k = (b.sorted ? b.sorted[c] : c) * 3, i = first + (order ? order[k] : k) * step, j = first + (order ? order[k + 1] : k + 1) * step, l = first + (order ? order[k + 2] : k + 2) * step, ax = p[i], ay = p[i + 1], az = p[i + 2], e1x = p[j] - ax, e1y = p[j + 1] - ay, e1z = p[j + 2] - az, e2x = p[l] - ax, e2y = p[l + 1] - ay, e2z = p[l + 2] - az, hx = dy * e2z - dz * e2y, hy = dz * e2x - dx * e2z, hz = dx * e2y - dy * e2x, det = e1x * hx + e1y * hy + e1z * hz; if ((det > -1e-14 && det < 1e-14) || (side === FrontSide && det < 0) || (side === BackSide && det > 0)) continue;
          const f = 1 / det, sx = x - ax, sy = y - ay, sz = z - az, u = f * (sx * hx + sy * hy + sz * hz); if (!(u >= 0 && u <= 1)) continue; const c1 = sy * e1z - sz * e1y, c2 = sz * e1x - sx * e1z, c3 = sx * e1y - sy * e1x, g = f * (dx * c1 + dy * c2 + dz * c3); if (!(g >= 0 && u + g <= 1)) continue; const t = f * (e2x * c1 + e2y * c2 + e2z * c3); if (!(t >= 0 && t < best)) continue;
          best = t; n = [e1y * e2z - e1z * e2y, e1z * e2x - e1x * e2z, e1x * e2y - e1y * e2x];
        }
      }
    }
    if (!n) return null; const l = Math.hypot(...n) || 1, s = n[0] * way[0] + n[1] * way[1] + n[2] * way[2] > 0 ? -1 / l : 1 / l; return { far: best, n: n.map((q) => q * s) };
  };
};

/** `scene`: what is drawn. `skips(mesh)`: what no shot minds, besides people, sky, smoke and whatever is laid over the picture. */
export const createSurface = ({ scene, skips = () => false }) => {
  let list = [], looked = -1e9, ready = false; const inv = new Matrix4(), one4 = new Matrix4(), v = new Vector3(), w = new Vector3();
  // What there is to hit is looked up again now and then: shapes come and go as he walks.
  const look = (now) => {
    if (now - looked < 1500 && list.length) return list; looked = now; list = [];
    const goes = (one) => { if (one.userData.unshot || one.userData.clear || one.children.some((child) => child.isSkinnedMesh)) return; if (one.isMesh && !one.isSkinnedMesh && one.geometry?.attributes.position && !skips(one)) { const g = one.geometry, m = Array.isArray(one.material) ? one.material[0] : one.material, made = Boolean(g.attributes.dyeAt); if (m && (made || (!g.isInstancedBufferGeometry && (m.depthWrite !== false || (m.transparent && g.attributes.stuff)) && m.visible !== false && !m.isShadowMaterial))) list.push({ mesh: one, g, m, made }); } for (const child of one.children) goes(child); }; goes(scene); return list;
  };
  const shown = (one) => { for (let at = one; at; at = at.parent) if (!at.visible) return false; return true; };
  /** Every shape that has something of itself within `r` of that stretch: does(it, how it stands). `from`, `way`: metres; `far`: how long. */
  const passes = (from, way, far, r, does) => {
    for (const it of look(performance.now())) {
      const { mesh, g } = it; if (!shown(mesh)) continue; const b = boxesOf(g); if (!b.many) continue;
      if (it.made) {
        const to = g.attributes.dyeAt, { array: a, stride } = to.data; for (let n = 0; n < g.instanceCount; n += 1) {
          const o = n * stride; if (a[o + 9] >= 1.9) continue; /* (a ship: it flies on) */ const wide = a[o + 4], tall = a[o + 5], reach = b.wide * wide * 1.42 + r, dx = a[o] - from[0], dz = a[o + 2] - from[2], flat = way[0] * way[0] + way[2] * way[2], t = flat > 1e-9 ? Math.max(0, Math.min(far, (dx * way[0] + dz * way[2]) / flat)) : 0, ex = dx - way[0] * t, ez = dz - way[2] * t; if (ex * ex + ez * ez > reach * reach) continue;
          const low = a[o + 1] + b.whole[1] * tall - r, high = a[o + 1] + b.whole[4] * tall + r, y0 = from[1], y1 = from[1] + way[1] * far; if (Math.min(y0, y1) > high || Math.max(y0, y1) < low) continue; does(b, { x: a[o], y: a[o + 1], z: a[o + 2], c: Math.cos(a[o + 3]), s: Math.sin(a[o + 3]), wide, tall, it, dyes: [a[o + 6], a[o + 7], a[o + 8]] });
        }
      } else if (mesh.isInstancedMesh) { const many = Math.min(mesh.count, 3000); for (let n = 0; n < many; n += 1) { mesh.getMatrixAt(n, one4); one4.premultiply(mesh.matrixWorld); const e = one4.elements; if (Math.abs(e[0]) + Math.abs(e[1]) + Math.abs(e[2]) < 1e-9) continue; const reach = Math.hypot(b.whole[3] - b.whole[0], b.whole[4] - b.whole[1], b.whole[5] - b.whole[2]) * Math.max(Math.hypot(e[0], e[1], e[2]), Math.hypot(e[4], e[5], e[6]), Math.hypot(e[8], e[9], e[10])) + r, dx = e[12] - from[0], dy = e[13] - from[1], dz = e[14] - from[2], t = Math.max(0, Math.min(far, dx * way[0] + dy * way[1] + dz * way[2])); if ((dx - way[0] * t) ** 2 + (dy - way[1] * t) ** 2 + (dz - way[2] * t) ** 2 < reach * reach) does(b, { m: one4, it }); } }
      else does(b, { m: mesh.matrixWorld, it });
    }
  };
  const out = (how, x, y, z, to) => { if (how.m) { v.set(x, y, z).applyMatrix4(how.m); to[0] = v.x; to[1] = v.y; to[2] = v.z; } else { const a = x * how.wide, b = z * how.wide; to[0] = how.c * a - how.s * b + how.x; to[1] = y * how.tall + how.y; to[2] = how.s * a + how.c * b + how.z; } return to; };
  const inside = (how, p, way) => { if (how.m) { inv.copy(how.m).invert(); v.set(...p).applyMatrix4(inv); w.set(way[0] + p[0], way[1] + p[1], way[2] + p[2]).applyMatrix4(inv).sub(v); return [v.x, v.y, v.z, w.x, w.y, w.z]; } const x = p[0] - how.x, y = p[1] - how.y, z = p[2] - how.z, { c, s, wide, tall } = how; return [(c * x + s * z) / wide, y / tall, (c * z - s * x) / wide, (c * way[0] + s * way[2]) / wide, way[1] / tall, (c * way[2] - s * way[0]) / wide]; };
  const madeOf = (it, b, n) => {
    const own = it.g.userData.stuffs, which = own && it.g.attributes.made; if (which) { const k = Math.round(which.getX(b.order ? b.order[n * 3] : n * 3)); return own[k] || (k === -2 ? "light" : k === -3 ? "glass" : "stone"); }
    if (b.told) return WALK[b.told[n * 4]] || "stone";
    if (b.stuff) { const at = b.stuff.first + (b.order ? b.order[n * 3] : n * 3) * b.stuff.step, kind = Math.round(b.stuff.array[at]); return it.made ? MADE[kind] || "stone" : WALK[kind] || "stone"; }
    const { m } = it; if (m.transparent && m.opacity < 0.75) return "glass"; if (m.isMeshBasicMaterial || (m.emissive && m.emissiveIntensity * (m.emissive.r + m.emissive.g + m.emissive.b) > 1.2)) return "light"; return m.metalness > 0.5 ? "metal" : "stone";
  };
  const A = [0, 0, 0], B = [0, 0, 0], C = [0, 0, 0], corners = (b, how, n) => { const { p, step, first, order } = b, k = n * 3; let o = first + (order ? order[k] : k) * step; out(how, p[o], p[o + 1], p[o + 2], A); o = first + (order ? order[k + 1] : k + 1) * step; out(how, p[o], p[o + 1], p[o + 2], B); o = first + (order ? order[k + 2] : k + 2) * step; out(how, p[o], p[o + 1], p[o + 2], C); };
  const faces = () => { const ux = B[0] - A[0], uy = B[1] - A[1], uz = B[2] - A[2], qx = C[0] - A[0], qy = C[1] - A[1], qz = C[2] - A[2], x = uy * qz - uz * qy, y = uz * qx - ux * qz, z = ux * qy - uy * qx, l = Math.hypot(x, y, z); return l > 1e-12 ? [x / l, y / l, z / l] : null; };
  const moves = (b, n) => { if (!b.stuff) return false; const at = b.stuff.first + (b.order ? b.order[n * 3] : n * 3) * b.stuff.step; return b.stuff.step >= 4 && b.stuff.array[at + 3] < 0; };
  // The colour of a triangle, as light: three numbers from 0 to 1.
  const dyed = (b, how, n, to) => {
    if (b.told) { for (let q = 0; q < 3; q += 1) to[q] = (b.told[n * 4 + 1 + q] / 255) ** 2; return; } if (b.dye) { const o = b.dye.first + (b.order ? b.order[n * 3] : n * 3) * b.dye.step, own = how.dyes && MADE_OWN(b, n); for (let q = 0; q < 3; q += 1) { const d = b.dye.array[o + q] * b.dye.part; to[q] = how.it.made ? d * d * (own ? how.dyes[q] : 1) : d; } return; }
    const { color } = how.it.m; to[0] = color?.r ?? 0.5; to[1] = color?.g ?? 0.5; to[2] = color?.b ?? 0.5;
  }, paint = [0, 0, 0];
  return {
    /** The first thing drawn that a shot meets nearer than `far`: { far, at, n (towards him), of, tint, stays() }, or null. Leaves let it through. `past`: from how far off on. */
    ray(from, way, far, past = 0) {
      let best = far, found = null; passes(from, way, far, 0, (b, how) => {
        const [x, y, z, dx, dy, dz] = inside(how, from, way), ix = 1 / safe(dx), iy = 1 / safe(dy), iz = 1 / safe(dz), { p, step, first, order } = b; if (enters(b.whole, 0, x, y, z, ix, iy, iz, best) < 0) return;
        for (let q = 0; q < b.pieces; q += 1) {
          if (enters(b.box, q * 6, x, y, z, ix, iy, iz, best) < 0) continue; const last = Math.min(b.many, (q + 1) * PIECE);
          for (let c = q * PIECE; c < last; c += 1) {
            const n = b.sorted ? b.sorted[c] : c, k = n * 3, i = first + (order ? order[k] : k) * step, j = first + (order ? order[k + 1] : k + 1) * step, l = first + (order ? order[k + 2] : k + 2) * step, ax = p[i], ay = p[i + 1], az = p[i + 2], e1x = p[j] - ax, e1y = p[j + 1] - ay, e1z = p[j + 2] - az, e2x = p[l] - ax, e2y = p[l + 1] - ay, e2z = p[l + 2] - az, hx = dy * e2z - dz * e2y, hy = dz * e2x - dx * e2z, hz = dx * e2y - dy * e2x, det = e1x * hx + e1y * hy + e1z * hz; if (det > -1e-14 && det < 1e-14) continue;
            const f = 1 / det, sx = x - ax, sy = y - ay, sz = z - az, u = f * (sx * hx + sy * hy + sz * hz); if (!(u >= 0 && u <= 1)) continue; const c1 = sy * e1z - sz * e1y, c2 = sz * e1x - sx * e1z, c3 = sx * e1y - sy * e1x, g = f * (dx * c1 + dy * c2 + dz * c3); if (!(g >= 0 && u + g <= 1)) continue; const t = f * (e2x * c1 + e2y * c2 + e2z * c3); if (!(t > past + FROM && t < best) || moves(b, n)) continue;
            const of = madeOf(how.it, b, n); if (of === "leaf" || of === "water") continue; best = t; found = { b, n, of, how: how.m ? { m: how.m === one4 ? how.m.clone() : how.m, it: how.it } : how };
          }
        }
      }); if (!found) return null;
      const { b, n, of, how } = found; corners(b, how, n); let face = faces() || way.map((q) => -q); if (face[0] * way[0] + face[1] * way[1] + face[2] * way[2] > 0) face = face.map((q) => -q);
const tint = [0, 0, 0]; dyed(b, how, n, tint);
      const { g } = how.it, spot = how.m ? null : [how.x, how.y, how.z];
      return { far: best, /** Glass one looks through, and not only on to. */ clear: of === "glass" && (Boolean(how.it.m.transparent) || (how.it.made && b.stuff && b.stuff.array[b.stuff.first + (b.order ? b.order[n * 3] : n * 3) * b.stuff.step + 2] >= 8)), at: from.map((q, c) => q + way[c] * best), n: face, of, tint, /** Whether it still stands there: what glides by takes no marks along. */ stays: () => { if (!spot) return true; const { array: a, stride } = g.attributes.dyeAt.data; for (let k = 0; k < g.instanceCount; k += 1) if (Math.abs(a[k * stride] - spot[0]) < 1e-3 && Math.abs(a[k * stride + 2] - spot[2]) < 1e-3 && Math.abs(a[k * stride + 1] - spot[1]) < 1e-3) return true; return !shown(how.it.mesh) || g.instanceCount === 0; } };
    },
    /** Every triangle drawn within `r` of a point, and no more than `deep` before or behind it, that faces about as `n` does: does(a, b, c, of, tint): the corners [x, y, z] and its colour (the same lists every time). It may say true: that is enough. */
    near(at, n, r, does, deep = r) {
      let full = false; passes(at, [0, 0, 0], 0, r, (b, how) => {
        if (full) return;
        const [x, y, z] = inside(how, at, [0, 0, 0]); let rx, ry, rz; /* (Along the way it faces only so far as a mark reaches: under a wide one on the ground the houses round it are nobody's business.) */ const wide_ = (k) => r * Math.sqrt(Math.max(0, 1 - k * k)) + Math.min(r, deep) * Math.min(1, Math.abs(k));
        if (how.m) { const e = how.m.elements, side = (o) => { const l = Math.hypot(e[o], e[o + 1], e[o + 2]) || 1; return wide_((e[o] * n[0] + e[o + 1] * n[1] + e[o + 2] * n[2]) / l) / l; }; rx = side(0); ry = side(4); rz = side(8); } else { const { c, s } = how; rx = wide_(c * n[0] + s * n[2]) / how.wide; ry = wide_(n[1]) / how.tall; rz = wide_(c * n[2] - s * n[0]) / how.wide; }
        const off = (a, o) => a[o] > x + rx || a[o + 3] < x - rx || a[o + 1] > y + ry || a[o + 4] < y - ry || a[o + 2] > z + rz || a[o + 5] < z - rz; if (off(b.whole, 0)) return; const { p, step, first, order } = b;
        for (let q = 0; q < b.pieces; q += 1) {
          if (off(b.box, q * 6)) continue; const last = Math.min(b.many, (q + 1) * PIECE);
          for (let c = q * PIECE; c < last; c += 1) {
            const k = b.sorted ? b.sorted[c] : c, i = first + (order ? order[k * 3] : k * 3) * step, j = first + (order ? order[k * 3 + 1] : k * 3 + 1) * step, l = first + (order ? order[k * 3 + 2] : k * 3 + 2) * step; if (Math.min(p[i], p[j], p[l]) > x + rx || Math.max(p[i], p[j], p[l]) < x - rx || Math.min(p[i + 1], p[j + 1], p[l + 1]) > y + ry || Math.max(p[i + 1], p[j + 1], p[l + 1]) < y - ry || Math.min(p[i + 2], p[j + 2], p[l + 2]) > z + rz || Math.max(p[i + 2], p[j + 2], p[l + 2]) < z - rz) continue;
            const of = madeOf(how.it, b, k); if (of === "leaf" || of === "water" || moves(b, k)) continue; corners(b, how, k); const f = faces(); if (!f) continue; const lean = Math.abs(f[0] * n[0] + f[1] * n[1] + f[2] * n[2]); if (lean > 0.45) { dyed(b, how, k, paint); if (does(A, B, C, of, paint)) { full = true; return; } }
          }
        }
      });
    },
    /** Looks through everything once, so that the first shot doesn't have to. */
    warm() { looked = -1e9; for (const { g } of look(performance.now())) boxesOf(g); looked = -1e9; ready = true; },
    /** The same a shape at a time: once a picture until it has been through them all. */
    warms() { if (ready) return; for (const { g } of look(performance.now())) if (!known(g)) { boxesOf(g); return; } ready = true; },
  };
};
// (Which points of a shape take the colour of the one thing, and not their own: as made/look.js has it.)
const MADE_OWN = (b, n) => { if (!b.stuff) return false; const at = b.stuff.first + (b.order ? b.order[n * 3] : n * 3) * b.stuff.step; return b.stuff.array[at] > 2.5; };
