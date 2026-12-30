/*! Open Historia — the stars like no other, close to © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Eight kinds of star that aren't a plain round one (runtime/space/age/oddStars.js says which star is which). Each is worked out as the solid thing it is, in
// the frame of who looks at it (x right, y up, z towards him), so that what turns goes behind and comes before. All of them boil as the plain ones do (sunSkin.js),
// each in its own way. Nothing flashes, and nothing goes round faster than the eye follows. One GL program for each kind, made the first time he is there.
import * as THREE from "three";
import { C, S } from "./levels.js";
import { createCoat, WORN } from "./sunCoat.js";
import { COLOURS, skinNumbers } from "./sunSkin.js";

const vec = ([x, y, z]) => { const long = Math.hypot(x, y, z); return `vec3(${[x, y, z].map((n) => (n / long).toFixed(5)).join(", ")})`; };
// (The way up from the ground the planets go round on.)
const UP = vec([0, S, C]);
const EMBER = vec([0.22, 0.86, 0.42]);
const HEAD = `precision highp float; uniform float seconds, much, reach, pix; uniform mat3 turn; uniform highp int still; varying vec2 p; ${COLOURS} ${WORN}
  float dice(vec3 q) { q = fract(q * vec3(.1031, .11369, .13787)); q += dot(q, q.yzx + 19.19); return fract((q.x + q.y) * q.z); }
  vec3 spun(vec3 q, vec3 up, float a) { return q * cos(a) + cross(up, q) * sin(a) + up * dot(up, q) * (1. - cos(a)); }
  // What a ball wears where it faces the way n. (turn: how it is turned by now.)
  vec3 boiled(vec3 n) { return worn(turn * n, pix / sqrt(max(n.z, .12)), seconds); }
  // Smoke, as wide and as fine as asked for: x, soft; y, threads in it.
  vec2 smoke(vec2 at, float by) { return textureLod(tile, at * by, log2(max(pix * by * 512., 1.))).gb; }
  // How much of a pixel a ball covers, and the light round it: near and bright, and far and faint. The rim of a ball is duller than its middle.
  float inside(float r) { return 1. - smoothstep(1. - pix, 1. + pix, r); } float rimmed(float z) { float e = 1. - z; return 1. - .54 * e - .16 * e * e * e; }
  vec3 round_(vec3 tint, float r, float near, float far) { float o = max(0., r - 1.); return tint * (near * exp(-o * 2.2) + far / (1. + o * o * .8)) * smoothstep(reach, reach * .3, r); }
`;
const END = "col += (dice(vec3(gl_FragCoord.xy, 3.)) - .5) / 255. * step(.004, col.r + col.b); gl_FragColor = vec4(max(col, 0.) * much, clamp(solid, 0., 1.) * much); }";
// Two that touch, and share one skin. What holds them is worked out as it is: their weight, and how fast they go round. Where they join it is as bright as the rest, and so is the light round both.
// `skin`: the colour of a spot that is `along` the line between them (+ is the smaller one), `it` what lies there; `halo`: the colour of the light round them.
const touched = (skin, halo) => `const float LESS = .72, APART = 2.3, SKIN = 1.25; vec3 one, two, axis;
    // (How hard they pull there, all in all, and which way: w and xyz.)
    vec4 hold(vec3 v) { vec3 a = v - one, b = v - two, off = v - axis * dot(v, axis); float a2 = dot(a, a), b2 = dot(b, b), a1 = inversesqrt(a2), b1 = inversesqrt(b2), k = (1. + LESS) / (APART * APART * APART), far = dot(off, off); return vec4(-a * a1 / a2 - b * b1 / b2 * LESS + off * k * .6 * step(far, 12.), a1 + LESS * b1 + .3 * k * min(12., far)); }
    void main() { vec2 q = p * reach; if (length(q) > reach) discard; axis = ${UP}; vec3 way = spun(normalize(cross(axis, vec3(0., 0., 1.))), axis, seconds * .11); one = way * APART * LESS / (1. + LESS); two = -way * APART / (1. + LESS);
      float o1 = length(q - one.xy) - 1.12, o2 = length(q - two.xy) - .98, o = max(0., -log(exp(-4. * o1) + exp(-4. * o2)) / 4.), solid = 0.; vec3 col = vec3(0.);
      if (o < .5) { vec3 v = vec3(q, 2.9); vec4 h = vec4(0.); float least = 9.; bool hit = false; for (int k = 0; k < 40 + still; k += 1) { h = hold(v); float s = (SKIN - h.w) / max(.35, length(h.xyz)); least = min(least, s); if (s < .002) { hit = true; break; } v.z -= min(s * .9, .5); if (v.z < -2.9) break; }
        solid = hit ? 1. : 1. - smoothstep(0., pix * 1.5, least); if (solid > 0.) { vec3 n = -normalize(h.xyz); n.z = max(n.z, 0.); float foot = pix / sqrt(max(n.z, .12)), along = dot(v, way) + .1, at = smoothstep(.28, .72, abs(along)); vec3 it = vec3(0.); /* (Each wears its own, and the neck one that is laid round its middle: from the middle of a star it would be drawn out there.) */ if (at < 1.) it += worn(turn * (v + way * .1).yzx, foot, seconds + 5.) * (1. - at); if (at > 0.) it += (along > 0. ? worn(turn * (v - one).zxy, foot, seconds + 9.) : worn(turn * (v - two), foot, seconds)) * at; col = ${skin} * mix(.92, 1.06, n.z) * solid; } }
      if (solid < 1.) col += ${halo} * (.36 * exp(-o * 4.) + .36 * exp(-o * 1.5) * (.7 + .6 * smoke(q * .5 + seconds * .002, .30).x) + .10 / (1. + o * o)) * smoothstep(reach, reach * .3, length(q)) * (1. - solid);`;
const WARM = "glows(mix(1.18, 1.18 * rimmed(n.z), .80) + (it.y - .5) * .22 + (it.x - .5) * deep * 1.4 + it.z * .12)";
// `turns`: what it goes round on, and how fast. `size`: how wide it is against a star like the Sun, on the map. `reach`: how far its light goes, in its own half widths. `tint`: its light, on its worlds and as a dot.
export const ODD_SUNS = Object.freeze({
  // A failed star: never lit, only warm. Dark cloud in torn bands, with the glow of the inside between them.
  ember: { size: 0.36, reach: 5, tint: [0.95, 0.36, 0.16], turns: [[0.22, 0.86, 0.42], 0.05], main: `void main() { vec2 q = p * reach; float r = length(q); if (r > reach) discard; float solid = inside(r); vec3 col = round_(vec3(.8, .2, .05), r, .30, .06) * (1. - solid);
    if (r < 1. + pix) { vec3 n = vec3(q, sqrt(max(0., 1. - r * r))), up = ${EMBER}, b = turn * n; float lat = asin(clamp(dot(n, up), -1., 1.)); vec4 it = bare(b, pix / sqrt(max(n.z, .12)));
      float band = .5 + .5 * sin(lat * 9. + (it.z - .5) * 5. + 1.), hot = (band * .42 + (it.z - .5) * .95 + it.w - .35 + (it.x - .4) * .5 + .30) * rimmed(n.z); col += glows(hot) * (.35 + .75 * n.z) * solid; }`,
    // (Its torn bands are laid down once as well: z the wide ones, w the fine ones.)
    coat: `vec3 up = ${EMBER}, e1 = normalize(cross(up, vec3(0., 0., 1.))), e2 = cross(up, e1), flat_ = vec3(dot(n, e1), asin(clamp(dot(n, up), -1., 1.)) * 4.6, dot(n, e2)), w = normalize(vec3(n.x * n.x, 0., n.z * n.z) + .0001); float lod = log2(foot * 512.) + 1.4; vec4 far = laid(flat_ + (broad.g - .5) * .5, w, lod, .36, vec3(.2)), fine = laid(flat_ * vec3(1., 1.6, 1.) + (far.g - .5) * .7, w, lod, 1.1, vec3(.6)); done.b = far.g; done.a = fine.g * .7 + fine.b * .22;` },
  // The core of a star that blew up: as wide as a city. Two beams from its poles go round, over a flat sea of light.
  pulsar: { size: 0.13, reach: 40, tint: [0.62, 0.86, 1], turns: [[0, S, C], 0.32], main: `vec3 beam(vec2 q, vec3 m) { float flat_ = max(.3, length(m.xy)); vec2 way = m.xy / max(.001, length(m.xy)); float t = dot(q, way) / flat_, side = q.x * way.y - q.y * way.x, w = abs(side), wide = .42 + max(0., t) * .1; if (t < .2 || w > wide * 2.5) return vec3(0.); float torn = .55 + .9 * smoke(vec2(t * .05 - seconds * .02, side / wide * .22 + .3), .8).x; return vec3(.5, .8, 1.) * exp(-w * w / (wide * wide)) * smoothstep(.2, 2.2, t) * exp(-max(0., t) / 13.) * .8 * torn * smoothstep(0., .34, length(m.xy)) + vec3(.9, .97, 1.) * exp(-w * w / (wide * wide) * 9.) * smoothstep(.2, 1.6, t) * exp(-max(0., t) / 8.) * .5; }
    void main() { vec2 q = p * reach; float r = length(q); if (r > reach) discard; float solid = inside(r); vec3 up = ${UP}, m = spun(normalize(up + vec3(1.25, 0., 0.)), up, seconds * .32);
      vec2 g = vec2(q.x, q.y / ${C.toFixed(4)}); float far = length(g), a = seconds * .01, sea = 0.; vec2 s1 = smoke(mat2(cos(a), -sin(a), sin(a), cos(a)) * g, .021), s2 = vec2(0.); for (int k = 0; k < 3 + still; k += 1) { float at = 8. + float(k) * 5.4 + (s1.x - .5) * 3.4, d = (far - at) / (.8 + float(k) * .5); sea += exp(-d * d) * (.34 - float(k) * .07); }
      if (sea > .002) s2 = smoke(g / max(far, .01) * (3. + far * .12) + far * .05, .16); sea *= .35 + 1.2 * s2.x + .9 * s1.y; sea += .13 * smoothstep(3., 9., far) * exp(-far * .09) * (.3 + 1.4 * s1.x); float fade = smoothstep(reach, reach * .55, r); vec3 col = (vec3(.16, .46, .85) * sea + beam(q, m) + beam(q, -m)) * fade * (1. - solid);
      col += round_(vec3(.55, .82, 1.), r, .9, .5) * (1. - solid) * smoothstep(14., 3., r); if (r < 1. + pix) { float z = sqrt(max(0., 1. - r * r)); vec3 n = vec3(q, z); vec3 it = boiled(n); col += glows(rimmed(z) * 1.15 + (it.x - .5) * deep) * solid; }` },
  // The same, with the strongest magnetism there is: its light runs along the lines of it (the loops are laid by themselves, below).
  magnet: { size: 0.24, reach: 11, tint: [0.55, 1, 0.93], turns: [[0.3, 0.8, 0.52], 0.12], loops: true, main: `void main() { vec2 q = p * reach; float r = length(q); if (r > reach) discard; float solid = inside(r); vec3 col = vec3(0.); if (solid < 1.) col = round_(vec3(.2, .85, .8), r, .62, .16) * (.6 + .8 * smoke(q / max(r, .001) * 1.3 + (r - 1.) * .05, .3).x) * (1. - solid);
    if (r < 1. + pix) { vec3 n = vec3(q, sqrt(max(0., 1. - r * r))), up = ${vec([0.3, 0.8, 0.52])}, b = turn * n; float poles = smoothstep(.70, 1., abs(dot(b, ${vec([0.75, 0.62, 0.3])}))); vec3 it = boiled(n); col += glows(rimmed(n.z) * .95 + (it.x - .5) * deep * 1.3 + it.z * .35 + poles * .45 * (.5 + it.x)) * solid; }` },
  // Red, and the widest there is: where the Sun stands its edge would be past Jupiter. So thin on the outside that it ends in haze.
  hyper: { size: 6.2, reach: 3, tint: [1, 0.42, 0.18], turns: [[-0.2, 0.9, 0.38], 0.01], main: `void main() { vec2 q = p * reach; float r0 = length(q); if (r0 > reach) discard; vec2 way = q / max(r0, .0001), lump = smoke(way + seconds * .0015, .21); float r = r0 / (1. + (lump.x - .5) * .17), solid = 1. - smoothstep(.90, 1.05, r); vec3 up = ${vec([-0.2, 0.9, 0.38])};
    float o = max(0., r - .97), plume = solid < 1. ? smoke(way * (1.2 + o * .5) - o * .1 + seconds * .0008, .42).x : .5, wisp = solid < 1. ? smoke(q + (plume - .5) * .7 - way * seconds * .004, .5).x : .5; vec3 col = vec3(1., .24, .06) * (.50 * exp(-o * 5.) + (.30 * exp(-o * 1.7) + .06 * exp(-o * .7)) * (.15 + 1.7 * plume * plume + 1.1 * (wisp - .5))) * smoothstep(reach, reach * .5, r0) * (1. - solid);
    if (r < 1.05) { float rr = min(r, .999); vec3 n = vec3(way * rr, sqrt(1. - rr * rr)); vec3 it = boiled(n); col += glows(max(.12, rimmed(n.z) * (1. + (it.y - .5) * .55) + (it.x - .50) * deep * 1.15)) * mix(.82, 1.06, n.z) * solid; }` },
  // Blue, and heavier than any other: it burns so hot that it blows itself away.
  blue: { size: 3.7, reach: 4.4, tint: [0.56, 0.78, 1], turns: [[0.3, 0.86, 0.4], 0.02], main: `void main() { vec2 q = p * reach; float r = length(q); if (r > reach) discard; float solid = inside(r), o = max(0., r - 1.); vec3 up = ${vec([0.3, 0.86, 0.4])}; vec2 way = q / max(r, .0001); float a = seconds * .012; way = mat2(cos(a), -sin(a), sin(a), cos(a)) * way;
    float wide = solid < 1. ? smoke(way * (1.3 - o * .06) + .2, .26).x : 0., fine = solid < 1. ? smoke(way * 1.7 + o * .16 - seconds * .008, .55).x : 0., wind = smoothstep(.22, .80, wide * .62 + fine * .38); vec3 col = (vec3(.30, .60, 1.) * (.34 * exp(-o * 9.) + .62 * exp(-o * 1.7) * wind + .06 * exp(-o * .6))) * smoothstep(reach, reach * .4, r) * (1. - solid);
    if (r < 1. + pix) { vec3 n = vec3(q, sqrt(max(0., 1. - r * r))); vec3 it = boiled(n); col += glows(rimmed(n.z) * 1.12 + (it.y - .5) * .34 + (it.x - .5) * deep * 1.2) * solid; }` },
  // One that throws off its dust while another goes round it, so that all of it lies in a spiral.
  spiral: { size: 0.8, reach: 13, tint: [0.8, 0.94, 1], turns: [[0, S, C], 0.05], main: `void main() { vec2 q = p * reach; float r = length(q); if (r > reach) discard; float solid = inside(r); vec2 g = vec2(q.x, q.y / ${C.toFixed(4)}); float far = length(g), at0 = seconds * .012 * 6.28318; vec2 dust_ = mat2(cos(at0), sin(at0), -sin(at0), cos(at0)) * g, s1 = smoke(dust_, .055), s2 = vec2(0.); float turn = atan(g.y, g.x) / 6.28318, rows = far / 3.7, at = fract(rows - turn - seconds * .012 + (s1.x - .5) * .16);
    float lead = smoothstep(1., .90, at) * smoothstep(.10, .93, at); if (lead > .04 && far > 1.2) s2 = smoke(dust_ + (s1.x - .5) * 1.6, .19); float thin = -.12 + 1.75 * s2.x + .14 * s2.y + 1.1 * (s1.x - .5), dust = lead * lead * max(thin, 0.) * smoothstep(1.2, 2.6, far) * exp(-far * .17) * smoothstep(reach, reach * .6, far);
    vec3 col = (mix(vec3(1., .74, .4), vec3(.86, .26, .09), smoothstep(2., 10., far)) * dust * 1.9 + vec3(.5, .17, .06) * exp(-far * .34) * .3 * (.4 + 1.2 * s1.x)) * (1. - solid); col += round_(vec3(.62, .88, 1.), r, .62, .18) * (1. - solid);
    if (r < 1. + pix) { vec3 n = vec3(q, sqrt(max(0., 1. - r * r))); vec3 it = boiled(n); col += glows(rimmed(n.z) * 1.12 + (it.x - .5) * deep * 1.4) * solid; }` },
  // Two that touch, and share one skin.
  touching: { size: 0.86, reach: 5.2, tint: [1, 0.84, 0.56], turns: [[0, S, C], -0.11], pair: true, main: touched(WARM, "vec3(1., .62, .28)") },
  // The star of the Liss: two that stand apart and go round each other, the one green, the other blue. As far apart as they are, there is dark between them from wherever he looks, also while one goes by before the other.
  jewel: { size: 0.86, reach: 6.4, tint: [0.62, 0.95, 0.95], turns: [[0, S, C], -0.11], pair: true, main: `const float LESS = .72, APART = 3.7, GREEN = .98, BLUE = .82;
    vec3 dyed(float heat, float side) { vec3 a = mix(mix(vec3(.01, .06, .36) * smoothstep(-.3, .1, heat), vec3(.06, .36, 1.), smoothstep(0., .62, heat)), vec3(.62, .90, 1.), smoothstep(.55, 1.42, heat)), b = mix(mix(vec3(0., .16, .09) * smoothstep(-.3, .1, heat), vec3(.04, .78, .40), smoothstep(0., .62, heat)), vec3(.74, 1., .72), smoothstep(.55, 1.42, heat)); return mix(a, b, side); }
    // (Each is a little brighter where it faces the other.)
    vec4 one_(vec2 q, vec3 at, vec3 way, float big, float side) { vec2 d = (q - at.xy) / big; float fine = pix / big, r = length(d), full = 1. - smoothstep(1. - fine, 1. + fine, r); if (full <= 0.) return vec4(0.); vec3 n = vec3(d, sqrt(max(0., 1. - r * r))), it = worn(turn * (side > .5 ? n.zxy : n), fine / sqrt(max(n.z, .12)), seconds + side * 9.);
      return vec4(dyed(mix(1.12, 1.12 * rimmed(n.z), .62) + (it.y - .5) * .42 + (it.x - .5) * deep * 1.5 + it.z * .16 + .16 * max(0., dot(n, way)), side) * mix(.90, 1.06, n.z), 1.) * full; }
    vec3 halo(vec3 tint, float r) { float o = max(0., r - 1.); return tint * (.44 * exp(-o * 5.) + .22 * exp(-o * 1.7) + .05 / (1. + o * o)); }
    void main() { vec2 q = p * reach; float far = length(q); if (far > reach) discard; vec3 axis = ${UP}, way = spun(normalize(cross(axis, vec3(0., 0., 1.))), axis, seconds * .11), green = way * APART * LESS / (1. + LESS), blue = -way * APART / (1. + LESS);
      vec4 g = one_(q, green, -way, GREEN, 1.), b = one_(q, blue, way, BLUE, 0.), over = green.z > blue.z ? g + b * (1. - g.a) : b + g * (1. - b.a); float solid = over.a;
      vec3 col = over.rgb + (halo(vec3(.12, .86, .48), length(q - green.xy) / GREEN) + halo(vec3(.16, .48, 1.), length(q - blue.xy) / BLUE)) * smoothstep(reach, reach * .5, far) * (1. - solid);` },
  // One that goes round so fast that it is far wider than it is high: blue all over, whitest at its ends and deeper blue round its middle, and it loses gas from there.
  flat_: { size: 1.75, reach: 5.4, tint: [0.86, 0.93, 1], turns: [[0, S, C], 0.06], main: `void main() { vec2 q = p * reach; float r = length(q); if (r > reach) discard; vec3 up = ${UP}, eye = vec3(0., 0., 1.); const float LOW = .75; float k = 1. / (LOW * LOW) - 1.;
      vec3 o = vec3(q, 0.); float ou = dot(o, up), eu = dot(eye, up), a = 1. + k * eu * eu, b = k * ou * eu, c = r * r + k * ou * ou - 1., h = b * b - a * c, edge = max(fwidth(h), .0001), solid = smoothstep(-edge, edge, h), z = (-b + sqrt(max(0., h))) / a; vec3 v = o + eye * z, n = normalize(v + up * k * dot(v, up)); vec3 col = vec3(0.);
      if (solid > 0.) { float along = abs(dot(v, up)) / LOW; vec3 it = worn(turn * v, pix / sqrt(max(n.z, .12)), seconds); col = glows((.86 + .36 * smoothstep(.05, .95, along)) * mix(1., rimmed(max(0., n.z)), .72) + (it.y - .5) * .26 + (it.x - .5) * deep * 1.3) * solid; }
      // (Its gas lies flat on the ground its worlds go round on, from its skin to well inside the first of their paths.)
      float zd = -ou / eu; vec3 w = o + eye * zd; float far = length(w), gas = smoothstep(.94, 1.10, far) * exp(-max(0., far - 1.1) * 1.5) * smoothstep(3.1, 1.9, far), seen = zd > z ? mix(1., .5, solid) : 1. - solid;
      if (gas * seen > .002) { vec3 e1 = normalize(cross(up, eye)); vec2 on = vec2(dot(w, e1), dot(w, cross(up, e1))), dir = on / max(far, .001); float a_ = seconds * .05; vec2 s1 = smoke(dir * (.4 + far * .02) + far * .9, .34), s2 = smoke(mat2(cos(a_), sin(a_), -sin(a_), cos(a_)) * on, .30); gas *= max(1.05 * s1.x + .75 * s2.x + .3 * s1.y - .2, 0.); } else gas = 0.;
      col *= 1. - gas * .35 * step(z, zd) * solid; col += mix(vec3(.66, .78, 1.), vec3(.88, .42, .38), smoothstep(1.0, 1.75, far)) * gas * .60 * seen; float o_ = max(0., sqrt(max(0., c + 1.)) - 1.); col += vec3(.52, .74, 1.) * (.46 * exp(-o_ * 3.2) + .11 / (1. + o_ * o_)) * smoothstep(reach, reach * .3, r) * (1. - solid);` },
});
const GLOW = { transparent: true, depthWrite: false, depthTest: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.OneFactor, blendDstAlpha: THREE.OneMinusSrcAlphaFactor };
const PLACED = "uniform vec2 wide; uniform float reach; varying vec2 p; void main() { p = position.xy; vec4 at = projectionMatrix * modelViewMatrix * vec4(0., 0., 0., 1.); gl_Position = at + vec4(p * wide * reach * at.w, 0., 0.); }";

// The lines its magnetism runs along: loops from one pole to the other, as wide out as they are high, each a ribbon turned to who looks.
const LOOPS = 9, STEPS = 48, OUTS = [2.5, 4.1, 6.4];
const loopsOf = () => {
  const at = [], on = [], side = [], index = []; let n = 0;
  OUTS.forEach((out, ring) => { for (let k = 0; k < LOOPS; k += 1) { const turn = ((k + ring * 0.37) / LOOPS) * Math.PI * 2, low = Math.asin(Math.sqrt(1 / out)) * 0.98, put = (t) => { const a = low + (Math.PI - 2 * low) * t, r = out * Math.sin(a) ** 2; return [r * Math.sin(a) * Math.cos(turn), r * Math.cos(a), r * Math.sin(a) * Math.sin(turn)]; };
    for (let i = 0; i <= STEPS; i += 1) { const t = i / STEPS, here = put(t), next = put(Math.min(1, t + 0.004)), was = put(Math.max(0, t - 0.004)), way = next.map((v, j) => v - was[j]); for (const s of [-1, 1]) { at.push(...here); on.push(...way); side.push(s, t, ring + k / LOOPS); } if (i) index.push(n - 2, n - 1, n, n - 1, n + 1, n); n += 2; } } });
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(at, 3)); g.setAttribute("way", new THREE.Float32BufferAttribute(on, 3)); g.setAttribute("side", new THREE.Float32BufferAttribute(side, 3)); g.setIndex(index);
  const m = new THREE.ShaderMaterial({ ...GLOW, blendDst: THREE.OneFactor, blendDstAlpha: THREE.OneFactor, blendSrcAlpha: THREE.ZeroFactor, side: THREE.DoubleSide, uniforms: { wide: { value: new THREE.Vector2() }, seconds: { value: 0 }, much: { value: 0 }, pix: { value: 0.01 } },
    vertexShader: `uniform vec2 wide; uniform float seconds, pix; attribute vec3 way, side; varying vec3 on, s; varying float flat_; vec3 spun(vec3 q, vec3 up, float a) { return q * cos(a) + cross(up, q) * sin(a) + up * dot(up, q) * (1. - cos(a)); }
      vec3 turned(vec3 v) { vec3 m = ${vec([0.75, 0.62, 0.3])}, a = normalize(cross(m, vec3(0., 0., 1.))), b = cross(a, m); return spun(a * v.x + m * v.y + b * v.z, ${vec([0.3, 0.8, 0.52])}, -seconds * .12); }
      void main() { vec3 v = turned(position), w = turned(way); vec2 off = normalize(vec2(-w.y, w.x) + .00001); s = side; on = v; flat_ = length(w.xy) / max(.00001, length(w)); v.xy += off * side.x * (.062 + pix * 1.2 + .012 * length(v)); vec4 at = projectionMatrix * modelViewMatrix * vec4(0., 0., 0., 1.); gl_Position = at + vec4(v.xy * wide * at.w, 0., 0.); }`,
    fragmentShader: "uniform float seconds, much; varying vec3 on, s; varying float flat_; void main() { if (on.z < 0. && length(on.xy) < 1.) discard; float across = exp(-s.x * s.x * 4.5) - .011, run = .5 + .5 * sin((s.y * 2. - seconds * .11 + s.z * 3.7) * 6.28318), front = .55 + .45 * smoothstep(-3., 3., on.z), ring = floor(s.z + .001); vec3 c = mix(vec3(.12, .62, .66), vec3(.7, 1., .94), run * run * .8 + .1) * across * front * (.95 - .24 * ring) * (.45 + .55 * run) * smoothstep(0., .04, s.y) * smoothstep(1., .96, s.y); gl_FragColor = vec4(c * much * smoothstep(0., .45, flat_), 0.); }" });
  const mesh = new THREE.Mesh(g, m); mesh.frustumCulled = false; return { mesh, m, dispose: () => { g.dispose(); m.dispose(); } };
};

/** They are put where the plain star is (sky.js): `draw(null)` where there is none of them, else { look, x, y, px: half its width in pixels, w, h, much, seconds }. */
export const createOddSuns = (order) => {
  const group = new THREE.Group(), plane = new THREE.PlaneGeometry(2, 2), made = new Map(), turned = new THREE.Matrix4(); let loops = null;
  const of = (look) => { if (!made.has(look)) { const { main, coat: more, turns: [up, pace] } = ODD_SUNS[look], skin = skinNumbers(), coat = createCoat(skin, more), m = new THREE.ShaderMaterial({ ...GLOW, uniforms: { ...skin.uniforms, ...coat.uniforms, wide: { value: new THREE.Vector2() }, reach: { value: ODD_SUNS[look].reach }, turn: { value: new THREE.Matrix3() }, seconds: { value: 0 }, much: { value: 0 }, pix: { value: 0.01 } }, vertexShader: PLACED, fragmentShader: HEAD + main + END }), mesh = new THREE.Mesh(plane, m); skin.wear(look, 3.3); mesh.frustumCulled = false; mesh.renderOrder = order; group.add(mesh); const one = { m, mesh, coat, half: 1, pace, up: new THREE.Vector3(...up).normalize() }; mesh.onBeforeRender = (renderer) => coat.dress(renderer, one.half * (renderer.getRenderTarget() ? 1 : renderer.getPixelRatio())); made.set(look, one); } return made.get(look); };
  const set = (it, { x, y, px, w, h, much, seconds }) => { const { m, mesh } = it; it.half = px; mesh.visible = true; mesh.position.set(x, y, 0); m.uniforms.wide.value.set((px / w) * 2, (px / h) * 2); m.uniforms.seconds.value = seconds; if (it.up) m.uniforms.turn.value.setFromMatrix4(turned.makeRotationAxis(it.up, seconds * it.pace)); m.uniforms.much.value = much; m.uniforms.pix.value = Math.min(0.5, 1 / px); };
  return {
    group,
    draw: (one) => {
      for (const { mesh } of made.values()) mesh.visible = false; if (loops) loops.mesh.visible = false; if (!one || !(one.much > 0.003)) return;
      set(of(one.look), one); if (ODD_SUNS[one.look].loops) { if (!loops) { loops = loopsOf(); loops.mesh.renderOrder = order + 0.01; group.add(loops.mesh); } set(loops, one); }
    },
    dispose: () => { for (const { m, coat } of made.values()) { m.dispose(); coat.dispose(); } loops?.dispose(); plane.dispose(); },
  };
};
