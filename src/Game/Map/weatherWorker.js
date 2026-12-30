/*! Open Historia — the weather's patches worked out beside the page © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Asked by weatherBeside.js: { id, what } comes in, { id, areas } goes back.
import { weatherPatchFeatures } from "./weatherPatches.js";

globalThis.onmessage = ({ data: { id, what } }) => {
  try { globalThis.postMessage({ id, areas: weatherPatchFeatures(what).areas }); } catch (error) { globalThis.postMessage({ id, problem: String(error?.message || error) }); }
};
