/*! Open Historia — every shape there is at the Liss' ring, made beside the page © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import { allShapes, packed } from "./shapes.js";

for (const [name, n, parts] of allShapes()) { const shape = packed(parts); self.postMessage({ name, n, shape }, [...new Set([...shape.points.map(([, array]) => array.buffer), ...shape.lists.filter(Boolean).map((list) => list.buffer)])]); }
self.postMessage(null);
