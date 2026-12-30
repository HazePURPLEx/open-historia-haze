/*! Open Historia — asteroids with ore in them, the pieces that come loose, and the beam, drawn © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The rocks are the lumps of the others (zoom/rocks.js), so that the two belong together, with veins through them (ore.js) and, where the beam is on one, stone that glows and cracks. All of
// one shape are drawn at once. It is made ready beside the game (`ready`): until then they are drawn as the plain ones are.
import * as THREE from "three";
import { LOOPED } from "../../works/real/kit.js";
import { lumpOf, STONE } from "../../zoom/rocks.js";
import { LOOK, VEINS } from "./ore.js";

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), SHAPES = 5, MOST = 44, SMALL = 40;
const stuff = (all) => new THREE.ShaderMaterial({ uniforms: { ...all, still: { value: 0 } },
  vertexShader: `attribute vec4 how, hot, core, rim, rock; varying vec3 q, n, p; flat varying vec4 h, w, c1, c2, c3; void main() { q = position; h = how; w = hot; c1 = core; c2 = rim; c3 = rock; n = normalize(mat3(instanceMatrix) * normal); vec4 at = instanceMatrix * vec4(position, 1.); p = at.xyz; gl_Position = projectionMatrix * viewMatrix * at; }`,
  fragmentShader: `precision highp float; varying vec3 q, n, p; flat varying vec4 h, w, c1, c2, c3; uniform vec3 sun, eye, earth, below; ${LOOPED} ${STONE} ${VEINS}
    void main() {
      vec3 f0 = normalize(n), o = q * 4. + h.x * 50., v = normalize(eye - p); float far = length(fwidth(o)), fine = 1. - smoothstep(.12, .7, far);
      float a = cloudy(o, 6), g = mix(.5, cloudy(o * 4.1, 4), fine), k = cloudy(o * 13., 3); vec3 lean = vec3(cloudy(o + vec3(.18, 0., 0.), 5), cloudy(o + vec3(0., .18, 0.), 5), cloudy(o + vec3(0., 0., .18), 5)) - cloudy(o, 5);
      vec3 vein = veinAt(q, h.y, h.z), face = faceAt(q * mix(30., 9., h.z) + h.y * 9.); float in_ = vein.x;
      vec3 f = normalize(f0 - lean * 2.6 * fine), e = normalize(f0 - lean * 1.5 * fine + face * .42 * mix(.35, 1., fine));
      vec3 stone_ = mix(stone(h.x), c3.rgb, c3.a) * (.35 + 1.05 * a) * (.7 + .6 * g); stone_ = mix(stone_, mix(stone_, c2.rgb, .55), vein.z * (1. - in_) * .8);
      vec3 ore_ = mix(c2.rgb, c1.rgb, smoothstep(.10, .75, vein.y + (g - .5) * .9)) * (.55 + .6 * a) * (.72 + .5 * k); float metal = c1.a * smoothstep(.05, .6, vein.y) * in_, clear_ = c2.a * in_;
      // (A vein stands a little out of the rock, or lies in it, and has its own shade along the edge.)
      stone_ *= 1. - .45 * vein.z * (1. - in_) * smoothstep(.35, .65, g);
      float open_ = smoothstep(-.05, .2, dot(f0, sun)); vec3 way = mix(f, e, in_), c = mix(stone_, ore_, in_); float lit = max(0., dot(way, sun)) * open_, back = max(0., dot(way, earth) * .8 + .2);
      vec3 light = c * (1. - metal * .75) * (vec3(1., .95, .86) * lit * 2. + below * .39 * back + .012);
      vec3 half_ = normalize(sun + v); float sharp = mix(26., 70., h.w), glint = pow(max(0., dot(e, half_)), sharp) * (sharp + 8.) * .05, wide_ = pow(max(0., dot(e, half_)), 7.);
      light += mix(vec3(.05), c1.rgb * 1.25, c1.a) * in_ * open_ * vec3(1., .95, .86) * (glint * 1.7 * h.w + wide_ * .8 * metal) + c * metal * below * back * .5;
      // (Into ice and quartz the light goes some way, and comes out again beside where it fell.)
      light += c1.rgb * clear_ * vec3(.86, .95, 1.) * (.30 * smoothstep(-.6, .7, dot(f0, sun)) * (.4 + .8 * k) + .16 * pow(1. - max(0., dot(f0, v)), 3.) * open_);
      if (w.w > .01) { float off = length(normalize(q) - w.xyz), crack = 1. - smoothstep(.0, .06, abs(cloudy(q * 5. + 31., 4) - .5)), heat = w.w * (exp(-off * off * 62.) * 1.35 + crack * exp(-off * off * 9.) * .85 + in_ * exp(-off * off * 12.) * .25);
        light = light * (1. - .55 * w.w * exp(-off * off * 16.)) + vec3(1.5, .30, .035) * smoothstep(.08, .55, heat) + vec3(1.3, .85, .30) * smoothstep(.5, 1.1, heat) + vec3(.9, .9, .8) * smoothstep(1., 1.5, heat); }
      gl_FragColor = vec4(1. - exp(-light * 1.6), 1.); }` });
const BEAM = `float d = abs(q.x), n = wave(vec3(q.y * path * .5 - seconds * 34., q.x * 2., seconds * 2.)), ends = smoothstep(0., .02, q.y); vec3 c = vec3(.86, .96, 1.) * smoothstep(.13, .03, d) * 1.1 + vec3(.22, .62, .95) * exp(-d * 7.) * (.5 + .7 * n) * smoothstep(1., .5, d);`;

export const createVeined = (all) => {
  const material = stuff(all), group = new THREE.Group(), put = new THREE.Matrix4(), size = V(); let ready = false;
  const set_ = (n, fine, many) => { const shape = lumpOf(n, fine), four = (name) => { const it = new THREE.InstancedBufferAttribute(new Float32Array(many * 4), 4); it.setUsage(THREE.DynamicDrawUsage); shape.setAttribute(name, it); return it; }, own = Object.fromEntries(["how", "hot", "core", "rim", "rock"].map((name) => [name, four(name)])), mesh = new THREE.InstancedMesh(shape, material, many); mesh.frustumCulled = false; mesh.count = 0; group.add(mesh); return { mesh, own, many }; };
  const rocks = Array.from({ length: SHAPES }, (_, n) => set_(n, 16, MOST)), pieces = Array.from({ length: SHAPES }, (_, n) => set_(n, 4, SMALL));
  const add = ({ mesh, own, many }, { good, at, turn, r, tone, seed, rich, hot = null, heat = 0 }) => {
    const n = mesh.count; if (n >= many) return; mesh.count += 1; const { core, rim, metal, glints, clear, rock } = LOOK[good]; mesh.setMatrixAt(n, put.compose(at, turn, size.setScalar(r)));
    own.how.setXYZW(n, tone, seed, rich, glints); own.hot.setXYZW(n, hot?.x || 0, hot?.y || 0, hot?.z || 0, heat); own.core.setXYZW(n, ...core, metal); own.rim.setXYZW(n, ...rim, clear); own.rock.setXYZW(n, ...rock);
  };
  // The beam: a thin line of light, wider on the picture the nearer it is.
  const flat = new THREE.PlaneGeometry(2, 1), light = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, uniforms: { from: { value: V() }, to: { value: V() }, seconds: { value: 0 }, path: { value: 1 } },
    vertexShader: "uniform vec3 from, to; varying vec2 q; void main() { q = vec2(position.x, position.y + .5); vec3 a = (viewMatrix * vec4(from, 1.)).xyz, b = (viewMatrix * vec4(to, 1.)).xyz, w = mix(a, b, q.y); w += normalize(cross(b - a, w)) * position.x * (.12 + .0040 * -w.z); gl_Position = projectionMatrix * vec4(w, 1.); }",
    fragmentShader: `precision highp float; varying vec2 q; uniform float seconds, path; ${LOOPED.replace("uniform highp int still;", "const int still = 0;")} void main() { ${BEAM} gl_FragColor = vec4(c * ends, 0.); }` }), beam = new THREE.Mesh(flat, light); beam.frustumCulled = false; beam.renderOrder = 9; beam.visible = false; group.add(beam);
  return {
    group, get ready() { return ready; },
    /** Its programs are made beside the picture. */
    make: async (renderer, scene, camera) => { const was = beam.visible; beam.visible = true; for (const { mesh } of [rocks[0], pieces[0]]) mesh.count = 1; try { await renderer.compileAsync(group, camera, scene); } finally { beam.visible = was; for (const { mesh } of [rocks[0], pieces[0]]) mesh.count = 0; } ready = true; },
    /** `all`: the rocks with ore in them, as flight.js has them (`r` as large as each is drawn); `mine`: mine.js; `sparks`; `eye`: where one looks from. */
    set: (all_, mine, { sparks, eye, seconds, dt }) => {
      for (const { mesh } of [...rocks, ...pieces]) mesh.count = 0;
      for (const one of all_) add(rocks[one.shape % SHAPES], { good: one.ore.good, at: one.at, turn: one.turn, r: one.r * Math.min(1, one.age / 1.2), tone: one.tone, seed: one.tone * 0.97 + 0.01, rich: 0, hot: one.ore.hot, heat: one.ore.heat });
      for (const one of mine.pieces) add(pieces[one.shape % SHAPES], { good: one.good, at: one.at, turn: one.turn, r: one.r, tone: one.seed, seed: one.seed, rich: 1 });
      for (const { mesh, own } of [...rocks, ...pieces]) { mesh.visible = mesh.count > 0; if (!mesh.count) continue; mesh.instanceMatrix.needsUpdate = true; for (const one of Object.values(own)) one.needsUpdate = true; }
      const { beam: on } = mine; beam.visible = Boolean(on); if (!on) return; light.uniforms.from.value.copy(on.from); light.uniforms.to.value.copy(on.to); light.uniforms.path.value = on.from.distanceTo(on.to); light.uniforms.seconds.value = seconds; if (!on.rock) return;
      // Where it meets the stone: a white point, sparks that fly off it and dust that hangs there.
      const far = Math.max(1, on.to.distanceTo(eye) / 60), out = on.to.clone().sub(on.rock.at).normalize(), side = () => V(Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5).multiplyScalar(2); const spot = on.to.clone().addScaledVector(out, 0.35); sparks.show(spot, (1.5 + 0.3 * Math.sin(seconds * 47)) * far, [1, 0.72, 0.42]);
      for (let left = dt * 80; left > Math.random(); left -= 1) sparks.add({ kind: 1, at: spot.clone(), way: out.clone().add(side().multiplyScalar(0.75)).normalize().multiplyScalar(9 + 20 * Math.random()).add(on.rock.way), lives: 0.35 + 0.7 * Math.random(), size: (0.09 + 0.09 * Math.random()) * far, to: 0.02, tint: [1.6, 0.95, 0.4], streak: 0.075 });
      for (let left = dt * 9; left > Math.random(); left -= 1) sparks.add({ at: spot.clone().addScaledVector(side(), 0.5), way: out.clone().multiplyScalar(2 + 3 * Math.random()).add(side()).add(on.rock.way), lives: 1.6 + Math.random(), size: 0.8, to: 3.4, tint: [0.17, 0.145, 0.12] });
    },
    dispose: () => { for (const { mesh } of [...rocks, ...pieces]) { mesh.geometry.dispose(); mesh.dispose(); } material.dispose(); flat.dispose(); light.dispose(); },
  };
};
