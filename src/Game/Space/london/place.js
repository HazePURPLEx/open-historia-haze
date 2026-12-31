/*! Open Historia — London: a place of the opening, put together and drawn © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import { BufferAttribute, BufferGeometry, CubeCamera, DirectionalLight, Group, HalfFloatType, HemisphereLight, LinearFilter, LinearMipmapLinearFilter, Matrix3, Mesh, PCFShadowMap, PerspectiveCamera, PMREMGenerator, PointLight, Scene, SpotLight, Vector3, WebGLCubeRenderTarget, WebGLRenderTarget, Matrix4 } from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { createFilm } from "../made/film.js";
import { createClear, createGrain, createShared, createSolid, loadPrints, loadSkins } from "./look.js";

export const opened = async (url) => { const got = await fetch(url); if (!got.ok) throw new Error(`london: ${got.status}`); return new Response(got.body.pipeThrough(new DecompressionStream("gzip"))).arrayBuffer(); };
/** The pieces of a file of forms.py. */
export const piecesOf = (file) => {
  const long = new Uint32Array(file, 0, 1)[0], say = JSON.parse(new TextDecoder().decode(new Uint8Array(file, 4, long))), from = 4 + long, shapes = say.parts.map(({ at, many, count, clear, zone }) => {
    let start = from + at; const g = new BufferGeometry(), take = (Kind, n, size, each, norm) => { const a = new Kind(file, start, n * each); start += n * each * size; return new BufferAttribute(a, each, norm); };
    g.setAttribute("position", take(Float32Array, many, 4, 3)); g.setAttribute("way", take(Int8Array, many, 1, 4, true)); g.setAttribute("dye", take(Uint8Array, many, 1, 4, true)); g.setAttribute("light", take(Uint8Array, many, 1, 4, true)); g.setAttribute("on", take(Float32Array, many, 4, 2)); g.setAttribute("mat", take(Uint8Array, many, 1, 1)); start += -start & 3; g.setIndex(take(Uint32Array, count, 4, 1)); g.computeBoundingSphere(); return { g, clear, zone };
  }); return { say, shapes };
};
/** Something small made here, in the same form: `rows` [{ g, dye, mat, rough, wet, glow }] of three's own shapes. */
export const solidOf = (g, { dye = [.2, .2, .2], mat = 0, rough = .5, wet = 1, glow = [0, 0, 0] }) => {
  const n = g.attributes.position.count, way = new Int8Array(n * 4), d = new Uint8Array(n * 4), l = new Uint8Array(n * 4), N = g.attributes.normal, most = Math.max(...glow.map(Math.sqrt), 1e-3), scale = Math.ceil(Math.min(1, most / 8) * 255) / 255;
  for (let i = 0; i < n; i += 1) { way.set([N.getX(i) * 127, N.getY(i) * 127, N.getZ(i) * 127, rough * 127], i * 4); d.set([...dye.map((v) => Math.sqrt(v) * 255), wet * 255], i * 4); l.set([...glow.map((v) => Math.min(255, (Math.sqrt(v) / 8 / scale) * 255)), scale * 255], i * 4); }
  const out = new BufferGeometry(); out.setAttribute("position", g.attributes.position); out.setAttribute("way", new BufferAttribute(way, 4, true)); out.setAttribute("dye", new BufferAttribute(d, 4, true)); out.setAttribute("light", new BufferAttribute(l, 4, true)); out.setAttribute("on", g.attributes.uv || new BufferAttribute(new Float32Array(n * 2), 2)); out.setAttribute("mat", new BufferAttribute(new Uint8Array(n).fill(mat), 1)); if (g.index) out.setIndex(g.index); return out;
};

/** Everything opaque in `all` as one shape: one call instead of twenty. */
export const oneOf = (all, solid) => {
  const rows = [], n = new Vector3(), turn = new Matrix3(); all.updateMatrixWorld(true); all.traverse((mesh) => { if (mesh.material !== solid) return; const g = mesh.geometry.clone(), way = g.attributes.way; turn.getNormalMatrix(mesh.matrixWorld); g.attributes.position.applyMatrix4(mesh.matrixWorld); for (let i = 0; i < way.count; i += 1) { n.fromBufferAttribute(way, i).applyMatrix3(turn).normalize(); way.setXYZ(i, n.x, n.y, n.z); } rows.push([mesh, g]); });
  for (const [mesh] of rows) mesh.removeFromParent(); all.add(new Mesh(mergeGeometries(rows.map(([, g]) => g)), solid)); return all;
};

export const createPlace = async ({ renderer, base, file, bright = 1.12, shine = .13 }) => {
  const scene = new Scene(), camera = new PerspectiveCamera(62, 16 / 9, .06, 9000), all = createShared(), solid = createSolid(all), film = createFilm({ renderer, bright, shine }), folk = new Group(); scene.add(folk); renderer.shadowMap.enabled = true; renderer.shadowMap.type = PCFShadowMap; renderer.shadowMap.autoUpdate = false;
  const [bytes, skins] = await Promise.all([opened(`${base}${file}`), loadSkins(base)]), { say, shapes } = piecesOf(bytes); all.skins.value = skins; all.grain.value = createGrain(); all.plane.value = say.plane; all.live.value = say.live; all.foot.value = say.foot ?? -6; all.dry.value = say.dry ?? 1e9; if (say.prints) all.prints.value = await loadPrints(base, say.prints); const clear = createClear(all), pieces = shapes.map((one) => { const m = new Mesh(one.g, one.clear ? clear : solid); m.renderOrder = one.clear ? 5 : 0; m.zone = one.zone; m.clear = one.clear; scene.add(m); return m; });
  // Lamps: the nearest count, the two nearest of all throw shadows.
  const lamps = say.lamps.map(([x, y, z, power, r, g, b]) => ({ at: new Vector3(x, y, z), power, hue: [r, g, b] })), spots = [0, 1].map(() => { const l = new SpotLight("#fff", 1, 60, 1.25, .5, 2); l.castShadow = true; l.shadow.mapSize.set(2048, 2048); l.shadow.camera.near = 1; l.shadow.camera.far = 40; l.shadow.bias = -.0006; l.shadow.normalBias = .012; scene.add(l, l.target); return l; }), points = [0, 1].map(() => { const l = new PointLight("#fff", 0, 60, 2); scene.add(l); return l; });
  const fires = [0, 1, 2].map(() => { const l = new DirectionalLight("#fff", 0); scene.add(l, l.target); return l; }), ring = new PointLight("#4db4ff", 0, 6, 2), dome = new HemisphereLight("#fff", "#fff", 1); scene.add(ring, dome);
  const half = () => new WebGLRenderTarget(8, 8, { type: HalfFloatType, generateMipmaps: true, minFilter: LinearMipmapLinearFilter, magFilter: LinearFilter }), low = half(), far = half(), cube = new WebGLCubeRenderTarget(256, { type: HalfFloatType, generateMipmaps: true, minFilter: LinearMipmapLinearFilter, magFilter: LinearFilter }), round = new CubeCamera(say.live ? .3 : .06, 9000, cube), outside = say.beyond ? new CubeCamera(.1, 9000, new WebGLCubeRenderTarget(1024, { type: HalfFloatType, generateMipmaps: true, minFilter: LinearMipmapLinearFilter, magFilter: LinearFilter })) : null, twin = new PerspectiveCamera(), flip = new Matrix4(); twin.matrixAutoUpdate = twin.matrixWorldAutoUpdate = false; scene.add(round); if (outside) { outside.position.set(...say.beyond); scene.add(outside); all.beyondAt.value.set(...say.beyond, say.farther ?? 24); } if (!say.live) for (const l of spots) { l.shadow.camera.near = .03; l.shadow.camera.far = 9; } all.mirror.value = low.texture; all.river.value = far.texture;
  const sorted = [];
  let w = 8, h = 8, soft = null; const unseen = { ground: [], river: [], round: [] };
  const small = [];
  const it = {
    /** Little lights in somebody's hand: { at, power, hue }. */ small, /** How much of the light from all round falls on people. */ around: 1, pieces, clear, scene, camera, all, say, solid, film, renderer, spots, lamps, points, fires, ring, unseen,
    size(a, b) { w = a; h = b; renderer.setPixelRatio(1); renderer.setSize(w, h, false); film.size(w, h); low.setSize(w >> 1, h >> 1); far.setSize(w >> 1, h >> 1); camera.aspect = w / h; camera.updateProjectionMatrix(); },
    /** The fireworks' light: up to three ways it comes from. */
    fire(rows) { rows.forEach(({ way, hue }, n) => { all.fireWay.value[n].set(...way).normalize(); all.fireHue.value[n].set(...hue); fires[n].position.copy(all.fireWay.value[n]).multiplyScalar(50); fires[n].color.setRGB(...hue); fires[n].intensity = Math.PI; }); },
    ringLight(at, much) { all.ringAt.value.set(...at, much); ring.position.set(...at); ring.color.setRGB(.05, .42, 1); ring.intensity = much * Math.PI; },
    lights() { /* (A shop's lamps hang right over people's heads: for them their light comes from a little higher.) */ const higher = (at) => (!say.live && at.y < 4.5 ? .9 : 0);
      sorted.length = 0; sorted.push(...lamps); const e = camera.position, far_ = (l) => l.at.distanceToSquared(e) / (say.live ? 1 : l.power); sorted.sort((a, b) => far_(a) - far_(b)); for (let n = 0; n < 12; n += 1) { const one = sorted[n]; all.lampAt.value[n].set(...(one ? one.at.toArray() : [0, -1e4, 0]), one ? one.power : 0); if (one) all.lampHue.value[n].set(...one.hue); }
      small.slice(-3).forEach((one, n) => { all.lampAt.value[11 - n].set(...one.at, one.power); all.lampHue.value[11 - n].set(...one.hue); });
      spots.forEach((l, n) => { const one = sorted[n]; l.visible = Boolean(one); if (!one) return; l.position.copy(one.at); l.position.y += higher(one.at); l.target.position.set(one.at.x, 0, one.at.z); l.color.setRGB(...one.hue); l.intensity = one.power * Math.PI; }); const strong = small.filter((one) => one.strong); /* (What burns in his hands lights people before any lamp does.) */ points.forEach((l, n) => { const one = strong[n] ?? sorted[n + 2]; l.intensity = one ? one.power * Math.PI : 0; if (one) { l.position.set(...(one.at.toArray?.() ?? one.at)); if (one.at.isVector3) l.position.y += higher(one.at); l.color.setRGB(...one.hue); } });
      dome.color.setRGB(...all.above.value.toArray()); dome.groundColor.setRGB(...all.below.value.toArray()); dome.intensity = Math.PI;
    },
    /** Shadows again, and what is seen all round from where he stands. In a world that stands still: once. */
    still() {
      this.lights(); all.eye.value.copy(camera.position); all.shades.value = 0; renderer.shadowMap.needsUpdate = true; all.probed.value = 0; all.around.value = null; all.raw.value = 1; for (const one of unseen.round) { one.was = one.visible; one.visible = false; } round.position.copy(camera.position); scene.environment = null; all.over.value = -1e4; all.beyond.value = null; if (outside) { outside.update(renderer, scene); all.beyond.value = outside.renderTarget.texture; } round.update(renderer, scene); for (const one of unseen.round) one.visible = one.was; all.raw.value = 0;
      soft?.dispose(); const maker = new PMREMGenerator(renderer); soft = maker.fromCubemap(cube.texture); maker.dispose(); scene.environment = soft.texture; scene.environmentIntensity = it.around; dome.intensity = 0; all.around.value = cube.texture; all.probed.value = 1; if (!outside) all.beyond.value = cube.texture;
      spots.forEach((l, n) => { const s = l.shadow; (n ? all.shadeB : all.shadeA).value = s.map.depthTexture; (n ? all.shadeBs : all.shadeAs).value.copy(s.matrix); }); all.shades.value = 2;
    },
    /** The nearest lamps' shadows again, for whoever has moved. */
    moved() { renderer.shadowMap.needsUpdate = true; spots.forEach((l, n) => { if (l.shadow.map) (n ? all.shadeBs : all.shadeAs).value.copy(l.shadow.matrix); }); },
    dispose() { const had = new Set(); scene.traverse((m) => { if (m.geometry) had.add(m.geometry); for (const one of [m.material].flat()) if (one) had.add(one); m.shadow?.dispose?.(); }); for (const one of [...had, low, far, cube, soft, outside?.renderTarget, all.skins.value, all.grain.value, all.prints.value]) one?.dispose?.(); film.dispose?.(); },
    mirrored(level, to, leave) {
      flip.set(1, 0, 0, 0, 0, -1, 0, 2 * level, 0, 0, 1, 0, 0, 0, 0, 1); twin.near = camera.near; twin.far = camera.far; twin.projectionMatrix.copy(camera.projectionMatrix); twin.projectionMatrix.elements[5] *= -1; twin.projectionMatrix.elements[9] *= -1; twin.projectionMatrixInverse.copy(twin.projectionMatrix).invert(); twin.matrixWorld.multiplyMatrices(flip, camera.matrixWorld); twin.matrixWorldInverse.copy(twin.matrixWorld).invert();
      all.mirror.value = all.river.value = all.grain.value; const eye = all.eye.value.clone(); all.eye.value.setFromMatrixPosition(twin.matrixWorld); all.over.value = level + .012; for (const one of leave) { one.was = one.visible; one.visible = false; } renderer.setRenderTarget(to); renderer.clear(); renderer.render(scene, twin); for (const one of leave) one.visible = one.was; all.over.value = -1e4; all.eye.value.copy(eye); all.mirror.value = low.texture; all.river.value = far.texture;
    },
    render() {
      camera.updateMatrixWorld(); all.eye.value.copy(camera.position); renderer.info.autoReset = false; renderer.info.reset(); all.dots.value.set(w, h); this.mirrored(say.plane, low, unseen.ground); if (say.river !== undefined) this.mirrored(say.river, far, unseen.river); renderer.setRenderTarget(null); film.render(camera, () => { renderer.clear(); renderer.render(scene, camera); }); return { calls: renderer.info.render.calls, triangles: renderer.info.render.triangles };
    },
  };
  return it;
};
