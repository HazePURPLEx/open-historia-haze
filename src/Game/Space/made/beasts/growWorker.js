/*! Open Historia — made worlds: grows the swamp's animals beside the page © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// In: { name, fine: [..] }. Out: { name, made: [..] } (bodies.js `grownOf`), or { name, error }. With { layers: true }: the pictures of skin, for creatures/coat.js giveLayers.
import { drawLayers } from "../creatures/layers.js";
import { grownOf } from "./bodies.js";

self.onmessage = ({ data: { name, fine, layers } }) => { try { if (layers) { const made = drawLayers(); self.postMessage({ name, made }, [made.buffer]); } else self.postMessage({ name, made: fine.map((one) => grownOf(name, one)) }); } catch (error) { self.postMessage({ name, error: error.message }); } };
