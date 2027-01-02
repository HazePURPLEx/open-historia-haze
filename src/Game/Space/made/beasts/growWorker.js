/*! Open Historia — made worlds: grows the swamp's animals beside the page © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// In: { name, fine: [..] }. Out: { name, made: [..] } (bodies.js `grownOf`), or { name, error }.
import { grownOf } from "./bodies.js";

self.onmessage = ({ data: { name, fine } }) => { try { self.postMessage({ name, made: fine.map((one) => grownOf(name, one)) }); } catch (error) { self.postMessage({ name, error: error.message }); } };
