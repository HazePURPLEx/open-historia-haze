// Fitted armour over a posed person (on-people.mjs): breast, belly in laps, shoulders, arms, hips, legs, collar. Every race that wears armour gets it from here, each with its own plates, trims and lines.
import { abs, atan2, both, clamp, cos, egg, hypot, join, limb, max, min, mix, PI, sin, soft } from "../sculpt.mjs";
import { take } from "./machine.mjs";
export const unit = (v) => { const l = hypot(...v) || 1; return v.map((c) => c / l); }, cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], sub = (a, b) => a.map((c, n) => c - b[n]), dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
// A limb's own frame: t along it (0 to 1), `o` how far out to the person's side and `f` how far forward of its middle, and the angle round it (0: outwards, a quarter turn: forward).
export const alongOf = (a, b, side) => { const w = sub(b, a), long = hypot(...w), up = unit(w); let out = [side, 0, 0]; const k = dot(out, up); out = unit(out.map((c, n) => c - up[n] * k)); const front = unit(cross(up, out)); const way = front[2] < 0 ? front.map((c) => -c) : front, q = { t: 0, o: 0, f: 0, r: 0, a: 0, long }; return (x, y, z) => { const p = [x - a[0], y - a[1], z - a[2]]; q.t = dot(p, up) / long; q.o = dot(p, out); q.f = dot(p, way); q.r = hypot(q.o, q.f); q.a = atan2(q.f, q.o); return q; }; };
// A plate of `m` over a skin `d` away, `off` thick, only where `where` is below 0, with a rim of `trim`.
export const put = (d, off, where, m, trim = null, rim = 0.013, lift = 0.0035) => { take(both(d - off, where, 0.006) * 0.85, m); if (trim) take(both(d - off - lift, max(where, -where - rim), 0.003) * 0.85, trim); };
export const lapped = (v, n) => { const s = clamp(v, 0, 0.9999) * n; return s - Math.floor(s); };
export const suitOf = (P, S) => {
  const B = P.bones, neck = B.neck01, hip = B.root, Y = { neck: neck[1], arm: (B["upperarm01.L"][1] + B["upperarm01.R"][1]) / 2, waist: B.spine04[1], hip: hip[1] }, sides = [["L", 1], ["R", -1]].map(([k, s]) => { const g = (n) => B[`${n}.${k}`]; return { k, s, sh: g("upperarm01"), el: g("lowerarm01"), wr: g("wrist"), hp: g("upperleg01"), kn: g("lowerleg01"), an: g("foot"), arm: alongOf(g("upperarm01"), g("lowerarm01"), s), fore: alongOf(g("lowerarm01"), g("wrist"), s), thigh: alongOf(g("upperleg01"), g("lowerleg01"), s), shin: alongOf(g("lowerleg01"), g("foot"), s) }; }), o = { plate: "plate", trim: "trim", under: "under", breast: 0.02, belly: 0.012, arm: 0.013, leg: 0.014, laps: 5, ...S };
  return (x, y, z, d) => {
    take(d - 0.004 - 0.0014 * sin(y * 420), o.under); const armless = min(...sides.map((q) => limb(x, y, z, q.sh, q.el, o.armR || 0.088, 0.075)));
    // The trunk.
    if (y > Y.hip - 0.25 && y < Y.neck + 0.12) {
      const mid = mix(hip[0], neck[0], clamp((y - Y.hip) / (Y.neck - Y.hip))), ax = abs(x - mid), low = Y.waist + 0.075 - 0.35 * max(0, 0.13 - ax) * (z > 0 ? 1 : 0.2), breast = max(low - y, y - (Y.neck - 0.035 + 0.12 * max(0, ax - 0.08)), 0.0 - armless); let c = d - o.breast; if (o.keel && z > 0) c = join(c, hypot(ax * 1.15, 0) * 0.55 - 0.012 + d - o.breast - 0.0, 0.03); const groove = o.lines ? o.lines(ax, y, z) : 0; put(c + o.breast + 0.005 * groove, o.breast, breast, o.plate, o.trim);
      const v = (Y.waist + 0.115 - y) / 0.215, k = lapped(v, o.laps); put(d - 0.012 * k, o.belly, max(abs(y - Y.waist - 0.008) - 0.108, 0.004 - armless), o.belly2 || o.plate);
      if (!o.noFauld) { const v2 = (Y.hip + 0.055 - y) / 0.17, k2 = lapped(v2, 3); put(d - 0.016 * k2 - 0.03 * clamp(v2), 0.022, max(abs(y - Y.hip + 0.03) - 0.085, 0.004 - armless + (y < Y.hip ? 0.0 : 0)), o.fauld || o.plate, null); }
      put(d, 0.03, max(abs(y - Y.hip - 0.075) - 0.024, 0.004 - armless), o.belt || o.trim);
      // A collar that stands off the neck.
      if (!o.noCollar) { const nx = x - neck[0], nz = z - neck[2] - 0.015, r = hypot(nx, nz * 0.92), flare = o.collar || 0.085; take(max(abs(r - flare - 0.32 * max(0, y - Y.neck + 0.03)) - 0.007, Y.neck - 0.06 - y, y - Y.neck - (o.collarUp || 0.045) - 0.1 * max(0, -nz)) * 0.85, o.trim); }
    }
    for (const q of sides) {
      const a = q.arm(x, y, z); if (a.r < 0.3 && a.t > -0.9 && a.t < 1.5) {
        // The shoulder: laps over a round, the topmost last. `o.shoulder` may give another.
        if (o.shoulder) o.shoulder(q, x, y, z, d); else { const c = [q.sh[0] + q.s * 0.012, q.sh[1] + 0.005, q.sh[2]]; for (let n = 2; n >= 0; n -= 1) { const g = 1 + 0.05 * (2 - n), cy = c[1] - n * 0.05; take(max(egg(x, y, z, c[0], cy, c[2], 0.118 * g, 0.105 * g, 0.125 * g), -egg(x, y, z, c[0], cy - 0.018, c[2], 0.112 * g, 0.1 * g, 0.12 * g), cy - 0.03 - y, q.s * (q.sh[0] - x) - 0.075) * 0.85, n % 2 ? o.trim : o.plate); } }
        put(d, o.arm, max(0.42 - a.t, a.t - 0.84) * a.long, o.plate, o.trim, 0.01); }
      take(egg(x, y, z, q.el[0], q.el[1], q.el[2] - 0.012, 0.056, 0.056, 0.058), o.joint || o.trim);
      const f = q.fore(x, y, z); if (f.r < 0.25 && f.t > -0.3 && f.t < 1.3) { const flare = 0.012 * soft(0.35, 0.05, f.t) + 0.012 * soft(0.75, 0.97, f.t); put(d - flare, o.fore || o.arm, max(0.13 - f.t, f.t - 0.93) * f.long, o.plate, o.trim, 0.012); if (o.onFore) o.onFore(q, f, x, y, z, d); }
      const th = q.thigh(x, y, z), inner = -0.03 - th.o; if (th.r < 0.3 && th.t > -0.2 && th.t < 1.2) put(d, o.leg, max((0.2 - th.t) * th.long, (th.t - 0.86) * th.long, inner - 0.05), o.plate, o.trim, 0.012);
      take(both(egg(x, y, z, q.kn[0], q.kn[1] + 0.012, q.kn[2] + 0.022, 0.066, 0.078, 0.066), -(z - q.kn[2] + 0.02), 0.01), o.knee || o.trim);
      const s = q.shin(x, y, z); if (s.r < 0.25 && s.t > -0.2 && s.t < 1.3) { put(d - 0.012 * soft(0.75, 0.98, s.t), o.leg, max(0.14 - s.t, s.t - 0.95) * s.long, o.plate, o.trim, 0.012); }
      if (y < 0.17) { const k = lapped((z - q.an[2] + 0.1) / 0.32, 5); put(d - 0.006 * k, 0.012, max(y - 0.13, -y), o.plate); take(max(d - 0.018, y - 0.018), o.under); }
    }
  };
};
// A coat or a robe from the waist down (or from `top`): round one middle, with folds. `open`: how wide it stands open in front, as an angle, growing downwards.
export const skirt = (P, { top, low, wide0, wide1, folds = 11, deep = 0.018, open = null, thick = 0.006, flat = 0.82, lean = 0, seed = 0 }) => { const B = P.bones, a = [B.root[0], B.root[2]], f = [(B["foot.L"][0] + B["foot.R"][0]) / 2, (B["foot.L"][2] + B["foot.R"][2]) / 2], q = { d: 9, t: 0, hem: 9 }; return (x, y, z) => { const t = clamp((top - y) / (top - low)), cx = mix(a[0], f[0], t), cz = mix(a[1], f[1], t) + lean * t, px = x - cx, pz = (z - cz) / flat, r = hypot(px, pz), an = atan2(px, pz), w = mix(wide0, wide1, t ** 0.9) + deep * (0.25 + t) * (sin(an * folds + 1.3 * sin(t * 3 + seed) + 2 * sin(an * 2 + seed)) * 0.6 + sin(an * (folds * 1.7) + seed) * 0.35); let g = max(y - top, low - y); if (open) g = max(g, (mix(open[0], open[1], t) - abs(an)) * r); q.t = t; q.hem = g; q.an = an; q.d = max(abs(r - w) - thick, g) * 0.62; return q; }; };
export const landmarks = (P) => { const h = P.bones.head; let nose = [0, 0, -9]; const front = (x, y) => { let z = h[2] + 0.17; while (P.skin(x, y, z) > 0.0006 && z > h[2] - 0.05) z -= max(0.0006, P.skin(x, y, z) * 0.7); return z; }; for (let y = h[1] - 0.05; y < h[1] + 0.05; y += 0.003) { const z = front(h[0], y); if (z > nose[2]) nose = [h[0], y, z]; } const eye = [0.033, nose[1] + 0.042]; let top = h[1]; while (P.skin(h[0], top, h[2]) < 0) top += 0.004; return { nose, front, x: h[0], eyeY: eye[1], eyeX: eye[0], eyeZ: (front(h[0] + eye[0], eye[1]) + front(h[0] - eye[0], eye[1])) / 2, top, head: h }; };
