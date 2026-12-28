/*! Open Historia — a kind of animal or plant worked out beside the page © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Asked by lifePictures.js: { id, kind, seed } comes in, { id, body } goes back, handed over and not copied.
import { animalBody } from "./animals.js";
import { plantBody } from "./plants.js";

globalThis.onmessage = ({ data: { id, kind, seed } }) => {
  try { const body = (kind.rooted ? plantBody : animalBody)(kind, { seed }); globalThis.postMessage({ id, body }, Object.values(body.skin).map((one) => one.buffer)); }
  catch (error) { globalThis.postMessage({ id, problem: String(error?.message || error) }); }
};
