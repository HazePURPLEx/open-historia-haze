/*! Open Historia — plates, windows and pipes for the outside of a station, in metres © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Every plate is a shape of its own, with straight edges, a bevel and a gap to the next, so that nothing smears however near one flies. What is finer than that (seams, bolts,
// slits, the rooms behind a window) is worked out from where a point lies on its plate: `spot`: [along, up, half as wide, half as high], from the middle of it; `what`: [how many fields across, how many up, its luck, and whose lamps shine on it (`lamps`)].
import { BufferAttribute, BufferGeometry } from "three";
import { sameDice } from "../../../runtime/space/age/galaxyShape.js";

const plus = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], less = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], unit = (a) => { const l = Math.hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }, mix = (a, b, t) => a.map((v, n) => v + (b[n] - v) * t);
const wayOf = ([a, b, c, d]) => unit(cross(less(c, a), less(d, b)));
/** Four corners, the first two at the foot of it, seen from outside: turned round if they lie the other way than `out`. */
const facing = (quad, out) => (dot(wayOf(quad), out) < 0 ? [quad[1], quad[0], quad[3], quad[2]] : quad);

/** Collects shapes by what they are made of. `fine`: with everything small on it; else only what one sees from far. */
export const createSlabs = ({ seed = 7, fine = true, lamps = 0 } = {}) => {
  const all = new Map(), dice = sameDice(seed), of = (name) => { if (!all.has(name)) all.set(name, { position: [], normal: [], along: [], spot: [], what: [], order: [] }); return all.get(name); };
  const quad = (name, corners, { out = null, fields = [1, 1], luck = dice(), smooth = null } = {}) => {
    const q = out ? facing(corners, out) : corners, n = wayOf(q), it = of(name), across = unit(less(q[1], q[0])), up = cross(n, across), low = Math.hypot(...less(q[1], q[0])) / 2, high = Math.hypot(...less(q[2], q[3])) / 2, tall = Math.abs(dot(less(mix(q[2], q[3], 0.5), mix(q[0], q[1], 0.5)), up)) / 2;
    const spots = [[-low, -tall, low, tall], [low, -tall, low, tall], [high, tall, high, tall], [-high, tall, high, tall]];
    const from = it.position.length / 3; for (let k = 0; k < 4; k += 1) { it.position.push(...q[k]); it.normal.push(...(smooth ? smooth[k] : n)); it.along.push(...across); it.spot.push(...spots[k]); it.what.push(fields[0], fields[1], luck * 255, lamps); } it.order.push(from, from + 1, from + 2, from, from + 2, from + 3); return b;
  };
  const drawnIn = (q, by) => q.map((v, k) => { const next = unit(less(q[(k + 1) % 4], v)), last = unit(less(q[(k + 3) % 4], v)); return plus(plus(v, next, by), last, by); });
  const b = {
    dice, fine, quad,
    /** A plate that lies on `corners`, `lift` over them. `gap`: how far it stays from its edges. */
    slab(name, corners, out, { lift = 0.35, gap = 0.09, bevel = 0.12, field = 3, deep = 0.3, fields = null, edge = "edge" } = {}) {
      const q = facing(corners, out), n = wayOf(q), wide = (Math.hypot(...less(q[1], q[0])) + Math.hypot(...less(q[2], q[3]))) / 2, tall = Math.hypot(...less(q[3], q[0])), luck = dice(), foot = drawnIn(q, gap), top = drawnIn(q, gap + bevel).map((v) => plus(v, n, lift));
      quad(name, top, { fields: fields || [Math.max(1, Math.round(wide / field)), Math.max(1, Math.round(tall / (field * 0.85)))], luck }); const low = foot.map((v) => plus(v, n, -deep)), high = foot.map((v) => plus(v, n, lift - bevel));
      for (let k = 0; k < 4; k += 1) { const m = (k + 1) % 4; quad(edge, [high[k], high[m], top[m], top[k]], { luck }); if (fine) quad("dark", [low[k], low[m], high[m], high[k]], { luck }); } return b;
    },
    /** A box: `at` the middle of its foot, `x`, `y`, `z` its ways (y: up from what it stands on), with half its length and width, and its height. */
    box(name, at, [x, y, z], [l, h, w], { bevel = 0, fields = [1, 1], edge = "edge" } = {}) {
      const p = (a, k, c, inn = 0) => plus(plus(plus(at, x, a * (l - inn)), y, k), z, c * (w - inn)), ring = (k, inn) => [p(-1, k, -1, inn), p(1, k, -1, inn), p(1, k, 1, inn), p(-1, k, 1, inn)], low = ring(0, 0), mid = ring(h - bevel, 0), top = ring(h, bevel), luck = dice(), outs = [plus([0, 0, 0], z, -1), x, z, plus([0, 0, 0], x, -1)];
      quad(name, top, { out: y, luck, fields }); for (let k = 0; k < 4; k += 1) { const m = (k + 1) % 4; quad(name, [low[k], low[m], mid[m], mid[k]], { out: outs[k], luck, fields }); if (bevel) quad(edge, [mid[k], mid[m], top[m], top[k]], { out: plus(outs[k], y), luck }); } return b;
    },
    /** A round bar through points. */
    pipe(name, points, r, sides = 8) {
      let last = null; const ups = unit(Math.abs(unit(less(points[1], points[0]))[2]) > 0.9 ? [1, 0, 0] : [0, 0, 1]), rings = points.map((at, n) => { const way = unit(less(points[Math.min(points.length - 1, n + 1)], points[Math.max(0, n - 1)])), x = unit(cross(ups, way)), y = cross(way, x); return Array.from({ length: sides + 1 }, (_, k) => { const a = (k / sides) * Math.PI * 2, n_ = plus(plus([0, 0, 0], x, Math.cos(a)), y, Math.sin(a)); return [plus(at, n_, r), n_]; }); }), luck = dice();
      for (const ring of rings) { if (last) for (let k = 0; k < sides; k += 1) quad(name, [last[k][0], last[k + 1][0], ring[k + 1][0], ring[k][0]], { out: last[k][1], luck, smooth: dot(wayOf([last[k][0], last[k + 1][0], ring[k + 1][0], ring[k][0]]), last[k][1]) < 0 ? [last[k + 1][1], last[k][1], ring[k][1], ring[k + 1][1]] : [last[k][1], last[k + 1][1], ring[k + 1][1], ring[k][1]] }); last = ring; } return b;
    },
    /** Plates all over four corners: split where they are larger than `most` ([along, up]), one here and there left out, so that one sees the works under it. */
    plated(name, corners, out, { most = [9, 6], lift = [0.22, 0.5], bare = 0.06, ...how } = {}) {
      const q = facing(corners, out), wide = Math.hypot(...less(q[1], q[0])), wide2 = Math.hypot(...less(q[2], q[3])), tall = Math.hypot(...less(q[3], q[0])), cut = () => 0.36 + 0.28 * dice(), again = (one) => b.plated(name, one, out, { most, lift, bare, ...how });
      if (Math.max(wide, wide2) > most[0]) { const t = cut(), low = mix(q[0], q[1], t), high = mix(q[3], q[2], t); again([q[0], low, high, q[3]]); return again([low, q[1], q[2], high]); }
      if (tall > most[1]) { const t = cut(), left = mix(q[0], q[3], t), right = mix(q[1], q[2], t); again([q[0], q[1], right, left]); return again([left, right, q[2], q[3]]); }
      if (fine && wide > 2.4 && tall > 2.4 && dice() < bare) return b.works(q, out); return b.slab(dice() < 0.13 ? "shade" : name, q, out, { lift: lift[0] + (lift[1] - lift[0]) * dice(), ...how });
    },
    /** What is under a plate that isn't there: boxes, pipes and a frame round them. */
    works(corners, out) {
      const q = facing(corners, out), n = wayOf(q), x = unit(less(q[1], q[0])), z = cross(n, x), wide = Math.min(Math.hypot(...less(q[1], q[0])), Math.hypot(...less(q[2], q[3]))) / 2, tall = Math.hypot(...less(q[3], q[0])) / 2, mid = mix(mix(q[0], q[2], 0.5), mix(q[1], q[3], 0.5), 0.5), at = (u, v, h = 0) => plus(plus(plus(mid, x, u), z, v), n, h), way = [x, n, z];
      quad("dark", q, { fields: [Math.ceil(wide), Math.ceil(tall)] }); for (const s of [-1, 1]) { b.box("shade", at(0, s * (tall - 0.2)), way, [wide - 0.1, 0.3, 0.16]); b.box("shade", at(s * (wide - 0.2), 0), way, [0.16, 0.3, tall - 0.1]); }
      for (let k = Math.ceil(wide * tall * 0.5); k > 0; k -= 1) { const l = 0.25 + 0.55 * dice(), w = 0.2 + 0.4 * dice(); b.box(dice() < 0.5 ? "steel" : "shade", at((dice() * 2 - 1) * (wide - l - 0.4), (dice() * 2 - 1) * (tall - w - 0.4)), way, [l, 0.15 + 0.35 * dice(), w], { bevel: 0.04 }); }
      for (let k = 0; k < 3; k += 1) { const v = (dice() * 2 - 1) * (tall - 0.5), h = 0.2 + 0.2 * dice(), r = 0.06 + 0.07 * dice(); b.pipe("steel", [at(0.35 - wide, v, h), at(wide - 0.35, v, h)], r); } return b;
    },
    /** [[what it is made of, its shape]], packed small: `spot` in centimetres. */
    done: () => [...all].map(([name, it]) => {
      const shape = new BufferGeometry(), many = it.position.length / 3, small = (rows, size, Kind, by) => { const out = new Kind(many * 4); for (let n = 0; n < many; n += 1) for (let k = 0; k < size; k += 1) out[n * 4 + k] = Math.round(rows[n * size + k] * by); return out; };
      shape.setAttribute("position", new BufferAttribute(Float32Array.from(it.position), 3)); shape.setAttribute("normal", new BufferAttribute(small(it.normal, 3, Int8Array, 127), 4, true)); shape.setAttribute("along", new BufferAttribute(small(it.along, 3, Int8Array, 127), 4, true)); shape.setAttribute("spot", new BufferAttribute(small(it.spot, 4, Int16Array, 100), 4)); shape.setAttribute("what", new BufferAttribute(small(it.what, 4, Uint8Array, 1), 4)); shape.setIndex(new BufferAttribute(Uint32Array.from(it.order), 1)); return [name, shape];
    }),
  };
  return b;
};

// --- What they are made of, as `more` of the ships' plates (fly/ships.js). `c`: its colour, `f`: the way it faces, `own`: light of its own.
const LIES = `vec2 u1_ = dFdx(spot_.xy), u2_ = dFdy(spot_.xy); vec3 T_ = normalize(along_), B_ = cross(normalize(n), T_);
  vec2 half_ = max(spot_.zw, vec2(.01)), n_ = max(vec2(1.), floor(what_.xy + .5)), size_ = 2. * half_ / n_, g_ = (spot_.xy / half_ * .5 + .5) * n_, id_ = clamp(floor(g_), vec2(0.), n_ - 1.), at_ = (g_ - id_ - .5) * size_, e_ = size_ * .5 - abs(at_), all_ = half_ - abs(spot_.xy); float w_ = max(length(vec2(u1_.x, u2_.x)), length(vec2(u1_.y, u2_.y))), luck_ = what_.z / 255., r1_ = dice(vec3(id_, luck_ * 53.)), r2_ = dice(vec3(id_ * 1.7 + 3., luck_ * 31.));`;
const skin = (dirt = 1, light = "") => `{ ${LIES} vec2 lean_ = vec2(0.); float near_ = smoothstep(.12, .02, w_), edge_ = min(e_.x, e_.y), mid_ = cloudy(o * .33, 4), fine_ = wave(o * 6.), drip_ = cloudy(vec3(spot_.x * .9, spot_.y * .06, luck_ * 40.), 3);
    c = paint * (.9 + .2 * luck_) * (.95 + .1 * r1_) * (.84 + .32 * mid_); rough = how.x + .12 * (mid_ - .5) + .06 * fine_;
    float seam_ = (1. - smoothstep(.012, .022 + w_ * .8, edge_)) * min(1., .03 / w_); lean_ += vec2(sign(at_.x) * step(e_.x, .05), sign(at_.y) * step(e_.y, .05)) * .4 * near_;
    float ring_ = edge_ - .3; if (r1_ > .55) { float step_ = smoothstep(.03, 0., abs(ring_)) * near_; lean_ -= (e_.x < e_.y ? vec2(sign(at_.x), 0.) : vec2(0., sign(at_.y))) * step_ * .5; c *= 1. - .3 * step_; if (ring_ > 0.) c *= r1_ > .82 ? .8 : .93; }
    if (r1_ > .9 && ring_ > .1) { float s_ = at_.y / .16, slit_ = smoothstep(.12, .24, abs(fract(s_) - .5)); c *= mix(.25, 1., mix(.62, slit_, near_)); lean_.y += (fract(s_) - .5) * 1.2 * near_; }
    { vec2 bolts_ = mod(e_, vec2(.75, .75)); float bolt_ = length(vec2(edge_ - .12, (e_.x < e_.y ? bolts_.y : bolts_.x) - .37)); c *= 1. - .4 * smoothstep(.02, .006, abs(bolt_ - .035)) * near_; }
    if (r2_ > .93 && abs(at_.y) < .11 && abs(at_.x) < size_.x * .3) c = mix(c, vec3(.03, .035, .04), step(.35, dice(vec3(floor(at_.x / .16), id_))) * step(.2, fract(at_.x / .16)) * .8 * near_);
    c *= 1. - .7 * seam_; c *= 1. - ${(0.3 * dirt).toFixed(2)} * smoothstep(.5, .85, drip_); c *= 1. - ${(0.28 * dirt).toFixed(2)} * smoothstep(.5, 0., min(all_.x, all_.y)) * (.4 + .6 * mid_); c = mix(c, c * 1.5 + .02, smoothstep(.68, .86, mid_ * .6 + fine_ * .4) * smoothstep(.9, .05, min(all_.x, all_.y)) * .5);
    f = normalize(f + (T_ * lean_.x + B_ * lean_.y) * .8); rough = clamp(rough + .14 * drip_, .2, 1.); lamps_ = 0.; ${light} }`;
// Rooms behind glass, worked out from the way one looks: walls, a ceiling with its lamp, a floor, and somebody's things standing against the back.
const rooms = ({ wall, deep, frame, lit, cyan }) => `{ ${LIES} vec2 in_ = size_ * .5 - vec2(${frame}); vec2 to_ = in_ - abs(at_); float pane_ = smoothstep(-w_, w_, min(to_.x, to_.y) + .5 * w_), r_ = r1_; vec3 look_ = normalize(p - eye), d_ = vec3(dot(look_, T_), dot(look_, B_), max(.03, -dot(look_, f)));
    c = paint * (.8 + .4 * luck_) * (.9 + .2 * wave(o * 4.)); float lip_ = smoothstep(.12, 0., -min(to_.x, to_.y)) * (1. - pane_); c *= 1. + .5 * lip_; rough = mix(.5, .07, pane_);
    float on_ = step(r_, ${lit}), kind_ = step(r2_, ${cyan}); vec3 hue_ = mix(vec3(1., .8, .56), vec3(.42, .92, 1.06), kind_) * (.45 + .75 * dice(vec3(id_, luck_ * 7. + 2.)));
    vec2 to2_ = vec2(d_.x > 0. ? 1. : -1., d_.y > 0. ? 1. : -1.); vec3 s_ = vec3((size_ * .5 - at_ * to2_) / max(abs(d_.xy), vec2(1e-3)), ${deep} / d_.z); float far_ = min(s_.x, min(s_.y, s_.z)), blur_ = smoothstep(.05, .5, w_); vec3 hit_ = vec3(at_, 0.) + d_ * far_, room_ = ${wall};
    if (far_ == s_.z) { float u_ = hit_.x / .9 + r2_ * 9., tall_ = (.25 + .5 * dice(vec3(floor(u_), id_ + luck_ * 9.))) * size_.y * .62; float thing_ = step(hit_.y + size_.y * .5, tall_) * step(.08, abs(fract(u_) - .5) * 2.) * (1. - blur_); room_ *= mix(1., .28 + .3 * dice(vec3(floor(u_), 4., luck_)), thing_); }
    else if (far_ == s_.y && d_.y > 0.) room_ = room_ * .5 + 2.6 * smoothstep(.34, .26, abs(abs(hit_.x) - size_.x * .22)) * step(.6, hit_.z) * step(hit_.z, ${deep} - .8); else if (far_ == s_.y) room_ *= .3 + .25 * smoothstep(1.4, 0., abs(hit_.x)); else room_ *= .62;
    room_ *= hue_ * (.3 + .7 * smoothstep(-.55, .5, hit_.y / size_.y)) * (.55 + .45 * exp(-hit_.z * .3)); room_ = mix(room_, hue_ * .5, blur_ * .8);
    own += room_ * max(on_, .05) * pane_ * .95; c = mix(c, vec3(.01, .016, .022), pane_); lamps_ = 0.; }`;
const STEEL = { rough: 0.5, metal: 0.35, plates: 0.2, seams: 0 };
/** Their paints. `light`: GLSL for the lamps that shine on its plates (`own`, from where a point is, `o`). */
export const slabsLit = (light = "") => ({
  skin: { ...STEEL, paint: [0.5, 0.49, 0.47], more: skin(1, light) }, shade: { ...STEEL, paint: [0.27, 0.28, 0.29], more: skin(1.2, light) }, edge: { ...STEEL, rough: 0.42, paint: [0.62, 0.61, 0.59], more: "c = paint * (.72 + .5 * wave(o * 2.2)); rough = .42 + .2 * wave(o * 5.); lamps_ = 0.;" }, dark: { ...STEEL, paint: [0.085, 0.092, 0.1], more: skin() }, steel: { ...STEEL, rough: 0.36, metal: 0.7, paint: [0.4, 0.41, 0.42], more: "c = paint * (.7 + .5 * wave(o * 3.)); rough = .3 + .25 * wave(o * 7.); lamps_ = 0.;" },
  glass: { ...STEEL, paint: [0.07, 0.078, 0.088], more: rooms({ wall: "vec3(.62, .66, .7)", deep: "5.", frame: ".12", lit: ".72", cyan: ".82" }) }, panes: { ...STEEL, paint: [0.13, 0.14, 0.15], more: rooms({ wall: "vec3(.66, .62, .56)", deep: "4.", frame: "size_.x * .2, size_.y * .27", lit: ".5", cyan: ".22" }) },
  glow: { ...STEEL, paint: [0.1, 0.4, 0.5], glows: [0.22, 1.35, 1.8], more: "lamps_ = 0.;" }, white: { ...STEEL, paint: [0.8, 0.75, 0.65], glows: [2.2, 1.9, 1.45], more: "lamps_ = 0.;" }, mark: { ...STEEL, paint: [0.52, 0.34, 0.07], more: "c = paint * (.7 + .5 * wave(o * 2.)); lamps_ = 0.;" },
});
/** A plate of SLABS gets where each point lies on it. `gone`: what is left out where he stands in the street himself: [half of the angle, from how far out, the way it lies]. */
export const slabbed = (material, gone = null) => {
  material.vertexShader = material.vertexShader.replace("void main() {", "attribute vec4 spot, what, along; varying vec4 spot_; varying vec4 what_; varying vec3 along_; void main() { spot_ = spot * .01; what_ = what; along_ = mat3(modelMatrix) * along.xyz;"); material.fragmentShader = material.fragmentShader.replace("varying vec3 o", "varying vec4 spot_; varying vec4 what_; varying vec3 along_; varying vec3 o");
  if (gone) { const [half, from, way] = gone.map((v) => v.toFixed(5)); material.fragmentShader = material.fragmentShader.replace(/void main\(\) \{(?![\s\S]*void main\(\) \{)/, `void main() { if (length(o.xy) > ${from} && abs(atan(o.x * sin(${way}) - o.y * cos(${way}), o.x * cos(${way}) + o.y * sin(${way}))) < ${half}) discard;`); } material.needsUpdate = true; return material;
};
