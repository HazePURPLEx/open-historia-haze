/*! Open Historia — the Fate Engine's battles: what shows how far off and how high everything is, seen from behind a ship © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// A faint grid on the level of the battle, 500 m from line to line, and from every small ship a line straight to that level with a cross at its foot: where the foot stands on the grid is where the ship is. For a view (fromAbove.js); `much` 0 to 1 is how clearly.
import * as THREE from "three";
import { METRES } from "../../../../runtime/space/shipSizes.js";

const STEP = 500 / METRES, LINES = 13, SEEN = STEP * LINES, GRID = [0.34, 0.5, 0.62], FOOT = 2.6, MOST = 120;
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), a = V(), b = V(), foot = V(), side = V();
// (Plain lines of one colour each, clearest near `middle`.)
const linesOf = (at, tint, seen) => {
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(at, 3)); g.setAttribute("tint", new THREE.BufferAttribute(tint, 3)); const uniforms = { much: { value: 0 }, middle: { value: V() }, seen: { value: seen } };
  const m = new THREE.ShaderMaterial({ uniforms, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, vertexShader: "attribute vec3 tint; uniform vec3 middle; uniform float much, seen; varying vec3 c; void main() { vec4 w = modelMatrix * vec4(position, 1.); float near = max(0., 1. - distance(w.xyz, middle) / seen); c = tint * much * near; gl_Position = projectionMatrix * viewMatrix * w; }", fragmentShader: "precision highp float; varying vec3 c; void main() { gl_FragColor = vec4(c, 1.); }" });
  const mesh = new THREE.LineSegments(g, m); mesh.frustumCulled = false; mesh.renderOrder = 8; mesh.visible = false; return { mesh, g, uniforms, dispose: () => { g.dispose(); m.dispose(); } };
};
const grid = () => { const at = [], piece = (...p) => at.push(...p); for (let n = -LINES; n <= LINES; n += 1) for (let k = -LINES; k < LINES; k += 1) { piece(n * STEP, 0, k * STEP, n * STEP, 0, (k + 1) * STEP); piece(k * STEP, 0, n * STEP, (k + 1) * STEP, 0, n * STEP); } return linesOf(new Float32Array(at), new Float32Array(at.length).map((_, n) => GRID[n % 3] * 0.42), SEEN); };
export const createDepth = () => {
  const level = grid(), high = linesOf(new Float32Array(MOST * 18), new Float32Array(MOST * 18), 1400), group = new THREE.Group(), m = new THREE.Matrix4(); group.add(level.mesh, high.mesh); for (const name of ["position", "tint"]) high.g.attributes[name].setUsage(THREE.DynamicDrawUsage);
  return {
    group,
    /** `middle`: round which place. `tints`: the colour of each side's lines. */
    draw: (state, much, middle, tints) => {
      level.mesh.visible = high.mesh.visible = much > 0.01; if (!level.mesh.visible) return; const { at, up, ahead } = state.frame; side.copy(ahead).cross(up); a.copy(middle).sub(at); const x = Math.round(a.dot(side) / STEP) * STEP, z = Math.round(a.dot(ahead) / STEP) * STEP;
      level.mesh.position.copy(at).addScaledVector(side, x).addScaledVector(ahead, z); level.mesh.quaternion.setFromRotationMatrix(m.makeBasis(side, up, b.copy(ahead).negate())); for (const one of [level, high]) { one.uniforms.much.value = much; one.uniforms.middle.value.copy(middle); }
      const { position, tint } = high.g.attributes; let n = 0; const line = (p, q, c) => { for (const v of [p, q]) { position.setXYZ(n, v.x, v.y, v.z); tint.setXYZ(n, ...c); n += 1; } };
      for (const one of state.ships) { if (n >= MOST * 6) break; if (one.k.big || one.k.post || one.gone || one.dying || one.out || state.seconds < one.comes) continue; const c = tints[one.side]; foot.copy(one.at).addScaledVector(up, -a.copy(one.at).sub(at).dot(up)); line(one.at, foot, c); for (const way of [side, ahead]) line(a.copy(foot).addScaledVector(way, -FOOT), b.copy(foot).addScaledVector(way, FOOT), c); }
      high.g.setDrawRange(0, n); position.needsUpdate = true; tint.needsUpdate = true;
    },
    dispose: () => { level.dispose(); high.dispose(); },
  };
};
