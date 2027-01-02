/*! Open Historia — shots, fire, sparks and dust round a ship you fly © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Every bit of light that flies about is one row of one list, and all of them are drawn at once. `kind`: 0 a soft light, 1 a streak along `way`, 2 a ball of fire, 3 a shot: a streak with a hard white core and a sharp tip.
import * as THREE from "three";
import { ADDED, NOISE } from "../../works/real/kit.js";

export const createSparks = (most = 2600) => {
  const flat = new THREE.PlaneGeometry(2, 2), g = new THREE.InstancedBufferGeometry(), rows = []; g.index = flat.index; g.setAttribute("position", flat.attributes.position);
  const put = (name, n) => { const one = new THREE.InstancedBufferAttribute(new Float32Array(most * n), n); one.setUsage(THREE.DynamicDrawUsage); g.setAttribute(name, one); return one; }, spot = put("spot", 3), along = put("along", 3), hue = put("hue", 3), how = put("how", 4);
  const m = new THREE.ShaderMaterial({ ...ADDED, uniforms: {}, vertexShader: `attribute vec3 spot, along, hue; attribute vec4 how; varying vec2 q; varying vec3 c; varying vec3 h; void main() { q = position.xy; c = hue; h = how.yzw; vec4 w = viewMatrix * vec4(spot, 1.); float size = how.x; if (how.y > .5 && how.y < 1.5 || how.y > 2.5) { vec3 a = mat3(viewMatrix) * along; vec3 side = normalize(cross(w.xyz, a) + vec3(1e-6)); w.xyz += a * (position.y * .5 + .5) + side * position.x * size; } else w.xy += q * size; gl_Position = projectionMatrix * w; }`,
    fragmentShader: `precision highp float; varying vec2 q; varying vec3 c; varying vec3 h; ${NOISE} void main() { float a;
      if (h.x < .5) { float d = length(q); if (d > 1.) discard; a = (exp(-d * d * 30.) * 1.5 + exp(-d * 5.) * .5) * smoothstep(1., .4, d); gl_FragColor = vec4(mix(c, vec3(1.) * dot(c, vec3(.4)), exp(-d * d * 60.)) * a, 0.); }
      else if (h.x < 1.5) { float d = abs(q.x); a = exp(-d * d * 7.) * smoothstep(1., .7, d) * smoothstep(-1., .9, q.y) * smoothstep(1., .93, q.y); gl_FragColor = vec4(mix(c, vec3(1.) * dot(c, vec3(.45)), exp(-d * d * 40.)) * a, 0.); }
      else if (h.x > 2.5) { float d = abs(q.x), y = q.y * .5 + .5, tip = smoothstep(1., .975, y + d * d * .05), core = exp(-d * d * 70.) * smoothstep(.12, .85, y), sheath = exp(-d * 6.5) * y * y; gl_FragColor = vec4((c * sheath * .75 + (c * .35 + vec3(.65) * dot(c, vec3(.5))) * core * 2.6) * tip * smoothstep(1., .8, d), 0.); }
      else { float d = length(q); if (d > 1.) discard; float age = h.y, n = cloudy(vec3(q * 2.6, h.z + age * 1.6), 4), edge = d + (n - .5) * .9; float body = smoothstep(.85, .35 + .3 * age, edge) * smoothstep(1., .8, d), heat = clamp((1.25 - age * 1.5) + (n - .5) * 1.7 - d * .6, 0., 1.); vec3 f = mix(vec3(.5, .07, .01), mix(vec3(1., .42, .1), vec3(1., .93, .72), smoothstep(.45, .95, heat)), smoothstep(.05, .5, heat)); gl_FragColor = vec4(f * body * pow(1. - age, 1.3) * 1.3, 0.); } }` });
  const mesh = new THREE.Mesh(g, m); mesh.frustumCulled = false; mesh.renderOrder = 10; let used = 0;
  // One for this picture only.
  const show = (at, size, tint, kind = 0, way = null, age = 0, seed = 0) => { if (used >= most) return; spot.setXYZ(used, at.x, at.y, at.z); along.setXYZ(used, way?.x || 0, way?.y || 0, way?.z || 0); hue.setXYZ(used, tint[0], tint[1], tint[2]); how.setXYZW(used, size, kind, age, seed); used += 1; };
  return {
    mesh, show,
    // One that lives by itself: { at, way, lives, size, to (its size at the end), tint, kind, streak (how many seconds of its way it is long), along (or this, where it stays as it is) }.
    add: (one) => { if (rows.length < most * 0.7) rows.push({ age: 0, to: one.size, kind: 0, streak: 0.05, seed: rows.length * 7.31, way: null, ...one }); },
    begin: (dt) => {
      used = 0; const at = spot.array, way = along.array, tint = hue.array, what = how.array;
      for (let n = rows.length - 1; n >= 0; n -= 1) {
        const one = rows[n]; one.age += dt; if (one.age >= one.lives) { rows[n] = rows.at(-1); rows.pop(); continue; } if (one.way) one.at.addScaledVector(one.way, dt); if (used >= most) continue;
        const { kind, size, to } = one, t = one.age / one.lives, left = 1 - t, fade = kind === 2 ? 1 : left * Math.sqrt(left), i = used * 3, k = used * 4, line = kind === 1 ? one.along || one.way : null, long = one.along ? 1 : one.streak; used += 1;
        at[i] = one.at.x; at[i + 1] = one.at.y; at[i + 2] = one.at.z; way[i] = line ? line.x * long : 0; way[i + 1] = line ? line.y * long : 0; way[i + 2] = line ? line.z * long : 0; tint[i] = one.tint[0] * fade; tint[i + 1] = one.tint[1] * fade; tint[i + 2] = one.tint[2] * fade;
        what[k] = to === size ? size : size + (to - size) * (1 - left ** 2.2); what[k + 1] = kind; what[k + 2] = t; what[k + 3] = one.seed;
      }
    },
    // (With none there is nothing to send: a row of no length would send all of it.)
    end: () => { g.instanceCount = used; for (const one of [spot, along, hue, how]) { one.clearUpdateRanges(); if (!used) continue; one.addUpdateRange(0, used * one.itemSize); one.needsUpdate = true; } },
    // All of them turned about 0 and then moved.
    shift: (turn, by) => { for (const one of rows) { one.at.applyQuaternion(turn).add(by); one.way?.applyQuaternion(turn); one.along?.applyQuaternion(turn); } },
    clear: () => { rows.length = 0; }, dispose: () => { g.dispose(); flat.dispose(); m.dispose(); },
  };
};
