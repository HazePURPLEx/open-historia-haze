/*! Open Historia — what the machines of the lost world are put together from © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Beams, drums, pipes and cables in metres, written into one shape. Every point knows how far it lies from the edge of its own face (`rim`: where on the face, and half the face's size), so that skin.js can wear
// the paint off along the edges and draw seams and rivets; and what it is (`sort`: its luck, its kind, how much it shines, how open to the sky it lies).
import { BufferAttribute, BufferGeometry, Color, Matrix4, Quaternion, Vector3 } from "three";

export const KIND = Object.freeze({ paint: 0, steel: 1, rubber: 2, rust: 3, lamp: 4 });
export const lots = (seed) => { let a = (seed * 2654435761) >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
const V = (x = 0, y = 0, z = 0) => new Vector3(x, y, z), UP = V(0, 1, 0), NO = 1e3, tint = new Color(), n_ = V(), p_ = V();
/** `low`: for far off: no edges taken off, fewer sides. */
export const kit = (seed = 1, low = false) => {
  const pos = [], nor = [], col = [], rim = [], sort = [], index = [], stack = [new Matrix4()], luck = lots(seed); let now = { hue: [0.5, 0.5, 0.5], kind: 0, glow: 0, shade: 1, seed: luck() }, turn = false;
  const point = (p, n, r) => { const m = stack.at(-1); p_.copy(p).applyMatrix4(m); n_.copy(n).transformDirection(m); pos.push(p_.x, p_.y, p_.z); nor.push(n_.x, n_.y, n_.z); col.push(...now.hue); rim.push(...r); sort.push(now.seed, now.kind, now.glow, now.shade); return pos.length / 3 - 1; };
  const four = (a, b, c, d) => (turn ? index.push(a, c, b, a, d, c) : index.push(a, b, c, a, c, d));
  const it = {
    luck,
    /** What the next parts are: their colour, their kind; each part has luck of its own unless `same`. */
    of(hue, kind = KIND.paint, { glow = 0, shade = 1 } = {}) { tint.set(hue); now = { hue: [tint.r, tint.g, tint.b], kind, glow, shade, seed: luck() }; return it; },
    in(m, make) { stack.push(stack.at(-1).clone().multiply(m)); const was = turn; turn = stack.at(-1).determinant() < 0; make(it); turn = was; stack.pop(); return it; },
    at(x, y, z, make, yaw = 0, pitch = 0, roll = 0, big = 1) { return it.in(new Matrix4().compose(V(x, y, z), new Quaternion().setFromAxisAngle(UP, yaw).multiply(new Quaternion().setFromAxisAngle(V(1, 0, 0), pitch)).multiply(new Quaternion().setFromAxisAngle(V(0, 0, 1), roll)), V(big, big, big)), make); },
    /** A block with its edges taken off: `w`, `h`, `d` across, its middle at x, y, z. */
    box(x, y, z, w, h, d, cut = Math.min(w, h, d) * 0.09) {
      now.seed = luck(); const c = low ? 0 : Math.min(cut, w / 2, h / 2, d / 2), H = [w / 2, h / 2, d / 2], at = [x, y, z];
      for (let a = 0; a < 3; a += 1) for (const s of [1, -1]) { const u = (a + 1) % 3, v = (a + 2) % 3, n = V().setComponent(a, s), hu = H[u] - c, hv = H[v] - c, flat = a === 1, ids = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([i, j]) => { const p = V(); p.setComponent(a, at[a] + s * H[a]); p.setComponent(u, at[u] + i * hu); p.setComponent(v, at[v] + j * hv); return point(p, n, flat || v === 1 ? [i * hu, j * hv, hu, hv] : [j * hv, i * hu, hv, hu]); }); s > 0 ? four(...ids) : four(ids[3], ids[2], ids[1], ids[0]); }
      if (c <= 0) return it;
      for (let a = 0; a < 3; a += 1) { const u = (a + 1) % 3, v = (a + 2) % 3; for (const i of [1, -1]) for (const j of [1, -1]) { const n = V(); n.setComponent(u, i); n.setComponent(v, j); n.normalize(); const make = (t, on) => { const p = V(); p.setComponent(a, at[a] + t * (H[a] - c)); p.setComponent(u, at[u] + i * (H[u] - (on ? 0 : c))); p.setComponent(v, at[v] + j * (H[v] - (on ? c : 0))); return point(p, n, [0, on ? c * 0.7 : -c * 0.7, NO, c * 0.7]); }, ids = [make(-1, true), make(1, true), make(1, false), make(-1, false)]; i * j < 0 ? four(...ids) : four(ids[3], ids[2], ids[1], ids[0]); } }
      for (const i of [1, -1]) for (const j of [1, -1]) for (const k of [1, -1]) { const n = V(i, j, k).normalize(), s = [i, j, k], ids = [0, 1, 2].map((on) => { const p = V(); for (let a = 0; a < 3; a += 1) p.setComponent(a, at[a] + s[a] * (H[a] - (a === on ? 0 : c))); return point(p, n, [0, 0, c * 0.5, c * 0.5]); }); (i * j * k > 0) !== turn ? index.push(...ids) : index.push(ids[2], ids[1], ids[0]); }
      return it;
    },
    /** A round body along y: `rows` of [height, how wide]. Hard edges where two rows lie at one place. */
    lathe(x, y, z, rows, sides_ = 20, { caps = true } = {}) {
      const sides = low ? Math.max(4, Math.min(10, Math.round(sides_ / 2.6))) : sides_; now.seed = luck();
      for (let k = 1; k < rows.length; k += 1) { const [h0, r0] = rows[k - 1], [h1, r1] = rows[k], l = Math.hypot(h1 - h0, r1 - r0); if (l < 1e-6) continue; const ny = (r0 - r1) / l, nr = (h1 - h0) / l, ring = [];
        for (let n = 0; n <= sides; n += 1) { const a = (n / sides) * Math.PI * 2, c = Math.cos(a), s = Math.sin(a), no = V(c * nr, ny, s * nr); ring.push([point(V(x + c * r0, y + h0, z + s * r0), no, [a * Math.max(r0, r1), -l / 2, NO, l / 2]), point(V(x + c * r1, y + h1, z + s * r1), no, [a * Math.max(r0, r1), l / 2, NO, l / 2])]); }
        for (let n = 0; n < sides; n += 1) four(ring[n][0], ring[n][1], ring[n + 1][1], ring[n + 1][0]); }
      if (caps) for (const [end, s] of [[rows[0], -1], [rows.at(-1), 1]]) { const [h, r] = end; if (r < 1e-3) continue; const mid = point(V(x, y + h, z), V(0, s, 0), [0, 0, NO, r]), ring = []; for (let n = 0; n <= sides; n += 1) { const a = (n / sides) * Math.PI * 2; ring.push(point(V(x + Math.cos(a) * r, y + h, z + Math.sin(a) * r), V(0, s, 0), [0, r, NO, r])); } for (let n = 0; n < sides; n += 1) (s > 0) !== turn ? index.push(mid, ring[n + 1], ring[n]) : index.push(mid, ring[n], ring[n + 1]); }
      return it;
    },
    /** Something drawn between two points: `make(kit, how long)` along y from the first. */
    span(a, b, make) { const d = V().subVectors(b, a), long = d.length(); return it.in(new Matrix4().compose(a, new Quaternion().setFromUnitVectors(UP, d.normalize()), V(1, 1, 1)), () => make(it, long)); },
    rod(a, b, r, sides = 8, r2 = r) { return it.span(a, b, (k, l) => k.lathe(0, 0, 0, [[0, r], [l, r2]], sides)); },
    /** A beam with a waist (an H from its end). */
    beam(a, b, w, h = w) { return it.span(a, b, (k, l) => { const t = Math.min(w, h) * 0.14; k.box(0, l / 2, h / 2 - t / 2, w, l, t, t * 0.2).box(0, l / 2, -h / 2 + t / 2, w, l, t, t * 0.2).box(0, l / 2, 0, t, l, h - t * 2, 0); }); },
    /** A lattice girder from a to b, `w` wide and `h` high, in fields `field` long. */
    lattice(a, b, w, h, thick, field = Math.max(w, h)) { return it.span(a, b, (k, l) => { const n = Math.max(1, Math.round(l / field / (low ? 1.6 : 1))), f = l / n; for (const [i, j] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) k.box((i * w) / 2, l / 2, (j * h) / 2, thick, l, thick); for (let m = 0; m <= n; m += 1) { for (const s of [-1, 1]) { k.box(0, m * f, (s * h) / 2, w, thick * 0.7, thick * 0.6, 0); k.box((s * w) / 2, m * f, 0, thick * 0.6, thick * 0.7, h, 0); } if (m < n) { const o = m % 2 ? 1 : -1; for (const s of [-1, 1]) { k.rod(V((-o * w) / 2, m * f, (s * h) / 2), V((o * w) / 2, (m + 1) * f, (s * h) / 2), thick * 0.3, 6); k.rod(V((s * w) / 2, m * f, (-o * h) / 2), V((s * w) / 2, (m + 1) * f, (o * h) / 2), thick * 0.3, 6); } } } }); },
    /** A pipe or a cable through points, bent softly. */
    pipe(points, r, sides_ = 10, fine_ = 6) {
      const sides = low ? 4 : sides_, fine = low ? Math.max(1, Math.round(fine_ / 3)) : fine_; now.seed = luck(); const at = (k) => points[Math.max(0, Math.min(points.length - 1, k))], line = []; for (let k = 0; k < points.length - 1; k += 1) for (let n = 0; n < fine; n += 1) { const t = n / fine, [a, b, c, d] = [at(k - 1), at(k), at(k + 1), at(k + 2)], f = (i) => 0.5 * (2 * b[i] + (c[i] - a[i]) * t + (2 * a[i] - 5 * b[i] + 4 * c[i] - d[i]) * t * t + (3 * b[i] - a[i] - 3 * c[i] + d[i]) * t ** 3); line.push(V(f("x"), f("y"), f("z"))); } line.push(points.at(-1).clone());
      let side = null, long = 0, was = null; for (let k = 0; k < line.length; k += 1) { const way = V().subVectors(line[Math.min(line.length - 1, k + 1)], line[Math.max(0, k - 1)]).normalize(); side = side ? side.addScaledVector(way, -side.dot(way)).normalize() : (Math.abs(way.y) < 0.9 ? V(0, 1, 0) : V(1, 0, 0)).cross(way).normalize(); const other = V().crossVectors(way, side), ring = []; if (k) long += line[k].distanceTo(line[k - 1]); for (let n = 0; n <= sides; n += 1) { const a = (n / sides) * Math.PI * 2, no = V().addScaledVector(side, Math.cos(a)).addScaledVector(other, Math.sin(a)); ring.push(point(V().copy(line[k]).addScaledVector(no, r), no, [a * r, long, NO, NO])); } if (was) for (let n = 0; n < sides; n += 1) four(was[n], was[n + 1], ring[n + 1], ring[n]); was = ring; } return it;
    },
    /** A cable hung between two points, `hang` metres deep. */
    cable(a, b, r, hang, sides = 6) { return it.pipe([0, 0.12, 0.3, 0.5, 0.7, 0.88, 1].map((t) => V().lerpVectors(a, b, t).add(V(0, -hang * 4 * t * (1 - t), 0))), r, sides, 4); },
    /** A toothed wheel lying flat round y: `r` to its teeth's ends, `h` thick. */
    gear(x, y, z, r, h, teeth, { hole = 0.22, spokes = 0 } = {}) {
      if (low) return it.lathe(x, y - h / 2, z, [[0, r * 0.95], [h, r * 0.95]], 20);
      const inner = r * (1 - 2.6 / teeth); it.lathe(x, y - h / 2, z, [[0, inner], [h, inner]], Math.min(64, teeth * 2), { caps: !spokes });
      if (spokes) { it.lathe(x, y - h / 2, z, [[0, inner * 0.8], [0, inner]], 48, { caps: false }).lathe(x, y - h / 2, z, [[h, inner], [h, inner * 0.8]], 48, { caps: false }).lathe(x, y - h / 2, z, [[h, inner * 0.8], [0, inner * 0.8]], 48, { caps: false }); for (let n = 0; n < spokes; n += 1) it.at(x, y, z, (k) => k.box(inner * 0.45, 0, 0, inner * 0.82, h * 0.6, r * 0.13), (n / spokes) * Math.PI * 2); }
      it.lathe(x, y - h * 0.75, z, [[0, r * hole * 1.05], [h * 0.1, r * hole * 1.15], [h * 1.4, r * hole * 1.15], [h * 1.5, r * hole * 1.05]], 20);
      const wide = ((Math.PI * 2 * inner) / teeth) * 0.52; for (let n = 0; n < teeth; n += 1) it.at(x, y, z, (k) => k.box(inner + (r - inner) * 0.45, 0, 0, (r - inner) * 1.1, h * 0.98, wide, wide * 0.16), (n / teeth) * Math.PI * 2); return it;
    },
    /** All sorts of housings, tanks, pipes and vents over a face `w` by `d` that looks up, from y on: what a machine grows when it has been mended ten thousand times. */
    crust(w, d, y, many, high, hues) {
      for (let n = 0; n < (low ? many * 0.6 : many); n += 1) { const what = luck(), x = (luck() - 0.5) * w * 0.9, z = (luck() - 0.5) * d * 0.9, s = high * (0.35 + 0.9 * luck() ** 2), hue = hues[Math.floor(luck() * hues.length)]; it.of(hue, KIND.paint, { shade: 0.9 });
        if (what < 0.45) it.box(x, y + s * 0.4, z, s * (0.8 + 1.6 * luck()), s * 0.8, s * (0.6 + 1.2 * luck())); else if (what < 0.62) it.lathe(x, y, z, [[0, s * 0.42], [s * 1.05, s * 0.42], [s * 1.2, s * 0.3]], 18).of("#5b5d5c", KIND.steel).lathe(x, y + s * 1.2, z, [[0, s * 0.1], [s * 0.3, s * 0.1]], 8); else if (what < 0.76) it.at(x, y + s * 0.4, z, (k) => k.lathe(0, -s, 0, [[0, s * 0.12], [s * 0.08, s * 0.36], [s * 1.92, s * 0.36], [s * 2, s * 0.12]], 18).of("#4a4b49", KIND.steel).lathe(0, -s * 0.6, 0, [[0, s * 0.39], [s * 0.1, s * 0.39]], 18).lathe(0, s * 0.5, 0, [[0, s * 0.39], [s * 0.1, s * 0.39]], 18), luck() * 3, 0, Math.PI / 2);
        else if (what < 0.92) { const to = V((luck() - 0.5) * w * 0.9, y + s * 0.15, (luck() - 0.5) * d * 0.9), r = s * 0.09; it.of(luck() < 0.5 ? hue : "#565856", luck() < 0.5 ? KIND.paint : KIND.steel).pipe([V(x, y, z), V(x, y + s * 0.5, z), V((x + to.x) / 2, y + s * 0.5, z), V(to.x, y + s * 0.5, to.z), V(to.x, y, to.z)], r, 8, 5); } else it.of("#6a6c69", KIND.steel).lathe(x, y, z, [[0, s * 0.13], [s * 2.2, s * 0.13], [s * 2.2, s * 0.19], [s * 2.45, s * 0.19]], 12); }
      return it;
    },
    done() { const g = new BufferGeometry(); g.setAttribute("position", new BufferAttribute(Float32Array.from(pos), 3)); g.setAttribute("normal", new BufferAttribute(Float32Array.from(nor), 3)); g.setAttribute("color", new BufferAttribute(Float32Array.from(col), 3)); g.setAttribute("rim", new BufferAttribute(Float32Array.from(rim), 4)); g.setAttribute("sort", new BufferAttribute(Float32Array.from(sort), 4)); g.setIndex(new BufferAttribute(Uint32Array.from(index), 1)); return g; },
  };
  return it;
};
