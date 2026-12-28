/*! Open Historia — plated metal, curved sheets and lamps for the alien ships © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Design only. Hulls and blocks are the game's own (Space/fly/shapes.js); the plates on them follow Space/works/real/kit.js, here on `three`'s own material, so that ships throw shadows on themselves.
import * as THREE from "three";
import { ADDED, many, NOISE } from "../../../src/Game/Space/works/real/kit.js";
import { nozzle, studs } from "../../../src/Game/Space/fly/shapes.js";
import { V } from "./look.js";

// `plates`: how many to a length of one; `lamps`: how many of a hundred small windows are lit; `more`: GLSL that may change c (its colour), own (its light), r_ (rough) or w_ (metal) by `o`, where a point is.
export const plated = ({ paint = [0.3, 0.3, 0.32], rough = 0.5, metal = 0.6, plates = 7, seams = 0.6, worn = 0.5, tones = 1, lamps = 0, lamp = [1, 0.72, 0.4], more = "", both = false, ...rest } = {}) => {
  const m = new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: rough, metalness: metal, side: both ? THREE.DoubleSide : THREE.FrontSide, ...rest });
  m.onBeforeCompile = (s) => {
    s.uniforms.paint = { value: V(...paint) }; s.uniforms.lamp = { value: V(...lamp) };
    s.vertexShader = s.vertexShader.replace("void main() {", "varying vec3 vO, vM;\nvoid main() { { vec4 at_ = vec4(position, 1.); vec3 f_ = normal;\n#ifdef USE_INSTANCING\n at_ = instanceMatrix * at_; f_ = mat3(instanceMatrix) * f_;\n#endif\n vO = at_.xyz; vM = normalize(f_); }");
    s.fragmentShader = s.fragmentShader.replace("void main() {", `varying vec3 vO, vM; uniform vec3 paint, lamp; ${NOISE}
      float seam(vec2 q, float wide) { vec2 f = abs(fract(q) - .5) * 2., d = fwidth(q) * 2.; vec2 s = smoothstep(1. - wide - d, 1. - wide + d * .5, f) * min(vec2(1.), wide * 1.6 / max(d, .0001)); return max(s.x, s.y); }
      void main() { vec3 o = vO, a_ = abs(vM), own = vec3(0.); vec2 q = (a_.y > a_.x && a_.y > a_.z ? o.xz : a_.x > a_.z ? o.zy : o.xy) * ${plates.toFixed(2)}; float far_ = max(fwidth(q.x), fwidth(q.y)), fine = 1. - smoothstep(.25, 1.2, far_);
      float tone = dice(vec3(floor(q * vec2(1., 1.7)), 3.)), small = dice(vec3(floor(q * vec2(3., 4.1)), 7.)), dust = cloudy(o * ${(plates * 0.35).toFixed(2)}, 5), grit = cloudy(o * vec3(${(plates * 3).toFixed(1)}, ${(plates * 3).toFixed(1)}, ${(plates * 0.8).toFixed(1)}), 4);
      vec3 c = paint * (1. + (((tone - .5) * .45 + (small - .5) * .3 * fine) * ${tones.toFixed(2)} + (dust - .5) * 1.1)); float r_ = clamp(${rough.toFixed(2)} + (tone - .5) * .2 + (dust - .5) * .4, .12, 1.), w_ = ${metal.toFixed(2)}; float shut = max(seam(q * vec2(1., 1.7), .045), .55 * seam(q * vec2(3., 4.1), .05) * fine * ${tones.toFixed(2)}) * ${seams.toFixed(2)}; c *= 1. - .7 * shut;
      { float bare = smoothstep(.58, .66, grit) * ${worn.toFixed(2)}; c = mix(c, c * .35 + vec3(.02, .015, .012), bare); r_ = mix(r_, .85, bare); }
      { vec2 w = q * vec2(9., 7.), id = floor(w), in_ = fract(w) - .5; float on = step(${(1 - lamps / 100).toFixed(4)}, dice(vec3(id, 11.))) * step(.32, dice(vec3(floor(id / 5.), 5.))), dot_ = mix(smoothstep(.42, .2, max(abs(in_.x), abs(in_.y) * 1.5)), .3, smoothstep(.5, 1.6, far_ * 8.)); own += lamp * on * dot_ * (.5 + dice(vec3(id, 2.))) * 3.; }
      ${more}`)
      .replace("#include <color_fragment>", "diffuseColor.rgb = max(c, vec3(0.));").replace("#include <roughnessmap_fragment>", "float roughnessFactor = r_;").replace("#include <metalnessmap_fragment>", "float metalnessFactor = w_;").replace("#include <emissivemap_fragment>", "totalEmissiveRadiance += own;");
  };
  m.customProgramCacheKey = () => `plated-${plates}-${rough}-${metal}-${seams}-${worn}-${tones}-${lamps}-${more}`; return m;
};
// A sheet through `at(u, v)` -> [x, y, z], u and v from 0 to 1, with smooth faces. `thick`: a slab, with a back and a rim.
export const sheet = (at, nu = 32, nv = 32, thick = 0) => {
  const pos = [], nor = [], uv = [], ix = [], e = 0.002, a = V(), b = V(), c = V(), face = (u, v) => { const u0 = Math.max(0, u - e), u1 = Math.min(1, u + e), v0 = Math.max(0, v - e), v1 = Math.min(1, v + e); a.set(...at(u1, v)).sub(c.set(...at(u0, v))); b.set(...at(u, v1)).sub(c.set(...at(u, v0))); return a.clone().cross(b).normalize(); };
  const grid = (off, turn) => { const from = pos.length / 3; for (let i = 0; i <= nu; i += 1) for (let j = 0; j <= nv; j += 1) { const u = i / nu, v = j / nv, p = at(u, v), n = face(u, v); pos.push(p[0] + n.x * off, p[1] + n.y * off, p[2] + n.z * off); nor.push(n.x * turn, n.y * turn, n.z * turn); uv.push(u, v); } for (let i = 0; i < nu; i += 1) for (let j = 0; j < nv; j += 1) { const q = from + i * (nv + 1) + j, r = q + nv + 1; if (turn > 0) ix.push(q, r, q + 1, r, r + 1, q + 1); else ix.push(q, q + 1, r, r, q + 1, r + 1); } };
  grid(thick / 2, 1); if (thick) {
    grid(-thick / 2, -1); const rim = []; for (let i = 0; i < nu; i += 1) rim.push([i / nu, 0]); for (let j = 0; j < nv; j += 1) rim.push([1, j / nv]); for (let i = nu; i > 0; i -= 1) rim.push([i / nu, 1]); for (let j = nv; j > 0; j -= 1) rim.push([0, j / nv]);
    const mid = V(...at(0.5, 0.5)); rim.forEach(([u, v], k) => { const [u2, v2] = rim[(k + 1) % rim.length], p = V(...at(u, v)), q = V(...at(u2, v2)), n = face(u, v), m = face(u2, v2), out = p.clone().sub(mid); out.addScaledVector(n, -out.dot(n)).normalize(); const f = pos.length / 3; for (const [w, x, s] of [[p, n, 1], [q, m, 1], [q, m, -1], [p, n, -1]]) { pos.push(w.x + (x.x * thick * s) / 2, w.y + (x.y * thick * s) / 2, w.z + (x.z * thick * s) / 2); nor.push(out.x, out.y, out.z); uv.push(u, v); } ix.push(f, f + 1, f + 2, f, f + 2, f + 3, f, f + 2, f + 1, f, f + 3, f + 2); });
  }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("normal", new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(ix); return g;
};
// So that a plain shape can wear one of look.js's skins: the same paint and make over all of it.
export const coat = (g, { c = [0.17, 0.01, 0.008], rough = 0.35, metal = 0, kind = 7, bump = 0.6, glow = 0 } = {}) => { const n = g.attributes.position.count, fill = (four) => { const a = new Float32Array(n * 4); for (let k = 0; k < n; k += 1) a.set(four, k * 4); return new THREE.BufferAttribute(a, 4); }; g.setAttribute("paint", fill([...c, 1])); g.setAttribute("how", fill([rough, metal, glow, kind + bump])); return g; };
// Small lights that always turn to him.
export const glints = (rows, much = 1) => { const g = new THREE.InstancedBufferGeometry(), flat = new THREE.PlaneGeometry(2, 2); g.index = flat.index; g.setAttribute("position", flat.attributes.position); const put = (name, n, of) => g.setAttribute(name, new THREE.InstancedBufferAttribute(Float32Array.from(rows.flatMap(of)), n)); put("at", 3, (one) => one.at); put("hue", 3, (one) => one.tint); put("size", 1, (one) => [one.size]); g.instanceCount = rows.length;
  const m = new THREE.ShaderMaterial({ ...ADDED, vertexShader: "attribute vec3 at, hue; attribute float size; varying vec2 q; varying vec3 c; void main() { q = position.xy; c = hue; vec4 w = modelViewMatrix * vec4(at, 1.); w.xy += q * size * length(modelMatrix[0].xyz); gl_Position = projectionMatrix * w; }", fragmentShader: `varying vec2 q; varying vec3 c; void main() { float d = length(q); if (d > 1.) discard; float a = exp(-d * d * 90.) * 1.3 + exp(-d * 6.) * .4 * smoothstep(1., .3, d); gl_FragColor = vec4(mix(c, vec3(1.), exp(-d * d * 160.) * .6) * a * ${much.toFixed(2)}, 0.); }` }), one = new THREE.Mesh(g, m); one.frustumCulled = false; one.renderOrder = 6; return one; };
// Where a ship is put together. `it.add(shape, stuff)`, `it.blocks(rows, stuff, shape)`, `it.studs(...)`, `it.lamp`, `it.engine`; `it.done()` gives the group.
export const yard = (stuffs, seed = 7) => {
  const group = new THREE.Group(), lamps = []; let s = seed; const dice = () => { s = (s * 16807) % 2147483647; return s / 2147483647; }, of = (k) => (typeof k === "string" ? stuffs[k] : k);
  const it = { group, dice, add: (shape, stuff, place) => { const one = new THREE.Mesh(shape, of(stuff)); one.castShadow = one.receiveShadow = true; if (place) place(one); group.add(one); return one; },
    blocks: (rows, stuff, shape = new THREE.BoxGeometry(1, 1, 1)) => { const one = many(shape, of(stuff), rows); one.castShadow = one.receiveShadow = true; group.add(one); return one; },
    studs: (body, count, size, where, stuff) => { const shape = body.geometry || body; return it.blocks(studs(shape.index ? shape.toNonIndexed() : shape, dice, count, size, where), stuff); },
    lamp: (at, size, tint) => lamps.push({ at, size, tint }),
    engine: (x, y, z, r, tint, stuff, square = false) => { if (!square) it.add(nozzle(x, y, z, r, r * 1.2), stuff); const disc = it.add(square ? new THREE.PlaneGeometry(r * 1.7, r * 1.7) : new THREE.CircleGeometry(r * 0.8, 24), new THREE.MeshBasicMaterial({ color: new THREE.Color(...tint).multiplyScalar(3) })); disc.position.set(x, y, z + r * 0.25); disc.castShadow = false; lamps.push({ at: [x, y, z + r * 0.8], size: r * 5, tint }); },
    done: () => { if (lamps.length) group.add(glints(lamps)); return group; } };
  return it;
};
