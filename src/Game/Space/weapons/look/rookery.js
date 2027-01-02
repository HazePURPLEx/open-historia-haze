/*! Open Historia — the Rookery, as it would look © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// It lies along x, its bow to the right, about 3.6 long: two armoured hulls with one hangar from stern to bow between them (rookeryBody.js). Flocks of small craft come and go.
import * as THREE from "three";
import { lights, plain } from "../../works/real/kit.js";
import { sameDice } from "../../../../runtime/space/age/galaxyShape.js";
import { armour } from "../../made/ships/armour.js";
import { shadowed } from "../../made/ships/ownShade.js";
import { bases, ended } from "./plates.js";
import { GAP, halfAt, rookeryShape } from "./rookeryBody.js";

const FLOCKS = 40, EACH = 260;
export const createRookery = ({ metres = 0 } = {}) => {
  const { all, own } = bases(metres), shadow = shadowed(all, { size: metres ? 2048 : 1024 }), charge = { value: 0.6 }, dice = sameDice(71);
  // (The bays are lit from inside: a cool light over floors, walls and craft, brightest far in, and some of it on the lips of both hulls.)
  const BAYS = `{ float slot_ = 1. - smoothstep(${(GAP * 1.02).toFixed(4)}, ${(GAP * 1.25).toFixed(4)}, abs(o.y)), t_ = clamp((o.x + 1.7) / 3.5, 0., 1.), rim_ = .035 + .43 * (t_ < .16 ? .7 + .3 * (t_ / .16) : t_ < .42 ? 1. : pow(max(0., (1. - t_) / .58), .86)), in_ = smoothstep(rim_ * 1.0, rim_ * .66, abs(o.z)), bay_ = dice(vec3(floor((t_ - .02) / .88 * 34.), sign(o.z), 4.)); if (o.x > -1.68 && t_ < .905) own += (c * 5. + .006) * mix(vec3(.30, .52, .95), vec3(.62, .78, 1.), bay_) * slot_ * (.12 + .95 * in_) * (.45 + .75 * bay_); }`;
  const metal = armour(all, { shadow, pale: metres ? 1.15 : 1.7, head: "uniform float charge;", uniforms: { charge }, more: BAYS }), parts = [plain(rookeryShape(metres > 0), metal)];
  // (Each craft is a dart, its tail of light behind it.)
  // The flocks: each goes its own long round out of a flank and back, its craft one behind another and a little apart.
  const g = new THREE.InstancedBufferGeometry(), shape = new THREE.PlaneGeometry(2, 2); g.index = shape.index; g.setAttribute("position", shape.attributes.position); const round = [], craft = [];
  for (let f = 0; f < FLOCKS; f += 1) { const side = f % 2 ? 1 : -1, x = -1.35 + 2.3 * dice(), y = 0, out = 0.3 + 0.8 * dice() ** 1.4, long = 0.35 + 0.7 * dice(), lift = (dice() - 0.42) * 1.3, turn = dice(), pace = 0.02 + 0.02 * dice(); for (let n = 0; n < EACH; n += 1) { round.push(x, y, side * (halfAt((x + 1.7) / 3.5) * 0.85), long * (dice() < 0.03 ? -1 : 1)); craft.push(out * (0.88 + 0.24 * dice()), lift + (dice() - 0.5) * 0.16, turn + 0.2 * dice() ** 0.8, pace); } }
  g.setAttribute("round_", new THREE.InstancedBufferAttribute(new Float32Array(round), 4)); g.setAttribute("craft_", new THREE.InstancedBufferAttribute(new Float32Array(craft), 4)); g.instanceCount = FLOCKS * EACH;
  parts.push(plain(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor, side: THREE.DoubleSide, uniforms: all,
    vertexShader: `attribute vec4 round_, craft_; uniform float seconds; uniform vec3 eye; varying vec2 q; varying float glow; vec3 way(float t) { float a = t * 6.28318; return vec3(round_.x + round_.w * sin(a) * (1. - .35 * cos(a)), round_.y + craft_.y * (1. - cos(a)) * .32, round_.z + sign(round_.z) * craft_.x * (1. - cos(a)) * .5); }
      void main() { float t = fract(craft_.z + seconds * craft_.w); vec3 a = (modelMatrix * vec4(way(t), 1.)).xyz, b = (modelMatrix * vec4(way(t - .0026), 1.)).xyz, along = a - b; float k = length(modelMatrix[0].xyz); q = position.xy; vec3 side = normalize(cross(along, eye - a)); vec3 at = mix(b, a, position.y * .5 + .5) + side * position.x * .0026 * k; glow = smoothstep(0., .06, t) * smoothstep(1., .94, t); gl_Position = projectionMatrix * viewMatrix * vec4(at, 1.); }`,
    fragmentShader: "varying vec2 q; varying float glow; uniform float much; void main() { float t = q.y * .5 + .5, d = (1. - abs(q.x)) * smoothstep(0., .25, (1. - t) * 3.4 - abs(q.x)); gl_FragColor = vec4((vec3(.42, .66, 1.) * t * t * .7 + vec3(1., .96, .9) * smoothstep(.72, 1., t) * 1.1) * d * glow * much, 0.); }" })));
  parts.push(lights(all, [1, -1].flatMap((one) => [[-0.2, 0.32], [0, 0.42], [0.2, 0.32]].map(([z, size]) => ({ at: [-1.8, one * (GAP + 0.075), z], size, tint: [0.05, 0.2, 0.45] })))));
  return ended(all, own, parts, undefined, shadow);
};
