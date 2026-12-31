/*! Open Historia — made worlds: the whole city once more, plainly, for shade and reflections © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Only with high graphics. Everything large that stands within a few kilometres, whichever way he looks, in its two plainest nets. From it are drawn: how far each spot lies
// from the sun (so that towers throw shade over streets and over one another), what the sea mirrors, and what glass, metal and polished stone see around them.
import { BufferAttribute, BufferGeometry, Color, CubeCamera, DepthTexture, Frustum, Group, HalfFloatType, LessEqualCompare, LinearFilter, LinearMipmapLinearFilter, Matrix4, Mesh, NearestFilter, OrthographicCamera, Scene, Sphere, UnsignedIntType, Vector3, WebGLCubeRenderTarget, WebGLRenderTarget } from "three";
import { belowLook, farDepth, farLook, hillDepth } from "./fine.js";
import { createHeap, MIRROR } from "./heap.js";
import { draws } from "./look.js";
import { ROW } from "./spread.js";

const WIDE = 1500, SHARP = 4096, FACE = 256, LARGE = 900, NEAR = 700, REACH = 4200, PIECE = 2500, PAUSE = 60;
/** `rows`: scene.js's shapes; `cells()`: all squares of them that are there; `parts`: the pieces of shader both share; `skies(into)`: puts its skies in there, and gives them; `clouds`: their group. */
export const createFar = ({ renderer, rows, cells, all, say, parts, skies, clouds, land = null }) => {
  const scene = new Scene(), rows_ = { value: null }, look = farLook(all, parts, { rows_, ...draws() }), depth = farDepth(all, parts, { rows_, ...draws() }), base = say.sea ? say.sea.at : say.base, ground = say.sea && !say.sky.below ? all.milk.value.clone().multiplyScalar(0.8) : new Color(say.sky.below || say.sky.shade[1]), under = belowLook(all, parts.air, ground), hills = land ? hillDepth(all) : null, held = [look, depth, under, ...(hills ? [hills] : [])], nets = {};
  const sky = new Group(), layers = skies(sky), flat = new BufferGeometry(); flat.setAttribute("position", new BufferAttribute(new Float32Array([-1, 0, -1, 1, 0, -1, 1, 0, 1, -1, 0, 1].map((v) => v * 14000)), 3)); flat.setIndex([0, 2, 1, 0, 3, 2]); const below = new Mesh(flat, under); below.frustumCulled = false; scene.add(sky, below); held.push(flat);
  // (All of it in one heap: heap.js. Each side of what is around, and the shade, draws only what stands there.)
  const heap = createHeap({ renderer, scene, look, shade: null, numbers: rows_, lens: null, row: ROW }), netOf = (row, fine, name) => { const g = row.make(fine); g.computeBoundingBox(); const { min, max } = g.boundingBox; return { piece: heap.piece(g, name), wide: Math.hypot(Math.max(-min.x, max.x), Math.max(-min.z, max.z)), high: Math.max(-min.y, max.y), room: 0, many: 0, list: new Float32Array(0) }; }; held.push(heap);
  const put = (net, list, n) => { if (net.many >= net.room) { net.room = Math.max(16, net.room * 2); const more = new Float32Array(net.room * ROW); more.set(net.list); net.list = more; } for (let k = 0; k < ROW; k += 1) net.list[net.many * ROW + k] = list[n + k]; net.many += 1; };
  const seenBy = new Frustum(), both = new Matrix4(), ball = new Sphere(), draws_ = (lens, without = []) => { lens.updateMatrixWorld(); seenBy.setFromProjectionMatrix(both.multiplyMatrices(lens.projectionMatrix, lens.matrixWorldInverse)); heap.begins(); for (const [name, pair] of Object.entries(nets)) if (!without.includes(name)) for (const net of pair) { heap.room(net.many); const first = heap.rows; for (let n = 0; n < net.many; n += 1) { const o = n * ROW, { list } = net; ball.center.set(list[o], list[o + 1], list[o + 2]); ball.radius = Math.hypot(list[o + 4] * net.wide, list[o + 5] * net.high) + 2; if (seenBy.intersectsSphere(ball)) heap.puts(list, o); } heap.draws(MIRROR, net.piece, first, heap.rows - first, 0, 0); } heap.ends(); };
  /** Puts together what stands around there, some squares at a time: it stops after each, so that no single picture has to wait for the whole city. What is drawn stays as it was until the end. */
  const gather = function* (x, z) {
    for (const pair of Object.values(nets)) for (const net of pair) net.many = 0; let done = 0;
    for (const it of [...cells()]) {
      if (!it.rows) continue; const cx = it.x - x, cz = it.z - z; if (Math.sqrt(cx * cx + cz * cz) > REACH + it.r) continue;
      for (const [name, list] of it.rows) { const row = rows[name]; if (!row || Math.max(...row.far) < LARGE) continue; const pair = nets[name] ||= [netOf(row, 0.22, `${name}/2`), netOf(row, 0.1, `${name}/3`)]; for (let n = 0; n < list.length; n += ROW) { const dx = list[n] - x, dz = list[n + 2] - z, dd = dx * dx + dz * dz; if (dd < REACH * REACH) { put(pair[dd < NEAR * NEAR ? 0 : 1], list, n); done += 1; } } }
      if (done > PIECE) { done = 0; yield; }
    }
  };

  // The shade of all of it.
  const cast = new WebGLRenderTarget(SHARP, SHARP, { minFilter: NearestFilter, magFilter: NearestFilter }); cast.depthTexture = new DepthTexture(SHARP, SHARP, UnsignedIntType); cast.depthTexture.compareFunction = LessEqualCompare; cast.depthTexture.minFilter = cast.depthTexture.magFilter = LinearFilter; const from = new OrthographicCamera(-WIDE, WIDE, WIDE, -WIDE, 10, 7000), into = all.mfInto.value, half = new Matrix4().set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1); all.mfShade.value = cast.depthTexture; if (say.sky.below) all.mfBelow.value.set(ground.r, ground.g, ground.b); else all.mfBelow.value.copy(all.milk.value); held.push(cast);
  const shadeAll = (x, z) => { const sun = all.toSun.value; from.position.set(x, base, z).addScaledVector(sun, 3500); from.up.set(0, 1, 0); from.lookAt(x, base, z); from.updateMatrixWorld(); from.updateProjectionMatrix(); into.multiplyMatrices(half, new Matrix4().multiplyMatrices(from.projectionMatrix, from.matrixWorldInverse)); sky.visible = below.visible = false; scene.overrideMaterial = depth; const was = renderer.getRenderTarget(); renderer.setRenderTarget(cast); renderer.clear(); draws_(from); renderer.render(scene, from); if (land) land(from, hills); renderer.setRenderTarget(was); scene.overrideMaterial = null; sky.visible = below.visible = true; };

  // What is seen around him: one of its six sides with each picture, once he has gone a bit.
  const cube = new WebGLCubeRenderTarget(FACE, { type: HalfFloatType, generateMipmaps: true, minFilter: LinearMipmapLinearFilter }), eyes = new CubeCamera(1.5, 15000, cube); cube.texture.generateMipmaps = false; eyes.coordinateSystem = renderer.coordinateSystem; eyes.updateCoordinateSystem(); all.mfCity.value = cube.texture; held.push(cube);
  // (The home he stands in or right before is left out: its plain shape has lit glass at both ends, and close by that would light the whole city.)
  const own_ = () => (say.insides?.homes || []).filter(([, x, z]) => Math.hypot(at.x - x, at.z - z) < 10).map(([name]) => `home-${name}`);
  const at = new Vector3(), side = (n) => { const eye = all.eye.value, own = eye.clone(), was = renderer.getRenderTarget(), film = renderer.autoClear; eye.copy(at); eyes.position.copy(at); eyes.updateMatrixWorld(); sky.position.copy(at); below.position.set(at.x, base, at.z); cube.texture.generateMipmaps = n === 5; renderer.setRenderTarget(cube, n); renderer.autoClear = true; draws_(eyes.children[n], own_()); renderer.render(scene, eyes.children[n]); if (clouds) { renderer.autoClear = false; renderer.render(clouds, eyes.children[n]); } renderer.autoClear = film; renderer.setRenderTarget(was); eye.copy(own); };

  let shaded = null, seen = null, next = 6, count = -1, since = 0, work = null; const middle = () => { const eye = all.eye.value; seen = eye.clone(); at.set(eye.x, Math.max(eye.y, base + 2) + 1.2, eye.z); next = 0; }, off = (one) => { const eye = all.eye.value, x = eye.x - one.x, z = eye.z - one.z; return Math.sqrt(x * x + z * z); };
  return {
    /** Before each picture: one piece of work at most, some squares put together, the shade, or one side of what is around. `now`: all of it at once (the first time, or after a jump). */
    step(now = false) {
      const eye = all.eye.value; let there = 0; for (const it of cells()) if (it.rows) there += 1; if (land) there += land() * 1e4; since += 1;
      if (now || !this.ready || !shaded || off(shaded) > 500) { count = there; since = 0; work = null; for (const step of gather(eye.x, eye.z)) void step; shaded = eye.clone(); shadeAll(eye.x, eye.z); middle(); for (let n = 0; n < 6; n += 1) side(n); next = 6; this.ready = true; return; }
      // (After a jump, a teleporter's, glass and water would show the place he left for some pictures: then all sides at once.)
      if (seen && seen.distanceToSquared(eye) > 1600) { if (work) { if (!work.shade) for (const step of work) void step; shadeAll(shaded.x, shaded.z); work = null; } middle(); for (; next < 6; next += 1) side(next); }
      if (!work && (off(shaded) > 160 || (there !== count && since > PAUSE))) { count = there; since = 0; shaded = eye.clone(); work = gather(shaded.x, shaded.z); }
      if (work && next > 5) { if (work.shade) { shadeAll(shaded.x, shaded.z); if (!work.only) seen = null; work = null; } else if (work.next().done) work.shade = true; return; }
      if (next > 5 && (!seen || seen.distanceToSquared(eye) > 196)) middle(); if (next < 6) { side(next); next += 1; }
    },
    /** The light has changed: `shade`: the shade of all is thrown anew, `around`: what is around him is drawn anew, one piece with each picture. */
    relit(shade, around) { if (say.sea && !say.sky.below) { ground.copy(all.milk.value).multiplyScalar(0.8); all.mfBelow.value.copy(all.milk.value); } if (!shaded) return; if (shade && !work) work = { shade: true, only: true }; if (around && next > 5) seen = null; },
    ready: false, layers, scene, dispose() { for (const one of held) one.dispose(); all.mfShade.value = all.mfCity.value = null; },
  };
};
