/*! Open Historia — creatures: grows them beside the page © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// In: { id, body, fine: [1, 0.5, 0.2] }. Out: { id, made: one of grow()'s for each } or { id, error }.
import { grow } from "./grow.js";

self.onmessage = ({ data: { id, body, fine } }) => { try { const made = fine.map((one) => grow(body, one)); self.postMessage({ id, made }, made.flatMap(({ net }) => Object.values(net).map((list) => list.buffer))); } catch (error) { self.postMessage({ id, error: String(error?.message || error) }); } };
