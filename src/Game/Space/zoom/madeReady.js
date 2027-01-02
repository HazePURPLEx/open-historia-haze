/*! Open Historia — having the graphics card make things ready beside the game © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The first time something is drawn, the graphics card has to make ready what it is drawn with. On Windows that can take many seconds, and whoever draws with it before it is done makes the whole game stand still.
import { nextTask } from "../../../runtime/nextTask.js";
import { breathe, isQuiet, piece } from "../../../runtime/quiet.js";
import { BackSide, DoubleSide, FrontSide, HalfFloatType, MeshDepthMaterial, MeshDistanceMaterial, WebGLRenderTarget } from "three";

/** Settles once `list` (meshes) can be drawn with at once, in `scene`; the game goes on meanwhile. Where it can't be made ready beforehand it is as it was: made as it is drawn. */
export const madeReady = (renderer, list, scene, camera) => {
  // (three.js asks for one thing to go through: this goes through the list, without taking any of it out of where it is.)
  const all = { traverse: (take) => list.forEach(take), traverseVisible: () => {} };
  try { return renderer.compileAsync(all, camera, scene).then(() => {}, () => {}); } catch (error) { console.warn("made ready", error); return Promise.resolve(); }
};
// (A large picture out of a file has to be unpacked first, which takes about a tenth of a second: where the browser can do that beside the game it does. Null where it can't, or needn't.)
const unpacked = async ({ image, flipY, premultiplyAlpha }) => {
  if (typeof HTMLImageElement === "undefined" || !(image instanceof HTMLImageElement) || image.naturalWidth * image.naturalHeight < 1 << 18 || typeof createImageBitmap === "undefined") return null;
  try { const answer = await fetch(image.currentSrc || image.src); return answer.ok ? await createImageBitmap(await answer.blob(), { imageOrientation: flipY ? "flipY" : "none", premultiplyAlpha: premultiplyAlpha ? "premultiply" : "none", colorSpaceConversion: "none" }) : null; } catch { return null; }
};
/** Settles once the graphics card has done what it was given so far, or after `most` milliseconds. Whoever sends it a great deal asks for this between one piece and the next: else all of it lies there at once, and nothing else that is drawn meanwhile, by a worker too, has its turn before all of it is through. */
export const cardDone = async (renderer, most = 120) => {
  const gl = renderer.getContext?.(); if (!gl?.fenceSync) { await nextTask(); return; } const sign = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0); gl.flush(); if (!sign) { await nextTask(); return; } const until = performance.now() + most;
  do await new Promise((go) => { setTimeout(go, 1); }); while (performance.now() < until && [gl.UNSIGNALED, undefined].includes(gl.getSyncParameter(sign, gl.SYNC_STATUS))); gl.deleteSync(sign);
};
// (A pile of pictures, each as large as the others: some hundred megabytes at once would stop the page and everything else that draws. So it goes over a few at a time, and is made smaller for far off once, at the end.
// That is asked of the graphics card itself: with `mipmapsAutoUpdate` changed between two pieces three.js would begin a new, empty pile, and what went over before were lost.)
const MOST = 6 << 20;
export const inLayers = async (renderer, picture, gone = () => false) => {
  const { data, depth } = picture.image, each = data.byteLength / depth, some = Math.max(1, Math.floor((isQuiet() ? MOST / 3 : MOST) / each)), auto = picture.mipmapsAutoUpdate; if (depth <= some) { renderer.initTexture(picture); return; }
  for (let at = 0; at < depth; at += some) {
    if (gone()) { /* (Half of it is there: whoever draws it all the same gets it whole.) */ picture.clearLayerUpdates(); picture.needsUpdate = true; break; }
    for (let n = at; n < Math.min(depth, at + some); n += 1) picture.addLayerUpdate(n); picture.mipmapsAutoUpdate = false; if (at) picture.needsUpdate = true; renderer.initTexture(picture);
    if (auto && picture.generateMipmaps && at + some >= depth) { const gl = renderer.getContext(); renderer.state.bindTexture(gl.TEXTURE_2D_ARRAY, renderer.properties.get(picture).__webglTexture); gl.generateMipmap(gl.TEXTURE_2D_ARRAY); }
    await cardDone(renderer); if (isQuiet()) await breathe();
  }
  picture.mipmapsAutoUpdate = auto;
};
/** Settles once the pictures `list` is drawn with are in the graphics card: they go there one at a time, with a breath between, and not all of them the first time it is drawn. Asked once `madeReady` has settled, as only then is it known which are wanted. */
export const picturesReady = async (renderer, list, gone = () => false) => {
  const all = new Set(), there = (one) => renderer.properties.get(one).__version === one.version, take = (value) => { if (value?.isTexture && !value.isRenderTargetTexture && value.image && !there(value)) all.add(value); else if (Array.isArray(value)) value.forEach(take); };
  for (const mesh of list) for (const material of [mesh.material].flat()) { const { uniforms = {}, currentProgram: made } = renderer.properties.get(material); if (!made?.isReady()) continue; for (const { id } of made.getUniforms().seq) take(uniforms[id]?.value); for (const own of Object.values(material)) if (own?.isTexture) take(own); }
  const rows = [...all]; let soon = rows.length ? unpacked(rows[0]) : null;
  for (const [n, picture] of rows.entries()) {
    const made = await soon; if (gone()) { made?.close(); return; } soon = n + 1 < rows.length ? unpacked(rows[n + 1]) : null; if (there(picture)) { made?.close(); continue; }
    if (made) { const was = picture.image; picture.image = made; renderer.initTexture(picture); picture.image = was; made.close(); } else if (picture.isDataArrayTexture && picture.image.data) await inLayers(renderer, picture, gone); else renderer.initTexture(picture);
    await cardDone(renderer); if (isQuiet()) await breathe();
  }
};
// Whatever throws a shadow is drawn once more, as its light sees it, with a material three.js only picks as it draws that: the same ones here (WebGLShadowMap.js getDepthMaterial), so that they are ready by then too.
const BEHIND = { [FrontSide]: BackSide, [BackSide]: FrontSide, [DoubleSide]: DoubleSide };
const shadesOf = (renderer, list, scene) => {
  const lights = new Set(); if (renderer.shadowMap?.enabled) scene.traverse((one) => { if (one.isLight && one.castShadow) lights.add(Boolean(one.isPointLight)); });
  return [...lights].flatMap((round) => list.filter((one) => one.isMesh && one.castShadow).flatMap((mesh) => [mesh.material].flat().map((of) => {
    const shade = (round ? mesh.customDistanceMaterial : mesh.customDepthMaterial) || new (round ? MeshDistanceMaterial : MeshDepthMaterial)(), { alphaMap, map, displacementMap } = of;
    Object.assign(shade, { side: of.shadowSide ?? BEHIND[of.side], alphaMap, map, displacementMap, alphaTest: of.alphaToCoverage ? 0.5 : of.alphaTest }); return Object.create(mesh, { material: { value: shade } });
  })));
};
// What draws `list` in `scene`, in a picture of its own (walk/finish.js), is made beside the game. (Asked of what was made, and not of the meshes: those may be drawn meanwhile, with what they had before.)
// What no lamp shines on is drawn with what was made for it last, whatever number of lamps that was for: until the new one is ready it goes on with the one it had. Asked before something is made, and done after it.
const goesOn = (renderer, list) => { const had = new Map(); for (const { material } of list) for (const one of [material].flat()) { const its = renderer.properties.get(one); if (its.currentProgram && !its.needsLights && !had.has(its)) had.set(its, { ...its }); } return () => { for (const [its, was] of had) Object.assign(its, was, { uniforms: its.uniforms, uniformsList: null }); }; };
const SOME = 6, STRETCH = 10;
// What `list` is drawn with in `scene`, made a few things at a time with a breath between, so that the page goes on. `as(work)`: does `work` with the scene as it is to be, and puts it back.
const drawnWith = async (renderer, list, scene, camera, gone, { as = (work) => work(), screen = false } = {}) => {
  // (Asked for in the name of `scene`, not by it: three.js keeps the lamps it counted last for each, and would draw the next shadows for the lamps that are still to come.)
  const all = [...list, ...shadesOf(renderer, list, scene)], made = new Set(), stands = Object.create(scene), small = new WebGLRenderTarget(8, 8, { type: HalfFloatType });
  for (let at = 0; at < all.length && !gone();) {
    if (at) await breathe(); if (gone()) break;
    as(() => {
      const was = renderer.getRenderTarget(), until = performance.now() + piece(STRETCH); renderer.setRenderTarget(screen ? null : small);
      try { do { const some = all.slice(at, at + (isQuiet() ? 1 : SOME)), kept = goesOn(renderer, some); at += some.length; renderer.compile({ traverse: (take) => some.forEach(take), traverseVisible: () => {} }, camera, stands); kept(); } while (at < all.length && performance.now() < until); } catch (error) { console.warn("made ready", error); } finally { renderer.setRenderTarget(was); }
    });
  }
  small.dispose(); for (const { material } of all) for (const one of [material].flat()) for (const program of renderer.properties.get(one).programs?.values() || []) made.add(program);
  while (!gone() && [...made].some((one) => !one.isReady())) await new Promise((done) => { setTimeout(done, 10); });
};
const meshesOf = (scene) => { const list = []; scene.traverse((one) => { if (one.isMesh || one.isPoints) list.push(one); }); return list; };
// (One thing after the other for a scene: what comes into it is made for the lamps that shine by then.)
const waiting = new WeakMap(), turns = new WeakMap(), inTurn = (scene, work) => { const mine = (turns.get(scene) || Promise.resolve()).then(work), over = mine.catch((error) => { console.warn("made ready", error); }); turns.set(scene, over); return over; };
/** Settles once all of `scene`, and `more` that only comes into it as it is drawn, can be drawn into a picture of its own (walk/finish.js) without a stop: what draws it and its pictures are in the graphics card by then. Twice, for what came out of its files meanwhile. `gone()`: nobody waits for it any more. */
export const sceneReady = async (renderer, scene, camera, { more = [], gone = () => false } = {}) => {
  await turns.get(scene); for (let again = 0; again < 2 && !gone(); again += 1) { const list = [...more, ...meshesOf(scene)]; await drawnWith(renderer, list, scene, camera, gone); if (!gone()) await picturesReady(renderer, list, gone); }
  // (Its lamps are counted for it: three.js draws the shadows before it does that, and the first picture would want them made for none.)
  if (!gone()) renderer.compile({ traverse: () => {}, traverseVisible: () => {} }, camera, scene);
};
/** The same for `things` that come into `scene` later, and stand in it unseen until then. `turn`: one after the other; not needed where the lamps of `scene` stay as they are, and then all of them are made at the same time. `screen`: it is drawn straight on to the screen. */
export const joinsReady = (renderer, scene, camera, things, { gone = () => false, turn = true, screen = false } = {}) => { const work = async () => { if (gone()) return; const list = meshesOf(things); await drawnWith(renderer, list, scene, camera, gone, { screen }); if (!gone()) await picturesReady(renderer, list, gone); }; return turn ? inTurn(scene, work) : work(); };
/** Settles once all of `scene`, a small one that is drawn straight on to the screen, can be drawn without a stop. `pictures`: its pictures are in the graphics card by then too. */
export const screenReady = (renderer, scene, camera, { pictures = false, gone = () => false } = {}) => inTurn(scene, async () => { const list = meshesOf(scene); await drawnWith(renderer, list, scene, camera, gone, { screen: true }); if (pictures && !gone()) await picturesReady(renderer, list, gone); });
/** Lamps of `scene` that are to shine, or to go out (`on`). Everything there is drawn with something made for so many lamps and no other number, so they wait until that is ready: all that were asked for by then together. */
export const lampsReady = (renderer, scene, camera, lamps, on, { gone = () => false } = {}) => {
  const row = { lamps, on, gone }, waits = waiting.get(scene); if (waits) { waits.rows.push(row); return waits.over; }
  const rows = [row], set = ({ lamps: those, on: seen }) => { for (const one of those) one.visible = seen; }, over = inTurn(scene, async () => {
    waiting.delete(scene); const here = rows.filter((one) => !one.gone()); if (!here.length) return;
    await drawnWith(renderer, meshesOf(scene), scene, camera, () => here.every((one) => one.gone()), { as: (work) => { const was = here.flatMap(({ lamps: those }) => those.map((one) => [one, one.visible])); here.forEach(set); try { work(); } finally { for (const [one, seen] of was.reverse()) one.visible = seen; } } });
    for (const one of here) if (!one.gone()) set(one);
  });
  waiting.set(scene, { rows, over }); return over;
};
