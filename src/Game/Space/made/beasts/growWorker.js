/*! Open Historia — made worlds: grows the animals of a world beside the page © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// In: { name, body (none: one of the three by its name), fine: [..] }. Out: { name, made: [..] } (bodies.js `grownOf`), or { name, error }. With { layers: true }: the pictures of skin, for creatures/coat.js giveLayers.
import { drawLayers } from "../creatures/layers.js";
import { grownOf } from "./bodies.js";

self.onmessage = ({ data: { name, body = name, fine, layers } }) => { try { if (layers) { const made = drawLayers(); self.postMessage({ name, made }, [made.buffer]); } else self.postMessage({ name, made: fine.map((one) => grownOf(body, one)) }); } catch (error) { self.postMessage({ name, error: error.message }); } };
