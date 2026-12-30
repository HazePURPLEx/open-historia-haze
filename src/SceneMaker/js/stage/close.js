// A face seen close: what is well behind it lies out of focus and a little darker, as in a portrait. The room is drawn twice, first only what is farther off than whoever is looked at,
// softened the more the farther it is, and then the rest over that, as sharp as ever. Nothing is cut: at the place where the two meet neither is softened.
//   const portrait = createPortrait(renderer, scene, camera); portrait.draw(how close 0..1, where the far part begins in metres)
import { DepthTexture, HalfFloatType, LinearFilter, LinearMipmapLinearFilter, Mesh, OrthographicCamera, PlaneGeometry, Scene, ShaderMaterial, UnsignedIntType, Vector2, WebGLRenderTarget } from "three";
import { createLocks } from "./locks.js";
const FAR = 40, FULL = "varying vec2 u; void main(){ u = uv; gl_Position = vec4(position.xy, 0., 1.); }";
const SOFTEN = /* glsl */`varying vec2 u; uniform sampler2D map, depth; uniform vec2 way; uniform float near, close, last, high;
  float off(vec2 p) { float d = texture2D(depth, p).r, z = near * ${FAR}. / (${FAR}. - d * (${FAR}. - near)); return smoothstep(0., .9, z - near); }
  void main(){ float o = off(u), r = o * close * .017, sum = 1., lod = max(0., log2(r * high * .42)); vec3 c = textureLod(map, u, lod).rgb;
    if (r * high > .5) for (int i = 1; i <= 5; i++) { float k = float(i) / 5., w = exp(-2.2 * k * k); vec2 s = way * r * k * 2.; for (int j = 0; j < 2; j++) { vec2 p = u + s; float ow = w * (.02 + min(off(p) / max(o, .001), 1.)); c += textureLod(map, p, lod).rgb * ow; sum += ow; s = -s; } }
    c /= sum; if (last > .5) c = mix(c, vec3(dot(c, vec3(.3, .59, .11))) * vec3(.93, 1., 1.09), .42 * o * close) * mix(1., .38, o * close); gl_FragColor = vec4(c, 1.); }`;
// One point of the first drawing that is brighter than a number can say, or far darker than black (both at the very edge of a finger) would be a white block once it is softened: it takes the colour beside it.
const CLEAN = /* glsl */`uniform sampler2D map; bool good(vec3 c) { return all(lessThan(floatBitsToUint(c) & 0x7f800000u, uvec3(0x7f800000u))) && max(c.r, max(c.g, c.b)) < 256. && min(c.r, min(c.g, c.b)) > -.01; }
  void main(){ ivec2 p = ivec2(gl_FragCoord.xy), most = textureSize(map, 0) - 1; vec3 c = texelFetch(map, p, 0).rgb; if (!good(c)) { vec3 s = vec3(0.); float n = 0.; for (int y = -2; y <= 2; y++) for (int x = -2; x <= 2; x++) { vec3 q = texelFetch(map, clamp(p + ivec2(x, y), ivec2(0), most), 0).rgb; if (good(q)) { s += q; n += 1.; } } c = s / max(n, 1.); } gl_FragColor = vec4(c, 1.); }`;
export const createPortrait = (renderer, scene, camera) => {
  let first = null, clean = null, second = null; const locks = createLocks(renderer, scene, camera), size = new Vector2(), flat = new Scene(), eye = new OrthographicCamera(-1, 1, 1, -1, 0, 1), mat = new ShaderMaterial({ vertexShader: FULL, fragmentShader: SOFTEN, depthTest: false, depthWrite: false, toneMapped: false, uniforms: { map: { value: null }, depth: { value: null }, way: { value: new Vector2() }, near: { value: 1 }, close: { value: 0 }, last: { value: 0 }, high: { value: 1 } } }), sweep = new ShaderMaterial({ vertexShader: FULL, fragmentShader: CLEAN, depthTest: false, depthWrite: false, toneMapped: false, uniforms: { map: { value: null } } }), quad = new Mesh(new PlaneGeometry(2, 2), mat); quad.frustumCulled = false; flat.add(quad);
  const target = (w, h, deep, last) => { const t = new WebGLRenderTarget(w, h, { type: HalfFloatType, minFilter: last ? LinearFilter : LinearMipmapLinearFilter, magFilter: LinearFilter, generateMipmaps: !last, samples: deep ? 4 : 0, depthBuffer: !!deep }); if (deep) t.depthTexture = new DepthTexture(w, h, UnsignedIntType); return t; };
  const free = () => { for (const t of [first, clean, second]) { t?.depthTexture?.dispose(); t?.dispose(); } first = clean = second = null; };
  const pass = (from, to, x, y, last) => { const u = mat.uniforms; u.map.value = from.texture; u.way.value.set(x, y); u.last.value = last; renderer.setRenderTarget(to); renderer.render(flat, eye); };
  const draw = (close, from) => {
    if (!(close > .01)) { renderer.render(scene, camera); return; } renderer.getDrawingBufferSize(size); const k = Math.min(1, 900 / size.y), w = Math.max(8, Math.round(size.x * k)), h = Math.max(8, Math.round(size.y * k)); if (first?.width !== w || first.height !== h) { free(); first = target(w, h, true, true); clean = target(w, h, false); second = target(w, h, false); }
    const { near, far } = camera, back = scene.background, at = Math.max(near + .01, from), u = mat.uniforms; camera.near = at; camera.far = FAR; camera.updateProjectionMatrix(); renderer.setRenderTarget(first); renderer.render(scene, camera);
    sweep.uniforms.map.value = first.texture; quad.material = sweep; renderer.setRenderTarget(clean); renderer.render(flat, eye); quad.material = mat;
    u.depth.value = first.depthTexture; u.near.value = at; u.close.value = close; u.high.value = h; pass(clean, second, h / w, 0, 0); pass(second, first.again ??= target(w, h, false, true), 0, 1, 1); renderer.setRenderTarget(null);
    scene.background = first.again.texture; camera.near = near; camera.far = at + .002; camera.updateProjectionMatrix(); locks.find(); renderer.render(scene, camera); locks.done(); scene.background = back; camera.far = far; camera.updateProjectionMatrix();
  };
  // (What softens it is made ready before it is first wanted. `to`: of the kind it is drawn into.)
  const getReady = async (to) => { const all = [mat, sweep].map((m) => { quad.material = m; renderer.setRenderTarget(to); try { return renderer.compileAsync(flat, eye); } finally { renderer.setRenderTarget(null); quad.material = mat; } }); await Promise.all(all); };
  return { draw, getReady, dispose: () => { locks.dispose(); first?.again?.dispose(); free(); mat.dispose(); sweep.dispose(); quad.geometry.dispose(); } };
};
