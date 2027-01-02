/*! Open Historia — creatures: grows them beside the page © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// In: { id, body, fine: [1, 0.5, 0.2] }. Out: { id, made: one of grow()'s for each } or { id, error }. With { id, layers: true }: the pictures of skin, for coat.js giveLayers.
import { grow } from "./grow.js";
import { drawLayers } from "./layers.js";

self.onmessage = ({ data: { id, body, fine, layers } }) => { try { if (layers) { const made = drawLayers(); self.postMessage({ id, made }, [made.buffer]); return; } const made = fine.map((one) => grow(body, one)); self.postMessage({ id, made }, made.flatMap(({ net }) => Object.values(net).map((list) => list.buffer))); } catch (error) { self.postMessage({ id, error: String(error?.message || error) }); } };
