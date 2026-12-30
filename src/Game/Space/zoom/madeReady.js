/*! Open Historia — having the graphics card make things ready beside the game © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The first time something is drawn, the graphics card has to make ready what it is drawn with. On Windows that can take many seconds, and whoever draws with it before it is done makes the whole game stand still.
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
/** Settles once the pictures `list` is drawn with are in the graphics card: they go there one at a time, with a breath between, and not all of them the first time it is drawn. Asked once `madeReady` has settled, as only then is it known which are wanted. */
export const picturesReady = async (renderer, list, gone = () => false) => {
  const all = new Set(), there = (one) => renderer.properties.get(one).__version === one.version, take = (value) => { if (value?.isTexture && !value.isRenderTargetTexture && value.image && !there(value)) all.add(value); else if (Array.isArray(value)) value.forEach(take); };
  for (const mesh of list) for (const material of [mesh.material].flat()) { const { uniforms = {}, currentProgram: made } = renderer.properties.get(material); if (!made?.isReady()) continue; for (const { id } of made.getUniforms().seq) take(uniforms[id]?.value); for (const own of Object.values(material)) if (own?.isTexture) take(own); }
  const rows = [...all]; let soon = rows.length ? unpacked(rows[0]) : null;
  for (const [n, picture] of rows.entries()) {
    const made = await soon; if (gone()) { made?.close(); return; } soon = n + 1 < rows.length ? unpacked(rows[n + 1]) : null; if (there(picture)) { made?.close(); continue; }
    if (made) { const was = picture.image; picture.image = made; renderer.initTexture(picture); picture.image = was; made.close(); } else renderer.initTexture(picture);
    await new Promise((done) => { setTimeout(done, 0); });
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
const drawnWith = async (renderer, list, scene, camera, gone) => {
  const small = new WebGLRenderTarget(8, 8, { type: HalfFloatType }), was = renderer.getRenderTarget(), all = [...list, ...shadesOf(renderer, list, scene)], made = new Set(); renderer.setRenderTarget(small);
  try { renderer.compile({ traverse: (take) => all.forEach(take), traverseVisible: () => {} }, camera, scene); } catch (error) { console.warn("made ready", error); } finally { renderer.setRenderTarget(was); small.dispose(); }
  for (const { material } of all) for (const one of [material].flat()) for (const program of renderer.properties.get(one).programs?.values() || []) made.add(program);
  while (!gone() && [...made].some((one) => !one.isReady())) await new Promise((done) => { setTimeout(done, 10); });
};
const meshesOf = (scene) => { const list = []; scene.traverse((one) => { if (one.isMesh || one.isPoints) list.push(one); }); return list; };
// (One thing after the other for a scene: what comes into it is made for the lamps that shine by then.)
const turns = new WeakMap(), inTurn = (scene, work) => { const mine = (turns.get(scene) || Promise.resolve()).then(work), over = mine.catch((error) => { console.warn("made ready", error); }); turns.set(scene, over); return over; };
/** Settles once all of `scene`, and `more` that only comes into it as it is drawn, can be drawn into a picture of its own (walk/finish.js) without a stop: what draws it and its pictures are in the graphics card by then. Twice, for what came out of its files meanwhile. `gone()`: nobody waits for it any more. */
export const sceneReady = async (renderer, scene, camera, { more = [], gone = () => false } = {}) => {
  await turns.get(scene); for (let again = 0; again < 2 && !gone(); again += 1) { const list = [...more, ...meshesOf(scene)]; await drawnWith(renderer, list, scene, camera, gone); if (!gone()) await picturesReady(renderer, list, gone); }
};
/** The same for `things` that come into `scene` later, and stand in it unseen until then. */
export const joinsReady = (renderer, scene, camera, things, { gone = () => false } = {}) => inTurn(scene, async () => { if (gone()) return; const list = meshesOf(things); await drawnWith(renderer, list, scene, camera, gone); if (!gone()) await picturesReady(renderer, list, gone); });
/** Lamps of `scene` that are to shine, or to go out (`on`). Everything there is drawn with something made for so many lamps and no other number, so they wait until that is ready. */
export const lampsReady = (renderer, scene, camera, lamps, on, { gone = () => false } = {}) => inTurn(scene, async () => {
  if (gone()) return; const was = lamps.map((one) => one.visible), set = (seen) => lamps.forEach((one, n) => { one.visible = seen(n); });
  set(() => on); const made = drawnWith(renderer, meshesOf(scene), scene, camera, gone); set((n) => was[n]); await made; if (!gone()) set(() => on);
});
