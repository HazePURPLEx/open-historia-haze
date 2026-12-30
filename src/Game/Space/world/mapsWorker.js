/*! Open Historia — the maps of a world, read and made beside the page © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Asked by mapsBeside.js: { id, what } comes in, { id, made } goes back.
import { roughMaps } from "./worldMaps.js";

const points = async (url) => {
  const answer = await fetch(url); if (!answer.ok) throw new Error(`${url}: ${answer.status}`); const image = await createImageBitmap(await answer.blob()), { width: w, height: h } = image, g = new OffscreenCanvas(w, h).getContext("2d", { willReadFrequently: true }); g.drawImage(image, 0, 0); image.close();
  return { w, h, data: g.getImageData(0, 0, w, h).data };
};
globalThis.onmessage = async ({ data: { id, what } }) => {
  try { const made = what.points ? await points(what.points) : roughMaps(what.rough); globalThis.postMessage({ id, made }, (what.points ? [made] : [made.heights, made.rivers, made.base]).map(({ data }) => data.buffer)); } catch (error) { globalThis.postMessage({ id, problem: String(error?.message || error) }); }
};
