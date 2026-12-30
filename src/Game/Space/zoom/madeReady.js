/*! Open Historia — having the graphics card make things ready beside the game © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The first time something is drawn, the graphics card has to make ready what it is drawn with. On Windows that can take many seconds, and whoever draws with it before it is done makes the whole game stand still.
import { HalfFloatType, WebGLRenderTarget } from "three";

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
/** Settles once all of `scene`, and `more` that only comes into it as it is drawn, can be drawn into a picture of its own (walk/finish.js) without a stop: what draws it and its pictures are in the graphics card by then. Twice, for what came out of its files meanwhile. `gone()`: nobody waits for it any more. */
export const sceneReady = async (renderer, scene, camera, { more = [], gone = () => false } = {}) => {
  const small = new WebGLRenderTarget(8, 8, { type: HalfFloatType });
  for (let again = 0; again < 2 && !gone(); again += 1) {
    const list = [...more]; scene.traverse((one) => { if (one.isMesh || one.isPoints) list.push(one); });
    const was = renderer.getRenderTarget(); renderer.setRenderTarget(small); const made = madeReady(renderer, list, scene, camera); renderer.setRenderTarget(was); await made; if (!gone()) await picturesReady(renderer, list, gone);
  }
  small.dispose();
};
