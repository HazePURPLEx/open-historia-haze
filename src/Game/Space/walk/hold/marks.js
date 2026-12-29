/*! Open Historia — the pictures that what the Hurn build is worked with © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Rock and rusted plates as photographed (public/space-age/surfaces/, CC0, the ones of the pirates' hideout), and two of our own out of scripts/space-age/hold/marks.py: the relief of cast iron, and cracks.
// They are fetched once; until they are there `marked` is 0 and all is drawn plainer.
import { DataTexture, LinearFilter, LinearMipmapLinearFilter, RepeatWrapping, RGBAFormat, Texture } from "three";

const BASE = `${import.meta.env?.BASE_URL || "/"}space-age/`, FILES = { rockSkin: "surfaces/rock-skin.webp", rockBumps: "surfaces/rock-bumps.webp", deckSkin: "surfaces/deck-skin.webp", relief: "hold/relief.webp", cracks: "hold/cracks.webp" };
const even = (rgb) => { const t = new DataTexture(new Uint8Array([...rgb, 255]), 1, 1, RGBAFormat); t.needsUpdate = true; return t; };
/** For a material: the five pictures and whether they have come. */
export const marks = { rockSkin: { value: even([140, 108, 78]) }, rockBumps: { value: even([128, 128, 255]) }, deckSkin: { value: even([92, 80, 68]) }, relief: { value: even([128, 128, 128]) }, cracks: { value: even([0, 0, 128]) }, marked: { value: 0 } };
let coming = null;
/** Fetches them, once. It never fails: without them all is drawn plainer. */
export const marksReady = () => {
  if (typeof createImageBitmap !== "function" || typeof document === "undefined") return Promise.resolve(false);
  coming ??= Promise.all(Object.entries(FILES).map(async ([name, file]) => { const answer = await fetch(BASE + file); if (!answer.ok) throw new Error(`${file}: ${answer.status}`); return [name, await createImageBitmap(await answer.blob(), { colorSpaceConversion: "none", premultiplyAlpha: "none", imageOrientation: "flipY" })]; }))
    .then((all) => { for (const [name, picture] of all) { const t = new Texture(picture), old = marks[name].value; t.flipY = false; t.wrapS = t.wrapT = RepeatWrapping; t.magFilter = LinearFilter; t.minFilter = LinearMipmapLinearFilter; t.anisotropy = 8; t.needsUpdate = true; marks[name].value = t; old.dispose(); } marks.marked.value = 1; return true; })
    .catch((error) => { console.warn("The marks didn't come", error); coming = null; return false; });
  return coming;
};
