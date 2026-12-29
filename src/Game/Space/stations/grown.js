/*! Open Historia — trunks, roots and leaves for what a people grows instead of building it, in metres © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Beside slabs.js, and packed the same way, so that slabbed() of it draws both: `spot`: [across, along, half as wide, half as long] of a leaf, or [round it, along it, how far round, how long] of a trunk; `what`: [how many ribs it has, 0, its luck, 0].
import { BufferAttribute, BufferGeometry } from "three";
import { sameDice } from "../../../runtime/space/age/galaxyShape.js";

export const plus = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], less = (a, b) => plus(a, b, -1), dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], unit = (a) => { const l = Math.hypot(...a) || 1; return a.map((v) => v / l); }, mix = (a, b, t) => a.map((v, k) => v + (b[k] - v) * t);
const TAU = Math.PI * 2;
/** A line through `points`, as smooth as `many` places on it allow. */
export const eased = (points, many) => Array.from({ length: many + 1 }, (_, n) => { const at = (n / many) * (points.length - 1), k = Math.min(points.length - 2, Math.floor(at)), t = at - k, [a, b, c, d] = [points[Math.max(0, k - 1)], points[k], points[k + 1], points[Math.min(points.length - 1, k + 2)]]; return b.map((v, i) => 0.5 * (2 * v + (c[i] - a[i]) * t + (2 * a[i] - 5 * v + 4 * c[i] - d[i]) * t * t + (3 * v - a[i] - 3 * c[i] + d[i]) * t * t * t)); });

/** Collects what is grown, by what it is made of. `fine`: with all that one sees only from near. */
export const createGrown = ({ seed = 7, fine = true } = {}) => {
  const all = new Map(), dice = sameDice(seed), of = (name) => { if (!all.has(name)) all.set(name, { position: [], normal: [], along: [], spot: [], what: [], order: [] }); return all.get(name); };
  // Rows of points, [where, across, along, half as wide, half as long], as one skin; which way it faces follows from its rows. `both`: seen from behind too.
  const skin = (name, rows, ribs, luck, { flip = false, both = false } = {}) => {
    const it = of(name), wide = rows[0].length, tall = rows.length, facing = rows.map((row, r) => row.map((_, k) => { const closed = row[0][5], a = closed && (k === 0 || k === wide - 1) ? wide - 2 : Math.max(0, k - 1), b = closed && (k === 0 || k === wide - 1) ? 1 : Math.min(wide - 1, k + 1), up = less(rows[Math.min(tall - 1, r + 1)][k][0], rows[Math.max(0, r - 1)][k][0]); return [unit(cross(less(row[b][0], row[a][0]), up)), unit(up)]; }));
    for (const s of both ? [1, -1] : [flip ? -1 : 1]) {
      const from = it.position.length / 3;
      rows.forEach((row, r) => row.forEach(([at, u, v, w, h], k) => { const [n, up] = facing[r][k]; it.position.push(...(both ? plus(at, n, s * 0.04) : at)); it.normal.push(n[0] * s, n[1] * s, n[2] * s); it.along.push(...up); it.spot.push(u, v, w, h); it.what.push(ribs, s < 0 ? 1 : 0, luck * 255, 0); }));
      for (let r = 0; r < tall - 1; r += 1) for (let k = 0; k < wide - 1; k += 1) { const a = from + r * wide + k, b = a + 1, c = a + wide, d = c + 1; it.order.push(...(s > 0 ? [a, b, d, a, d, c] : [a, d, b, a, c, d])); }
    }
  };
  const g = {
    dice, fine,
    /** A trunk, a root or a vine along `points`; `thick(t)`: how thick at t (0 to 1). `folds`: how many folds run along it, `deep`: how deep they are, `turn`: how often they go round it. */
    trunk(name, points, thick, { sides = 12, folds = 0, deep = 0.12, turn = 0, luck = dice() } = {}) {
      let x = null, gone = 0; const last = points.length - 1, long = points.reduce((sum, v, n) => sum + (n ? Math.hypot(...less(v, points[n - 1])) : 0), 0), shift = dice() * 9, rows = points.map((at, n) => {
        const way = unit(less(points[Math.min(last, n + 1)], points[Math.max(0, n - 1)])); x = unit(x ? plus(x, way, -dot(x, way)) : cross(Math.abs(way[2]) > 0.8 ? [1, 0, 0] : [0, 0, 1], way)); const y = cross(way, x), t = n / last, r = thick(t); if (n) gone += Math.hypot(...less(at, points[n - 1]));
        return Array.from({ length: sides + 1 }, (_, k) => { const a = (k / sides) * TAU, fold = folds ? Math.abs(Math.cos(((a + turn * TAU * t) * folds) / 2 + shift + 0.5 * Math.sin(t * 9 + shift))) ** 0.7 : 1, off = r * (1 - deep + deep * 1.4 * fold); return [plus(plus(at, x, Math.cos(a) * off), y, Math.sin(a) * off), (k / sides) * TAU * Math.max(0.4, r), gone, TAU * r, long, 1]; });
      });
      skin(name, rows, folds, luck); return g;
    },
    /** A leaf: its stalk at `at`, `long` along `way`, `wide`, its face towards `up`. `cup`: how far its sides are lifted; `bow`: how far it bends down on its way (or up, below 0); `tip`: how far its end turns up again. */
    leaf(name, at, way, up, long, wide, { cup = 0.25, bow = 0.15, tip = 0.1, fat = 0.42, both = true, rows: many = fine ? 5 : 2, across = 2, rib = false, rim = null, luck = dice() } = {}) {
      const z = unit(way), face = unit(plus(up, z, -dot(up, z))), x = cross(z, face), half = (t) => (wide / 2) * Math.sin(Math.PI * Math.min(1, t) ** (fat < 0.5 ? 0.75 : 1)) ** 0.8 + wide * 0.02 * (1 - t), place = (t, s) => { const w = half(t), low = -bow * long * t * t + tip * long * Math.max(0, t - 0.6) ** 2 * 6; return plus(plus(plus(at, z, long * t), x, s * w), face, low + cup * w * s * s); };
      const line = Array.from({ length: many + 1 }, (_, n) => n / many); skin(name, line.map((t) => Array.from({ length: across + 1 }, (_, k) => { const s = (k / across) * 2 - 1; return [place(t, s), s * half(t), (t - 0.5) * long, Math.max(0.05, half(t)), long / 2, 0]; })), 7, luck, { both, flip: false });
      if (rim && fine) for (const s of [-1, 1]) g.trunk(rim, line.map((t) => place(t, s)), () => Math.max(0.05, wide * 0.011), { sides: 3 }); if (fine && rib) g.trunk("bark", line.slice(0, -1).map((t) => plus(place(t, 0), face, -0.12)), (t) => wide * 0.028 * (1.1 - t), { sides: 5 }); return g;
    },
    /** Leaves in a clump, `r` round `mid`, on cards of some hundred small leaves each; lit as a ball would be. `up`: its top; `flat`: how much lower than wide. `dark`: how much shade it stands in, 0 to 1. */
    clump(mid, r, { up = [0, 0, 1], flat = 0.7, cards = fine ? 6 : 2, dark = 0 } = {}) {
      const it = of("foliage"), first = dice() * TAU, x = unit(cross(Math.abs(up[2]) > 0.9 ? [1, 0, 0] : [0, 0, 1], up)), y = cross(up, x);
      for (let n = 0; n < cards; n += 1) {
        const h = 1 - (1.55 * (n + 0.3)) / cards, k = Math.sqrt(Math.max(0, 1 - h * h)), a = first + n * 2.39996, way = plus(plus(up.map((v) => v * h), x, Math.cos(a) * k), y, Math.sin(a) * k), at = plus(plus(mid, way, r * 0.42), up, -r * (1 - flat) * h * 0.42), lean = unit(plus(way, [dice() - 0.5, dice() - 0.5, dice() - 0.5], 0.9)), u = unit(cross(Math.abs(lean[2]) > 0.9 ? [1, 0, 0] : [0, 0, 1], lean)), v = cross(lean, u), big = r * (0.72 + 0.25 * dice()), luck = dice();
        for (const s of [1, -1]) { const from = it.position.length / 3; for (const [p, q] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { const spot = plus(plus(at, u, p * big), v, q * big), n_ = unit(plus(unit(plus(spot, mid, -1)), up, 0.35)), out = Math.min(1, Math.max(0, 0.5 + 0.5 * dot(plus(spot, mid, -1), up) / r)); it.position.push(...spot); it.normal.push(...n_); it.along.push(...v); it.spot.push(p * big, q * big, big, big); it.what.push(255 * (0.25 + 0.75 * out) * (1 - dark), 0, luck * 255, 0); } it.order.push(...(s > 0 ? [0, 1, 2, 0, 2, 3] : [0, 2, 1, 0, 3, 2]).map((v_) => from + v_)); }
      } return g;
    },
    /** A window of `floors` floors: four corners, the first two at its foot, seen from outside. */
    window(name, [a, b, c, d], floors = 1) { const wide = Math.hypot(...less(b, a)) / 2, tall = (Math.hypot(...less(d, a)) + Math.hypot(...less(c, b))) / 4, it = of(name), n = unit(cross(less(b, a), less(d, a))), along = unit(less(b, a)), from = it.position.length / 3, luck = dice(); for (const [v, u, h] of [[a, -1, -1], [b, 1, -1], [c, 1, 1], [d, -1, 1]]) { it.position.push(...v); it.normal.push(...n); it.along.push(...along); const mid = mix(a, b, 0.5), off = dot(less(v, mid), along); it.spot.push(off, h * tall, wide, tall); it.what.push(0, floors, luck * 255, 0); } it.order.push(from, from + 1, from + 2, from, from + 2, from + 3); return g; },
    done: () => [...all].map(([name, it]) => {
      const shape = new BufferGeometry(), many = it.position.length / 3, small = (rows, size, Kind, by) => { const out = new Kind(many * 4), most = Kind === Int16Array ? 32767 : 255; for (let n = 0; n < many; n += 1) for (let k = 0; k < size; k += 1) out[n * 4 + k] = Math.max(-most, Math.min(most, Math.round(rows[n * size + k] * by))); return out; };
      shape.setAttribute("position", new BufferAttribute(Float32Array.from(it.position), 3)); shape.setAttribute("normal", new BufferAttribute(small(it.normal, 3, Int8Array, 127), 4, true)); shape.setAttribute("along", new BufferAttribute(small(it.along, 3, Int8Array, 127), 4, true)); shape.setAttribute("spot", new BufferAttribute(small(it.spot, 4, Int16Array, 100), 4)); shape.setAttribute("what", new BufferAttribute(small(it.what, 4, Uint8Array, 1), 4)); shape.setIndex(new BufferAttribute(Uint32Array.from(it.order), 1)); return [name, shape];
    }),
  };
  return g;
};

// --- What they are made of, as `more` of the ships' plates: `c` its colour, `f` the way it faces, `own` light of its own. `w_`: how much of it one point of the picture covers.
const LIES = "vec2 u1_ = dFdx(spot_.xy), u2_ = dFdy(spot_.xy); float w_ = max(length(vec2(u1_.x, u2_.x)), length(vec2(u1_.y, u2_.y))), luck_ = floor(what_.z + .5) / 255.; vec3 T_ = normalize(along_ + 1e-5), X_ = cross(T_, normalize(n));";
const v3 = (a) => `vec3(${a.map((v) => v.toFixed(3)).join(", ")})`;
// Bark: long lines that run along the trunk, split and meet; finer ones between them, and a little moss. Worked out where it lies on the trunk, so that it runs along every root.
const barkOf = (moss) => `vec2 q_ = spot_.xy; float bend_ = 1.1 * wave(vec3(q_ * vec2(.22, .05), luck_ * 40.)) + .35 * wave(vec3(q_ * vec2(.9, .16), luck_ * 40. + 5.)); float near_ = smoothstep(.9, .15, w_), close_ = smoothstep(.2, .04, w_), tiny_ = smoothstep(.05, .012, w_);
    #define LINE_(v) (abs(wave(v) - .5) * 2.)
    vec3 a_ = vec3(q_.x * 1.7 + bend_ * 1.7, q_.y * .085, luck_ * 60.), b_ = vec3(q_.x * 5.2 + bend_ * 5.2, q_.y * .3, luck_ * 60. + 9.), fine_ = vec3(q_.x * 15. + bend_ * 15., q_.y * 1.1, 4.); float big_ = LINE_(a_), big2_ = LINE_(a_ + vec3(.1, 0., 0.)), small_ = LINE_(b_), small2_ = LINE_(b_ + vec3(.12, 0., 0.)), grain_ = LINE_(fine_), grain2_ = LINE_(fine_ + vec3(.15, 0., 0.));
    c = paint * (.86 + .28 * cloudy(o * .035, 3)) * mix(.86, .55 + .55 * smoothstep(0., .45, big_), near_) * mix(.93, .66 + .44 * smoothstep(0., .4, small_), near_) * mix(1., .72 + .36 * smoothstep(0., .4, grain_), close_) * (1. + (wave(vec3(q_ * vec2(70., 9.), 2.)) - .5) * .35 * tiny_); rough = .88;
    f = normalize(f - X_ * ((big2_ - big_) * 1.5 * near_ + (small2_ - small_) * .8 * near_ + (grain2_ - grain_) * .5 * close_));
    float grow_ = ${moss.toFixed(2)} * smoothstep(.5, .8, cloudy(o * .06 + 7., 4) + .1 * (wave(o * 1.7) - .5)); c = mix(c, ${v3([0.034, 0.055, 0.02])} * (.7 + .8 * wave(o * 6.)), grow_);`;
const bark = (moss, light) => `{ ${LIES} ${barkOf(moss)} ${light} }`;
// Many small leaves on a card; `what_.x`: how much light gets to it. What is no leaf isn't there.
const foliage = (young, light) => `{ ${LIES} vec2 half_ = max(spot_.zw, vec2(.05)); float cut_ = 0., tone_ = 0., rib_ = 0.; vec2 tilt_ = vec2(0.); float far_ = smoothstep(.16, .5, w_);
    for (int k = 0; k < 3; k++) { float a_ = float(k) * 1.1 + luck_ * 6.; mat2 turn_ = mat2(cos(a_), sin(a_), -sin(a_), cos(a_)); vec2 q_ = turn_ * spot_.xy / .62 + float(k) * .37, id_ = floor(q_), mid_ = (id_ + .5 - float(k) * .37) * .62 * turn_, l_ = fract(q_) - .5; float r_ = dice(vec3(id_, luck_ * 91. + float(k) * 7.)), out_ = length(mid_ / half_); if (out_ + .5 * wave(vec3(mid_ * .9, luck_ * 30.)) + .25 * r_ > 1.12) continue;
      float b_ = r_ * 40.; l_ = mat2(cos(b_), sin(b_), -sin(b_), cos(b_)) * l_; float y_ = l_.y / .52, wide_ = .27 * (1. - y_ * y_) * (1. - .35 * y_); if (abs(l_.x) < wide_ + w_ * .4) { cut_ = 1.; tone_ = .62 + .7 * fract(r_ * 17.); rib_ = smoothstep(.03 + w_ * .5, 0., abs(l_.x)); tilt_ = vec2(cos(b_), sin(b_)) * (l_.x > 0. ? .32 : -.32) + (vec2(fract(r_ * 7.), fract(r_ * 13.)) - .5) * .9; } }
    { float out_ = length(spot_.xy / half_), n_ = wave(vec3(spot_.xy * 1.5, luck_ * 30.)) * .5 + wave(vec3(spot_.xy * .6, luck_ * 30.)) * .4; float solid_ = step(out_ + n_, 1.2); if (far_ > .99 || (far_ > 0. && dice(vec3(floor(spot_.xy / .62), 3.)) < far_)) { cut_ = solid_; tone_ = .75 + .45 * n_; } }
    if (cut_ < .5) discard; float open_ = what_.x / 255.; c = mix(paint, ${v3(young)}, clamp(.55 * (tone_ - .7) + .35 * luck_, 0., 1.)) * tone_ * (.22 + .9 * open_ * open_) * (1. + .3 * rib_); f = normalize(f + X_ * tilt_.x + T_ * tilt_.y); rough = .62;
    own += c * vec3(1.15, 1.2, .5) * .3 * max(0., -dot(f, sun)) * shade * open_; ${light} }`;
// A leaf: a rib down the middle, fine veins from it, dry and eaten places, light through it from behind.
const leaf = (young, light) => `{ ${LIES} vec2 half_ = max(spot_.zw, vec2(.05)); float s_ = spot_.x / half_.x, t_ = spot_.y / half_.y * .5 + .5, near_ = smoothstep(.3, .04, w_), side_ = abs(spot_.x), run_ = (spot_.y - side_ * 1.1) / half_.y * 7., line_ = abs(fract(run_) - .5), vein_ = smoothstep(.12 + w_, .0, .5 - line_) * smoothstep(1., .6, abs(s_)), mid_ = smoothstep(.045 + w_ / half_.x, 0., abs(s_)), cells_ = wave(vec3(spot_.xy * 4.5, luck_ * 50.)), patch_ = cloudy(vec3(spot_.xy * .55, luck_ * 80.), 4), net_ = abs(wave(vec3(spot_.xy * 9., luck_ * 12.)) - .5) * 2., dry_ = cloudy(vec3(spot_.xy * .8 + 4., luck_ * 30.), 3);
    c = mix(paint, ${v3(young)}, clamp(.8 * luck_ * luck_ + .5 * (patch_ - .4), 0., 1.)) * (.5 + .85 * patch_) * (.75 + .5 * fract(luck_ * 17.)) * (1. + (cells_ - .5) * .4 * near_) * mix(1., .8 + .3 * smoothstep(0., .25, net_), smoothstep(.08, .02, w_)); c *= .55 + .45 * smoothstep(0., .4, t_); c = mix(c, c * 1.45, max(.5 * vein_ * near_, mid_ * .8)); c = mix(c, ${v3([0.13, 0.085, 0.032])}, smoothstep(.72, .98, dry_ + .3 * smoothstep(.72, 1., max(abs(s_), t_))) * .55);
    f = normalize(f + X_ * (sign(fract(run_) - .5) * vein_ * .2 * near_ + (cells_ - .5) * .25 * near_ + s_ * .18)); rough = .5 + .2 * patch_; if (what_.y > .5) { c *= vec3(.75, .85, .7); rough = .75; }
    own += c * vec3(1.15, 1.2, .5) * .4 * max(0., -dot(normalize(f), sun)) * shade; ${light} }`;
// A wall of bark with rounded openings in it, `wide` and `tall` metres from one to the next, each 2 to 3 m high, and behind each a hollow lit warm from within: its far side is round, a shelf runs along it, somebody or a plant stands dark before the light.
const hollows = (wide, tall, light) => `{ ${LIES} ${barkOf(0.25)} vec2 half_ = max(spot_.zw, vec2(.05)), cells_ = max(vec2(1.), floor(2. * half_ / vec2(${wide.toFixed(2)}, ${tall.toFixed(2)}) + .5)), size_ = 2. * half_ / cells_, g_ = (spot_.xy / half_ * .5 + .5) * cells_, id_ = clamp(floor(g_), vec2(0.), cells_ - 1.); float pair_ = floor(id_.x / 2.) * 2., both_ = step(pair_ + 1.5, cells_.x) * step(.64, dice(vec3(pair_, id_.y, luck_ * 53. + 2.))); vec3 key_ = vec3(id_, luck_ * 71.); float r_ = dice(key_), r2_ = dice(key_ + 3.), r3_ = dice(key_ + 7.);
    if (both_ > .5) { id_.x = pair_; key_ = vec3(id_, luck_ * 71.); r_ = dice(key_); r2_ = dice(key_ + 3.); r3_ = dice(key_ + 7.); }
    vec2 at_ = (g_ - id_ - vec2(.5 + .5 * both_, .5)) * size_ - vec2((r_ - .5) * 1.5, (r2_ - .5) * 1.0 - .1), open_ = vec2(.62 + .55 * r2_, .85 + .62 * r_ * r_); if (both_ > .5) open_ = vec2(2.3 + .9 * r2_, 1.25 + .2 * r_); else if (r3_ > .66) at_ = vec2(40.); else if (r3_ < .16) open_ *= .55;
    #define DOOR_(p) (length(vec2((p).x / (open_.x * (1. - .22 * smoothstep(0., open_.y, (p).y))), (p).y / open_.y)) - 1.)
    if (both_ > .5 && at_.y < 0.) at_.y *= 2.1; float d0_ = DOOR_(at_), e_ = d0_ * min(open_.x, open_.y); vec3 look_ = normalize(p - eye), n0_ = normalize(n), A_ = cross(T_, n0_); if (dot(A_, X_) < 0.) A_ = -A_; vec3 d_ = vec3(dot(look_, A_), dot(look_, T_), max(.12, -dot(look_, n0_)));
    float lip_ = smoothstep(.42, .1, e_) * smoothstep(-.02, .06, e_); c = mix(c, ${v3([0.25, 0.145, 0.068])} * (.75 + .4 * small_), lip_ * .85); f = normalize(f + (A_ * at_.x + T_ * at_.y) / max(.2, length(at_)) * lip_ * .5 * near_); float lit_ = max(both_, step(r3_, .56)) * (.65 + .5 * r_), soft_ = max(.012, w_);
    own += c * vec3(1.3, .92, .46) * lit_ * (lip_ * .9 + .35 * exp(-max(0., e_) * 2.2)) * step(0., e_);
    if (e_ < 0.) { vec2 rim_ = at_ + d_.xy / d_.z * .45; float side_ = smoothstep(-.02, .05 + soft_, DOOR_(rim_));
      float t_ = 3.6 / d_.z; vec2 b_ = at_ + d_.xy * t_, wall_ = b_ / vec2(size_.x * .62, 1.75); float back_ = max(0., 1. - dot(wall_, wall_)); vec3 hue_ = mix(vec3(1.25, .7, .24), vec3(1.3, .86, .42), r2_); vec3 in_ = hue_ * (.16 + .75 * back_ * back_) * (.8 + .4 * wave(vec3(b_ * vec2(3., .7), luck_ * 9.)));
      vec2 lamp_ = at_ + d_.xy / d_.z * 2.2 - vec2((r_ - .5) * .9, 1.0); float ball_ = length(lamp_); in_ += vec3(1.5, .95, .38) * exp(-ball_ * 2.6) * .6; in_ = mix(in_, vec3(3., 2.1, 1.), smoothstep(.13 + soft_, .09, ball_));
      { vec2 q_ = at_ + d_.xy / d_.z * 3.3; float shelf_ = smoothstep(soft_, -soft_, abs(q_.y + .25 + .1 * r_) - .035), pots_ = 0.; float n_ = floor(q_.x / .34), k_ = dice(vec3(n_, key_.xy)); pots_ = smoothstep(soft_, -soft_, length((vec2((fract(q_.x / .34) - .5) * .34, q_.y + .25 + .1 * r_ - .05 - .13 * k_)) / vec2(.6, 1. + k_)) - .12) * step(.35, k_); in_ *= 1. - .75 * max(shelf_, pots_) * step(.4, r2_); }
      { vec2 q_ = at_ + d_.xy / d_.z * 1.5 - vec2((r2_ - .5) * open_.x * 1.1, -open_.y - .1); float who_ = 0.; if (r_ < .3) { float s_ = q_.y / 1.72, body_ = max(abs(q_.x + .03 * sin(q_.y * 4.)) - mix(.27, .15, smoothstep(0., .62, s_)) - .07 * smoothstep(.12, .0, abs(s_ - .78)), q_.y - 1.47), head_ = length((q_ - vec2(.02, 1.62)) / vec2(.82, 1.)) - .135, hair_ = length((q_ - vec2(.0, 1.5)) / vec2(.8, 1.35)) - .15; who_ = smoothstep(soft_, -soft_, min(body_, min(head_, hair_))); } else if (r_ > .62) { float l_ = length((q_ - vec2(0., .75)) / vec2(.5, .7)) + .75 * (wave(vec3(q_ * 6., r2_ * 30.)) - .5); who_ = smoothstep(1. + soft_ * 2., 1. - soft_ * 2., l_); } in_ = mix(in_, vec3(.035, .022, .01), who_ * .94); }
      in_ *= mix(.05, 1.15, max(both_, step(r3_, .56))); float blur_ = smoothstep(.12, .6, w_); in_ = mix(in_, hue_ * .5 * lit_, blur_); vec3 edge_ = ${v3([0.25, 0.145, 0.068])} * (.5 + .5 * small_); c = mix(vec3(.004), edge_, side_); own = mix(in_, edge_ * hue_ * lit_ * .8, side_) ; rough = .9; } ${light} }`;
/** Their paints, for a station's own list: `bark`, `wood` (paler, without moss), `leaf`, `gilt` (a thin edge of gold), `lamp` (a bud that shines), `room` (bark with openings and lit hollows behind them), `foliage` (small leaves on cards). `light`: GLSL for what shines on them. */
export const grownPaints = ({ light = "", bark: b = [0.118, 0.076, 0.043], wood = [0.21, 0.145, 0.082], leaf: l = [0.062, 0.112, 0.034], young = [0.135, 0.19, 0.056], lamp = [2.1, 1.35, 0.5] } = {}) => ({
  bark: { paint: b, rough: 0.82, metal: 0, plates: 0.2, seams: 0, more: bark(0.75, light) }, wood: { paint: wood, rough: 0.7, metal: 0, plates: 0.2, seams: 0, more: bark(0.12, light) }, leaf: { paint: l, rough: 0.5, metal: 0, plates: 0.2, seams: 0, more: leaf(young, light) },
  room: { paint: b, rough: 0.1, metal: 0, plates: 0.2, seams: 0, more: hollows(4.5, 4.1, light) }, foliage: { paint: l, rough: 0.6, metal: 0, plates: 0.2, seams: 0, more: foliage(young, light) },
  gilt: { paint: [0.5, 0.31, 0.07], rough: 0.42, metal: 0.8, plates: 0.2, seams: 0, more: `c = paint * (.72 + .5 * wave(o * 1.7)); rough = .28 + .2 * wave(o * 5.); ${light}` }, lamp: { paint: [0.5, 0.35, 0.15], rough: 0.5, metal: 0, plates: 0.2, seams: 0, glows: lamp, more: "" },
});
