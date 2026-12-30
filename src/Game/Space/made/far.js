/*! Open Historia — made worlds: the whole city once more, plainly, for shade and reflections © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Only with high graphics. Everything large that stands within a few kilometres, whichever way he looks, in its two plainest nets. From it are drawn: how far each spot lies
// from the sun (so that towers throw shade over streets and over one another), what the sea mirrors, and what glass, metal and polished stone see around them.
import { BufferAttribute, BufferGeometry, Color, CubeCamera, DepthTexture, HalfFloatType, InstancedBufferGeometry, InstancedInterleavedBuffer, InterleavedBufferAttribute, LessEqualCompare, LinearFilter, LinearMipmapLinearFilter, Matrix4, Mesh, NearestFilter, OrthographicCamera, PerspectiveCamera, Scene, UnsignedIntType, Vector2, Vector3, WebGLCubeRenderTarget, WebGLRenderTarget } from "three";
import { belowLook, farDepth, farLook } from "./fine.js";
import { ROW } from "./spread.js";

const WIDE = 1500, SHARP = 4096, FACE = 256, LARGE = 900, NEAR = 700, REACH = 4200;
/** `rows`: scene.js's shapes; `cells()`: all squares of them that are there; `parts`: the pieces of shader both share; `sky`: the dome's net and look; `clouds`: their group. */
export const createFar = ({ renderer, rows, cells, all, say, parts, dome, skyM, clouds }) => {
  const scene = new Scene(), look = farLook(all, parts), depth = farDepth(all, parts), base = say.sea ? say.sea.at : say.base, ground = say.sea ? all.milk.value.clone().multiplyScalar(0.8) : new Color(say.sky.shade[1]), under = belowLook(all, parts.air, ground), held = [look, depth, under], nets = {};
  const sky = new Mesh(dome, skyM), flat = new BufferGeometry(); flat.setAttribute("position", new BufferAttribute(new Float32Array([-1, 0, -1, 1, 0, -1, 1, 0, 1, -1, 0, 1].map((v) => v * 14000)), 3)); flat.setIndex([0, 2, 1, 0, 3, 2]); const below = new Mesh(flat, under); for (const one of [sky, below]) { one.frustumCulled = false; scene.add(one); } sky.renderOrder = 5; held.push(flat);
  const netOf = (row, fine) => { const own = row.make(fine), g = new InstancedBufferGeometry(); for (const key of ["position", "normal", "dye", "stuff"]) g.setAttribute(key, own.attributes[key]); g.setIndex(own.index); const mesh = new Mesh(g, look); mesh.frustumCulled = false; mesh.matrixAutoUpdate = false; scene.add(mesh); held.push(g); return { mesh, g, room: 0, many: 0, list: new Float32Array(0) }; };
  const put = (net, list, n) => { if (net.many >= net.room) { net.room = Math.max(16, net.room * 2); const more = new Float32Array(net.room * ROW); more.set(net.list); net.list = more; net.fresh = true; } for (let k = 0; k < ROW; k += 1) net.list[net.many * ROW + k] = list[n + k]; net.many += 1; };
  /** Puts together what stands around there. */
  const gather = (x, z) => {
    for (const pair of Object.values(nets)) for (const net of pair) net.many = 0;
    for (const it of cells()) { if (!it.rows || Math.hypot(it.x - x, it.z - z) > REACH + it.r) continue; for (const [name, list] of it.rows) { const row = rows[name]; if (!row || Math.max(...row.far) < LARGE) continue; const pair = nets[name] ||= [netOf(row, 0.22), netOf(row, 0.1)]; for (let n = 0; n < list.length; n += ROW) { const d = Math.hypot(list[n] - x, list[n + 2] - z); if (d < REACH) put(pair[d < NEAR ? 0 : 1], list, n); } } }
    for (const pair of Object.values(nets)) for (const net of pair) { net.mesh.visible = net.many > 0; net.g.instanceCount = net.many; if (!net.many) continue; if (net.fresh || !net.buffer) { net.fresh = false; net.buffer = new InstancedInterleavedBuffer(net.list, ROW); net.g.setAttribute("dyeAt", new InterleavedBufferAttribute(net.buffer, 4, 0)); net.g.setAttribute("sizes", new InterleavedBufferAttribute(net.buffer, 2, 4)); net.g.setAttribute("dyes", new InterleavedBufferAttribute(net.buffer, 4, 6)); } net.buffer.needsUpdate = true; }
  };

  // The shade of all of it.
  const cast = new WebGLRenderTarget(SHARP, SHARP, { minFilter: NearestFilter, magFilter: NearestFilter }); cast.depthTexture = new DepthTexture(SHARP, SHARP, UnsignedIntType); cast.depthTexture.compareFunction = LessEqualCompare; cast.depthTexture.minFilter = cast.depthTexture.magFilter = LinearFilter; const from = new OrthographicCamera(-WIDE, WIDE, WIDE, -WIDE, 10, 7000), into = new Matrix4(), half = new Matrix4().set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1); all.mfInto.value = into; all.mfShade.value = cast.depthTexture; held.push(cast);
  const shadeAll = (x, z) => { const sun = all.toSun.value; from.position.set(x, base, z).addScaledVector(sun, 3500); from.up.set(0, 1, 0); from.lookAt(x, base, z); from.updateMatrixWorld(); from.updateProjectionMatrix(); into.multiplyMatrices(half, new Matrix4().multiplyMatrices(from.projectionMatrix, from.matrixWorldInverse)); sky.visible = below.visible = false; scene.overrideMaterial = depth; const was = renderer.getRenderTarget(); renderer.setRenderTarget(cast); renderer.clear(); renderer.render(scene, from); renderer.setRenderTarget(was); scene.overrideMaterial = null; sky.visible = below.visible = true; };

  // What is seen around him: one of its six sides with each picture, once he has gone a bit.
  const cube = new WebGLCubeRenderTarget(FACE, { type: HalfFloatType, generateMipmaps: true, minFilter: LinearMipmapLinearFilter }), eyes = new CubeCamera(1.5, 15000, cube); cube.texture.generateMipmaps = false; eyes.coordinateSystem = renderer.coordinateSystem; eyes.updateCoordinateSystem(); all.mfCity.value = cube.texture; held.push(cube);
  const at = new Vector3(), side = (n) => { const eye = all.eye.value, own = eye.clone(), was = renderer.getRenderTarget(), film = renderer.autoClear; eye.copy(at); eyes.position.copy(at); eyes.updateMatrixWorld(); sky.position.copy(at); below.position.set(at.x, base, at.z); cube.texture.generateMipmaps = n === 5; renderer.setRenderTarget(cube, n); renderer.autoClear = true; renderer.render(scene, eyes.children[n]); if (clouds) { renderer.autoClear = false; renderer.render(clouds, eyes.children[n]); } renderer.autoClear = film; renderer.setRenderTarget(was); eye.copy(own); };

  // What the sea mirrors: he, as far under it as he is above.
  const mirror = new WebGLRenderTarget(8, 8, { type: HalfFloatType }), twin = new PerspectiveCamera(), flip = new Matrix4(); twin.matrixAutoUpdate = false; twin.matrixWorldAutoUpdate = false; all.mfMirror.value = mirror.texture; all.mfDots.value = new Vector2(1, 1); held.push(mirror);
  const reflect = (camera) => { const eye = all.eye.value, own = eye.clone(), film = renderer.autoClear, was = renderer.getRenderTarget(); flip.set(1, 0, 0, 0, 0, -1, 0, 2 * base, 0, 0, 1, 0, 0, 0, 0, 1); twin.matrixWorld.multiplyMatrices(flip, camera.matrixWorld); twin.matrixWorldInverse.copy(twin.matrixWorld).invert(); twin.projectionMatrix.copy(camera.projectionMatrix); twin.projectionMatrixInverse.copy(camera.projectionMatrixInverse); eye.y = 2 * base - eye.y; look.uniforms.over.value = base - 0.3; sky.position.copy(eye); below.visible = false; renderer.setRenderTarget(mirror); renderer.autoClear = true; renderer.render(scene, twin); if (clouds) { renderer.autoClear = false; renderer.render(clouds, twin); } renderer.autoClear = film; renderer.setRenderTarget(was); below.visible = true; look.uniforms.over.value = -1e4; eye.copy(own); };
  let shaded = null, seen = null, next = 6, count = -1;
  return {
    size(w, h) { mirror.setSize(Math.max(8, w >> 1), Math.max(8, h >> 1)); all.mfDots.value.set(w, h); },
    /** Before each picture. `now`: all of it at once (the first time, or after a jump). */
    step(camera, now = false) {
      const eye = all.eye.value; let there = 0; for (const it of cells()) if (it.rows) there += 1; const jump = !shaded || Math.hypot(eye.x - shaded.x, eye.z - shaded.z) > 160;
      if (now || jump || there !== count) { count = there; gather(eye.x, eye.z); shaded = { x: eye.x, z: eye.z }; shadeAll(eye.x, eye.z); seen = null; }
      if (!seen || Math.hypot(eye.x - seen.x, eye.y - seen.y, eye.z - seen.z) > 14) { if (next > 5) { next = 0; seen = eye.clone(); at.set(eye.x, Math.max(eye.y, base + 2) + 1.2, eye.z); } }
      const first = now || !this.ready; if (first) { next = 0; seen = eye.clone(); at.set(eye.x, Math.max(eye.y, base + 2) + 1.2, eye.z); for (let n = 0; n < 6; n += 1) side(n); next = 6; this.ready = true; } else if (next < 6) { side(next); next += 1; }
      if (say.sea && eye.y > base) reflect(camera);
    },
    ready: false, scene, dispose() { for (const one of held) one.dispose(); all.mfShade.value = all.mfCity.value = all.mfMirror.value = null; },
  };
};
