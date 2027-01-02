/*! Open Historia — the Scythe, as it would look © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// A curved blade that flies along +x over a world (below, along -y): its body is built in scytheBody.js. `charge`: how hot its edge is; with `reach`, how far down the ground is, the heat between the two is seen.
import * as THREE from "three";
import { ADDED, NOISE, plain } from "../../works/real/kit.js";
import { metal, OVER_WORLD, shadowed, threads } from "./large.js";
import { bases, ended } from "./plates.js";
import { EDGE, scytheShape } from "./scytheBody.js";

const at = (a, r) => [Math.sin(a) * r, EDGE.y - Math.cos(a) * r, 0], KM = 105;
export const createScythe = ({ metres = 0 } = {}) => {
  const { all, own } = bases(metres), charge = { value: 1 }, reach = { value: 0 }, fine = metres > 0, shadow = shadowed(all, { reach: 1.25, size: fine ? 2048 : 1024, bounce: OVER_WORLD });
  const body = plain(scytheShape(fine), metal(all, shadow, { pale: fine ? 1.15 : 1.7, warm: true, charge, more: `{ float in_ = (${EDGE.r.toFixed(4)} - length(o.xy - vec2(0., ${EDGE.y.toFixed(4)}))) * ${KM.toFixed(1)}, front_ = smoothstep(.71, .19, o.x); own += charge * mix(vec3(1.5, .30, .03), vec3(1.8, 1.1, .45), exp(-max(in_, 0.) / .7)) * (exp(-max(in_, 0.) / 1.1) * 1.6 + exp(-max(in_, 0.) / 3.4) * .5) * step(-.3, in_) * step(o.y, .4) * front_ * (.7 + .6 * cloudy(vec3(o.xy * 150., seconds * .6), 4)); }` }));
  const rim = Array.from({ length: 130 }, (_, n) => { const a = -0.6 + (1.9 * n) / 130, b = -0.6 + (1.9 * (n + 1)) / 130; return { a: at(a, EDGE.r + 0.001), b: at(b, EDGE.r + 0.001), wide: 0.032, much: 1.25 * Math.min(1, (1.3 - a) * 1.5), tint: [1, 0.46, 0.1] }; }), edge = threads(all, rim, { on: charge });
  // The curtain of heat between its edge and the ground.
  const g = new THREE.BufferGeometry(), p = [], u = [], index = [], MANY = 120; for (let n = 0; n <= MANY; n += 1) { const a = -0.5 + (1.24 * n) / MANY, [x, y] = at(a, EDGE.r); p.push(x, y, 0, x, y, 0); u.push(a, 0, a, 1); if (n) { const k = n * 2; index.push(k - 2, k - 1, k, k, k - 1, k + 1); } } g.setAttribute("position", new THREE.Float32BufferAttribute(p, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(u, 2)); g.setIndex(index);
  const heat = plain(g, new THREE.ShaderMaterial({ ...ADDED, side: THREE.DoubleSide, uniforms: { ...all, charge, reach }, vertexShader: "varying vec2 q; varying vec3 o; uniform float reach; void main() { q = uv; o = position; o.y = mix(o.y, min(o.y, -reach), uv.y); gl_Position = projectionMatrix * modelViewMatrix * vec4(o, 1.); }", fragmentShader: `varying vec2 q; varying vec3 o; uniform float much, charge, seconds; ${NOISE} void main() { float n = cloudy(vec3(o.x * 21., o.y * 3. + seconds * 1.4, 3.), 5), fine = cloudy(vec3(o.x * 80., o.y * 2.6 + seconds * 2.2, 8.), 4), side = smoothstep(-.5, -.25, q.x) * smoothstep(.74, .4, q.x), a = (pow(1. - q.y, 5.) * .9 + .16) * smoothstep(1., .55, q.y) * (.25 + 1.5 * n * n + .9 * pow(fine, 3.)) * side; vec3 l = mix(vec3(1.5, .42, .07), vec3(1.9, 1.15, .5), pow(1. - q.y, 9.)) * a; gl_FragColor = vec4((1. - exp(-l * .95)) * charge * much, 0.); }` }));
  const work = ended(all, own, [body, heat, edge]), { set, dispose } = work; shadow.watch(work.back, [body]);
  work.set = ({ charge: how = 1, reach: down = 0, ...more }) => { charge.value = (more.built ?? 1) < 1 ? 0 : 0.12 + 0.88 * how; reach.value = down; edge.visible = charge.value > 0.003; heat.visible = edge.visible && down > 0; set(more); };
  work.dispose = () => { shadow.dispose(); dispose(); }; return work;
};
