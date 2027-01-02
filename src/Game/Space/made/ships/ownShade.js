/*! Open Historia — the Fate Engine's ships: the shade a great hull throws on itself © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// How far from its star each point of the body is, drawn once and again only when the star has moved round it or a part of it has moved. `reach`: how far it goes from its middle, in its own lengths (left out, it is measured).
// `bend`: GLSL that moves `at` as the metal's own does, for one that is never still (`stir`). `bounce`: the light that comes back from the world under it, for what hangs over one.
import * as THREE from "three";

export const shadowed = (all, { reach = 0, size = 1024, bend = "", bounce = [0, 0, 0], uniforms: more = {} } = {}) => {
  const shade = new THREE.WebGLRenderTarget(size, size, { depthTexture: new THREE.DepthTexture(size, size, THREE.FloatType) }), from = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 4), dark = new THREE.Scene(), black = new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: { ...all, ...more }, vertexShader: `${bend ? "uniform float seconds;" : ""} ${bend} void main() { vec4 at = vec4(position, 1.); ${bend ? "at.xyz = bent(at.xyz);" : ""} gl_Position = projectionMatrix * modelViewMatrix * at; }`, fragmentShader: "void main() { gl_FragColor = vec4(1.); }" });
  const uniforms = { shadeMap: { value: shade.depthTexture }, toShade: { value: new THREE.Matrix4() }, wide_: { value: 1 }, off_: { value: 0 }, down_: { value: new THREE.Vector3(0, -1, 0) }, bounce: { value: new THREE.Vector3(...bounce) } }, back = new THREE.Matrix4(), own = new THREE.Matrix4(), to = new THREE.Vector3(), was = new THREE.Vector3(9, 9, 9), spot = new THREE.Vector3(); let stirred = true, twins = [];
  const head = `uniform highp sampler2D shadeMap; uniform mat4 toShade; uniform float wide_, off_; uniform vec3 down_, bounce;
    float sunlit(vec3 at, vec3 face) { vec4 s = toShade * vec4(at + face * wide_ * off_, 1.); vec3 q = s.xyz * .5 + .5; if (any(lessThan(q, vec3(0.))) || any(greaterThan(q, vec3(1.)))) return 1.; float sum = 0.; for (int n = 0; n < 10 + still; n++) { float k = float(n) + .5, r = sqrt(k / 10.) * 1.9, w = k * 2.39996; sum += step(q.z - .0007, textureLod(shadeMap, q.xy + vec2(cos(w), sin(w)) * r / ${size.toFixed(1)}, 0.).r); } return sum / 10.; }`;
  // How far the farthest of its points is from the middle of its frame.
  const measured = (root) => { let most = 0; for (const [one] of twins) { const { position } = one.geometry.attributes; own.multiplyMatrices(back.copy(root.matrixWorld).invert(), one.matrixWorld); for (let n = 0; n < position.count; n += 7) most = Math.max(most, spot.fromBufferAttribute(position, n).applyMatrix4(own).lengthSq()); } return Math.sqrt(most) * 1.02; };
  const shown = (one, root) => { for (let it = one; it && it !== root; it = it.parent) if (!it.visible) return false; return true; };
  const moved = (a, b) => a.elements.some((v, n) => Math.abs(v - b.elements[n]) > 1e-3);
  return {
    head, uniforms, light: "shade *= sunlit(p, normalize(n)); own += c * bounce * max(0., .35 + .65 * dot(f, down_));", stir: () => { stirred = true; },
    /** `solid`: its meshes that throw shade, all under `root`. The first of them that is seen in a picture has the shade drawn. */
    watch: (root, solid) => {
      twins = solid.map((one) => { const it = new THREE.Mesh(one.geometry, black); it.matrixAutoUpdate = false; it.frustumCulled = false; dark.add(it); return [one, it]; });
      solid[0].onBeforeRender = (renderer) => {
        if (!reach) reach = measured(root); uniforms.off_.value = (reach * 2 * 2.4) / size;
        back.copy(root.matrixWorld).invert(); to.copy(all.sun.value).transformDirection(back); uniforms.wide_.value = Math.hypot(...root.matrixWorld.elements.slice(0, 3)); uniforms.down_.value.set(0, -1, 0).transformDirection(root.matrixWorld);
        for (const [one, it] of twins) { own.multiplyMatrices(back, one.matrixWorld); const seen = shown(one, root); if (seen !== it.visible || (seen && moved(own, it.matrix))) { it.visible = seen; it.matrix.copy(own); stirred = true; } }
        if (stirred || to.distanceToSquared(was) > 2e-5) {
          stirred = false; was.copy(to); Object.assign(from, { left: -reach, right: reach, top: reach, bottom: -reach, far: reach * 4 }); from.updateProjectionMatrix(); from.position.copy(to).multiplyScalar(reach * 2); from.up.set(0, 1, 0); if (Math.abs(to.y) > 0.95) from.up.set(1, 0, 0); from.lookAt(0, 0, 0); from.updateMatrixWorld();
          const target = renderer.getRenderTarget(), auto = renderer.autoClear; renderer.autoClear = true; renderer.setRenderTarget(shade); renderer.render(dark, from); renderer.setRenderTarget(target); renderer.autoClear = auto;
        }
        uniforms.toShade.value.multiplyMatrices(own.multiplyMatrices(from.projectionMatrix, from.matrixWorldInverse), back);
      };
    },
    dispose: () => { shade.depthTexture.dispose(); shade.dispose(); black.dispose(); },
  };
};
