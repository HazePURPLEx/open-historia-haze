/*! Open Historia — burning gas in a battle: fireballs, the shell that runs out from them, and plumes © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// All of it is looked up in one small block of noise, made once: worked out for each point it would be far slower to draw, and to make ready on Windows. One draw for all there are of each kind.
import * as THREE from "three";
import { sameDice } from "../../../../runtime/space/age/galaxyShape.js";
import { ADDED, OVER } from "../../works/real/kit.js";
import { listOf } from "./listOf.js";

const SIDE = 64, clamp = (v) => Math.max(0, Math.min(1, v));
let block = null;
/** The block: red is smooth and cloudy, green is lumps with sharp creases between them, as boiling gas has. It joins itself on every side. Whoever used it calls `letGo` at the end, so that no picture that is closed is held on to. */
export const gasNoise = () => {
  if (block) return block; const dice = sameDice(977), nets = [4, 8, 16, 32].map((many) => ({ many, at: Float32Array.from({ length: many ** 3 }, () => dice()) })), balls = [4, 8, 16].map((many) => ({ many, at: Float32Array.from({ length: many ** 3 * 3 }, () => dice()) })), data = new Uint8Array(SIDE ** 3 * 2);
  const ease = Float32Array.from({ length: SIDE }, (_, n) => n), smooth = (t) => t * t * (3 - 2 * t);
  for (let z = 0, n = 0; z < SIDE; z += 1) for (let y = 0; y < SIDE; y += 1) for (let x = 0; x < SIDE; x += 1, n += 2) {
    let sum = 0, by = 0.5333; for (const { many, at } of nets) { const k = many / SIDE, X = ease[x] * k, Y = ease[y] * k, Z = ease[z] * k, a = X | 0, b = Y | 0, c = Z | 0, u = smooth(X - a), v = smooth(Y - b), w = smooth(Z - c), a1 = (a + 1) % many, b0 = b * many, b1 = ((b + 1) % many) * many, c0 = c * many * many, c1 = ((c + 1) % many) * many * many; const p = at[a + b0 + c0] * (1 - u) + at[a1 + b0 + c0] * u, q = at[a + b1 + c0] * (1 - u) + at[a1 + b1 + c0] * u, r = at[a + b0 + c1] * (1 - u) + at[a1 + b0 + c1] * u, s = at[a + b1 + c1] * (1 - u) + at[a1 + b1 + c1] * u; sum += ((p * (1 - v) + q * v) * (1 - w) + (r * (1 - v) + s * v) * w) * by; by *= 0.5; }
    let lump = 0; by = 0.58; for (const { many, at } of balls) { const k = many / SIDE, X = x * k, Y = y * k, Z = z * k, a = X | 0, b = Y | 0, c = Z | 0; let near = 9; for (let i = -1; i < 2; i += 1) for (let j = -1; j < 2; j += 1) for (let l = -1; l < 2; l += 1) { const t = (((a + i + many) % many) + ((b + j + many) % many) * many + ((c + l + many) % many) * many * many) * 3, dx = a + i + at[t] - X, dy = b + j + at[t + 1] - Y, dz = c + l + at[t + 2] - Z, d = dx * dx + dy * dy + dz * dz; if (d < near) near = d; } lump += (1 - Math.min(1, Math.sqrt(near))) * by; by *= 0.5; }
    data[n] = Math.round(255 * clamp((sum - 0.5) * 1.9 + 0.5)); data[n + 1] = Math.round(255 * clamp((lump - 0.5) * 1.7 + 0.5));
  }
  block = new THREE.Data3DTexture(data, SIDE, SIDE, SIDE); block.format = THREE.RGFormat; block.wrapS = block.wrapT = block.wrapR = THREE.RepeatWrapping; block.minFilter = block.magFilter = THREE.LinearFilter; block.unpackAlignment = 1; block.needsUpdate = true; return block;
};
export const letGo = () => block?.dispose();
// (`textureLod`: a plain look-up inside a loop makes Windows' compiler write the whole loop out.)
export const GAS = "precision highp float; precision highp sampler3D; uniform sampler3D block; uniform highp int still; vec2 gas(vec3 p) { return textureLod(block, p, 0.).rg; } vec3 hot(float t) { t = clamp(t, 0., 1.25); float s = t * t; return vec3(6. * s * sqrt(sqrt(t)), 4.2 * s * t * sqrt(t), 3.2 * s * s * t); }";
export const withGas = (all) => ({ ...all, block: { value: gasNoise() }, still: { value: 0 } });

// --- Fireballs. The line of sight is walked through the gas. Its skin cools first and goes dark with soot, lit by the sun; between the lumps one sees into what is still hot. It has nothing round it to hold it, so it thins out to nothing.
export const createBursts = (all, most = 48) => {
  const m = new THREE.ShaderMaterial({ ...OVER, depthWrite: false, uniforms: { ...withGas(all), steps: { value: 14 } },
    vertexShader: "attribute vec4 spot; attribute vec4 life; varying vec3 p, c; varying vec4 l; varying float r; void main() { c = spot.xyz; r = spot.w; l = life; vec4 w = viewMatrix * vec4(c, 1.); float far = length(w.xyz); w.xy += position.xy * r * 1.12 * far / max(sqrt(max(far * far - r * r, .01)), .2 * far); w.xyz *= 1. - min(.5, r * .5 / far); p = (inverse(viewMatrix) * w).xyz; gl_Position = projectionMatrix * w; }",
    fragmentShader: `${GAS} varying vec3 p, c; varying vec4 l; varying float r; uniform vec3 eye, sun; uniform float steps;
      void main() { float age = l.x, grown = .26 + .74 * (1. - pow(1. - min(1., age * 1.2), 3.6)), R = r * min(1., grown * 1.04); vec3 way = normalize(p - eye), to = eye - c; float b = dot(to, way), d = b * b - dot(to, to) + R * R; if (d <= 0.) discard;
        float s = sqrt(d), near = max(0., -b - s), far = -b + s, turns = steps * 1.5, stepped = (far - near) / turns, at = near + stepped * fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715)) + l.y)), clear = 1.; vec3 sum = vec3(0.), off = vec3(l.y, l.y * 1.7, l.y * 2.9);
        // (Each is turned its own way and askew to the block, or the squares the noise is made on show as straight edges.)
        float c1 = cos(l.y * 40. + .6), s1 = sin(l.y * 40. + .6); mat3 askew = mat3(c1, s1 * .8, s1 * .6, -s1, c1 * .8, c1 * .6, 0., -.6, .8);
        float cool = exp(-age * 3.1) * 1.2, thin = pow(1. - age, 1.7) * (.35 + .65 * exp(-age * 2.4));
        for (int n = 0; n < 30 + still; n++) { if (float(n) >= turns || clear < .03) break; vec3 k = (eye + way * at - c) / (r * grown); at += stepped; float o = length(k); vec3 t_ = askew * k; vec2 bend = gas(t_.yzx * .55 + off.zxy); vec2 big = gas(t_ * .36 + (vec3(bend, bend.r * bend.g * 2.) - .5) * .22 + off), mid = gas(k * .8 + off * 1.3 + big.r * .16 - k * age * .1), fine = gas(k * 2.3 + off * 2.1 + mid.g * .12);
          float in_ = -.02 + 1.12 * big.r + .46 * mid.g * (.4 + big.r) + .17 * fine.g - o - .4 * smoothstep(.74, 1.03, o); if (in_ < 0.) continue; in_ = min(in_, .5);
          float body = smoothstep(0., .13, in_) * (.35 + 1.3 * fine.g * mid.r + .5 * mid.g) * mix(1., smoothstep(.05, .6, o + .3 * (fine.r - .5)), smoothstep(.12, .6, age)), t = cool * (.26 + 1.9 * in_ + 1.15 * (.5 - mid.g) + .55 * (fine.r - .5) + .34 * (1. - o));
          float lit = clamp(.42 + 2.2 * (mid.g - gas((k + sun * .11) * .8 + off * 1.3 + big.r * .16 - k * age * .1).g) + .35 * dot(k, sun), 0., 1.), a = 1. - exp(-body * thin * stepped / (r * grown) * 9.);
          vec3 c_ = hot(t) * smoothstep(.16, .46, t) * l.z + vec3(.3, .28, .262) * (.05 + lit) * (1. - smoothstep(.25, .6, t)); sum += clear * a * c_; clear *= 1. - a; }
        if (clear > .996) discard; gl_FragColor = vec4(1. - exp(-sum * 1.35), (1. - clear)); }` }), list = listOf(new THREE.PlaneGeometry(2, 2), m, { spot: 4, life: 4 }, most); list.mesh.renderOrder = 8; const rows = [];
  return { ...list, rows, steps: (n) => { m.uniforms.steps.value = n; }, dispose: () => { list.dispose(); letGo(); },
    // One that lives by itself: { at, way, r, lives, bright }.
    burn: (one) => { if (rows.length < most) rows.push({ age: 0, seed: (rows.length * 0.137 + one.r * 0.31 + Math.abs(one.at.x) * 0.013) % 1, bright: 1, way: null, ...one }); },
    draw: (dt, eye) => { for (let n = rows.length - 1; n >= 0; n -= 1) { const one = rows[n]; one.age += dt / one.lives; if (one.way) one.at.addScaledVector(one.way, dt); if (one.age >= 1) { rows[n] = rows.at(-1); rows.pop(); } } rows.sort((x, y) => y.at.distanceToSquared(eye) - x.at.distanceToSquared(eye)); list.begin(); for (const { at, r, age, seed, bright } of rows) if (age >= 0) list.add([at.x, at.y, at.z, r], [Math.max(0.001, age), seed, bright, 0]); list.end(); } };
};

// --- What runs out from a great one before everything else: a thin torn shell of gas, brightest at its edge, as any hollow ball of light is. It looks the same from every side.
export const createShells = (all, most = 12) => {
  const m = new THREE.ShaderMaterial({ ...ADDED, uniforms: withGas(all), vertexShader: "attribute vec4 spot, how; varying vec2 q; varying vec4 h; void main() { q = position.xy; h = how; vec4 w = viewMatrix * vec4(spot.xyz, 1.); w.xy += q * spot.w; gl_Position = projectionMatrix * w; }",
    fragmentShader: `${GAS} varying vec2 q; varying vec4 h; void main() { float d = dot(q, q); if (d >= 1.) discard; float z = sqrt(1. - d), b = sqrt(d); vec3 n = (vec4(q, z, 0.) * viewMatrix).xyz, back = (vec4(q, -z, 0.) * viewMatrix).xyz; vec2 one = gas(n * .55 + h.y), two = gas(back * .55 + h.y), small = gas(n * 1.9 + h.y * 3.);
      float torn = smoothstep(.35, .8, one.r) + smoothstep(.35, .8, two.r), edge = pow(b, 26.) * smoothstep(1., .985, b), veil = pow(b, 5.) * .1, left = pow(1. - h.x, 2.2), a = (edge * (.12 + torn * (.4 + small.g)) + veil * torn * small.g) * left * h.z; gl_FragColor = vec4(mix(vec3(1., .46, .16), vec3(.72, .84, 1.), smoothstep(.6, 1., b)) * a, 0.); }` }), list = listOf(new THREE.PlaneGeometry(2, 2), m, { spot: 4, how: 4 }, most), rows = []; list.mesh.renderOrder = 7;
  return { ...list, rows, dispose: () => { list.dispose(); letGo(); }, run: (one) => { if (rows.length < most) rows.push({ age: 0, seed: (Math.abs(one.at.x) * 0.017) % 1, bright: 1, ...one }); }, draw: (dt) => { for (let n = rows.length - 1; n >= 0; n -= 1) { rows[n].age += dt / rows[n].lives; if (rows[n].age >= 1) rows.splice(n, 1); } list.begin(); for (const { at, r, age, seed, bright } of rows) list.add([at.x, at.y, at.z, r * (1 - (1 - age) ** 1.9)], [age, seed, bright, 0]); list.end(); } };
};

// --- Plumes, each between two places. BURNING: a piece that flies burning, with what it leaves behind it. JET: what bursts out of the mouth of a gun. VENT: gas out of a torn hull. TRAIL: the motor of a missile and its thin exhaust in the sunlight.
export const BURNING = 0, JET = 1, VENT = 1.3, TRAIL = 2;
export const createPlumes = (all, most = 900) => {
  const m = new THREE.ShaderMaterial({ ...OVER, depthWrite: false, side: THREE.DoubleSide, uniforms: withGas(all),
    vertexShader: "attribute vec4 from_, to_, hue, more; varying vec2 q; varying vec4 c, k; varying float age, long_; void main() { vec3 a = (viewMatrix * vec4(from_.xyz, 1.)).xyz, b = (viewMatrix * vec4(to_.xyz, 1.)).xyz; float y = position.y * .5 + .5; vec3 w = mix(a, b, y); w += normalize(cross(b - a, w) + vec3(1e-6)) * position.x * max(from_.w, -w.z * .0009); q = vec2(position.x, mix(more.z, more.w, y)); c = hue; k = more; age = to_.w; long_ = distance(a, b) / max(from_.w, .001) / max(.001, more.w - more.z); gl_Position = projectionMatrix * vec4(w, 1.); }",
    fragmentShader: `${GAS} varying vec2 q; varying vec4 c, k; varying float age, long_; void main() { float x = abs(q.x), y = q.y, back = 1. - y, seed = k.x; vec3 sum; float a = 0.;
      vec2 far = gas(vec3(q.x * .16 + seed, y * long_ * .05 - (c.a < 1.5 ? age * .6 : 0.), seed * 3.)), near = gas(vec3(q.x * .42 + seed * 5., y * long_ * .3 - (c.a < 1.5 ? age * 1.4 : 0.), seed));
      if (c.a < .5) { float wide = .14 + .86 * pow(back, .7), in_ = 1. - x / wide - (near.g - .25) * (.3 + back) * 1.5, body = smoothstep(0., .7, in_) * smoothstep(.1, .55, near.r + .5 * y), cool = 1. - age * age, t = cool * (1.02 * pow(y, 2.6) + .4 * (near.r - .4)) , head = exp(-back * 26.) * exp(-q.x * q.x * 60.); a = body * pow(y, 1.2) * .55 * cool * far.r; sum = hot(t) * body * y * .8 * k.y + vec3(.1, .092, .085) * a + hot(1.1 * cool) * head * k.y; }
      else if (c.a < 1.5) { float out_ = .3 + .7 * (1. - pow(1. - age, 3.)), s = y / out_, wide = .1 + .9 * pow(s, .65), in_ = 1. - x / wide - (near.g - .3) * (.35 + s) * .9, body = smoothstep(0., .45, in_) * smoothstep(1., .35, s + (far.r - .5) * .6), core = exp(-pow(x / (.05 + .22 * s), 2.) * 2.) * exp(-s * 3.2) * step(c.a, 1.1), left = pow(1. - age, 1.6); sum = (c.rgb * body * (1.2 - s) * (.35 + 1.1 * near.r) * 1.5 + (vec3(1.) + c.rgb) * core * 1.7) * left * k.y; a = body * .22 * left; }
      else { float wide = .13 + .62 * sqrt(back), in_ = 1. - x / wide - (near.g - .4) * .9 * smoothstep(0., .25, back), body = smoothstep(0., .8, in_), flame = exp(-back * 34.) * exp(-pow(x / .11, 2.)), glow = exp(-back * 15.); a = body * pow(max(0., 1. - back), 1.5) * (.14 + .34 * far.r) * smoothstep(0., .02, back); sum = vec3(.62, .6, .58) * a * (.55 + .7 * near.r) + c.rgb * body * glow * 1.1 + vec3(1., .9, .75) * flame * 2.6; sum *= k.y; }
      if (sum.r + sum.g + sum.b + a < .003) discard; gl_FragColor = vec4(1. - exp(-sum * 1.3), a); }` });
  const list = listOf(new THREE.PlaneGeometry(2, 2, 1, 1), m, { from_: 4, to_: 4, hue: 4, more: 4 }, most), rows = []; list.mesh.renderOrder = 8.5;
  // One for this picture only: `from` its tail or the mouth it comes out of, `to` its other end; `s0`, `s1`: which part of a longer one this is.
  const show = (from, to, wide, kind, { tint = [1, 0.6, 0.3], age = 0, seed = 0, bright = 1, s0 = 0, s1 = 1 } = {}) => list.add([from.x, from.y, from.z, wide], [to.x, to.y, to.z, age], [tint[0], tint[1], tint[2], kind], [seed, bright, s0, s1]), tail = new THREE.Vector3();
  return { ...list, rows, show, dispose: () => { list.dispose(); letGo(); },
    // One that lives by itself: { at, way, lives, wide, kind, long (how many seconds of its way it is, or, with `along`, that way out of a mouth), tint, bright }.
    add: (one) => { if (rows.length < most * 0.6) rows.push({ age: 0, seed: (rows.length * 0.173 + Math.abs(one.at.z) * 0.019) % 1, bright: 1, kind: BURNING, long: 0.5, ...one }); },
    begin: (dt) => { list.begin(); for (let n = rows.length - 1; n >= 0; n -= 1) { const one = rows[n]; one.age += dt; if (one.age >= one.lives) { rows[n] = rows.at(-1); rows.pop(); continue; } if (one.way) one.at.addScaledVector(one.way, dt); if (one.along) show(one.at, tail.copy(one.at).add(one.along), one.wide, one.kind, { ...one, age: one.age / one.lives }); else show(tail.copy(one.at).addScaledVector(one.way, -Math.min(one.long, one.age * 0.92)), one.at, one.wide, one.kind, { ...one, age: one.age / one.lives }); } } };
};
