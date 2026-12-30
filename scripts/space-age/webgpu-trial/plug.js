/*! Open Historia — work that keeps the graphics card busy, for measuring © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// A card that waits for the processor in the middle of a picture counts the waiting as its own time. So for measuring it first gets some long, plain work: by the time that is done the whole picture lies
// ready, and it draws it without a pause (trial.js, `alone`). Nothing of this is seen, and it is drawn in the full test only.
import { ShaderMaterial, Mesh, OrthographicCamera, PlaneGeometry, Scene, WebGLRenderTarget } from "three";
import { NodeMaterial, QuadMesh, RenderTarget } from "three/webgpu";
import { Fn, Loop, float, sin, uniform, uv, vec4 } from "three/tsl";

export const plugGl = (renderer) => {
  const to = new WebGLRenderTarget(256, 256, { depthBuffer: false }), m = new ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: { rounds: { value: 1 } }, vertexShader: "varying vec2 at;void main(){at=uv;gl_Position=vec4(position.xy*2.,0.,1.);}", fragmentShader: "varying vec2 at;uniform int rounds;void main(){float v=at.x+at.y*7.;for(int n=0;n<rounds;n++)v=sin(v*1.7+at.x)+at.y;gl_FragColor=vec4(v,0.,0.,1.);}" }), g = new PlaneGeometry(1, 1), mesh = new Mesh(g, m), scene = new Scene(), camera = new OrthographicCamera(); mesh.frustumCulled = false; scene.add(mesh);
  return { draw(rounds) { m.uniforms.rounds.value = rounds; renderer.setRenderTarget(to); renderer.render(scene, camera); renderer.setRenderTarget(null); }, dispose() { to.dispose(); m.dispose(); g.dispose(); } };
};
export const plugGpu = (renderer) => {
  const to = new RenderTarget(256, 256, { depthBuffer: false }), many = uniform(1, "int"), m = new NodeMaterial(), quad = new QuadMesh(m); m.depthTest = m.depthWrite = false; m.fragmentNode = Fn(() => { const at = uv(), v = float(at.x.add(at.y.mul(7))).toVar(); Loop({ start: 0, end: many, type: "int" }, () => { v.assign(sin(v.mul(1.7).add(at.x)).add(at.y)); }); return vec4(v, 0, 0, 1); })();
  return { draw(rounds) { many.value = rounds; renderer.setRenderTarget(to); quad.render(renderer); renderer.setRenderTarget(null); }, dispose() { to.dispose(); m.dispose(); } };
};
