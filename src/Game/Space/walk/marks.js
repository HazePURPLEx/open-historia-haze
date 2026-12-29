/*! Open Historia — fetches the pictures that what a city is built of is worked with © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Each city's own marks.js says which. They are fetched once; until they are there `marked` is 0 and all is drawn plainer.
import { DataTexture, LinearFilter, LinearMipmapLinearFilter, RepeatWrapping, RGBAFormat, Texture } from "three";

const BASE = `${import.meta.env?.BASE_URL || "/"}space-age/`;
const even = (rgb) => { const t = new DataTexture(new Uint8Array([...rgb, 255]), 1, 1, RGBAFormat); t.needsUpdate = true; return t; };
/** `files`: { name: [file under public/space-age/, the colour that stands in for it until it has come] }. Gives `marks`, for a material's uniforms, and `ready()`, which never fails. */
export const createMarks = (files) => {
  const marks = { ...Object.fromEntries(Object.entries(files).map(([name, [, rgb]]) => [name, { value: even(rgb) }])), marked: { value: 0 } }; let coming = null;
  const ready = () => {
    if (typeof createImageBitmap !== "function" || typeof document === "undefined") return Promise.resolve(false);
    coming ??= Promise.all(Object.entries(files).map(async ([name, [file]]) => { const answer = await fetch(BASE + file); if (!answer.ok) throw new Error(`${file}: ${answer.status}`); return [name, await createImageBitmap(await answer.blob(), { colorSpaceConversion: "none", premultiplyAlpha: "none", imageOrientation: "flipY" })]; }))
      .then((all) => { for (const [name, picture] of all) { const t = new Texture(picture), old = marks[name].value; t.flipY = false; t.wrapS = t.wrapT = RepeatWrapping; t.magFilter = LinearFilter; t.minFilter = LinearMipmapLinearFilter; t.anisotropy = 8; t.needsUpdate = true; marks[name].value = t; old.dispose(); } marks.marked.value = 1; return true; })
      .catch((error) => { console.warn("The marks didn't come", error); coming = null; return false; });
    return coming;
  };
  return { marks, ready };
};
