/*! Open Historia — the Comet Rain, as it would look © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Three comets on their way in, each with a belt and an engine (cometsBody.js). Their ice boils off where the star shines on it, in jets, and streams away from it in two tails: dust, broad and pale, and gas, blue and in threads.
import * as THREE from "three";
import { ADDED, lights, NOISE, plain } from "../../works/real/kit.js";
import { sameDice } from "../../../../runtime/space/age/galaxyShape.js";
import { BACK, COMETS, cometsShape, OUT } from "./cometsBody.js";
import { armour } from "../../made/ships/armour.js";
import { shadowed } from "../../made/ships/ownShade.js";
import { bases, ended } from "./plates.js";
import { crust, lump, plume } from "../../made/strikes/rock.js";

export const createComets = ({ metres = 0 } = {}) => {
  const { all, own } = bases(metres), shadow = shadowed(all, { size: metres ? 2048 : 1024 }), dice = sameDice(58), charge = { value: 1 }, metal = armour(all, { shadow, pale: metres ? 1.15 : 1.7, head: "uniform float charge;", uniforms: { charge } }), parts = [], fires = [], jets = [], shines = [];
  // Its ground: a crust as dark as coal, and clean ice on the scarps, a little blue from inside where the light goes into it.
  const ice = crust(all, { shadow });
  for (const { at, r, lean } of COMETS) {
    const g = lump(dice, [r * 1.22, r * 0.92, r], [0.34, 0.14, 0.05, 0.02], r > 0.3 ? 110 : 60, 22); g.rotateZ(lean); g.translate(...at); const mass = plain(g, ice); mass.userData.solid = true; parts.push(mass); const put = (k) => at.map((v, n) => v + OUT[n] * r * k);
    for (let n = 0; n < 9; n += 1) { const a = dice() * Math.PI * 2, z = dice() * 2 - 1, s = Math.sqrt(1 - z * z), way = [Math.cos(a) * s, Math.sin(a) * s, z]; jets.push({ at: at.map((v, k) => v + way[k] * r * 0.85), way, long: r * (0.7 + dice()), wide: r * (0.16 + 0.2 * dice()), from: r * 0.02, hot: 0.8 }); }
    fires.push({ at: put(BACK + 0.1), way: OUT, long: r * 3.4, wide: r * 0.2, from: r * 0.19, hot: 1.25 }); shines.push({ at: put(BACK + 0.12), size: r * 1.5, tint: [0.1, 0.36, 0.75] });
  }
  // The tails: a soft shell round each comet that is drawn out, away from the star. (What he looks through longer is brighter: so it has no edge.)
  const tail = (wide, long, look) => { const tube = new THREE.CylinderGeometry(1, 1, 1, 40, 70, true); tube.translate(0, 0.5, 0); const g = new THREE.InstancedBufferGeometry(); g.index = tube.index; g.setAttribute("position", tube.attributes.position); g.setAttribute("own", new THREE.InstancedBufferAttribute(Float32Array.from(COMETS.flatMap(({ at, r }) => [...at, r])), 4)); g.instanceCount = COMETS.length;
    return plain(g, new THREE.ShaderMaterial({ ...ADDED, side: THREE.DoubleSide, uniforms: all, vertexShader: `attribute vec4 own; uniform vec3 sun; varying vec3 n, w, q; varying float id; void main() { id = own.x * 7. + own.w * 31.; float k = length(modelMatrix[0].xyz), t = position.y, y = t * t * ${long.toFixed(2)} - 1.25 * sqrt(max(0., 1. - t * 9.)) , r = ${wide.toFixed(2)} * (t < .111 ? sqrt(max(0., 1. - pow(1. - t * 9., 2.))) : 1. + .16 * (t - .111) * ${long.toFixed(2)}); vec3 d = -normalize(sun + vec3(0., 0., -.35)), s = normalize(cross(d, vec3(.13, 1., .2))), u = cross(d, s), round = s * position.x + u * position.z; q = vec3(position.x, t, position.z);
      vec3 at = (modelMatrix * vec4(own.xyz, 1.)).xyz + own.w * k * (d * y + round * r); w = at; n = normalize(round - d * (t < .111 ? 1. - t * 9. : 0.)); gl_Position = projectionMatrix * viewMatrix * vec4(at, 1.); }`,
      fragmentShader: `precision highp float; varying vec3 n, w, q; varying float id; uniform vec3 eye; uniform float much, seconds; ${NOISE} void main() { float face = abs(dot(normalize(n), normalize(eye - w))), t = q.y; vec3 c; ${look} gl_FragColor = vec4(c * much, 0.); }` })); };
  const dust = tail(1.5, 11, "float f = cloudy(vec3(q.xz * 1.3, t * 5. - seconds * .1 + id), 5); c = vec3(.34, .3, .25) * pow(face, 2.4) * (.25 + 1.1 * f) * pow(1. - t, 1.7) * smoothstep(0., .1, t + .05) * .42;"), gas = tail(0.95, 17, "float f = cloudy(vec3(q.xz * 5., t * 3.4 - seconds * .16 + id), 5), g_ = cloudy(vec3(q.xz * 12., t * 2. - seconds * .2 + id), 3); c = vec3(.12, .42, .8) * pow(face, 1.6) * (.12 + 1.5 * smoothstep(.42, .72, f) + .5 * smoothstep(.5, .8, g_)) * pow(1. - t, 1.3) * .5;");
  const coma = lights(all, COMETS.map(({ at, r }) => ({ at, size: r * 4.2, tint: [0.1, 0.17, 0.22] })), { heart: 1.5, wide: 0 });
  parts.push(plain(cometsShape(metres > 0), metal), coma, plume(all, jets, { hue: [0.46, 0.56, 0.62], heart: [0.3, 0.36, 0.4], speed: 1.6, soft: 1.3 }), dust, gas, plume(all, fires, { hue: [0.1, 0.42, 1], heart: [0.7, 1, 1.2], speed: 7 }), lights(all, shines, { heart: 40, wide: 0.7 }));
  return ended(all, own, parts, undefined, shadow);
};
