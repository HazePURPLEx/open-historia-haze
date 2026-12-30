/*! Open Historia — what burns and shines in a battle: explosions, engines, shields and beams © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Each of the four is one draw for all of its kind there are: a list is begun, filled and ended with every picture. Small lights and streaks are sparks.js's.
import * as THREE from "three";
import { ADDED, NOISE, OVER } from "../../works/real/kit.js";

// A list of the same shape, many times. `parts`: { name: how many numbers }. (With none in it there is nothing to send: a row of no length would send all of it.)
const listOf = (shape, material, parts, most) => {
  const g = new THREE.InstancedBufferGeometry(); g.index = shape.index; for (const name of Object.keys(shape.attributes)) g.setAttribute(name, shape.attributes[name]);
  const rows = Object.entries(parts).map(([name, size]) => { const one = new THREE.InstancedBufferAttribute(new Float32Array(most * size), size); one.setUsage(THREE.DynamicDrawUsage); g.setAttribute(name, one); return one; }), mesh = new THREE.Mesh(g, material); mesh.frustumCulled = false; let used = 0; g.instanceCount = 0;
  return { mesh, begin: () => { used = 0; }, add: (...values) => { if (used >= most) return; rows.forEach((one, n) => one.array.set(values[n], used * one.itemSize)); used += 1; }, end: () => { g.instanceCount = used; for (const one of rows) { one.clearUpdateRanges(); if (!used) continue; one.addUpdateRange(0, used * one.itemSize); one.needsUpdate = true; } }, dispose: () => { g.dispose(); shape.dispose(); material.dispose(); } };
};

// --- Explosions: a ball of burning gas with depth to it. The line of sight is walked through it, a few steps, and what glows and what hides is gathered on the way.
export const createBursts = (all, most = 48) => {
  const m = new THREE.ShaderMaterial({ ...OVER, depthWrite: false, uniforms: { ...all, steps: { value: 14 } },
    vertexShader: "attribute vec4 spot; attribute vec4 life; varying vec3 p, c; varying vec4 l; varying float r; void main() { c = spot.xyz; r = spot.w; l = life; vec4 w = viewMatrix * vec4(c, 1.); float far = length(w.xyz); w.xy += position.xy * r * 1.12 * far / max(sqrt(max(far * far - r * r, .01)), .2 * far); w.xyz *= 1. - min(.5, r * .5 / far); p = (inverse(viewMatrix) * w).xyz; gl_Position = projectionMatrix * w; }",
    fragmentShader: `precision highp float; varying vec3 p, c; varying vec4 l; varying float r; uniform vec3 eye, sun; uniform float steps; ${NOISE}
      vec3 heat(float t) { return t < .5 ? mix(vec3(.02, .006, .003), vec3(1.5, .24, .03), smoothstep(.08, .5, t)) : mix(vec3(1.5, .24, .03), vec3(4.2, 2.6, 1.3), smoothstep(.5, 1., t)); }
      void main() { vec3 way = normalize(p - eye), to = eye - c; float b = dot(to, way), d = b * b - dot(to, to) + r * r; if (d <= 0.) discard; float s = sqrt(d), near = max(0., -b - s), far = -b + s, age = l.x, seed = l.y, stepped = (far - near) / steps, at = near + stepped * dice(vec3(gl_FragCoord.xy, seed)); vec4 sum = vec4(0.);
        float front = 1. - pow(1. - min(1., age * 1.35), 3.4), left = 1. - smoothstep(.32, 1., age);
        for (float n = 0.; n < 24.; n++) { if (n >= steps || sum.a > .96) break; vec3 q = (eye + way * at - c) / r; at += stepped; float out_ = length(q); vec3 k = q * 2.7 / (.35 + .65 * front) + seed * 17.; float w = cloudy(k - normalize(q + .001) * age * 1.7, 4), fold = abs(wave(k * 2.3 + 5.) - .5) * 2.;
          float body = smoothstep(.0, .22, front * .93 - out_ + (w - .56) * .95 * (.35 + front)) * left, thick = body * (.35 + 1.4 * w) * (1.1 - age * .5); if (thick < .01) continue;
          float t = clamp(1.32 - age * 1.75 - out_ * .55 + (w - .5) * 1.5 - fold * .22, 0., 1.); vec3 c_ = heat(t) * l.z + vec3(.05, .045, .042) * (.3 + max(0., dot(normalize(q), sun))) * (1. - t);
          float a = 1. - exp(-thick * stepped / r * 7.); sum.rgb += (1. - sum.a) * a * c_; sum.a += (1. - sum.a) * a * (.55 + .45 * (1. - t)); }
        if (sum.a < .004) discard; gl_FragColor = vec4(1. - exp(-sum.rgb * 1.5), sum.a); }` }), list = listOf(new THREE.PlaneGeometry(2, 2), m, { spot: 4, life: 4 }, most); list.mesh.renderOrder = 8; const rows = [];
  return { ...list, rows, steps: (n) => { m.uniforms.steps.value = n; },
    // One that lives by itself: { at, way, r, lives, bright }.
    burn: (one) => { if (rows.length < most) rows.push({ age: 0, seed: rows.length * 0.137 + one.r * 0.31 + one.at.x * 0.01, bright: 1, way: null, ...one }); },
    draw: (dt, eye) => { for (let n = rows.length - 1; n >= 0; n -= 1) { const one = rows[n]; one.age += dt / one.lives; if (one.way) one.at.addScaledVector(one.way, dt); if (one.age >= 1) { rows[n] = rows.at(-1); rows.pop(); } } rows.sort((x, y) => y.at.distanceToSquared(eye) - x.at.distanceToSquared(eye)); list.begin(); for (const { at, r, age, seed, bright } of rows) list.add([at.x, at.y, at.z, r], [Math.max(0.001, age), seed, bright, 0]); list.end(); } };
};

// --- The ring that runs out from a great one, thin and quickly gone.
export const createRings = (all, most = 12) => {
  const m = new THREE.ShaderMaterial({ ...ADDED, side: THREE.DoubleSide, uniforms: all, vertexShader: "attribute vec4 spot; attribute vec4 flat_; attribute vec4 how; varying vec2 q; varying vec4 h; void main() { q = position.xy; h = how; vec3 n = normalize(flat_.xyz), a = normalize(cross(n, abs(n.y) > .9 ? vec3(1., 0., 0.) : vec3(0., 1., 0.))), b = cross(n, a); gl_Position = projectionMatrix * viewMatrix * vec4(spot.xyz + (a * position.x + b * position.y) * spot.w, 1.); }",
    fragmentShader: `precision highp float; varying vec2 q; varying vec4 h; ${NOISE} void main() { float d = length(q); if (d > 1.) discard; float w = cloudy(vec3(normalize(q + 1e-5) * 5., h.y * 9.), 4), thin = exp(-pow((d - .93 + (w - .5) * .08) * (16. + 14. * (1. - h.x)), 2.)), inner = pow(d, 7.) * .22 * (.4 + w); float left = pow(1. - h.x, 1.8); gl_FragColor = vec4(mix(vec3(1., .5, .2), vec3(.75, .85, 1.), thin) * (thin * (.35 + w) + inner) * left * h.z, 0.); }` }), list = listOf(new THREE.PlaneGeometry(2, 2), m, { spot: 4, flat_: 4, how: 4 }, most), rows = []; list.mesh.renderOrder = 7;
  return { ...list, rows, run: (one) => { if (rows.length < most) rows.push({ age: 0, seed: one.at.x * 0.01, bright: 1, ...one }); }, draw: (dt) => { for (let n = rows.length - 1; n >= 0; n -= 1) { rows[n].age += dt / rows[n].lives; if (rows[n].age >= 1) rows.splice(n, 1); } list.begin(); for (const { at, flat, r, age, seed, bright } of rows) list.add([at.x, at.y, at.z, r * (1 - (1 - age) ** 2.2)], [flat.x, flat.y, flat.z, 0], [age, seed, bright, 0]); list.end(); } };
};

// --- The fire of every engine. `add(place, turn, r, long, tint, burn)`.
export const createFlames = (all, most = 900) => {
  const fire = new THREE.CylinderGeometry(1, 0.1, 1, 14, 9, true); fire.rotateX(-Math.PI / 2); fire.translate(0, 0, 0.5); const at = fire.attributes.position; for (let n = 0; n < at.count; n += 1) { const t = at.getZ(n), wide = (0.86 + 0.22 * Math.sin(Math.min(1, t * 2.4) * 3.14)) * (1 - t) ** 0.7 + 0.03, r = Math.hypot(at.getX(n), at.getY(n)) || 1; at.setXY(n, (at.getX(n) / r) * wide, (at.getY(n) / r) * wide); } fire.computeVertexNormals(); fire.deleteAttribute("uv");
  const m = new THREE.ShaderMaterial({ ...ADDED, side: THREE.DoubleSide, uniforms: all, vertexShader: "attribute vec4 spot, turn, hue; attribute float long_; varying vec3 p, n, c; varying float t, b, s; vec3 round_(vec3 v) { return v + 2. * cross(turn.xyz, cross(turn.xyz, v) + turn.w * v); } void main() { t = position.z; b = hue.w; c = hue.rgb; s = spot.w; p = spot.xyz + round_(vec3(position.xy * spot.w, position.z * long_)); n = round_(normalize(vec3(normal.xy / spot.w, normal.z / long_))); gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.); }",
    fragmentShader: `varying vec3 p, n, c; varying float t, b, s; uniform vec3 eye; uniform float seconds; ${NOISE} void main() { float face = abs(dot(normalize(n), normalize(eye - p))), core = smoothstep(.35, 1., face), knots = .72 + .5 * pow(.5 + .5 * cos(t * 26. - .6), 3.) * (1. - t), shake = .85 + .3 * wave(vec3(t * 9. - seconds * 34., seconds * 7. + s * 40., face * 2.)); float a = pow(1. - t, 1.7) * smoothstep(0., .8, face) * knots * shake * b; gl_FragColor = vec4((c * .8 + vec3(1.) * core * (1. - t) * .7) * a, 0.); }` });
  const list = listOf(fire, m, { spot: 4, turn: 4, hue: 4, long_: 1 }, most); list.mesh.renderOrder = 5; return list;
};

// --- A shield where it is hit: it isn't there to see until then. `add(middle, turn, half: its sizes, where: the hit on a ball of one, age, tint, how wide it runs)`.
export const createShields = (all, most = 90) => {
  const m = new THREE.ShaderMaterial({ ...ADDED, side: THREE.DoubleSide, uniforms: all, vertexShader: "attribute vec4 spot, turn, half_, where_; attribute vec4 hue; varying vec3 q, n, p, o; varying vec4 k; varying float age; vec3 round_(vec3 v) { return v + 2. * cross(turn.xyz, cross(turn.xyz, v) + turn.w * v); } void main() { q = (position - normalize(where_.xyz)) * half_.xyz / hue.w; o = position * half_.xyz; age = where_.w; k = hue; p = spot.xyz + round_(o); n = round_(normalize(position / half_.xyz)); gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.); }",
    fragmentShader: `precision highp float; varying vec3 q, n, p, o; varying vec4 k; varying float age; uniform vec3 eye; uniform float seconds; ${NOISE} void main() { float d = length(q), wide = .2 + .8 * pow(age, .6); if (d > 1.25) discard; float w = cloudy(o * 2.2 / k.w + seconds * .9, 4), run = exp(-pow((d - wide) * 13., 2.)), heart = exp(-d * d * 26.) * (1. - age), veins = smoothstep(.44, .5, abs(fract((w + d * .5) * 6.) - .5)), rim = pow(1. - abs(dot(normalize(n), normalize(eye - p))), 2.); float a = (run * (.1 + .9 * w) + heart * 1.3 + veins * .55 * smoothstep(wide, 0., d)) * pow(1. - age, 1.6) * (.45 + .7 * rim) * smoothstep(1.25, .8, d); gl_FragColor = vec4((k.rgb + vec3(.6) * heart) * a * .75, 0.); }` });
  const list = listOf(new THREE.IcosahedronGeometry(1, 5), m, { spot: 4, turn: 4, half_: 4, where_: 4, hue: 4 }, most); list.mesh.renderOrder = 6; return list;
};

// --- Beams. `add(from, wide, to, bright, tint)`.
export const createBeams = (all, most = 8) => {
  const m = new THREE.ShaderMaterial({ ...ADDED, side: THREE.DoubleSide, uniforms: all, vertexShader: "attribute vec4 from_, to_, hue; varying vec2 q; varying vec4 c; varying float path; void main() { q = vec2(position.x, position.y * .5 + .5); c = vec4(hue.rgb, to_.w); path = distance(from_.xyz, to_.xyz); vec3 a = (viewMatrix * vec4(from_.xyz, 1.)).xyz, b = (viewMatrix * vec4(to_.xyz, 1.)).xyz; if (a.z > -.2 && b.z < -.2) a = mix(b, a, (b.z + .2) / (b.z - a.z)); else if (b.z > -.2 && a.z < -.2) b = mix(a, b, (a.z + .2) / (a.z - b.z)); vec3 w = mix(a, b, q.y); w += normalize(cross(b - a, w)) * position.x * (from_.w + .0022 * -w.z); gl_Position = projectionMatrix * vec4(w, 1.); }",
    fragmentShader: `precision highp float; varying vec2 q; varying vec4 c; varying float path; uniform float seconds; ${NOISE} void main() { float d = abs(q.x), n = cloudy(vec3(q.x * 2., q.y * path * .1 - seconds * 26., seconds * 3.), 3), heart = smoothstep(.24, .06, d), haze = exp(-d * 4.4) * (.55 + .8 * n) * smoothstep(1., .55, d); gl_FragColor = vec4((vec3(1., .94, .84) * heart * 1.4 + c.rgb * haze * 1.7) * c.a, 0.); }` });
  const list = listOf(new THREE.PlaneGeometry(2, 2), m, { from_: 4, to_: 4, hue: 4 }, most); list.mesh.renderOrder = 9; return list;
};
